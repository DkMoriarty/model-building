#!/usr/bin/env python3
"""All sound for SPARK vs 100, waves 1 to 15, made from scratch. cues.json (node render.cjs --cues) says what happens when. Writes master.wav."""
import json, wave
from pathlib import Path
import numpy as np
D = Path(__file__).parent
C = json.loads((D / "cues.json").read_text()); SR = 48000; rng = np.random.default_rng(21); N = int(C["N"] / 30 * SR)
clock = np.array(C["clock"]); R = lambda t: float(np.interp(t, clock, np.arange(len(clock)) / 30))  # story frame -> film second
L, Rr = np.zeros(N + SR * 6), np.zeros(N + SR * 6)
tt = lambda d: np.arange(int(d * SR)) / SR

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
def boom(g=1.0, d=1.1, f0=120, f1=36): return g * ad(glide(f0, f1, d, .35, (1, .25)), .002, 4.2) + g * .4 * ad(noise(d, 60, 900), .001, 16)
def whoosh(d, lo=300, hi=2600): u = np.linspace(0, 1, int(d * SR)); return noise(d, lo, hi) * np.sin(np.pi * u ** .7) ** 2
def step(): return ad(noise(.09, 180, 1700), .001, 45) + .6 * ad(glide(190, 90, .09), .001, 36)
def tick(hi=1): return ad(noise(.05, 1500 if hi else 900, 5200 if hi else 3000), .0005, 110) + .5 * ad(np.sin(2*np.pi*(2100 if hi else 1500)*tt(.05)), .0005, 90)
def thud(): x = ad(glide(140, 60, .2), .002, 16); s = step(); x[:len(s)] += s; return x
def slap(g=1.0): return g * (ad(noise(.22, 400, 5200), .0006, 38) + 1.1 * ad(glide(230, 70, .22, .5), .001, 17))
def hat(g=1): return g * ad(noise(.05, 4000, 9000), .0005, 90)
def kickd(g=1): return g * ad(glide(150, 48, .24, .5, (1, .15)), .001, 14)
def keys(m, d=.9, g=1): t = tt(d); f = hz(m); return g * ad(np.sin(2*np.pi*f*t + 1.6*np.exp(-7*t)*np.sin(2*np.pi*2*f*t)) + .25*np.sin(2*np.pi*4*f*t)*np.exp(-22*t), .003, 3.6)
def cloth(): return ad(noise(.18, 500, 2600), .03, 20)
def zapp(d): t = tt(d); return np.sign(np.sin(2*np.pi*(70 + 40*np.sign(np.sin(2*np.pi*31*t)))*t)) * noise(d, 200, 7000) * np.exp(-5*t)
BT = 60 / 146
def bell(m, d=.34, g=1): q = tt(d); f = hz(m); x = np.sign(np.sin(2*np.pi*f*q)) + .8 * np.sign(np.sin(2*np.pi*1.482*f*q)); return band(np.tanh(1.5 * x), 420, 6500) * np.exp(-9 * q) * np.minimum(1, q / .002) * g
def sub(m, d): q = tt(d); f = hz(m) * (1 + 2.2 * np.exp(-42 * q)); return np.tanh(3.2 * np.sin(2*np.pi*np.cumsum(f)/SR) * np.minimum(1, (d - q) / .05)) * np.exp(-1.6 * q)
def clapp(): n = int(.22*SR); return ad(noise(.22, 900, 6000), .002, 17)[:n] + .6 * ad(np.pad(noise(.22, 1200, 7000), (int(.012*SR), 0))[:n], .002, 20)
MEL = [(66, None, 66, 69, None, 66, None, 73, None, 71, None, 69, 66, None, 64, None), (66, None, 66, 69, None, 66, None, 74, None, 73, None, 71, 69, None, 68, None), (62, None, 62, 66, None, 62, None, 69, None, 73, None, 71, 69, None, 66, None), (64, None, 64, 68, None, 64, None, 71, None, 73, None, 74, 73, None, 71, None)]
ROOT = (30, 30, 26, 28); SB = (1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0)
def phonk(q0, q1, g=1, low=1, drums=1, bar0=0, up=0):
    q, k = q0, 0
    while q < q1 - .03:
        b, i = divmod(k, 16); b = (b + bar0) % 4; m = MEL[b][i]
        if m: putr(q, bell(m + 12 + up), .15 * g, .1); putr(q + BT * .75, bell(m + 12 + up), .035 * g, -.6)
        if low and SB[i]: putr(q, sub(ROOT[b] + 12, min(.42, q1 - q + .06)), .5 * g)
        if drums:
            putr(q, hat(), (.2 if i % 2 == 0 else .11) * g, .35); i % 8 == 4 and putr(q, clapp(), .34 * g); SB[i] and putr(q, kickd(), .5 * g)
            if b == 3 and i > 11: putr(q + BT / 8, hat(), .14 * g, -.35)
        q += BT / 4; k += 1

M = C["marks"]; end = N / SR
def swing(g=1): return whoosh(.17, 380, 3400) * g
def smack(g): return g * (slap() * .9 + np.pad(boom(1, .22, 170, 45), 0)[:len(slap())] * .8)
def glassy(d=1.0):
    x = ad(noise(d, 2500, 11000), .001, 7) * .5
    for k in range(26): f = rng.uniform(1900, 6800); i = int(rng.uniform(0, .45) ** 1.4 * SR); y = ad(np.sin(2 * np.pi * f * tt(.22)), .0008, 26) * rng.uniform(.1, .4); x[i:i + len(y)] += y[:len(x) - i]
    return x
heartb = lambda t, g=.5: (putr(t, kickd(), g), putr(t + .15, kickd(), g * .6))
def riser(q0, q1, g=.3): d = q1 - q0; t = tt(d); putr(q0, noise(d, 300, 5200) * (t / d) ** 3, g); putr(q0, np.sin(2 * np.pi * np.cumsum(90 * 6 ** (t / d)) / SR) * (t / d) ** 2, g * .45)
def ring(f, d=.5): t = tt(d); return ad(sum(a * np.sin(2 * np.pi * f * r * t) for a, r in ((1, 1), (.6, 2.31), (.4, 3.9), (.25, 5.2))), .001, 9)
# ---- music: light until he has the sword, full after it, nothing before the boss
phonk(0, R(272), .75, 0); [heartb(R(q), .45 + .02 * i) for i, q in enumerate(range(280, 326, 11))]; riser(R(296), R(M["grab"]), .34)
phonk(R(M["grab"]), R(514), 1.25); [heartb(R(q), .6) for q in (522, 534, 546)]; phonk(R(554), R(601), .8, 1, 1, 2); [heartb(R(q), .5) for q in range(606, 650, 12)]
riser(R(648), R(M["dash"]), .5); [heartb(R(648 + 40 * (1 - .82 ** i) / .9), .5 + .05 * i) for i in range(9)]
[heartb(R(q), .42 - .05 * i) for i, q in enumerate((742, 756, 770))]
d = R(900) - R(806); t = tt(d); putr(R(806), (np.sin(2 * np.pi * 41 * t) + .5 * np.sin(2 * np.pi * 43.4 * t)) * np.minimum(1, t / .3) * np.minimum(1, (d - t) / .3), .22)
phonk(R(906), R(M["freeze"]), 1.3, 1, 1, 2); riser(R(918), R(M["freeze"]), .3)
q = R(M["freeze"]); d = 20 / 30; t = tt(d); putr(q, np.sin(2 * np.pi * 2900 * t) * np.exp(-5 * t), .1); putr(q, whoosh(.25, 200, 1500), .5); putr(q + d, boom(1, .9), 1.0); putr(q + d, slap(), .5)
def ev(q):
    t, k, g = R(q["t"]), q["k"], q["g"]; p = max(-.7, min(.7, q["x"] / 400)) if k in ("hit", "punch", "block", "slash", "clang", "hurt") else 0; P = lambda x, a, o=0: putr(t + o, x, a, p)
    if k in ("hit", "punch", "hurt"):
        k == "hit" and P(whoosh(.17, 380, 3400), .42, -.13); P(smack(1), (.75 if k == "punch" else .95) * min(1.15, g + .25)); g >= 1 and P(boom(1, .8), .62 * g)
        if k == "hurt": P(ad(glide(300, 90, .4), .002, 7), .35)
    elif k == "block": P(ring(430, .45), .2); P(boom(1, .3, 200, 90), .55); P(slap(), .4)
    elif k == "slash": P(ad(noise(.24, 2200, 11000), .012, 16), .5, -.05); P(smack(1), .6); P(ring(1900, .3), .07); g >= 1.2 and P(boom(1, .8), .7)
    elif k == "clang": P(ring(1250, .8), .3); P(ring(1730, .6), .16, .012); P(slap(), .3)
    elif k == "scrape": P(ring(2300, .25), .1); P(ad(noise(.2, 2500, 9000), .004, 18), .2)
    elif k == "blade": P(whoosh(.2, 1200, 7000), .4, -.06)
    elif k == "bonk": P(ring(720, .5), .3); P(smack(1), .8); P(ad(glide(900, 1500, .2), .004, 12), .12)
    elif k == "count": P(ad(np.sin(2 * np.pi * 1560 * tt(.07)) + .5 * np.sin(2 * np.pi * 3120 * tt(.07)), .0008, 52), .17); P(tick(1), .34)
    elif k in ("title", "label"): P(whoosh(.14, 300, 2600), .4, -.02); P(boom(1, .6), .6 if k == "title" else .45, .05); P(slap(), .3, .05)
    elif k == "boss": P(boom(1, 1.4, 110, 30), 1.0); P(slap(), .4); P(ring(98, 1.2), .25)
    elif k == "whoosh": P(whoosh(.35, 300, 2600), .5 * g)
    elif k == "grab": P(ring(1480, 1.1), .28); P(boom(1, 1.1), 1.0); P(slap(), .5)
    elif k == "dash": P(whoosh(.32, 500, 7000), .9 * g, -.05)
    elif k == "zap": [P(zapp(.6), .34 * g, .05 * i) for i in range(2)]; P(boom(1, 1.3, 150, 30), 1.0)
    elif k == "gulp": P(ad(glide(420, 190, .14), .006, 14), .3); P(ad(glide(240, 520, .1), .006, 20), .25, .13)
    elif k == "flicker": [P(zapp(.07), .22, o) for o in (0, .13, .2, .42, .5)]
    elif k == "bar": P(ad(glide(700, 380, .3), .005, 9), .18)
    elif k == "march": [P(step(), .55 * g, .012 * i) for i in range(4)]; P(boom(1, .25, 120, 60), .4 * g)
    elif k == "chargeup": d = R(M["dash"]) - t; s = tt(d); P(noise(d, 150, 6000) * (np.sin(2 * np.pi * 23 * s) > .2) * (s / d) ** 2, .28)
    elif k == "shatter": P(glassy(.35), .3); P(ring(rng.uniform(600, 1100), .25), .08); P(smack(1), .3)
    elif k == "glass": P(glassy(1.1), .7); P(boom(1, 1.2, 150, 32), 1.1)
    elif k == "knee": P(thud(), .8)
    elif k == "breath": P(noise(.5, 500, 1900) * np.sin(np.pi * tt(.5) / .5) ** 2, .1); P(noise(.5, 350, 1300) * np.sin(np.pi * tt(.5) / .5) ** 2, .08, .42)
    elif k == "stomp": P(boom(1, 1.6, 95, 26), 1.3 * g); P(ad(noise(.6, 60, 500), .002, 7), .6 * g)
    elif k == "crack": [P(tick(0), .8, o) for o in (0, .03, .07, .1, .15)]; P(ad(noise(.12, 700, 3000), .001, 30), .5)
    elif k == "ignite": P(zapp(.5), .35); P(boom(1, 1.0), .9); P(ad(glide(180, 1500, .4, 1.4), .01, 5), .2)
    elif k == "rise": P(whoosh(.5, 200, 3000), .6)
putr(0, noise(end, 60, 900), .003)
for q in C["cues"]: ev(q)
for t in C["land"]: t and putr(R(t), thud(), .4 if t < 700 else .16, rng.uniform(-.5, .5))
for t0, t1, g in ((40, 72, .16), (66, 94, .16), (118, 148, .2), (172, 198, .16), (226, 245, .2), (274, 300, .18), (346, 374, .22), (440, 468, .2), (498, 516, .25), (590, 597, .25), (918, 930, .25)):
    for i in range(int((t1 - t0) / 3.5)): putr(R(t0 + i * 3.5), step(), g, rng.uniform(-.4, .4))
# half a second of nothing before the first footstep
a, b = int(R(M["hush"]) * SR), int(R(806) * SR) - 200; fade = np.linspace(1, 0, 2400)
for ch in (L, Rr): ch[a - 2400:a] *= fade; ch[a:b] = 0

x = np.stack([L[:N], Rr[:N]], 1); wet = np.zeros_like(x)      # a small room
for d, g in ((.023, .16), (.041, .11), (.067, .08), (.097, .05)): k = int(d * SR); wet[k:] += g * x[:-k, ::-1]
x += wet; x = np.tanh(x * 1.6)
x *= .57 / np.abs(x).max(); x[:96] *= np.linspace(0, 1, 96)[:, None]; x[-480:] *= np.linspace(1, 0, 480)[:, None]
w = wave.open(str(D / "master.wav"), "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes()); w.close()
m = np.abs(x).max(1); print("peak", m.max(), " ".join("%d" % (20*np.log10(np.sqrt((x[i:i+SR//4]**2).mean())+1e-6)) for i in range(0, N, SR//4)))
