#!/usr/bin/env python3
"""All sound for SPARK vs 1% BATTERY, made from scratch. cues.json (node render.cjs --cues) says what happens when. Writes master.wav."""
import json, wave
from pathlib import Path
import numpy as np
D = Path(__file__).parent
C = json.loads((D / "cues.json").read_text()); SR = 48000; rng = np.random.default_rng(10); N = int(C["N"] / 30 * SR)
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
BT = 60 / 134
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
# ---- music: a cafe while he sits, phonk while he does not
def cafe(q0, q1, g=1):
    q, k = q0, 0
    while q < q1 - .05:
        m = (66, 69, 73, 69, 64, 68, 71, 68)[k % 8]; putr(q, keys(m + 12, .8), .13 * g, (-.3, .3)[k % 2]); k % 4 == 0 and putr(q, keys((42, 40)[k // 4 % 2] + 12, 1.1), .2 * g); k % 2 and putr(q, hat(), .05 * g, .3); q += BT / 2; k += 1
INS = {q["k"]: q["f"] / 30 for q in C["ins"]}; I = lambda k, e: INS[k] + e / 30  # film second of frame e of a phone close-up
heartb = lambda t, g=.5: (putr(t, kickd(), g), putr(t + .17, kickd(), g * .6))
pop = lambda t, m=88, g=.3: putr(t, box(m, .3), g)
for i in range(16): putr(I("ask", 12 + 2 * i), tick(i % 3 == 0), .5, rng.uniform(-.1, .1))
putr(I("ask", 60), whoosh(.3, 600, 4200), .5); pop(I("ask", 62), 81, .35); pop(I("ask", 74), 90, .2)
for k, es in (("ask", (82, 88, 94, 100)), ("wait", (6, 14, 22, 30)), ("stop", (4, 10, 40, 46, 52)), ("read", (4, 11, 18))): [pop(I(k, e), 78 + 3 * (j % 3), .16) for j, e in enumerate(es)]
[putr(I("ask", 92) + .16 * j, ad(np.sign(np.sin(2 * np.pi * 330 * tt(.12))), .002, 16), .13) for j in range(2)]
heartb(I("wait", 8), .4); heartb(I("wait", 24), .5); heartb(I("stop", 6)); putr(I("stop", 18), ad(glide(330, 150, .5), .005, 5), .3); heartb(I("stop", 28), .7); heartb(I("stop", 46))
[putr(I("new", 12) + .09 * j, box(m, 1.2), .4) for j, m in enumerate((81, 85, 88))]; putr(I("new", 34), ad(glide(520, 70, .75), .01, 2.4), .4); putr(I("new", 37), boom(1, .9), .7)
[heartb(I("read", e), .5 + e / 70) for e in (2, 13)]; pop(I("read", 26), 74, .5); [putr(I("read", 58) + .34 * j, keys(m, .8), .3) for j, m in enumerate((57, 56, 55, 50))]
[putr(R(1050) + .2 * j, box(m, 1.8), .26, (j - 2) * .15) for j, m in enumerate((62, 66, 69, 74))]; [heartb(R(t), .35) for t in (915, 927)]
cafe(0, R(17), 1.1); phonk(R(70), R(M["smash"]), 1.0); phonk(R(119), R(163), 1.0, 1, 1, 1)
cafe(R(174), R(193), 1.3); phonk(R(M["rush"]), R(M["brake"]), 1.1, 1, 1, 2); phonk(R(260), R(287), .8, 1, 1, 3)
phonk(R(338), R(418), 1.1, 1, 1, 0); phonk(R(495), R(M["lift"]), 1.1, 1, 1, 2); cafe(R(M["shut"]), R(M["open"]), 1.9); phonk(R(656), R(676), .8, 1, 1, 0)
[putr(R(678) + .06 * i, box(m, 2.2), .16, (i - 2) * .2) for i, m in enumerate((66, 73, 78, 82, 85))]
for i in range(6): putr(R(696 + i * 4.2), kickd(), .35 + .05 * i)
phonk(R(718), R(731), .9, 0, 1, 3); cafe(R(754), I("new", 12), 2.0); cafe(R(872), R(902), 2.2)
for a, b in ((418.5, 426), (731, 739.7)):  # slow time: one long low note and the air coming back
    q0, q1 = R(a), R(b); d = q1 - q0; t = tt(d); putr(q0, np.sin(2 * np.pi * 46 * t) * np.exp(-1.6 * t / d) * np.minimum(1, (d - t) / .05), .5); n = noise(d, 300, 3800); putr(q0, n * (t / d) ** 3, .2)
d = R(233) - R(140); t = tt(d); putr(R(140), noise(d, 40, 260) * np.minimum(1, t / 1.0) * (.7 + .3 * np.sin(2 * np.pi * 2.2 * t)), .3)  # the train
for i in range(9): [putr(R(150) + i * .33 + j * .09, ad(noise(.1, 100, 900), .001, 40), .3) for j in (0, 1)]
d = R(M["lift"] + 96) - R(M["shut"]); t = tt(d); putr(R(M["shut"]), np.sin(2 * np.pi * 58 * t) * np.minimum(1, t / .3) * np.minimum(1, (d - t) / .3), .07)
def swing(g=1): return whoosh(.17, 380, 3400) * g
def smack(g): return g * (slap() * .9 + np.pad(boom(1, .22, 170, 45), 0)[:len(slap())] * .8)
def glassy(d=1.0):
    x = ad(noise(d, 2500, 11000), .001, 7) * .5
    for k in range(26): f = rng.uniform(1900, 6800); i = int(rng.uniform(0, .45) ** 1.4 * SR); y = ad(np.sin(2 * np.pi * f * tt(.22)), .0008, 26) * rng.uniform(.1, .4); x[i:i + len(y)] += y[:len(x) - i]
    return x
def sip(): t = tt(.5); return noise(.5, 1500, 5200) * np.sin(np.pi * t / .5) ** 1.5 * (.55 + .45 * np.sin(2 * np.pi * (22 + 26 * t) * t))
def ev(q):
    t, k, g = R(q["t"]), q["k"], q["g"]; p = max(-.7, min(.7, q["x"] / 400)); P = lambda x, a, o=0: putr(t + o, x, a, p)
    if k in ("hit", "staff", "smash", "block", "punch"):
        k != "punch" and P(swing(), .42 * min(1, g + .3), -.13); P(smack(1), {"block": .5, "punch": .75}.get(k, .95) * min(1.15, g + .25))
        if k == "staff": P(ad(np.sin(2 * np.pi * 1240 * tt(.3)) + .6 * np.sin(2 * np.pi * 2210 * tt(.3)), .001, 17), .2)
        if g >= 1: P(boom(1, .8), .62 * g)
        if k == "smash": P(ad(noise(.35, 250, 2600), .001, 13), .7)
    elif k == "blast": P(boom(1, 1.6, 150, 28), 1.4); P(glassy(1.3), .7); P(ad(noise(1.0, 80, 1600), .002, 5), .8)
    elif k == "glass": P(glassy(), .6 * g)
    elif k in ("sip", "slurp"): P(sip(), (.42 if k == "sip" else .6) * g)
    elif k == "whoosh": P(whoosh(.4, 300, 2600), .5 * g)
    elif k == "zap": P(zapp(.45), .3 * g)
    elif k == "form": P(ad(glide(180, 1500, .22, 1.4), .01, 5), .22); P(glassy(.5), .2)
    elif k == "twirl": [P(swing(), .34, .1 * i) for i in range(5)]
    elif k == "plant": P(thud(), .6)
    elif k == "tink": P(box(93, .7), .5 * g); P(box(100, .5), .22 * g, .03)
    elif k == "poke": P(tick(1), .6); P(ad(glide(900, 300, .5), .01, 3), .12, .1)
    elif k == "pile": [P(thud(), .7, .045 * i) for i in range(7)]
    elif k == "charge": P(np.sin(2 * np.pi * np.cumsum(60 + 260 * tt(.14) / .14) / SR) * tt(.14) / .14, .5)
    elif k == "slide": P(ad(noise(.45, 400, 3000), .02, 6), .38)
    elif k == "rattle": [P(ad(np.sin(2 * np.pi * (3100 + 240 * (i % 3)) * tt(.05)), .0005, 90), .22 + .08 * (i % 2), .055 * i) for i in range(44)]
    elif k == "hm": P(ad(glide(130, 175, .28, 1, (1, .6, .35, .2)), .03, 5), .3)
    elif k == "salute": P(cloth(), .3); P(slap(), .16, .08)
    elif k == "drop": P(box(74, .4), .3); P(box(69, .6), .34, .13)
    elif k == "bolt": [P(box(m, .6), .3, .08 * i) for i, m in enumerate((74, 78, 81, 86))]
    elif k == "die" and q["t"] == 808: pass  # heard in the close-up
    elif k == "led": P(box(90, .4), .3)
    elif k == "pat": P(thud(), .35); P(cloth(), .2)
    elif k == "die": P(ad(glide(520, 70, .75), .01, 2.4), .3 * g)
    elif k == "cloth": P(cloth(), .3)
    elif k == "brake": x = noise(.95, 1900, 5200) * np.sin(2 * np.pi * (2700 - 500 * tt(.95)) * tt(.95)); P(x * np.exp(-1.2 * tt(.95)), .55)
    elif k == "train": P(whoosh(.9, 100, 900), .4)
    elif k == "chair": P(ad(noise(.22, 300, 1500), .02, 9), .35)
    elif k == "plate": P(glassy(.45), .55); P(smack(1), .45)
    elif k == "tray": P(ad(np.sin(2 * np.pi * 620 * tt(.7)) + .7 * np.sin(2 * np.pi * 1570 * tt(.7)) + .4 * np.sin(2 * np.pi * 2810 * tt(.7)), .001, 7), .3); P(smack(1), .7)
    elif k == "peel": P(ad(noise(.3, 1500, 7000), .1, 6), .3)
    elif k == "bang": P(boom(1, .5, 190, 60), .75 * g); P(ad(np.sin(2 * np.pi * 210 * tt(.4)) + .5 * np.sin(2 * np.pi * 517 * tt(.4)), .001, 10), .4 * g); P(smack(1), .5 * g)
    elif k == "doors": P(ad(noise(.4, 200, 1600), .08, 6), .28)
    elif k == "ding": P(box(83, 1.4), .45)
    elif k == "plug": P(tick(1), .9); P(boom(1, .8), .7); P(smack(1), .5)
    elif k == "die2": pass
    elif k == "shake": [P(tick(0), .16, .08 * i) for i in range(5)]
    elif k == "click": P(tick(1), .9); P(tick(0), .6, .02)
    elif k == "cut": P(ad(glide(110, 30, .6), .002, 5), .7); P(tick(0), .7)
    elif k == "flop": P(thud(), .6 * g)
putr(0, noise(end, 60, 900), .004)
for q in C["cues"]: ev(q)
for t in C["land"]: t and t < 948 and putr(R(t), thud(), .5, rng.uniform(-.5, .5))
for t0, t1, g in ((37, 47, .2), (128, 163, .2), (260, 273, .25), (376, 402, .2), (480, 531, .32), (657, 673, .25), (676, 690, .15), (720, 730, .3)):
    for i in range(int((t1 - t0) / 3.5)): putr(R(t0 + i * 3.5), step(), g, rng.uniform(-.4, .4))

x = np.stack([L[:N], Rr[:N]], 1); wet = np.zeros_like(x)      # a small room
for d, g in ((.023, .16), (.041, .11), (.067, .08), (.097, .05)): k = int(d * SR); wet[k:] += g * x[:-k, ::-1]
x += wet; x = np.tanh(x * 1.6)
x *= .57 / np.abs(x).max(); x[:96] *= np.linspace(0, 1, 96)[:, None]; x[-480:] *= np.linspace(1, 0, 480)[:, None]
w = wave.open(str(D / "master.wav"), "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes()); w.close()
m = np.abs(x).max(1); print("peak", m.max(), " ".join("%d" % (20*np.log10(np.sqrt((x[i:i+SR//4]**2).mean())+1e-6)) for i in range(0, N, SR//4)))
