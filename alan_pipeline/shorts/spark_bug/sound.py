#!/usr/bin/env python3
"""All sound for SPARK vs. THE BUG, made from scratch. events.cjs says what happens when. Writes master.wav."""
import json, wave
from pathlib import Path
import numpy as np
D = Path(__file__).parent
C = json.loads((D / "cues.json").read_text()); SR = 48000; rng = np.random.default_rng(11)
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
def munchy(f=300): return ad(noise(.07, 700, 4200), .001, 50) + .7 * ad(glide(f, f * .5, .07), .001, 40)
def growl(d, f0=95, f1=60): t = tt(d); x = glide(f0, f1, d, 1, tuple(1 / k for k in range(1, 14))) * (.55 + .45 * np.sin(2*np.pi*24*t)) + .8 * noise(d, 90, 1500); return np.tanh(1.8 * lp(x, 1500)) * np.minimum(1, t/.04) * np.minimum(1, (d - t)/.2).clip(0, 1)
def bug_play(e):
    t, n, *a = e
    if n == "grow1": put(t, slide((240, 170)[a[0]], (620, 520)[a[0]], .22), .2); put(t + .2, keys((81, 76)[a[0]], .6), .22)
    elif n == "scuttle": [put(t + .045 * k, tick(k % 2), .22, .5 - k * .045 / a[0]) for k in range(int(a[0] / .045))]
    elif n == "sniff": [put(t + .09 * k, noise(.07, 1500, 5000) * np.sin(np.pi * np.linspace(0, 1, int(.07 * SR))), .2) for k in (0, 1)]
    elif n == "crunch": put(t, munchy(420), 1.1); put(t + .05, munchy(300), .8); put(t, ad(noise(.12, 1800, 8000), .0005, 45), .5)
    elif n == "slam": put(t, boom(1.9 * a[0], 1.4, 105, 27), 1); put(t, slap(a[0]), .7); put(t, ad(noise(.9, 60, 700), .002, 6), .6 * a[0])
    elif n == "huge": put(t, voice(74, 62, .9, (260, 520)), .7); put(t, sub(28, .9), .25)
    elif n == "squish": put(t, slide(700, 180, .16), .25); put(t, ad(noise(.2, 200, 1400), .002, 18), .6); put(t + .12, slide(240, 520, .18, .4), .16)
    elif n == "chirp": [put(t + .09 * k, slide(1500 + 260 * k, 2100 + 260 * k, .07), .12) for k in range(3)]
    elif n == "spit": put(t, pop(640), .8); put(t + .08, slide(1500, 500, .55), .07)
    elif n == "roar": put(t, growl(a[0], 130, 72), .85); put(t, growl(a[0], 196, 105), .45); put(t, boom(1.2, 1.2), .7)
    elif n == "gallop": put(t, noise(a[0], 60, 500) * np.linspace(.3, 1, int(a[0] * SR)), .5)
    elif n == "stamp": put(t, boom(.8, .35, 100, 40), .5)
    elif n == "tonk": f = 330 + 45 * a[0]; put(t, ad(glide(f, f * .97, .5, 1, (1, .6, .3)), .001, 9), .5); put(t, step(), .6)
    elif n == "buck": [put(t + .26 * k, creak(200 + 40 * (k % 2), .22), .12) for k in range(int(a[0] / .26))]; put(t, voice(480, 700, .5, (850, 1600)), .3); put(t + .7, voice(620, 460, .5, (850, 1600)), .3)
    elif n == "snatch": put(t, slap(1.2), .9); put(t, munchy(160), 1.2); put(t + .06, voice(620, 900, .5, (900, 2000)), .34)
    elif n == "gasp": put(t, noise(.25, 900, 4000) * np.linspace(0, 1, int(.25 * SR)) ** 2, .3); put(t + .08, voice(420, 560, .18, (800, 1500)), .28)
    elif n == "drop": put(t, ad(noise(1.4, 800, 7000), .001, 4), .25)
    elif n == "whimper": put(t, slide(620, 430, .4, .5), .16); put(t + .55, slide(680, 390, .6, .6), .15)
    elif n == "belly": put(t, growl(.75, 58, 88) * .7, .5); put(t + .1, slide(90, 170, .5, .6), .2)
    elif n == "aww": put(t, voice(330, 240, .55, (650, 1100)), .28, -.2); put(t + .05, voice(430, 310, .55, (800, 1500)), .24, .2)
    elif n == "rain": put(t, whoosh(a[0], 500, 5000), .15)
    elif n == "plink": put(t, box(rng.choice([77, 79, 81, 84, 86, 89]), .4), .08, rng.random() - .5)
    elif n == "munch": put(t, munchy(240 + 90 * rng.random()), .5)
    elif n == "burp": put(t, growl(1.0, 120, 52), 1.0); put(t, voice(130, 70, .95, (380, 760)), .8); put(t, boom(1.3, 1.1), .8)
    elif n == "deflate":
        d = a[0]; q = tt(d); f = 520 + 260 * np.sin(2*np.pi*(1.4*q + 1.1*q*q)) + 500 * (q / d) ** 2; x = np.sign(np.sin(2*np.pi*np.cumsum(f)/SR)) * (.6 + .4*np.sin(2*np.pi*46*q)); put(t, band(x, 400, 3600) * np.minimum(1, q/.03) * np.minimum(1, (d - q)/.1).clip(0, 1), .22); put(t, noise(d, 1500, 7000), .1)
    elif n == "plop": put(t, pop(380), .8); put(t, step(), .5)
    elif n == "gold": [put(t + .06 * k, keys(m, 1.8), .2, .3 * (-1) ** k) for k, m in enumerate((72, 77, 81, 84, 89))]; put(t, ad(noise(1.4, 4000, 12000), .01, 4), .12)
for e in EV: ev_play(e); bug_play(e)
put(14.12, slide(1700, 210, 1.42, .1), .12); put(14.12, noise(1.42, 300, 3000) * np.linspace(0, 1, int(1.42 * SR)) ** 2, .22)  # a long way down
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
def hunt(t0, t1, g=1, lead=1, k0=0):  # everything on
    a, b, i = R(t0), R(t1), 0
    while a + i * B / 2 < b - .05:
        q = a + i * B / 2; ch = DARK[((i + k0) // 8) % 4]; left = b - q
        if i % 2 == 0: putr(q, kk(), .55 * g); i % 4 == 2 and putr(q, clap(), .32 * g)
        for h in (0, B / 4):
            if h < left: putr(q + h, hat(), (.1 if h == 0 and i % 2 else .06) * g, .3 * (-1) ** i); (i % 2 or h) and putr(q + h, sub(ch[0] + (12 if i % 8 == 7 else 0), B / 4 * .9), .3 * g)
        if i % 8 == 0: d = min(4 * B, left); t = tt(d); dk = 1 - .75 * np.exp(-((t % B) / B) * 5); [putr(q, saw(m, d, 1700, a=.02)[:len(dk)] * dk, .085 * g, (j - 1) * .4) for j, m in enumerate(ch[1:])]; putr(q, brass(ch[1] - 12, min(.5, left)), .16 * g)
        if lead: m = HUNT[(i + k0) % 32]; putr(q, saw(m, min(B / 2 * .9, left), 3000, .009), .11 * g * lead)
        i += 1
bounce(.4, 8.2, .85)
SNEAK = (50, None, 53, None, 52, None, 49, None, 50, None, 56, None, 57, None, None, None)
seq(8.35, 10.5, SNEAK, B / 2, .4, .3, pizz)
bed(10.6, 12.95, (26, 38, 45), .17, 340, .05); putr(R(10.62), brass(38, 1.2), .22); putr(R(10.62), brass(45, 1.2), .18)
seq(13.0, 13.8, SNEAK[8:], B / 2, .4, .3, pizz)
bounce(17.0, 19.9, .75, .6); bounce(21.1, 23.15, .8)
seq(24.0, 25.4, (50, None, None, None), B / 2, .3, .5, pizz)
bed(25.5, 28.6, (26, 38, 44), .16, 420, .8); [putr(R(27.45) + k * B, kk(), .5) for k in (0, 1)]; [putr(R(28.0) + .07 * k, snare(), .06 + .02 * k) for k in range(9)]
hunt(28.65, 33.7, .9, .7); hunt(33.85, 38.1, 1.0, 1, 20)
bed(38.15, 40.4, (26, 38, 41, 44), .1, 700, 1.0); [putr(R(38.2) + k * B, kk(), .55) for k in range(4)]; seq(38.2, 40.3, (86, 85, 86, 81), B / 4, .06)
a = R(40.52); [putr(a + k, kickd(), .55) for k in (.08, .25, .6)]
hunt(40.78, 43.4, 1.05, 1, 8); a = R(43.45); [putr(a + k, kickd(), .55) for k in (.05, .22, .5)]
seq(46.7, 49.6, (69, None, None, 65, None, None, 62, None, None, None, 61, None), B / 2, .13, 1.6); bed(46.6, 50.6, (38, 50, 57), .05, 320)
seq(50.7, 53.2, (65, None, 69, None, 72, None, 69, 67), B / 2, .13, 1.3); bed(50.7, 53.3, (41, 53, 60), .06, 420, .5)
bounce(53.7, 55.8, 1.0)
seq(56.0, 56.6, (50, None), B / 2, .3, .5, pizz)
bounce(59.6, 61.4, .7, .8); bounce(61.5, 64.8, .9); bed(61.5, 64.6, (53, 60, 65, 69), .04, 900, .3)
seq(64.0, 65.2, (77, 81, 84, 89), B / 4, .06)
bounce(66.2, 67.2, .9); bed(66.8, 67.5, (41, 53), .04, 300, .2)

x = np.stack([L[:N], Rr[:N]], 1); wet = np.zeros_like(x)      # a small room
for d, g in ((.023, .16), (.041, .11), (.067, .08), (.097, .05)): k = int(d * SR); wet[k:] += g * x[:-k, ::-1]
x += wet; x = np.tanh(x * 1.6)
x *= .72 / np.abs(x).max(); x[:96] *= np.linspace(0, 1, 96)[:, None]; x[-480:] *= np.linspace(1, 0, 480)[:, None]
w = wave.open(str(D / "master.wav"), "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes()); w.close()
m = np.abs(x).max(1); print("peak", m.max(), " ".join("%d" % (20*np.log10(np.sqrt((x[i:i+SR//4]**2).mean())+1e-6)) for i in range(0, N, SR//4)))
