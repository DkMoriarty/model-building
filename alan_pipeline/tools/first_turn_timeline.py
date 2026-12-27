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
PX = 139.4  # px per metre: Spark (CHUNKY) stands 244 px = 1.75 m
G = 9.81 * PX  # 1216.6 px/s^2
U = 200.0  # px per unit on the number line
# Reference scale (docs/references/maths_zip_decode.md): a digit's cap height is 0.42 of
# the figure's height. Spark is 217 px, so a digit is 91 px: a sans face at 130 px.
GLYPH = 130  # font size of a physical number
GLYPH_H = 0.70 * GLYPH  # cap height of a digit (sans face)
# Looking up (head -34°, torso -3°), facing +x, Spark's head centre sits at (-28.6, 97.4) from his
# feet's x (CHUNKY, measured in the scene; the scene checks it). Head radius 37.7 px.
# Hand-drawn maths (src/first_turn/acts/hand.ts reads these from cues.world.hand*).
GLYPH_T = 0.34  # seconds per glyph
LEAD_T = 0.5  # to step up and raise the hand
FLICK_T = 0.4  # the flick that sends the written line to its place
SMALL = "²ⁿˣⁱ·…"
STROKES = {"+": 2, "=": 2, "×": 2, "÷": 3, "4": 2, "5": 2, "7": 1, "x": 2, "π": 3, "−": 1, "≥": 2, "?": 2, "i": 2, "ˣ": 2, "ⁱ": 2, "…": 3, "/": 1, "√": 1, "∞": 1, "(": 1, ")": 1, "½": 3, "⅓": 3, "¼": 4}
HEAD_R = 37.7
HEAD_DX = -28.6
HEAD_TOP = 97.4 - HEAD_R  # top of his head while he looks up at what falls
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
    MINUS = ["1 − 1 = 0", "0 − 1 = −1"]
    SQUARES = ["3 × 3 = 9", "2 × 2 = 4", "4 × 4 = 16"]
    FOLD_LINE = "(−2)² = 2² = 4"
    GEQ_LINE = "x² ≥ 0"
    E: dict[str, float] = {}
    S: list[dict] = []
    PATHS: dict[str, dict] = {}

    def ev(name: str, t: float) -> float:
        assert name not in E, f"cue {name} is defined twice"
        E[name] = round(t, 4)
        return E[name]

    def sfx(kind: str, at: str, **kw) -> None:
        S.append({"type": kind, "at": at, **kw})

    def drawn(cue: str, text: str, lead: float = LEAD_T, gain: float = 0.5, flick: bool = True) -> float:
        """Spark draws `text` (as shown, spaces skipped) with his fingertip; src/first_turn/acts/hand.ts
        keeps the same clock: `lead` to get there, then each glyph GLYPH_T (SMALL ones 0.6x): the
        first 35% carries the hand to the stroke start, the rest traces it (with a pen scratch).
        Then FLICK_T: he flicks the written line up to where it lives. Returns the whole time."""
        t = lead
        for ch in text:
            if ch == " ":
                continue
            w = GLYPH_T * (0.6 if ch in SMALL else 1.0)
            sfx("scratch", cue, offset=round(t + 0.35 * w, 3), length=round(0.65 * w, 3), gain=gain,
                strokes=STROKES.get(ch, 1))
            t += w
        return round(t + (FLICK_T if flick else 0.0), 3)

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
    drop1 = path_fall("drop1", E["lookUp1"] + 0.9, (HEAD_DX, -560.0), (0.0, 0.0), HEAD_TOP - GLYPH_H / 2)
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
    ev("plusPop", E["join"] + 0.35)  # he steps over, crouches and draws a + between them
    D_PLUS = drawn("plusPop", "+", lead=0.7, flick=False)
    ev("eqPop", E["plusPop"] + D_PLUS + 0.2)  # ... and an = after the second 1
    D_EQ = drawn("eqPop", "=", lead=0.7, flick=False)
    ev("two", E["eqPop"] + D_EQ + 0.6)  # P6: a hold with the result hidden, then it pops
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
    ev("stairUp", E["gaussIn"] + drawn("gaussIn", G_LINE) + 0.3)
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
    ev("halve", E["rectLine"] + drawn("rectLine", R_LINE) + 0.3)
    sfx("crack", "halve", gain=0.35)
    ev("halfAway", E["halve"] + 0.5)
    sfx("whoosh", "halfAway", gain=0.3)
    HALF_LINE = "÷ 2 = 5050"
    assert 100 * 101 == 10100 and 10100 // 2 == 5050 == M["gauss"]["sum"]
    ev("gauss", E["halfAway"] + 0.8)
    sfx("ding", "gauss", gain=0.6)
    sfx("oneup", "gauss", offset=0.1, gain=0.3)
    ev("aha", E["gauss"] + drawn("gauss", HALF_LINE) + 0.2)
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
    ev("minus2", E["minus1"] + drawn("minus1", MINUS[0]) + 0.3)
    sfx("blip", "minus2", gain=0.35)
    D_M2 = drawn("minus2", MINUS[1])
    for k in range(5):
        ev(f"neg{k}", E["minus2"] + D_M2 + 0.3 + 0.18 * k)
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
    ev("sq2", E["nine"] + drawn("nine", SQUARES[0]) + 0.3)
    sfx("pop", "sq2", gain=0.35)
    ev("sq4", E["sq2"] + drawn("sq2", SQUARES[1]) + 0.2)
    sfx("pop", "sq4", gain=0.35)

    # 1.9 the fold: squaring folds the line at 0; everything lands on the right
    ev("foldGrab", E["sq4"] + drawn("sq4", SQUARES[2]) + 1.4)
    sfx("click", "foldGrab", gain=0.4)
    ev("fold", E["foldGrab"] + 0.8)
    sfx("whoosh", "fold", gain=0.45)
    sfx("thud", "fold", offset=0.6, gain=0.5)
    ev("folded", E["fold"] + 0.6)
    ev("squareUp", E["folded"] + 1.0)
    sfx("blip", "squareUp", gain=0.4)
    ev("geq", E["squareUp"] + drawn("squareUp", FOLD_LINE) + 0.2)
    sfx("pop", "geq", gain=0.35)
    ev("unfold", E["geq"] + max(1.8, drawn("geq", GEQ_LINE) + 0.4))
    sfx("whoosh", "unfold", gain=0.35)

    # 1.10 x² = −1: three tries, nothing lands on −1
    Q_LINE = "x² = −1 ?"
    ev("ask", E["unfold"] + 1.0)
    ev("try1", E["ask"] + drawn("ask", Q_LINE) + 2.2)
    sfx("buzz", "try1", gain=0.4)
    ev("try2", E["try1"] + 1.9)
    sfx("buzz", "try2", gain=0.45)
    ev("try3", E["try2"] + 1.9)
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
    ev("rootCrack", E["root"] + drawn("root", "√−1", gain=0.6) + 0.3)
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
    ev("act1End", E["crouchLook"] + 2.0)

    # ===================================================== II. THE TURN
    # Spark reaches for i; every touch of i turns him a quarter turn about his middle.
    PIV = (420.0, 175.0)  # the pivot he turns about (his middle; he stands at x = 420)
    ev("reachI", E["act1End"] + 0.9)
    ev("iTo", E["reachI"] + 0.6)  # i floats to his hand
    sfx("shimmer", "iTo", length=0.8, gain=0.25)
    for k in range(4):
        ev(f"tap{k}", (E["iTo"] + 1.2) if k == 0 else E[f"turned{k - 1}"] + (1.6 if k < 3 else 1.3))
        sfx("tink", f"tap{k}", gain=0.5)
        sfx("swish", f"tap{k}", offset=0.05, gain=0.45)
        ev(f"turned{k}", E[f"tap{k}"] + 0.45)
        sfx("thud", f"turned{k}", gain=0.35)
        ev(f"ipow{k}", E[f"turned{k}"] + 0.25)
        sfx("pop", f"ipow{k}", gain=0.3)
    ev("wobble", E["turned3"] + 0.5)
    ev("flop", E["wobble"] + 0.9)  # i⁴ = 1: back where he started... and he falls over, dizzy
    sfx("whistle", "flop", length=0.35, gain=0.25)
    ev("flopLand", E["flop"] + 0.4)
    sfx("thud", "flopLand", gain=0.7)
    sfx("oof", "flopLand", offset=0.03, gain=0.8)
    ev("dizzy", E["flopLand"] + 0.5)
    sfx("laugh", "dizzy", offset=0.3, seed=8, gain=0.35)
    # Lying on his back he looks up: the turn points UP. A second line, turned 90°.
    ev("lookUp2", E["dizzy"] + 2.0)
    ev("vAxis", E["lookUp2"] + 1.0)
    sfx("shing", "vAxis", gain=0.5)
    for k in range(4):
        ev(f"vTick{k}", E["vAxis"] + 0.45 + 0.15 * k)
        sfx("tick", f"vTick{k}", gain=0.35)
    ev("floorGo", E["vTick3"] + 0.6)  # the floor falls away: the plane floods out
    sfx("riser", "floorGo", length=1.4, gain=0.25)
    ev("grid", E["floorGo"] + 1.4)
    sfx("boom", "grid", gain=0.4)
    ev("getUp2", E["grid"] + 0.8)
    ev("iClimb", E["getUp2"] + 1.2)
    sfx("whoosh", "iClimb", gain=0.3)
    ev("iHome", E["iClimb"] + 0.8)
    sfx("tink", "iHome", gain=0.6)
    sfx("ding", "iHome", offset=0.05, gain=0.45)
    ev("iHop", E["iHome"] + 0.7)
    sfx("boing", "iHop", gain=0.35)
    ev("laugh2", E["iHop"] + 0.35)
    sfx("laugh", "laugh2", seed=3, gain=0.5)
    # Half a quarter turn: (1+i)/√2 tilts him 45°; squared, 90°.
    ev("wIn", E["laugh2"] + 1.8)
    ev("tilt45", E["wIn"] + drawn("wIn", M["w"]["line"], lead=0.9) + 0.3)
    sfx("swish", "tilt45", gain=0.35)
    ev("tilt90", E["tilt45"] + 1.0)
    sfx("swish", "tilt90", gain=0.4)
    ev("tiltBack", E["tilt90"] + 1.0)
    sfx("thud", "tiltBack", gain=0.35)
    # 1 + i: the corner; its length is √2, and √2 never ends.
    ev("corner", E["tiltBack"] + 1.0)
    sfx("pop", "corner", gain=0.35)
    ev("diag", E["corner"] + 0.6)
    sfx("click", "diag", gain=0.35)
    ev("rootTwo", E["diag"] + 0.7)
    sfx("pop", "rootTwo", gain=0.35)
    ev("pour", E["rootTwo"] + 1.0)
    SQ2 = M["sqrt2"]
    sfx("rattle", "pour", length=3.2, gain=0.35)
    sfx("ticking", "pour", length=3.0, rate=6.0, rate1=16.0, gain=0.4)
    ev("buried", E["pour"] + 2.6)
    sfx("thud", "buried", gain=0.7)
    sfx("oof", "buried", offset=0.03, gain=0.7)
    ev("digOut", E["buried"] + 1.6)
    sfx("thud", "digOut", gain=0.3)
    # Far down the line, infinity stirs.
    ev("infStir", E["digOut"] + 1.6)
    sfx("tension", "infStir", length=2.6, root=41.2, gain=0.4)
    ev("infEye", E["infStir"] + 1.2)
    sfx("tock", "infEye", high=False, gain=0.5)

    # ===================================================== MIDPOINT: the cheat
    ev("proofIn", E["infEye"] + 2.0)
    CH = M["cheat"]["steps"]
    # He writes the proof line by line, flicking each up into the stack.
    t = E["proofIn"]
    for k, line_ in enumerate(CH):
        ev(f"step{k}", t)
        t += drawn(f"step{k}", line_, lead=0.6 if k else LEAD_T) + 0.1
    ev("bow", t + 0.2)
    sfx("whoosh", "bow", gain=0.25)
    ev("glowBad", E["bow"] + 1.2)  # −1 = 1 glows...
    sfx("tension", "glowBad", length=1.6, root=36.7, gain=0.45)
    ev("collapse", E["glowBad"] + drawn("glowBad", "−1 = 1", lead=0.6) + 1.2)  # ... and the world folds onto itself
    sfx("crash", "collapse", gain=0.6)
    sfx("boom", "collapse", gain=0.7)
    ev("iFade", E["collapse"] + 0.7)
    sfx("sigh", "iFade", length=1.0, gain=0.3)
    ev("infGrow", E["iFade"] + 1.2)
    sfx("boom", "infGrow", gain=0.5)
    ev("iPoint", E["infGrow"] + 1.8)  # fading i points at the false step
    sfx("tink", "iPoint", gain=0.4)
    ev("badCrack", E["iPoint"] + 0.8)
    sfx("crack", "badCrack", gain=0.8)
    sfx("glitch", "badCrack", gain=0.3)
    RULE = M["cheat"]["rule"]
    ev("rule", E["badCrack"] + 0.7)
    ev("rip", E["rule"] + typed("rule", RULE, cps=18, gain=0.22) + 0.8)
    sfx("whoosh", "rip", gain=0.4)
    ev("slam", E["rip"] + 0.55)
    sfx("clang", "slam", gain=0.6)
    sfx("shing", "slam", offset=0.05, gain=0.35)
    ev("snapBack", E["slam"] + 0.4)
    sfx("whoosh", "snapBack", gain=0.4)
    ev("iBack", E["snapBack"] + 0.6)
    sfx("tink", "iBack", gain=0.5)
    ev("lookEach", E["iBack"] + 0.8)
    ev("lookRight", E["lookEach"] + 1.7)

    # ===================================================== III. THE HUNGER
    X_STOP = 1700.0  # where infinity stops, facing them
    X_NEAR = 1250.0  # after it eats the harmonic tower
    ev("roll", E["lookRight"] + 0.6)
    sfx("tension", "roll", length=3.6, root=41.2, gain=0.4)
    sfx("roll", "roll", length=3.6, gain=0.3)
    ev("rollStop", E["roll"] + 3.6)
    sfx("thud", "rollStop", gain=0.7)
    sfx("boom", "rollStop", gain=0.4)
    ev("brace", E["rollStop"] + 0.6)
    # 3.2 the counting sum, and the rumour that it is −1/12
    HAND2 = (330.0, 70.0)
    MOUTH2 = (X_STOP - 120.0, FLOOR - 150.0)
    ev("sumUp", E["brace"] + 1.2)
    ev("thrS", E["sumUp"] + drawn("sumUp", "1 + 2 + 3 + …", flick=False) + 1.0)
    sfx("swish", "thrS", gain=0.5)
    thrS = throw_to("throwS", E["thrS"], HAND2, MOUTH2, 1.4, spin=120)
    PATHS["throwS"] = thrS
    ev("eatS", E["thrS"] + thrS["T"])
    sfx("clang", "eatS", gain=0.4)
    sfx("boom", "eatS", gain=0.45)
    ZETA_THROW = "= −1/12"
    assert M["zeta"]["claim"].endswith(ZETA_THROW)
    ev("zetaUp", E["eatS"] + 1.0)
    ev("thrZ", E["zetaUp"] + drawn("zetaUp", ZETA_THROW, flick=False) + 1.0)
    sfx("swish", "thrZ", gain=0.5)
    thrZ = throw_to("throwZ", E["thrZ"], HAND2, MOUTH2, 1.4, spin=-140)
    PATHS["throwZ"] = thrZ
    ev("eatZ", E["thrZ"] + thrZ["T"])
    sfx("clang", "eatZ", gain=0.4)
    sfx("boom", "eatZ", gain=0.45)
    ev("zetaTruth", E["eatZ"] + 0.7)
    # 3.3 the harmonic tower: it grows ever more slowly... and is eaten all the same
    ev("harmIn", E["zetaTruth"] + 2.6)
    HARM = M["harmonic"]
    HARM_LINE = "1 + ½ + ⅓ + ¼ + …"
    D_H = drawn("harmIn", HARM_LINE)
    for k in range(len(HARM)):
        ev(f"harm{k}", E["harmIn"] + D_H + 0.4 + 1.1 * k)
        sfx("blip", f"harm{k}", gain=0.35)
    sfx("ticking", "harm0", length=round(E["harm3"] - E["harm0"], 3), rate=3.0, rate1=9.0, gain=0.4)
    ev("infAdvance", E["harm3"] + 1.2)
    sfx("roll", "infAdvance", length=1.0, gain=0.3)
    ev("eatH", E["infAdvance"] + 1.0)
    sfx("crash", "eatH", gain=0.55)
    sfx("boom", "eatH", gain=0.55)
    ev("gulpH", E["eatH"] + 0.6)
    ev("despair", E["gulpH"] + 0.8)
    sfx("sigh", "despair", length=1.0, gain=0.5)
    # 3.4 i's idea: halve, and halve again. Infinitely many pieces, a wall of height 2.
    ev("iIdea", E["despair"] + 1.8)
    sfx("ding", "iIdea", gain=0.4)
    HALF = M["halves"]
    for k in range(len(HALF)):
        ev(f"half{k}", E["iIdea"] + 0.8 + 0.55 * (1 - 0.82 ** k) / 0.18)
        sfx("tink", f"half{k}", gain=round(0.5 - 0.04 * k, 2))
    ev("wallTwo", E[f"half{len(HALF) - 1}"] + 0.6)
    sfx("ding", "wallTwo", gain=0.5)
    ev("lunge", E["wallTwo"] + 1.4)
    sfx("whoosh", "lunge", gain=0.5)
    ev("bite", E["lunge"] + 0.5)
    sfx("clang", "bite", gain=0.75)
    sfx("thud", "bite", gain=0.6)
    ev("bounce", E["bite"] + 0.1)
    ev("recoil", E["bite"] + 0.8)
    sfx("thud", "recoil", gain=0.4)
    ev("win1", E["recoil"] + 0.4)
    sfx("laugh", "win1", seed=5, gain=0.55)
    # 3.5 infinity doubles
    ev("dbl", E["win1"] + 2.2)
    DBL = M["doubling"]
    for k in range(len(DBL)):
        ev(f"dbl{k}", E["dbl"] + 0.32 * k)
        sfx("blip", f"dbl{k}", gain=round(0.3 + 0.02 * k, 2))
    sfx("ticking", "dbl", length=round(0.32 * len(DBL), 3), rate=3.0, rate1=8.0, gain=0.4)
    ev("dblDone", E[f"dbl{len(DBL) - 1}"] + 0.6)
    sfx("boom", "dblDone", gain=0.5)
    ev("gulp2", E["dblDone"] + 0.8)
    # 3.6 Spark forges e: compounding finer and finer stops at 2.71828...
    ev("forge", E["gulp2"] + 1.6)
    COMP = M["compound"]
    FORGE_LINE = "(1 + 1/n)ⁿ"
    D_F = drawn("forge", FORGE_LINE)
    for k in range(len(COMP)):
        ev(f"comp{k}", E["forge"] + D_F + 0.4 + 0.9 * k)
        sfx("blip", f"comp{k}", gain=0.35)
        sfx("tock", f"comp{k}", gain=0.3)
    sfx("ticking", "comp0", length=round(E[f"comp{len(COMP) - 1}"] - E["comp0"], 3), rate=2.5, rate1=7.0, gain=0.35)
    ev("eForged", E[f"comp{len(COMP) - 1}"] + 0.9)
    sfx("shing", "eForged", gain=0.7)
    ev("eHold", E["eForged"] + 1.2)
    # 3.7 eˣ: growth is food. Infinity eats it, swells, and the blast knocks him down.
    ev("expUp", E["eHold"] + 1.0)
    ev("thrE", E["expUp"] + drawn("expUp", "ˣ", lead=0.3, flick=False) + 1.0)
    sfx("swish", "thrE", gain=0.6)
    MOUTH3 = (X_NEAR - 150.0, FLOOR - 160.0)
    thrE = throw_to("throwE", E["thrE"], HAND2, MOUTH3, 1.1, spin=200)
    PATHS["throwE"] = thrE
    ev("eatE", E["thrE"] + thrE["T"])
    sfx("boom", "eatE", gain=0.6)
    ev("swell", E["eatE"] + 0.5)
    ev("blast", E["swell"] + 0.8)
    sfx("crash", "blast", gain=0.8)
    sfx("boom", "blast", gain=0.8)
    ev("knocked", E["blast"] + 0.5)
    sfx("thud", "knocked", gain=0.75)
    sfx("oof", "knocked", offset=0.02, gain=0.9)
    ev("expLabel", E["knocked"] + 0.7)
    ev("low", E["expLabel"] + 1.4)

    # ===================================================== IV. THE FIRST TURN
    ev("iToE", E["low"] + 2.4)  # i climbs into e's exponent
    sfx("whoosh", "iToE", gain=0.3)
    ev("eix", E["iToE"] + 0.7)
    sfx("ding", "eix", gain=0.5)
    ev("circle", E["eix"] + 1.0)
    sfx("shimmer", "circle", length=2.4, gain=0.35)
    ev("circleDone", E["circle"] + 2.4)
    ev("unitLbl", E["circleDone"] + 0.2)
    sfx("pop", "unitLbl", gain=0.3)
    ev("fist", E["unitLbl"] + 1.4)
    sfx("laugh", "fist", seed=7, gain=0.4)
    # infinity lunges and swallows the real line; Spark drops and catches the circle at −i
    ev("swallow", E["fist"] + 1.6)
    sfx("tension", "swallow", length=1.4, root=36.7, gain=0.45)
    ev("lineGone", E["swallow"] + 1.4)
    sfx("crash", "lineGone", gain=0.7)
    HANG = (0.0, FLOOR + U)  # the bottom of the unit circle, −i
    drop_h = 480.0  # arms up, his hands start 480 px above the circle's bottom (−i) and fall freely to it
    T_drop = math.sqrt(2 * drop_h / G)
    ev("drop", E["lineGone"] + 0.2)
    sfx("whistle", "drop", length=T_drop, gain=0.35)
    ev("catch", E["drop"] + T_drop)
    sfx("thud", "catch", gain=0.7)
    sfx("oof", "catch", offset=0.02, gain=0.8)
    ev("dangle", E["catch"] + 0.8)
    # i drives the angle: θ = π/2 lands on i; θ = π spirals step by step onto −1
    ev("theta", E["dangle"] + 1.6)
    sfx("swish", "theta", gain=0.4)
    ev("atI", E["theta"] + 1.2)
    sfx("tink", "atI", gain=0.5)
    ev("spiral", E["atI"] + 1.6)
    SP = M["spiral"]
    NSP = 12
    tt = E["spiral"]
    for k in range(1, NSP):
        dt = max(0.28, 1.25 * 0.8 ** (k - 1))
        tt += dt
        ev(f"sp{k}", tt)
        sfx("tick", f"sp{k}", gain=0.4)
        sfx("blip", f"sp{k}", gain=0.3)
    sfx("ticking", "spiral", length=round(E[f"sp{NSP - 1}"] - E["spiral"], 3), rate=2.0, rate1=12.0, gain=0.45)
    ev("minusOne", E[f"sp{NSP - 1}"] + 0.6)
    sfx("clang", "minusOne", gain=0.6)
    sfx("boom", "minusOne", gain=0.5)
    # −1 is real: the line snaps back out of infinity; he climbs up onto it.
    ev("lineBack", E["minusOne"] + 1.0)
    sfx("whoosh", "lineBack", gain=0.5)
    ev("climbUp", E["lineBack"] + 0.8)
    sfx("thud", "climbUp", gain=0.4)
    ev("standUp", E["climbUp"] + 1.2)
    ev("hush4", E["standUp"] + 0.3)  # silence...
    ev("addOne", E["hush4"] + 0.6)  # ... then he writes it out by hand, his first toy + 1 in the middle
    sfx("tink", "addOne", gain=0.6)
    ev("lockE", E["addOne"] + drawn("addOne", "+ 1") + 0.2)
    sfx("shing", "lockE", gain=0.6)
    sfx("ding", "lockE", offset=0.05, gain=0.6)
    ev("zeroGlow", E["lockE"] + 1.3)
    sfx("shimmer", "zeroGlow", length=1.0, gain=0.3)
    # infinity lunges for the 0... and chokes: ∞ · 0 is undefined.
    ev("lunge2", E["zeroGlow"] + 1.2)
    sfx("whoosh", "lunge2", gain=0.6)
    ev("gulp0", E["lunge2"] + 0.5)
    sfx("thud", "gulp0", gain=0.6)
    ev("choke", E["gulp0"] + 0.6)
    sfx("glitch", "choke", gain=0.45)
    sfx("buzz", "choke", gain=0.4)
    ev("chokeLbl", E["choke"] + 0.4)
    sfx("pop", "chokeLbl", gain=0.3)
    ev("untwist", E["chokeLbl"] + 1.6)
    sfx("spin", "untwist", length=1.2, gain=0.4)
    ev("isCircle", E["untwist"] + 1.2)
    sfx("ding", "isCircle", gain=0.5)
    ev("cheer4", E["isCircle"] + 0.5)
    sfx("laugh", "cheer4", seed=9, gain=0.55)

    # ===================================================== V. BOOKEND
    ROUND = M["theta"]  # 0 → 1, π/2 → i, π → −1, 2π → 1
    ev("roundGo", E["cheer4"] + 1.8)
    for k in range(len(ROUND)):
        ev(f"rnd{k}", E["roundGo"] + 0.9 * k)
        sfx("tink", f"rnd{k}", gain=round(0.35 + 0.03 * k, 2))
    ev("together", E[f"rnd{len(ROUND) - 1}"] + 0.8)
    ev("lookUp5", E["together"] + 1.4)
    drop5 = path_fall("drop5", E["lookUp5"] + 0.6, (420.0 - HEAD_DX, -560.0), (0.0, 0.0), HEAD_TOP - GLYPH_H / 2)
    PATHS["drop5"] = drop5
    ev("drop5", drop5["t0"])
    sfx("whistle", "drop5", length=drop5["T"], gain=0.35)
    ev("bonk5", drop5["t0"] + drop5["T"])
    sfx("thud", "bonk5", gain=0.7)
    sfx("tink", "bonk5", gain=0.8)
    sfx("oof", "bonk5", offset=0.05, gain=0.9)
    ev("black", E["bonk5"] + 0.9)
    duration = round(E["black"] + 1.2, 1)
    ev("end", duration - 0.3)

    # Score: silence, and build-ups that cut on the hit (no melody, no constant drone).
    bed_swells = [
        (E["drop1"] - 0.6, E["bonk1"]), (E["pullOut"], E["infGlint"]), (E["shove"], E["eat3"]),
        (E["run0"], E["stuck"]), (E["rage"] - 1.2, E["rootCrack"]),
        (E["wobble"], E["flopLand"]), (E["lookUp2"], E["grid"]), (E["pour"], E["buried"]), (E["infStir"], E["infEye"]),
        (E["glowBad"], E["collapse"]), (E["iPoint"], E["badCrack"]), (E["rip"] - 0.6, E["slam"]),
        (E["roll"], E["rollStop"]), (E["sumUp"], E["eatS"]), (E["harmIn"], E["eatH"]), (E["iIdea"], E["bite"]),
        (E["dbl"], E["dblDone"]), (E["forge"], E["eForged"]), (E["expUp"], E["blast"]),
        (E["swallow"], E["catch"]), (E["spiral"], E["minusOne"]), (E["zeroGlow"], E["gulp0"]), (E["lookUp5"], E["bonk5"]),
    ]
    for (a_, b_), (c_, d_) in zip(bed_swells, bed_swells[1:]):
        assert a_ < b_ <= c_, f"bed swells overlap at {b_:.2f} / {c_:.2f}"
    in_swell = lambda t: any(a_ <= t <= b_ for a_, b_ in bed_swells)
    bed_roots = [(0, 55.0), (E["rootCrack"], 49.0), (E["glowBad"], 36.7), (E["roll"], 41.2), (E["iIdea"], 49.0),
                 (E["expUp"], 36.7), (E["swallow"], 41.2), (E["spiral"], 55.0), (E["lookUp5"], 55.0)]
    impacts = ["lock", "crack", "bonk", "land", "pick", "place", "join", "plusPop", "eqPop", "two", "tick", "add", "ten", "stairDone", "lock100", "dims", "halve", "gauss", "thr", "eat", "burp", "stuck", "climb", "snap", "minus", "neg", "row", "nine", "sq", "fold", "squareUp", "geq", "try", "rage", "rootCrack", "iOut", "iLand", "iUp", "iSit",
               "tap", "turned", "ipow", "flopLand", "vAxis", "vTick", "grid", "iHome", "iHop", "tilt", "corner", "diag", "rootTwo", "buried", "infEye",
               "step", "collapse", "badCrack", "slam", "snapBack", "iBack", "rollStop", "eatS", "eatZ", "harm", "eatH", "half", "wallTwo", "bite", "recoil",
               "dbl", "comp", "eForged", "eatE", "blast", "knocked", "eix", "lineGone", "catch", "atI", "sp", "minusOne", "lineBack", "climbUp", "addOne",
               "lockE", "gulp0", "choke", "isCircle", "rnd", "bonk5"]
    bed_accents = [(t, 0.9 if any(k.startswith(h) for h in impacts) else 0.4) for k, t in E.items() if 0 < t < duration and in_swell(t)]
    story = {
        "title": "First Turn",
        "bpm": 100,
        "sampleRate": 48000,
        "duration": duration,
        "voices": {},
        "lines": [],
        "events": E,
        "sfx": S,
        "music": [{"section": "hush", "from": 0, "to": duration}],
        "bed": {"swells": bed_swells, "roots": bed_roots, "accents": bed_accents},
        "musicGain": 2.2,
        "musicLowpass": 4000,
        "musicDuck": [[E["bonk1"] - 0.05, E["bonk1"] + 0.6, -8], [E["crack"] - 0.05, E["crack"] + 1.2, -6], [E["stuck"] - 0.05, E["stuck"] + 0.6, -8], [E["bite"] - 0.05, E["bite"] + 0.8, -8], [E["blast"] - 0.05, E["blast"] + 1.0, -8], [E["bonk5"] - 0.05, E["bonk5"] + 0.8, -8]],
        # Silence before infinity breaks, and before the result of 1 + 1.
        "silences": [{"from": E["hushCO"], "to": E["crack"]}, {"from": E["eqPop"] + D_EQ, "to": E["two"]}, {"from": E["knocked"] + 0.8, "to": E["iToE"]}, {"from": E["hush4"], "to": E["addOne"]}, {"from": E["black"], "to": duration}],
        "maths": {
            **{k: M[k] for k in ("gauss", "fold", "tries", "ipow", "w", "sqrt2", "cheat", "harmonic", "halves", "zeta", "compound", "e", "doubling", "spiral", "theta", "euler", "choke")},
            "nsp": NSP,
            "lock": LOCK,
            "gaussLine": G_LINE,
            "rectLine": R_LINE,
            "askLine": Q_LINE,
            "infEq": ["∞ + 1 = ∞", "∞ + 100 = ∞", "∞ + 5050 = ∞"],
            "notNum": "∞ is not a number",
            "minus": MINUS,
            "squares": SQUARES,
            "foldLine": FOLD_LINE,
            "geqLine": GEQ_LINE,
            "halfLine": HALF_LINE,
            "harmLine": HARM_LINE,
            "forgeLine": FORGE_LINE,
            "zetaThrow": ZETA_THROW,
        },
        "world": {"floor": FLOOR, "px": PX, "g": round(G, 3), "U": U, "glyph": GLYPH, "glyphH": GLYPH_H, "headTop": HEAD_TOP, "headR": HEAD_R, "headDx": HEAD_DX, "xInf": X_INF, "stairX": STAIR_X, "cell": CELL, "stairC": list(STAIR_C), "x1": X1, "x2": X2, "hand": list(hand), "mouth": list(mouth), "addT": ADD_T, "piv": list(PIV), "hand2": list(HAND2), "mouth2": list(MOUTH2), "mouth3": list(MOUTH3), "xStop": X_STOP, "xNear": X_NEAR, "hang": list(HANG), "dropH": drop_h, "tDrop": round(T_drop, 4), "glyphT": GLYPH_T, "leadT": LEAD_T, "flickT": FLICK_T, "small": SMALL},
        "flights": PATHS,
        "audit": {
            "impacts": impacts,
            "holds": ["open", "locked", "hushCO", "cutOne", "title", "titleOut", "lookUp1", "rub1", "admire", "glint2", "laugh1", "ten", "gaussIn", "puzzle", "rectLine", "aha", "pullOut", "infGlint", "infBreath", "infEq1", "infEq2", "notNum", "backAway", "atNeg", "sq4", "folded", "unfold", "ask", "scan", "slump1", "crouchLook", "act1End", "reachI", "iTo", "wobble", "dizzy", "lookUp2", "floorGo", "getUp2", "iClimb", "laugh2", "wIn", "tiltBack", "pour", "digOut", "infStir",
                      "proofIn", "bow", "glowBad", "iFade", "infGrow", "iPoint", "rule", "rip", "lookEach", "lookRight", "roll", "brace", "sumUp", "zetaUp", "zetaTruth",
                      "harmIn", "infAdvance", "gulpH", "despair", "iIdea", "bounce", "win1", "gulp2", "forge", "eHold", "expUp", "swell", "expLabel", "low", "iToE",
                      "circle", "circleDone", "unitLbl", "fist", "swallow", "drop", "dangle", "theta", "spiral", "standUp", "hush4", "zeroGlow", "lunge", "lunge2",
                      "chokeLbl", "untwist", "cheer4", "roundGo", "together", "lookUp5", "black", "end"],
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
