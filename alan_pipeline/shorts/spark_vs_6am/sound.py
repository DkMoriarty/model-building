#!/usr/bin/env python3
"""All sound for SPARK vs. 6:00, made from scratch and tied to cues.json. Writes master.wav."""
import json, wave
from pathlib import Path
import numpy as np
D = Path(__file__).parent
C = json.loads((D / "cues.json").read_text()); SR = 48000; N = int(C["T"] * SR); rng = np.random.default_rng(6)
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

# ------------------------------------------------ the hook
lull = [(0, 76), (.3, 76), (.6, 79)]                     # Brahms' lullaby, public domain
for t, m in lull: put(t, box(m), .15, .2)
put(.05, snore(1.1), .22, .4)
stretch = glide(130, 560, C["wake0"] - C["grow"], 1.3, (1, .5, .3, .15)); u = np.linspace(0, 1, len(stretch))
put(C["grow"], stretch * (.55 + .45 * np.sin(2*np.pi*(7 + 9*u) * np.arange(len(stretch))/SR)) * np.minimum(1, u * 9) * (1 - np.maximum(0, u - .96) / .04), .13)
for t, f in ((C["wake0"], 700), (C["wake0"] + .05, 930)): put(t, pop(f), .4, .2)
put(C["drop"], glide(1500, 260, C["land"] - C["drop"], .8, (1, .1)) * np.linspace(.3, 1, int((C["land"] - C["drop"]) * SR)), .16)
put(C["land"], boom(1.1), .85); put(C["land"] + .02, ad(glide(170, 640, .5, .6) * (1 + .5*np.sin(2*np.pi*17*tt(.5))), .004, 4), .2, .5)
put(C["land"] + .6, thud(), .5, .5); put(C["land"] + .72, snore(.75), .3, .5)
for k in (0, .1): put(C["down0"] + k, pop(420 - 900 * k), .22)
put(C["down0"] - .1, whoosh(.45), .1); put(C["lay"] - .03, tick(0), .4); put(C["lay"] - .03, ad(noise(.12, 300, 1800), .001, 40), .4)

# ------------------------------------------------ snooze
bass = [45, 52, 48, 52, 45, 52, 50, 47]
for k, n in enumerate(C["snooze"]):
    d = n["slap"] - n["ring"]; put(n["ring"], bell(d, min(7, k)), .27 + .012 * k); put(n["slap"], slap(), .62, .35); put(n["slap"] + .01, pop(330 + 45 * k), .3, .1)
    if k == 0:
        put(n["ring"] + .02, glide(420, 1250, .22, .6, (1, .4, .2)) * np.sin(np.pi*np.linspace(0, 1, int(.22*SR))), .24, .5); put(n["ring"] + .42, step(), .6, .5)
        put(n["slap"] - .28, whoosh(.3), .2, .4); put(n["slap"] + .6, step(), .5, .5); put(n["slap"] + .7, snore(.42), .28, .5)
    if k in (1, 2): put(n["slap"] + .22, snore(.45 if k == 1 else .3), .25, .5)
t, i, gap = C["snooze"][0]["slap"] + .02, 0, .27          # a plucked bass that cannot keep calm
while t < C["snooze"][-1]["slap"] - .03:
    put(t, pizz(bass[i % 8] - 5 + (i // 16)), .34); 
    if i % 2: put(t, pizz(bass[i % 8] + 19 + (i // 16)), .11, -.4 if i % 4 == 1 else .4)
    i += 1; t += gap; gap = max(.105, gap * .966)
put(C["snooze"][-1]["slap"] + .15, snore(.3), .16, .5)
for k, t in enumerate(C["ticks"]): put(t, tick(k % 2 == 0), .55 + .1 * k)

# ------------------------------------------------ nine
put(C["nine"], boom(1.3, 1.6, 110, 30), .9)
for m in (38, 45, 50, 53): put(C["nine"], brass(m, .55) * np.linspace(1, .5, int(.55*SR)), .2)
low = brass(33, 1.15); put(C["nine"] + .3, low * np.linspace(.2, 1, len(low)), .12)
put(C["peek"], pop(600), .25, .5); g = glide(330, 150, .16, 1, (1, .3)); put(C["look"] + .2, ad(g, .01, 6), .34, .5)
y = glide(620, 1480, .5, .45, (1, .45, .25, .1)); q = np.arange(len(y)) / SR; put(C["shock"], y * (1 + .3*np.sin(2*np.pi*11*q)) * np.minimum(1, q/.015) * np.exp(-2.6*q), .27, .5)
for m in (62, 65, 71): put(C["shock"], brass(m, .22), .12)
put(C["run1"], whoosh(.35), .4, .7)
t, i = C["run1"], 0
while t < C["skid"] - .08: put(t, step(), .4, .8 if t < C["cross"] else np.clip((t - C["cross"]) / .7 * 1.6 - .8, -1, 1)); put(t, pizz([57, 60, 64, 63, 62, 61][i % 6] + 12, .16), .24); put(t, pizz(45 - (i % 2) * 5, .2), .3); i += 1; t += .085
put(C["cross"], whoosh(.6), .34, -.3); s = glide(1900, 1100, .24, 1, (1, .6, .4)) * (.5 + .5 * noise(.24, 20, 90)); put(C["skid"] - .12, s * np.linspace(1, 0, len(s)), .13, .6)
for k, f in enumerate((470, 590)): put(C["huh"] + .1 * k, pop(f), .32, .5)
for m, dt in ((88, 0), (95, .07)): put(C["idea"] + dt, box(m, .9), .3, .5)
for k in range(5): put(C["idea"] + .18 + k * .055, step(), .28, .5 - k * .22)
put(C["idea"] + .4, ad(noise(.15, 150, 1300), .001, 30), .4, .6)
put(C["grab"], slap(.5), .4, -.4)
for t0, d, f in ((C["heave1"], .22, 190), (C["heave2"], .33, 230)):
    x = glide(f, f * 1.5, d, 1, (1, .7, .5, .35, .2)); put(t0, x * (.4 + .6 * (np.sin(2*np.pi*34*np.arange(len(x))/SR) > 0)) * np.sin(np.pi*np.linspace(0, 1, len(x))) ** .5, .13, -.4)
roll = noise(C["flip"] - C["heave1"], 150, 900); r = np.arange(len(roll)) / SR; put(C["heave1"], roll * (.5 + .5*np.sin(2*np.pi*19*r)) * np.linspace(.1, 1, len(r)), .16)
put(C["flip"], whoosh(.3, 250, 3200), .7, -.4); put(C["clunk"], boom(1, .8), .75, -.2); put(C["clunk"], slap(), .5, -.4)
for k, m in enumerate((72, 76, 79, 84, 88)): put(C["clunk"] + .1 + k * .055, box(m, 1), .2, -.4 + .2 * k)
for t in (C["dust1"], C["dust1"] + .09, C["dust2"], C["dust2"] + .09): put(t, ad(noise(.06, 500, 3000), .001, 60), .4, -.2)
for k, (dt, m) in enumerate([(0, 76), (.24, 76), (.48, 79), (.96, 76), (1.2, 76), (1.44, 79), (1.92, 76), (2.1, 79), (2.28, 84)]): put(C["back"] + dt, box(m, 1.1), .16, .2)
for k in range(4): put(C["back"] + .06 + k * .14, step(), .22, -.2 + k * .2)
put(C["sit"] + .2, thud(), .5, .5); put(C["zz"] + .1, snore(.85), .26, .5)
for dt, f in ((0, 760), (.12, 560), (.6, 430)): put(C["glance"] + dt, pop(f), .2)
put(C["shut"] + .1, ad(glide(420, 210, .3), .02, 6), .16); put(19.25, snore(.7), .2, .5)

x = np.stack([L[:N], Rr[:N]], 1); wet = np.zeros_like(x)      # a small room
for d, g in ((.023, .16), (.041, .11), (.067, .08), (.097, .05)): k = int(d * SR); wet[k:] += g * x[:-k, ::-1]
x += wet; x = np.tanh(x * 1.6)
x *= .72 / np.abs(x).max(); x[:96] *= np.linspace(0, 1, 96)[:, None]; x[-480:] *= np.linspace(1, 0, 480)[:, None]
w = wave.open(str(D / "master.wav"), "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes()); w.close()
m = np.abs(x).max(1); print("peak", m.max(), " ".join("%d" % (20*np.log10(np.sqrt((x[i:i+SR//4]**2).mean())+1e-6)) for i in range(0, N, SR//4)))
