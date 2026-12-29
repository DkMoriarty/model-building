#!/usr/bin/env python3
"""All sound for SPARK vs. 99%, made from scratch and tied to cues.json. Writes master.wav."""
import json, wave
from pathlib import Path
import numpy as np
D = Path(__file__).parent
C = json.loads((D / "cues.json").read_text()); SR = 48000; N = int(C["T"] * SR); rng = np.random.default_rng(99)
L, Rr = np.zeros(N + SR * 4), np.zeros(N + SR * 4)
tt = lambda d: np.arange(int(d * SR)) / SR
def put(t, x, g=1.0, pan=0.0):
    i = int(t * SR); a = (pan + 1) * np.pi / 4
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
C2 = C["clunk"]
# ------------------------------------------------ the hook: it flies
n = 17
for k in range(n):  # one note per few percent, quicker and quicker
    t = C["wake"] + (C2 - C["wake"] - .05) * (k / n) ** .8; m = 55 + [0, 2, 4, 5, 7, 9, 11][k % 7] + 12 * (k // 7); put(t, pizz(m, .25), .36, -.6 + 1.2 * k / n)
w = noise(C2 - C["wake"], 300, 3500); put(C["wake"], w * np.linspace(0, 1, len(w)) ** 2, .22)
for dt in (0, .3, .56, .82): put(C["wake"] + dt, ad(glide(300 + dt * 200, 700 + dt * 300, .1), .003, 14), .22, .5)
put(C2, boom(1, .7), .75, .6); put(C2, slap(), .5, .6); chord(C2 + .04, (60, 64, 67, 72), .17); put(C2 + .02, ad(noise(.5, 1500, 7000), .002, 7), .22)
for f, dt in ((587, 0), (587, .12), (784, .24)): put(C2 + .1 + dt, brass(69 + 12 * np.log2(f / 440), .11), .16)
for t in (C["tug1"], C["tug2"]): put(t - .03, creak(260, .2), .16, .6); put(t + .12, ad(glide(150, 90, .16), .002, 18), .45, .6)
put(C["slip"], slide(900, 380, .26), .14, .6); put(C["lay"] - .03, tick(0), .4)
for k, m in enumerate((67, 66, 65, 64)): put(C["tug2"] + .18 + k * .1, brass(m - 12, .09 if k < 3 else .3) , .11, .3)   # the party runs out
put(C["smug"], pop(300), .35, -.5); put(C["smug"] + .07, pop(360), .35, -.2)
for k, t in enumerate(C["taps"]): put(t, ad(glide(900, 700, .06), .001, 60), .4, .1); put(t, tick(0), .45, .1)
put(C["sit"] + .2, thud(), .5, .4)
# ------------------------------------------------ lift music for nine years
b = .19; tune = [76, None, 79, 77, None, 74, 72, None, 74, None]
for k in range(10):
    t = C["lapse"] + k * b
    if tune[k]: put(t, box(tune[k], .8), .15, .2)
    put(t, pizz([48, 55, 52, 55][k % 4], .25), .22, -.2)
    put(t, hat(), .1 if k % 2 else .05, .5)
for t in C["labels"]: put(t - .1, whoosh(.34, 500, 4000), .22); put(t, pop(700), .2)
# ------------------------------------------------ enough
put(C["snap"], voice(260, 420, .3, (500, 1900)), .42, .4); put(C["snap"], ad(noise(.25, 700, 5000), .002, 14), .3, .4); put(C["snap"] + .22, step(), .7, .4)
r = noise(.3, 200, 1500); put(C["kick"] - .33, r * np.linspace(0, 1, len(r)) ** 2, .3, .4)
put(C["kick"], slap(), .8, .6); put(C["kick"], boom(.9, .5, 160, 50), .6, .6)
put(C["kick"] + .1, slide(700, 520, .16), .2, -.2); put(C["oops"], pop(420), .3); put(C["oops"] + .25, voice(520, 900, .42, (800, 1800)), .4, .4)
for k, (t, p) in enumerate(C["hits"]): put(t, slap(), .75, .6); put(t, boom(.9, .45, 150 - 15 * k, 45), .6, .5); put(t + .04, slide(640 - 90 * k, 420 - 70 * k, .12), .2, -.2)
d = C["catch"] - C["fall"]; put(C["fall"], slide(1900, 260, d, .2), .2); put(C["fall"], voice(700, 480, d - .1, (750, 1300)), .3, -.1)
k = 0; t = C["fall"]
while t < C["catch"] - .1: put(t, step(), .45, .5 - 1.4 * (t - C["fall"]) / d); t += .07
put(C["catch"], slap(), .7, -.7); put(C["catch"], boom(1, .6), .7, -.5); put(C["catch"] + .06, creak(170, .24), .18, -.6)
# the push: a gallop that climbs a semitone at a time
t = C["push"]; k = 0; gap = .15; T1 = C["clunk2"] - .03
while t < T1:
    u = (t - C["push"]) / (T1 - C["push"]); m = 40 + int(u * 14); put(t, pizz(m + (0, 7, 12)[k % 3], .22), .42); put(t, step(), .42, -.7 + 1.3 * u); put(t, brass(m + 12, gap * .8), .05 + .09 * u); put(t, hat(), .1 + .1 * u)
    k += 1; t += gap; gap = max(.075, gap * .95)
r = glide(150, 620, T1 - C["push"], 1.4, (1, .4, .2)); put(C["push"], r * np.linspace(.2, 1, len(r)), .09)
put(C["clunk2"], boom(1.3, 1), .95, .5); put(C["clunk2"], slap(1.1), .85, .5); q = tt(.5); put(C["clunk2"] + .02, ad(np.sin(2*np.pi*(190*q + 9*np.sin(2*np.pi*13*q)/13)), .002, 7), .3, .5)
put(C["flop"], slide(620, 240, .2), .14, .4); put(C["flop"] + .2, thud(), .65, .3)
for k in range(6): put(C["laugh"] + k * .15, voice(330 - 14 * k, 250 - 10 * k, .11, (850, 1350)), .42, -.4); put(C["laugh"] + k * .15 + .02, voice(440 - 18 * k, 340 - 12 * k, .1, (900, 1500)), .3, -.1)
# ------------------------------------------------ fine. bye.
put(C["up"] + .1, voice(300, 180, .3, (450, 900)), .2, .3)
for k in range(5): put(C["leave"] + .06 + k * .17, step(), .34 - .05 * k, .4 + .12 * k)
for dt, m in ((0, 69), (.3, 72), (.6, 71), (.95, 64), (1.35, 65), (1.65, 69), (1.95, 68)): put(C["alone"] - .1 + dt, box(m, 1.4), .15, -.2)
put(C["alone"], pop(480), .18); put(C["eachother"], pop(420), .22, -.4); put(C["eachother"] + .08, pop(470), .22, -.1)
put(C["sad"], slide(560, 430, .32, .3), .1, -.3)
for k, t in enumerate(C["hops"]): put(t, ad(glide(260 + 50 * k, 560 + 80 * k, .13), .003, 11), .26, -.3 + .2 * k); put(t + .3, step(), .34, -.3 + .2 * k)
for k in range(4): put(C["back"] + .03 + k * .1, step(), .4, .9 - .12 * k)
chord(C["arrive"], (72, 76, 79, 84), .16); put(C["arrive"], pop(620), .3, .3)
# ------------------------------------------------ together
roll = noise(C["done"] - C["grab"], 150, 1400); r = np.arange(len(roll)) / SR; put(C["grab"], roll * (.5 + .5*np.sin(2*np.pi*21*r)) * np.linspace(.05, 1, len(r)) ** 1.5, .34)
for t, d, f in ((C["heave1"], .3, 190), (C["heave2"], .42, 235)): put(t, creak(f, d), .17, .3); put(t, voice(200, 290, d, (500, 1100)), .24, .3); put(t, brass(43 if f < 200 else 47, d), .12)
put(C["done"], boom(1.3, 1.4), .85); put(C["done"], ad(noise(1.1, 1200, 8000), .002, 3.4), .26)
for m in (48, 60, 64, 67, 72): put(C["done"], brass(m, .5), .12)
for k, (dt, m) in enumerate(((.12, 72), (.24, 76), (.36, 79), (.48, 84), (.72, 79), (.84, 84), (1.0, 88))): put(C["done"] + dt, box(m, 1.1), .22, .3 * (-1) ** k); put(C["done"] + dt, brass(m - 12, .1), .1)
b0 = C["done"] + .12
for k in range(12): put(b0 + k * .12, pizz([48, 55, 52, 55][k % 4], .22), .32); put(b0 + k * .12, hat(), .15 if k % 2 else .07, .4)
put(C["leap"], slide(420, 1200, .24), .16, .3); put(C["perch"], ad(glide(210, 520, .2), .003, 10), .4, -.1); put(C["perch"], step(), .5)
for k in range(3): put(C["perch"] + .2 + k * .22, slap(.5), .24, -.1)
# ------------------------------------------------ and then
for dt, m in ((0, 88), (.13, 93)): put(C["ding"] + dt, box(m, .8), .34)
put(C["see"] + .1, pop(520), .25, -.4); put(C["see"] + .18, pop(560), .25); put(C["see"] + .33, tick(0), .3)
put(C["install"], tick(1), .5); r = glide(300, 900, C["crash"] - C["install"], 1, (1, .4)); put(C["install"], r * np.linspace(0, 1, len(r)), .1)
put(C["crash"], slide(1700, 170, .32), .26); put(C["crash"], voice(820, 420, .28, (800, 1500)), .3, .3); put(C["slump"], boom(1, .6), .8, .3); put(C["slump"], slap(.6), .5, .3)
put(C["slump"] + .3, voice(250, 150, .26, (450, 850)), .16, .3)

x = np.stack([L[:N], Rr[:N]], 1); wet = np.zeros_like(x)      # a small room
for d, g in ((.023, .16), (.041, .11), (.067, .08), (.097, .05)): k = int(d * SR); wet[k:] += g * x[:-k, ::-1]
x += wet; x = np.tanh(x * 1.6)
x *= .72 / np.abs(x).max(); x[:96] *= np.linspace(0, 1, 96)[:, None]; x[-480:] *= np.linspace(1, 0, 480)[:, None]
w = wave.open(str(D / "master.wav"), "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes()); w.close()
m = np.abs(x).max(1); print("peak", m.max(), " ".join("%d" % (20*np.log10(np.sqrt((x[i:i+SR//4]**2).mean())+1e-6)) for i in range(0, N, SR//4)))
