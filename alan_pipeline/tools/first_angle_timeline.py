#!/usr/bin/env python3
"""Build audio/first_angle/story.json: SPARK vs GEOMETRY.

    python tools/first_angle_timeline.py && python tools/build_space_audio.py --episode first_angle

Story: docs/episodes/first_angle.md. Falls and throws are real gravity at Spark's scale;
every geometric claim on screen is asserted here (check_geometry).
"""
from __future__ import annotations

import json
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from first_turn_timeline import FLOOR, FPS, G, HEAD_DX, HEAD_TOP, U, path_fall, throw_to  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]
S1 = U            # side of the toy square and triangle = 1 unit
R = U / 2         # the circle: diameter 1
DOT = 15.0        # radius of the point
XV, L = 2120.0, 560.0   # the monster's hinge and arm
SQX, TRX = 1080.0, 520.0  # bottom-left corners
RING0 = 400.0     # the ring's centre when the ride starts
D_SQ = 150.0      # the square stops this far from the hinge
rad, deg = math.radians, math.degrees


def fold(phi0: float, sign: int) -> list[float]:
    """A pin-jointed square of uniform rods falling from phi0 (deg): phi'' = -(6/5)(g/s) cos phi."""
    p, w, h, out, f = rad(phi0), 0.0, 1 / 2400, [], 0
    lo = rad(7)
    while (p > lo) if sign < 0 else (p < math.pi - lo):
        if f % 40 == 0:
            out.append(round(deg(p), 2))
        w += -(6 / 5) * (G / S1) * math.cos(p) * h
        p += w * h
        f += 1
    out.append(7.0 if sign < 0 else 173.0)
    return out


def squash_phi(theta: float) -> float:
    """The square's angle when the upper arm (deg theta) presses its near top corner."""
    lo, hi = 0.0, 90.0
    for _ in range(60):
        m = (lo + hi) / 2
        if S1 * math.sin(rad(m)) > (D_SQ + S1 * math.cos(rad(m))) * math.tan(rad(theta)):
            hi = m
        else:
            lo = m
    return lo


def check_geometry() -> None:
    assert abs(math.pi * 2 * R / U - 3.14159265) < 1e-6          # one turn = pi
    d = lambda th: R / math.sin(rad(th / 2))
    assert d(20) > d(40) > d(60)                                 # closing drives the circle out
    assert abs(squash_phi(deg(math.atan(S1 / D_SQ))) - 90) < 0.1  # it starts square...
    assert squash_phi(3) < 8                                     # ...and ends flat
    assert abs(2 * L * math.sin(rad(30)) - L) < 1e-9             # tips L apart at 60 deg: equilateral
    # side-side-side: the angle is a function of the three sides alone
    assert abs(deg(math.acos((L * L + L * L - L * L) / (2 * L * L))) - 60) < 1e-9


def main() -> None:
    check_geometry()
    E: dict[str, float] = {}
    S: list[dict] = []
    P: dict[str, dict] = {}
    now = [0.0]

    def ev(name: str, dt: float, *snd) -> float:
        """The next cue, dt after the last; snd = (kind, gain[, extra dict])."""
        assert name not in E, name
        now[0] += dt
        E[name] = round(now[0], 4)
        for s in snd:
            S.append({"type": s[0], "at": name, "gain": s[1], **(s[2] if len(s) > 2 else {})})
        return E[name]

    # ---- cold open
    ev("open", 0); ev("cSlam", 0.7, ("clang", .8), ("boom", .7), ("oof", .8, {"offset": .04}))
    ev("cPress", 0.7, ("grind", .3, {"length": 1.9})); ev("cBlack", 1.9, ("crash", .5))
    ev("cUp", 1.3); ev("title", 0.5, ("ding", .45)); ev("fadeTitle", 2.3)
    # ---- 1 the point
    ev("lookUp", 0.4)
    ev("drop", 0.6)
    p = path_fall("drop", E["drop"], (HEAD_DX, -560.0), (0, 0), HEAD_TOP - DOT); P["drop"] = p
    S.append({"type": "whistle", "at": "drop", "length": p["T"], "gain": .35})
    ev("bonk", p["T"], ("thud", .6), ("tink", .8), ("oof", .9, {"offset": .05}))
    vx, pos, vy = 130.0, p["end"][:2], -0.5 * p["vEnd"][1]
    for k in range(4):
        q = path_fall(f"b{k}", E["bonk"] if k == 0 else E[f"b{k-1}"], tuple(pos), (vx, vy), FLOOR - DOT); P[f"b{k}"] = q
        ev(f"b{k}", q["T"], ("tink", round(.55 - .1 * k, 2)))
        pos, vy, vx = q["end"][:2], -0.55 * q["vEnd"][1], vx * .8
    XD = pos[0]
    ev("dotLook", 0.5); ev("dotHi", 0.65, ("tink", .4)); ev("walk1", 0.5); ev("arr1", 0.7); ev("handDown", 0.5)
    ev("dotIn", 0.45, ("tink", .5)); ev("rise1", 0.3); ev("joy1", 0.4, ("laugh", .4, {"seed": 2}))
    # ---- 2 the line
    ev("pull", 1.35, ("swish", .3)); ev("pulled", 1.5, ("ding", .45)); ev("letGo", 0.6)
    ev("lineLand", 0.42, ("clang", .35), ("tink", .5)); ev("dotOff", 0.4, ("tink", .4)); ev("look2", 0.3)
    # ---- 3 the angle
    ev("walk3", 0.6); ev("arr3", 0.45); ev("pick3", 0.45, ("tink", .45)); ev("rise3", 0.15); ev("knee", 0.7)
    ev("snap", 0.45, ("crack", .7), ("thud", .5)); ev("huh3", 0.35); ev("open90", 0.8, ("ratchet", .45)); ev("grin3", 0.6)
    ev("clap1", 0.6, ("tock", .7), ("clang", .25)); ev("clap2", 0.55, ("tock", .7), ("clang", .25)); ev("clap3", 0.45, ("tock", .8), ("clang", .3))
    ev("flee", 0.15, ("swish", .35)); ev("laugh3", 0.3, ("laugh", .55, {"seed": 4}))
    ev("windT", 1.2); ev("toss", 0.4, ("swish", .5))
    ev("tossLand", 1.1, ("clang", .4), ("thud", .4)); ev("tossB", 0.3, ("tock", .4)); ev("twitch", 1.1, ("tock", .5)); ev("twitch2", 0.6, ("tock", .5))
    ev("eyeOpen", 0.5, ("shing", .4)); ev("crawl", 0.8, ("swish", .3)); ev("back3", 0.9)
    # ---- 4 the circle
    ev("dotBack", 0.4, ("tink", .4)); ev("dotIn4", 0.65, ("tink", .5)); ev("armOut", 0.2); ev("radius", 0.55, ("ratchet", .4))
    ev("whirl", 0.6); S.append({"type": "spin", "at": "whirl", "length": 1.5, "gain": .4})
    ev("closed", 1.5, ("ding", .5)); ev("ringDrop", 0.4)
    ev("ringLand", 0.32, ("thud", .4), ("tink", .4)); ev("eye4", 0.4); ev("crouch4", 0.4); ev("jump4", 0.25, ("swish", .4))
    ev("on4", 0.95, ("thud", .4)); ev("ride", 0.5, ("roll", .3, {"length": 3.0}))
    ev("u1", 3.0 * 1 / math.pi, ("tick", .5)); ev("half", 1.5 - 3 / math.pi, ("boing", .4)); ev("u2", 6 / math.pi - 1.5, ("tick", .5))
    ev("u3", 3 / math.pi, ("tick", .5)); ev("pi", 3 - 9 / math.pi, ("ding", .6)); ev("slip", 0.12, ("whistle", .3, {"length": .5}))
    ev("butt", 0.6, ("thud", .7), ("oof", .8, {"offset": .03})); ev("rollOff", 0.5); ev("look4", 0.7)
    ev("chomp", 1.5, ("clang", .5), ("crack", .4), ("boom", .4)); ev("freeze4", 0.1); ev("shrug", 1.2)
    # ---- 5 the square
    ev("up5", 0.5); ev("dot5", 0.85, ("tink", .4))
    for k in range(4):
        ev(f"sq{k}", 0.42, ("ratchet", .4), ("tink", round(.35 + .05 * k, 2)))
    ev("arr5", 0.5); ev("lean5", 0.7); F1 = fold(82, -1); ev("fold1", 0.35, ("swish", .3)); ev("fold1Hit", len(F1) / 60, ("clang", .5), ("thud", .4))
    ev("face1", 0.12, ("thud", .6), ("oof", .9, {"offset": .02}))
    ev("up5b", 0.7); ev("grab5", 0.9, ("tink", .4)); ev("stood", 1.0, ("ratchet", .45)); ev("hands5", 0.4); ev("nod5", 0.4)
    F2 = fold(98, 1); ev("fold2", 0.5, ("rattle", .4)); ev("shove2", 0.62, ("thud", .5)); ev("fold2Hit", len(F2) / 60 - 0.62, ("clang", .5), ("oof", .8, {"offset": .02}))
    ev("flat5", 0.1)
    # ---- 6 the triangle
    ev("up6", 0.8); ev("walk6", 0.6)
    for k in range(3):
        ev(f"tr{k}", 0.45, ("ratchet", .4), ("tink", round(.35 + .06 * k, 2)))
    ev("arr6", 0.7); ev("lean6", 0.5, ("tink", .35)); ev("wait6", 0.6); ev("push6", 0.5, ("grind", .3, {"length": 1.2})); ev("pushEnd", 1.2); ev("windKick", 0.4)
    ev("kick", 0.22, ("clang", .5), ("thud", .5)); ev("ouch", 0.12, ("oof", .9))
    for k in range(3):
        ev(f"ow{k}", 0.32, ("thud", .25))
    ev("shrug6", 0.5); ev("sit6", 0.65, ("tink", .4))
    # ---- 7 it's back
    for k in range(3):
        ev(f"rum{k}", 0.75 if k else 0.9, ("boom", round(.3 + .12 * k, 2)))
    ev("turn7", 0.15); ev("cam7", 0.5)
    for k in range(4):
        ev(f"step{k}", 0.62, ("boom", .5), ("thud", .5))
    ev("glare7", 0.5, ("shing", .4)); ev("gulp7", 1.0, ("ratchet", .5)); ev("fire", 0.55, ("swish", .5))
    T_F = 0.6
    d0 = R / math.sin(rad(30)); d1 = math.sqrt(L * L + R * R); aR = 2 * (d1 - d0) / T_F ** 2; vR = aR * T_F
    ev("fired", T_F, ("clang", .7), ("boing", .4))
    XJ = 1010.0
    t_pass = (XV - d1 - XJ) / vR
    HJ = 262.0; vj = math.sqrt(2 * G * HJ); air = 2 * vj / G
    E["leap"] = round(E["fired"] + t_pass - air / 2, 4); S.append({"type": "swish", "at": "leap", "gain": .45})
    assert E["leap"] > E["gulp7"] + 0.3
    E["pass"] = round(E["fired"] + t_pass, 4); S.append({"type": "whoosh", "at": "pass", "gain": .4})
    E["landJ"] = round(E["leap"] + air, 4); S.append({"type": "thud", "at": "landJ", "gain": .5})
    for i in range(int(air * 240)):                               # he clears the circle
        t = i / 240; foot = vj * t - G * t * t / 2 + 40 * math.sin(math.pi * t / air)
        x = XV - d1 - vR * (E["leap"] + t - E["fired"])
        lift = 26 * max(0, min(1, (1262 - x) / 45, (x - 905) / 45))  # it bumps over the flat square
        if abs(x - XJ) < R + 30:
            for dx in (-26, 26):
                assert math.hypot(x - XJ - dx, foot - R - lift) > R + 6, ("clips the ring", t, x, foot)
    now[0] = E["landJ"]
    # ---- 8 the square goes in
    ev("grab8", 0.7, ("tink", .4)); ev("stood8", 0.7, ("ratchet", .4)); ev("push8", 0.35, ("grind", .3, {"length": .6})); ev("rel8", 0.55, ("swish", .5))
    ev("in8", 1.0, ("tock", .5)); ev("shut8", 0.35)
    ev("touch8", 0.2, ("tock", .6)); ev("flat8", 0.38, ("clang", .8), ("crack", .6)); ev("spit8", 0.6, ("shatter", .35)); ev("gasp8", 0.4)
    # ---- 9 the triangle goes in
    ev("run9", 0.4); ev("arr9", 1.2); ev("push9", 0.25, ("grind", .3, {"length": 1.1})); ev("rel9", 1.15, ("swish", .5)); ev("in9", 1.2, ("tock", .5))
    ev("lock9", 0.22, ("clang", .9), ("thud", .6)); ev("str1", 0.7, ("grind", .35, {"length": .4})); ev("str2", 0.6, ("grind", .35, {"length": .4}))
    ev("yes9", 0.4, ("laugh", .5, {"seed": 6})); ev("into9", 0.9); ev("dance", 1.3, ("laugh", .55, {"seed": 9}))
    for k in range(4):
        ev(f"dn{k}", 0.36, ("thud", .22))
    ev("narrow", 0.35, ("shing", .4)); ev("wide9", 0.7, ("ratchet", .6)); ev("throw9", 0.5, ("boing", .5), ("swish", .4))
    ev("thrown", 1.35, ("thud", .6), ("clang", .35)); ev("gulp9", 0.35)
    # ---- 10 the hold
    ev("slam", 0.55, ("clang", .9), ("boom", .7), ("oof", .8, {"offset": .04})); ev("press", 0.6, ("grind", .3, {"length": 2.2})); ev("low", 2.2)
    ev("seeTri", 0.4); ev("tri3", 0.5, ("ding", .4)); ev("seeBack", 1.4); ev("march", 0.6)
    for k in range(6):
        ev(f"m{k}", 0.55, ("thud", round(.35 + .05 * k, 2)))
    ev("tip", 0.3, ("tink", .5)); ev("dash", 0.4, ("swish", .6)); ev("third", 0.42, ("clang", 1.0), ("shing", .6), ("thud", .6))
    ev("still", 1.1); ev("letGo10", 0.5); ev("peek", 0.6); ev("try1", 0.7, ("grind", .3, {"length": .45})); ev("try2", 0.8, ("grind", .3, {"length": .45}))
    ev("all60", 0.7, ("ding", .5)); ev("proud", 0.9)
    # ---- 11 the inside
    ev("walk11", 0.5); ev("head11", 1.0, ("clang", .35), ("oof", .8, {"offset": .02})); ev("rub11", 0.3); ev("tap1", 0.9, ("tink", .45)); ev("tap2", 0.25, ("tink", .45))
    ev("kw11", 0.5); ev("kick11", 0.45, ("clang", .5), ("thud", .5)); ev("ouch11", 0.12, ("oof", .9))
    for k in range(3):
        ev(f"oh{k}", 0.32, ("thud", .25))
    # ---- 12 peace
    ev("sad", 0.7, ("sigh", .5, {"length": 1.2})); ev("turn12", 0.8); ev("pat1", 1.2, ("thud", .2)); ev("pat2", 0.4, ("thud", .2)); ev("nod12", 0.5)
    ev("undo", 0.6, ("swish", .4)); ev("undone", 0.6, ("tink", .5)); ev("hush12", 0.3); ev("yawn", 1.3, ("ratchet", .3))
    ev("flat12", 2.2, ("thud", .5), ("ding", .4)); ev("sleep", 0.9, ("sigh", .4, {"length": 1.4})); ev("walkE", 1.3); ev("leanE", 1.9, ("tink", .4)); ev("dotE", 0.5, ("tink", .4))
    ev("lookE", 1.2); ev("dropE", 0.4)
    XE = 1475.0
    q = path_fall("dropE", E["dropE"], (XE + HEAD_DX, -760.0), (0, 0), HEAD_TOP - 45); P["dropE"] = q
    S.append({"type": "whistle", "at": "dropE", "length": q["T"], "gain": .35})
    ev("bonkE", q["T"], ("thud", .7), ("clang", .4), ("oof", .9, {"offset": .05}))
    b = path_fall("bE", E["bonkE"], tuple(q["end"][:2]), (210, -0.3 * q["vEnd"][1]), FLOOR - 45 - 17); P["bE"] = b
    ev("cubeLand", b["T"], ("thud", .5), ("tink", .5)); ev("huhE", 0.4, ("blip", .3)); ev("black", 1.5)
    dur = round(E["black"] + 1.3, 1)

    swells = [("open", "cSlam"), ("cPress", "cBlack"), ("drop", "bonk"), ("knee", "snap"), ("twitch", "eyeOpen"), ("whirl", "closed"), ("rollOff", "chomp"),
              ("lean5", "fold1Hit"), ("fold2", "fold2Hit"), ("rum0", "glare7"), ("gulp7", "fired"), ("push8", "flat8"), ("push9", "lock9"), ("narrow", "throw9"), ("gulp9", "slam"),
              ("press", "low"), ("march", "third"), ("dropE", "bonkE")]
    sw = [(E[a], E[b]) for a, b in swells]
    for (a, b), (c, d) in zip(sw, sw[1:]):
        assert a < b <= c, (a, b, c)
    heard = {s["at"] for s in S}
    acc = [(t, .9 if k in heard else .4) for k, t in E.items() if any(a <= t <= b for a, b in sw)]
    cont = {"cPress", "press", "ride", "whirl", "push6", "push8", "push9", "drop", "dropE"}
    E = dict(sorted(E.items(), key=lambda kv: kv[1]))
    story = {
        "title": "Spark vs Geometry", "bpm": 100, "sampleRate": 48000, "duration": dur, "voices": {}, "lines": [], "events": E, "sfx": S,
        "music": [{"section": "hush", "from": 0, "to": dur}],
        "bed": {"swells": sw, "roots": [(0, 41.2), (E["title"], 55.0), (E["eyeOpen"], 49.0), (E["rum0"], 41.2), (E["slam"], 36.7), (E["march"], 49.0), (E["yawn"], 55.0)], "accents": acc},
        "musicGain": 2.2, "musicLowpass": 4000,
        "musicDuck": [[E[k] - .05, E[k] + .8, -8] for k in ("bonk", "snap", "chomp", "lock9", "slam", "third", "bonkE")],
        "silences": [{"from": E["cBlack"] + .45, "to": E["title"]}, {"from": E["third"] + .9, "to": E["try1"]}, {"from": E["undone"] + .5, "to": E["yawn"]}, {"from": E["black"], "to": dur}],
        "world": {"floor": FLOOR, "g": round(G, 3), "U": U, "R": R, "dot": DOT, "XV": XV, "L": L, "SQX": SQX, "TRX": TRX, "RING0": RING0, "dSq": D_SQ, "xd": XD,
                  "headTop": HEAD_TOP, "headDx": HEAD_DX, "ringA": aR, "ringV": vR, "ringD0": d0, "ringD1": d1, "xj": XJ, "vj": vj, "air": air, "xe": XE},
        "physics": {"f1": F1, "f2": F2},
        "flights": P,
        "audit": {"impacts": sorted(k for k in heard if k not in cont), "holds": [k for k in E if k not in heard or k in cont],
                  "declared": [[0, E["cSlam"], "cold open: the jaws come down out of black"], [E["cBlack"], E["cUp"] + .3, "cut to black, then the empty world"]]},
    }
    out = ROOT / "audio/first_angle"
    out.mkdir(parents=True, exist_ok=True)
    (out / "story.json").write_text(json.dumps(story, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"{len(E)} cues, {len(S)} sounds, {dur} s; dot rests at {XD:.0f}; ring v {vR:.0f}, air {air:.2f}; folds {len(F1)/60:.2f} {len(F2)/60:.2f} s")


if __name__ == "__main__":
    main()
