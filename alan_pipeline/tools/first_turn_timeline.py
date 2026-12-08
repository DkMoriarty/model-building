#!/usr/bin/env python3
"""Build audio/first_turn/story.json: FIRST TURN (cold open + act I so far).

    python tools/first_turn_timeline.py && python tools/build_space_audio.py --episode first_turn

The story is docs/episodes/first_turn.md. Every number on screen comes from
tools/first_turn_maths.py (asserted there); every fall and throw here is real
gravity at Spark's scale (he is 1.75 m tall), sampled at 60 fps for the scene.
"""

from __future__ import annotations

import json
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import first_turn_maths as MATHS  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]
FPS = 60

# ---- the world (px). Flat stage, floor at y = 300 (first_light stage).
FLOOR = 300.0
PX = 124.0  # px per metre: Spark stands 217 px = 1.75 m
G = 9.81 * PX  # 1216.6 px/s^2
U = 200.0  # px per unit on the number line
# Reference scale (docs/references/maths_zip_decode.md): a digit's cap height is 0.42 of
# the figure's height. Spark is 217 px, so a digit is 91 px: a sans face at 130 px.
GLYPH = 130  # font size of a physical number
GLYPH_H = 0.70 * GLYPH  # cap height of a digit (sans face)
HEAD_TOP = 85.0  # top of Spark's head when standing (checked in the scene)
X_INF = 40 * U  # where infinity sleeps: 40 on the line
STAIR_X = 10.75 * U  # left edge of the Gauss staircase (just right of 10)
CELL = 2.2  # px per unit cell of the staircase: 100 columns = 220 px, about Spark's height


def path_fall(name: str, t0: float, p0: tuple[float, float], v0: tuple[float, float], until_y: float, spin: float = 0.0) -> dict:
    """Ballistic flight from p0 with v0 until the glyph's centre reaches until_y (descending)."""
    x0, y0 = p0
    vx, vy = v0
    # y(t) = y0 + vy t + G t^2 / 2 = until_y  (positive root, descending)
    a, b, c = G / 2, vy, y0 - until_y
    T = (-b + math.sqrt(b * b - 4 * a * c)) / (2 * a)
    n = int(math.ceil(T * FPS))
    pts = []
    for i in range(n + 1):
        t = min(i / FPS, T)
        pts.append([round(x0 + vx * t, 2), round(y0 + vy * t + G * t * t / 2, 2), round(spin * t, 2)])
    vy_end = vy + G * T
    return {"name": name, "t0": round(t0, 4), "T": round(T, 4), "path": pts, "end": pts[-1], "vEnd": [round(vx, 2), round(vy_end, 2)]}


def throw_to(name: str, t0: float, p0: tuple[float, float], p1: tuple[float, float], T: float, spin: float = 0.0) -> dict:
    """The ballistic throw that leaves p0 and arrives at p1 after exactly T seconds."""
    vx = (p1[0] - p0[0]) / T
    vy = (p1[1] - p0[1] - G * T * T / 2) / T
    n = int(math.ceil(T * FPS))
    pts = [[round(p0[0] + vx * min(i / FPS, T), 2), round(p0[1] + vy * min(i / FPS, T) + G * min(i / FPS, T) ** 2 / 2, 2), round(spin * min(i / FPS, T), 2)] for i in range(n + 1)]
    apex = p0[1] - vy * vy / (2 * G)
    assert abs(pts[-1][0] - p1[0]) < 0.5 and abs(pts[-1][1] - p1[1]) < 0.5
    return {"name": name, "t0": round(t0, 4), "T": round(T, 4), "path": pts, "end": pts[-1], "apex": round(apex, 1), "v0": [round(vx, 1), round(vy, 1)]}


def main() -> None:
    M = MATHS.values()
    E: dict[str, float] = {}
    S: list[dict] = []
    PATHS: dict[str, dict] = {}

    def ev(name: str, t: float) -> float:
        assert name not in E, f"cue {name} is defined twice"
        E[name] = round(t, 4)
        return E[name]

    def sfx(kind: str, at: str, **kw) -> None:
        S.append({"type": kind, "at": at, **kw})

    def typed(cue: str, text: str, cps: float = 16.0, gain: float = 0.28) -> float:
        """A key tick per visible glyph; returns the typing time."""
        for i, ch in enumerate(text):
            if ch != " ":
                sfx("key", cue, offset=round(i / cps, 3), gain=gain)
        return len(text) / cps

    # ============================================================ COLD OPEN
    # Five constants circle; they lock into e^{iπ} + 1 = 0; infinity shatters.
    ev("open", 0.0)
    sfx("shimmer", "open", length=3.0, gain=0.3)
    LOCK = ["e", "i", "π", "+", "1", "=", "0"]
    for k in range(len(LOCK)):
        ev(f"lock{k}", 2.6 + 0.16 * k)
        sfx("tink", f"lock{k}", gain=round(0.35 + 0.05 * k, 2))
    ev("locked", E["lock6"] + 0.3)
    sfx("ding", "locked", gain=0.6)
    ev("hushCO", E["locked"] + 0.45)  # a breath of silence...
    ev("crack", E["hushCO"] + 0.5)  # ...and infinity breaks
    sfx("crack", "crack", gain=0.8)
    sfx("boom", "crack", gain=0.7)
    sfx("shatter", "crack", gain=0.6)
    ev("cutOne", E["crack"] + 1.6)  # smash cut: black, one white 1
    sfx("tink", "cutOne", gain=0.5)
    ev("walkIn", E["cutOne"] + 0.9)
    ev("arriveIn", E["walkIn"] + 1.6)
    ev("title", E["arriveIn"] + 0.4)
    sfx("ding", "title", gain=0.45)
    ev("titleOut", E["title"] + 2.4)

    # ===================================================== I. THE LINE
    # 1.1 the 1 drops on his head
    ev("lookUp1", E["titleOut"] + 0.5)
    drop1 = path_fall("drop1", E["lookUp1"] + 0.9, (0.0, -560.0), (0.0, 0.0), HEAD_TOP - GLYPH_H / 2)
    PATHS["drop1"] = drop1
    ev("drop1", drop1["t0"])
    sfx("whistle", "drop1", length=drop1["T"], gain=0.35)
    ev("bonk1", drop1["t0"] + drop1["T"])
    sfx("thud", "bonk1", gain=0.7)
    sfx("tink", "bonk1", gain=0.8)
    sfx("oof", "bonk1", offset=0.05, gain=0.9)
    # It bounces off his head (restitution 0.35) and lands on the floor ahead of him.
    vy_b = -0.35 * drop1["vEnd"][1]
    bounce = path_fall("bounce1", E["bonk1"], tuple(drop1["end"][:2]), (190.0, vy_b), FLOOR - GLYPH_H / 2)
    # One full turn in the air, so it lands upright on its foot.
    for i, pt in enumerate(bounce["path"]):
        pt[2] = round(360.0 * min(1.0, i / FPS / bounce["T"]), 2)
    PATHS["bounce1"] = bounce
    ev("land1", bounce["t0"] + bounce["T"])
    sfx("thud", "land1", gain=0.45)
    sfx("tink", "land1", gain=0.5)
    ev("rub1", E["bonk1"] + 0.45)
    X1 = bounce["end"][0]
    ev("walk1", E["land1"] + 1.0)
    ev("arrive1", E["walk1"] + 0.8)
    ev("pick1", E["arrive1"] + 0.45)
    sfx("tink", "pick1", gain=0.45)
    ev("rise1", E["pick1"] + 0.35)
    ev("admire", E["rise1"] + 0.3)

    # 1.2 a second 1; this time he dodges. Two 1s, a +, and the first result.
    ev("glint2", E["admire"] + 1.5)
    sfx("shimmer", "glint2", length=0.8, gain=0.3)
    X2 = X1 + 1.0 * U
    drop2 = path_fall("drop2", E["glint2"] + 0.6, (X2, -560.0), (0.0, 0.0), FLOOR - GLYPH_H / 2)
    PATHS["drop2"] = drop2
    ev("drop2", drop2["t0"])
    sfx("whistle", "drop2", length=drop2["T"], gain=0.35)
    ev("flinch2", E["drop2"] + drop2["T"] - 0.4)
    ev("land2", E["drop2"] + drop2["T"])
    sfx("thud", "land2", gain=0.6)
    sfx("tink", "land2", gain=0.55)
    ev("place1", E["land2"] + 1.0)  # he sets his 1 down
    sfx("tink", "place1", gain=0.45)
    ev("join", E["place1"] + 0.9)  # pushes the two together
    sfx("ratchet", "join", gain=0.5)
    ev("plusPop", E["join"] + 0.35)
    sfx("pop", "plusPop", gain=0.45)
    ev("eqPop", E["plusPop"] + 0.45)
    sfx("pop", "eqPop", gain=0.35)
    ev("two", E["eqPop"] + 0.6)  # P6: a hold with the result hidden, then it pops
    sfx("ding", "two", gain=0.5)
    ev("laugh1", E["two"] + 0.35)
    sfx("laugh", "laugh1", seed=2, gain=0.55)

    # 1.3 counting: each +1 is a step on a number line that grows under him
    ev("rowUp", E["laugh1"] + 1.6)
    sfx("whoosh", "rowUp", gain=0.25)
    ev("lineIn", E["rowUp"] + 0.7)
    for k in range(3):
        ev(f"tick{k}", E["lineIn"] + 0.15 * k)
        sfx("tick", f"tick{k}", gain=0.4)
    ev("toTwo", E["tick2"] + 0.4)
    ev("atTwo", E["toTwo"] + 0.9)
    t = E["atTwo"] + 0.6
    ADD_T = {3: 1.0, 4: 1.0, 5: 0.9, 6: 0.42, 7: 0.38, 8: 0.36, 9: 0.34, 10: 0.34}
    for n_ in range(3, 11):
        ev(f"add{n_}", t)
        sfx("ratchet", f"add{n_}", gain=0.4)
        sfx("blip", f"add{n_}", gain=0.3)
        t += ADD_T[n_]
    ev("ten", E["add10"] + 0.5)
    sfx("ding", "ten", gain=0.5)
    sfx("laugh", "ten", offset=0.2, seed=4, gain=0.5)

    # 1.4 Gauss: 1 + 2 + ... + 100 as a staircase; a flipped copy makes 100 x 101
    G_LINE = "1 + 2 + 3 + … + 100"
    ev("gaussIn", E["ten"] + 1.8)
    ev("stairUp", E["gaussIn"] + typed("gaussIn", G_LINE) + 0.3)
    sfx("roll", "stairUp", length=1.8, gain=0.2)
    for k in range(10):
        sfx("tick", "stairUp", offset=round(0.18 * k, 2), gain=0.25)
    ev("stairDone", E["stairUp"] + 1.8)
    sfx("thud", "stairDone", gain=0.4)
    ev("puzzle", E["stairDone"] + 0.4)
    ev("lift", E["puzzle"] + 1.6)
    sfx("whoosh", "lift", gain=0.35)
    ev("flip", E["lift"] + 0.6)
    sfx("spin", "flip", length=0.6, gain=0.35)
    ev("lock100", E["flip"] + 0.9)
    sfx("thud", "lock100", gain=0.8)
    sfx("ratchet", "lock100", gain=0.5)
    ev("dims", E["lock100"] + 0.5)
    sfx("pop", "dims", gain=0.35)
    R_LINE = "100 · 101 = 10100"
    ev("rectLine", E["dims"] + 0.6)
    ev("halve", E["rectLine"] + typed("rectLine", R_LINE) + 0.6)
    sfx("crack", "halve", gain=0.35)
    ev("halfAway", E["halve"] + 0.5)
    sfx("whoosh", "halfAway", gain=0.3)
    ev("gauss", E["halfAway"] + 0.8)
    sfx("ding", "gauss", gain=0.6)
    sfx("oneup", "gauss", offset=0.1, gain=0.3)
    ev("aha", E["gauss"] + 0.5)
    sfx("laugh", "aha", seed=6, gain=0.5)

    # 1.5 pull out along the line: far to the right, asleep, infinity
    ev("pullOut", E["aha"] + 2.0)
    sfx("riser", "pullOut", length=3.2, gain=0.2)
    ev("infGlint", E["pullOut"] + 3.4)
    sfx("shimmer", "infGlint", length=1.2, gain=0.35)
    ev("infBreath", E["infGlint"] + 1.2)

    # 1.6 he throws sums at it; it swallows them and doesn't change
    hand = (11.0 * U + 40, FLOOR - 150)  # roughly his raised hand, at 11 on the line
    mouth = (X_INF - 120, FLOOR - 150)
    ev("grab1", E["infBreath"] + 1.4)
    sfx("pop", "grab1", gain=0.35)
    thr1 = throw_to("throw1", E["grab1"] + 0.8, hand, mouth, 2.2, spin=200)
    PATHS["throw1"] = thr1
    ev("thr1", thr1["t0"])
    sfx("whoosh", "thr1", gain=0.4)
    ev("eat1", E["thr1"] + thr1["T"])
    sfx("boom", "eat1", gain=0.35)
    sfx("thud", "eat1", gain=0.5)
    ev("infEq1", E["eat1"] + 0.6)
    sfx("pop", "infEq1", gain=0.35)
    ev("grab2", E["infEq1"] + 1.6)
    sfx("pop", "grab2", gain=0.35)
    thr2 = throw_to("throw2", E["grab2"] + 0.7, hand, mouth, 2.2, spin=240)
    PATHS["throw2"] = thr2
    ev("thr2", thr2["t0"])
    sfx("whoosh", "thr2", gain=0.45)
    ev("eat2", E["thr2"] + thr2["T"])
    sfx("boom", "eat2", gain=0.4)
    sfx("thud", "eat2", gain=0.55)
    ev("infEq2", E["eat2"] + 0.5)
    sfx("pop", "infEq2", gain=0.35)
    ev("shove", E["infEq2"] + 1.6)  # the whole 5050 block, with a grunt
    sfx("oof", "shove", gain=0.6)
    STAIR_C = (STAIR_X + 50 * CELL, FLOOR - 50 * CELL)  # where the staircase rests (its node centre)
    blk = throw_to("throw3", E["shove"] + 0.35, STAIR_C, mouth, 2.6, spin=90)
    PATHS["throw3"] = blk
    ev("thr3", blk["t0"])
    sfx("whoosh", "thr3", gain=0.55)
    ev("eat3", E["thr3"] + blk["T"])
    sfx("boom", "eat3", gain=0.6)
    sfx("thud", "eat3", gain=0.7)
    ev("burp", E["eat3"] + 0.7)
    sfx("boing", "burp", gain=0.55)
    ev("notNum", E["burp"] + 0.6)
    sfx("pop", "notNum", gain=0.3)
    ev("backAway", E["notNum"] + 1.8)
    for k in range(3):
        sfx("thud", "backAway", offset=round(0.5 * k + 0.25, 2), gain=0.15)

    # 1.7 retreat left: the 0 is a hole; a + loses its bar and becomes a −
    ev("run0", E["backAway"] + 1.8)
    ev("hole", E["run0"] + 11.0 * U / 900.0)  # he runs back at 900 px/s and drops into the 0
    sfx("whistle", "hole", length=0.3, gain=0.3)
    ev("stuck", E["hole"] + 0.3)
    sfx("thud", "stuck", gain=0.6)
    sfx("oof", "stuck", offset=0.04, gain=0.8)
    ev("climb", E["stuck"] + 1.3)
    sfx("thud", "climb", gain=0.35)
    ev("plusIn", E["climb"] + 1.0)
    sfx("pop", "plusIn", gain=0.35)
    ev("snap", E["plusIn"] + 1.0)
    sfx("crack", "snap", gain=0.6)
    ev("minus1", E["snap"] + 0.9)
    sfx("blip", "minus1", gain=0.35)
    ev("minus2", E["minus1"] + 1.1)
    sfx("blip", "minus2", gain=0.35)
    for k in range(5):
        ev(f"neg{k}", E["minus2"] + 0.3 + 0.18 * k)
        sfx("tick", f"neg{k}", gain=0.35)
    ev("toNeg", E["neg4"] + 0.5)
    ev("atNeg", E["toNeg"] + 1.0)

    # 1.8 rows of 1+1+1 stack into squares
    for k in range(3):
        ev(f"row{k}", E["atNeg"] + 0.6 + 0.35 * k)
        sfx("thud", f"row{k}", gain=0.4)
        sfx("tink", f"row{k}", gain=0.3)
    ev("nine", E["row2"] + 0.7)
    sfx("ding", "nine", gain=0.45)
    ev("sq2", E["nine"] + 1.3)
    sfx("pop", "sq2", gain=0.35)
    ev("sq4", E["sq2"] + 0.7)
    sfx("pop", "sq4", gain=0.35)

    # 1.9 the fold: squaring folds the line at 0; everything lands on the right
    ev("foldGrab", E["sq4"] + 1.4)
    sfx("click", "foldGrab", gain=0.4)
    ev("fold", E["foldGrab"] + 0.8)
    sfx("whoosh", "fold", gain=0.45)
    sfx("thud", "fold", offset=0.6, gain=0.5)
    ev("folded", E["fold"] + 0.6)
    ev("squareUp", E["folded"] + 1.0)
    sfx("blip", "squareUp", gain=0.4)
    ev("geq", E["squareUp"] + 1.0)
    sfx("pop", "geq", gain=0.35)
    ev("unfold", E["geq"] + 1.8)
    sfx("whoosh", "unfold", gain=0.35)

    # 1.10 x² = −1: three tries, nothing lands on −1
    Q_LINE = "x² = −1 ?"
    ev("ask", E["unfold"] + 1.0)
    ev("try1", E["ask"] + typed("ask", Q_LINE, cps=12) + 0.9)
    sfx("buzz", "try1", gain=0.4)
    ev("try2", E["try1"] + 1.6)
    sfx("buzz", "try2", gain=0.45)
    ev("try3", E["try2"] + 1.6)
    sfx("buzz", "try3", gain=0.5)
    ev("scan", E["try3"] + 0.8)
    for k in range(6):
        sfx("thud", "scan", offset=round(0.22 * k, 2), gain=0.15)
    ev("slump1", E["scan"] + 1.6)
    sfx("sigh", "slump1", length=1.2, gain=0.6)

    # 1.11 the fourth try: he writes √−1, the root cracks, and i tumbles out
    ev("rage", E["slump1"] + 1.6)
    sfx("thud", "rage", gain=0.6)
    ev("root", E["rage"] + 0.4)
    typed("root", "√−1", cps=6, gain=0.35)
    ev("rootCrack", E["root"] + 1.1)
    sfx("crack", "rootCrack", gain=0.7)
    sfx("glitch", "rootCrack", gain=0.25)
    ev("iOut", E["rootCrack"] + 0.45)
    sfx("pop", "iOut", gain=0.5)
    i_fall = path_fall("iFall", E["iOut"], (-1.0 * U, FLOOR - 300), (60.0, -250.0), FLOOR - 32, spin=0)
    PATHS["iFall"] = i_fall
    ev("iLand", E["iOut"] + i_fall["T"])
    sfx("tink", "iLand", gain=0.55)

    # 1.12 i can't stand on the line: it falls through, three times
    for k, x_ in enumerate([-1.0, 0.0, 1.0]):
        ev(f"iSink{k}", (E["iLand"] if k == 0 else E[f"iUp{k - 1}"] + 0.6) + 0.7)
        sfx("whistle", f"iSink{k}", length=0.6, gain=0.25)
        if k < 2:
            ev(f"iUp{k}", E[f"iSink{k}"] + 0.9)
            sfx("pop", f"iUp{k}", gain=0.3)
    ev("iSit", E["iSink2"] + 0.9)
    sfx("tink", "iSit", gain=0.3)
    ev("crouchLook", E["iSit"] + 0.7)
    ev("act1End", E["crouchLook"] + 2.5)
    duration = round(E["act1End"] + 1.5, 1)
    ev("end", duration - 0.5)

    music = [
        {"section": "wonder", "from": 0, "to": E["hushCO"]},
        {"section": "hush", "from": E["hushCO"], "to": E["cutOne"]},
        {"section": "night", "from": E["cutOne"], "to": E["titleOut"]},
        {"section": "tinker", "from": E["titleOut"], "to": E["pullOut"]},
        {"section": "wonder", "from": E["pullOut"], "to": E["backAway"]},
        {"section": "tinker2", "from": E["backAway"], "to": E["ask"]},
        {"section": "build", "from": E["ask"], "to": E["rootCrack"]},
        {"section": "hush", "from": E["rootCrack"], "to": duration},
    ]
    impacts = ["lock", "crack", "bonk", "land", "pick", "place", "join", "plusPop", "eqPop", "two", "tick", "add", "ten", "stairDone", "lock100", "dims", "halve", "gauss", "thr", "eat", "burp", "stuck", "climb", "snap", "minus", "neg", "row", "nine", "sq", "fold", "squareUp", "geq", "try", "rage", "rootCrack", "iOut", "iLand", "iUp", "iSit"]
    story = {
        "title": "First Turn",
        "bpm": 100,
        "sampleRate": 48000,
        "duration": duration,
        "voices": {},
        "lines": [],
        "events": E,
        "sfx": S,
        "music": music,
        "musicGain": 2.2,
        "musicLowpass": 4000,
        "musicDuck": [[E["bonk1"] - 0.05, E["bonk1"] + 0.6, -8], [E["crack"] - 0.05, E["crack"] + 1.2, -6], [E["stuck"] - 0.05, E["stuck"] + 0.6, -8]],
        "melody": {k: {"wave": "bell", "gain": g} for k, g in [("wonder", 0.5), ("hush", 0.35), ("night", 0.45), ("tinker", 0.5), ("tinker2", 0.5), ("build", 0.5)]},
        # Silence before infinity breaks, and before the result of 1 + 1.
        "silences": [{"from": E["hushCO"], "to": E["crack"]}, {"from": E["eqPop"] + 0.2, "to": E["two"]}],
        "maths": {
            **{k: M[k] for k in ("gauss", "fold", "tries", "ipow")},
            "lock": LOCK,
            "gaussLine": G_LINE,
            "rectLine": R_LINE,
            "askLine": Q_LINE,
            "infEq": ["∞ + 1 = ∞", "∞ + 100 = ∞", "∞ + 5050 = ∞"],
            "notNum": "∞ is not a number",
            "minus": ["1 − 1 = 0", "0 − 1 = −1"],
            "squares": ["3 × 3 = 9", "2 × 2 = 4", "4 × 4 = 16"],
            "foldLine": "(−2)² = 2² = 4",
            "geqLine": "x² ≥ 0",
        },
        "world": {"floor": FLOOR, "px": PX, "g": round(G, 3), "U": U, "glyph": GLYPH, "glyphH": GLYPH_H, "headTop": HEAD_TOP, "xInf": X_INF, "stairX": STAIR_X, "cell": CELL, "stairC": list(STAIR_C), "x1": X1, "x2": X2, "hand": list(hand), "mouth": list(mouth), "addT": ADD_T},
        "flights": PATHS,
        "audit": {
            "impacts": impacts,
            "holds": ["open", "locked", "hushCO", "cutOne", "title", "titleOut", "lookUp1", "rub1", "admire", "glint2", "laugh1", "ten", "gaussIn", "puzzle", "rectLine", "aha", "pullOut", "infGlint", "infBreath", "infEq1", "infEq2", "notNum", "backAway", "atNeg", "sq4", "folded", "unfold", "ask", "scan", "slump1", "crouchLook", "act1End", "end"],
            "declared": [
                [0, 2.6, "cold open: five symbols circle on black"],
                [E["crack"], E["walkIn"] + 0.6, "infinity shatters, then a smash cut to black and a single 1"],
            ],
        },
    }
    # Sanity: the falls really are falls under g, and every glyph lands where the scene expects.
    assert abs(drop1["path"][-1][1] - (HEAD_TOP - GLYPH_H / 2)) < 1e-6
    assert bounce["end"][0] > 150, "the bounced 1 lands clear of his feet"
    for p in (thr1, thr2, blk):
        assert p["apex"] > -2400, "a throw stays under the top of the wide shot"
    out = ROOT / "audio/first_turn"
    out.mkdir(parents=True, exist_ok=True)
    (out / "story.json").write_text(json.dumps(story, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"{len(E)} events, {len(S)} sounds, {len(PATHS)} flights, {duration} s; bonk {E['bonk1']:.2f}, ten {E['ten']:.2f}, gauss {E['gauss']:.2f}, iSit {E['iSit']:.2f}")
    print({k: (v.get('apex'), v['T']) for k, v in PATHS.items()})


if __name__ == "__main__":
    main()
