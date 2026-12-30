#!/usr/bin/env python3
"""All sound for SPARK vs REFLECTION, made from scratch. events.cjs says what happens when. Writes master.wav."""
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
    n = int(min(d, 1.1) * SR); u = np.linspace(0, 1, n); putr(b - n / SR, noise(n / SR, 300, 5000)[:n] * u ** 4, .3); putr(b - n / SR, glide(90, 700, n / SR, 2.2, (1, .4, .2))[:n] * u ** 3, .16)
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
for e in EV: ev_play(e)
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
for e in EV: cp_play(e)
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
for e in EV: ge_play(e)
for t, n, *a in EV:  # the reflection: everything Spark does, lower and hollow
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
R0 = R; mp = lambda t: t + (0 if t < 99.1 else 11.4 if t < 128.75 else 17.15 if t < 206 else 22.45 if t < 233.8 else 55.55)
R = lambda t: R0(mp(t))
# 1 the unknown dimension
bed(.2, 9.4, (45, 46), .05, 240, 1.5); drip(3.0, 9.2, CURI); drip(9.8, 14.6, (76, None, None, 81, None, None, 83, None), .07, keys, 1.2); bed(9.8, 14.6, (45, 52, 57), .045, 420, 1)
drip(16.6, 22.0, CURI, .12); bed(17.6, 22.0, (41, 53, 57), .05, 500, 1)
prog = ((45, 57, 60, 64), (46, 58, 62, 65), (45, 57, 60, 64), (44, 56, 59, 64))
part(23.0, 26.5, .8, cut=1200, dbl=1); tick_tock(28.6, 33.6, .25); bed(28.4, 33.8, (45, 51), .05, 280, .8); bed(34.0, 38.2, (33, 45, 46), .11, 320, .8); hearts(35.8, 38.2)
part(38.5, 41.4, .9, cut=2000, dbl=1)
# 2 the angle problem
prog = ((45, 57, 60, 64), (43, 55, 59, 62), (41, 57, 60, 65), (40, 56, 59, 64))
drip(43.0, 45.4, CURI, .13); bed(43.0, 45.4, (45, 52), .05, 400, .5); drip(46.2, 49.0, (57, None, 63, None, 60, None, 63, None), .14); bed(46.2, 49.0, (45, 51), .06, 320, .6)
part(49.6, 52.2, .7, drum=.6, cut=900); bed(53.0, 55.6, (41, 53, 56), .06, 360, .8); drip(53.4, 55.6, (68, None, None, None, 65, None, None, None), .08, keys, 1.6)
part(55.6, 58.0, .75, drum=.8, cut=1000, dbl=1); part(59.6, 62.2, .85, cut=1200, lead=.6); drip(62.4, 65.6, CURI, .13); bed(62.4, 65.6, (45, 52, 57), .05, 600, .6)
part(66.1, 71.2, 1.0, cut=2000, dbl=1, lead=.9)
# 3 the symmetry trap: every phrase is answered backwards
bed(72.2, 88.2, (45, 52, 57), .045, 380, 1.5)
for k in range(8):
    p = (69, 72, 76, 81) if k % 2 == 0 else (69, 71, 77, 80)
    for j, m in enumerate(p): putr(R(72.8) + k * 2 + j * .25, box(m, .9), .15, -.7); putr(R(72.8) + k * 2 + 1.75 - j * .25, box(m, .9), .12, .7)
drip(79.5, 82.4, CURI, .12); hearts(86.8, 88.4, .5, .95, .6)
# 4 the circle and the spiral
prog = ((45, 57, 60, 64), (48, 55, 60, 64), (41, 57, 60, 65), (43, 55, 59, 62))
drip(99.6, 101.4, CURI, .12); part(101.6, 107.7, .95, cut=1500, dbl=1, lead=.6); bed(110.5, 112.2, (45, 52), .05, 300, .4); bed(112.2, 119.6, (41, 53, 57, 60), .05, 700, 1)
part(120.1, 124.3, .9, cut=1700, dbl=1, up=0) if False else part(120.1, 124.3, .9, cut=1700, dbl=1)
drip(124.6, 125.8, (57, None, 63, None, 57, None, 63, None), .13); drip(129.0, 132.9, CURI, .1); bed(129.0, 134.0, (45, 52, 57), .05, 400, .8)
bed(134.2, 137.6, (41, 57, 60, 65), .07, 900, .5)
# 5 two dimensions to three
drip(137.6, 141.0, CURI, .12); bed(137.4, 141.4, (45, 52, 57), .045, 600, .8); drip(143.4, 146.2, CURI, .12); part(146.3, 150.0, .9, cut=1500, dbl=1)
bed(150.4, 156.2, (45, 51, 57), .05, 380, 1); drip(151.6, 156.2, (57, None, None, 63, None, None, 60, None), .14); part(156.5, 162.4, .9, drum=.8, cut=1200, dbl=1)
tick_tock(164.0, 169.4, .3); bed(164.0, 169.4, (41, 53, 60), .05, 500, 1); bed(169.8, 171.4, (53, 60, 64, 69), .06, 900, .3); bed(172.2, 174.4, (33, 45, 46), .12, 320, .4)
# 6 the fourth dimension
bed(174.4, 180.4, (33, 45, 52, 58), .085, 700, 2.0); drip(174.6, 180.4, (81, 76, 83, 78, 85, 80, 78, 83), .07, keys, 1.4)
prog = ((45, 57, 61, 64), (47, 59, 63, 66), (43, 55, 59, 62), (45, 57, 61, 64))
part(180.7, 183.4, .85, cut=1400, dbl=1); bed(184.6, 187.0, (45, 51), .06, 300, .5); part(187.2, 188.9, .85, cut=1400, dbl=1)
bed(191.0, 196.4, (41, 48, 55), .06, 420, 1.5); drip(192.6, 196.4, (83, None, None, 79, None, None, 76, None), .08, keys, 2.0)
prog = ((41, 57, 60, 65), (43, 55, 59, 62), (45, 57, 60, 64), (48, 55, 60, 64)); part(196.6, 202.2, .75, drum=.6, cut=1300, lead=.6); drip(202.7, 203.9, CURI, .13)
# 7 everything comes apart
hearts(206.4, 208.0, .4, 1, .6); bed(208.9, 210.7, (33, 45), .08, 300, .4)
prog = ((45, 57, 60, 64), (46, 58, 62, 65), (43, 55, 58, 62), (44, 56, 59, 64)); part(210.9, 219.1, 1.0, cut=2000, dbl=1)
bed(219.7, 223.0, (33, 45, 46), .1, 340, .3); hearts(219.7, 223.0, .8, .95, .7); drip(221.8, 223.2, (76, None, 79, None, 84, None, 88, None), .09, keys, .9)
prog = ((41, 57, 60, 65), (43, 55, 59, 62), (45, 57, 60, 64), (43, 59, 62, 67)); bed(223.4, 225.2, (41, 53, 60), .06, 700, .3); part(225.2, 230.5, 1.0, cut=2400, dbl=1, lead=1)
bed(230.9, 233.4, (53, 60, 64, 69), .07, 1000, .4); drip(231.2, 233.4, (84, None, 81, None, 77, None, 81, None), .09, keys, 1.2)
# 8 the way home
part(234.4, 237.0, .85, cut=1800, dbl=1); bed(237.2, 241.4, (41, 53, 57, 60), .06, 800, .8); drip(237.4, 241.2, (89, 88, 84, 81, 77, 76, 72, 69), .07, keys, 1.2)
drip(242.4, 244.4, CURI, .11); prog = ((41, 57, 60, 65), (48, 55, 60, 64), (43, 55, 59, 62), (45, 57, 60, 64)); part(245.4, 247.7, 1.0, cut=2000, lead=1)
bed(248.0, 255.5, (33, 45, 46), .07, 260, 2.0); tick_tock(249.8, 255.4, .22)

R = R0; EVIL = ((45, 57, 60, 63), (46, 58, 61, 65), (44, 56, 59, 63), (45, 57, 60, 64))
RIFF = (45, None, 45, 48, None, 45, 51, 50)
def fight(t0, t1, g=1.0, cut=2200, lead=.8):  # low strings chop, the kick runs
    global prog
    prog = EVIL; part(t0, t1, g, cut=cut, dbl=1, lead=lead); seq(t0, t1, RIFF, B / 4, .13 * g, .16, lambda m, d: saw(m, d, 1500, .008), .2)
# it does not get up
bed(90.9, 97.0, (45, 46, 51), .06, 260, 1.5); drip(91.2, 93.0, (76, None, None, None, 77, None, None, None), .07, keys, 1.8); hearts(93.0, 97.2, .9, .93, .7); tick_tock(95.0, 97.0, .22)
fight(97.6, 99.1, .85, 1400, 0); drip(99.1, 99.8, (57, None, 63, None), .16); bed(100.6, 101.9, (33, 45, 46), .1, 320, .1); fight(102.3, 105.0); bed(105.0, 107.5, (33, 45, 51), .1, 340, .2); hearts(105.2, 107.5, .6, .92, .8)
bed(107.8, 110.6, (53, 60, 64, 69), .07, 1000, .1); fight(108.4, 110.5, .7, 1600, 0)
# round and round
bed(136.9, 138.0, (33, 45, 46), .1, 400, .2); fight(138.0, 141.9, 1.05, 2600, 1); tick_tock(142.2, 143.6, .3); drip(142.2, 143.7, (57, None, 60, None, 63, None, 60, None), .16); bed(144.5, 146.0, (53, 60, 64, 69), .07, 1100, .1)
# one edge, three of them
fight(221.4, 224.4, 1.05); bed(224.5, 225.6, (33, 45, 46), .1, 340, .1); drip(225.6, 227.2, (69, 70, 69, 66, 69, 70, 72, 75), .13, pizz, .3, B / 4); fight(225.9, 227.2, .7, 1500, 0); bed(227.9, 229.4, (33, 34), .09, 260, .1)
# every blow comes back
bed(256.1, 258.0, (33, 45, 46), .11, 360, .3); fight(258.0, 260.9, 1.0); fight(260.9, 264.0, 1.15, 2800, 1); # the door shows somebody who is late
bed(32.3, 33.1, (57, 58, 63), .05, 420, .2)
# seven of them
bed(264.2, 266.7, (33, 45, 46), .11, 380, .3); hearts(265.3, 266.6, .5, .93, .8); drip(265.0, 266.2, (57, 60, 63, 66, 69, 72, 75, 78), .1, keys, .8, B / 4)
fight(266.7, 269.1, 1.2, 2900, 1); fight(269.4, 270.95, 1.3, 3200, 1); drip(269.4, 270.9, (81, 84, 87, 84), .12, keys, .3, B / 4)
bed(271.3, 272.6, (33, 45, 46), .1, 340, .2); tick_tock(271.5, 272.3, .25); bed(272.8, 274.7, (33, 40), .06, 260, .5)
bed(274.8, 276.6, (53, 60, 64, 69, 76), .08, 1300, .1)
def mirrored(t0, n, g=.13):  # one plays, all the others have to follow
    for k in range(n):
        p = ((69, 72, 76, 81), (69, 71, 77, 80), (72, 76, 79, 84), (69, 72, 77, 81))[k % 4]
        for j, m in enumerate(p):
            putr(R(t0) + k * 1.1 + j * .137, pizz(m, .5), g * 1.5, .6)
            for d, v in ((.4, -.8), (.47, -.3), (.55, .1)): putr(R(t0) + k * 1.1 + d + j * .137, box(m - 12 * (v < 0), .8), g * .7, v)
mirrored(275.8, 4); bed(278.9, 280.9, (45, 52, 57), .06, 420, .5); hearts(281.1, 282.2, .4, .95, .7)
bed(282.3, 284.9, (41, 48, 57), .06, 420, .8); drip(282.5, 284.7, (72, None, None, None, 69, None, None, None), .09, keys, 1.8)
bed(285.2, 289.1, (53, 60, 65, 69), .09, 1300, .2); drip(285.2, 289.1, (77, 81, 84, 88, 89, 88, 84, 81), .1, keys, 1.4)

x = np.stack([L[:N], Rr[:N]], 1); wet = np.zeros_like(x)      # a small room
for d, g in ((.023, .16), (.041, .11), (.067, .08), (.097, .05)): k = int(d * SR); wet[k:] += g * x[:-k, ::-1]
x += wet; x = np.tanh(x * 1.6)
x *= .72 / np.abs(x).max(); x[:96] *= np.linspace(0, 1, 96)[:, None]; x[-480:] *= np.linspace(1, 0, 480)[:, None]
w = wave.open(str(D / "master.wav"), "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes()); w.close()
m = np.abs(x).max(1); print("peak", m.max(), " ".join("%d" % (20*np.log10(np.sqrt((x[i:i+SR//4]**2).mean())+1e-6)) for i in range(0, N, SR//4)))
