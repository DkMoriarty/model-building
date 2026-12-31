#!/usr/bin/env python3
"""All sound for SPEED vs STRENGTH, made from scratch. events.cjs says what happens when. Writes master.wav."""
import json, wave
from pathlib import Path
import numpy as np
D = Path(__file__).parent
C = json.loads((D / "cues.json").read_text()); SR = 48000; rng = np.random.default_rng(10)
mixf = lambda a, b, u: a + (b - a) * u
def speed(t):  # the same clock as film.js: story time slows down, film time does not
    w = next((w for w in C["slow"] if w["a"] - 1e-9 <= t < w["b"] - 1e-9), None)
    return C["rate"] * (mixf(1, w["k"], min(1, max(0, (t - w["a"]) / .03))) if w else 1)
clock = [0.0]
while clock[-1] < C["end"]: clock.append(clock[-1] + speed(clock[-1]) / 60)
clock.pop(); N = int(len(clock) / 60 * SR); clock = np.array(clock)
R = lambda t: float(np.interp(t, clock, np.arange(len(clock)) / 60))  # story second -> film second
L, Rr = np.zeros(N + SR * 4), np.zeros(N + SR * 4)
tt = lambda d: np.arange(int(d * SR)) / SR
def put(t, x, g=1.0, pan=0.0): putr(R(t), x, g, pan)
def putr(t, x, g=1.0, pan=0.0):
    i = max(0, int(t * SR)); a = (pan + 1) * np.pi / 4
    L[i:i + len(x)] += x * g * np.cos(a) * 1.41; Rr[i:i + len(x)] += x * g * np.sin(a) * 1.41
def band(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 / (1 + (lo / np.maximum(f, 1)) ** 6) / (1 + (f / hi) ** 6); return np.fft.irfft(X, len(x))
def noise(d, lo, hi): x = band(rng.standard_normal(int(d * SR)), lo, hi); return x / np.abs(x).max()
def ad(x, a=.003, k=8.0): t = np.arange(len(x)) / SR; y = x * np.minimum(1, t / a) * np.exp(-k * t); n = min(len(y), 240); y[-n:] *= np.linspace(1, 0, n); return y
def glide(f0, f1, d, shape=1.0, h=(1, .3, .12)): u = np.linspace(0, 1, int(d * SR)) ** shape; ph = 2 * np.pi * np.cumsum(f0 * (f1 / f0) ** u) / SR; return sum(a * np.sin((i + 1) * ph) for i, a in enumerate(h))
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def box(m, d=1.3): t = tt(d); f = hz(m); return ad(np.sin(2*np.pi*f*t) + .35*np.sin(2*np.pi*3.01*f*t)*np.exp(-9*t) + .12*np.sin(2*np.pi*5.4*f*t)*np.exp(-20*t), .002, 3.6)
def pizz(m, d=.4): t = tt(d); f = hz(m); return ad(np.sin(2*np.pi*f*t) + .5*np.sin(4*np.pi*f*t)*np.exp(-12*t) + .25*np.sin(6*np.pi*f*t)*np.exp(-20*t), .003, 9)
def brass(m, d): t = tt(d); f = hz(m); x = sum(np.sin(2*np.pi*f*k*t*(1+.0015*j)) / k ** 1.1 for k in range(1, 9) for j in (-1, 1)); e = np.minimum(1, t/.02) * np.minimum(1, (d - t)/.12); return x * e / 4
def boom(g=1.0, d=1.1, f0=120, f1=36): return g * ad(glide(f0, f1, d, .35, (1, .25)), .002, 4.2) + g * .4 * ad(noise(d, 60, 900), .001, 16)
def whoosh(d, lo=300, hi=2600): u = np.linspace(0, 1, int(d * SR)); return noise(d, lo, hi) * np.sin(np.pi * u ** .7) ** 2
def pop(f=520): return ad(glide(f, f * 2.1, .09, 1, (1, .2)), .002, 22)
def step(): return ad(noise(.09, 180, 1700), .001, 45) + .6 * ad(glide(190, 90, .09), .001, 36)
def tick(hi=1): return ad(noise(.05, 1500 if hi else 900, 5200 if hi else 3000), .0005, 110) + .5 * ad(np.sin(2*np.pi*(2100 if hi else 1500)*tt(.05)), .0005, 90)
def thud(): x = ad(glide(140, 60, .2), .002, 16); s = step(); x[:len(s)] += s; return x
def snore(d=1.0):
    n = int(d * SR); t = np.arange(n) / SR; a = int(n * .5); x = np.zeros(n)
    x[:a] = noise(a / SR, 90, 620)[:a] * (.55 + .45 * np.sign(np.sin(2*np.pi*27*t[:a]))) * np.sin(np.pi * np.linspace(0, 1, a)) ** .8
    w = glide(900, 620, (n - a) / SR, 1, (1, .1)); x[a:a + len(w)] += .16 * w[:n - a] * np.sin(np.pi * np.linspace(0, 1, len(w)))[:n - a]; return x
def bell(d, semi=0):  # two small gongs and a fast hammer
    t = tt(d); r = 21; out = np.zeros(len(t))
    for k in range(int(d * r)):
        i = int(k / r * SR); f = hz((88 if k % 2 else 85) + semi); q = tt(.22); h = np.exp(-q * 13) * (np.sin(2*np.pi*f*q) + .5*np.sin(2*np.pi*f*2.01*q)*np.exp(-15*q) + .16*np.sin(2*np.pi*f*3.4*q)*np.exp(-30*q)); m = min(len(h), len(out) - i); out[i:i + m] += h[:m]
    out *= np.minimum(1, t / .01) * np.minimum(1, (d - t) / .008).clip(0, 1); return out / 2.2
def slap(g=1.0): return g * (ad(noise(.22, 400, 5200), .0006, 38) + 1.1 * ad(glide(230, 70, .22, .5), .001, 17))

def voice(f0, f1, d, F=(800, 1250)):  # a tiny cartoon throat: buzz through two formants
    x = glide(f0, f1, d, 1, tuple(1 / k for k in range(1, 16))); y = sum(band(x, F0 * .82, F0 * 1.2) for F0 in F); return y / np.abs(y).max() * np.sin(np.pi * np.linspace(0, 1, len(y))) ** .6
def slide(f0, f1, d, vib=0): t = tt(d); x = glide(f0, f1, d, 1, (1, .08)); return x * np.minimum(1, t / .02) * np.minimum(1, (d - t) / .04).clip(0, 1) * (1 + vib * np.sin(2*np.pi*9*t))
def creak(f, d): x = glide(f, f * 1.45, d, 1, (1, .7, .5, .35, .2)); return x * (.4 + .6 * (np.sin(2*np.pi*34*np.arange(len(x))/SR) > 0)) * np.sin(np.pi*np.linspace(0, 1, len(x))) ** .5
def chord(t, ms, g, d=1.3): [put(t + .012 * k, box(m, d), g, (k % 3 - 1) * .4) for k, m in enumerate(ms)]
def hat(g=1): return g * ad(noise(.05, 4000, 9000), .0005, 90)
def snare(g=1): return g * (ad(noise(.16, 900, 7000), .0006, 30) + .5 * ad(glide(240, 170, .16), .001, 28))
def kickd(g=1): return g * ad(glide(150, 48, .24, .5, (1, .15)), .001, 14)
def whistle(d): t = tt(d); f = 2150 + 130 * np.sin(2*np.pi*38*t); return np.sin(2*np.pi*np.cumsum(f)/SR) * np.minimum(1, t/.01) * np.minimum(1, (d-t)/.03).clip(0, 1) * (.75 + .25*np.sin(2*np.pi*38*t))
def bark(f, d, F=(700, 1250)): return voice(f * 1.25, f * .8, d, F)  # the sergeant, without words

def pingy(g=1, up=0): return g * (np.pad(box(88 + up, .5), (0, 4800))[:28800] * .6 + np.pad(box(93 + up, .5), (4800, 0))[:28800])
def shutter(): x = tick(1); y = np.zeros(int(.16 * SR)); y[:len(x)] += x; s = step(); y[2600:2600 + len(s)] += .7 * s; return y
def groove(r0, r1, root, gap, g=1, lead=(0, None, 7, None, 10, 7, None, 5), up=0):  # film seconds, so the beat stays steady
    t = r0; k = 0
    while t < r1 - .03:
        b = k % 8
        if b in (0, 3, 6): putr(t, kickd(), .5 * g)
        if b in (2, 6): putr(t, snare(), .26 * g, .1)
        putr(t, hat(), (.13 if k % 2 else .08) * g, -.3)
        if b in (0, 3, 5, 6): putr(t, pizz(root - 12 + (0, 0, 0, 3, 0, 5, 3, 0)[b], .3), .42 * g)
        m = lead[b]
        if m is not None: putr(t, box(root + 12 + m + up * (k // 16), .5), .1 * g, .3)
        t += gap; k += 1
def slowmo(w, root):  # everything drops an octave, a heart beats, and air rushes back in before the hit
    a, b = R(w["a"]), R(w["b"]); d = b - a; t = tt(d)
    putr(a - .06, ad(glide(420, 42, .9, .4, (1, .4, .2)), .004, 3.0), .6); putr(a - .05, whoosh(.5, 120, 1200), .35)
    dr = sum(np.sin(2*np.pi*hz(root + m)*t*(1 + .002*q)) for m in (0, 7, 12) for q in (-1, 1)); putr(a, dr * np.minimum(1, t/.25) * np.minimum(1, (d - t)/.03).clip(0, 1), .045)
    k = a + .12
    while k < b - .22: putr(k, kickd(), .8); putr(k + .17, kickd(), .5); k += .56
    n = int(min(d, 1.1) * SR); u = np.linspace(0, 1, n); putr(b - n / SR, noise(n / SR + .001, 300, 5000)[:n] * u ** 4, .3); putr(b - n / SR, glide(90, 700, n / SR + .001, 2.2, (1, .4, .2))[:n] * u ** 3, .16)
W = C["slow"]
def key(g=1): return g * (ad(noise(.035, 1800, 7000), .0004, 130) + .5 * ad(glide(300, 170, .035), .001, 80)) if rng.random() < .8 else g * 1.1 * ad(noise(.05, 900, 4500), .0004, 90)
def typed(t, n, d):
    for k in range(n): put(t + d * (k + .5) / n, key(), .5, .3 * rng.random() - .15)
    put(t + d + .03, step(), .5); put(t + d + .03, key(), .6)
def bits(t, ms, gap=.07, g=.12, d=.12):  # a small computer sings
    for k, m in enumerate(ms): q = tt(d); putr(R(t) + k * gap, np.sign(np.sin(2*np.pi*hz(m)*q)) * np.exp(-14*q) * np.minimum(1, (d - q)/.01), g * .5, .2 * (-1) ** k); putr(R(t) + k * gap, box(m, .5), g)
def roar(t, d, f0, f1, g, pan=.4): x = voice(f0, f1, d, (460, 960)); put(t, x * (.65 + .35*np.sign(np.sin(2*np.pi*35*tt(d)[:len(x)]))), g, pan)
def boing(t, g=.25, f=220): q = tt(.5); put(t, ad(np.sin(2*np.pi*(f*q + 26*np.sin(2*np.pi*11*q)/11 + 180*q*q)), .002, 6), g)
def fp(t, x, *a): put(t, x, *a)
def pad(t0, t1, ms, g, rise=.6, wob=.5):
    a, b = R(t0), R(t1); d = b - a; q = tt(d)
    for n, m in enumerate(ms): putr(a, (np.sin(2*np.pi*hz(m)*q + wob*np.sin(2*np.pi*.4*q + n)) + .3*np.sin(2*np.pi*2.003*hz(m)*q)) * np.minimum(1, q/rise) * np.minimum(1, (d - q)/min(.5, d/3)).clip(0, 1), g, (n - (len(ms)-1)/2) * .35)
def crunch(t, g=1, pan=-.5): put(t, ad(noise(.2, 300, 3200), .001, 22), g, pan); put(t + .07, ad(noise(.16, 200, 1800), .001, 26), .8 * g, pan); put(t, ad(glide(140, 60, .16), .001, 20), .7 * g, pan)
def run(t0, t1, g=.4, gap=.17):  # feet on keys
    q, k, r1 = R(t0), 0, R(t1)
    while q < r1: putr(q, key(), g); putr(q, step(), g * .8); q += gap; k += 1
EV = json.loads((D / "events.json").read_text())
from scipy.signal import sosfilt, butter
def lp(x, f, q=2): return sosfilt(butter(q, min(f, SR * .45) / (SR / 2), output="sos"), x)
def saw(m, d, cut=1800, det=.006, a=.01, rel=.08):
    t = tt(d); f = hz(m); x = sum(2 * ((f * (1 + k * det) * t + .37 * k) % 1) - 1 for k in (-1, 0, 1)) / 3; return lp(x, cut) * np.minimum(1, t / a) * np.minimum(1, (d - t) / rel).clip(0, 1)
def keys(m, d=.9, g=1): t = tt(d); f = hz(m); return g * ad(np.sin(2*np.pi*f*t + 1.6*np.exp(-7*t)*np.sin(2*np.pi*2*f*t)) + .25*np.sin(2*np.pi*4*f*t)*np.exp(-22*t), .003, 3.6)
def sub(m, d): t = tt(d); return np.tanh(1.6 * np.sin(2*np.pi*hz(m)*t)) * np.minimum(1, t/.008) * np.minimum(1, (d - t)/.04).clip(0, 1)
def kk(g=1): return g * (ad(glide(190, 44, .3, .35, (1, .12)), .001, 11) + .3 * ad(noise(.3, 2000, 8000), .0004, 160))
def clap(g=1): n = noise(.22, 900, 6000); t = np.arange(len(n)) / SR; return g * n * (np.exp(-28*t) + .7*np.exp(-160*np.abs(t - .012)) )
def cloth(): return ad(noise(.18, 500, 2600), .03, 20)
def zapp(d): t = tt(d); return np.sign(np.sin(2*np.pi*(70 + 40*np.sign(np.sin(2*np.pi*31*t)))*t)) * noise(d, 200, 7000) * np.exp(-5*t)
def ev_play(e):
    t, n, *a = e
    if n == "key": put(t, key(), .95, .2 * rng.random() - .1); put(t, step(), .16)
    elif n == "run": put(t, key(), 1.2); put(t, step(), .9); put(t + .03, keys(76, .5), .16); put(t + .09, keys(83, .7), .14)
    elif n == "step": put(t, step(), .55 * a[0], .3 * rng.random() - .15)
    elif n == "hm": put(t, voice(*((210, 180), (190, 260))[a[0]], .28, (420, 900)), .3)
    elif n == "cloth": put(t, cloth(), .3)
    elif n == "select": put(t, keys(88, .6), .18); put(t, whoosh(.3, 1200, 6000), .14)
    elif n in ("pat", "tock"): put(t, ad(glide(260, 180, .08), .001, 40), .5); put(t, cloth(), .16)
    elif n == "idea": put(t, keys(81, .5), .2); put(t + .08, keys(88, .8), .2)
    elif n == "hop": put(t, whoosh(.2, 300, 1600), .25)
    elif n == "yank": put(t, whoosh(.45, 300, 5200), .75); put(t, slide(900, 160, .3), .14); put(t, boom(.7, .5), .6); put(t + .04, voice(520, 760, .28, (850, 1600)), .3)
    elif n == "launch": put(t, whoosh(.7, 200, 4200), .75); put(t, slide(160, 1500, .6), .12); put(t, boom(.9, .6), .7); put(t + .05, voice(420, 860, .5, (850, 1600)), .32)
    elif n == "fall": put(t, slide(1400, 260, .8), .08); put(t, voice(860, 420, .7, (850, 1600)), .28)
    elif n == "thud": g = a[0] * (.42 if a[1] else 1); put(t, boom(g, .5, 150, 44), .75); put(t, slap(g * .6), .5); put(t, cloth(), .3 * g)
    elif n == "bigthud": put(t, boom(1.5 * a[0], 1.1, 110, 30), 1); put(t, slap(a[0]), .7); [put(t, keys(m, 1.4), .13 * a[0]) for m in (45, 57, 64)]
    elif n == "laugh":
        for k in range(a[1] * 2): put(t + k * .115, voice((430, 560)[a[0]] - 12 * k + 30 * (k % 2), (350, 460)[a[0]] - 12 * k, .085, ((720, 1500), (900, 2000))[a[0]]), .36, (-.25, .25)[a[0]])
    elif n == "grow": put(t, slide(70, 320, .6), .3); put(t, boom(1.3, 1.2), .9); [put(t + .05, saw(m, .8, 900), .15) for m in (33, 45, 52)]
    elif n == "shrink": put(t, slide(900, 220, .3), .16)
    elif n == "err": put(t, zapp(.55), .55); put(t, saw(32, .6, 1400), .4); put(t, saw(33, .6, 1400), .4); put(t, boom(1.4, .9), .9)
    elif n == "sigh": put(t, noise(.7, 300, 1600) * np.sin(np.pi*np.linspace(0, 1, int(.7*SR))) ** 2, .2); put(t + .05, voice(230, 150, .5, (450, 900)), .22)
    elif n == "rumble": x = noise(a[0] + .1, 40, 220); put(t, x * np.linspace(.2, 1, len(x)), .8); [put(t + k * .045, tick(0), .2) for k in range(int(a[0] / .045))]
    elif n == "pop": g = .4 if a[0] else 1; put(t, pop(420 + 200 * rng.random()), .5 * g, .5 * rng.random() - .25); put(t, whoosh(.3, 400, 3000), .4 * g)
    elif n == "five": put(t, slap(1.3), 1.1); put(t, clap(), .5)
    elif n == "grab": put(t, slap(.5), .6); put(t, cloth(), .4)
    elif n == "strain": put(t, voice(260, 380, 1.1, (500, 1000)), .28, -.3); put(t, voice(340, 480, 1.1, (700, 1300)), .26, .3); put(t, creak(170, 1.1), .1)
    elif n == "slip": put(t, whoosh(.6, 300, 3600), .5); put(t, slide(400, 1300, .4), .1)
    elif n == "clack": put(t, slap(.9), .9); put(t, key(), 1.6); put(t + .08, key(), .6)
    elif n == "hit": put(t, slap(1.3), .85, .4 * rng.random() - .2); put(t, boom(1.1, .5, 170, 46), .9); a[0] and put(t - .06, whoosh(.16, 500, 3000), .5)
    elif n == "stop": put(t, slap(1.2), 1); put(t, boom(2.0, 2.2, 120, 26), 1.0); put(t, ad(noise(1.6, 1500, 9000), .001, 4), .3)
    elif n == "del": put(t, key(), .6); put(t, keys(96 - 24 * a[0], .22), .1, .5 * rng.random() - .25)
    elif n == "dread": put(t, saw(33, 2.7, 260, a=.5, rel=.6), .4); put(t, saw(34, 2.7, 260, a=.8, rel=.6), .28)
    elif n == "friend": [put(t + .035 * k, keys(m, 2.6), .22, .3 * (-1) ** k) for k, m in enumerate((53, 60, 65, 69, 72, 76, 84))]; put(t, boom(1.0, 1.6), .7); put(t, ad(noise(1.6, 3000, 11000), .01, 3), .12)
    elif n == "hug": put(t, boom(.4, .4), .4); put(t, cloth(), .6)
    elif n == "fall2": put(t, slide(1500, 240, .8), .1)
    elif n == "delall": put(t, key(), 1.5); put(t, pop(700), .6); put(t, whoosh(.2, 1500, 7000), .3)
def cp_play(e):
    t, n, *a = e
    if n == "squeak": put(t, voice(620, 900, .16, (1300, 2600)), .22, .3); put(t + .15, voice(900, 700, .12, (1300, 2600)), .16, .3)
    elif n == "scream": put(t, voice(520, 900, .55, (900, 1700)), .42, -.4); put(t, voice(560, 950, .55, (950, 1800)), .42, .4)
    elif n == "gasp": put(t, noise(.22, 700, 3800) * np.linspace(0, 1, int(.22*SR)) ** 2, .3); put(t + .12, voice(320, 520, .2, (700, 1500)), .3)
    elif n == "creaky": put(t, creak(110, .7), .28); put(t + .3, creak(160, .4), .2)
    elif n == "groan": put(t, creak(52, a[0]), .4); put(t, noise(a[0], 60, 700) * np.linspace(0, 1, int(a[0]*SR)) ** 2, .5)
    elif n == "grumble": [put(t + .3 * rng.random(), voice(170 + 260 * rng.random(), 190 + 160 * rng.random(), .16, (500 + 300 * rng.random(), 1200)), .16, 1.4 * rng.random() - .7) for _ in range(7)]
    elif n == "slam": put(t, boom(1.8, 1.8, 120, 26), 1.1); put(t, slap(1.2), .8); put(t, creak(70, .5), .4)
    elif n == "done": m = (65, 69, 72, 76, 77, 81, 84, 89)[a[0]]; put(t, keys(m, 1.2), .26, .08 * a[0] - .3); put(t, tick(1), .3)
    elif n == "merge": put(t, pop(380 + 60 * a[0]), .45); put(t, keys(60 + (0, 0, 4, 7, 9, 12, 16, 19, 24)[a[0]], 1.0), .2); put(t, boom(.4, .4), .5)
    elif n == "rewind":  # everything that happened, sucked backwards
        q = tt(a[0]); u = q / a[0]; put(t, noise(a[0], 300, 5200) * u ** 2 * (.5 + .5 * np.sign(np.sin(2*np.pi*(14 + 10*u)*q))), .4); put(t, np.sin(2*np.pi*np.cumsum(260 * 2 ** (2.4*u) * (1 + .06*np.sin(2*np.pi*19*q)))/SR) * u, .12); put(t + a[0], tick(1), .7); put(t + a[0], boom(.6, .5), .5)
    elif n == "undone": put(t, slide(700, 180, .35), .2); put(t, keys(57, .8), .2)
    elif n == "thump": put(t, kickd(), .9 * a[0] / 1.5); put(t, boom(.6 * a[0], .5, 90, 36), .8)
    elif n == "fizz": x = noise(.9, 3000, 9000) * np.exp(-3.5 * tt(.9)); put(t, x, .16, -.3); [put(t + .09 * k, keys(88 - 3 * k, .5), .09, -.3) for k in range(5)]
    elif n == "squeal": put(t, voice(700, 1300, .6, (1400, 2800)), .32, -.4)
    elif n == "through": x = noise(1.0, 500, 5000) * np.sin(np.pi * np.linspace(0, 1, SR)) ** 2; put(t, x[:SR], .2); put(t, keys(76, 2.4), .12); put(t + .05, keys(77, 2.4), .1)
    elif n == "gulp": put(t, slide(420, 160, .14), .22)
    elif n == "launch2": put(t, whoosh(.5, 200, 3800), .6); put(t, slide(180, 900, .4), .1)
SC = (57, 60, 64, 67, 69, 72, 76, 79, 81, 84)
def ge_play(e):  # shapes: glass for points, wire for lines, wood for corners
    t, n, *a = e
    if n == "ping": m = (76, 79, 84, 88, 91, 96)[a[0]]; put(t, keys(m, 1.8), .3); put(t, box(m + 12, .9), .08, .3); put(t, tick(1), .25)
    elif n == "label": [put(t + .045 * k, key(), .4) for k in range(a[0])]; put(t, keys(69, .9), .12); put(t, keys(76, .9), .1)
    elif n == "sweep": put(t, whoosh(.45, 500, 6000), .35); put(t, slide((180, 420)[a[0]], (620, 1500)[a[0]], .4), .1); put(t + .38, tick(1), .4)
    elif n == "foldup": d = a[0]; put(t, creak(120, d), .09); [put(t + d * k / 6, tick(0), .3) for k in range(6)]; [put(t + d * k / 5, keys(SC[k + 1], .7), .13, .3 * (-1) ** k) for k in range(5)]
    elif n == "snap": put(t, slap(.8), .7); put(t, tick(1), .8); put(t, keys((72, 57)[a[0]], 1.6), .25); put(t, keys((79, 64)[a[0]], 1.6), .2); a[0] and put(t, boom(1.0, .7), .8)
    elif n == "suck": d = a[0]; q = tt(d); put(t, noise(d, 120, 1500) * np.minimum(1, q / .6) * np.minimum(1, (d - q) / .25).clip(0, 1) * (.7 + .3 * np.sin(2*np.pi*5*q)), .42); put(t, saw(33, d, 200, a=.5, rel=.3), .25)
    elif n == "bonk": put(t, ad(glide(520, 300, .16), .001, 20), .6 * a[0]); put(t, slap(.7), .6 * a[0]); boing(t + .02, .18 * a[0])
    elif n == "knock": put(t, ad(glide(190, 120, .12), .001, 26), .9); put(t, tick(0), .5)
    elif n == "fly": d = a[0]; q = tt(d); put(t, noise(d, 300, 3500) * np.sin(np.pi * q / d) * (.6 + .4 * np.sin(2*np.pi*7*q)), .4); put(t, slide(140, 900, d), .1)
    elif n == "whirl": d = a[0]; q = tt(d); put(t, noise(d, 200, 1800) * np.sin(np.pi * q / d) * (.5 + .5 * np.sin(2*np.pi*np.cumsum(1.5 + 2.5 * np.sin(np.pi * q / d)) / SR)) ** 2, .5)
    elif n == "clank": put(t, thud(), .7); put(t, keys(45, .6), .25); put(t, tick(1), .5)
    elif n == "slide1": put(t, slide(900, 420, .9), .1); put(t, noise(.9, 800, 3000) * .5, .15)
    elif n == "mirror": [put(t + .05 * k, box(m, 1.6), .1, .8 * (-1) ** k) for k, m in enumerate((81, 81, 88, 88, 93, 93))]
    elif n == "align": [put(t + .02 * k, keys(m, 2.8), .2, .5 * (-1) ** k) for k, m in enumerate((57, 64, 69, 76, 81, 88))]; put(t, boom(.9, 1.2), .7); put(t, tick(1), .6)
    elif n == "open": put(t, boom(1.3, 1.6, 100, 28), .9); put(t, whoosh(1.4, 200, 3000), .5); [put(t + .1 * k, keys(m, 2), .15) for k, m in enumerate((57, 61, 64, 69, 73, 76))]
    elif n == "circ": put(t, keys(SC[min(a[0] + 1, 9)], 1.4), .24, .1 * a[0] - .4); put(t, whoosh(.3, 700, 5000), .2)
    elif n == "spiral": d = a[0]; k = 0; x = 0; [put(t + d * (1 - .84 ** j), keys(57 + (0, 3, 7, 10, 12)[j % 5] + 12 * (j // 5), .5), .13, .6 * np.sin(j)) for j in range(20)]
    elif n == "unroll": put(t, slide(700, 160, a[0]), .12); put(t, creak(150, a[0]), .12); put(t + a[0], slap(.7), .6); put(t + a[0], boom(.8, .6), .6)
    elif n == "turn": d = a[0]; put(t, noise(d, 90, 700) * np.sin(np.pi * tt(d) / d), .5); put(t, creak(75, d), .14); put(t + d, thud(), .6)
    elif n == "crumble": [put(t + a[0] * rng.random(), ad(noise(.2, 200, 3000), .001, 24), .4, 1.6 * rng.random() - .8) for _ in range(22)]; put(t, boom(1.4, 1.6, 90, 26), .9)
    elif n == "tdie": put(t, tick(0), .5, 1.4 * rng.random() - .7); put(t, slide(620 - 60 * a[0], 160, .5), .06); put(t + .55, pop(700), .12)
    elif n == "lock": m = SC[min(a[0], 9)]; put(t, slap(.5), .5); put(t, keys(m, 1.1), .24, .1 * a[0] - .4); put(t, keys(m + 7, 1.1), .1); put(t, kickd(), .4)
def re_play(e):
    t, n, *a = e
    if n == "evil": [put(t + k * .15, voice(150 - 9 * k, 112 - 7 * k, .12, (380, 820)), .5) for k in range(5)]; put(t, saw(33, 1.1, 300, a=.1, rel=.4), .25)
    elif n == "clash": g = 1 + .4 * a[0]; put(t, slap(1.2), .8 * g); [put(t, ad(np.sin(2*np.pi*f*tt(.9)), .001, 6), .1 * g, p) for f, p in ((1310, -.5), (1973, .5), (2741, 0))]; a[0] and put(t, boom(2.0, 1.8, 130, 28), 1.0)
# ------------------------------------------------ music, two beats a second
B = .5
def duck(d, t0, amt=.75):  # everything breathes with the kick
    ph = ((np.arange(int(d * SR)) / SR + t0) % B) / B; return 1 - amt * np.exp(-ph * 5)
def seq(t0, t1, notes, div, g, d=.5, f=keys, pan=.25, up=0):
    a, b, k = R(t0), R(t1), 0
    while a + k * div < b - .03:
        m = notes[k % len(notes)]
        if m: putr(a + k * div, f(m + up, d), g * (1 if k % 4 == 0 else .75), pan * (-1) ** k)
        k += 1
def bed(t0, t1, ms, g, cut=500, a=1.0): d = R(t1) - R(t0); [putr(R(t0), saw(m, d, cut, a=a, rel=min(.6, d / 3)), g, (i - 1) * .3) for i, m in enumerate(ms)]
prog = ((45, 57, 60, 64), (41, 57, 60, 65), (48, 55, 60, 64), (43, 55, 59, 62))
def part(t0, t1, g=1, arp=1, drum=1, bass=1, cut=900, lead=0, dbl=0):
    a, b, i = R(t0), R(t1), 0
    while a + i * B < b - .05:
        q = a + i * B; ch = prog[(i // 4) % 4]; left = b - q; n = min(B, left)
        if drum: putr(q, kk(), .55 * g * drum); (i % 2 and putr(q, clap(), .3 * g * drum)); [putr(q + h, hat(), (.1 if h else .06) * g * drum, .3) for h in (0, B / 2) if h < left]; dbl and [putr(q + h, hat(), .07 * g, -.3) for h in (B / 4, 3 * B / 4) if h < left]
        if bass: [putr(q + h, sub(ch[0] - 12 + (12 if dbl and h == B / 4 * 3 else 0), B / 4 * .95), .34 * g * bass) for h in ((B / 4, B / 2, 3 * B / 4) if dbl else (B / 2,)) if h < left]
        if arp: [putr(q + h * B / 4, keys(ch[1 + (h + i) % 3] + 12 * (1 + (h == 3)), .3), .085 * g * arp, .4 * (-1) ** h) for h in range(4) if h * B / 4 < left]
        if i % 4 == 0: d = min(4 * B, b - q); dk = duck(d, 0) if drum else 1; [putr(q, saw(m, d, cut, a=.02) * dk, .085 * g, (j - 1) * .4) for j, m in enumerate(ch[1:])]
        if lead: m = (76, 79, 81, 79, 84, 83, 79, 76, 77, 76, 72, 76, 74, 79, 83, 86)[i % 16]; putr(q, saw(m, min(B * .9, left), 3200, .009), .12 * g); left > B / 2 and i % 3 == 2 and putr(q + B / 2, saw(m + 3, B * .4, 3200, .009), .09 * g)
        i += 1
def drip(t0, t1, ns, g=.09, f=pizz, d=.35, div=B / 2): seq(t0, t1, ns, div, g, d, f)
CURI = (57, None, 64, None, 60, None, 64, None, 57, None, 65, None, 62, None, 64, None)
def tick_tock(t0, t1, g=.2, gap=.5):
    q, k = R(t0), 0
    while q < R(t1): putr(q, tick(k % 2), g, .4 * (-1) ** k); q += gap; k += 1
def hearts(t0, t1, g0=.95, k0=.94, g=.55):
    q, gp = R(t0), g0
    while q < R(t1): putr(q, kickd(), g); putr(q + .19, kickd(), g * .6); q += gp; gp = max(.42, gp * k0)
EVIL = ((45, 57, 60, 63), (46, 58, 61, 65), (44, 56, 59, 63), (45, 57, 60, 64))
RIFF = (45, None, 45, 48, None, 45, 51, 50)
def fight(t0, t1, g=1.0, cut=2200, lead=.8):  # low strings chop, the kick runs
    global prog
    prog = EVIL; part(t0, t1, g, cut=cut, dbl=1, lead=lead); seq(t0, t1, RIFF, B / 4, .13 * g, .16, lambda m, d: saw(m, d, 1500, .008), .2)
# ================ the music: a tarantella for one ball. Three notes to a beat, it only ever gets faster, and it stops dead for every mistake
SNEAK = (57, None, 60, None, 63, None, 60, 57, None, 56, None, 57, None, None, None, None)
TH = ((45, (57, 60, 64)), (45, (57, 60, 64)), (40, (56, 59, 62)), (45, (57, 60, 64)), (50, (57, 62, 65)), (45, (57, 60, 64)), (40, (56, 59, 62)), (45, (57, 60, 64)))
TM = (76,75,76, 72,71,72, 69,72,76, 81,None,None, 80,79,80, 77,76,77, 74,71,68, 69,None,None, 77,81,77, 74,77,74, 76,81,76, 72,76,72, 71,74,71, 68,71,68, 69,72,76, 69,None,None)
def mando(m, d=.22):  # a plucked pair of strings
    q = tt(d * 1.6); return (pizz(m, d * 1.6)[:len(q)] + .6 * pizz(m + .08, d * 1.6)[:len(q)])
def tara(t0, t1, g=1, beat=.42, up=0, drum=1, lead=1, fast=1.0):
    q, r1, k = R(t0), R(t1), 0
    while q < r1 - .06:
        b, ch = TH[(k // 2) % 8]; h = beat / 3; putr(q, pizz(b + (0, -5)[k % 2] + up, .4), .34 * g); putr(q, sub(b - 12 + up, beat * .5), .16 * g)
        for z in (1, 2):
            if q + z * h < r1: [putr(q + z * h, pizz(m + up, .16), .1 * g, .3 * n - .3) for n, m in enumerate(ch)]
        if drum: putr(q, kickd(), .34 * g * drum); [putr(q + z * h, hat(), .09 * g * drum, .3) for z in range(3)]; k % 2 and putr(q, snare(), .13 * g * drum)
        if lead:
            for z in range(3):
                m = TM[(k * 3 + z) % 48]
                if m and q + z * h < r1: putr(q + z * h, mando(m + up), .24 * g * lead, -.2); lead > 1 and putr(q + z * h, brass(m - 12 + up, h * .8), .1 * g)
        q += beat; k += 1; beat *= fast
# the advert has its own jingle: loud, major, always the same, and it stops dead when it is muted, frozen or skipped
hp_ = lambda x: x - lp(x, 480)
JM = (72, 76, 79, 76, 84, 79, 81, 79, 77, 81, 77, 74, 79, 76, 72, None)
def jing(t0, t1, g=1, beat=.2, up=0):
    q, r1, k = R(t0), R(t1), 0
    while q < r1 - .05:
        m = JM[k % 16]; m and (putr(q, box(m + up, .5), .13 * g), putr(q, brass(m - 12 + up, beat * .8), .15 * g, -.2)); k % 2 or putr(q, pizz((48, 43)[k // 2 % 2] + up, .3), .3 * g); putr(q, hat(), .1 * g, .3); k % 4 == 0 and putr(q, kickd(), .4 * g); k % 4 == 2 and putr(q, snare(), .2 * g)
        q += beat; k += 1
import subprocess
TM = json.loads((D / "marks.json").read_text()); A0, FK, R0, RJ, GR, W0, P0, QF, SN, S0, SX, UP, L0, C0, KK, JT, TH, CT, E0, SL, N1, OP = (TM[k] for k in ("A0", "FK", "R0", "RJ", "GR", "W0", "P0", "QF", "SN", "S0", "SX", "UP", "L0", "C0", "KK", "JT", "TH", "CT", "E0", "SL_", "N1", "OP"))
# two bands that never agree: SPEED is quick and high, STRENGTH is slow and low. Both share one tempo, so they can fit together
BT = 60 / 150
def zither(m, d=1.1, bend=0): q = tt(d); f = hz(m + bend * (1 - np.exp(-q * 9))) ; ph = 2*np.pi*np.cumsum(f)/SR; return sum(np.sin(k*ph) * np.exp(-(3.2 + 2.1*k)*q) / k ** .8 for k in range(1, 9)) * np.minimum(1, q/.0015) * .5 + ad(noise(d, 1800, 6000), .0005, 120) * .12
def flute(m, d, bend=1.0): q = tt(d); f = hz(m - bend * np.exp(-q * 14) + .18 * np.sin(2*np.pi*5.2*q) * np.minimum(1, q/.4)); ph = 2*np.pi*np.cumsum(f)/SR; e = np.minimum(1, q/.05) * np.minimum(1, (d - q)/.12).clip(0, 1); return e * (np.sin(ph) + .28*np.sin(2*ph) + .1*np.sin(3*ph) + .1 * noise(d, 1500, 5000)[:len(q)])
def taiko(g=1, f=92): q = tt(.9); return g * (np.tanh(1.8 * np.sin(2*np.pi*np.cumsum(f * (.52 + .9 * np.exp(-q * 26)))/SR)) * np.exp(-5.4 * q) + .5 * ad(noise(.9, 200, 2400), .0008, 34))
def rim(g=1): return g * (ad(noise(.09, 1200, 5200), .0005, 60) + .6 * ad(np.sin(2*np.pi*820*tt(.09)), .0005, 55))
def bass(m, d): q = tt(d); f = hz(m) * (1 + 1.2 * np.exp(-40 * q)); return np.tanh(2.4 * np.sin(2*np.pi*np.cumsum(f)/SR)) * np.minimum(1, (d - q)/.04).clip(0, 1) * np.exp(-1.8 * q)
def gong_(d=4.5, f0=98): q = tt(d); return sum(a * np.sin(2*np.pi*f0*r*q*(1 + .004*np.exp(-2*q)) + r) * np.exp(-k*q) * np.minimum(1, q/(.004 + .05*(r > 2))) for r, a, k in ((1, 1, .8), (1.48, .7, 1.0), (2.09, .6, 1.2), (2.76, .5, 1.5), (3.6, .4, 1.9), (5.1, .3, 2.6), (6.7, .2, 3.4)))
def drone(q0, q1, m=38, g=.05): d = q1 - q0; q = tt(d); putr(q0, sum(np.sin(2*np.pi*hz(m + a)*q*(1 + .0015*b)) for a in (0, 7, 12) for b in (-1, 1)) * np.minimum(1, q/.4) * np.minimum(1, (d - q)/.15).clip(0, 1), g)
ARP = [(62, 69, 74, 77, 74, 69, 81, 77), (58, 65, 70, 74, 70, 65, 77, 74), (65, 72, 77, 81, 77, 72, 84, 81), (60, 67, 72, 76, 72, 67, 79, 76)]; RTS = (38, 34, 41, 36)
def pl(m, d=.2): q = tt(d); f = hz(m); return ad(lp(2 * ((f * q) % 1) - 1 + 2 * ((f * 1.006 * q) % 1) - 1, 3600), .001, 17)
def fastb(q0, q1, g=1, dr=1, lo=1, b0=0, up=0):
    q, k = q0, 0
    while q < q1 - .03:
        b, i = divmod(k, 16); b = (b + b0) % 4; putr(q, pl(ARP[b][k % 8] + up), .15 * g, .5 * (-1) ** k)
        if dr: i % 4 == 0 and putr(q, kk(.9), .55 * g * dr); i in (4, 12) and putr(q, clap(), .3 * g * dr); putr(q, hat(1 if i % 4 == 2 else .45), .16 * g * dr, .3)
        if lo and i % 2 == 0: putr(q, bass(RTS[b] + (12 if i % 4 == 2 else 0), BT * .45), .3 * g * lo)
        q += BT / 4; k += 1
HV = ((38, 1.5), (38, .5), (41, 1), (36, 1), (34, 1.5), (34, .5), (36, 1), (33, 1))
def heavyb(q0, q1, g=1, dr=1, b0=0):
    q, k = q0, b0
    while q < q1 - .05:
        m, d = HV[k % 8]; d = min(d * BT, q1 - q); putr(q, brass(m, max(.12, d * .92)), .24 * g); putr(q, brass(m + 7, max(.12, d * .92)), .1 * g, .2); putr(q, bass(m - 0, max(.12, d * .95)), .34 * g)
        if dr: putr(q, taiko(1, 74), .6 * g * dr)
        q += d; k += 1
def both(q0, q1, g=1, b0=0): fastb(q0, q1, g * .95, 1, .5, b0); heavyb(q0, q1, .8 * g, .8, 0)
def roll(q1, n=6): [putr(q1 - BT / 4 * k, taiko(.35 + .1 * (n - k), 100), .5) for k in range(n, 0, -1)]
def runup(q0, ms, gap=.07, g=.16): [putr(q0 + gap * k, pl(m, .3), g) for k, m in enumerate(ms)]
drone(R(0), R(1.2), 38, .05); fastb(R(1.3), R(2.3), .9); heavyb(R(2.36), R(4.0), 1); [putr(R(t), pizz(m, .4), .3) for t, m in ((4.1, 62), (4.3, 65), (4.5, 62), (4.7, 65), (4.9, 62), (5.12, 57), (5.66, 50))]; heavyb(R(5.95), R(6.45), .7)
roll(R(A0)); fastb(R(A0), R(A0 + 1.68), 1.15); [putr(R(A0 + t), pizz(m, .5), .3) for t, m in ((1.9, 50), (2.15, 53), (2.45, 50), (2.72, 45), (2.95, 44))]
heavyb(R(R0 + .1), R(RJ - .1), 1); both(R(RJ + .16), R(RJ + .33), 1.1); [putr(R(RJ + .33 + t), pizz(m, .5), .28) for t, m in ((.25, 50), (.45, 49))]; heavyb(R(GR + .2), R(GR + 1.12), 1.05, 1, 4); [putr(R(GR + 1.4 + .2 * k), pizz(m, .4), .26) for k, m in enumerate((50, 57, 53, 57))]
fastb(R(W0), R(W0 + .22), 1); [putr(R(W0 + t), pizz(m, .4), .28) for t, m in ((.52, 74), (.72, 77), (1.0, 62), (1.25, 81))]; both(R(P0 - .08), R(QF - .03), 1.15)
drone(R(QF), R(SN), 50, .03); drone(R(QF), R(SN), 26, .05)
for k in range(int((R(SN) - R(QF) - .4) / (BT / 2))): putr(R(QF) + .3 + BT / 2 * k, box((74, 81, 77, 84, 72, 81, 77, 79)[k % 8] + 0, 1.2), .085, .5 * (-1) ** k)
putr(R(SN + .12), boom(1.2, 1), .7); runup(R(SN + .7), (62, 65, 69, 74)); [putr(R(S0 + .45 + .13 * k), pl(m), .16) for k, m in enumerate((74, 77, 81))]
drone(R(S0 + .6), R(SX), 26, .1); roll(R(SX), 8); both(R(SX + .05), R(UP - .45), 1.15, 1); putr(R(UP + .2), whistle(.5), 0); drone(R(UP + .95), R(L0 - .3), 45, .03); [putr(R(UP + 1.35 + .25 * k), pizz(m, .4), .26) for k, m in enumerate((38, 45, 41, 45, 38))]
drone(R(C0), R(C0 + 2), 26, .07); [putr(R(C0 + .75 + .45 * k), taiko(1, 60), .8) for k in range(3)]; heavyb(R(C0 + 2.4), R(C0 + 3.55), .5, .5)
for k, t in enumerate((2.6, 3.1, 3.46, 3.7, 3.86)): fastb(R(C0 + t), R(C0 + t) + .16, .7 + .12 * k, 0, 0, k)
both(R(C0 + 3.95), R(KK - .04), 1.2, 2); putr(R(KK + .1), gong_(4.5, 62), .3); putr(R(KK), boom(1.6, 1.4, 130, 28), .9)
drone(R(KK + .9), R(KK + 1.45), 50, .06); both(R(KK + 1.45), R(TH), 1.1); fastb(R(TH), R(CT - .1), 1.2, 1, 1, 2, 12); [putr(R(CT + .45) + .012 * k, box(m, 1.8), .16) for k, m in enumerate((62, 65, 69, 74))]
fastb(R(E0 + .35), R(E0 + 1.25), .7, .6); heavyb(R(E0 + 1.95), R(E0 + 3.2), .85); [putr(R(E0 + 3.55) + .02, pizz(62, .5), .28)]; both(R(E0 + 4.05), R(SL - .02), 1.2, 1)
for k in range(int((R(OP) - R(N1) - .5) / .21)): putr(R(N1) + .21 * k, pizz((74, 78, 81, 78, 76, 79, 83, 79)[k % 8], .3), .2, .3)
for k in range(9): putr(R(OP + 2.0) + .21 * k, pizz((74, 78, 81, 78, 76, 79, 81, 86, 86)[k], .3), .2 * (1 - .07 * k), .3 + .05 * k)
def clapp_(): n = int(.2 * SR); return ad(noise(.2, 900, 6000), .002, 18)[:n]
def lick(t, ms, g=.3, gap=.17): [putr(R(t) + gap * k, zither(m, 1.4, .0), g, .3 * (-1) ** k) for k, m in enumerate(ms) if m]
def bed(a, b, lo, hi, g, up=.5, dn=.6): d = R(b) - R(a); q = tt(d); x = noise(d, lo, hi)[:len(q)]; putr(R(a), x * np.minimum(1, q/up) * np.minimum(1, (d - q)/dn).clip(0, 1), g, -.3); x = noise(d, lo, hi)[:len(q)]; putr(R(a), x * np.minimum(1, q/up) * np.minimum(1, (d - q)/dn).clip(0, 1), g, .3)
for w in W:
    if w["b"] - w["a"] > .2: slowmo(w, 33)
last = [-1.0]
def li_play(e):
    t, n, *a = e
    if n == "lk":  # one heart lands: a tiny bright note, never too many at once
        if R(t) - last[0] < .045: return
        last[0] = R(t); m = (72, 74, 76, 79, 81, 84, 86, 88, 91)[int(a[0]) % 9]; put(t, pop(600 + 40 * (int(a[0]) % 9)), .16, .5 * rng.random() - .25); put(t, keys(m, .35), .1, .5 * rng.random() - .25)
    elif n == "big": put(t, slide(150, 330, .35), .2); put(t, keys(69, .5), .08)
    elif n == "small": put(t, slide(620, 260, .3), .12)
    elif n == "drain": put(t, slide(900, 90, a[0]), .16); put(t, noise(a[0], 200, 2400) * .5, .2)
    elif n == "beep": q = tt(.09); [put(t + .1 * k, ad(np.tanh(4 * np.sin(2*np.pi*f*q)), .002, 14), .09, .3) for k, f in enumerate(((880, 660), (880, 1320))[a[0]])]
    elif n == "horn": q = tt(.34); put(t, sum(np.tanh(3 * np.sin(2*np.pi*f*q)) for f in (392, 494)) * np.minimum(1, q / .01) * np.minimum(1, (.34 - q) / .04), .1, .2)
    elif n == "skid": q = tt(.45); put(t, np.sin(2*np.pi*np.cumsum(1500 - 900 * q + 90 * np.sin(2*np.pi*70*q)) / SR) * np.exp(-5 * q), .09); put(t, noise(.45, 900, 5000) * np.exp(-6 * q), .25)
    elif n == "hearts2": [put(t + .07 * k, box(m, 1.4), .13) for k, m in enumerate((76, 81, 84, 88))]
    elif n == "zap": q = tt(.2); put(t, np.tanh(3 * np.sin(2*np.pi*np.cumsum(180 + 2400 * np.exp(-26 * q))/SR)) * np.exp(-15 * q) * .16); put(t, ad(noise(.2, 2500, 12000), .001, 18), .2)
    elif n == "shot": q = tt(.6); put(t, np.tanh(3 * np.sin(2*np.pi*np.cumsum(1500 * np.exp(-9 * q) + 60)/SR)) * np.exp(-5 * q), .4); put(t, boom(1.6, .9, 150, 30), .9); put(t, ad(noise(.5, 400, 9000), .001, 9), .4)
    elif n == "zip": p = a[0]; d = .2; q = tt(d); put(t, noise(d, 900 * p, 6500)[:len(q)] * np.sin(np.pi * (q / d) ** .5) ** 2, .42); put(t, slide(420 * p, 1700 * p, .13), .1)
    elif n == "rock": [put(t + .05 * k + .02 * rng.random(), ad(noise(.16, 90, 1500), .001, 24), .42 - .06 * k, .6 * rng.random() - .3) for k in range(5)]; put(t, boom(.6, .5, 90, 34), .5)
    elif n == "freeze": put(t, slide(1500, 120, .5), .12); [put(t + .03 * k, box(m, 2.4), .12, .3 * (-1) ** k) for k, m in enumerate((86, 81, 74, 69))]
    elif n == "creak": put(t, creak(190, .45), .14)
    elif n == "steam": put(t, noise(.7, 2500, 9000) * np.exp(-4 * tt(.7)), .22)
    elif n == "peep": put(t, pop(900 + 160 * a[0]), .16, .3)
    elif n == "bk": put(t, ad(noise(.1, 500, 3800), .0005, 52), .42, .1 * a[0] - .1); put(t, ad(glide(300 - 30 * a[0], 120, .1), .0008, 34), .5)
    elif n == "jab": put(t, ad(noise(.12, 300, 3000), .0005, 48), .4); put(t, ad(glide(190, 62, .14, .5), .0008, 24), .75)
    elif n == "slap2": put(t, slap(1.1), 1.1); put(t, boom(.7, .7, 90, 34), .5)
    elif n == "drum": q = .3 * rng.random(); put(t, taiko(.7, 130 + 60 * q), .5, q - .15); put(t, rim(.9), .4)
    elif n == "crack": put(t, ad(noise(.2, 700, 9000), .0004, 34), .8); put(t, rim(1.2), .8); put(t + .03, rim(.8), .5)
    elif n == "flash": put(t, taiko(1.2, 66), .8); put(t, ad(noise(.3, 300, 8000), .001, 16), .25)
    elif n == "gong": put(t, gong_(4.5, 110), .1)
    elif n == "gong2": put(t, gong_(2.6, 196), .09)
    elif n == "hero2": put(t, whoosh(.4, 200, 1800), .3)
    elif n == "pour": d = R(t + a[0]) - R(t); q = tt(d); f = 900 + 500 * q / d + 260 * np.sin(2*np.pi*13*q) * np.sin(2*np.pi*3.1*q); put(t, (np.sin(2*np.pi*np.cumsum(f)/SR) * .3 + noise(d, 700, 3600)[:len(q)] * .6) * np.minimum(1, q/.06) * np.minimum(1, (d - q)/.08).clip(0, 1), .13)
    elif n == "thunder": q = tt(3.2); x = noise(3.2, 28, 260)[:len(q)]; put(t + .12, x * np.minimum(1, q/.02) * (np.exp(-1.5*q) + .5 * np.exp(-((q - .7)/.25) ** 2)), 1.1); put(t + .1, ad(noise(.4, 300, 7000), .001, 11), .4)
    elif n == "say":  # a megaphone: a voice through a tin horn
        z, k = a; d = .16 + .16 * min(z, 3); x = voice(300 - 45 * min(z, 3) + 22 * k, 240 - 40 * min(z, 3) + 18 * k, d, (900, 2100)); x = np.tanh(3 * x / (np.abs(x).max() + 1e-9)); put(t, hp_(x), .14 + .12 * min(z, 3), .2 * (k - 2) / 2); z >= 3 and (put(t, saw(41, 1.0, 900, a=.01, rel=.6), .4), put(t, noise(.9, 200, 3000) * np.exp(-3 * tt(.9)), .3))
    elif n == "bnc":  # a rubber ball: small is a tock, big is a boom
        g, k = a; d = .1 + .3 * g; q = tt(d); f = 330 - 250 * g ** .5; put(t, ad(np.sin(2*np.pi*np.cumsum(f * (1 + .7 * np.exp(-q * 40)))/SR), .001, 26 - 16 * g), (.16 + .5 * g) * k); put(t, ad(noise(.03, 300, 2400), .001, 90), .07 * k)
    elif n == "roll": d, g = a; q = tt(d); x = noise(d, 40, 150 + 500 * (1 - g))[:len(q)]; put(t, x * (.7 + .3 * np.sin(2*np.pi*(5 - 2*g)*q)) * np.sin(np.pi * q / d) ** .6, .12 + .5 * g)
    elif n == "tink": put(t, ad(np.sin(2*np.pi*3100*tt(.16)) + .5*np.sin(2*np.pi*5230*tt(.16)), .001, 34), .16)
    elif n == "growl":  # an empty stomach
        g = a[0]; d = .5 + .32 * g; q = tt(d); f = 62 + 26 * np.sin(2*np.pi*2.3*q / d) + 9 * np.sin(2*np.pi*7*q); x = np.tanh(2.2 * np.sin(2*np.pi*np.cumsum(f)/SR) * (1 + .7 * np.sin(2*np.pi*(17 + 5*np.sin(3*q))*q))); x = lp(x, 620) + .3 * noise(d, 80, 420)[:len(q)]; put(t, x * np.sin(np.pi * q / d) ** .7, .34 + .16 * g)
    elif n == "munch": [put(t + .045 * k, ad(noise(.07, 500 - 100 * k, 3600), .001, 40), .34 - .07 * k, .1) for k in range(3)]; put(t, thud(), .12)
    elif n == "frenzy": [put(t + a[0] * rng.random(), ad(noise(.07, 400, 3800), .001, 40), .2, 1.6 * rng.random() - .8) for _ in range(90)]; [put(t + a[0] * rng.random(), slide(260, 420, .1), .1, 1.4 * rng.random() - .7) for _ in range(14)]
    elif n == "crowd": [put(t + a[0] * .8 * rng.random(), voice(210 + 160 * rng.random(), 190 + 160 * rng.random(), .3, (600 + 200 * rng.random(), 1300)), .1, 1.6 * rng.random() - .8) for _ in range(40)]
    elif n == "gush": put(t, noise(1.6, 150, 3400) * np.minimum(1, tt(1.6) / .5) * np.minimum(1, (1.6 - tt(1.6)) / .3).clip(0, 1), .42); put(t, saw(31, 1.6, 200, a=.4, rel=.3), .25); [put(t + .3 + 1.1 * rng.random(), pop(300 + 500 * rng.random()), .1, 1.4 * rng.random() - .7) for _ in range(24)]
    elif n == "zz": put(t, noise(.7, 180, 900) * np.hanning(int(.7 * SR)), .16 if a[0] else .1); put(t, glide(130, 95, .5, 1, (1, .4, .2)) * np.hanning(int(.5 * SR)), .05)
    elif n == "tick": put(t, tick(a[0]), .22)
    elif n == "heavy": put(t, boom(.5, .5), .5); put(t, creak(150, .35), .1)
    elif n == "baa": q = tt(.5); put(t, voice(330, 290, .5, (750, 1400))[:len(q)] * (.6 + .4 * np.sin(2*np.pi*9*q)[:len(voice(330, 290, .5, (750, 1400)))]), .16, .3)
    elif n == "alarm":
        for r in range(4):
            for k in range(3): q = tt(.075); put(t + r * .42 + k * .1, np.sign(np.sin(2*np.pi*1560*q)) * np.hanning(len(q)) ** .3, .16)
    elif n == "send": put(t, whoosh(.35, 500, 5200), .5); put(t, slide(420, 1250, .22), .13); put(t, pop(500), .5); put(t, boom(.5, .4), .5)
    elif n == "dotoff": put(t, slide(620, 260, .16), .16); put(t, tick(0), .3)
    elif n == "dstep": put(t, pop(330 + 70 * a[0]), .28); put(t, step(), .2)
    elif n == "dot":  # three rising notes: a message for him, a countdown for everybody else
        g = a[1]; put(t, keys((69, 72, 76)[a[0]], .8), .2 * min(g, 1.2)); put(t, box((81, 84, 88)[a[0]], .8), .12 * min(g, 1.2))
        if g > 1.6: put(t, brass((45, 48, 52)[a[0]], .34), .2 * g / 1.8); put(t, kickd(), .8 * g / 1.8); put(t, boom(.8, .5), .4 * g / 1.8)
    elif n == "zz": put(t, noise(.7, 180, 900) * np.hanning(int(.7 * SR)), .16 if a[0] else .1); put(t, glide(130, 95, .5, 1, (1, .4, .2)) * np.hanning(int(.5 * SR)), .05)
    elif n in ("bz", "swarm"):  # the most annoying sound in the world, kept quiet
        for v in range(1 if n == "bz" else 7):
            d = max(.12, a[0]); q = tt(d); f = 560 * 2 ** (((a[1] if n == "bz" else 5 * rng.random() - 3)) / 12) * (1 + .06 * np.sin(2*np.pi*(1.3 / d)*q + v) + .012 * np.sin(2*np.pi*27*q)); ph = np.cumsum(f) / SR; x = lp(2 * (ph % 1) - 1, 3200) * np.minimum(1, q / .05) * np.minimum(1, (d - q) / .06).clip(0, 1); put(t, x, .11 if n == "bz" else .06, 0 if n == "bz" else 1.4 * rng.random() - .7)
    elif n == "pt": put(t, box(84 + a[0] * 2, .4), .13); put(t, tick(1), .2)
    elif n == "tee": [put(t + .09 * k, voice(1150 - 40 * (k % 3), 900, .07, (1700, 3000)), .24, .2) for k in range(7)]
    elif n == "birds": [put(t + .13 * k, slide(2100 + 500 * (k % 2), 2700 + 300 * (k % 3), .08), .05, .6 * (-1) ** k) for k in range(8)]
    elif n == "tip": put(t, pizz(45 + a[0], .3), .3); put(t, creak(150, .12), .05)
    elif n == "hero": [put(t + .09 * k, brass(m, .16 if k < 3 else .8), .22) for k, m in enumerate((57, 61, 64, 69))]; put(t + .27, brass(64, .8), .16); put(t + .27, ad(noise(1.2, 3000, 10000), .002, 4), .16)
    elif n == "glug": put(t, slide(240 + 40 * a[0], 420 + 60 * a[0], .16), .3); put(t + .1, pop(260), .3)
    elif n == "burp": x = voice(150, 82, .55, (420, 800)); put(t, x * (.6 + .4 * np.sign(np.sin(2*np.pi*31*tt(.55)[:len(x)]))), .55)
    elif n == "boing2": boing(t, .5, 130); put(t, boom(.9, .6), .6)
    elif n == "pfft": d = a[0]; q = tt(d); put(t, noise(d, 300, 2600) * (.5 + .5 * np.sign(np.sin(2*np.pi*np.cumsum(46 + 30 * np.sin(2*np.pi*1.7*q))/SR))) * np.minimum(1, (d - q)/.2).clip(0, 1), .26); put(t, slide(900, 230, d, .2), .07)
    elif n == "snore": x = snore(1.0); put(t, x, .5 + .13 * a[0]); put(t, glide(70, 95, .45, 1, (1, .6, .4, .2)) * np.hanning(int(.45 * SR)), .2 + .05 * a[0])
    elif n == "ding": put(t, keys(91, .6), .1, .7 * (-1) ** a[0]); put(t + .08, keys(96, .6), .08, .7 * (-1) ** a[0])
    elif n == "whistle": put(t, whistle(.45), .16)
    elif n == "cricket":
        for r in range(2):
            for k in range(4): q = tt(.035); put(t + r * .55 + k * .055, np.sin(2*np.pi*4300*q) * np.hanning(len(q)), .08, .5)
for e in EV: ev_play(e); cp_play(e); ge_play(e); re_play(e); li_play(e)

x = np.stack([L[:N], Rr[:N]], 1); wet = np.zeros_like(x)      # a small room
for d, g in ((.023, .16), (.041, .11), (.067, .08), (.097, .05)): k = int(d * SR); wet[k:] += g * x[:-k, ::-1]
x += wet; x = np.tanh(x * 1.6)
x *= .57 / np.abs(x).max(); x[:96] *= np.linspace(0, 1, 96)[:, None]; x[-480:] *= np.linspace(1, 0, 480)[:, None]
w = wave.open(str(D / "master.wav"), "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes()); w.close()
m = np.abs(x).max(1); print("peak", m.max(), " ".join("%d" % (20*np.log10(np.sqrt((x[i:i+SR//4]**2).mean())+1e-6)) for i in range(0, N, SR//4)))
