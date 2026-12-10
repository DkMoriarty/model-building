#!/usr/bin/env python3
"""Build the soundtrack and cue sheet for an episode (default: space_duel).

    python tools/build_space_audio.py [--episode NAME] [--voices DIR] [--piper PATH] [--retts]

Reads   audio/<episode>/story.json    (narration, events, sfx, music sections,
                                       optional designed silences)
Writes  audio/<episode>/voice/*.wav   (TTS clips, cached: Piper is not
                                       bit-deterministic, so the clips are the
                                       committed source of truth)
        audio/<episode>/cues.json     (resolved times the scene animates to)
        audio/<episode>/master.wav    (48 kHz stereo mix)

Picture and sound share one timeline. Every narration line's real start and
end, every fight event and every sound effect comes from the same story file,
so a hit can never land off its sound. Event times may reference narration
lines ("n14.end"), so a visual beat can land exactly as a sentence finishes.
The build fails if a line overruns the next one.

Requires numpy. Piper (pip install piper-tts) plus voice models are only needed
when a line's text, voice or speed changes (or with --retts).
"""

from __future__ import annotations

import argparse
import hashlib
import json
import math
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
DIR = ROOT / "audio" / "space_duel"  # set from --episode in main()
SR = 48000
VOICE_SR = 24000
RNG = np.random.default_rng(20261013)


# --------------------------------------------------------------------------- io


def read_wav(path: Path) -> tuple[np.ndarray, int]:
    with wave.open(str(path), "rb") as w:
        sr = w.getframerate()
        ch = w.getnchannels()
        data = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64)
    if ch > 1:
        data = data.reshape(-1, ch).mean(axis=1)
    return data / 32768.0, sr


def write_wav(path: Path, stereo: np.ndarray, sr: int = SR) -> None:
    pcm = (np.clip(stereo, -1, 1) * 32767).astype("<i2")
    with wave.open(str(path), "wb") as w:
        w.setnchannels(stereo.shape[1] if stereo.ndim == 2 else 1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm.tobytes())


def resample(x: np.ndarray, sr_from: float, sr_to: float) -> np.ndarray:
    n = int(round(len(x) * sr_to / sr_from))
    return np.interp(np.arange(n) * sr_from / sr_to, np.arange(len(x)), x)


# ------------------------------------------------------------------------- dsp


def spectral_filter(x: np.ndarray, low: float = 0.0, high: float = SR / 2) -> np.ndarray:
    """Zero-phase band-pass with smooth (raised-cosine, half-octave) edges."""
    spec = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    gain = np.ones_like(f)
    if low > 0:
        lo = np.clip(np.log2(np.maximum(f, 1e-3) / low) / 0.5 + 1, 0, 1)
        gain *= 0.5 - 0.5 * np.cos(np.pi * lo)
    if high < SR / 2:
        hi = np.clip(np.log2(high / np.maximum(f, 1e-3)) / 0.5 + 1, 0, 1)
        gain *= 0.5 - 0.5 * np.cos(np.pi * hi)
    return np.fft.irfft(spec * gain, n=len(x))


def env_adsr(n: int, a: float, d: float, s: float, r: float) -> np.ndarray:
    t = np.arange(n) / SR
    total = n / SR
    e = np.where(t < a, t / max(a, 1e-6), 1.0)
    e = np.where((t >= a) & (t < a + d), 1 - (1 - s) * (t - a) / max(d, 1e-6), e)
    e = np.where(t >= a + d, s, e)
    rel = np.clip((total - t) / max(r, 1e-6), 0, 1)
    return e * rel


def smooth(x: np.ndarray, seconds: float) -> np.ndarray:
    k = max(1, int(seconds * SR))
    c = np.cumsum(np.insert(np.abs(x), 0, 0))
    out = (c[k:] - c[:-k]) / k
    return np.concatenate([out, np.full(k - 1, out[-1])])


def midi(n: float) -> float:
    return 440.0 * 2 ** ((n - 69) / 12)


def saw(freq: float, n: int, harmonics: int = 8, detune: float = 0.0) -> np.ndarray:
    t = np.arange(n) / SR
    out = np.zeros(n)
    f = freq * (1 + detune)
    for k in range(1, harmonics + 1):
        if f * k > SR / 2.2:
            break
        out += np.sin(2 * np.pi * f * k * t + k) / k
    return out


def add(buf: np.ndarray, at: float, sig: np.ndarray, gain: float = 1.0) -> None:
    i = int(round(at * SR))
    if i >= len(buf) or i + len(sig) <= 0:
        return
    j0 = max(0, -i)
    j1 = min(len(sig), len(buf) - i)
    buf[i + j0 : i + j1] += sig[j0:j1] * gain


# ------------------------------------------------------------------------- sfx


def sfx_clash(length: float = 1.6) -> np.ndarray:
    """Struck metal: inharmonic bar modes (1, 2.76, 5.40, 8.93) + a bright tick."""
    n = int(length * SR)
    t = np.arange(n) / SR
    base = 420 * (1 + RNG.uniform(-0.06, 0.06))
    out = np.zeros(n)
    for ratio, amp, decay in [(1, 1.0, 3.5), (2.76, 0.7, 5), (5.40, 0.45, 8), (8.93, 0.3, 12), (13.3, 0.18, 18)]:
        out += amp * np.sin(2 * np.pi * base * ratio * t + RNG.uniform(0, 6)) * np.exp(-decay * t)
    tick = spectral_filter(RNG.normal(0, 1, n), 2500) * np.exp(-t * 90) * 0.9
    thump = np.sin(2 * np.pi * (70 + 90 * np.exp(-t * 25)) * t) * np.exp(-t * 10) * 0.9
    return (out * 0.35 + tick + thump) * 0.8


def sfx_tink(length: float = 0.7) -> np.ndarray:
    """A small metal part tapped: a short, bright bar ring."""
    n = int(length * SR)
    t = np.arange(n) / SR
    base = 1850 * (1 + RNG.uniform(-0.03, 0.03))
    out = sum(a * np.sin(2 * np.pi * base * r * t) * np.exp(-d * t) for r, a, d in [(1, 1, 9), (2.76, 0.5, 14), (5.4, 0.25, 22)])
    return out * 0.22


def sfx_whoosh(length: float = 0.9) -> np.ndarray:
    n = int(length * SR)
    t = np.arange(n) / SR
    noise = RNG.normal(0, 1, n)
    swept = spectral_filter(noise, 300, 3500)
    e = np.sin(np.pi * np.clip(t / length, 0, 1)) ** 2
    return swept * e * 0.35


def sfx_thrust(length: float) -> np.ndarray:
    n = int(length * SR)
    t = np.arange(n) / SR
    rumble = spectral_filter(RNG.normal(0, 1, n), 40, 400)
    hiss = spectral_filter(RNG.normal(0, 1, n), 2000, 7000) * 0.25
    flutter = 1 + 0.3 * np.sin(2 * np.pi * 23 * t)
    return (rumble + hiss) * flutter * env_adsr(n, 0.08, 0.2, 0.8, 0.35) * 0.45


def sfx_boom(length: float = 3.0) -> np.ndarray:
    n = int(length * SR)
    t = np.arange(n) / SR
    sub = np.sin(2 * np.pi * (38 + 60 * np.exp(-t * 6)) * t) * np.exp(-t * 1.6)
    body = spectral_filter(RNG.normal(0, 1, n), 30, 900) * np.exp(-t * 3) * 0.6
    return (sub + body) * 0.8


def sfx_riser(length: float) -> np.ndarray:
    n = int(length * SR)
    t = np.arange(n) / SR
    f = 120 * 2 ** (3 * t / length)
    phase = 2 * np.pi * np.cumsum(f) / SR
    tone = np.sin(phase) + 0.5 * np.sin(2 * phase + 0.3)
    air = spectral_filter(RNG.normal(0, 1, n), 1500, 9000) * 0.4
    return (tone * 0.4 + air) * (t / length) ** 2 * 0.5


def sfx_hum(length: float) -> np.ndarray:
    n = int(length * SR)
    t = np.arange(n) / SR
    f = 110 * (1 + 0.004 * np.sin(2 * np.pi * 5 * t))
    phase = 2 * np.pi * np.cumsum(f) / SR
    tone = sum(np.sin(k * phase) / k for k in (1, 2, 3, 5))
    return tone * env_adsr(n, 0.3, 0.4, 0.6, 0.5) * 0.35


def sfx_spin(length: float) -> np.ndarray:
    """Air-less spin: a rising tremolo whose rate tracks the angular speed."""
    n = int(length * SR)
    t = np.arange(n) / SR
    rate = 3 + 9 * np.clip(t / (length * 0.5), 0, 1)
    trem = 0.5 + 0.5 * np.sin(2 * np.pi * np.cumsum(rate) / SR)
    tone = spectral_filter(RNG.normal(0, 1, n), 200, 1200)
    return tone * trem * env_adsr(n, 0.4, 0.5, 0.8, 0.8) * 0.4


def sfx_shimmer(length: float) -> np.ndarray:
    """Superposition: many detuned partials beating against each other."""
    n = int(length * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for k in range(9):
        f = midi(76 + [0, 3, 7, 10, 12, 15, 19, 22, 24][k]) * (1 + RNG.uniform(-0.004, 0.004))
        out += np.sin(2 * np.pi * f * t + RNG.uniform(0, 6)) * (0.5 + 0.5 * np.sin(2 * np.pi * RNG.uniform(0.2, 0.9) * t))
    return out / 9 * env_adsr(n, 1.2, 0.5, 0.8, 1.5) * 0.5


def sfx_collapse(length: float = 1.4) -> np.ndarray:
    """Measurement: shimmer sucked into a single pure tone, then a click."""
    n = int(length * SR)
    t = np.arange(n) / SR
    pre = int(0.35 * SR)
    swell = np.zeros(n)
    tp = t[:pre]
    swell[:pre] = spectral_filter(RNG.normal(0, 1, pre), 2000, 9000) * (tp / 0.35) ** 3 * 0.6
    tone = np.zeros(n)
    tone[pre:] = np.sin(2 * np.pi * midi(88) * (t[pre:] - t[pre])) * np.exp(-(t[pre:] - t[pre]) * 3)
    click = np.zeros(n)
    click[pre : pre + 200] = np.hanning(200)
    return (swell + tone * 0.5 + click) * 0.7


def sfx_barrier(length: float) -> np.ndarray:
    n = int(length * SR)
    t = np.arange(n) / SR
    tone = sum(np.sin(2 * np.pi * midi(n_) * t) for n_ in (57, 64, 69))
    pulse = 0.7 + 0.3 * np.sin(2 * np.pi * 2 * t)
    return tone / 3 * pulse * env_adsr(n, 0.25, 0.3, 0.7, 0.6) * 0.3


def sfx_tunnel(length: float = 1.4) -> np.ndarray:
    """Tunnelling: a descending glide that thins out (exponential decay)."""
    n = int(length * SR)
    t = np.arange(n) / SR
    f = 1600 * 2 ** (-3 * t / length)
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR)
    return tone * np.exp(-t * 2.2) * 0.45 + sfx_clash(length)[:n] * 0.35


def sfx_grind(length: float) -> np.ndarray:
    n = int(length * SR)
    t = np.arange(n) / SR
    noise = spectral_filter(RNG.normal(0, 1, n), 600, 4000)
    am = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 31 * t))
    return noise * am * env_adsr(n, 0.1, 0.3, 0.7, 0.6) * 0.35


def sfx_measure(length: float = 1.2) -> np.ndarray:
    n = int(length * SR)
    t = np.arange(n) / SR
    up = np.sin(2 * np.pi * np.cumsum(midi(81) * 2 ** (t / length)) / SR)
    return up * np.exp(-t * 2.5) * 0.4


def sfx_zap(length: float = 0.7) -> np.ndarray:
    """Electric shock: crackling broadband bursts over a 120 Hz buzz."""
    n = int(length * SR)
    t = np.arange(n) / SR
    crackle = spectral_filter(RNG.normal(0, 1, n), 1500, 12000)
    gate = (RNG.uniform(0, 1, n // 240 + 1) > 0.45).repeat(240)[:n]
    buzz = np.sign(np.sin(2 * np.pi * 120 * t)) * 0.4
    return (crackle * gate + buzz) * np.exp(-t * 4) * 0.55


def sfx_click(length: float = 0.12) -> np.ndarray:
    n = int(length * SR)
    t = np.arange(n) / SR
    return (spectral_filter(RNG.normal(0, 1, n), 1200, 9000) * np.exp(-t * 160) + np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 90) * 0.3) * 0.6


def sfx_tick(length: float = 0.1) -> np.ndarray:
    n = int(length * SR)
    t = np.arange(n) / SR
    return np.sin(2 * np.pi * 3200 * t) * np.exp(-t * 120) * 0.35


def sfx_thud(length: float = 0.5) -> np.ndarray:
    n = int(length * SR)
    t = np.arange(n) / SR
    body = np.sin(2 * np.pi * (60 + 80 * np.exp(-t * 30)) * t) * np.exp(-t * 14)
    slap = spectral_filter(RNG.normal(0, 1, n), 200, 2500) * np.exp(-t * 60) * 0.5
    return (body + slap) * 0.7


def sfx_blip(length: float = 0.5) -> np.ndarray:
    """A bulb coming on: a soft rising glass tone."""
    n = int(length * SR)
    t = np.arange(n) / SR
    f = midi(84) * (1 + 0.05 * (1 - np.exp(-t * 30)))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 6) * 0.3


def sfx_bzz(length: float = 1.0) -> np.ndarray:
    """Current pressing against an open gap: a thin, uneasy 60 Hz fizz."""
    n = int(length * SR)
    t = np.arange(n) / SR
    tone = spectral_filter(np.sign(np.sin(2 * np.pi * 60 * t)), 300, 3000)
    return tone * env_adsr(n, 0.05, 0.2, 0.6, 0.3) * 0.25


def sfx_buzzer(length: float = 6.0) -> np.ndarray:
    """The self-blinking relay: clicks that speed up from 8th notes to a rattle."""
    n = int(length * SR)
    out = np.zeros(n)
    t = 0.0
    period = 0.3
    while t < length - 0.05:
        add(out, t, sfx_click() * 0.7)
        t += period
        period = max(0.06, period * 0.93)
    return out


def sfx_sizzle(length: float = 3.0) -> np.ndarray:
    n = int(length * SR)
    t = np.arange(n) / SR
    noise = spectral_filter(RNG.normal(0, 1, n), 3000, 12000)
    return noise * (t / length) ** 2 * 0.35


def sfx_pop(length: float = 0.6) -> np.ndarray:
    """A bulb bursting: a sharp pop and a little air."""
    n = int(length * SR)
    t = np.arange(n) / SR
    pop = spectral_filter(RNG.normal(0, 1, n), 400, 8000) * np.exp(-t * 45)
    low = np.sin(2 * np.pi * (90 + 200 * np.exp(-t * 40)) * t) * np.exp(-t * 20) * 0.6
    return (pop + low) * 0.8


def sfx_glass(length: float = 1.6) -> np.ndarray:
    """Shards landing: a scatter of tiny bright rings."""
    n = int(length * SR)
    out = np.zeros(n)
    for _ in range(14):
        at = RNG.uniform(0, length * 0.7)
        k = int(0.25 * SR)
        tt = np.arange(k) / SR
        f = RNG.uniform(3000, 6500)
        add(out, at, np.sin(2 * np.pi * f * tt) * np.exp(-tt * 30) * RNG.uniform(0.1, 0.3))
    return out


def sfx_ripple(length: float = 0.6) -> np.ndarray:
    """Several parts appearing in a quick run: rising ticks."""
    n = int(length * SR)
    out = np.zeros(n)
    for i in range(6):
        k = int(0.12 * SR)
        tt = np.arange(k) / SR
        add(out, i * 0.06, np.sin(2 * np.pi * midi(79 + i * 2) * tt) * np.exp(-tt * 50) * 0.25)
    return out


def sfx_pour(length: float = 1.6) -> np.ndarray:
    """Beads streaming down the wires: soft granular patter."""
    n = int(length * SR)
    t = np.arange(n) / SR
    grains = spectral_filter(RNG.normal(0, 1, n), 2500, 8000) * (RNG.uniform(0, 1, n) > 0.985)
    return spectral_filter(grains, 2000, 9000) * env_adsr(n, 0.1, 0.3, 0.8, 0.4) * 1.5


def sfx_buzz(length: float = 0.55) -> np.ndarray:
    """Wrong answer: a flat square-wave buzz."""
    n = int(length * SR)
    t = np.arange(n) / SR
    tone = np.sign(np.sin(2 * np.pi * 98 * t)) + 0.5 * np.sign(np.sin(2 * np.pi * 104 * t))
    return spectral_filter(tone, 80, 4000) * env_adsr(n, 0.01, 0.1, 0.8, 0.08) * 0.22


def sfx_ding(length: float = 1.2) -> np.ndarray:
    """Right answer: a bright bell (two partials, slow decay)."""
    n = int(length * SR)
    t = np.arange(n) / SR
    f = midi(88)
    return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.4 * t) * np.exp(-t * 4)) * np.exp(-t * 3) * 0.3


def sfx_ratchet(length: float = 0.25) -> np.ndarray:
    n = int(length * SR)
    out = np.zeros(n)
    for i in range(4):
        add(out, i * 0.05, sfx_tick() * (1 - i * 0.15))
    return out


def sfx_violet(length: float = 2.5) -> np.ndarray:
    """The Mind's colour: a detuned bell chord with a slow beating shimmer."""
    n = int(length * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for k, note in enumerate((76, 80, 83, 87)):
        f = midi(note) * (1 + 0.003 * (k - 1.5))
        out += np.sin(2 * np.pi * f * t) * np.exp(-t * (1.2 + k * 0.3))
    return out / 4 * (0.8 + 0.2 * np.sin(2 * np.pi * 3 * t)) * 0.5


def sfx_copy(length: float = 0.7) -> np.ndarray:
    """A board copying itself: a whoosh that lands on a pop."""
    w = sfx_whoosh(0.45) * 0.8
    out = np.zeros(int(length * SR))
    add(out, 0.0, w)
    add(out, 0.4, sfx_pop(0.3) * 0.5)
    return out


def square(freq: float, n: int, duty: float = 0.5) -> np.ndarray:
    t = np.arange(n) / SR
    return np.where((t * freq) % 1 < duty, 1.0, -1.0)


def soft_square(freq: float, n: int) -> np.ndarray:
    """A rounded chiptune tone: the square's odd harmonics, but only the first few, rolled off."""
    t = np.arange(n) / SR
    out = np.zeros(n)
    for k in (1, 3, 5, 7):
        if freq * k > 3000:
            break
        out += np.sin(2 * np.pi * freq * k * t) / (k * k) * (1 if k == 1 else 1.6)
    return out * 0.8


def sweep(f0: float, f1: float, length: float, duty: float = 0.5) -> np.ndarray:
    """An 8-bit pitch sweep (square wave), exponential in frequency."""
    n = int(length * SR)
    t = np.arange(n) / SR
    f = f0 * (f1 / f0) ** (t / length)
    phase = np.cumsum(f) / SR
    return np.where(phase % 1 < duty, 1.0, -1.0)


def sfx_key(length: float = 0.06) -> np.ndarray:
    """A keyboard key: a short plastic tick with a little body."""
    n = int(length * SR)
    t = np.arange(n) / SR
    f = RNG.uniform(1800, 2600)
    return (spectral_filter(RNG.normal(0, 1, n), 1500, 7000) * np.exp(-t * 220) + np.sin(2 * np.pi * f * t) * np.exp(-t * 160) * 0.3) * 0.35


def sfx_enter(length: float = 0.12) -> np.ndarray:
    """The Enter key: a longer, lower, heavier click."""
    n = int(length * SR)
    t = np.arange(n) / SR
    return (spectral_filter(RNG.normal(0, 1, n), 600, 5000) * np.exp(-t * 120) + np.sin(2 * np.pi * 900 * t) * np.exp(-t * 90) * 0.4) * 0.5


def sfx_pong(length: float = 0.09) -> np.ndarray:
    """Ball on paddle: a short square blip."""
    n = int(length * SR)
    return square(523.25, n, 0.5) * env_adsr(n, 0.002, 0.02, 0.8, 0.03) * 0.13


def sfx_wallbeep(length: float = 0.07) -> np.ndarray:
    """Ball on wall: the same blip an octave lower."""
    n = int(length * SR)
    return square(261.6, n, 0.5) * env_adsr(n, 0.002, 0.02, 0.8, 0.03) * 0.11


def sfx_score(length: float = 0.5) -> np.ndarray:
    n = int(length * SR)
    return sweep(500, 160, length, 0.5) * env_adsr(n, 0.005, 0.1, 0.7, 0.1) * 0.12


def sfx_glitch(length: float = 0.45) -> np.ndarray:
    """The ball skipping through a paddle: a stuttering, bit-crushed zip."""
    n = int(length * SR)
    t = np.arange(n) / SR
    tone = sweep(1400, 2800, length, 0.5)
    gate = (np.floor(t * 40) % 2).astype(float)
    crush = np.round(spectral_filter(RNG.normal(0, 1, n), 2000, 9000) * 4) / 4
    return (tone * gate * 0.1 + crush * 0.08) * env_adsr(n, 0.005, 0.1, 0.8, 0.1)


def sfx_beep(length: float = 0.18) -> np.ndarray:
    n = int(length * SR)
    return square(880, n, 0.25) * env_adsr(n, 0.005, 0.05, 0.7, 0.04) * 0.12


def sfx_jump8(length: float = 0.22) -> np.ndarray:
    n = int(length * SR)
    return sweep(300, 900, length, 0.5) * env_adsr(n, 0.005, 0.05, 0.6, 0.08) * 0.13


def sfx_fall8(length: float = 0.6) -> np.ndarray:
    n = int(length * SR)
    return sweep(800, 120, length, 0.5) * env_adsr(n, 0.005, 0.1, 0.7, 0.15) * 0.12


def sfx_boing(length: float = 0.7) -> np.ndarray:
    """A spring: a wobbling pitch that rises and rings out."""
    n = int(length * SR)
    t = np.arange(n) / SR
    f = 220 * (1 + 1.5 * (1 - np.exp(-t * 8))) * (1 + 0.15 * np.sin(2 * np.pi * 18 * t) * np.exp(-t * 4))
    phase = np.cumsum(f) / SR
    return np.where(phase % 1 < 0.5, 1.0, -1.0) * np.exp(-t * 3) * 0.14


def sfx_hurt(length: float = 0.45) -> np.ndarray:
    n = int(length * SR)
    t = np.arange(n) / SR
    tri = sweep(600, 90, length, 0.5) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 30 * t)))
    return tri * env_adsr(n, 0.005, 0.1, 0.8, 0.1) * 0.14


def notes(seq: list[tuple[int, float]], duty: float = 0.5, gain: float = 0.12) -> np.ndarray:
    total = sum(d for _, d in seq)
    out = np.zeros(int(total * SR) + 1)
    at = 0.0
    for m, d in seq:
        n = int(d * SR)
        if m > 0:
            add(out, at, square(midi(m), n, duty) * env_adsr(n, 0.005, 0.04, 0.7, min(0.05, d / 3)) * gain)
        at += d
    return out


def sfx_fanfare(length: float = 1.3) -> np.ndarray:
    """Level clear: a rising major arpeggio that lands on a held chord tone."""
    return notes([(72, 0.1), (76, 0.1), (79, 0.1), (84, 0.25), (79, 0.1), (84, 0.6)], 0.5, 0.12)


def sfx_gameover(length: float = 1.6) -> np.ndarray:
    return notes([(67, 0.25), (66, 0.25), (65, 0.25), (64, 0.8)], 0.5, 0.11)


def sfx_oneup(length: float = 0.6) -> np.ndarray:
    return notes([(76, 0.08), (79, 0.08), (88, 0.08), (84, 0.08), (86, 0.08), (91, 0.2)], 0.25, 0.1)


def sfx_roll(length: float = 3.0) -> np.ndarray:
    n = int(length * SR)
    t = np.arange(n) / SR
    rum = spectral_filter(RNG.normal(0, 1, n), 60, 500) * (0.7 + 0.3 * np.sin(2 * np.pi * 7 * t))
    return rum * env_adsr(n, 0.2, 0.2, 0.8, 0.4) * 0.3


def sfx_rattle(length: float = 0.6) -> np.ndarray:
    out = np.zeros(int(length * SR))
    for i in range(8):
        add(out, i * 0.07, sfx_tick() * 0.8)
    return out


def sfx_crack(length: float = 0.5) -> np.ndarray:
    n = int(length * SR)
    t = np.arange(n) / SR
    snap = spectral_filter(RNG.normal(0, 1, n), 2500, 12000) * np.exp(-t * 40)
    return snap * 0.6


def sfx_shatter(length: float = 2.0) -> np.ndarray:
    return sfx_glass(length) * 2.5



# ---- drama: voices without words, alarms, falls, crashes and engines.


def vocal(f0: np.ndarray, formants: list[tuple[float, float, float]], breath: float = 0.08) -> np.ndarray:
    """A voiced sound by additive synthesis: harmonics of a moving f0, shaped by formant peaks."""
    n = len(f0)
    phase = 2 * np.pi * np.cumsum(f0) / SR
    out = np.zeros(n)
    kmax = int(4500 / max(80.0, float(np.min(f0))))
    for k in range(1, kmax + 1):
        fk = k * f0
        amp = sum(g * np.exp(-0.5 * ((fk - fc) / bw) ** 2) for fc, bw, g in formants) + 0.02 / k
        out += amp * np.sin(k * phase)
    noise = spectral_filter(RNG.normal(0, 1, n), 400, 5000) * breath
    return out + noise


VOWEL_A = [(800, 110, 1.0), (1250, 130, 0.7), (2600, 180, 0.25)]
VOWEL_UH = [(620, 100, 1.0), (1200, 130, 0.5), (2500, 180, 0.2)]


def glottal(f0: np.ndarray, rng: np.random.Generator, jitter: float = 0.02, shimmer: float = 0.1) -> np.ndarray:
    """A glottal source: one Rosenberg pulse per period, with natural jitter and shimmer.

    The pulse's derivative (what the lips radiate) is placed at each period,
    so the spectrum falls off like a real voice instead of a bank of sines.
    """
    n = len(f0)
    out = np.zeros(n + 2000)
    t = 0.0
    while t < n:
        f = float(f0[min(int(t), n - 1)]) * (1 + rng.normal(0, jitter))
        period = SR / f
        tp, tn = 0.4 * period, 0.16 * period
        k = np.arange(int(tp + tn) + 1)
        g = np.where(k < tp, 0.5 * (1 - np.cos(np.pi * k / tp)), np.cos(np.pi * (k - tp) / (2 * tn)))
        g = np.diff(np.concatenate([[0.0], np.clip(g, 0, 1)]))
        i = int(t)
        out[i : i + len(g)] += g * (1 + rng.normal(0, shimmer))
        t += period
    return out[:n]


def formant_shape(x: np.ndarray, formants: list[tuple[float, float]]) -> np.ndarray:
    """Pass a signal through a cascade of vocal-tract resonances (centre, bandwidth in Hz)."""
    spec = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    h = np.ones_like(f)
    for fc, bw in formants:
        h *= fc * fc / np.sqrt((fc * fc - f * f) ** 2 + (bw * f) ** 2)
    return np.fft.irfft(spec * h, n=len(x))


def room(x: np.ndarray, wet: float = 0.18) -> np.ndarray:
    """A small room: a few early reflections and a short diffuse tail."""
    out = x.copy()
    for ms, g in ((11, 0.5), (19, 0.4), (29, 0.33), (41, 0.25), (57, 0.18), (79, 0.12)):
        d = int(ms * SR / 1000)
        out[d:] += x[:-d] * g * wet * 2
    return out


def sfx_laugh(seed: int = 0) -> np.ndarray:
    """A natural laugh: "ha-ha-ha-ha-hah" from a glottal source through the vowel /a/.

    Five syllables at uneven spacing (a little faster, then slowing), each
    with a breathy h onset, a pitch that falls inside the syllable and across
    the laugh, jitter and shimmer, breath mixed into the voice, louder at the
    start and fading; then a short in-breath. Each seed gives a different laugh.
    """
    rng = np.random.default_rng(1000 + seed)
    total = int(1.45 * SR)
    out = np.zeros(total)
    t = 0.0
    base = 290 * (1 + rng.uniform(-0.05, 0.05))
    count = 5
    for i in range(count):
        h_len = int(rng.uniform(0.035, 0.06) * SR)
        v_len = int((rng.uniform(0.07, 0.1) if i < count - 1 else 0.17) * SR)
        m = h_len + v_len
        tt = np.arange(v_len) / SR
        p0 = base * (1 - 0.05 * i) * (1 + rng.uniform(-0.03, 0.03))
        f0 = p0 * (1.08 - 0.16 * tt / (v_len / SR))
        voice = np.concatenate([np.zeros(h_len), glottal(f0, rng)])
        breath = rng.normal(0, 1, m)
        env_h = np.concatenate([np.linspace(0, 1, h_len) ** 0.7, np.linspace(1, 0.35, v_len)])
        env_v = np.concatenate([np.zeros(h_len), env_adsr(v_len, 0.012, 0.03, 0.75, 0.035)])
        vowel = [(rng.uniform(760, 840), 90), (rng.uniform(1180, 1300), 110), (2600, 170), (3500, 250)]
        syl = formant_shape(voice * env_v * 18 + breath * env_h * (0.9 if i < count - 1 else 1.2), vowel)
        loud = (1.0 - 0.13 * i) * rng.uniform(0.9, 1.05)
        i0 = int(t * SR)
        seg = syl[: max(0, total - i0)]
        out[i0 : i0 + len(seg)] += seg * loud
        t += (h_len + v_len) / SR + rng.uniform(0.03, 0.06) + 0.015 * max(0, i - 2)
    # The in-breath after the laugh.
    k = int(0.28 * SR)
    i0 = int((t + 0.05) * SR)
    inb = spectral_filter(rng.normal(0, 1, k), 1200, 5000) * np.sin(np.pi * np.arange(k) / k) ** 2
    seg = inb[: max(0, total - i0)]
    out[i0 : i0 + len(seg)] += seg * 0.12 * np.max(np.abs(out))
    out = spectral_filter(room(out), 120, 7000)
    return out / (np.max(np.abs(out)) + 1e-9) * 0.35


def sfx_oof(length: float = 0.28) -> np.ndarray:
    """A grunt on impact: "uh!", short and falling."""
    m = int(length * SR)
    tt = np.arange(m) / SR
    v = vocal(230 * np.exp(-tt * 1.5), VOWEL_UH, 0.12) * env_adsr(m, 0.005, 0.06, 0.6, 0.1)
    return v / (np.max(np.abs(v)) + 1e-9) * 0.32


def sfx_sigh(length: float = 1.8) -> np.ndarray:
    """Relief: a long breath out, "haaah", voice falling under the breath."""
    m = int(length * SR)
    tt = np.arange(m) / SR
    f0 = 200 - 70 * tt / length
    v = vocal(f0, VOWEL_A, 0.0) * 0.45
    air = spectral_filter(RNG.normal(0, 1, m), 500, 4500) * 0.9
    env = np.minimum(1, tt / 0.25) * np.exp(-tt * 1.4)
    out = (v + air) * env
    return out / (np.max(np.abs(out)) + 1e-9) * 0.3


def sfx_alarm(length: float = 3.0) -> np.ndarray:
    """A two-tone alarm (720 / 960 Hz), each tone 0.25 s, square-ish and loud."""
    n = int(length * SR)
    t = np.arange(n) / SR
    f = np.where((t // 0.25) % 2 == 0, 720.0, 960.0)
    ph = np.cumsum(f) / SR
    tone = np.sign(np.sin(2 * np.pi * ph)) * 0.6 + np.sin(2 * np.pi * ph) * 0.4
    return spectral_filter(tone, 300, 5000) * env_adsr(n, 0.02, 0.1, 1.0, 0.2) * 0.1


def sfx_panic(length: float = 6.0) -> np.ndarray:
    """A panic bed: a racing heartbeat (lub-dub at 2.2 Hz, rising) and a trembling high string."""
    n = int(length * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    bt = 0.0
    while bt < length:
        rate = 2.0 + 1.0 * bt / length
        for off, g in ((0.0, 1.0), (0.14, 0.7)):
            k = int(0.16 * SR)
            tt = np.arange(k) / SR
            thump = np.sin(2 * np.pi * (70 + 60 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 22)
            click = spectral_filter(RNG.normal(0, 1, k), 300, 1500) * np.exp(-tt * 60) * 0.5
            i = int((bt + off) * SR)
            seg = (thump + click)[: max(0, n - i)]
            out[i : i + len(seg)] += seg * g
        bt += 1 / rate
    string = (saw(midi(78), n, 10, -0.004) + saw(midi(79), n, 10, 0.004)) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t))
    out += spectral_filter(string, 500, 5000) * 0.35 * (0.5 + 0.5 * t / length)
    return out * env_adsr(n, 0.3, 0.1, 1.0, 0.4) * 0.22


def sfx_whistle(length: float = 0.9) -> np.ndarray:
    """A cartoon falling whistle: a pure tone sliding down from 1.8 kHz to 450 Hz."""
    n = int(length * SR)
    t = np.arange(n) / SR
    f = 1800 * (450 / 1800) ** (t / length)
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * (1 + 0.04 * np.sin(2 * np.pi * 7 * t))
    return tone * env_adsr(n, 0.05, 0.05, 1.0, 0.05) * 0.12


def sfx_crash(length: float = 1.0) -> np.ndarray:
    """A car crash: a low hit, a crunch of noise and ringing sheet-metal partials."""
    n = int(length * SR)
    t = np.arange(n) / SR
    hit = np.sin(2 * np.pi * (60 + 90 * np.exp(-t * 25)) * t) * np.exp(-t * 10)
    crunch = spectral_filter(RNG.normal(0, 1, n), 400, 7000) * np.exp(-t * 9) * (0.6 + 0.4 * (RNG.random(n) > 0.6))
    metal = sum(np.sin(2 * np.pi * f * t + i) * np.exp(-t * (5 + i)) for i, f in enumerate([523, 1187, 1733, 2410])) * 0.25
    out = hit * 0.9 + crunch * 0.7 + metal
    return out / (np.max(np.abs(out)) + 1e-9) * 0.4


def sfx_screech(length: float = 0.8) -> np.ndarray:
    """Tyres skidding: narrow-band noise around 2.8 kHz, wobbling."""
    n = int(length * SR)
    t = np.arange(n) / SR
    carrier = np.sin(2 * np.pi * np.cumsum(2800 + 250 * np.sin(2 * np.pi * 13 * t)) / SR)
    noise = spectral_filter(RNG.normal(0, 1, n), 2200, 3600)
    return (carrier * 0.5 + noise * 0.8) * env_adsr(n, 0.02, 0.05, 0.9, 0.15) * 0.09


def engine_track(track: dict, n: int) -> tuple[np.ndarray, np.ndarray]:
    """An engine whose pitch follows the car's real speed (sampled from the race plan).

    Revs climb through gears: within each 300 u/s band the engine note rises an
    octave, then drops on the shift. Loudness follows throttle (acceleration)
    and distance from the camera, which rides with Spark's car.
    """
    t0, dt = track["from"], track["dt"]
    v = np.asarray(track["v"], float)
    dist = np.asarray(track.get("dist", np.zeros_like(v)), float)
    m = int(len(v) * dt * SR)
    tt = np.arange(m) / SR
    vi = np.interp(tt, np.arange(len(v)) * dt, v)
    di = np.interp(tt, np.arange(len(v)) * dt, dist)
    acc = np.gradient(vi) * SR
    gear = np.minimum(np.abs(vi) // 300, 4)
    within = (np.abs(vi) - gear * 300) / 300
    f = track.get("pitch", 1.0) * (34 + 34 * within + 6 * gear)
    phase = 2 * np.pi * np.cumsum(f) / SR
    tone = np.zeros(m)
    for k in range(1, 28):
        fk = k * f
        w = np.exp(-0.5 * ((fk - 700) / 600) ** 2) + 0.35 / k
        tone += w * np.sin(k * phase + k)
    rumble = spectral_filter(RNG.normal(0, 1, m), 60, 900) * 0.3
    throttle = 0.55 + 0.45 * np.clip(acc / 600, 0, 1)
    idle = np.where(np.abs(vi) < 5, 0.5, 1.0)
    near = 1 / (1 + np.abs(di) / 700)
    sig = (tone + rumble) * throttle * idle * near
    sig *= env_adsr(m, 0.15, 0.05, 1.0, 0.3)
    sig = sig / (np.max(np.abs(tone)) + 1e-9) * track.get("gain", 0.1)
    pan = np.clip(di / 1500, -0.8, 0.8)
    out_l, out_r = np.zeros(n), np.zeros(n)
    add(out_l, t0, sig * (1 - pan) * 0.7)
    add(out_r, t0, sig * (1 + pan) * 0.7)
    return out_l, out_r



# ----------------------------------------------- blades, clocks, tension bed
# Original synthesis in the character of the reference reels (heard as
# spectrograms): a blade's upward "shing" with stepped high partials, hard
# clicks, a steady clock, and a bed of pulsing sub + held metal hum + a grainy
# swell that rises to a whoosh. Nothing is sampled from the references.


def blade_ring(n: int, base: float, glide: float = 0.0, decay: float = 2.2) -> np.ndarray:
    """A long blade's ring: stiff-bar partials, slightly detuned pairs (beating)."""
    t = np.arange(n) / SR
    f_mul = 1 + glide * (1 - np.exp(-t * 18))
    out = np.zeros(n)
    for ratio, amp, d in [(1, 1.0, 1.0), (2.76, 0.6, 1.6), (5.40, 0.38, 2.4), (8.93, 0.22, 3.4)]:
        for det in (-0.0025, 0.0025):
            ph = 2 * np.pi * np.cumsum(base * ratio * (1 + det) * f_mul) / SR
            out += amp * 0.5 * np.sin(ph + RNG.uniform(0, 6)) * np.exp(-decay * d * t)
    return out


def sfx_shing(length: float = 1.4) -> np.ndarray:
    """Blade drawn: a scrape that brightens upward, then the ring left hanging."""
    n = int(length * SR)
    t = np.arange(n) / SR
    draw = 0.32
    scrape = RNG.normal(0, 1, n)
    lo = np.clip(t / draw, 0, 1)
    # Two bands, the upper one fading in as the blade clears: reads as rising.
    band = spectral_filter(scrape, 1800, 3200) * (1 - lo) + spectral_filter(scrape, 3200, 6000) * lo
    band *= np.where(t < draw, (t / draw) ** 0.6, np.exp(-(t - draw) * 30))
    ring = blade_ring(n, 1180 * (1 + RNG.uniform(-0.03, 0.03)), glide=0.12, decay=1.6)
    ring *= np.clip((t - draw * 0.7) / 0.03, 0, 1)
    return (band * 0.32 + ring * 0.2) * 0.9


def sfx_swish(length: float = 0.38) -> np.ndarray:
    """A blade cutting air: short, fast, rising then gone."""
    n = int(length * SR)
    t = np.arange(n) / SR
    noise = RNG.normal(0, 1, n)
    e = np.sin(np.pi * np.clip(t / length, 0, 1)) ** 3
    k = np.clip(t / length, 0, 1)
    body = spectral_filter(noise, 500, 1800) * (1 - k) + spectral_filter(noise, 1800, 5200) * k
    return body * e * 0.55


def sfx_clang(length: float = 1.8) -> np.ndarray:
    """Blades meet: a hard click, a short bright crack, two blades ringing apart."""
    n = int(length * SR)
    t = np.arange(n) / SR
    click = spectral_filter(RNG.normal(0, 1, n), 2000, 9000) * np.exp(-t * 220)
    crack = spectral_filter(RNG.normal(0, 1, n), 600, 4000) * np.exp(-t * 45) * 0.5
    rings = blade_ring(n, 760 * (1 + RNG.uniform(-0.04, 0.04)), decay=2.6) + 0.7 * blade_ring(n, 1010 * (1 + RNG.uniform(-0.04, 0.04)), decay=3.0)
    thump = np.sin(2 * np.pi * (90 + 120 * np.exp(-t * 40)) * t) * np.exp(-t * 18) * 0.6
    attack = np.clip(t / 0.0006, 0, 1)
    return (click * 0.7 + crack + rings * 0.22 + thump) * attack * 0.75


def sfx_tock(length: float = 0.12, high: bool = True) -> np.ndarray:
    """One clock beat: a dry wooden knock with a small metal edge (tick high, tock low)."""
    n = int(length * SR)
    t = np.arange(n) / SR
    f = 2300 if high else 1700
    knock = spectral_filter(RNG.normal(0, 1, n), 900, 5000) * np.exp(-t * 260)
    tone = np.sin(2 * np.pi * f * t) * np.exp(-t * 150) * 0.5 + np.sin(2 * np.pi * f * 0.5 * t) * np.exp(-t * 90) * 0.3
    attack = np.clip(t / 0.001, 0, 1)  # 1 ms: a knock, not a digital spike
    return (knock + tone) * attack * 0.4


def sfx_ticking(length: float = 4.0, rate0: float = 2.0, rate1: float | None = None) -> np.ndarray:
    """A clock running, tick-tock, optionally speeding up (rate in ticks per second)."""
    n = int(length * SR)
    out = np.zeros(n)
    r1 = rate0 if rate1 is None else rate1
    t, k = 0.0, 0
    while t < length:
        beat = sfx_tock(high=(k % 2 == 0)) * (0.85 + 0.15 * RNG.uniform())
        i = int(t * SR)
        m = min(len(beat), n - i)
        out[i:i + m] += beat[:m]
        rate = rate0 + (r1 - rate0) * (t / length)
        t += 1 / rate
        k += 1
    return out


def sfx_tension(length: float = 8.0, root: float = 55.0) -> np.ndarray:
    """The rising bed: a pulsing sub, a held metal hum a fifth over the octave,
    and a grainy swell that thickens and rises into a closing whoosh."""
    n = int(length * SR)
    t = np.arange(n) / SR
    k = t / length
    # Sub pulse: root + octave, throbbing faster as it rises (1.5 -> 4 Hz).
    pulse_rate = 1.5 + 2.5 * k ** 2
    pulse = 0.55 + 0.45 * np.sin(2 * np.pi * np.cumsum(pulse_rate) / SR) ** 2
    sub_ph = 2 * np.pi * root * t
    # Overtones 3x and 4x carry the throb on a phone speaker, which drops the sub.
    sub = (np.sin(sub_ph) + 0.5 * np.sin(2 * sub_ph) + 0.35 * np.sin(3 * sub_ph) + 0.25 * np.sin(4 * sub_ph)) * pulse
    # Metal hum: a held ring at 5x the root (a fifth above two octaves), slowly beating.
    hum = blade_ring(n, root * 5.0, decay=0.0) * (0.4 + 0.6 * k)
    hum = spectral_filter(hum, 150, 2500)
    # Grain: noise in short bursts, denser and higher as it builds.
    noise = RNG.normal(0, 1, n)
    blocks = n // 480 + 1  # 10 ms grains
    kb = np.arange(blocks) / blocks
    grain_gate = (RNG.uniform(0, 1, blocks) < 0.25 + 0.7 * kb).astype(float)
    grain_gate = smooth(np.repeat(grain_gate, 480)[:n], 0.004)
    grain = (spectral_filter(noise, 600, 2200) * (1 - k) + spectral_filter(noise, 2200, 6000) * k) * grain_gate
    # A rising tone under the grain, an octave and a half over the length.
    f = root * 4 * 2 ** (1.5 * k)
    rise = np.sin(2 * np.pi * np.cumsum(f) / SR) * k ** 2
    # The closing whoosh: a swell that peaks just before the end, then cuts.
    swell = np.exp(-((k - 0.97) / 0.06) ** 2)
    whoosh = spectral_filter(noise, 300, 5000) * swell
    fade = np.clip(t / 0.8, 0, 1) * np.clip((length - t) / 0.05, 0, 1)
    # Everything above the sub grows with k, so the bed rises in the phone band.
    return (sub * 0.38 + hum * (0.1 + 0.18 * k) + grain * (0.06 + 0.3 * k) + rise * 0.22 + whoosh * 0.5) * fade


SFX = {
    "clash": lambda e: sfx_clash(),
    "whoosh": lambda e: sfx_whoosh(),
    "tink": lambda e: sfx_tink(),
    "thrust": lambda e: sfx_thrust(e.get("length", 2.0)),
    "boom": lambda e: sfx_boom(),
    "riser": lambda e: sfx_riser(e.get("length", 3.0)),
    "shing": lambda e: sfx_shing(e.get("length", 1.4)),
    "swish": lambda e: sfx_swish(e.get("length", 0.38)),
    "clang": lambda e: sfx_clang(e.get("length", 1.8)),
    "tock": lambda e: sfx_tock(high=e.get("high", True)),
    "ticking": lambda e: sfx_ticking(e.get("length", 4.0), e.get("rate", 2.0), e.get("rate1")),
    "tension": lambda e: sfx_tension(e.get("length", 8.0), e.get("root", 55.0)),
    "hum": lambda e: sfx_hum(e.get("length", 1.5)),
    "spin": lambda e: sfx_spin(e.get("length", 4.0)),
    "shimmer": lambda e: sfx_shimmer(e.get("length", 8.0)),
    "collapse": lambda e: sfx_collapse(),
    "barrier": lambda e: sfx_barrier(e.get("length", 6.0)),
    "tunnel": lambda e: sfx_tunnel(),
    "grind": lambda e: sfx_grind(e.get("length", 3.0)),
    "measure": lambda e: sfx_measure(),
    "zap": lambda e: sfx_zap(),
    "click": lambda e: sfx_click(),
    "tick": lambda e: sfx_tick(),
    "thud": lambda e: sfx_thud(),
    "blip": lambda e: sfx_blip(),
    "bzz": lambda e: sfx_bzz(e.get("length", 1.0)),
    "buzzer": lambda e: sfx_buzzer(e.get("length", 6.0)),
    "sizzle": lambda e: sfx_sizzle(e.get("length", 3.0)),
    "pop": lambda e: sfx_pop(),
    "glass": lambda e: sfx_glass(),
    "ripple": lambda e: sfx_ripple(),
    "pour": lambda e: sfx_pour(e.get("length", 1.6)),
    "buzz": lambda e: sfx_buzz(),
    "ding": lambda e: sfx_ding(),
    "ratchet": lambda e: sfx_ratchet(),
    "violet": lambda e: sfx_violet(),
    "copy": lambda e: sfx_copy(),
    "key": lambda e: sfx_key(),
    "enter": lambda e: sfx_enter(),
    "pong": lambda e: sfx_pong(),
    "wallbeep": lambda e: sfx_wallbeep(),
    "score": lambda e: sfx_score(),
    "glitch": lambda e: sfx_glitch(),
    "beep": lambda e: sfx_beep(),
    "jump8": lambda e: sfx_jump8(),
    "fall8": lambda e: sfx_fall8(),
    "boing": lambda e: sfx_boing(),
    "hurt": lambda e: sfx_hurt(),
    "fanfare": lambda e: sfx_fanfare(),
    "gameover": lambda e: sfx_gameover(),
    "oneup": lambda e: sfx_oneup(),
    "roll": lambda e: sfx_roll(e.get("length", 3.0)),
    "rattle": lambda e: sfx_rattle(),
    "crack": lambda e: sfx_crack(),
    "shatter": lambda e: sfx_shatter(),
    "laugh": lambda e: sfx_laugh(e.get("seed", 0)),
    "oof": lambda e: sfx_oof(),
    "sigh": lambda e: sfx_sigh(e.get("length", 1.8)),
    "alarm": lambda e: sfx_alarm(e.get("length", 3.0)),
    "panic": lambda e: sfx_panic(e.get("length", 6.0)),
    "whistle": lambda e: sfx_whistle(e.get("length", 0.9)),
    "crash": lambda e: sfx_crash(),
    "screech": lambda e: sfx_screech(e.get("length", 0.8)),
}


# ----------------------------------------------------------------------- music

# A minor. Each section: chord roots per 2-second bar and which layers play.
PROGRESSIONS = {
    "void": [[45, 52, 57, 60]],
    "approach": [[45, 52, 57, 60], [41, 48, 57, 60], [43, 50, 55, 59], [40, 47, 55, 59]],
    "standoff": [[38, 50, 53, 57], [45, 52, 57, 60], [38, 50, 53, 57], [40, 52, 56, 59]],
    "fight": [[45, 52, 57, 60], [41, 53, 57, 60], [36, 52, 55, 60], [43, 50, 55, 59]],
    "climax": [[45, 52, 57, 60], [41, 53, 57, 60], [36, 52, 55, 60], [40, 52, 56, 59]],
    "hush": [[45, 57, 64, 72]],
    "resolve": [[41, 53, 57, 60], [36, 52, 55, 60], [43, 55, 59, 62], [45, 57, 61, 64]],
    # first_light: C major for play, drifting to A minor as the Mind wakes.
    "tinker": [[48, 55, 60, 64], [41, 57, 60, 65], [43, 55, 59, 62], [48, 55, 60, 64]],
    "tinker2": [[48, 55, 60, 64], [45, 57, 60, 64], [41, 57, 60, 65], [43, 55, 59, 62]],
    "build": [[41, 57, 60, 65], [43, 55, 59, 62], [48, 55, 60, 64], [45, 57, 60, 64]],
    "learn": [[48, 55, 60, 64], [43, 55, 59, 62], [45, 57, 60, 64], [41, 57, 60, 65]],
    "wonder": [[45, 57, 60, 64], [41, 57, 60, 65], [48, 55, 60, 64], [44, 56, 59, 64]],
    "grow": [[45, 52, 57, 60], [44, 52, 56, 59], [41, 53, 57, 60], [40, 52, 56, 59]],
    # first_game: a quiet night, a busy keyboard, then a chiptune world.
    "night": [[45, 57, 60, 64], [41, 57, 60, 65]],
    "code": [[48, 55, 60, 64], [45, 57, 60, 64], [41, 57, 60, 65], [43, 55, 59, 62]],
    "chip": [[48, 60, 64, 67], [41, 60, 65, 69], [43, 59, 62, 67], [48, 60, 64, 67]],
    "chipTense": [[45, 57, 60, 64], [41, 57, 60, 65], [44, 56, 59, 64], [45, 57, 60, 64]],
    "chipFinal": [[48, 60, 64, 67], [43, 59, 62, 67], [45, 57, 60, 64], [41, 60, 65, 69]],
    "morning": [[48, 55, 60, 64], [41, 57, 60, 65], [43, 55, 59, 62], [48, 55, 60, 64]],
}
LAYERS = {
    "void": {"pad": 0.55, "air": 0.25},
    "approach": {"pad": 0.6, "arp": 0.22, "pulse": 0.25},
    "standoff": {"pad": 0.6, "pulse": 0.3, "arp": 0.15},
    "fight": {"pad": 0.45, "bass": 0.5, "kick": 0.55, "snare": 0.3, "hat": 0.12, "arp": 0.2},
    "climax": {"pad": 0.55, "bass": 0.6, "kick": 0.7, "snare": 0.4, "hat": 0.18, "arp": 0.3},
    "hush": {"pad": 0.45, "air": 0.35},
    "resolve": {"pad": 0.6, "arp": 0.12},
    "tinker": {"pad": 0.35, "pulse": 0.3, "arp": 0.3, "hat": 0.08},
    "tinker2": {"pad": 0.35, "pulse": 0.3, "arp": 0.3, "bass": 0.3, "hat": 0.12, "kick": 0.3},
    "build": {"pad": 0.45, "arp": 0.35, "pulse": 0.3, "hat": 0.1},
    "learn": {"pad": 0.35, "bass": 0.3, "kick": 0.35, "hat": 0.12, "arp": 0.25},
    "wonder": {"pad": 0.6, "arp": 0.3, "air": 0.2},
    "grow": {"pad": 0.55, "bass": 0.55, "kick": 0.6, "snare": 0.3, "hat": 0.15, "arp": 0.3},
    "night": {"pad": 0.4, "air": 0.2},
    "code": {"pad": 0.3, "pulse": 0.25, "arp": 0.25, "hat": 0.08},
    "chip": {"sqlead": 0.5, "sqbass": 0.5, "kick": 0.3, "hat": 0.1},
    "chipTense": {"sqlead": 0.4, "sqbass": 0.55, "kick": 0.45, "snare": 0.25, "hat": 0.14},
    "chipFinal": {"sqlead": 0.6, "sqbass": 0.6, "kick": 0.55, "snare": 0.35, "hat": 0.16},
    "morning": {"pad": 0.45, "arp": 0.3, "pulse": 0.2},
}


# Four bars of melody, as indices into the bar's chord (-1 = rest), eighth notes.
MELODY = [
    [3, -1, 2, 3, 1, -1, 2, -1],
    [2, -1, 3, 2, 1, -1, 0, -1],
    [1, 2, 3, -1, 3, 2, 1, -1],
    [3, -1, -1, 2, -1, 1, -1, -1],
]


def add_melody(left: np.ndarray, right: np.ndarray, t0: float, t1: float, prog: list, bar: float, beat: float, mel: dict) -> None:
    """A lead line over a section: bell tones ("bell") or a chiptune square ("square")."""
    bars = int(math.ceil((t1 - t0) / bar))
    for b in range(bars):
        chord = prog[b % len(prog)]
        pattern = MELODY[b % len(MELODY)]
        for i, idx in enumerate(pattern):
            st = t0 + b * bar + i * beat / 2
            if idx < 0 or st >= t1 - 0.05:
                continue
            note = chord[idx]
            low = mel.get("low", 72)
            while note < low:
                note += 12
            while note > low + 12:
                note -= 12
            hold = beat / 2 * (2 if i + 1 < len(pattern) and pattern[i + 1] < 0 else 1)
            k = int(min(hold, t1 - st) * SR)
            tt = np.arange(k) / SR
            f = midi(note)
            if mel.get("wave") == "square":
                tone = square(f, k, 0.25) * env_adsr(k, 0.003, 0.05, 0.7, 0.04)
            elif mel.get("wave") == "soft":
                tone = soft_square(f, k) * env_adsr(k, 0.008, 0.06, 0.7, 0.05)
            else:
                tone = (np.sin(2 * np.pi * f * tt) + 0.35 * np.sin(4 * np.pi * f * tt) + 0.12 * np.sin(6 * np.pi * f * tt)) * np.exp(-tt * 3.5)
                tone *= env_adsr(k, 0.004, 0.05, 1.0, 0.05)
            g = mel.get("gain", 0.5) * 0.25
            add(left, st, tone, g)
            add(right, st, tone, g)


def build_bed(story: dict, n: int) -> np.ndarray:
    """The score as one continuous bed that follows the action (no melody).

    story["bed"] = {
      "keys":   [[t, level], ...]   base intensity 0..1, linear between keys
      "roots":  [[t, hz], ...]      the drone's root; glides 1 s to each new one
      "swells": [[t0, t1], ...]     rise into t1, then cut (a hit or a silence)
      "dips":   [[t, depth], ...]   after a big hit: drop by depth, recover 1.6 s
      "accents":[[t, weight], ...]  a thump of the pulse on an action
    }
    Layers: a sub drone with overtones (phone-audible), a held metal hum
    a fifth over two octaves, grain whose density and brightness follow the
    level, and in swells a rising tone and a closing whoosh.
    """
    bed = story["bed"]
    t = np.arange(n) / SR
    kt, kv = zip(*bed["keys"])
    level = np.interp(t, kt, kv)
    # Swells: ramp up to 1 over the window, then cut to the level after.
    swell = np.zeros(n)
    for t0, t1 in bed.get("swells", []):
        a, b = int(t0 * SR), min(n, int(t1 * SR))
        if b > a:
            swell[a:b] = np.maximum(swell[a:b], np.linspace(0, 1, b - a) ** 1.6)
    I = np.clip(level + (1 - level) * swell, 0, 1)
    # Dips after hits.
    dip = np.ones(n)
    for td, depth in bed.get("dips", []):
        a = int(td * SR)
        m = min(n - a, int(1.6 * SR))
        if m > 0:
            dip[a:a + m] = np.minimum(dip[a:a + m], 1 - depth * (1 - np.linspace(0, 1, m)) ** 2)
    I = I * dip
    # Root: step changes smoothed over a second.
    rt, rv = zip(*bed["roots"])
    root = np.array(rv)[np.clip(np.searchsorted(rt, t, side="right") - 1, 0, len(rv) - 1)]
    root = smooth(root, 1.0)
    # Accents: decaying thumps on actions (sharper attack, 0.35 s tail).
    acc = np.zeros(n)
    tail = np.exp(-np.arange(int(0.6 * SR)) / SR / 0.12)
    tail[: int(0.008 * SR)] *= np.linspace(0, 1, int(0.008 * SR))
    for ta, w in bed.get("accents", []):
        add(acc, ta, tail, w)
    # Sub drone, pulsing faster as intensity grows, with thumps on actions.
    pulse_rate = 0.8 + 3.2 * I
    pulse = 0.6 + 0.4 * np.sin(2 * np.pi * np.cumsum(pulse_rate) / SR) ** 2
    ph = 2 * np.pi * np.cumsum(root) / SR
    sub = (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.35 * np.sin(3 * ph) + 0.25 * np.sin(4 * ph))
    sub = sub * (0.25 + 0.4 * I) * pulse * (1 + 1.8 * acc)
    sub = spectral_filter(sub, 35, 1200)  # below 35 Hz only eats headroom
    # Metal hum: stiff-bar partials over 5x root, detuned pairs beating slowly.
    hum = np.zeros(n)
    for ratio, amp in [(1, 1.0), (2.76, 0.5), (5.40, 0.25)]:
        for det in (-0.002, 0.002):
            hum += amp * 0.5 * np.sin(2 * np.pi * np.cumsum(root * 5 * ratio * (1 + det)) / SR)
    hum = spectral_filter(hum, 150, 2500) * (0.08 + 0.2 * I)
    # Grain: 10 ms noise grains, density and brightness rise with I.
    noise = RNG.normal(0, 1, n)
    blocks = n // 480 + 1
    Ib = I[::480][:blocks]
    Ib = np.pad(Ib, (0, blocks - len(Ib)), mode="edge")
    gate = smooth(np.repeat((RNG.uniform(0, 1, blocks) < 0.1 + 0.8 * Ib).astype(float), 480)[:n], 0.004)
    grain = (spectral_filter(noise, 600, 2200) * (1 - I) + spectral_filter(noise, 2200, 5500) * I) * gate * (0.02 + 0.22 * I ** 1.5)
    # Inside swells: a tone rising an octave and a half, and a closing whoosh.
    rise = np.sin(2 * np.pi * np.cumsum(root * 4 * 2 ** (1.5 * swell)) / SR) * swell ** 2 * 0.2
    whoosh = spectral_filter(RNG.normal(0, 1, n), 300, 5000) * np.clip((swell - 0.85) / 0.15, 0, 1) ** 2 * 0.4
    mono = sub * 0.42 + hum + grain + rise + whoosh
    # Width: the grain and hum a touch apart left/right; the sub centred.
    side = (np.roll(grain, 431) - grain) * 0.5 + (np.roll(hum, 211) - hum) * 0.3
    return np.stack([mono + side, mono - side], axis=1) * 0.9


def build_music(story: dict, n: int) -> np.ndarray:
    bpm = story["bpm"]
    beat = 60 / bpm
    bar = beat * 4
    left = np.zeros(n)
    right = np.zeros(n)
    for sec in story["music"]:
        name, t0, t1 = sec["section"], sec["from"], sec["to"]
        prog = PROGRESSIONS[name]
        layers = LAYERS[name]
        bars = int(math.ceil((t1 - t0) / bar))
        for b in range(bars):
            bt = t0 + b * bar
            chord = prog[b % len(prog)]
            dur = min(bar, t1 - bt)
            if dur <= 0.05:
                continue
            m = int((dur + 0.6) * SR)
            if "pad" in layers:
                for note in chord:
                    for side, det in ((left, -0.003), (right, 0.003)):
                        tone = saw(midi(note), m, 6, det)
                        add(side, bt, tone * env_adsr(m, 0.5, 0.3, 0.9, 0.6), layers["pad"] * 0.06)
            if "air" in layers:
                hiss = spectral_filter(RNG.normal(0, 1, m), 3000, 10000)
                add(left, bt, hiss * env_adsr(m, 0.8, 0.2, 1, 0.8), layers["air"] * 0.05)
                add(right, bt, np.roll(hiss, 997) * env_adsr(m, 0.8, 0.2, 1, 0.8), layers["air"] * 0.05)
            steps = int(round(dur / (beat / 2)))
            for s in range(steps):
                st = bt + s * beat / 2
                on_beat = s % 2 == 0
                if "bass" in layers:
                    k = int(0.4 * SR)
                    f = midi(chord[0] - 12 if chord[0] > 40 else chord[0])
                    tt = np.arange(k) / SR
                    tone = (np.sin(2 * np.pi * f * tt) + 0.4 * np.sin(4 * np.pi * f * tt)) * np.exp(-tt * 6)
                    add(left, st, tone, layers["bass"] * 0.35)
                    add(right, st, tone, layers["bass"] * 0.35)
                if "pulse" in layers and on_beat:
                    k = int(0.6 * SR)
                    tt = np.arange(k) / SR
                    tone = np.sin(2 * np.pi * midi(chord[0]) * tt) * np.exp(-tt * 5)
                    add(left, st, tone, layers["pulse"] * 0.3)
                    add(right, st, tone, layers["pulse"] * 0.3)
                if "kick" in layers and on_beat:
                    k = int(0.35 * SR)
                    tt = np.arange(k) / SR
                    tone = np.sin(2 * np.pi * (45 + 110 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 9)
                    add(left, st, tone, layers["kick"] * 0.6)
                    add(right, st, tone, layers["kick"] * 0.6)
                if "snare" in layers and s % 4 == 2:
                    k = int(0.25 * SR)
                    tt = np.arange(k) / SR
                    noise = spectral_filter(RNG.normal(0, 1, k), 900, 6000) * np.exp(-tt * 18)
                    add(left, st, noise, layers["snare"] * 0.45)
                    add(right, st, noise, layers["snare"] * 0.45)
                if "hat" in layers:
                    k = int(0.06 * SR)
                    tt = np.arange(k) / SR
                    noise = spectral_filter(RNG.normal(0, 1, k), 7000) * np.exp(-tt * 70)
                    add(left if s % 2 else right, st, noise, layers["hat"] * 0.5)
                if "sqlead" in layers:
                    k = int(beat / 2 * SR)
                    note = chord[[1, 2, 3, 2, 3, 2, 1, 3][s % 8]] + 12
                    tone = soft_square(midi(note), k) * env_adsr(k, 0.006, 0.06, 0.55, 0.04)
                    add(left, st, tone, layers["sqlead"] * 0.05)
                    add(right, st, tone, layers["sqlead"] * 0.05)
                if "sqbass" in layers:
                    k = int(beat / 2 * SR * 0.9)
                    f = midi(chord[0] - (12 if chord[0] > 40 else 0) + (12 if s % 2 else 0))
                    tone = square(f, k, 0.5) * env_adsr(k, 0.003, 0.05, 0.7, 0.03)
                    add(left, st, tone, layers["sqbass"] * 0.06)
                    add(right, st, tone, layers["sqbass"] * 0.06)
                if "arp" in layers:
                    k = int(0.5 * SR)
                    tt = np.arange(k) / SR
                    note = chord[[1, 2, 3, 2][s % 4]] + 12
                    tone = np.sin(2 * np.pi * midi(note) * tt) * np.exp(-tt * 7)
                    add(left if s % 2 else right, st, tone, layers["arp"] * 0.25)
        # The tune: a melody in the 500 Hz - 1 kHz band, where phone and laptop
        # speakers actually play (bass, kick and low pads sit below 300 Hz and
        # vanish on them). An episode opts in per section with story["melody"].
        mel = story.get("melody", {}).get(name)
        if mel:
            add_melody(left, right, t0, t1, prog, bar, beat, mel)
    # Gentle fades at section boundaries come from the per-bar envelopes; add
    # a global fade-in and fade-out.
    fade = np.ones(n)
    fi, fo = int(2 * SR), int(4 * SR)
    fade[:fi] = np.linspace(0, 1, fi)
    fade[-fo:] = np.linspace(1, 0, fo)
    return np.stack([left * fade, right * fade], axis=1)


# ----------------------------------------------------------------------- voice


def tts(line: dict, voice: dict, args: argparse.Namespace) -> np.ndarray:
    """Return the processed clip for a line, synthesizing only when needed."""
    out_dir = DIR / "voice"
    out_dir.mkdir(exist_ok=True)
    key = hashlib.sha1(json.dumps([line["text"], voice], sort_keys=True).encode()).hexdigest()[:12]
    path = out_dir / f"{line['id']}.wav"
    stamp = out_dir / f"{line['id']}.key"
    if args.retts or not path.exists() or not stamp.exists() or stamp.read_text().strip() != key:
        model = Path(args.voices) / f"{voice['model']}.onnx"
        if not model.exists():
            sys.exit(f"voice model missing: {model} (needed to synthesize '{line['id']}')")
        raw = out_dir / f"{line['id']}.raw.wav"
        subprocess.run(
            [args.piper, "-m", str(model), "-f", str(raw), "--length-scale", str(voice.get("lengthScale", 1.0))],
            input=line["text"].encode(),
            check=True,
            capture_output=True,
        )
        x, sr = read_wav(raw)
        raw.unlink()
        x = resample(x, sr, SR)
        if voice.get("alien"):
            x = alienize(x)
        x = trim(x)
        x = x / (np.max(np.abs(x)) + 1e-9) * 0.9
        # Speech needs no more than 24 kHz; halves what the repo stores.
        write_wav(path, resample(x, SR, VOICE_SR)[:, None], VOICE_SR)
        stamp.write_text(key)
    x, sr = read_wav(path)
    return resample(x, sr, SR)


def alienize(x: np.ndarray) -> np.ndarray:
    """Lower and stretch the voice, add a sub ring-mod and a short flange."""
    y = resample(x, SR, SR / 0.84)  # play 16% slower: lower pitch, longer
    t = np.arange(len(y)) / SR
    ring = y * (0.75 + 0.25 * np.sin(2 * np.pi * 38 * t))
    d = int(0.011 * SR)
    flange = ring + 0.45 * np.concatenate([np.zeros(d), ring[:-d]])
    return spectral_filter(flange, 90, 6000)


def trim(x: np.ndarray, threshold: float = 0.01) -> np.ndarray:
    loud = np.where(np.abs(x) > threshold * np.max(np.abs(x)))[0]
    if len(loud) == 0:
        return x
    a = max(0, loud[0] - int(0.02 * SR))
    b = min(len(x), loud[-1] + int(0.08 * SR))
    return x[a:b]


# ------------------------------------------------------------------------ main


def resolve(ref: str | float, events: dict, lines: dict) -> float:
    if isinstance(ref, (int, float)):
        return float(ref)
    if "." in ref:
        lid, edge = ref.split(".")
        return lines[lid][edge]
    return events[ref]


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--episode", default="space_duel", help="folder under audio/")
    ap.add_argument("--voices", default=str(ROOT / "tools" / "voices"))
    ap.add_argument("--piper", default="piper")
    ap.add_argument("--retts", action="store_true", help="re-synthesize every line")
    args = ap.parse_args()
    global DIR
    DIR = ROOT / "audio" / args.episode

    story = json.loads((DIR / "story.json").read_text(encoding="utf-8"))
    n = int(story["duration"] * SR)

    # 1. Narration: synthesize/measure, then check nothing overlaps.
    voice_bus = np.zeros(n)
    lines: dict[str, dict] = {}
    ordered = sorted(story["lines"], key=lambda l: l["at"])
    problems = []
    for i, line in enumerate(ordered):
        clip = tts(line, story["voices"][line["voice"]], args)
        start = line["at"]
        end = start + len(clip) / SR
        lines[line["id"]] = {
            "start": round(start, 4),
            "end": round(end, 4),
            "voice": line["voice"],
            "text": line["text"],
        }
        nxt = ordered[i + 1]["at"] if i + 1 < len(ordered) else story["duration"]
        if end > nxt - 0.25:
            problems.append(f"  {line['id']} ends at {end:.2f}s, next line starts at {nxt:.2f}s ({end - nxt + 0.25:+.2f}s)")
        add(voice_bus, start, clip, 0.95)
    if problems:
        sys.exit("narration overruns its slot:\n" + "\n".join(problems))

    events = {k: float(v) for k, v in story["events"].items()}

    # 2. Sound effects.
    sfx_l = np.zeros(n)
    sfx_r = np.zeros(n)
    for e in story["sfx"]:
        at = resolve(e["at"], events, lines) + e.get("offset", 0.0)
        sig = SFX[e["type"]](e)
        pan = e.get("pan", 0.0)
        add(sfx_l, at, sig, e.get("gain", 1.0) * (1 - pan) * 0.7)
        add(sfx_r, at, sig, e.get("gain", 1.0) * (1 + pan) * 0.7)

    # Engines: continuous tracks whose pitch follows each car's speed.
    for track in story.get("engines", []):
        el, er = engine_track(track, n)
        sfx_l += el
        sfx_r += er

    # 3. Music, ducked under the voice.
    music = (build_bed(story, n) if story.get("bed") else build_music(story, n)) * story.get("musicGain", 1.0)
    # An episode may round off the score's top end so it never turns harsh.
    if story.get("musicLowpass"):
        music = np.stack([spectral_filter(music[:, c], 0, story["musicLowpass"]) for c in range(2)], axis=1)
    # Music dips (an episode's "musicDuck": [from, to, dB]) let a sound take over a moment.
    for a_, b_, db_ in story.get("musicDuck", []):
        i0, i1 = int(resolve(a_, {k: float(v) for k, v in story["events"].items()}, {}) * SR), int(resolve(b_, {k: float(v) for k, v in story["events"].items()}, {}) * SR)
        g = np.ones(n)
        ramp = int(0.3 * SR)
        g[i0:i1] = 10 ** (db_ / 20)
        g[max(0, i0 - ramp) : i0] = np.linspace(1, 10 ** (db_ / 20), i0 - max(0, i0 - ramp))
        g[i1 : i1 + ramp] = np.linspace(10 ** (db_ / 20), 1, len(g[i1 : i1 + ramp]))
        music *= g[:, None]
    env = smooth(voice_bus, 0.25)
    duck = 1 - 0.6 * np.clip(env / 0.04, 0, 1)
    music *= duck[:, None]

    mix = music * 0.9 + np.stack([sfx_l, sfx_r], axis=1) * 0.8 + voice_bus[:, None]

    # 4. Designed silences (style bible S6): duck everything by 24 dB, with
    # 40 ms fades, so the hit after them lands at full scale.
    if story.get("silences"):
        gain = np.ones(n)
        fade = int(0.04 * SR)
        for sil in story["silences"]:
            a, b = int(resolve(sil["from"], events, lines) * SR), int(resolve(sil["to"], events, lines) * SR)
            g = np.full(b - a, 10 ** (-24 / 20))
            g[:fade] = np.linspace(1, g[fade], fade)
            gain[a:b] = np.minimum(gain[a:b], g)
        mix *= gain[:, None]
    mix = np.tanh(mix * 1.1) / np.tanh(1.1)  # soft limiter
    mix *= 0.89 / np.max(np.abs(mix))  # peak at -1 dBFS
    write_wav(DIR / "master.wav", mix)

    cues = {
        "bpm": story["bpm"],
        "duration": story["duration"],
        "lines": lines,
        "events": events,
    }
    # Episode data the scene needs verbatim (the code typed on screen, physics).
    for key in ("code", "physics", "rallies", "shadow", "flights", "equation", "maths", "world"):
        if key in story:
            cues[key] = story[key]
    (DIR / "cues.json").write_text(json.dumps(cues, indent=2) + "\n")
    print(f"wrote master.wav ({story['duration']}s) and cues.json ({len(lines)} lines, {len(events)} events)")
    for lid, l in lines.items():
        print(f"  {lid:4} {l['start']:7.2f} -> {l['end']:7.2f}  ({l['end'] - l['start']:.2f}s)")


if __name__ == "__main__":
    main()
