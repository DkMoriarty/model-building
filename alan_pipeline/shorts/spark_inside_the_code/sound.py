#!/usr/bin/env python3
"""All sound for SPARK vs. CODING, inside the code, made from scratch and tied to cues.json. Writes master.wav."""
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
# ------------------------------------------------ do not touch it
for k in range(4): put(.05 + k * .18, box((81, 81, 82, 81)[k], .4), .1, .1)
put(.02, tick(1), .3); x = glide(300, 620, .7, 1.4, (1, .2)); put(.05, x * np.linspace(0, 1, len(x)) ** 2, .06)
q = tt(.7); put(C["touch"], np.sign(np.sin(2*np.pi*90*q + 6*np.sin(2*np.pi*31*q))) * np.exp(-5*q), .3); put(C["touch"], ad(noise(.5, 1500, 9000), .001, 9), .5); put(C["touch"], boom(1.1, .7), .7)
put(C["touch"] + .16, voice(420, 640, .24, (800, 1500)), .6, -.2); put(C["dive"] - .1, voice(640, 180, .8, (800, 1500)), .5)
d = R(C["inside"]) - R(C["dive"]); x = glide(90, 1500, d, 1.8, (1, .5, .3)); u = np.linspace(0, 1, len(x)); put(C["dive"], x * u ** 1.5, .22); put(C["dive"], noise(d, 300, 7000)[:len(x)] * u ** 2, .55)
put(C["inside"], boom(1.2, 1.6, 90, 26), .9)
# ------------------------------------------------ nothing but a voice
put(C["inside"] + .08, slide(900, 260, .4), .12); put(C["land"], thud(), 1.0); put(C["land"], boom(.7, .8), .4)
pad(C["inside"] + .3, C["light"], (33, 40), .06, 1.2)
for t, g, p in ((C["hello"], .5, 0), (C["echo"], .2, -.6), (C["echo"] + .3, .09, .7)): put(t, voice(330, 350, .14, (650, 1250)), g, p); put(t + .16, voice(350, 520, .22, (550, 1000)), g, p)
put(C["eyes"], pop(260), .25, .5); put(C["eyes"] + .02, box(58, 1), .12, .5); put(C["eyes"] + .22, tick(0), .4)
put(C["boo"], voice(560, 900, .42, (900, 1650)), .95, -.4); put(C["boo"] + .03, voice(820, 1180, .32, (1000, 1950)), .45, .5); put(C["boo"], snare(), .7); put(C["boo"], brass(63, .3), .2); put(C["boo"], brass(62, .3), .2); put(C["boo"] + .36, thud(), .6, -.4)
put(C["hi"], voice(620, 760, .14, (950, 1850)), .4, .4); bits(C["hi"], (81, 88), .08, .12); put(C["hi"] + .1, voice(300, 190, .4, (600, 1100)), .3, -.3)
# ------------------------------------------------ the road is typed
tune = (69, 73, 76, 73, 78, 76, 73, 71, 69, 73, 76, 81, 80, 76, 78, 80, 76, 85)
for k in range(18): t0 = C["typeA"] + k * .125; put(t0, key(), .8, .4); put(t0, step(), .35, .4); put(t0, box(tune[k], .8), .07 + .006 * k, .3); put(t0, pizz((45, 52, 49, 52)[k % 4], .3), .2 if k % 2 == 0 else 0)
run(C["walk"], C["light"] - .1, .22, .3)
put(C["light"], boom(1.4, 1.8, 110, 30), .9); put(C["light"], ad(noise(1.6, 1500, 9000), .003, 2.6), .3)
for m in (45, 57, 61, 64, 69, 73, 76): put(C["light"], brass(m, 1.0), .085, .3 * (-1) ** m); put(C["light"] + .02 * (m % 7), box(m + 12, 1.6), .09, .3 * (-1) ** m)
pad(C["light"], C["crunch1"], (57, 61, 64, 69), .035, .3); put(C["light"] + .2, voice(330, 480, .4, (600, 1100)), .35, -.2)
for k in range(20): t0 = C["typeB"] + k * .11; put(t0, key(), .55, .4); put(t0, box((69, 73, 76, 81, 80, 76, 78, 74, 76, 73)[k % 10] + 12 * (k > 9), .5), .1, .3)
groove(R(C["runB"]), R(C["stopB"]), 45, .14, .75, (4, None, 7, 12, None, 11, 9, 7)); run(C["runB"], C["stopB"], .3)
for q in (.55, 1.15, 1.75): put(C["runB"] + q, slide(400, 1000, .2), .12); put(C["runB"] + q + .42, thud(), .35)
put(C["runB"] + .6, voice(480, 820, .5, (850, 1500)), .55, -.2); bits(C["stopB"], (81, 85, 88), .06, .14)
# ------------------------------------------------ something is behind them
crunch(C["crunch1"], .35, -.8); crunch(C["crunch2"], .5, -.7); crunch(C["crunch2"] + .28, .55, -.7); crunch(C["crunch3"], .95, -.6)
pad(C["crunch1"] + .2, C["roar"], (33, 34, 45), .07, 2.2, 1.5)
for n in range(7): u = ((n + .8) / 7.8) ** (1 / 3); crunch(C["front"] + (C["dark"] - C["front"]) * u, .6 + .07 * n, -.7 + .08 * n)
q = R(C["crunch1"]) + .6; r1 = R(C["open"]); gap = .62
while q < r1: putr(q, kickd(), .55); putr(q + .15, kickd(), .33); gap *= .93; q += gap
put(C["open"], box(46, 1.4), .2, -.4); put(C["open"] + .02, box(47, 1.4), .16, -.4); put(C["open"] + .2, voice(300, 420, .2, (700, 1300)), .3, .2)
roar(C["roar"], .75, 120, 70, 1.1, -.4); put(C["roar"], boom(1.4, 1.2), .9); put(C["roar"], brass(38, .6), .26, -.3); put(C["roar"], brass(44, .6), .2, -.3); put(C["roar"], voice(620, 1000, .5, (900, 1700)), .5, .4)
# ------------------------------------------------ run();
r0, r1 = R(C["chase"]), R(C["ring"]); groove(r0, r1, 45, .115, 1.15, (0, 1, 0, 6, 0, 1, 7, 6), 1); run(C["chase"], C["ring"], .35, .15); q = r0; k = 0
while q < r1: putr(q, key(), .4, .6); crunch(C["chase"] + (q - r0), .34, -.6); q += .23; k += 1
for m in (33, 45): d = r1 - r0; q = tt(d); putr(r0, sum(np.sin(2*np.pi*hz(m)*n*q) / n for n in (1, 2, 3)) * (.6 + .4*np.sign(np.sin(2*np.pi*8.7*q))) * np.minimum(1, (d - q)/.1), .05)
S0 = 18*74 + 20*74
for n in (12, 26, 40): t0 = C["chase"] + ((n + 1) * 74 + 90) / (6808 - S0 + 90) * (C["ring"] - C["chase"]); put(t0 - .2, slide(420, 1200, .24), .16); put(t0 + .22, thud(), .5); roar(t0 + .3, .3, 130, 95, .5, -.5)
put(C["chase"] + 1.5, voice(760, 1080, .34, (950, 1850)), .5, .2)
# ------------------------------------------------ while(true): a waltz that cannot get out
for k in range(37): put(C["ring"] - .75 + k * .02, key(), .4, np.sin(k * .17)); put(C["ring"] - .75 + k * .02, box(64 + k // 2, .3), .05, np.sin(k * .17))
r0, r1 = R(C["ring"]), R(C["behind"]); q = r0; k = 0; mel = (76, 73, 69, 78, 74, 69, 76, 73, 69, 74, 71, 68)
while q < r1:
    p = np.sin((q - r0) * 4.0) * .7; putr(q, pizz((45, 57, 61, 50, 57, 62, 45, 57, 61, 40, 56, 59)[k % 12], .3), .4, p); putr(q, box(mel[k % 12] + (k // 12), .4), .13, -p); putr(q, step(), .3, p); putr(q, hat(), .1)
    if k % 3 == 0: putr(q, kickd(), .4)
    q += .135; k += 1
put(C["behind"], tick(0), .6); put(C["behind"], slide(700, 300, .25), .1)
for k in (0, .16): put(C["tap"] + k, tick(1), .9, .1); put(C["tap"] + k, pop(700), .3, .1)
put(C["stare"], pizz(57, .5), .35); put(C["stare"] + .2, pizz(56, .5), .35)
put(C["scream"], voice(600, 960, .5, (900, 1700)), .95, -.4); put(C["scream"], voice(170, 260, .5, (650, 1300)), .95, .4); put(C["scream"], snare(), .6); put(C["scream"], brass(63, .4), .2); put(C["scream"], brass(57, .4), .2)
groove(R(C["back"]), R(C["brk"]), 47, .1, 1.1); run(C["back"], C["brk"], .4, .12); put(C["back"] + .1, slide(400, 1500, .45), .2)
put(C["brk"], boom(1.7, 1.5, 150, 28), 1.0); put(C["brk"], slap(1.4), 1.0); put(C["brk"], ad(noise(1.0, 1500, 9000), .0005, 5), .5)
slowmo(W[0], 33); a = R(W[0]["a"]); putr(a + .15, voice(150, 90, 1.5, (460, 860)), .5)
for k in range(22): put(C["brk"] + .05 + .035 * k, key(), .7, .9 * np.sin(k * 2.2)); put(C["brk"] + .05 + .035 * k, box(88 - k, .3), .07, .9 * np.sin(k * 2.2))
x = glide(1300, 170, R(C["grey"]) - R(C["fall"]) + .1, .9, (1, .25)); put(C["fall"] - .1, x * np.linspace(.2, 1, len(x)), .13); put(C["fall"], voice(760, 300, .8, (850, 1500)), .3)
# ------------------------------------------------ do not move
put(C["grey"], thud(), 1.0); put(C["grey"], boom(.8, 1), .6); put(C["grey"] + .3, box(57, 1.6), .1); put(C["grey"] + .6, box(56, 1.6), .08)
put(C["thud"], boom(1.6, 1.4, 90, 24), 1.0, -.4); put(C["thud"], thud(), 1.0, -.4); put(C["thud"] + .05, tick(1), .4)
pad(C["grey"] + .2, C["achoo"], (32, 33), .055, 1.5, 1.2)
for k in range(4): put(C["hush"] + .1 + k * .27, thud(), .55 + .08 * k, -.5); put(C["hush"] + .1 + k * .27, boom(.5, .5, 80, 30), .5, -.5)
q = R(C["thud"]) + .5; r1 = R(C["pass"]) + .1
while q < r1: putr(q, kickd(), .5); putr(q + .17, kickd(), .3); q += .55
for t0 in (C["blink"], C["blink"] + .3): put(t0, box(93, .5), .13, .2); put(t0, tick(1), .3, .2)
put(C["blink"] + .45, ad(noise(.3, 3500, 9000), .04, 9), .28)
for t0 in (C["sniff"], C["sniff"] + .16, C["sniff"] + .42, C["sniff"] + .56): put(t0, noise(.13, 700, 2600) * np.sin(np.pi*np.linspace(0, 1, int(.13*SR))), .5, -.2)
for k in range(5): put(C["pass"] + .08 + k * .2, thud(), .6 - .06 * k, -.2 + .2 * k); put(C["pass"] + .08 + k * .2, boom(.4, .4, 80, 30), .4, -.2 + .2 * k)
put(C["phew"], ad(noise(.45, 600, 2600), .05, 6), .3); put(C["phew"] + .05, voice(330, 200, .36, (550, 950)), .3)
put(C["ah"], voice(420, 520, .16, (850, 1300)), .4); put(C["ah"] + .22, voice(500, 680, .22, (850, 1300)), .55); x = glide(300, 900, .5, 1.5, (1, .2)); put(C["ah"], x * np.linspace(0, 1, len(x)) ** 2, .1)
put(C["achoo"], ad(noise(.55, 500, 8000), .002, 9), 1.1); put(C["achoo"], voice(900, 380, .34, (950, 1700)), .9); put(C["achoo"], boom(1.3, 1.1), .9); chord(C["achoo"] + .04, (69, 73, 76, 81, 85), .16)
put(C["turn"], brass(50, .3), .22, .4); put(C["turn"] + .16, brass(49, .5), .22, .4); put(C["turn"] + .05, voice(300, 240, .24, (650, 1200)), .3, -.3)
# ------------------------------------------------ the end of the road
groove(R(C["corner"]), R(C["mouth"]), 45, .12, .95, (0, 1, None, 0, 6, None, 1, None)); run(C["corner"], C["corner"] + .4, .4, .11); put(C["corner"] + .43, slide(900, 500, .15), .2, -.4)
for k in range(4): put(C["corner"] + .05 + k * .18, thud(), .7, .4)
roar(C["loom"], .5, 105, 80, .7); put(C["loom"] + .1, voice(620, 700, .12, (950, 1900)), .55, -.1); put(C["loom"] + .25, voice(700, 560, .18, (950, 1900)), .55, -.1)
slowmo(W[1], 30); a = R(W[1]["a"]); putr(a + .05, voice(86, 58, 1.2, (380, 760)), .8, .3)
# the music understands before he does
pad(C["read"] - .1, C["click"], (45, 52, 57), .045, .8)
for k, (dt, m) in enumerate(((0, 76), (.32, 73), (.64, 69), (1.0, 71), (1.35, 73), (1.8, 68), (2.2, 69), (2.65, 64), (3.0, 66), (3.2, 68))): put(C["read"] + dt, box(m, 1.8), .19, .15 * (-1) ** k)
put(C["sad"] + .1, voice(150, 105, .6, (420, 800)), .5, .4); put(C["sad"] + .85, pop(900), .3, .3)
put(C["ask"] + .1, voice(280, 330, .22, (600, 1100)), .28, -.3); put(C["nod"], voice(640, 720, .1, (950, 1900)), .3, .1); put(C["nod"] + .16, voice(700, 860, .14, (950, 1900)), .3, .1); put(C["give"], slide(500, 1100, .5), .14)
put(C["click"], key(), 1.4); put(C["click"], shutter(), .9); put(C["click"], box(81, 2.2), .24)
x = glide(330, 40, .5, .7, (1, .4)); put(C["click"] + .25, x * np.linspace(1, .1, len(x)), .3)
# ------------------------------------------------ dark again
for t, g in ((C["alone"], .42),): put(t, voice(300, 310, .16, (600, 1150)), g, -.2); put(t + .2, voice(310, 420, .28, (520, 950)), g, -.2)
q = R(C["alone"]) - .1; gap = .7
while q < R(C["burst"]) - .1: putr(q, kickd(), .5); putr(q + .17, kickd(), .32); gap *= .86; q += gap
put(C["eyes2"], box(81, 1.4), .14, .3); put(C["eyes2"] + .16, box(85, 1.4), .14, .3); x = glide(180, 1400, C["burst"] - C["eyes2"], 1.5, (1, .4, .2)); put(C["eyes2"], x * np.linspace(0, 1, len(x)) ** 2, .16)
put(C["burst"], boom(1.6, 2.0, 120, 28), 1.0); put(C["burst"], ad(noise(2.2, 1800, 10000), .003, 1.8), .4)
a, b = R(C["burst"]), R(C["hop"]); d = b - a; q = tt(d)
for n, m in enumerate((45, 57, 61, 64, 69, 73, 76, 81)): putr(a, brass(m, d), .075, (n - 3.5) * .2); putr(a + .05 * n, box(m + 12, 2.2), .1, (n - 3.5) * .2)
for k in range(26): putr(a + .1 + k * .1, box((81, 85, 88, 93, 90, 88)[k % 6], .9), .06, .9 * np.sin(k * 1.7))
put(C["burst"] + .1, voice(420, 760, .5, (850, 1600)), .4, -.4); put(C["hi2"], slide(1400, 500, .22), .12, -.2); put(C["hi2"] + .25, step(), .6, -.2); put(C["hi2"] + .27, voice(620, 760, .14, (950, 1850)), .45, -.2); bits(C["hi2"] + .27, (81, 88), .08, .12)
put(C["hop"], slide(400, 1100, .24), .2); put(C["hop"] + .4, step(), .6); put(C["hop"] + .4, voice(480, 700, .24, (850, 1600)), .4)
# ------------------------------------------------ up
r0, r1 = R(C["ride"]), R(C["white"]) + .1; q = r0; k = 0; prog = ((45, 57, 61, 64), (42, 54, 57, 61), (38, 50, 54, 57), (40, 52, 56, 59)); song = (81, None, 80, 76, None, 73, 76, None, 78, None, 76, 73, None, 69, 73, None, 74, None, 78, 81, None, 78, 76, None, 80, 83, 80, 76, None, 80, 83, 88)
while q < r1:
    ch = prog[k // 8 % 4]
    if k % 8 == 0:
        for n, m in enumerate(ch): putr(q, brass(m, min(1.3, r1 - q + .1)), .075, (n - 1.5) * .3)
        putr(q, boom(.6, .8), .5)
    putr(q, pizz(ch[(0, 2, 1, 3, 2, 1, 3, 2)[k % 8]], .4), .25); m = song[k % 32]
    if m: putr(q, box(m, 1.2), .2, .2 * (-1) ** k); putr(q, brass(m - 12, .2), .06)
    if k % 4 == 0: putr(q, kickd(), .4)
    if k % 4 == 2: putr(q, snare(.7), .2)
    putr(q, whoosh(.2, 200, 1200), .07, .4 * (-1) ** k); q += .165; k += 1
put(C["msg"] + 1.1, boom(.9, 1), .5)
x = glide(300, 1900, .7, 1.4, (1, .3)); u = np.linspace(0, 1, len(x)); put(C["white"] - .35, x * u ** 2, .12); put(C["white"] - .35, noise(.7, 1500, 10000)[:len(x)] * u ** 2, .4)
# ------------------------------------------------ and out
x = glide(1500, 120, C["eject"] - C["out"], .7, (1, .4)); put(C["out"], x * np.linspace(1, .1, len(x)), .16); put(C["eject"], pop(420), .7); put(C["eject"], slap(.6), .4); put(C["eject"] + .02, voice(520, 820, .34, (850, 1600)), .55); put(C["home"], thud(), .6, -.2)
for k in range(9): put(C["leave"] + .1 + k * .17, whoosh(.14, 500, 2500), .1, .3 - .08 * k); put(C["leave"] + .1 + k * .17, box((81, 85, 88, 93, 88, 90, 93, 97, 100)[k], .8), .08, .3 - .08 * k)
put(C["again"], box(76, .8), .13); put(C["again"] + .16, box(75, .8), .13)
for k in range(5): put(C["again"] + .3 + k * .19, box((81, 81, 82, 81, 81)[k], .4), .1, .1)
put(C["reach"], slide(300, 520, .5), .06)

x = np.stack([L[:N], Rr[:N]], 1); wet = np.zeros_like(x)      # a small room
for d, g in ((.023, .16), (.041, .11), (.067, .08), (.097, .05)): k = int(d * SR); wet[k:] += g * x[:-k, ::-1]
x += wet; x = np.tanh(x * 1.6)
x *= .72 / np.abs(x).max(); x[:96] *= np.linspace(0, 1, 96)[:, None]; x[-480:] *= np.linspace(1, 0, 480)[:, None]
w = wave.open(str(D / "master.wav"), "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes()); w.close()
m = np.abs(x).max(1); print("peak", m.max(), " ".join("%d" % (20*np.log10(np.sqrt((x[i:i+SR//4]**2).mean())+1e-6)) for i in range(0, N, SR//4)))
