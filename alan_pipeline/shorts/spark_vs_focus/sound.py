#!/usr/bin/env python3
"""All sound for SPARK vs. FOCUS, made from scratch and tied to cues.json. Writes master.wav."""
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
# ------------------------------------------------ the hook: hypnotised, then sharp
for k, m in enumerate((76, 80, 76, 80, 76)): put(.02 + k * .2, box(m, .5), .1, .3)
for k in range(15): u = k / 14; put(C["turn"] + (C["snap"] - C["turn"]) * (.5 - .5 * np.cos(np.pi * u)), tick(1), .55, -.3)
x = glide(140, 640, R(C["snap"]) - R(C["turn"]), 1.6, (1, .4, .2)); put(C["turn"], x * np.linspace(.2, 1, len(x)), .09)
put(C["snap"], shutter(), 1.0, -.2); put(C["snap"], boom(.8, .5), .55); chord(C["snap"], (69, 76, 81), .15)
put(C["open"], pop(700), .3, -.3); put(C["open"] + .06, voice(700, 900, .1, (900, 1700)), .12, .3)
for dt in (.36, .46): put(C["open"] + dt, np.sin(2*np.pi*2300*tt(.06)) * np.sin(np.pi*np.linspace(0, 1, int(.06*SR))), .12, .2)
put(C["bark"], bark(230, .16), .6, -.2); put(C["bark"] + .16, bark(190, .22), .6, -.2); put(C["bark"], snare(), .4); put(C["bark"], brass(57, .3), .14); put(C["bark"], slide(500, 1300, .16), .12, .2); put(C["bark"] + .34, step(), .8, .1)
put(C["bark"] + .05, slide(900, 1700, .14), .1, .6); put(C["bark"] + .28, step(), .3, .7)
put(C["goal"], voice(420, 620, .2, (800, 1500)), .3); put(C["goal"], pop(800), .25)
for k in (0, .13): put(C["goal"] + .45 + k, voice(520, 380, .08, (900, 1900)), .3, -.6); put(C["goal"] + .45 + k, ad(noise(.07, 900, 4000), .002, 50), .16, -.6)
for dt, m in ((.3, 69), (.55, 68), (.8, 64)): put(C["goal"] + dt, box(m, 1.2), .16, -.3)
# ------------------------------------------------ quiet
for k, m in enumerate((81, 85, 88, 93)): put(C["lotus"] + .5 + k * .33, box(m, .7), .09, -.6); put(C["lotus"] + .5 + k * .33, ad(glide(380 + 60*k, 620 + 80*k, .1), .003, 16), .12, -.6)
for m, g in ((45, .07), (52, .055), (57, .05), (61, .035)):
    d = R(C["look"]) - R(C["lotus"]); t = tt(d); put(C["lotus"], np.sin(2*np.pi*hz(m)*t + .6*np.sin(2*np.pi*.5*t)) * np.minimum(1, t/.6) * np.minimum(1, (d - t)/.2).clip(0, 1), g * 1.3)
put(C["lotus"] + .3, voice(130, 128, 1.3, (350, 700)), .3, .1)
for k, m in enumerate((69, 73, 76, 81, 85)): put(C["lotus"] + .35 + k * .3, box(m, 1.2), .12, .3 * (-1) ** k)
put(C["ping1"], pingy(), .3, .6); put(C["ping1"] + .1, voice(300, 380, .14, (600, 1100)), .18, .1)
put(C["ping2"], step(), .4, .5); put(C["ping2"] + .24, pingy(1, 1), .36, .5); put(C["ping2"] + .3, voice(760, 980, .16, (900, 1700)), .16, .5)
put(C["ping3"], pingy(1, 3), .5, .5); put(C["ping3"] + .1, voice(860, 1150, .18, (900, 1800)), .2, .5)
for k, m in enumerate((72, 71, 70, 69)): put(C["look"] - .02 + k * .05, box(m, .4), .12)
# ------------------------------------------------ slow: the finger
slowmo(W[0], 33); a = R(C["look"] + .16); putr(a, voice(150, 74, 1.7, (420, 760)), .75, -.3); putr(a + .1, voice(152, 80, 1.5, (400, 900)), .3, -.3)
put(C["tap"], pingy(1, 5), .5, .3); put(C["tap"], boom(1.5, 1.3, 140, 32), .95); put(C["tap"], slap(1.1), .7)
put(C["tap"] + .22, step(), .5, .1)
# ------------------------------------------------ five minutes, five hours, five days: a lift tune that cannot stop
r0, r1 = R(C["later1"]), R(C["huh"]) - .06; tune = (76, 79, 84, 79, 81, 79, 76, 72, 74, 77, 81, 77, 79, 76, 72, 67); k = 0; q = r0
while q < r1:
    u = (q - r0) / (r1 - r0); g = .19 - .12 * u ** .8; put_m = tune[k % 16] + 2 * int(u * 5)
    putr(q, box(put_m, .4), .13, .2 * (-1) ** k); putr(q, tick(k % 2), .5, -.4); putr(q, pizz((48, 55)[k % 2] + 2 * int(u * 5), .25), .28)
    if k % 2 == 0: putr(q, kickd(), .3)
    q += g; k += 1
for k in range(6): put(C["later1"] + .3 + k * .36, voice(200 - 12*k, 120, .12, (420, 850)), .35, .5); put(C["later1"] + .36 + k * .36, pop(300 - 20 * k), .25, .5)
x = glide(300, 900, r1 - r0, 1.5, (1, .3)); putr(r0, x * np.linspace(0, 1, len(x)) ** 2, .05)
put(C["huh"], voice(260, 420, .26, (700, 1300)), .5); put(C["huh"], tick(0), .6); put(C["huh"] + .32, creak(90, .24), .3, .5)
put(C["burp"], voice(110, 70, .75, (420, 840)) * (.55 + .45*np.sign(np.sin(2*np.pi*(27*tt(.75) + 6*tt(.75)**2)))), 1.0, .4); put(C["burp"], voice(74, 58, .7, (300, 620)), .5, .4); put(C["burp"], whoosh(.7, 200, 3000), .45); put(C["burp"], boom(1, .7), .6); put(C["burp"] + .1, slide(500, 1300, .4), .1, -.5)
put(C["fall"], thud(), .7, .1)
put(C["roar"], voice(130, 88, .6, (480, 980)) * (.65 + .35*np.sign(np.sin(2*np.pi*36*tt(.6)))), .95, .4); put(C["roar"], brass(38, .5), .22, .3); put(C["roar"], brass(44, .5), .16, .3); put(C["roar"] + .03, whoosh(.5, 200, 1800), .3, .3)
groove(R(C["fall"]) + .05, R(W[1]["a"]) - .05, 45, .125, .9)
# ------------------------------------------------ slow: bullet time
for k in range(5): put(11.70 + k * .07, pop(300 + 40 * k), .4, .4); put(11.70 + k * .07, pingy(1, k), .1, .4)
slowmo(W[1], 35); a, b = R(W[1]["a"]), R(W[1]["b"])
for k in range(8): d = .75; t = tt(d); u = np.linspace(0, 1, len(t)); y = band(rng.standard_normal(len(t)), 160, 900 - 40 * k); y = y / np.abs(y).max() * np.sin(np.pi * u) ** 2; putr(a + .1 + k * .29, y, .3, .7 - .2 * k); putr(a + .1 + k * .29, glide(260 - 9*k, 120, d, .6, (1, .5, .3)) * np.sin(np.pi * u) ** 2, .07, .6 - .2 * k)
putr(a + .3, creak(70, .9), .12)
put(C["ha"], voice(520, 700, .24, (850, 1600)), .5); put(C["ha"], snare(), .4); chord(C["ha"], (69, 73, 76, 81), .15)
put(C["bop"] - .3, slide(1500, 700, .3), .12, .4); put(C["bop"], slap(.9), .7); put(C["bop"], pingy(1, 5), .3); put(C["bop"], ad(np.sin(2*np.pi*(300*tt(.6) + 18*np.sin(2*np.pi*10*tt(.6))/10)), .002, 5), .25)
# ------------------------------------------------ the pull
r0, r1 = R(C["hyp"]), R(W[2]["a"]); d = r1 - r0; t = tt(d); u = t / d; putr(r0, np.sin(2*np.pi*np.cumsum(210 + 240*u + 40*np.sin(2*np.pi*(4 + 5*u)*t))/SR) * np.minimum(1, t/.2), .13, .2); putr(r0, noise(d, 300, 1600)[:len(t)] * u ** 1.5, .2, .3)
groove(r0, r1, 44, .118, .85, (0, 1, None, 0, 1, None, 6, None), 1)
k = r0
while k < r1: putr(k, pop(400 + 700 * (k - r0) / d), .13, .5); k += .06
put(C["suck"] + .45, bark(240, .22), .6, -.4)
put(C["jump"] - .15, creak(140, .16), .25, -.4); put(C["jump"], slide(300, 1100, .2), .2, -.3); put(C["jump"], thud(), .5, -.4)
slowmo(W[2], 30); a, b = R(W[2]["a"]), R(W[2]["b"]); putr(a + .1, voice(92, 60, b - a - .1, (380, 760)) , .6, .5)
for k in range(5): putr(a + .15 + k * .36, whoosh(.36, 120, 800), .3, -.5 + .2 * k)
put(C["crunch"], boom(1.5, 1.3, 130, 30), 1.0); put(C["crunch"], slap(1.3), .9); put(C["crunch"], ad(noise(.9, 2600, 11000), .0005, 6), .55)
for k in range(16): put(C["crunch"] + .03 + .05 * k * (1 + .05 * k), ad(np.sin(2*np.pi*(2100 + 2600 * rng.random())*tt(.3)), .001, 17), .13, rng.random() * 1.6 - .8)
put(C["clunk"], thud(), .9, -.3); put(C["clunk"], box(45, .8), .3, -.3); put(C["clunk"] + .05, slide(420, 120, .5), .12, -.3)
# ------------------------------------------------ the right thing to look at
for k, m in enumerate((69, 68, 64, 61)): put(C["mourn"] + .02 + k * .28, box(m, 1.4), .17, -.2)
put(C["mourn"] + .1, voice(310, 240, .4, (520, 950)), .2)
for k in range(4): put(C["laugh"] + k * .16, voice(140 - 6*k, 100, .14, (480, 980)), .5, .5)
r0, r1 = R(C["away"]), R(C["no"]); k = r0
while k < r1: putr(k, pop(700 - 420 * (k - r0) / (r1 - r0)), .1, .5); k += .085
for k, m in enumerate((61, 64, 69, 73, 76, 73, 69)): put(C["away"] + .05 + k * .21, box(m, 1.2), .14, -.2); put(C["away"] + .05 + k * .21, pizz((45, 45, 42, 42, 38, 40, 40)[k], .4), .22)
put(C["ow"], voice(420, 260, .2, (700, 1300)), .5, .5); put(C["crunch"] + .1, slide(700, 1500, .2), .1, .3); put(C["ow"] + .2, tick(1), .5, -.2)
put(C["hey"], voice(190, 160, .22, (600, 1100)), .4, .5)
for k, m in enumerate((67, 72, 76, 79)): put(C["pizza"] + k * .07, brass(m, .1 if k < 3 else .3), .13, .4)      # a small salesman's fanfare
put(C["pizza"], voice(300, 420, .16, (750, 1400)), .5, .5); put(C["pizza"] + .17, voice(400, 330, .24, (850, 1600)), .5, .5); chord(C["tempt"], (76, 80, 83), .16); put(C["tempt"] + .06, voice(330, 470, .22, (800, 1500)), .35)
put(C["ahem"], voice(170, 150, .1, (450, 900)), .55, -.3); put(C["ahem"] + .13, voice(200, 140, .2, (550, 1000)), .65, -.3); put(C["ahem"] + .3, voice(300, 220, .16, (700, 1200)), .25)
for k, m in enumerate((57, 57, 56)): put(C["work"] + k * .13, pizz(m, .5), .4, .4)
put(C["work"], voice(150, 140, .16, (480, 900)), .5, .5); put(C["work"] + .26, voice(145, 110, .26, (450, 850)), .55, .5)
for k, f in enumerate((380, 470, 560, 700)): put(C["tantrum"] + k * .13, voice(f, f * (1.25 if k == 3 else 1.1), .12 if k < 3 else .4, (800, 1600)), .5, .5); put(C["tantrum"] + .13 + k * .15, thud(), .4, .5)
chord(C["aha"], (81, 85, 88), .2); put(C["aha"], pop(900), .3)
put(C["no"], voice(330, 250, .3, (650, 1150)), .6, -.1); put(C["no"], kickd(), .6); put(C["no"], brass(45, .3), .16)
put(C["mad"], voice(110, 210, .5, (460, 950)) * (.65 + .35*np.sign(np.sin(2*np.pi*34*tt(.5)))), .8, .5); put(C["mad"], brass(39, .4), .2, .4)
for k in range(9): put(C["mad"] + .03 + k * .04, snare(.6), .08 + .03 * k)
# ------------------------------------------------ US, light, lens
for k, m in enumerate((69, 69, 76)): put(C["us"] + k * .07, brass(m, .1 if k < 2 else .34), .2)
put(C["us"], boom(1.2, .7, 160, 45), .9, .3); put(C["us"], slap(), .7, .4); put(C["us"], voice(430, 560, .26, (800, 1500)), .5); put(C["us"] + .04, slide(300, 1300, .24), .16, -.3); put(C["us"] + .06, voice(500, 800, .22, (600, 1200)), .35, .5); put(C["catch"], slap(.6), .5)
slowmo(W[3], 33); a, b = R(W[3]["a"]), R(W[3]["b"]); d = b - a; t = tt(d); u = t / d
for q, m in enumerate((57, 64, 69, 73)): putr(a, np.sin(2*np.pi*np.cumsum(hz(m) * 2 ** u)/SR) * u ** 1.6 * (.7 + .3*np.sin(2*np.pi*(6 + 16*u)*t)), .075, (q - 1.5) * .4)
putr(a + .1, voice(84, 120, d - .1, (400, 800)), .4, .6)
put(C["beam"], boom(1.6, 1.6, 150, 32), 1.0); put(C["beam"], ad(noise(1.0, 1500, 9000), .002, 4), .3)
d = R(C["zero"]) - R(C["beam"]); t = tt(d); e = np.minimum(1, t/.02) * np.minimum(1, (d - t)/.06).clip(0, 1)
for m in (45, 57, 61, 64, 69, 76): put(C["beam"], brass(m, d), .12, .3 * (-1) ** m)
put(C["beam"], (.5*noise(d, 500, 6000)[:len(t)] + glide(330, 660, d, 1, (1, .6, .5, .4, .3))[:len(t)] * (.6 + .4*np.sin(2*np.pi*40*t))) * e, .17, .2)
put(C["beam"], voice(480, 620, .5, (850, 1550)), .5, -.2); put(C["beam"] + .1, voice(300, 900, .72, (600, 1200)), .35, .6)
groove(R(C["beam"]), R(C["zero"]), 45, .105, 1.1)
k = R(C["beam"]); r1 = R(C["zero"])
while k < r1: putr(k, pop(1500 - 1100 * (k - R(C["beam"])) / d), .16, .5); k += .035
put(C["zero"], slide(900, 300, .24), .14, .6); put(C["zero"] + .24, step(), .6, .6); put(C["zero"] + .3, voice(620, 420, .34, (700, 1300)), .32, .6); put(C["poof"], pop(500), .4, .6); put(C["poof"], ad(noise(.2, 800, 4000), .002, 18), .2, .6)
put(C["home"], slide(700, 1200, .15), .14, -.1); put(C["home"] + .32, thud(), .8, -.3); put(C["home"] + .32, shutter(), .8, -.3); put(C["home"] + .4, slap(.4), .3, -.3)
# ------------------------------------------------ the plant
for k, m in enumerate((69, 73, 76, 81)): t0 = C["grow"] + (.2, .5, .8, 1.1)[k]; chord(t0, (m, m + 4, m + 7), .16); put(t0, creak(180 + 60 * k, .18), .16, -.6); put(t0, slide(300 + 90*k, 620 + 160*k, .18), .14, -.6); put(t0, pizz(m - 24, .5), .4)
put(C["grow"] + .1, voice(520, 640, .16, (900, 1700)), .22, -.6)
a, b = R(W[4]["a"]), R(W[4]["b"]); d = b - a; t = tt(d); u = t / d
for q, m in enumerate((69, 73, 76, 81)): putr(a, np.sin(2*np.pi*hz(m)*t) * u ** 1.5 * (.7 + .3*np.sin(2*np.pi*7*t)), .07, (q - 1.5) * .4)
putr(a, kickd(), .7); putr(a + .5, kickd(), .7); putr(max(a, b - .8), noise(.8, 800, 8000) * np.linspace(0, 1, int(.8 * SR)) ** 3, .2)
put(C["top"], boom(1.2, 1.2), .8); put(C["top"], ad(noise(1.1, 1500, 8000), .002, 3.4), .24); put(C["top"], voice(520, 760, .3, (850, 1600)), .45); put(C["top"] + .06, voice(760, 980, .34, (950, 1800)), .3, -.6)
for k, (dt, m) in enumerate(((0, 69), (.12, 73), (.24, 76), (.4, 73), (.52, 81))): put(C["top"] + dt, brass(m, .11 if k < 4 else .32), .14); put(C["top"] + dt, box(m + 12, .9), .14, .3 * (-1) ** k); put(C["top"] + dt, snare(.6), .14)
for k, (dt, m) in enumerate(((.05, 69), (.27, 73), (.49, 76), (.71, 81), (.95, 76), (1.17, 73), (1.39, 74), (1.61, 76), (1.9, 81))): put(C["msg"] + dt, box(m, 1.4), .18, .2 * (-1) ** k); put(C["msg"] + dt, pizz([45, 52, 57, 50, 45, 52, 50, 52, 45][k], .4), .28)
put(C["msg"] + .65, kickd(), .45); chord(C["msg"] + .67, (57, 61, 64, 69), .13)
for q in (.17, .34, .5): put(C["back"] + q, ad(glide(520, 760, .07), .002, 20), .28, .5)
put(C["peek"], pingy(), .34, .4)
for k, m in enumerate((72, 71, 70, 69)): put(C["one"] + k * .07, box(m, .4), .13)
put(C["one"] + .22, voice(260, 230, .16, (650, 1150)), .5, -.3); put(C["one"] + .36, voice(250, 420, .24, (700, 1300)), .55, -.3); put(C["blur"] + .12, voice(560, 300, .4, (900, 1700)), .2, -.6)
x = glide(640, 130, R(C["end"]) - R(C["blur"]) - .1, .8, (1, .4, .2)); put(C["blur"], x * np.linspace(1, .1, len(x)), .08); put(C["blur"] + .05, voice(330, 210, .4, (500, 950)), .2, -.2)
for k in range(3): put(C["blur"] + .3 + k * .2, box((76, 80, 76)[k], .4), .09, .3)

x = np.stack([L[:N], Rr[:N]], 1); wet = np.zeros_like(x)      # a small room
for d, g in ((.023, .16), (.041, .11), (.067, .08), (.097, .05)): k = int(d * SR); wet[k:] += g * x[:-k, ::-1]
x += wet; x = np.tanh(x * 1.6)
x *= .72 / np.abs(x).max(); x[:96] *= np.linspace(0, 1, 96)[:, None]; x[-480:] *= np.linspace(1, 0, 480)[:, None]
w = wave.open(str(D / "master.wav"), "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes()); w.close()
m = np.abs(x).max(1); print("peak", m.max(), " ".join("%d" % (20*np.log10(np.sqrt((x[i:i+SR//4]**2).mean())+1e-6)) for i in range(0, N, SR//4)))
