#!/usr/bin/env python3
"""All sound for SPARK: Hold the Line, made from scratch. cues.json (node render.cjs --cues) says what happens when. Writes master.wav."""
import json, wave
from pathlib import Path
import numpy as np
D = Path(__file__).parent
C = json.loads((D / "cues.json").read_text()); SR = 48000; rng = np.random.default_rng(21); N = int(C["N"] / 30 * SR)
clock = np.array(C["clock"]); _cut = [0] + [i for i in range(1, len(clock)) if clock[i] < clock[i - 1] - 1 or clock[i] > clock[i - 1] + 20] + [len(clock)]; SEG = [(clock[i:j], np.arange(i, j) / 30) for i, j in zip(_cut, _cut[1:])]
def R(t): # story frame -> film second. The film jumps about in story time, so look in the scene that holds t
    for c, f in SEG:
        if c[0] - .5 <= t <= c[-1] + 1.2: return float(np.interp(t, c, f))
    return float(min(SEG, key=lambda q: abs(q[0] - t).min())[1][0])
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
def clap(g=1): x = np.zeros(int(1.6 * SR)); y = clapp(); [x.__iadd__(np.pad(y * a, (int(o * SR), 0))[:len(x)] if int(o * SR) + len(y) >= len(x) else np.pad(y * a, (int(o * SR), len(x) - len(y) - int(o * SR)))) for o, a in ((0, 1), (.16, .4), (.33, .24), (.52, .14), (.75, .08))]; return x * g
# ---- a war band: big skins, low strings in a hurry, one horn. All made here
def skin(g=1, f0=105, f1=48, d=1.1): return g * (ad(glide(f0, f1, d, .3, (1, .4, .15)), .002, 5) + .35 * ad(noise(d, 90, 1400), .001, 22))
def rim(g=1): return g * (ad(noise(.1, 900, 4200), .0008, 55) + .5 * ad(np.sin(2 * np.pi * 410 * tt(.1)), .001, 45))
def bow(m, d=.16, g=1): q = tt(d); f = hz(m); x = sum(np.sin(2 * np.pi * f * k * (1 + .0016 * e) * q) / k for k in range(1, 9) for e in (-1, 1)); return band(x, 90, 3600) * np.minimum(1, q / .008) * np.exp(-9 * q) * g * .3
def brass(m, d, g=1):
    q = tt(d); f = hz(m) * (1 + .004 * np.sin(2 * np.pi * 5 * q) * np.minimum(1, q / .5)); ph = 2 * np.pi * np.cumsum(f) / SR; br = np.minimum(1, q / .14); x = sum(np.sin(k * ph) / k ** (1.9 - .8 * br) for k in range(1, 9)); return x * np.minimum(1, q / .05) * np.minimum(1, (d - q) / .25) * g * .35
SX8 = (1, 0, 0, .6, 0, 0, 1, 0, .8, 0, .6, 0, 1, 0, .7, .7); OST = (38, 38, 41, 38, 45, 38, 41, 38, 38, 38, 41, 38, 46, 45, 41, 40); BS = (26, 26, 22, 24); HN = ((50, 8), (53, 4), (57, 4), (58, 8), (57, 8))
def war(q0, q1, g=1, strings=1, horn=0, soft=0, bpm=152):
    st = 15 / bpm; q, k = q0, 0
    while q < q1 - .03:
        i = k % 16; b = k // 16 % 4
        if SX8[i]: putr(q, skin(1, 112 if i % 3 else 92), (.28 if soft else .62) * g * SX8[i], -.2 if i % 4 else .15)
        if not soft and i % 4 == 2: putr(q, rim(), .2 * g, .4)
        if strings: putr(q, bow(OST[i] + (0, 0, -4, -2)[b] + 12), .34 * g, -.35); i % 2 == 0 and putr(q, bow(OST[i] + (0, 0, -4, -2)[b]), .3 * g, .3)
        if not soft and i % 8 == 0: putr(q, sub(BS[b] + 12, .5), .42 * g)
        q += st; k += 1
    if horn:
        q = q0; j = 0
        while q < q1 - .5: m, n = HN[j % 5]; d = min(n * st * 1.02, q1 - q); [putr(q, brass(m + o, d), .15 * g * a, p) for o, a, p in ((0, 1, -.3), (7, .6, .3), (-12, .8, 0))]; q += n * st; j += 1
def pad(m, d, g=1): q = tt(d); x = sum(np.sin(2 * np.pi * hz(m) * k * (1 + .0022 * e) * q + e) / k ** 1.5 for k in range(1, 6) for e in (-1, 0, 1)); return x * np.minimum(1, q / (d * .35)) * np.minimum(1, (d - q) / (d * .35)) * g * .2
def melee(a, b, g=1): # the whole field at once, a long way down in the mix
    q = R(a); e = R(b); d = e - q; n = noise(d, 220, 1500) * (1 + .35 * np.sin(2 * np.pi * .7 * tt(d))) * np.minimum(1, tt(d) / .4) * np.minimum(1, (d - tt(d)) / .4); putr(q, n, .07 * g, -.2); putr(q, noise(d, 50, 240), .08 * g, .2)
    while q < e - .7: r = rng.random(); putr(q, ring(900 + 1900 * rng.random(), .35) if r < .5 else rim() if r < .75 else thud(), (.05 + .09 * rng.random()) * g * (1 if r < .5 else 1.6), rng.uniform(-.8, .8)); q += .05 + .16 * rng.random()
# rain on paper, all the way through
putr(0, noise(end, 1800, 7500), .022); putr(0, noise(end, 300, 900), .012)
# 1. everybody out
war(R(2), R(104), .7, 1, 0); putr(0, pad(31, R(170), 1), .4)
# 2. what is coming
for q in (172, 186, 200, 214, 226): putr(R(q), skin(1, 80, 34, 2), 1.0)
putr(R(172), pad(26, R(236) - R(172), 1), .9); putr(R(172), pad(27, R(236) - R(172), 1), .35)
# 3. the line. Almost nothing
[heartb(R(q), .6) for q in (238, 250, 262, 272, 281)]; putr(R(236), pad(38, R(288) - R(236), 1), .4)
# 4, 5. they come
war(R(288), R(346), 1.05, 1, 0); war(R(348), R(398), 1.1, 1, 1); riser(R(372), R(399), .4); melee(300, 397, .7); melee(400, 573, .8)
war(R(400), R(476), 1.15, 1, 1); war(R(490), R(546), 1.2, 1, 1); q = R(551); putr(q, boom(1, 2, 120, 26), 1.1); war(R(558), R(574), .6, 0, 0, 1)
# 6. the big one
for q in (590, 604, 618, 632): putr(R(q), skin(1, 74, 30, 2.2), 1.1)
putr(R(586), pad(26, R(652) - R(586), 1), .8); war(R(656), R(676), .8, 1, 0); q = R(678); putr(q, boom(1, 1.6, 110, 28), 1.1)
[heartb(R(z), .7) for z in (696, 706, 716, 726, 736, 746)]; putr(R(686), pad(33, R(760) - R(686), 1), .5); riser(R(744), R(771), .6)
q = R(772); putr(q, boom(1, 2.4, 130, 24), 1.4); putr(q, slap(), .9); war(R(786), R(804), 1.1, 1, 0)
# 7. hanging
putr(R(806), pad(38, R(850) - R(806), 1), .6); putr(R(806), pad(39, R(850) - R(806), 1), .3); [heartb(R(z), .7) for z in (812, 821, 830, 838)]; war(R(850), R(890), 1.0, 1, 1); q = R(894); putr(q, boom(1, .8), .7)
# A. the goodbye
putr(R(2000), pad(50, R(2130) - R(2000), 1), .55); putr(R(2000), pad(57, R(2130) - R(2000), 1), .5, .3); putr(R(2076), pad(65, R(2130) - R(2076), 1), .45, -.3); [putr(R(q), skin(1, 84, 36, 1.8), .6) for q in (2098, 2112, 2126)]
# B. the last quiet second
putr(R(2200), pad(26, R(2262) - R(2200), 1), .7); [heartb(R(q), .9) for q in (2203, 2215, 2224, 2232, 2240, 2248, 2256)]; riser(R(2236), R(2262), .5)
# C. arrows
war(R(2428), R(2442), .9, 1, 0); war(R(2460), R(2474), .9, 1, 0)
# D. the push
war(R(2500), R(2521), .8, 0, 0); war(R(2526), R(2588), 1.0, 1, 0); melee(2522, 2590, .7); q = R(2592); putr(q, pad(33, R(2616) - q, 1), .8); [heartb(R(z), .9) for z in (2593, 2599, 2605, 2611)]
war(R(2618), R(2697), 1.3, 1, 1); riser(R(2664), R(2701), .6); q = R(2702); putr(q, boom(1, 2.4, 130, 24), 1.3); putr(R(2722), pad(50, 2.2, 1), .5); putr(R(2722), pad(57, 2.2, 1), .5)
# 8. nobody says anything; then the roar
war(R(940), R(972), .7, 1, 0, 1); war(R(988), R(1086), 1.25, 1, 1); q = R(1086); putr(q, skin(1, 78, 32, 2), 1.2); putr(q, brass(38, 1.2), .3); putr(q, brass(50, 1.2), .3)
def spring(f0, f1, d, wob=17): t = tt(d); f = f0 * (f1 / f0) ** (t / d) * (1 + .09 * np.sin(2 * np.pi * wob * t)); return ad(np.sin(2 * np.pi * np.cumsum(f) / SR), .004, 3.2 / d)
def ev(q):
    t, k, g = R(q["t"]), q["k"], q["g"]; p = max(-.7, min(.7, q["x"] / 400)) if k in ("hit", "punch", "block", "slash", "clang", "hurt", "land", "fist", "zhit", "stick", "snap") else 0; P = lambda x, a, o=0: putr(t + o, x, a, p)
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
    elif k == "land": P(thud(), .9); P(boom(1, .5, 110, 45), .6 * g)
    elif k == "bubble": P(ad(glide(380, 900, .09), .004, 22), .35)
    elif k == "hop": P(thud(), .5 * g + .15)
    elif k == "snap": P(ad(noise(.1, 900, 8000), .0005, 45), .9); P(smack(1), .8); P(boom(1, .5), .5)
    elif k == "catch": P(slap(), .6); P(ring(880, .25), .1)
    elif k == "saw": [P(ad(noise(.07, 1200, 6500), .01, 24), .3 * g, .055 * i) for i in range(9)]
    elif k == "roll": [P(thud(), .22 + .03 * i, .1 * i) for i in range(7)]
    elif k == "rumble": d = .95; P(noise(d, 35, 260) * np.minimum(1, tt(d) / .6), .9); [P(thud(), .3, .12 * i) for i in range(8)]
    elif k == "clear": [P(box(m, .9), .3, .075 * i) for i, m in enumerate((74, 78, 81, 86))]
    elif k == "pencil": x = noise(.3, 2200, 8500) * (.35 + .65 * np.abs(np.sin(2 * np.pi * 11 * tt(.3)))); P(x * np.sin(np.pi * tt(.3) / .3), .3 * g)
    elif k == "stick": P(smack(1), .8); P(boom(1, .6), .6); P(spring(210, 150, .55, 24), .32, .02)
    elif k == "stretch": P(spring(150, 520, .42, 9), .2 * g); P(ad(noise(.4, 600, 2400), .2, 2), .1)
    elif k == "twang": P(spring(620, 130, .5, 21), .42 * g); P(slap(), .4)
    elif k == "squeak": [P(ad(glide(900 + 160 * i, 1300 + 160 * i, .09), .01, 12), .14, .13 * i) for i in range(5)]
    elif k == "pop": P(ad(glide(300, 1100, .07), .002, 24), .4)
    elif k == "boing": P(ad(glide(330, 620, .12), .004, 14), .22)
    elif k == "step": P(step(), .5)
    elif k == "shake": [P(cloth(), .25, .09 * i) for i in range(3)]
    elif k == "tilt": P(ad(glide(90, 50, .9), .15, 2.5), .5); P(ad(noise(.8, 80, 700), .1, 3), .3)
    elif k == "glitch": [P(zapp(.06), .4, o) for o in (0, .07, .11, .2, .27, .36)]; P(ad(np.sign(np.sin(2 * np.pi * 97 * tt(.45))), .002, 5), .12)
    elif k == "fist": P(ring(196, 1.5), .5); P(ring(523, 1.1), .25); P(slap(), .7); P(boom(1, .5, 180, 80), .5); P(np.sin(2 * np.pi * 300 * tt(.7)) * (np.sin(2 * np.pi * 18 * tt(.7)) > 0) * np.exp(-4 * tt(.7)), .08, .05)
    elif k == "slide": P(ad(noise(.55, 350, 2800), .02, 5), .45)
    elif k == "zhit": P(smack(1), 1.0); P(boom(1, .8), .7); P(zapp(.3), .35); P(ring(330, .6), .15)
    elif k == "shatter": P(boom(1, 1.9, 140, 26), 1.5); P(glassy(1.6), .9); P(zapp(.7), .3); P(slap(), .8)
    elif k == "chime": P(box(int(rng.choice([86, 90, 93, 95, 98, 102])), .7), .13)
    elif k == "wrong": [P(ad(np.sign(np.sin(2 * np.pi * 116 * tt(.3))) + np.sign(np.sin(2 * np.pi * 123 * tt(.3))), .004, 5), .24, o) for o in (0, .17)]; P(thud(), .8)
    elif k == "pop2": P(boom(1, 1.0), 1.0); P(ad(glide(200, 1300, .12), .002, 16), .4); P(slap(), .6)
    elif k == "tickk": P(ring(1500, .3), .25); P(slap(), .45 * g)
    elif k == "poof": P(ad(noise(.7, 300, 5000), .005, 8), .8); P(ad(glide(900, 120, .4), .002, 8), .35)
    elif k == "far": P(ring(150, 1.6), .35); P(boom(1, 1.0, 80, 34), .45)
    elif k == "heal": P(spring(160, 420, .8, 7), .25)
    elif k == "bend": P(spring(260, 420, .5, 15), .4); P(ring(700, .3), .15)
    elif k == "shrink": P(boom(1, 1.6, 140, 30), 1.3); P(slap(), .8); P(ad(glide(700, 2100, .5, 1.4), .01, 4), .32, .05)
    elif k == "clack": P(rim(), .5 * g); P(ring(620, .12), .1 * g); P(thud(), .6 * g)
    elif k == "horn": [P(brass(m, 1.5), .3 * g * a) for m, a in ((38, 1), (45, .7), (50, .6))]
    elif k == "gallop": [P(thud(), (.2 + .25 * rng.random()) * g, .066 * i + .012 * rng.random()) for i in range(30)]; P(noise(2, 40, 220) * np.sin(np.pi * tt(2) / 2), .4 * g)
    elif k == "fall": P(thud(), .6); P(cloth(), .3); P(ad(glide(900, 500, .25) * (1 + .5 * np.sin(2 * np.pi * 23 * tt(.25))), .02, 9), .05)
    elif k == "thunk": P(rim(), .35); P(thud(), .35)
    elif k == "volley": [P(ad(glide(260, 120, .12), .002, 24), .2, .012 * i) for i in range(12)]; P(whoosh(1.1, 700, 5200), .7, .05)
    elif k == "slam": P(boom(1, 1.3, 120, 30), 1.2); P(slap(), .8); P(ad(noise(.6, 200, 2400), .002, 8), .4)
    elif k == "tink": P(ring(2100, .6), .35); P(slap(), .3); P(ad(noise(.1, 900, 8000), .0005, 45), .6, .05)
    elif k == "tonk": P(ring(900, .5), .4); P(ring(640, .6), .25, .1); P(thud(), .5)
    elif k == "creak": P(spring(190, 260, .35, 30), .3); P(cloth(), .3)
    elif k == "roar": P(noise(1.8, 250, 1300) * np.sin(np.pi * tt(1.8) / 1.8) * (1 + .3 * np.sin(2 * np.pi * 7 * tt(1.8))), .35)
    elif k == "wind": P(noise(2.4, 200, 900) * np.sin(np.pi * tt(2.4) / 2.4) ** 2, .1 * g)
    elif k == "rattle": [P(tick(0), .16 * g, .04 * i) for i in range(3)]
    elif k == "crash": P(boom(1, 1.3, 120, 30), .9 * g); P(slap(), .6 * g); P(ring(700, .5), .15 * g); P(ad(noise(.5, 250, 3200), .002, 9), .4 * g)
    elif k == "run": [P(step(), (.12 + .15 * rng.random()) * g, .035 * i + .02 * rng.random()) for i in range(44)]
    elif k == "tonk2": P(ring(520, .8), .5); P(ring(1310, .5), .25); P(smack(1), .9); P(boom(1, .8), .7)
    elif k == "horn2": [P(brass(m, 2.4), .34 * g * a, o) for m, a, o in ((45, .8, 0), (52, .8, 0), (57, 1, .02), (64, .5, .04))]
    elif k == "slap": P(slap(), .6 * g)
    elif k == "clap": P(clap(), .75 * g)
    elif k == "inf": P(ad(glide(40, 75, 1.6), .5, 1.2), .6); P(noise(1.5, 60, 600) * np.sin(np.pi * tt(1.5) / 1.5), .3)
putr(0, noise(end, 60, 900), .003)
for q in C["cues"]: ev(q)
x = np.stack([L[:N], Rr[:N]], 1); wet = np.zeros_like(x)      # a small room
for d, g in ((.023, .16), (.041, .11), (.067, .08), (.097, .05)): k = int(d * SR); wet[k:] += g * x[:-k, ::-1]
x += wet; x = np.tanh(x * 1.6)
x *= .57 / np.abs(x).max(); x[:96] *= np.linspace(0, 1, 96)[:, None]; x[-480:] *= np.linspace(1, 0, 480)[:, None]
w = wave.open(str(D / "master.wav"), "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes()); w.close()
m = np.abs(x).max(1); print("peak", m.max(), " ".join("%d" % (20*np.log10(np.sqrt((x[i:i+SR//4]**2).mean())+1e-6)) for i in range(0, N, SR//4)))
