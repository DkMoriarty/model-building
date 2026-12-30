#!/usr/bin/env python3
"""All sound for SPARK vs. CODING, the ball and the hill, made from scratch. events.cjs says what happens when. Writes master.wav."""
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
EV = json.loads((D / "events.json").read_text())
def ball(g): return g * (ad(glide(260, 130, .16, .6, (1, .3)), .001, 18) + .35 * ad(glide(620, 420, .16), .001, 40))
def wind(t0, d, g, lo=200, hi=1500): x = noise(d, lo, hi); put(t0, x * np.sin(np.pi*np.linspace(0, 1, len(x))), g)
def ev_play(e):
    t, n, *a = e
    if n == "key": put(t, key(), .75, .25 * rng.random() - .1); put(t, tick(0), .12)
    elif n == "run": put(t, key(), 1.1); put(t, step(), .8); put(t + .05, box(81, .5), .12); put(t + .11, box(88, .6), .12)
    elif n == "err": q = tt(.5); put(t, np.sign(np.sin(2*np.pi*92*q + 5*np.sin(2*np.pi*27*q))) * np.exp(-6*q), .32); put(t, ad(noise(.4, 1500, 9000), .001, 10), .5); put(t, boom(1.1, .8), .8)
    elif n == "ball": put(t, ball(a[0]), .9, .1)
    elif n == "steps":
        for k in range(int(a[0] / a[1])): put(t + k * a[1], step(), .5, -.1)
    elif n == "kick": put(t, slap(.9), .8); put(t, ball(1), .8)
    elif n == "slide": put(t, slide(a[0], a[1], a[2]), .13)
    elif n == "sigh": put(t, voice(330, 200, .4, (550, 950)), .4)
    elif n == "hop": put(t, slide(380, 760, .16), .16); put(t + .34, step(), .6)
    elif n == "idea": chord(t, (81, 85, 88, 93), .13, .8); put(t + .05, voice(420, 700, .2, (850, 1600)), .4)
    elif n == "rise": put(t, creak(a[0], a[2]), .16); put(t, slide(a[0], a[1], a[2]), .16); put(t + a[2], thud(), .5)
    elif n == "rocket": put(t, slide(200, 2100, .8), .24); put(t, noise(.9, 200, 4000) * np.linspace(.2, 1, int(.9*SR)), .45); put(t, boom(1.2, .8), .7); put(t + .1, voice(420, 980, .8, (850, 1600)), .6)
    elif n == "voiceup": put(t, voice(600, 700, .3, (850, 1600)), .4); wind(t, .9, .16)
    elif n == "crumble":
        for k in range(12): put(t + k * .07, thud(), .3 + .02 * k, .8 * np.sin(k * 2)); put(t + k * .07, box(80 - 2 * k, .3), .06)
    elif n == "fall": put(t, slide(1500, 200, a[0]), .2); put(t, voice(880, 300, a[0], (850, 1600)), .5)
    elif n == "splat": put(t, boom(1.6, 1.1), 1); put(t, slap(1.2), .9); put(t + .1, boom(.4, .4), .4)
    elif n == "thud": put(t, thud(), 1); put(t, boom(.7, .5), .6)
    elif n == "sulk": put(t, voice(260, 150, .5, (480, 850)), .45); put(t + .1, brass(57, .3), .1); put(t + .42, brass(56, .3), .1); put(t + .74, brass(55, .7), .1)
    elif n == "snore": put(t, snore(1.3), .4, .5)
    elif n == "note": put(t, box(a[0] + 12, 1.1), .3, (a[0] - 69) / 20); put(t, pizz(a[0] - 12, .4), .35); put(t, step(), .5)
    elif n == "climb":
        for k in range(16): put(t + k * a[0] / 16, step(), .5); put(t + k * a[0] / 16, box((69, 73, 76, 78, 81, 78, 83, 85, 88, 85, 90, 88, 93, 90, 95, 97)[k], .6), .16)
    elif n == "hush": put(t, voice(500, 480, .1, (700, 1300)), .1)
    elif n == "tiptoe":
        for k in range(4): put(t + k * .11, pizz((69, 70, 71, 72)[k], .2), .3); put(t + k * .11, tick(0), .25)
    elif n == "squeak": put(t, slide(900, 1300, .14), .12)
    elif n == "inhale": put(t, noise(.9, 80, 500) * np.linspace(0, 1, int(.9*SR)) ** 2, .7, .3)
    elif n == "creak": put(t, creak(64, .55), .5, .3); put(t, boom(.5, 1.2, 60, 30), .7); put(t, box(45, 1.6), .16); put(t + .02, box(46, 1.6), .13)
    elif n == "gulp": put(t, glide(320, 120, .12, 1, (1, .3)), .3); put(t + .12, pop(240), .25)
    elif n == "sorry": put(t, voice(420, 470, .12, (600, 1100)), .3); put(t + .16, voice(440, 360, .2, (600, 1100)), .3)
    elif n == "slip": put(t, voice(500, 760, .18, (850, 1600)), .4); put(t, slide(700, 400, .25), .12)
    elif n == "clat": k = a[0]; put(t, slap(.5 + .05 * (10 - k)), .8, -.05 * (10 - k)); put(t, key(), 1.2); put(t, box(62 + k * 2, .4), .16)
    elif n == "tick": put(t, tick(1), .8); put(t, box(93, .5), .1)
    elif n == "ROAR": roar(t, 1.1, 118, 62, 1.2, .2); put(t, boom(1.8, 1.6), 1); put(t, voice(700, 1050, .6, (900, 1700)), .45, -.4); [put(t, brass(m, .9), .17) for m in (33, 39, 45, 51)]
    elif n == "crack": put(t, slap(.7), .55, -.2); put(t, thud(), .5)
    elif n == "whoosh": put(t, whoosh(.5, 150, 1800), .6)
    elif n == "snatch": put(t, slide(500, 1400, .1), .2); put(t, slap(.5), .5); put(t + .02, voice(560, 760, .12, (850, 1600)), .3, -.3)
    elif n == "GROW": put(t, slide(110, 880, .55), .3); put(t, boom(1.7, 1.3), 1); [put(t + .1, brass(m, 1.0), .13) for m in (45, 57, 61, 64, 69)]
    elif n == "grow": s = 3.4 * (a[0] - 1.5); put(t, slide(120 + 20 * s, 700 + 120 * s, .35), .28); put(t, boom(1.3, .9), .85); [put(t + .06, brass(int(m + s), .4), .13) for m in (45, 52, 57, 60)]
    elif n == "boop": put(t, boing_(), .3); put(t, thud(), .7)
    elif n == "tada": [put(t + d, brass(m, .16 if d < .2 else .5), .11) for d in (0, .14) for m in (57, 61, 64, 69)]
    elif n == "tug":
        put(t, creak(120, 2.4), .3); x = glide(110, 1250, a[0], 1.5, (1, .5, .3)); put(t, x * np.linspace(.1, 1, len(x)), .16)
    elif n == "POP": put(t, pop(900), 1.0); put(t, ad(noise(.3, 2000, 9000), .0005, 18), .7); put(t, boom(1.5, 1.6, 110, 24), .9)
    elif n == "plip": put(t, box(93, 1.0), .2); put(t + .22, box(97, 1.0), .16)
    elif n == "plip2": put(t, box(90, .8), .16)
    elif n == "eep": put(t, voice(1250, 1500, .16, (1700, 2700)), .55, .2)
    elif n == "laugh":
        for k in range(6): put(t + k * .13, voice((620, 980)[a[0]] - 20 * k, (520, 820)[a[0]] - 20 * k, .09, ((850, 1600), (1500, 2500))[a[0]]), .42, (-.3, .3)[a[0]])
    elif n == "strain": put(t, voice(420, 560, .7, (650, 1200)), .4); put(t, creak(240, .7), .12)
    elif n == "roll": x = noise(a[0], 70, 420); put(t, x * (.6 + .4 * np.sin(2*np.pi*6*tt(a[0])[:len(x)])) * np.sin(np.pi*np.linspace(0, 1, len(x))) ** .5, .6)
    elif n == "hopkey": put(t, key(), 1.5); put(t, thud(), .7); put(t, box((81, 88)[a[0]], 1.0), .26)
    elif n == "GROW2": put(t, boom(1.7, 2.0, 130, 28), 1); put(t, ad(noise(2, 1800, 10000), .003, 2), .35); put(t, slide(200, 1500, .4), .2); [put(t + .02 * (m % 7), box(m, 2), .13, .3 * (-1) ** m) for m in (69, 73, 76, 81, 85, 88)]
    elif n == "KICK2": put(t, boom(1.6, 1), 1); put(t, slap(1.3), 1); roar(t, .3, 200, 260, .4)
    elif n == "ding": put(t, box(100, 1.4), .3, -.6); put(t + .06, box(105, 1.4), .2, -.6)
    elif n == "sorry2": put(t, voice(150, 190, .18, (460, 860)), .6, .4); put(t + .22, voice(190, 130, .35, (460, 860)), .6, .4)
    elif n == "yawn": x = voice(150, 230, .5, (420, 800)); y = voice(230, 90, .8, (420, 800)); put(t, x, .55, .4); put(t + .45, y, .55, .4)
def boing_(): q = tt(.5); return ad(np.sin(2*np.pi*(180*q + 26*np.sin(2*np.pi*11*q)/11 + 180*q*q)), .002, 6)
for e in EV: ev_play(e)
slowmo(W[0], 33); slowmo(W[2], 45)
# ------------------------------------------------ the music thinks along with him
def pluck(t0, t1, notes, gap, g=.2, bass=None):
    q, k = R(t0), 0
    while q < R(t1) - .02:
        m = notes[k % len(notes)]
        if m: putr(q, pizz(m, .4), g, .3 * (-1) ** k); putr(q, box(m + 12, .5), g * .3)
        if bass and k % 4 == 0: putr(q, pizz(bass[k // 4 % len(bass)], .5), g * 1.2)
        q += gap; k += 1
pad(0, 3.0, (57, 64), .03, .4)
pluck(3.3, 4.7, (69, 73, 76, 78, 76, 73), .16, .22, (45, 50))
pad(5.6, 7.7, (45, 52, 57), .03)
pluck(8.4, 11.4, (57, None, 64, None, 61, None, 66, 64), .17, .16, (33, 38))
pad(16.4, 18.0, (45, 48), .035)
pluck(18.7, 20.8, (57, 61, 64, 61, 69, 64, 73, 64), .15, .18, (45, 42, 38, 40))
groove(R(21.95), R(24.35), 45, .13, .8, (4, None, 7, 12, None, 11, 9, 7), 2)
pad(24.7, 31.15, (33, 34, 45), .055, 2.5, 1.4)
q = R(26.4); gap = .75
while q < R(28.4): putr(q, kickd(), .6); putr(q + .17, kickd(), .36); q += gap; gap *= .95
groove(R(31.55), R(33.3), 45, .105, 1.1, (0, 1, 0, 6, 0, 1, 7, 6), 1)
groove(R(34.75), R(36.3), 45, .13, .9, (12, None, 9, 7, None, 4, 7, None))
for n, (a, b) in enumerate(((36.7, 38.3), (38.6, 40.7), (40.75, 42.95))): groove(R(a), R(b), 45 + 2 * n, .115 - .008 * n, 1.05, (0, 0, 7, 0, 6, 0, 3, 1), 1)
groove(R(42.95), R(45.9), 52, .088, 1.1, (0, 1, 3, 4, 6, 7, 9, 10), 2)
for k in range(3): put(46.75 + .2 * k, box(57 - k, .9), .1)
pluck(48.2, 50.9, (81, None, 85, None, 88, None, 85, None), .2, .1)
pad(50.95, 55.4, (57, 61, 64), .035)
pluck(52.7, 55.4, (69, 73, 76, 81, 78, 76, 73, 71), .14, .2, (45, 42, 50, 52))
groove(R(56.1), R(57.3), 45, .125, 1.0, (12, None, 9, 7, None, 4, 7, 9))
for k, m in enumerate((81, 80, 76, 78, 73, 76, 69, 71, 69)): put(58.7 + k * .3, box(m, 1.6), .16, .2 * (-1) ** k)
pad(58.6, 61.95, (45, 57, 61, 64), .035, .8)

x = np.stack([L[:N], Rr[:N]], 1); wet = np.zeros_like(x)      # a small room
for d, g in ((.023, .16), (.041, .11), (.067, .08), (.097, .05)): k = int(d * SR); wet[k:] += g * x[:-k, ::-1]
x += wet; x = np.tanh(x * 1.6)
x *= .72 / np.abs(x).max(); x[:96] *= np.linspace(0, 1, 96)[:, None]; x[-480:] *= np.linspace(1, 0, 480)[:, None]
w = wave.open(str(D / "master.wav"), "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes()); w.close()
m = np.abs(x).max(1); print("peak", m.max(), " ".join("%d" % (20*np.log10(np.sqrt((x[i:i+SR//4]**2).mean())+1e-6)) for i in range(0, N, SR//4)))
