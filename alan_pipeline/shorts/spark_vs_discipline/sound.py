#!/usr/bin/env python3
"""All sound for SPARK vs. DISCIPLINE, made from scratch and tied to cues.json. Writes master.wav."""
import json, wave
from pathlib import Path
import numpy as np
D = Path(__file__).parent
C = json.loads((D / "cues.json").read_text()); SR = 48000; N = int(C["T"] * SR); rng = np.random.default_rng(10)
L, Rr = np.zeros(N + SR * 4), np.zeros(N + SR * 4)
tt = lambda d: np.arange(int(d * SR)) / SR
RATE = C["rate"]  # the picture runs a little slower than its cue sheet
def put(t, x, g=1.0, pan=0.0):
    i = int(t / RATE * SR); a = (pan + 1) * np.pi / 4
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
def march(t0, t1, root, gap, g=1, rise=0, up=0):  # drums, bass and a little brass tune
    t = t0; k = 0; tune = [0, None, 0, 4, 7, None, 4, 7, 12, None, 7, 4, 7, None, 4, None]
    while t < t1 - .02:
        u = (t - t0) / (t1 - t0); r = root + int(u * rise); b = k % 4
        if b == 0: put(t, kickd(), .5 * g)
        if b == 2: put(t, snare(), .3 * g, .1)
        if b == 3: put(t, snare(.6), .16 * g, .1); put(t + gap / 2, snare(.6), .14 * g, .1)
        if b in (0, 2): put(t, pizz(r - 12 + (0 if b == 0 else -5), .3), .36 * g)
        m = tune[k % 16]
        if m is not None: put(t, brass(r + 12 + m, gap * .85), (.07 + .05 * u * up) * g, -.2)
        t += gap; k += 1
# ------------------------------------------------ the hook
lull = [(0, 76), (.3, 76), (.6, 79)]                      # Brahms' lullaby, public domain
for t, m in lull: put(t, box(m), .13, .2)
put(.02, snore(1.0), .2, .1)
x = glide(120, 620, (C["drop"] - C["grow"]) / RATE, 1.3, (1, .5, .3, .15)); u = np.linspace(0, 1, len(x)); put(C["grow"], x * (.55 + .45*np.sin(2*np.pi*(7 + 9*u)*np.arange(len(x))/SR)) * np.minimum(1, u*9) * (1 - np.maximum(0, u - .96)/.04), .14)
put(C["drop"], slide(1500, 240, .17), .2); put(C["drop"] + .16, boom(1, .7), .7); q = tt(.5); put(C["drop"] + .17, ad(np.sin(2*np.pi*(170*q + 9*np.sin(2*np.pi*13*q)/13)), .002, 6), .25)
put(C["land"], slap(), .55, .4); put(C["land"], thud(), .6, .4)
put(C["cap"], whoosh(.3, 500, 3500), .22); put(C["cap"] + .28, tick(0), .6); put(C["cap"] + .28, step(), .6)
def UP(t, f=190, d=.24, g=.55): put(t, bark(f, d), g); put(t, snare(), .4)
put(C["up1"] - .02, whistle(.26), .13); UP(C["up1"], 210, .3); put(C["up1"], boom(.9, .5), .5); put(C["up1"] + .36, step(), .7, .4)
for k in range(5): put(C["up1"] + .3 + k * .075, snare(.7), .1 + .04 * k)
put(C["lie1"] - .1, voice(330, 190, .34, (480, 950)), .22, .4); put(C["lie1"] + .22, thud(), .5, .4); put(C["lie1"] + .24, snore(.3), .2, .4)
UP(C["hey"], 215, .22)
put(C["snooze"] - .14, whoosh(.18), .2, .1); put(C["snooze"], slap(), .8); put(C["snooze"], ad(glide(620, 150, .24, .6), .002, 9), .4); put(C["snooze"] + .1, box(88, .5), .16); put(C["snooze"] + .3, snore(.6), .24, .4)
for dt in (.25, .48): put(C["snooze"] + dt, pop(700), .14)
put(C["rise"], creak(150, .3), .22); put(C["rise"], ad(glide(160, 520, .2), .003, 9), .35); put(C["rise"] + .05, voice(150, 260, .3, (500, 1000)), .4)
for t, f, l, g in ((C["punch2"], 240, C["land2"], 1.25),):
    UP(t, f); put(t, boom(g, .5, 170, 55), .7, .4); put(t + .03, slide(400, 1300, (l - t) * .5), .15, .4); put(t + .03 + (l - t) * .5, slide(1300, 380, (l - t) * .5), .12, .4)
put(C["land2"], step(), .8, .4)
# ------------------------------------------------ run, fall, again
march(C["run"], C["hit1"], 45, .1125, .9); march(C["again1"] + .1, C["hit2"], 46, .1, .9)
for t in (C["hit1"], C["hit2"]):
    put(t, slap(), .8, .4); put(t, boom(.8, .4), .5, .3); put(t + .04, slide(520, 900, .16), .14, .3); put(t + .2, slide(900, 260, .2), .14, .2); put(t + .42, thud(), .7, .2)
    for k in range(4): put(t + .46 + k * .07, box(91 + (k % 2) * 3, .25), .07, .3)
put(C["jump2"] - .1, whoosh(.3), .25, .4); put(C["jump2"] - .08, slide(400, 900, .14), .12, .4)
UP(C["again1"], 190, .2); UP(C["again1"] + .14, 170, .16, .4); put(C["hope"], voice(420, 640, .16, (800, 1500)), .42, .3); put(C["hope"] + .16, voice(560, 760, .24, (850, 1700)), .42, .3); chord(C["hope"] + .05, (72, 76, 79), .13)
put(C["nope"], bark(170, .2), .5); put(C["nope"] + .2, bark(140, .26), .5); put(C["nope"], kickd(), .5)
for k, m in enumerate((58, 57, 56, 55)): put(C["laugh"] + .02 + k * .13, brass(m, .12 if k < 3 else .4), .1, .3)
for k in range(5):
    for f, p in ((330, -.5), (250, 0), (430, .3)): put(C["laugh"] + k * .14 + (f % 7) * .006, voice(f * (1 - .03 * k), f * .76, .1, (850, 1400)), .24, p)
UP(C["again2"], 215, .22, .6); UP(C["again2"] + .15, 190, .18, .5)
for k in range(2): put(C["again2"] + .12 + k * .2, noise(.13, 500, 2600) * np.sin(np.pi*np.linspace(0, 1, int(.13*SR))), .12, .4)
# ------------------------------------------------ the sofa: smooth, and up to no good
put(C["sofa"] - .3, slide(1300, 200, .28), .15, -.5); put(C["sofa"], boom(1.1, .9, 100, 38), .8, -.4); put(C["sofa"] + .02, noise(.3, 200, 900) * np.exp(-9*tt(.3)), .3, -.4)
for k, (dt, m) in enumerate([(.1, 69), (.32, 72), (.54, 76), (.76, 74), (.98, 71), (1.2, 72)]): put(C["sofa"] + dt, box(m, .9), .15, -.2); put(C["sofa"] + dt, pizz([45, 52, 48, 52, 44, 45][k], .35), .3)
put(C["see"], pop(620), .25, .3)
put(C["no"], whistle(.14), .11); UP(C["no"], 250, .2, .6); put(C["no"] + .2, whistle(.2), .11)
put(C["sit"] - .12, whoosh(.24), .18, -.3); put(C["sit"] + .14, noise(.4, 150, 800) * np.exp(-7*tt(.4)), .3, -.4); put(C["sit"] + .18, voice(380, 230, .36, (600, 1000)), .28, -.4)
for k, m in enumerate((57, 55, 53, 50)): put(C["slack"] + k * .1, brass(m, .12 if k < 3 else .3), .1)
put(C["grin"], brass(38, .3), .14); put(C["grin"], brass(44, .3), .1, -.4); put(C["gulp"] - .14, voice(160, 330, .13, (450, 800)), .4, -.4)
put(C["gulp"], slap(1.2), .8, -.4); put(C["gulp"] + .03, ad(glide(420, 110, .22, .7), .004, 9), .55, -.4)
for k in range(5): put(C["gulp"] + .25 + k * .15, step(), .24, -.4); put(C["gulp"] + .27 + k * .15, voice(560, 640, .07, (400, 900)), .1, -.4)
put(C["burp"], voice(105, 78, .42, (420, 820)) * (.6 + .4 * np.sign(np.sin(2*np.pi*31*tt(.42)))), .75, -.4); put(C["burp"] + .4, pop(500), .16, -.4)
# ------------------------------------------------ LINE, then DISC
def call(t, ms): [put(t + k * .07, brass(m, .1 if k < len(ms) - 1 else .32), .17) for k, m in enumerate(ms)]
call(C["line"], (60, 60, 67)); UP(C["line"], 220, .24)
for k in range(4): put(C["chain"] + k * .045, whoosh(.24, 500, 3500), .2, .5 - .25 * k); put(C["chain"] + .28 + k * .045, tick(1), .5); put(C["chain"] + .28 + k * .045, box(79 + (0, 4, 7, 12)[k], .4), .12)
put(C["hook"], slap(.7), .5, -.2)
for t, f in ((C["tug1"], 200), (C["tug2"], 250)): put(t - .02, creak(f, .22), .22, -.2); put(t, kickd(), .6)
put(C["pop"], pop(300), .7, -.2); put(C["pop"], boom(.8, .4), .5, -.2); put(C["pop"] + .02, slide(500, 1500, .2), .18); put(C["pop"] + .22, slide(1500, 420, .22), .14, .4); put(C["pop"], voice(700, 900, .3, (800, 1500)), .28); put(C["safe"], thud(), .7, .5)
for k in range(4): put(C["pop"] + .33 + k * .02, tick(0), .3, .3)
x = voice(150, 95, .34, (420, 900)); put(C["mad"], x, .6, -.4); put(C["mad"], brass(33, .4), .2, -.4)
call(C["disc"], (62, 62, 69)); UP(C["disc"], 230, .24)
d = (C["smash"] - C["disc"]) / RATE; t = tt(d); w = np.sin(2*np.pi*np.cumsum(260 + 700 * (t/d) ** 2) / SR) * (.5 + .5*np.sin(2*np.pi*np.cumsum(14 + 26*t/d)/SR)) + .4 * noise(d, 2500, 7000); put(C["disc"], w * np.minimum(1, t/.08), .2)
put(C["pounce"], voice(190, 330, .32, (550, 1100)), .5)
put(C["smash"], boom(1.5, 1.4, 130, 32), 1.0); put(C["smash"], slap(1.3), .9); put(C["smash"] + .01, ad(noise(1.0, 600, 6000), .002, 4.5), .4); put(C["smash"] + .05, ad(np.sin(2*np.pi*(260*tt(.7) + 16*np.sin(2*np.pi*11*tt(.7))/11)), .002, 5), .16, .3)
for k in range(4): put(C["home"] + .24 + k * .035, tick(0), .5, -.6 + .12 * k); put(C["home"] + .24 + k * .035, step(), .4, -.6 + .12 * k)
put(C["sad"] + .24, thud(), .45, .4); put(C["sad"] + .3, voice(300, 170, .36, (450, 900)), .16, .4)
for dt, m in ((0, 64), (.22, 69), (.44, 73), (.7, 71)): put(C["ask"] - .1 + dt, box(m, 1.3), .15, -.1)
put(C["ask"], voice(170, 215, .3, (550, 1050)), .28)
# ------------------------------------------------ his turn
x = voice(420, 330, .2, (800, 1500)); put(C["again3"], x, .55, .3); put(C["again3"] + .15, voice(480, 340, .2, (850, 1600)), .5, .3); put(C["again3"], snare(), .4)
for k in range(5): put(C["again3"] + .2 + k * .036, snare(.7), .12 + .05 * k)
march(C["run2"], C["leap"], 45, .1005, 1.15, 7, 1)
for k, t in enumerate(C["jumps"]): put(t - .06, whoosh(.24), .22, .4); put(t - .04, slide(420 + 60*k, 1000 + 120*k, .13), .12, .4); put(t, box(76 + (0, 3, 5, 7, 12)[k], .7), .22, .2); put(t + .26, step(), .5, .4)
n = C["top"] - C["leap"]
for k in range(12): put(C["leap"] + n * k / 12, snare(.7), .1 + .02 * k)
r = glide(300, 1400, n / RATE, 1, (1, .3)); put(C["leap"], r * np.linspace(.2, 1, len(r)), .11)
put(C["top"], boom(1.4, 1.4), .9); put(C["top"], ad(noise(1.1, 1500, 8000), .002, 3.4), .26)
for m in (45, 57, 61, 64, 69): put(C["top"], brass(m, .5), .13)
for k, (dt, m) in enumerate(((.12, 69), (.24, 69), (.36, 73), (.48, 76), (.68, 73), (.8, 76), (.98, 81))): put(C["top"] + dt, brass(m, .11 if k < 6 else .3), .13); put(C["top"] + dt, box(m + 12, .9), .14, .3 * (-1) ** k); put(C["top"] + dt, snare(.6), .16)
put(C["salute"], slap(.6), .35, .2); put(C["salute"] + .2, slide(430, 350, .3, .3), .09, -.1)
put(C["give"], whoosh(.32, 500, 3500), .24); put(C["give"] + .32, step(), .6, .2); chord(C["give"] + .34, (69, 73, 76, 81), .17)
put(C["rest"], whistle(.14), .09); UP(C["rest"], 200, .2, .5); UP(C["rest"] + .2, 165, .3, .5)
for k, m in enumerate((69, 64, 61, 57)): put(C["slump"] + k * .085, brass(m - 12, .11 if k < 3 else .3), .1)
for k in range(5): put(C["slump"] + .2 + k * .03, step(), .4, -.6 + .3 * k)
for k, (dt, m) in enumerate(((.1, 69), (.32, 73), (.54, 76), (.76, 81), (1.0, 76), (1.22, 73), (1.44, 74), (1.66, 76), (1.95, 81))): put(C["msg"] + dt, box(m, 1.4), .17, .2 * (-1) ** k); put(C["msg"] + dt, pizz([45, 52, 57, 50, 45, 52, 50, 52, 45][k], .4), .26)
put(C["msg"] + .7, kickd(), .4); chord(C["msg"] + .72, (57, 61, 64, 69), .12)
put(C["flop"] + .1, thud(), .6, .3); put(C["flop"] + .2, snore(.5), .2, .2)
for dt in (.21, .36): put(C["mini"] + dt, ad(glide(520, 760, .07), .002, 20), .3, -.6)
for k, m in enumerate((81, 84, 88)): put(C["mini"] + .38 + k * .08, box(m, .4), .12, -.5)
put(C["no2"], bark(165, .26), .55); put(C["no2"], boom(.8, .4, 170, 60), .5, -.5); put(C["no2"] + .02, slide(600, 2100, .36), .15, -.6); put(C["no2"] + .4, box(96, .5), .14, -.7)
put(C["shut"] + .12, snore(.45), .18, .2)

x = np.stack([L[:N], Rr[:N]], 1); wet = np.zeros_like(x)      # a small room
for d, g in ((.023, .16), (.041, .11), (.067, .08), (.097, .05)): k = int(d * SR); wet[k:] += g * x[:-k, ::-1]
x += wet; x = np.tanh(x * 1.6)
x *= .72 / np.abs(x).max(); x[:96] *= np.linspace(0, 1, 96)[:, None]; x[-480:] *= np.linspace(1, 0, 480)[:, None]
w = wave.open(str(D / "master.wav"), "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes()); w.close()
m = np.abs(x).max(1); print("peak", m.max(), " ".join("%d" % (20*np.log10(np.sqrt((x[i:i+SR//4]**2).mean())+1e-6)) for i in range(0, N, SR//4)))
