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
EQ = {"v": (6.6, 0.6, 0.4), "cmp": (7.1, 0.35, 0.3), "rhs": (8.95, 1.4, 0.6)}
EQ_DROP = 7.0  # they fall from 7 m (out of frame), out of the ring's direction
DIAL = 6.0  # where he stands to turn the v tile like a dial (its left edge is at 6.3)
LEAP_TO = 7.9  # between the < tile (right edge 7.275) and the sqrt block (left edge 8.25)
TAKEOFF = 5.85  # a step back from the dial: his crouched toes stay clear of the v tile
LEAP = P.leap(LEAP_TO - TAKEOFF, 0.9)
R_JUMP = P.leap(0.0, 0.4)  # straight up, the star held high: how much does r change?
V_HAND = P.V_RUN * math.hypot(*P.sling_release(0.0, "forward")[0]) / P.R  # the hand rides round with the runner
FORMULA = f"v = v_run + ω·r = {V_HAND:.1f} + {P.V_SLING} = {V_HAND + P.V_SLING:.1f}"
TYPE_CPS = 14.0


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
    ev("eqRed", E["eqLand2"] + 0.45)  # the comparator lights: red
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
    ev("lookUp2", E["arriveBack2"] + 0.4)
    ev("wind2", E["lookUp2"] + 1.0)
    t2 = P.throw_up("throw2", E["wind2"] + 0.55, s2, P.V_THROW2, hit_head=False, catch=True)
    ev("throw2", t2.t0)
    sfx("whoosh", "throw2", gain=0.35)
    flight(t2, "t2", {"apex": "apex2", "catch": "catch2"})
    sfx("thud", "catch2", gain=0.45)
    sfx("tink", "catch2", gain=0.4)
    ev("lblRise2", E["apex2"] + 0.1)
    sfx("pop", "lblRise2", gain=0.3)
    ev("proud2", E["catch2"] + 0.4)
    sfx("laugh", "proud2", seed=3, gain=0.5)
    # ---- the equation still says no: 9 < 19.0.
    ev("eqNo2", E["proud2"] + 1.6)
    sfx("buzz", "eqNo2", gain=0.55)
    ev("deflate", E["eqNo2"] + 0.45)

    # ------------------------------------------------- he fights the equation
    ev("walkF", E["deflate"] + 1.1)
    ev("arriveF", E["walkF"] + walk_time(TAKEOFF - s2))
    ev("hopGo", E["arriveF"] + 0.45)
    sfx("whoosh", "hopGo", gain=0.2)
    ev("hopLand", E["hopGo"] + LEAP["T"])
    sfx("thud", "hopLand", gain=0.5)
    ev("kick", E["hopLand"] + 0.95)  # the planet's side of the equation: it doesn't move
    sfx("thud", "kick", gain=0.9)
    sfx("crash", "kick", gain=0.3)
    sfx("oof", "kick", offset=0.12, gain=0.9)
    for i in range(3):
        ev(f"hop{i}", E["kick"] + 0.45 + 0.32 * i)  # hopping, holding his foot
        sfx("thud", f"hop{i}", gain=0.25)
    ev("shove", E["hop2"] + 0.9)
    sfx("grind", "shove", length=1.0, gain=0.3)
    ev("slip", E["shove"] + 1.05)
    sfx("screech", "slip", length=0.3, gain=0.2)
    ev("slipButt", E["slip"] + 0.28)
    sfx("thud", "slipButt", gain=0.6)
    sfx("oof", "slipButt", gain=0.8)
    ev("standF", E["slipButt"] + 1.3)
    ev("hopBack", E["standF"] + 0.9)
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
    ev("walk3", E["stand3"] + 0.6)
    ev("pick3", E["walk3"] + walk_time(s3 - s2) + 0.45)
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
    ev("lookBack", E["eqStare"] + 1.4)
    ev("mime", E["lookBack"] + 1.2)
    for i in range(6):
        sfx("thud", "mime", offset=round(0.2 * i, 2), gain=0.15)
    ev("eqType", E["mime"] + 1.6)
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

    # One continuous score: every stretch of the film has music under it.
    M = [
        {"section": "night", "from": 0, "to": E["titleOut"]},
        {"section": "tinker", "from": E["titleOut"], "to": E["walkF"]},
        {"section": "fight", "from": E["walkF"], "to": E["standF"]},
        {"section": "build", "from": E["standF"], "to": E["crater"]},
        {"section": "hush", "from": E["crater"], "to": E["sling2"]},
        {"section": "wonder", "from": E["sling2"], "to": E["bonk2"]},
        {"section": "tinker2", "from": E["bonk2"], "to": E["set"]},
        {"section": "standoff", "from": E["set"], "to": E["go"]},
        {"section": "grow", "from": E["go"], "to": E["starHome"]},
        {"section": "resolve", "from": E["starHome"], "to": duration},
    ]
    impacts = ["eqLand", "kick", "hopLand", "hopBackLand", "rLand", "hop0", "hop1", "hop2", "slipButt", "dial", "grabDial", "snap", "eqFlip", "land", "fall_", "pick", "bonk", "t1_", "catch2", "strapOff", "tie", "crater", "sl1_", "butt", "orb_", "faceplant", "starHome", "go", "sling", "throw", "huff", "lbl"]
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
            "typeCps": TYPE_CPS,
        },
        "audit": {
            "impacts": impacts,
            "holds": ["open", "gaze0", "admire", "gazeUp", "title", "titleOut", "rub1", "eqRead", "strain", "tiptoe", "shrug1", "proud2", "deflate", "standF", "think", "sigh1", "stand3", "puzzled", "pullOut", "lblOrbit", "upLaugh", "eqStare", "lookBack", "eqType", "eqFlip", "fist", "gazeSky", "idea", "set", "recede", "starHome", "pushEnd", "sitEnd", "bareHead", "shrug", "wink", "end"],
            "declared": [[0, 2.0, "fade in on the night sky"], [E["cutWide"] - 0.1, E["cutWide"] + 0.2, "cut to the far side of the world"], [E["pushEnd"] - 0.1, E["pushEnd"] + 0.2, "cut home"]],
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
