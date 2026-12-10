#!/usr/bin/env python3
"""Build audio/first_star/story.json: FIRST STAR, timed by real physics.

    python tools/first_star_timeline.py && python tools/build_space_audio.py --episode first_star

Spark sits on a tiny round world under the stars. One star falls out of the
sky and lands beside him; he wants to put it back. He throws it up (it falls
on his head), throws harder (it comes back into his hands), makes a sling
from his goggles (higher, and it nearly lands on him), flings it sideways in
a temper (it goes all the way round the world and hits him from behind),
then runs and slings it at once: fast enough to escape, and it goes home.

Every flight comes from tools/first_star_plans.py (inverse-square gravity,
RK4, sampled at 60 fps); the numbers on screen come from the same plans.
"""

from __future__ import annotations

import json
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import first_star_plans as P  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]

# Where the fallen star's place in the sky is: a direction from the planet's
# centre, degrees clockwise from the top of the world (Spark's home is the top).
SOCKET_DEG = 50.0
S_LAND = 2.0  # where the star lands, arc metres from home
JOG = 3.0  # Spark's jog, m/s
STEP = 0.55  # walking step, m

# The equation v < sqrt(2GM/r), as three tiles on the ground ahead of him:
# centre arc (m), width (m), height (m). Clear of every flight: the sling
# throw lands at 4.9, the orbit passes over at 1.35 m, his faceplant reaches 6.0.
EQ = {"v": (6.6, 0.6, 0.4), "cmp": (7.1, 0.35, 0.3), "gm": (8.35, 0.5, 0.35), "rhs": (9.4, 1.4, 0.6)}
GM_INT = int(round(P.GM))  # 3920 = 2^4 * 5 * 7^2: the block he kicks
assert GM_INT == P.GM
EQ_DROP = 7.0  # they fall from 7 m (out of frame), out of the ring's direction
DIAL = 6.0  # where he stands to turn the v tile like a dial (its left edge is at 6.3)
LEAP_TO = 7.75  # between the < tile (right edge 7.275) and the GM block (left edge 8.1)
TAKEOFF = 5.85  # a step back from the dial: his crouched toes stay clear of the v tile
LEAP = P.leap(LEAP_TO - TAKEOFF, 0.9)
R_JUMP = P.leap(0.0, 0.4)
P_ROW_H = 1.9  # the primes hang in a row 1.9 m up (centres)...
P_DROP_T = round(math.sqrt(2 * (P_ROW_H - 0.1) / P.G_SURF), 4)  # ...and a 7 falls 1.8 m to sit on the ground  # straight up, the star held high: how much does r change?
V_HAND = P.V_RUN * math.hypot(*P.sling_release(0.0, "forward")[0]) / P.R  # the hand rides round with the runner
FORMULA = f"v = v_run + ω·r = {V_HAND:.1f} + {P.V_SLING} = {V_HAND + P.V_SLING:.1f}"
TYPE_CPS = 14.0


def factor(n: int) -> list[int]:
    out, d = [], 2
    while d * d <= n:
        while n % d == 0:
            out.append(d)
            n //= d
        d += 1
    return out + ([n] if n > 1 else [])


PRIMES = factor(GM_INT)  # [2, 2, 2, 2, 5, 7, 7]
assert math.prod(PRIMES) == GM_INT

# The quadratic Spark writes for his hardest throw, as if g were 9.8 all the way up.
QUAD = f"h = {P.OVERHEAD[1]} + {P.V_THROW2:g}t − {P.G_SURF / 2:g}t²"
QUAD_APEX = P.OVERHEAD[1] + P.V_THROW2**2 / (2 * P.G_SURF)  # 5.83 m above the ground
QUAD_TOP = 6.6  # the panel's plot ends at 6.6 m; the real star punches out of it
# "When does it reach the sky?" h = 100 m: 4.9t² − 9t + 98.3 = 0 has no real root.
SKY = 100.0
_c = SKY - P.OVERHEAD[1]
_D = P.V_THROW2**2 - 4 * (P.G_SURF / 2) * _c
assert _D < 0
ASK = [
    f"the sky: h = {SKY:g} m ?",
    f"{P.G_SURF / 2:g}t² − {P.V_THROW2:g}t + {_c:g} = 0",
    f"D = {P.V_THROW2**2:g} − {4 * P.G_SURF / 2 * _c:.1f} = {_D:.1f}",
    f"t = {P.V_THROW2 / P.G_SURF:.2f} ± {math.sqrt(-_D) / P.G_SURF:.2f}i s",
]
ASK_CPS = 22.0

# Riemann's rearrangement: 1 − 1/2 + 1/3 − ... = ln 2, but p positive terms then
# q negative terms, forever, sums to ln 2 + ½ ln(p/q). Same numbers, any sum.
def rearranged(p_: int, q_: int, n: int) -> list[int]:
    """The first n terms (as signed denominators: +1, -2, +3...) of the p,q arrangement."""
    out, odd, even = [], 1, 2
    while len(out) < n:
        for _ in range(p_):
            out.append(odd)
            odd += 2
        for _ in range(q_):
            out.append(-even)
            even += 2
    return out[:n]


def series_sum(p_: int, q_: int) -> float:
    return math.log(2) + 0.5 * math.log(p_ / q_)


SER_STEPS = [(1, 1), (2, 1), (1, 2), (3, 1), (1, 4), (4, 1), (1, 3), (1, 1)]
for _p, _q in SER_STEPS:  # the formula agrees with a long partial sum
    terms = rearranged(_p, _q, 200000 * (_p + _q))
    assert abs(sum(1 / t for t in terms) - series_sum(_p, _q)) < 2e-3, (_p, _q)
SERIES = [{"p": p_, "q": q_, "terms": rearranged(p_, q_, 6), "sum": round(series_sum(p_, q_), 4)} for p_, q_ in SER_STEPS]

# The integral: g = GM/r² runs out forever, but the area under it is finite.
R0 = math.hypot(*P.sling_release(0.0, "forward")[0])  # the running release radius
AREA = P.GM / R0  # ∫ from r0 to ∞ of GM/r² dr = GM/r0 = 183.6 m²/s²
TAIL = [300, 1000, 3000, 10000, 100000]  # r (m) for the creeping tail of the count
RESULT = f"½v² = GM/r = {AREA:.1f}  →  v = √{2 * AREA:.1f} = {math.sqrt(2 * AREA):.1f} m/s"


def solve_escape_arc() -> float:
    """The release point whose escape path heads out towards the socket."""

    def heading(s: float) -> float:
        fl, _ = P.sling_escape(0.0, s)
        x, y = fl.path[-1]
        cy = P.FLOOR + P.R * P.PX
        return math.degrees(math.atan2(x, cy - y))

    lo, hi = -40.0, -20.0  # heading rises with s
    for _ in range(40):
        mid = (lo + hi) / 2
        if heading(mid) < SOCKET_DEG:
            lo = mid
        else:
            hi = mid
    return round((lo + hi) / 2, 3)


def main() -> None:
    E: dict[str, float] = {}
    S: list[dict] = []
    F: dict[str, dict] = {}
    spots: dict[str, float] = {}

    def ev(name: str, t: float) -> float:
        assert name not in E, f"cue {name} is defined twice"
        E[name] = round(t, 4)
        return E[name]

    def sfx(kind: str, at: str, **kw) -> None:
        S.append({"type": kind, "at": at, **kw})

    def flight(fl: P.Flight, prefix: str, names: dict[str, str] | None = None) -> None:
        """Register a flight: an event and a sound for every contact."""
        F[fl.name] = fl.to_json()
        names = names or {}
        n = 0
        for e in fl.events:
            k = e["kind"]
            if k == "ground":
                key = names.get(f"ground{n}", f"{prefix}_drop{n}")
                n += 1
                ev(key, e["t"])
                g = min(1.0, 0.25 + e["speed"] / 10)
                sfx("thud", key, gain=round(g, 2))
                if e["speed"] > 2:
                    sfx("tink", key, gain=round(0.25 * g, 2))
            elif k in ("head", "catch", "apex", "rest"):
                key = names.get(k)
                if key:
                    ev(key, e["t"])

    def walk_time(dist: float, speed: float = 1.4) -> float:
        return max(0.35, abs(dist) / speed)

    # ---------------------------------------------------------------- opening
    ev("open", 0.0)
    ev("gaze0", 0.8)
    ev("flare", 2.2)
    sfx("shimmer", "flare", length=1.2, gain=0.35)
    fall = P.opening_fall(E["flare"] + 0.5, S_LAND)
    ev("fall", fall.t0)
    sfx("whistle", "fall", length=round(fall.at("ground")["t"] - fall.t0, 3), gain=0.55)
    flight(fall, "fall", {"ground0": "land", "rest": "rest0"})
    sfx("boom", "land", gain=0.35)
    ev("startle", E["land"] + 0.02)
    ev("stand1", E["rest0"] + 0.5)
    s1 = P.arc_of(fall.rest) - 0.45  # Spark stands with the star 0.45 m in front of his feet
    spots["home"] = 0.0
    spots["s1"] = s1
    ev("walk1", E["stand1"] + 0.6)
    ev("arrive1", E["walk1"] + walk_time(s1))
    ev("pick1", E["arrive1"] + 0.45)
    sfx("tink", "pick1", gain=0.5)
    ev("rise1", E["pick1"] + 0.35)
    ev("admire", E["rise1"] + 0.3)
    ev("gazeUp", E["admire"] + 1.2)
    ev("title", E["gazeUp"] + 1.4)
    sfx("ding", "title", gain=0.5)
    ev("titleOut", E["title"] + 2.6)

    # ---------------------------------------------------- try 1: a lob, bonk
    ev("wind1", E["titleOut"] + 0.5)
    t1 = P.throw_up("throw1", E["wind1"] + 0.4, s1, P.V_THROW1, hit_head=True, catch=False)
    ev("throw1", t1.t0)
    sfx("whoosh", "throw1", gain=0.25)
    flight(t1, "t1", {"head": "bonk1", "apex": "apex1", "rest": "rest1"})
    sfx("thud", "bonk1", gain=0.7)
    sfx("tink", "bonk1", gain=1.0)
    sfx("crash", "bonk1", gain=0.35)
    sfx("oof", "bonk1", offset=0.05, gain=0.9)
    ev("rub1", E["bonk1"] + 0.6)
    ev("lblGravity", E["rest1"] + 0.3)
    sfx("pop", "lblGravity", gain=0.3)
    s2 = P.arc_of(t1.rest) - 0.45
    spots["s2"] = s2

    # ------------------- the equation falls out of the empty ring, a tile at a time
    # v < sqrt(2GM/r): his speed is less than escape speed, so it comes back.
    ev("eqGlint", E["lblGravity"] + 1.0)
    sfx("shimmer", "eqGlint", length=1.0, gain=0.35)
    for i, (k, (sx, w, h)) in enumerate(EQ.items()):
        tl = P.tile_drop(f"tile_{k}", E["eqGlint"] + 0.5 + 0.3 * i, sx, h, EQ_DROP)
        F[tl.name] = tl.to_json()
        g = tl.at("ground")
        ev(f"eqLand{i}", g["t"])
        sfx("thud", f"eqLand{i}", gain=round(0.6 + 0.15 * i, 2))
        sfx("crash", f"eqLand{i}", gain=round(0.2 + 0.1 * i, 2))
    ev("eqLook", E["eqLand0"] + 0.15)
    ev("eqRed", E["eqLand3"] + 0.45)  # the comparator lights: red
    sfx("buzz", "eqRed", gain=0.45)
    ev("eqRead", E["eqRed"] + 0.4)

    # ------------------------------------------- try 2: harder, it comes back
    ev("walk2", max(E["eqRead"] + 1.6, E["rub1"] + 1.6))
    ev("arrive2", E["walk2"] + walk_time(s2 - s1))
    ev("pick2", E["arrive2"] + 0.45)
    sfx("tink", "pick2", gain=0.45)
    ev("rise2", E["pick2"] + 0.35)
    # ---- he plays with the equation: turn v up like a dial, 5, 6, 7, 8, 9...
    ev("toEq", E["rise2"] + 0.3)
    ev("arriveEq", E["toEq"] + walk_time(DIAL - s2))
    ev("grabDial", E["arriveEq"] + 0.4)
    sfx("click", "grabDial", gain=0.45)
    for i in range(4):
        ev(f"dial{i}", E["grabDial"] + 0.45 + 0.42 * i)
        sfx("ratchet", f"dial{i}", gain=0.5)
    ev("strain", E["dial3"] + 0.5)  # ... 10? It won't go: 9 m/s is his arm's limit
    sfx("grind", "strain", length=0.7, gain=0.3)
    ev("snap", E["strain"] + 0.8)
    sfx("boing", "snap", gain=0.5)
    ev("tiptoe", E["snap"] + 1.0)  # the other parameter: r. Up on his toes, the star held high
    ev("rJump", E["tiptoe"] + 0.5)  # ...and a jump: r grows by 0.4 m at the top
    sfx("whoosh", "rJump", gain=0.15)
    ev("rLand", E["rJump"] + R_JUMP["T"])
    sfx("thud", "rLand", gain=0.4)
    ev("tiptoeDown", E["rLand"] + 0.6)
    sfx("tick", "tiptoeDown", offset=0.15, gain=0.4)
    ev("shrug1", E["tiptoeDown"] + 0.6)
    ev("back2", E["shrug1"] + 0.8)
    ev("arriveBack2", E["back2"] + walk_time(DIAL - s2))
    # ---- the quadratic: what his hardest throw should do (if g stayed 9.8).
    ev("quadIn", E["arriveBack2"] + 0.3)
    sfx("pop", "quadIn", gain=0.3)
    for i, ch in enumerate(QUAD):
        if ch != " ":
            sfx("key", "quadIn", offset=round(0.3 + i / 16, 3), gain=0.3)
    ev("lookUp2", E["quadIn"] + 0.3 + len(QUAD) / 16 + 0.7)
    ev("wind2", E["lookUp2"] + 1.0)
    t2 = P.throw_up("throw2", E["wind2"] + 0.55, s2, P.V_THROW2, hit_head=False, catch=True)
    ev("throw2", t2.t0)
    sfx("whoosh", "throw2", gain=0.35)
    flight(t2, "t2", {"apex": "apex2", "catch": "catch2"})
    sfx("thud", "catch2", gain=0.45)
    sfx("tink", "catch2", gain=0.4)
    # The real star punches straight through the quadratic's apex: up there g is weaker.
    cy = P.FLOOR + P.R * P.PX
    hts = [math.hypot(x, y - cy) / P.PX - P.R for x, y in t2.path]
    ev("quadPass", t2.t0 + next(i for i, h in enumerate(hts) if h >= QUAD_APEX) / P.FPS)
    sfx("glitch", "quadPass", gain=0.3)
    ev("quadBurst", t2.t0 + next(i for i, h in enumerate(hts) if h >= QUAD_TOP) / P.FPS)
    sfx("crack", "quadBurst", gain=0.5)
    sfx("boing", "quadBurst", gain=0.35)
    g_top = P.G_SURF * (P.R / (P.R + t2.at("apex")["h"])) ** 2
    ev("lblRise2", E["apex2"] + 0.1)
    sfx("pop", "lblRise2", gain=0.3)
    ev("proud2", E["catch2"] + 0.4)
    sfx("laugh", "proud2", seed=3, gain=0.5)
    # ---- "so when does it reach the sky?" The quadratic answers: never. Imaginary.
    ev("quadAsk", E["proud2"] + 1.4)
    t = E["quadAsk"]
    for line in ASK:
        for i, ch in enumerate(line):
            if ch != " ":
                sfx("key", "quadAsk", offset=round(t - E["quadAsk"] + i / ASK_CPS, 3), gain=0.25)
        t += len(line) / ASK_CPS + 0.3
    ev("iPop", t + 0.3)  # the i jumps out of the answer...
    sfx("pop", "iPop", gain=0.4)
    for k in range(4):  # ... and multiplies him by i: a quarter turn each time. i, -1, -i, 1.
        ev(f"iHit{k}", E["iPop"] + 0.55 + 0.8 * k)
        sfx("boing", f"iHit{k}", gain=0.45)
        sfx("zap", f"iHit{k}", gain=0.2)
    ev("iLand", E["iHit3"] + 0.35)
    sfx("thud", "iLand", gain=0.5)
    ev("dizzy", E["iLand"] + 0.4)

    # ------------------------------------------------- he fights the equation
    ev("walkF", E["dizzy"] + 1.4)
    ev("arriveF", E["walkF"] + walk_time(TAKEOFF - s2))
    ev("hopGo", E["arriveF"] + 0.45)
    sfx("whoosh", "hopGo", gain=0.2)
    ev("hopLand", E["hopGo"] + LEAP["T"])
    sfx("thud", "hopLand", gain=0.5)
    # GM itself: he kicks the 3920 block and it bursts into its primes...
    ev("kick", E["hopLand"] + 0.95)
    sfx("thud", "kick", gain=0.9)
    sfx("crack", "kick", gain=0.6)
    sfx("shatter", "kick", gain=0.4)
    ev("pRow", E["kick"] + 0.55)
    sfx("pop", "pRow", gain=0.35)
    ev("cheer", E["kick"] + 0.8)
    sfx("laugh", "cheer", seed=9, gain=0.6)
    # ... one 7 drops in front of him; he stamps on it to break it further. A prime won't break.
    ev("pDrop", E["cheer"] + 1.4)
    ev("pLand", E["pDrop"] + P_DROP_T)
    sfx("thud", "pLand", gain=0.45)
    sfx("tink", "pLand", gain=0.4)
    ev("stomp", E["pLand"] + 0.75)
    sfx("thud", "stomp", gain=0.9)
    sfx("crash", "stomp", gain=0.25)
    sfx("oof", "stomp", offset=0.12, gain=0.9)
    for i in range(3):
        ev(f"hop{i}", E["stomp"] + 0.45 + 0.32 * i)  # hopping, holding his foot
        sfx("thud", f"hop{i}", gain=0.25)
    # The primes fly home: 2·2·2·2·5·7·7 is still 3920. Nothing changed.
    ev("refuse", E["hop2"] + 0.5)
    sfx("whoosh", "refuse", gain=0.3)
    ev("fused", E["refuse"] + 0.6)
    sfx("tink", "fused", gain=0.8)
    sfx("ratchet", "fused", gain=0.5)
    ev("lblPrime", E["fused"] + 0.25)
    sfx("pop", "lblPrime", gain=0.3)
    ev("slump", E["fused"] + 1.0)
    ev("hopBack", E["slump"] + 1.6)
    sfx("whoosh", "hopBack", gain=0.2)
    ev("hopBackLand", E["hopBack"] + LEAP["T"])
    sfx("thud", "hopBackLand", gain=0.5)
    ev("walkBack", E["hopBackLand"] + 0.35)
    ev("arriveB", E["walkBack"] + walk_time(TAKEOFF - s2))

    # ------------------------------------- try 3: the goggles become a sling
    ev("think", E["arriveB"] + 0.6)
    ev("goggles", E["think"] + 1.3)
    sfx("click", "goggles", gain=0.3)  # his fingers find the goggles
    ev("strapOff", E["goggles"] + 0.6)
    sfx("click", "strapOff", gain=0.5)
    ev("tie", E["strapOff"] + 0.9)
    sfx("ratchet", "tie", gain=0.5)
    ev("spin1", E["tie"] + 0.8)
    SPIN = 1.4
    sfx("spin", "spin1", length=SPIN, gain=0.45)
    sl1 = P.sling_up(E["spin1"] + SPIN, s2)
    ev("sling1", sl1.t0)
    sfx("whoosh", "sling1", gain=0.5)
    flight(sl1, "sl1", {"apex": "apex3", "ground0": "crater"})
    sfx("boom", "crater", gain=0.8)
    sfx("crash", "crater", gain=0.9)
    down = sl1.at("ground")["t"] - sl1.at("apex")["t"]
    sfx("whistle", "crater", offset=-round(min(2.5, down), 3), length=round(min(2.5, down), 3), gain=0.6)
    sfx("crack", "crater", gain=0.5)
    ev("eqV3", E["sling1"] + 0.3)
    sfx("tick", "eqV3", gain=0.4)
    ev("lblSling", E["sling1"] + 0.5)
    sfx("pop", "lblSling", gain=0.3)
    ev("lblApex3", E["apex3"] + 0.1)
    sfx("pop", "lblApex3", gain=0.3)
    ev("flinch", E["crater"] - 0.45)
    ev("butt", E["crater"] + 0.18)
    sfx("oof", "butt", gain=0.8)
    sfx("thud", "butt", gain=0.4)

    # ----------------------------------------------------- the low point
    ev("eqNo3", E["butt"] + 0.7)  # 13.5 < 19.4: still no
    sfx("buzz", "eqNo3", gain=0.5)
    ev("sigh1", E["eqNo3"] + 0.9)
    sfx("sigh", "sigh1", length=1.8, gain=0.9)
    ev("stand3", E["sigh1"] + 2.2)
    s3 = P.arc_of(sl1.rest) - 0.45
    spots["s3"] = s3
    # ---- the low point: he toys with a series. Move one term, the sum goes anywhere.
    spots["ser"] = s2 - 0.25  # where the crater knocked him
    ev("serIn", E["stand3"] + 0.7)
    sfx("shimmer", "serIn", length=0.8, gain=0.3)
    ev("serFlick1", E["serIn"] + 2.0)
    sfx("whoosh", "serFlick1", gain=0.2)
    ev("serSum1", E["serFlick1"] + 0.6)
    sfx("blip", "serSum1", gain=0.4)
    ev("serWow", E["serSum1"] + 0.3)
    ev("serFlick2", E["serWow"] + 1.3)
    sfx("whoosh", "serFlick2", gain=0.2)
    ev("serSum2", E["serFlick2"] + 0.6)
    sfx("blip", "serSum2", gain=0.4)
    for k in range(4):  # it goes everywhere
        ev(f"serSlap{k}", E["serSum2"] + 0.9 + 0.34 * k)
        sfx("blip", f"serSlap{k}", gain=0.4)
        sfx("glitch", f"serSlap{k}", gain=0.15)
    ev("serReset", E["serSlap3"] + 0.7)
    sfx("thud", "serReset", gain=0.45)
    ev("lblRiemann", E["serReset"] + 0.4)
    sfx("pop", "lblRiemann", gain=0.3)
    ev("serBack", E["serReset"] + 1.0)
    ev("walk3", E["serBack"] + 2.6)
    ev("arrive3", E["walk3"] + walk_time(s3 - spots["ser"] + 0.5))
    ev("pick3", E["arrive3"] + 0.45)
    sfx("tink", "pick3", gain=0.4)
    ev("rise3", E["pick3"] + 0.35)
    ev("huff", E["rise3"] + 0.4)
    sfx("thud", "huff", gain=0.3)
    ev("spin2", E["huff"] + 0.8)
    sfx("spin", "spin2", length=SPIN, gain=0.45)

    # ------------------------------------- sideways: round the world, bonk
    orb = P.sling_orbit(E["spin2"] + SPIN, s3)
    ev("sling2", orb.t0)
    ev("eqV4", E["sling2"] + 0.3)
    sfx("tick", "eqV4", gain=0.35)
    sfx("whoosh", "sling2", gain=0.5)
    flight(orb, "orb", {"head": "bonk2", "rest": "rest2"})
    sfx("thud", "bonk2", gain=0.9)
    sfx("tink", "bonk2", gain=1.0)
    sfx("crash", "bonk2", gain=0.45)
    sfx("oof", "bonk2", offset=0.05, gain=1.0)
    ev("puzzled", E["sling2"] + 1.6)
    ev("pullOut", E["sling2"] + 2.6)
    sfx("riser", "pullOut", length=2.4, gain=0.25)
    ev("lblOrbit", E["pullOut"] + 2.9)
    sfx("pop", "lblOrbit", gain=0.3)
    ev("pushIn", E["bonk2"] - 2.6)
    ev("faceplant", E["bonk2"] + 0.4)
    sfx("thud", "faceplant", gain=0.6)

    # ------------------------------ he laughs; the idea; the long way round
    ev("upLaugh", max(E["faceplant"] + 1.4, E["rest2"] + 0.3))
    sfx("laugh", "upLaugh", offset=0.3, seed=7, gain=0.8)
    ev("stand4", E["upLaugh"] + 2.0)
    s4 = P.arc_of(orb.rest) + 0.45  # facing left now: the star is in front, at lower arc
    spots["s4"] = s4
    # ---- the breakthrough, in front of the equation: running AND slinging.
    ev("eqStare", E["stand4"] + 0.55)
    # ---- the integral: the pull of his world, g = GM/r², all the way out to infinity.
    ev("intIn", E["eqStare"] + 1.3)
    sfx("shimmer", "intIn", length=1.0, gain=0.3)
    ev("intRun", E["intIn"] + 1.9)  # he runs on the spot; each step paints more area
    for i in range(6):
        sfx("thud", "intRun", offset=round(0.2 * i, 2), gain=0.15)
        sfx("tick", "intRun", offset=round(0.2 * i, 2), gain=0.25)
    ev("intTail", E["intRun"] + 1.3)  # faster, faster: the curve goes on forever...
    for i in range(10):
        sfx("thud", "intTail", offset=round(0.12 * i, 2), gain=0.15)
        if i < len(TAIL):
            sfx("tick", "intTail", offset=round(0.24 * i, 2), gain=0.25)
    ev("intStall", E["intTail"] + 1.25)  # ...and the area stops growing: 183.6
    sfx("sigh", "intStall", length=1.0, gain=0.5)
    ev("intResult", E["intStall"] + 1.0)
    for i, ch in enumerate(RESULT):
        if ch != " ":
            sfx("key", "intResult", offset=round(i / TYPE_CPS, 3), gain=0.3)
    ev("lblIntegral", E["intResult"] + len(RESULT) / TYPE_CPS + 0.2)
    sfx("pop", "lblIntegral", gain=0.3)
    ev("lookBack", E["lblIntegral"] + 1.4)
    ev("eqType", E["lookBack"] + 1.4)
    for i, ch in enumerate(FORMULA):
        if ch != " ":
            sfx("key", "eqType", offset=round(i / TYPE_CPS, 3), gain=0.35)
    ev("eqFlip", E["eqType"] + len(FORMULA) / TYPE_CPS + 0.5)
    sfx("ding", "eqFlip", gain=0.55)
    sfx("oneup", "eqFlip", offset=0.1, gain=0.35)
    ev("fist", E["eqFlip"] + 0.4)
    sfx("laugh", "fist", seed=5, gain=0.5)
    ev("jog1", E["fist"] + 1.2)
    ev("arrive4", E["jog1"] + abs(s4 - s3) / JOG)
    ev("pick4", E["arrive4"] + 0.45)
    sfx("tink", "pick4", gain=0.4)
    ev("rise4", E["pick4"] + 0.35)
    ev("gazeSky", E["rise4"] + 0.4)
    ev("idea", E["gazeSky"] + 1.5)
    ev("jog2", E["idea"] + 0.8)

    # ---- the run: release far round the world, so the escape heads home
    s_rel = solve_escape_arc()
    A_RUN = 6.0
    d_acc = P.V_RUN**2 / (2 * A_RUN)
    s_go = s_rel - d_acc - 1.6
    spots["sRelease"] = s_rel
    spots["sGo"] = s_go
    # Ellipsis: one jog on screen, a cut, and Spark arriving at the far side.
    ev("cutWide", E["jog2"] + 1.4)
    s_cut = s_go + 2.5  # after the cut he jogs the last 2.5 m to the start, then turns round
    spots["sCut"] = s_cut
    ev("arriveStart", E["cutWide"] + 2.5 / JOG)
    ev("turnRun", E["arriveStart"] + 0.35)
    ev("set", E["turnRun"] + 0.6)
    ev("go", E["set"] + 2.3)
    sfx("thud", "go", gain=0.4)
    run = P.run_plan(s_go, E["go"], s_rel)
    esc, v_hand = P.sling_escape(run["release"], s_rel)
    ev("spin3", E["go"] + 0.1)
    sfx("spin", "spin3", length=round(run["release"] - E["spin3"], 3), gain=0.55)
    ev("sling3", run["release"])
    sfx("whoosh", "sling3", gain=0.7)
    sfx("boom", "sling3", gain=0.5)
    F["escape"] = esc.to_json()
    assert abs(v_hand - V_HAND) < 1e-9, "the typed formula uses the same hand speed as the escape"
    ev("stopRun", run["stop"])
    sfx("screech", "sling3", offset=0.05, length=round(run["stop"] - run["release"], 3), gain=0.25)
    ev("lblRun", E["sling3"] + 0.7)
    sfx("pop", "lblRun", gain=0.3)
    ev("pullOut2", E["sling3"] + 0.3)
    ev("lblEscape", E["sling3"] + 3.4)
    sfx("pop", "lblEscape", gain=0.3)
    ev("recede", E["sling3"] + 6.0)
    ev("starHome", E["recede"] + 2.6)
    sfx("ding", "starHome", gain=0.6)
    sfx("shimmer", "starHome", length=2.5, gain=0.45)
    sfx("laugh", "starHome", offset=0.6, seed=11, gain=0.6)
    spots["sStop"] = run["sStop"]

    # ------------------------------------------------- bookend, open loop
    ev("pushEnd", E["starHome"] + 2.0)
    ev("sitEnd", E["pushEnd"] + 0.6)
    ev("bareHead", E["sitEnd"] + 2.0)
    ev("shrug", E["bareHead"] + 1.0)
    ev("wink", E["shrug"] + 1.2)
    sfx("tink", "wink", gain=0.4)
    ev("flare2", E["wink"] + 1.6)
    sfx("shimmer", "flare2", length=1.0, gain=0.35)
    ev("fall2", E["flare2"] + 0.6)
    sfx("whistle", "fall2", length=1.3, gain=0.55)
    ev("uhOh", E["fall2"] + 0.5)
    ev("end", E["fall2"] + 1.3)
    duration = round(E["end"] + 1.2, 1)

    # ---- Sound design pass: blades, clocks and rising beds (the reference
    # reels' grammar, in our own synthesis). A bed rises into each big hit
    # and cuts on it; clocks tick while he thinks or the maths runs; fast
    # moves swish; the decisive "draw" moments ring like a blade.
    def span(a: str, b: str) -> float:
        return round(E[b] - E[a], 3)

    # The primes fight: a bed from the walk-in, cut dead on the kick.
    sfx("swish", "hopGo", gain=0.5)
    sfx("clang", "kick", gain=0.45)
    sfx("swish", "refuse", gain=0.35)
    # The i hits: each quarter turn swishes round.
    for k in range(4):
        sfx("swish", f"iHit{k}", offset=-0.12, gain=0.4)
    # He thinks: a clock; the goggles come off like a blade drawn.
    sfx("ticking", "think", length=span("think", "goggles"), rate=2.0, gain=0.5)
    sfx("shing", "strapOff", gain=0.4)
    # Try 3 winds up: a short bed from the tie into the sling.
    # Riemann: every slap is a swish; the sweep back rings once.
    for k in range(4):
        sfx("swish", f"serSlap{k}", offset=-0.1, gain=0.4)
    sfx("clang", "serReset", gain=0.22)
    # The integral: a bed under the run to infinity, cut where it stalls.
    sfx("ticking", "lookBack", length=span("lookBack", "eqType"), rate=2.5, gain=0.45)
    # The flip: the inequality turns like a drawn blade.
    sfx("shing", "eqFlip", gain=0.55)
    # The climax: wide shot to GO, bed and a clock that runs away, both cut on GO.
    # Both stop as the half-second silence before GO starts: the drop, then GO.
    sfx("ticking", "set", length=round(span("set", "go") - 0.5, 3), rate=3.0, rate1=11.0, gain=0.55)
    sfx("swish", "go", gain=0.6)

    # ---- The score: one bed that follows the action (no melody). Levels
    # per stretch of story, swells into the big hits that cut on them, dips
    # after them, and a thump of the pulse on every action cue.
    bed_keys = [
        (0, 0.12), (E["fall"], 0.3), (E["land"], 0.35), (E["titleOut"], 0.22),   # night: the star falls
        (E["eqGlint"], 0.32), (E["strain"], 0.45), (E["shrug1"], 0.25),          # the tiles, the dial
        (E["quadIn"], 0.3), (E["throw2"], 0.45), (E["proud2"], 0.3),             # the quadratic
        (E["quadAsk"], 0.35), (E["iHit3"], 0.55), (E["dizzy"], 0.25),            # i
        (E["walkF"], 0.4), (E["kick"], 0.6), (E["stomp"], 0.5), (E["slump"], 0.2), (E["walkBack"], 0.25),
        (E["think"], 0.3), (E["sling1"], 0.55), (E["apex3"], 0.45),              # the sling
        (E["crater"], 0.5), (E["sigh1"], 0.12), (E["serIn"], 0.2),               # the low point
        (E["serFlick1"], 0.35), (E["serSlap3"], 0.6), (E["serBack"], 0.2),       # Riemann chaos
        (E["spin2"], 0.35), (E["sling2"], 0.4), (E["pullOut"], 0.3), (E["bonk2"], 0.4), (E["upLaugh"], 0.2),
        (E["eqStare"], 0.25), (E["intResult"], 0.35), (E["eqFlip"], 0.5), (E["fist"], 0.55),
        (E["jog1"], 0.45), (E["gazeSky"], 0.3), (E["jog2"], 0.45), (E["cutWide"], 0.4),
        (E["go"], 0.75), (E["stopRun"], 0.65), (E["lblEscape"], 0.55), (E["starHome"], 0.4),
        (E["pushEnd"], 0.2), (E["flare2"], 0.3), (duration - 1.5, 0.15), (duration, 0.0),
    ]
    bed_swells = [
        (E["throw1"], E["bonk1"]),          # the lob comes back down
        (E["iPop"], E["iLand"]),            # the i's spin him round
        (E["walkF"], E["kick"]),            # into the kick
        (E["tie"], E["sling1"]),            # wind-up to the sling
        (E["apex3"], E["crater"]),          # the star comes down on him
        (E["serFlick2"], E["serReset"]),    # the series goes wild
        (E["intIn"], E["intStall"]),        # the run to infinity
        (E["cutWide"], E["go"] - 0.5),      # into the silence before GO
        (E["pushIn"], E["bonk2"]),          # the orbit comes round to his head
        (E["sling3"], E["stopRun"]),        # the escape run
    ]
    in_swell = lambda t: any(a <= t <= b for a, b in bed_swells)
    big = ["land", "bonk1", "kick", "stomp", "crater", "bonk2", "serReset", "go", "starHome"]
    bed_dips = [(E[k], 0.75 if k in ("crater", "kick", "bonk1", "bonk2") else 0.5) for k in big]
    # Roots (Hz): A for home, G for the fight, E low for the low point, B for the run.
    bed_roots = [(0, 55.0), (E["walkF"], 49.0), (E["hopBack"], 52.0), (E["crater"], 41.2),
                 (E["sling2"], 55.0), (E["cutWide"], 49.0), (E["go"], 61.7), (E["starHome"], 55.0)]
    hits = set(["eqLand", "kick", "hopLand", "hopBackLand", "rLand", "hop0", "hop1", "hop2", "iHit", "iLand", "pLand", "stomp", "fused", "serReset", "quadBurst", "dial", "grabDial", "snap", "eqFlip", "land", "fall_", "pick", "bonk", "t1_", "catch2", "strapOff", "tie", "crater", "sl1_", "butt", "orb_", "faceplant", "starHome", "go", "sling", "throw", "huff", "lbl"])
    bed_accents = [(t, 0.9 if any(k.startswith(h) for h in hits) else 0.4) for k, t in E.items() if 0 < t < duration and in_swell(t)]

    # One continuous score: every stretch of the film has music under it.
    M = [
        {"section": "night", "from": 0, "to": E["titleOut"]},
        {"section": "tinker", "from": E["titleOut"], "to": E["walkF"]},
        {"section": "fight", "from": E["walkF"], "to": E["hopBack"]},
        {"section": "build", "from": E["hopBack"], "to": E["crater"]},
        {"section": "hush", "from": E["crater"], "to": E["sling2"]},
        {"section": "wonder", "from": E["sling2"], "to": E["bonk2"]},
        {"section": "tinker2", "from": E["bonk2"], "to": E["set"]},
        {"section": "standoff", "from": E["set"], "to": E["go"]},
        {"section": "grow", "from": E["go"], "to": E["starHome"]},
        {"section": "resolve", "from": E["starHome"], "to": duration},
    ]
    impacts = ["eqLand", "kick", "hopLand", "hopBackLand", "rLand", "hop0", "hop1", "hop2", "iHit", "iLand", "pLand", "stomp", "fused", "serReset", "quadBurst", "dial", "grabDial", "snap", "eqFlip", "land", "fall_", "pick", "bonk", "t1_", "catch2", "strapOff", "tie", "crater", "sl1_", "butt", "orb_", "faceplant", "starHome", "go", "sling", "throw", "huff", "lbl"]
    story = {
        "title": "First Star",
        "bpm": 96,
        "sampleRate": 48000,
        "duration": duration,
        "voices": {},
        "lines": [],
        "events": E,
        "sfx": S,
        "music": M,
        "bed": {"swells": bed_swells, "roots": bed_roots, "accents": bed_accents},
        "musicGain": 2.2,
        "musicLowpass": 4000,
        # The sound owns the two bonks and the crater.
        "musicDuck": [[E["bonk1"] - 0.05, E["bonk1"] + 0.6, -8], [E["crater"] - 0.05, E["crater"] + 1.0, -8], [E["bonk2"] - 0.05, E["bonk2"] + 0.8, -8]],
        "melody": {
            "night": {"wave": "bell", "gain": 0.45},
            "tinker": {"wave": "bell", "gain": 0.5},
            "fight": {"wave": "bell", "gain": 0.45},
            "build": {"wave": "bell", "gain": 0.5},
            "hush": {"wave": "bell", "gain": 0.35},
            "wonder": {"wave": "bell", "gain": 0.5},
            "tinker2": {"wave": "bell", "gain": 0.5},
            "standoff": {"wave": "bell", "gain": 0.4},
            "grow": {"wave": "bell", "gain": 0.55},
            "resolve": {"wave": "bell", "gain": 0.55},
        },
        # S6: near-silence before the run, and before the escape lands home.
        "silences": [{"from": E["go"] - 0.5, "to": E["go"]}],
        "physics": {
            "px": P.PX,
            "floor": P.FLOOR,
            "R": P.R,
            "g": P.G_SURF,
            "GM": P.GM,
            "starR": P.STAR_R,
            "headC": P.HEAD_C,
            "headR": P.HEAD_R,
            "overhead": P.OVERHEAD,
            "slingC": P.SLING_C,
            "slingL": P.SLING_L,
            "vThrow1": P.V_THROW1,
            "vThrow2": P.V_THROW2,
            "vSling": P.V_SLING,
            "omega": round(P.V_SLING / P.SLING_L, 3),
            "vRun": P.V_RUN,
            "vHand": round(v_hand, 3),
            "vEscape": round(P.V_SLING + v_hand, 3),
            "vEsc": round(P.v_esc(math.hypot(*P.sling_release(s_rel, "forward")[0])), 3),
            "vCirc": round(P.v_circ(math.hypot(*P.sling_release(s3, "forward")[0])), 3),
            "socketDeg": SOCKET_DEG,
            "spin": SPIN,
            "jog": JOG,
            "spots": spots,
            "run": run,
            "rise1": t1.at("apex")["rise"],
            "rise2": t2.at("apex")["rise"],
            "rise3": sl1.at("apex")["rise"],
            "lap": round(E["bonk2"] - E["sling2"], 3),
        },
        "flights": F,
        "equation": {
            "tiles": {k: {"s": v[0], "w": v[1], "h": v[2]} for k, v in EQ.items()},
            "dial": DIAL,
            "leapTo": LEAP_TO,
            "takeoff": TAKEOFF,
            "leap": LEAP,
            "rJump": R_JUMP,
            "vEscThrow": round(P.v_esc(P.R + P.OVERHEAD[1]), 3),
            "vEscSlingUp": round(P.v_esc(math.hypot(*P.sling_release(s2, "up")[0])), 3),
            "formula": FORMULA,
            "primes": PRIMES,
            "gm": GM_INT,
            "quad": QUAD,
            "quadApex": round(QUAD_APEX, 3),
            "quadTop": QUAD_TOP,
            "gTop": round(g_top, 2),
            "ask": ASK,
            "askCps": ASK_CPS,
            "series": SERIES,
            "r0": round(R0, 4),
            "area": round(AREA, 3),
            "tail": TAIL,
            "result": RESULT,
            "pDropT": P_DROP_T,
            "pRowH": P_ROW_H,
            "typeCps": TYPE_CPS,
        },
        "audit": {
            "impacts": impacts,
            "holds": ["open", "gaze0", "admire", "gazeUp", "title", "titleOut", "rub1", "eqRead", "strain", "tiptoe", "shrug1", "quadIn", "proud2", "quadAsk", "dizzy", "cheer", "slump", "think", "sigh1", "stand3", "serIn", "serWow", "serBack", "puzzled", "pullOut", "lblOrbit", "upLaugh", "eqStare", "intIn", "intStall", "intResult", "lblIntegral", "lookBack", "eqType", "eqFlip", "fist", "gazeSky", "idea", "set", "recede", "starHome", "pushEnd", "sitEnd", "bareHead", "shrug", "wink", "end"],
            "declared": [[0, 2.0, "fade in on the night sky"], [E["cutWide"] - 0.1, E["cutWide"] + 0.2, "cut to the far side of the world"], [E["pushEnd"] - 0.1, E["pushEnd"] + 0.2, "cut home"], [E["pullOut"], E["pullOut"] + 1.6, "orbit pull-out: the planet fills the lower frame while the camera backs away"]],
        },
    }
    plans = {"throw1": t1, "throw2": t2, "sling1": sl1, "orbit": orb, "escape": esc, "sSling1": s2, "sEscape": s_rel, "vEscape": P.V_SLING + v_hand}
    P.check(plans)
    out = ROOT / "audio/first_star"
    out.mkdir(parents=True, exist_ok=True)
    (out / "story.json").write_text(json.dumps(story, indent=1) + "\n")
    print(P.summary(plans))
    print(f"spots {spots}")
    print(f"{len(E)} events, {len(S)} sounds, {len(F)} flights, {duration} s")


if __name__ == "__main__":
    main()
