#!/usr/bin/env python3
"""All sound for SPARK vs. CODING, made from scratch and tied to cues.json. Writes master.wav."""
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
# ------------------------------------------------ one letter is missing
put(0, tick(1), .4, .3); put(C["drop"] - .2, slide(900, 300, .2), .14, .1)
for k in range(4): put(.05 + k * .11, tick(k % 2), .25, .1)
put(C["drop"], thud(), 1.0, .1); put(C["drop"], shutter(), .8); put(C["drop"], boom(.8, .5), .5); chord(C["drop"], (64, 71, 76), .15)
put(C["wake"], pop(700), .35, .1); put(C["wake"] + .1, voice(500, 700, .12, (900, 1700)), .2)
put(C["hello"], voice(420, 700, .3, (850, 1650)), .5, .1); bits(C["hello"], (76, 81, 85, 88)); put(C["hello"] + .02, voice(620, 900, .16, (900, 1700)), .25, -.3); put(C["hello"] + .3, step(), .5, -.3)
# ------------------------------------------------ it does what you type: a light walking tune
r0, r1 = R(C["c1"]), R(C["rain"]); q = r0; k = 0; tune = (69, None, 73, 76, None, 73, 78, 76, 74, None, 71, 74, None, 71, 76, 73)
while q < r1:
    putr(q, pizz((45, 52, 49, 52, 50, 57, 52, 56)[k // 2 % 8], .3), .3 if k % 2 == 0 else 0); m = tune[k % 16]
    if m: putr(q, box(m, .5), .11, .3)
    putr(q, hat(), .09, -.3)
    if k % 4 == 2: putr(q, snare(), .1)
    q += .15; k += 1
typed(C["c1"], 13, .42); put(C["jump"], slide(260, 1300, .34), .22, -.3); boing(C["jump"]); put(C["jump"] + .05, voice(480, 800, .3, (800, 1500)), .4, -.3); put(C["jump"] + .34, slide(1200, 300, .28), .12, -.3); put(C["land"], thud(), .7, -.3)
typed(C["c2"], 9, .4); put(C["cake"], slide(1100, 400, .22), .14); put(C["cake"] + .24, thud(), .6); chord(C["cake"] + .26, (76, 80, 83, 88), .2); put(C["cake"] + .3, voice(420, 640, .3, (850, 1600)), .35, -.3)
put(C["more"], voice(440, 330, .34, (750, 1250)), .6, -.2); put(C["more"], brass(57, .3), .14)
typed(C["c3"], 20, .6)
# ------------------------------------------------ forever
t0 = C["rain"] + .05
for n in range(78):
    q = t0 + 2.1 * (n / 78) ** .62 + .3; put(q, thud(), .42 if n < 12 else .26, .8 * np.sin(n * 2.4)); put(q, box((69, 73, 76, 81, 85)[n % 5] + 2 * (n // 20), .4), .09, .5 * np.sin(n))
r0, r1 = R(C["rain"]), R(C["stop"]) + .55; q = r0; k = 0
while q < r1:
    u = (q - r0) / (r1 - r0); putr(q, pizz(45 + (0, 7)[k % 2] + 2 * int(u * 6), .22), .34); putr(q, hat(), .14); putr(q, box(69 + (0, 4, 7, 12)[k % 4] + 2 * int(u * 6), .3), .1, .3)
    if k % 2 == 0: putr(q, kickd(), .4)
    else: putr(q, snare(), .16)
    q += .17 - .1 * u; k += 1
put(C["panic"], voice(260, 330, .24, (600, 1100)), .4, -.3); put(C["panic"] + .35, voice(520, 420, .24, (800, 1500)), .55, -.3)
put(C["stop"], pop(420), .5, -.3); put(C["stop"], voice(480, 820, .46, (850, 1600)), .75, -.3); put(C["stop"], snare(), .4)
for k in range(5): put(C["said"] + k * .1, voice((330, 390, 350, 420, 300)[k], (350, 380, 370, 400, 250)[k], .09, (800, 1700)), .35, .1)
# ------------------------------------------------ one bug, one semicolon
q = R(C["crawl"]); k = 0
while q < R(C["nom"]) - .12: putr(q, tick(k % 2), .5, .7 - .2 * k / 10); putr(q, pizz((57, 58)[k % 2], .2), .2, .4); q += .085; k += 1
put(C["nom"], ad(noise(.12, 1200, 6000), .001, 34), .6, .4); put(C["nom"] + .06, voice(620, 480, .12, (800, 1500)), .35, .4)
put(C["error"], boom(1.6, 1.5, 150, 30), 1.0); put(C["error"], slap(1.2), .8)
for m in (46, 47, 58): put(C["error"], brass(m, .7), .2, .3 * (-1) ** m)
q = tt(.5); put(C["error"], np.sign(np.sin(2*np.pi*155*q)) * np.minimum(1, (.5 - q)/.03), .13)
for k in range(12): put(C["error"] + .06 + k * .05, pop(700 - 40 * k), .16, .8 * np.sin(k * 2))
put(C["error"] + .35, thud(), .8, -.3); put(C["tiny"], slide(900, 400, .28), .12, .4); put(C["tiny"] + .3, step(), .5, .4)
put(C["abug"], voice(720, 860, .14, (950, 1900)), .4, .4); chord(C["abug"] + .05, (81, 85), .12)
typed(C["c4"], 9, .4); put(C["three"], pop(420), .5, .4); put(C["three"] + .06, pop(520), .4, .6); put(C["three"], slap(.6), .4, .4); put(C["three"] + .3, voice(300, 460, .2, (700, 1300)), .35, -.3)
for k in range(3): put(C["three"] + .26 + k * .07, voice(700 + 60*k, 860, .08, (950, 1900)), .2, .4)
typed(C["c5"], 19, .35)
for k in range(30): put(C["many"] + .4 * k / 30, pop(380 + 21 * k), .22, .9 * np.sin(k * 1.9)); put(C["many"] + .08 + .74 * k / 30, voice(640 + 260 * rng.random(), 760, .08, (950, 1900)), .13, .9 * np.sin(k * 2.7))
put(C["many"] + .05, voice(520, 480, .14, (800, 1500)), .5, -.3); put(C["many"] + .24, voice(560, 500, .14, (800, 1500)), .5, -.3); put(C["many"] + .43, voice(620, 440, .24, (800, 1500)), .55, -.3)
x = glide(110, 900, .55, 1.6, (1, .6, .4, .3)); put(C["fuse"], x * np.linspace(.1, 1, len(x)), .2, .3); put(C["fuse"], whoosh(.5, 200, 3000), .5, .3); put(C["fuse"] + .5, boom(1.2, .9), .8, .2)
roar(C["roar"], .68, 125, 82, 1.0); put(C["roar"], brass(38, .6), .24, .3); put(C["roar"], brass(44, .6), .18, .3); put(C["roar"], whoosh(.6, 150, 2200), .4)
groove(R(C["roar"]) + .62, R(C["hand"]) - .12, 45, .125, .7)
# ------------------------------------------------ help, literally
for k in range(4): put(C["help"] + k * .11, voice((420, 400, 440, 520)[k], (400, 430, 420, 380)[k], .1 if k < 3 else .24, (800, 1500)), .55, -.3)
typed(C["c6"], 9, .35); bits(C["c6"] + .42, (81, 85)); put(C["hand"] - .2, slide(1500, 200, .2), .2, -.3)
put(C["hand"], boom(1.6, 1.0, 140, 34), 1.0, -.2); put(C["hand"], slap(1.4), 1.0, -.2); put(C["hand"] + .06, ad(noise(.2, 200, 1400), .002, 14), .4, -.3)
put(C["hand"] + .4, box(76, .6), .14); put(C["hand"] + .52, box(75, .9), .14)
for k in range(3): put(C["hand"] + .5 + k * .17, voice(150 - 8*k, 105, .15, (480, 980)), .55, .5)
put(C["lift"], slide(240, 1200, .3), .16, -.3); boing(C["pop"], .3, 260); put(C["pop"], pop(300), .5, -.3); put(C["pop"] + .12, voice(240, 190, .3, (550, 1000)), .35, -.3)
typed(C["c7"], 5, .22); put(C["c7"] + .05, box(88, .3), .1); typed(C["auto"], 4, .12); put(C["auto"], pop(900), .3)
put(C["fish"], ad(noise(.18, 500, 3500), .001, 24), .5, -.2); put(C["fish"], pop(260), .5, -.2)
for k in range(4): put(C["fish"] + .1 + k * .13, ad(noise(.06, 400, 2400), .001, 60), .3, -.2)
put(C["fish"] + .3, voice(230, 200, .26, (550, 1000)), .35, -.3); put(C["swing"] - .05, whoosh(.24, 400, 3500), .5)
put(C["slap"], slap(1.5), 1.1, .2); put(C["slap"], ad(noise(.3, 700, 5000), .001, 16), .4, .2); boing(C["slap"], .16, 160)
put(C["eat"], glide(420, 90, .22, 1, (1, .4)) * np.sin(np.pi*np.linspace(0, 1, int(.22*SR))), .5, .5); put(C["eat"] + .02, ad(noise(.1, 900, 4500), .001, 40), .5, .5)
q = tt(.42); put(C["burp"], voice(104, 72, .42, (420, 840)) * (.55 + .45*np.sign(np.sin(2*np.pi*29*q))), .85, .5)
for k in range(5): put(C["burp"] + .4 + k * .06, ad(np.sin(2*np.pi*(900 + 130*k)*tt(.06)), .001, 60), .14, .1)
# ------------------------------------------------ try, try, try
groove(R(C["burp"]) + .42, R(W[0]["a"]) - .04, 47, .11, 1)
for n, t in enumerate((C["try1"], C["try2"], C["try3"], C["try4"] - .06)): put(t, whoosh(.16, 400, 3000), .4, -.2); put(t, voice(420 + 40*n, 620, .12, (850, 1600)), .4, -.2); put(t + .14, slap(1.1), .9, .2); put(t + .14, boom(1, .5, 170, 50), .6, .2); put(t + .16, voice(560, 300, .16, (800, 1500)), .35, -.2)
slowmo(W[0], 31); a = R(W[0]["a"]); putr(a + .1, voice(140, 66, 1.7, (420, 800)), .6, -.3)
put(C["ground"] - .02, thud(), 1.0, -.4); put(C["ground"] - .02, boom(1, .8), .5, -.3)
# ------------------------------------------------ give up?
for dt, m in ((.35, 69), (.75, 68), (1.2, 64), (1.65, 61)): put(C["ground"] + dt, box(m, 1.6), .2, -.2)
put(C["quit"], pop(300), .4); put(C["quit"], box(57, 1), .16); d = R(C["no"]) - R(C["quit"]); q = tt(d); putr(R(C["quit"]), sum(np.sin(2*np.pi*hz(m)*q) for m in (33, 40, 45)) * np.minimum(1, q/.5) * np.minimum(1, (d-q)/.05), .05)
for k in range(5): put(C["quit"] + .3 + k * .32, kickd(), .4); put(C["quit"] + .42 + k * .32, kickd(), .22)
put(C["onemore"], voice(400, 440, .12, (850, 1700)), .32, .1); put(C["onemore"] + .15, voice(420, 560, .22, (850, 1700)), .34, .1); put(C["onemore"] + .1, box(76, 1), .14); put(C["onemore"] + .35, box(81, 1), .16)
put(C["no"] - .16, whoosh(.18, 300, 3500), .5); put(C["no"], boom(1.6, 1.3, 150, 32), 1.0); put(C["no"], slap(1.2), .8); put(C["no"], ad(noise(.8, 2600, 11000), .0005, 7), .5); put(C["no"], voice(380, 250, .34, (700, 1200)), .9, -.2)
for m in (45, 57, 64, 69): put(C["no"], brass(m, .5), .17, .3 * (-1) ** m)
for k in range(12): put(C["no"] + .04 + .06 * k, ad(np.sin(2*np.pi*(2100 + 2600 * rng.random())*tt(.25)), .001, 18), .11, rng.random() * 1.6 - .8)
# ------------------------------------------------ this time he reads
r0, r1 = R(C["read"]), R(C["copy"]); q = r0; k = 0
while q < r1: putr(q, pizz((45, 45, 48, 45, 50, 45, 51, 52)[k % 8], .3), .4); putr(q, tick(k % 2), .22, -.3); q += .15; k += 1
put(C["read"], pop(600), .35, -.2); put(C["read"] + .25, voice(240, 330, .26, (600, 1100)), .3, -.3)
bits(C["aha"], (81, 85, 88, 93), .05, .2); put(C["aha"], voice(520, 740, .26, (850, 1650)), .6, -.3); put(C["aha"] + .15, voice(260, 200, .3, (480, 950)), .4, .5)
put(C["i"], slide(300, 1300, .32), .2); put(C["i"], pop(500), .5)
for k in range(3): put(C["i"] + k * .1, voice((520, 560, 640)[k], (540, 600, 760)[k], .1, (900, 1750)), .45, .1)
put(C["grab"], ad(np.sin(2*np.pi*1850*tt(.9)) + .6*np.sin(2*np.pi*2790*tt(.9)), .001, 5), .16); put(C["grab"], slap(.8), .6); put(C["grab"], brass(57, .3), .18)
typed(C["copy"], 14, .28)
for k, q in enumerate((.3, .42, .54)): put(C["copy"] + q, pop(500 + 140 * k), .5, (-.5, .3, -.8)[k]); put(C["copy"] + q, brass(61 + (0, 3, 8)[k], .2), .18); put(C["copy"] + q, voice(460 + 60*k, 560 + 60*k, .1, (850, 1600)), .35, (-.5, .3, -.8)[k])
put(C["copy"] + .62, voice(420, 300, .3, (650, 1200)), .4, .5)
groove(R(C["copy"]) + .6, R(W[1]["a"]) - .04, 45, .108, 1.1)
for k in range(4): put(C["charge"] + .03 * k, voice(380 + 70*k, 620 + 70*k, .32, (850, 1600)), .38, -.6 + .3 * k)
slowmo(W[1], 33); a, b = R(W[1]["a"]), R(W[1]["b"]); d = b - a; q = tt(d); u = q / d
for n, m in enumerate((57, 64, 69, 73)): putr(a, np.sin(2*np.pi*np.cumsum(hz(m) * 2 ** u)/SR) * u ** 1.6, .07, (n - 1.5) * .4)
for k in range(4): put(C["slash"] - .06 + k * .035, whoosh(.2, 900, 7000), .5, -.6 + .4 * k); put(C["slash"] + k * .04, ad(np.sin(2*np.pi*(1700 + 330*k)*tt(.8)) + .5*np.sin(2*np.pi*(2610 + 500*k)*tt(.8)), .001, 7), .1, -.6 + .4 * k)
put(C["slash"], boom(1.6, 1.3, 150, 30), 1.0); put(C["slash"], slap(1.3), .9)
for m in (45, 57, 61, 64, 69): put(C["slash"], brass(m, .24), .16, .3 * (-1) ** m)
put(C["slash"] + .06, voice(200, 700, .5, (600, 1200)), .35, .5)
a, b = R(W[2]["a"]), R(C["click"]); d = b - a; q = tt(d); u = q / d; putr(a, np.sin(2*np.pi*np.cumsum(500 + 700*u)/SR) * (.6 + .4*np.sin(2*np.pi*7*q)) * np.minimum(1, q/.1), .07); k = a
while k < b - .1: putr(k, kickd(), .7); putr(k + .16, kickd(), .45); putr(k, box(88, .4), .05); k += .42
for k in range(6): putr(b - .55 + k * .085, snare(.6), .05 + .035 * k)
put(C["click"], shutter(), 1.1, -.1); put(C["click"], pop(900), .5, -.1); bits(C["click"], (81, 88), .05, .2)
# ------------------------------------------------ it works
put(C["works"], boom(1.2, 1.2), .8); put(C["works"], ad(noise(1.1, 1500, 8000), .002, 3.4), .24)
for k in range(4): put(C["works"] + .02 * k, voice(480 + 70*k, 760 + 60*k, .4, (850, 1600)), .3, -.6 + .3 * k)
for k, (dt, m) in enumerate(((0, 69), (.11, 73), (.22, 76), (.36, 73), (.47, 81))): put(C["works"] + dt, brass(m, .11 if k < 4 else .34), .15); put(C["works"] + dt, brass(m - 12, .11 if k < 4 else .34), .1); put(C["works"] + dt, box(m + 12, .9), .14, .3 * (-1) ** k); put(C["works"] + dt, snare(.6), .14)
put(C["home"], slide(700, 1300, .28), .14); put(C["home"] + .26, thud(), .8); put(C["home"] + .26, shutter(), .7); put(C["home"], pop(600), .2, -.5)
# ------------------------------------------------ a piece of cake
r0, r1 = R(C["cake2"]), R(C["msg"]) - .1; q = r0; k = 0
while q < r1: putr(q, pizz((45, 52, 49, 52, 50, 57, 52, 56)[k % 8], .3), .28); m = (73, 76, 81, 80, 78, 74, 76, 71)[k % 8]; putr(q, box(m, .7), .12, .3); putr(q, hat(), .07); q += .24; k += 1
put(C["cake2"], slide(1100, 400, .2), .12); put(C["cake2"] + .22, thud(), .6); put(C["cake2"] + .26, voice(400, 560, .2, (850, 1600)), .3, -.3)
put(C["sad"], voice(560, 380, .4, (750, 1400)), .4, .5); put(C["give"], whoosh(.3, 300, 1500), .3); put(C["give"] + .34, step(), .4, .3)
put(C["hat"] - .1, voice(600, 940, .3, (950, 1850)), .45, .5); put(C["hat"], pop(800), .4, .5); put(C["hat"], slide(400, 1500, .22), .14, .5); chord(C["hat"], (81, 85, 88), .16)
for q in (.1, .4): boing(C["feat"] + q, .12, 330); put(C["feat"] + q + .2, step(), .35, .5)
for k, (dt, m) in enumerate(((.05, 69), (.27, 73), (.49, 76), (.71, 81), (.95, 76), (1.17, 73), (1.39, 74), (1.61, 76), (1.9, 81))): put(C["msg"] + dt, box(m, 1.4), .19, .2 * (-1) ** k); put(C["msg"] + dt, pizz([45, 52, 57, 50, 45, 52, 50, 52, 45][k], .4), .3)
put(C["msg"] + .67, kickd(), .45); chord(C["msg"] + .67, (57, 61, 64, 69), .13)
# ------------------------------------------------ some appetites
for k in range(5): put(C["look"] + .03 + k * .065, tick(k % 2), .5, .4); put(C["look"] + .03 + k * .065, pizz((57, 58)[k % 2], .2), .24, .3)
put(C["bite"], ad(noise(.16, 900, 6000), .001, 26), .8, .1); put(C["bite"], boom(.9, .6), .6); put(C["bite"], slap(.8), .6)
x = glide(520, 90, .6, .8, (1, .4, .2)); put(C["bite"] + .06, x * np.linspace(1, .1, len(x)), .12)
put(C["run"], voice(480, 640, .3, (800, 1500)), .65, -.3)
for k in range(9): put(C["run"] + k * .055, tick(k % 2), .5, .3 + .07 * k)
put(C["run"] + .15, voice(760, 980, .3, (950, 1900)), .22, .7); put(C["back"] + .25, slide(300, 800, .4), .1, .4); put(C["end"] - .3, box(76, .5), .1)
for k in range(3): put(C["back"] + .45 + k * .13, tick(k % 2), .25, .1)

x = np.stack([L[:N], Rr[:N]], 1); wet = np.zeros_like(x)      # a small room
for d, g in ((.023, .16), (.041, .11), (.067, .08), (.097, .05)): k = int(d * SR); wet[k:] += g * x[:-k, ::-1]
x += wet; x = np.tanh(x * 1.6)
x *= .72 / np.abs(x).max(); x[:96] *= np.linspace(0, 1, 96)[:, None]; x[-480:] *= np.linspace(1, 0, 480)[:, None]
w = wave.open(str(D / "master.wav"), "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes()); w.close()
m = np.abs(x).max(1); print("peak", m.max(), " ".join("%d" % (20*np.log10(np.sqrt((x[i:i+SR//4]**2).mean())+1e-6)) for i in range(0, N, SR//4)))
