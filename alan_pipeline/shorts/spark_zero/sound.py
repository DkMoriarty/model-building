#!/usr/bin/env python3
"""All sound for SPARK vs. ZERO, made from scratch. events.cjs says what happens when. Writes master.wav."""
import json, wave
from pathlib import Path
import numpy as np
D = Path(__file__).parent
C = json.loads((D / "cues.json").read_text()); SR = 48000; rng = np.random.default_rng(12)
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
def clk(hi): return ad(noise(.06, 2200 if hi else 1500, 7000), .0004, 120) + .6 * ad(np.sin(2*np.pi*(1850 if hi else 1320)*tt(.06)), .0004, 80)
SCALE = (0, 60, 62, 64, 67, 69, 72, 74, 76, 79)
def zero_play(e):
    t, n, *a = e
    if n == "out": put(t, pop(500), .35); put(t, box(SCALE[a[0]] + 12, .9), .2, .2)
    elif n == "plink": put(t, box(SCALE[a[0]] + 24, .4), .07, .3); put(t, tick(0), .3, .3)
    elif n == "back": put(t, key(), .8); put(t, slide(520, 380, .04), .05)
    elif n == "gkey": put(t, key(), 1.1); put(t, ad(glide(130, 70, .3), .002, 12), .55); put(t, keys(50, .7), .1)
    elif n == "ghost": put(t, saw(86, 1.4, 1400, a=.5, rel=.6), .05); put(t, keys(74, 1.6), .1); put(t + .02, keys(75, 1.6), .08)
    elif n == "sweep": put(t, whoosh(.35, 900, 8000), .5); put(t, slide(400, 1900, .3), .1)
    elif n == "gone": put(t, pop(760), .5); put(t, ad(noise(.5, 3000, 11000), .001, 9), .2)
    elif n == "incoming": put(t, whoosh(.62, 200, 2600) * np.linspace(.2, 1, int(.62 * SR)), .5); put(t, slide(900, 210, .6), .05)
    elif n == "count":
        soft, k = a
        if soft: put(t, box(76, 2.2), .22); put(t, step(), .6)
        else: put(t, boom(1.7, 1.3, 112, 29), 1); put(t, slap(.9), .55); [put(t, ad(np.sin(2*np.pi*hz(38 + min(k, 20) * .5)*r*tt(1.6)), .002, 2.6 + r), .16 / r) for r in (1, 2.76, 5.4)]
    elif n == "mark": put(t, saw(62, .5, 2200, rel=.3), .14); put(t, saw(63, .5, 2200, rel=.3), .14); put(t, whoosh(.25, 900, 5000), .2)
    elif n == "launch2": put(t, whoosh(.6, 200, 3800), .7); put(t, voice(420, 300, .3, (700, 1300)), .3)
    elif n == "off": put(t, slide(900, 40, .5), .3); put(t, ad(noise(.2, 200, 3000), .001, 20), .5)
    elif n == "sting": [put(t, saw(q, 1.1, 2600, a=.003, rel=.7), .13) for q in (50, 56, 61, 62, 73)]
    elif n in ("pant", "gasp"):
        for k in range(3 if n == "pant" else 1): put(t + k * .28, noise(.2, 600, 3000) * np.sin(np.pi*np.linspace(0, 1, int(.2*SR))), .24); n == "pant" and put(t + .14 + k * .28, noise(.13, 300, 1500) * np.sin(np.pi*np.linspace(0, 1, int(.13*SR))), .2)
        n == "gasp" and put(t + .06, voice(420, 560, .18, (800, 1500)), .26)
    elif n == "catch": put(t, slap(1.3), .9); put(t, boom(1.4, .8), .8); put(t + .03, voice(300, 210, .4, (500, 1000)), .4)
    elif n == "strain1": put(t, voice(230, 300, 1.6, (480, 950)), .26)
    elif n == "creak": put(t, creak(120, .6), .2); put(t + .1, voice(290, 360, .5, (520, 1050)), .26)
    elif n == "heart": pass
    elif n == "incoming2": d = 2.0; u = np.linspace(0, 1, int(d * SR)); put(t, noise(d, 40, 900) * u ** 2, .7); put(t, saw(26, d, 260, a=1.2, rel=.05), .5); put(t, saw(27, d, 260, a=1.6, rel=.05), .4); put(t, glide(70, 520, d, 2, (1, .3)) * u ** 3, .2)
    elif n == "zero": put(t, boom(2.4, 2.6, 100, 22), 1.1); put(t, slap(1.2), .8); [put(t, ad(np.sin(2*np.pi*hz(38)*r*tt(.34)), .002, 1), .2 / r) for r in (1, 2.76, 5.4)]
    elif n == "rocket": q = tt(.8); put(t, slide(500, 2300, .8, .2), .05); put(t, whoosh(.8, 700, 5000), .2)
    elif n == "burst": pan = .6 * rng.random() - .3; put(t, boom(1.1, 1.0, 140, 40), .6, pan); put(t, ad(noise(.9, 900, 9000), .001, 6), .35, pan); [put(t + .12 + .5 * rng.random(), tick(1), .16, 1.2 * rng.random() - .6) for _ in range(14)]
    elif n == "hey": put(t, voice(480, 640, .16, (900, 2000)), .32, .2); put(t + .2, voice(640, 520, .26, (900, 2000)), .34, .2)
for e in EV: ev_play(e); zero_play(e)
# ------------------------------------------------ music
B = .5
def seq(t0, t1, notes, div, g, d=.5, f=keys, pan=.25, up=0):
    a, b, k = R(t0), R(t1), 0
    while a + k * div < b - .03:
        m = notes[k % len(notes)]
        if m: putr(a + k * div, f(m + up, d), g * (1 if k % 4 == 0 else .75), pan * (-1) ** k)
        k += 1
def bed(t0, t1, ms, g, cut=500, a=1.0): d = R(t1) - R(t0); [putr(R(t0), saw(m, d, cut, a=min(a, d / 3), rel=min(.6, d / 3)), g, (i - 1) * .3) for i, m in enumerate(ms)]
HAPPY = ((41, 57, 60, 65), (48, 55, 60, 64), (50, 57, 62, 65), (46, 58, 62, 65)); DARK = ((38, 57, 62, 65), (34, 58, 62, 65), (41, 57, 60, 65), (45, 57, 61, 64))
TUNE = (77, None, 81, 77, 84, None, 81, None, 79, None, 76, 79, 72, None, 76, None, 74, None, 77, 74, 81, None, 77, None, 74, 77, 81, 82, 81, 77, 74, None)
HUNT = (74, 74, 77, 74, 81, 80, 77, 74, 70, 70, 74, 77, 82, 81, 77, 74, 77, 77, 81, 84, 89, 86, 84, 81, 81, 85, 88, 85, 81, 80, 76, 73)
def bounce(t0, t1, g=1, tune=1):  # plucked and silly
    a, b, i = R(t0), R(t1), 0
    while a + i * B / 2 < b - .05:
        q = a + i * B / 2; ch = HAPPY[(i // 8) % 4]
        if i % 2 == 0: putr(q, pizz(ch[0] + (0 if i % 4 == 0 else 7), .4), .5 * g); putr(q, kk(), .3 * g) if i % 4 == 0 else putr(q, clap(), .14 * g)
        else: [putr(q, pizz(m, .3), .13 * g, .4) for m in ch[1:]]
        putr(q, hat(), (.05 if i % 2 else .09) * g, -.3); m = TUNE[i % 32]
        if tune and m: putr(q, keys(m, .4), .15 * g * tune, .15); putr(q, pizz(m, .3), .12 * g * tune, .15)
        i += 1
# every discovery adds a layer
seq(2.3, 6.6, (65, None, None, 69, None, None, 72, None), B / 2, .11, 1.0)
seq(6.65, 9.0, (65, 69, 72, 69, 67, 72, 76, 72), B / 2, .12, .6, pizz); bed(6.65, 9.0, (41, 53, 60), .05, 400, .5)
bounce(9.05, 12.4, .85, 1); bounce(12.5, 13.5, 1.0, 1)
seq(14.6, 17.1, (77, None, None, 72, None, None, 69, None), B / 2, .1, 1.3); bed(14.6, 17.0, (41, 53, 57), .05, 380, .6)
# the clock: only from the moment it runs by itself
bed(17.3, 21.9, (26, 38), .12, 200, 2.0); [put(q, keys(m, 2.2), .08) for q, m in ((18.6, 81), (20.0, 80), (21.2, 80))]
def ticks(t0, t1, gap=.5, g=.5):
    q, k = R(t0), 0
    while q < R(t1) - .02: putr(q, clk(k % 2 == 0), g * (1 if k % 2 == 0 else .7), .25 * (-1) ** k); k += 1; q += gap
ticks(22.25, 26.75, .5, .42); ticks(26.75, 30.3, .25, .42)
for k, q in enumerate(np.arange(22.75, 30.2, .5)): put(q, sub(26 + k // 4, .3), .3); k % 2 and put(q, kk(), .3)
for k in range(4): bed(22.75 + 1.9 * k, min(24.65 + 1.9 * k, 30.35), (38 + k, 50 + k, 56 + k), .06 + .015 * k, 500 + 260 * k, .3)
seq(26.75, 30.3, (74, 75, 74, 80), B / 4, .05, .25)
# nothing at all, then the run
a, b = R(33.35), R(37.1); k = 0
while a + k * .125 < b: q = a + k * .125; putr(q, sub((26, 26, 29, 26, 33, 26, 32, 29)[k // 2 % 8] + 12 * (k % 8 == 7), .11), .32); k % 4 == 0 and putr(q, kk(), .6); k % 8 == 4 and putr(q, clap(), .3); putr(q, hat(), .1 if k % 2 else .06, .3); k % 2 == 0 and putr(q, saw((74, 77, 80, 81)[k // 4 % 4], .16, 2600), .06); k += 1
bed(33.35, 37.05, (38, 50, 56), .08, 1000, .1); bed(37.1, 38.75, (26, 38, 44), .14, 500, .05)
# held breath: one tone that only climbs
d = R(42.85) - R(39.15); q = tt(d); u = q / d
for i, base in enumerate((110, 165, 220, 331)): ph = 2*np.pi*np.cumsum(base * 2 ** (.9 * u)) / SR; putr(R(39.15), (np.sin(ph) + .3 * np.sin(2.01 * ph)) * (.15 + .85 * u ** 1.6) * (.75 + .25 * np.sin(2*np.pi*(4 + 7 * u) * q)) * np.minimum(1, (d - q) / .02).clip(0, 1), .055, (-1) ** i * .4)
# a heart, slower and slower
q, g = R(43.9), .72
while q < R(49.6): putr(q, kickd(), .75); putr(q + .2, kickd(), .42); q += g; g *= 1.1
[put(t, keys(m, 2.4), .15) for t, m in ((44.0, 74), (45.4, 72), (46.0, 69), (47.0, 65), (47.8, 67), (48.5, 64))]; bed(43.9, 48.9, (38, 50, 57), .05, 280, 1.2)
# dark. then warm
bed(52.9, 55.0, (53, 60), .035, 500, 1.2); [put(t, keys(m, 2.0), .1) for t, m in ((53.45, 72), (54.1, 77))]
[put(54.95 + .04 * k, keys(m, 3.0), .17, .3 * (-1) ** k) for k, m in enumerate((53, 60, 65, 69, 72, 77, 81))]; bed(54.95, 60.9, (41, 53, 57, 60), .055, 700, .3)
seq(55.6, 60.9, (81, None, 77, 79, None, 72, None, None, 74, None, 77, 76, None, 72, None, None), B / 2, .13, 1.2)
bounce(61.0, 62.1, .9); bounce(63.75, 68.9, 1.0); bed(64.0, 68.8, (53, 57, 60, 65), .05, 1100, .3)
bounce(69.95, 71.3, .8); bed(70.9, 72.0, (41, 53), .04, 300, .2)

x = np.stack([L[:N], Rr[:N]], 1); wet = np.zeros_like(x)      # a small room
for d, g in ((.023, .16), (.041, .11), (.067, .08), (.097, .05)): k = int(d * SR); wet[k:] += g * x[:-k, ::-1]
x += wet; x = np.tanh(x * 1.6)
x *= .72 / np.abs(x).max(); x[:96] *= np.linspace(0, 1, 96)[:, None]; x[-480:] *= np.linspace(1, 0, 480)[:, None]
w = wave.open(str(D / "master.wav"), "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes()); w.close()
m = np.abs(x).max(1); print("peak", m.max(), " ".join("%d" % (20*np.log10(np.sqrt((x[i:i+SR//4]**2).mean())+1e-6)) for i in range(0, N, SR//4)))
