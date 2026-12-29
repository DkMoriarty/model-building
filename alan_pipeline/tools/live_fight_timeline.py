#!/usr/bin/env python3
"""Build audio/live_fight/story.json: SPARK vs GEOMETRY, alive.

    python tools/live_fight_timeline.py && python tools/build_space_audio.py --episode live_fight
"""
from __future__ import annotations

import json
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from first_turn_timeline import FLOOR, G, HEAD_DX, HEAD_TOP, U  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]
SIDES = [8, 9, 10, 11, 12, 16, 24, 48, 96]


def check() -> None:
    ratio = lambda n: n * math.sin(math.pi / n)   # perimeter / corner-to-corner width
    assert all(ratio(a) < ratio(b) < math.pi for a, b in zip(range(3, 96), range(4, 97)))
    assert round(ratio(96), 2) == 3.14
    # cutting one corner: n vertices lose one and gain two
    assert all(n - 1 + 2 == n + 1 for n in range(3, 12))


def main() -> None:
    check()
    E: dict[str, float] = {}
    S: list[dict] = []
    now = [0.0]

    def ev(name: str, dt: float, *snd) -> None:
        assert name not in E, name
        now[0] += dt
        E[name] = round(now[0], 4)
        for s in snd:
            S.append({"type": s[0], "at": name, "gain": s[1], **(s[2] if len(s) > 2 else {})})

    oof = lambda g=.8: ("oof", g, {"offset": .03})
    # ---- cold open: the end of the fight
    ev("open", 0, ("roll", .6, {"length": 2.2}), ("grind", .25, {"length": 2.2}))
    ev("cTrip", 1.7, ("tink", .8), oof()); ev("cDown", .4, ("thud", .7)); ev("cBlack", .42, ("crash", .7))
    ev("up", .75); ev("title", .15, ("ding", .45)); ev("drop", .75, ("whistle", .35, {"length": .85}))
    # ---- the point
    T = math.sqrt(2 * (HEAD_TOP - 19 + 600) / G)
    ev("bonk", T, ("thud", .7), ("tink", .8), oof(.9)); ev("land1", .5, ("tink", .5)); ev("gig1", .2, ("laugh", .4, {"seed": 9}))
    ev("windF", .55); ev("flick", .32, ("swish", .6), ("tink", .7)); ev("dust", .45, ("swish", .2)); ev("round", .55, ("whistle", .3, {"length": .4}))
    ev("back", .4, ("thud", .8), ("tink", .6), oof(1)); ev("land2", .42, ("tink", .5)); ev("gig2", .2, ("laugh", .5, {"seed": 11}))
    ev("mad", .3); ev("st1", .42, ("thud", .5)); ev("st2", .34, ("thud", .55)); ev("st3", .3, ("thud", .6)); ev("st4", .46, ("boom", .7), ("thud", .8), ("crack", .4))
    ev("twist", .25, ("grind", .3, {"length": .45})); ev("ha1", .45, ("laugh", .6, {"seed": 3}))
    # ---- the line
    ev("sprout", .55, ("ratchet", .55)); ev("huh1", .35); ev("fling", .4, ("boing", .8), ("swish", .5)); ev("butt1", .95, ("thud", .8), oof(1))
    ev("stand1", .3, ("shing", .6)); ev("guard", .4, ("swish", .3)); ev("w1", .38, ("tock", .9), oof(.8)); ev("w2", .42, ("swish", .6)); ev("w3", .44, ("swish", .6))
    ev("w4", .34, ("tock", .9), oof(.7)); ev("w5", .3, ("tock", .8), ("thud", .5)); ev("w6", .3, ("tock", .8), ("thud", .5)); ev("over", .5, ("swish", .7))
    ev("catch", .16, ("clang", .8), ("thud", .5)); ev("grin1", .5); ev("yank", .25, ("swish", .5)); ev("twirl", .15, ("spin", .5, {"length": .8}))
    ev("snap1", .95, ("crack", .9), ("thud", .5)); ev("snap2", .36, ("crack", .9), ("thud", .5)); ev("toss1", .3, ("swish", .3)); ev("clat", .42, ("tink", .5), ("rattle", .4))
    ev("bow1", .15); ev("ha2", .3, ("laugh", .6, {"seed": 4}))
    # ---- the angle
    ev("join", .45, ("clang", .5), ("ratchet", .4)); ev("sneak1", .3, ("tock", .4)); ev("sneak2", .26, ("tock", .4)); ev("bite", .32, ("clang", .8), ("crack", .5), oof(1))
    ev("sky", .1, ("whistle", .3, {"length": .4})); ev("skyL", .72, ("thud", .5)); ev("rn1", .55, ("swish", .5)); ev("rn2", .55, ("swish", .5)); ev("rn3", .5, ("swish", .5))
    ev("tug", .2, ("grind", .35, {"length": .5})); ev("off", .55, ("pop", .9), ("boing", .5)); ev("n1", .5, ("tock", .9)); ev("n2", .3, ("tock", .9)); ev("n3", .3, ("tock", 1.0))
    ev("grab", .3, ("tink", .4)); ev("jam", .32, ("clang", 1.0), ("thud", .6)); ev("try1", .55, ("grind", .35, {"length": .25})); ev("try2", .35, ("grind", .35, {"length": .25}))
    ev("ha3", .35, ("laugh", .6, {"seed": 6})); ev("tri", .6, ("ratchet", .6), ("ding", .5)); ev("gulp1", .25)
    # ---- the triangle
    ev("punch", .5, ("clang", .8), oof(.8)); ev("punch2", .5, ("clang", .9), oof(.8)); ev("butt2", .6, ("clang", 1.0), ("thud", .6)); ev("dizzy", .1, ("shimmer", .3, {"length": .7}))
    ev("smirk", .65, ("laugh", .45, {"seed": 11})); ev("tm1", .55, ("thud", .8), ("boom", .4), oof(1)); ev("ow1", .28, ("thud", .25)); ev("ow2", .26, ("thud", .25))
    ev("tm2", .2, ("thud", .7), ("boom", .4)); ev("tm3", .36, ("thud", .7), ("boom", .4)); ev("zen", .3, ("shing", .4)); ev("chop4", .6, ("shing", .8), ("crack", .9))
    ev("twink", .85, ("ding", .35)); ev("pose4", .05); ev("four", .3, ("ratchet", .6), ("tock", .6)); ev("huh4", .1)
    # ---- the square: a box
    ev("hop4", .4, ("boing", .5)); ev("box", .5, ("thud", .9), ("boom", .6)); ev("mm1", .4, ("tock", .5)); ev("mm2", .28, ("tock", .5)); ev("mm3", .28, ("tock", .5)); ev("shrugM", .2)
    ev("upW", .35); ev("chop5", .22, ("crack", 1.0), ("boom", .5)); ev("landU", .55, ("thud", .5)); ev("five", .05, ("ratchet", .6), ("tock", .7))
    # ---- chop chop chop
    ev("pr1", .5, ("thud", .6)); ev("pr2", .26, ("thud", .6)); ev("chop6", .2, ("shing", .6), ("crack", .9)); ev("six", .12, ("ratchet", .5), ("tock", .8))
    ev("chop7", .34, ("shing", .6), ("crack", .9)); ev("seven", .1, ("ratchet", .5), ("tock", .8)); ev("hook7", .5, ("swish", .5), ("tock", .5)); ev("yank7", .22, ("whoosh", .5)); ev("butt7", .32, ("thud", .8), oof(1)); ev("ha7", .15, ("laugh", .55, {"seed": 9}))
    ev("rage", .75, ("tension", .5, {"length": 1.4}))
    dt = [.32, .22, .18, .15, .13, .12, .1, .1, .1]
    for k, d in enumerate(dt):
        ev(f"f{k}", d, ("crack", .55 + .04 * k), ("tock", .7))
    ev("last", .3, ("shing", .9), ("boom", .6)); ev("blow", .5, ("sigh", .3, {"length": .4})); ev("bow2", .5)
    # ---- the circle
    ev("nudge", .75, ("tock", .7), ("boing", .4)); ev("turn1", .45); ev("gulp2", .35, ("blip", .4)); ev("flat", .5, ("crack", .5), ("thud", .9), ("boom", .5))
    ev("peel", .65, ("pop", .8)); ev("wob", .1); ev("again", .4, ("roll", .4, {"length": .6})); ev("hopOn", .3, ("swish", .5)); ev("onTop", .5, ("thud", .5), ("roll", .5, {"length": 1.7}))
    ev("faster", .7, ("whistle", .25, {"length": .8})); ev("flung", 1.0, ("boing", .8), ("whoosh", .5)); ev("butt3", .85, ("thud", .9), oof(1))
    ev("g1", .35, ("ratchet", .6), ("thud", .5)); ev("g2", .38, ("ratchet", .7), ("boom", .5)); ev("g3", .4, ("ratchet", .8), ("boom", .8)); ev("look3", .3); ev("run", .5, ("swish", .5))
    ev("chase", .1, ("roll", .7, {"length": 2.3}), ("grind", .3, {"length": 2.3})); ev("trip", 1.9, ("tink", .8), oof()); ev("down", .4, ("thud", .7))
    ev("foot", .22, ("swish", .5)); ev("wedge", .2, ("clang", 1.0), ("thud", .9), ("crack", .5)); ev("hush", .9); ev("peek", .1)
    ev("ps1", .5, ("grind", .4, {"length": .3})); ev("ps2", .42, ("grind", .45, {"length": .3})); ev("ps3", .38, ("grind", .5, {"length": .3}))
    ev("ha4", .45, ("laugh", .7, {"seed": 4}))
    # ---- every scrap he cut off
    ev("rumb", .75, ("boom", .45), ("rattle", .4)); ev("rumb2", .5, ("boom", .7), ("rattle", .5)); ev("scrap", .3, ("rattle", .6))
    ev("rise1", 1.15, ("boom", .7), ("crack", .6)); ev("rise2", .34, ("boom", .8), ("crack", .7)); ev("rise3", .36, ("boom", .95), ("crack", .8)); ev("eyes", .42, ("shing", .6))
    ev("roar", .45, ("screech", .5, {"length": .9}), ("boom", 1.0), ("crash", .5)); ev("glance", .95); ev("yell", .38, ("oof", .9), ("boing", .5))
    # ---- pi saves him
    ev("snatch", .5, ("whoosh", .7), ("clang", .5), oof(1)); ev("hoist", .45, ("whistle", .3, {"length": .45})); ev("dang", .1); ev("think", .4, ("blip", .4)); ev("free", .62, ("pop", .8)); ev("ram0", .35, ("roll", .8, {"length": .65}))
    ev("ram", .6, ("crash", .9), ("boom", 1.0), ("clang", .8)); ev("sit9", .7, ("thud", .7), oof(.8)); ev("sure", .3, ("blip", .4))
    # ---- he saves pi
    ev("seize", .75, ("whoosh", .7), ("clang", .9)); ev("fall9", .7, ("thud", .8), oof(1)); ev("crush1", .2, ("grind", .5, {"length": .3}), ("crack", .7)); ev("crush2", .34, ("grind", .5, {"length": .3}), ("crack", .8)); ev("crush3", .34, ("grind", .5, {"length": .3}), ("crack", .9))
    ev("plea", .3, ("sigh", .4, {"length": .6})); ev("flee", .4, ("swish", .5)); ev("stop9", .45, ("screech", .22, {"length": .3})); ev("halt9", .6); ev("pick9", .5, ("tink", .7), ("shing", .5)); ev("dash9", .25, ("swish", .6)); ev("leap9", .42, ("boing", .6), ("whoosh", .6))
    ev("slice", .45, ("shing", 1.0), ("crack", 1.0), ("boom", .7)); ev("drop9", .55, ("thud", .9), ("thud", .7))
    # ---- partners
    ev("face9", .4); ev("bump", .6, ("clang", 1.0), ("boom", .8), ("ding", .6)); ev("glare", .42, ("shing", .5))
    ev("spit", .5, ("whoosh", .7)); ev("box9", .3, ("ratchet", .6), ("clang", .8)); ev("bl1", .22, ("tock", .9), ("clang", .4)); ev("bl2", .24, ("tock", .9), ("clang", .4)); ev("bl3", .24, ("tock", .9), ("clang", .4))
    ev("bat9", .42, ("ratchet", .5), ("shing", .8)); ev("spit2", .42, ("whoosh", .8)); ev("crackb", .36, ("crack", 1.0), ("tock", 1.0), ("boom", .5)); ev("eyeh", .2, ("pop", .8), ("thud", .9), oof(.7)); ev("wheel9", .75, ("ratchet", .6), ("pop", .5)); ev("mount", .5, ("thud", .6))
    ev("charge", .22, ("roll", .8, {"length": .95}), ("whistle", .3, {"length": .9})); ev("swal", .95, ("whoosh", .8)); ev("gulp9", .12, ("thud", 1.0), ("boom", .6))
    # ---- it ate them. Three. Four. Five.
    ev("hush9", .35); ev("burp", 1.0, ("oof", .5)); 
    ev("lamp", .8, ("pop", .6)); ev("idea9", .75, ("blip", .6), ("shing", .4))
    for k, d in enumerate([.42, .4, .34, .28, .22, .18, .16, .26]):
        ev(f"in{k+4}", d, ("tock", .6 + .04 * k), ("ratchet", .35 + .05 * k), ("crack", .4 + .05 * k))
    ev("swell9", .2, ("tension", .6, {"length": .7})); ev("kaboom", .7, ("crash", 1.0), ("boom", 1.0), ("pop", 1.0), ("shatter", .4))
    # ---- all that is left of it
    ev("landS", 1.1, ("thud", .8), oof(.8)); ev("landQ", .2, ("boing", .6), ("thud", .5)); ev("calm9", .45); ev("fists", .45, ("swish", .5)); ev("tiny", .55, ("blip", .5), ("rattle", .25)); ev("scar", .7, ("sigh", .4, {"length": .6})); ev("give9", .7, ("swish", .2)); ev("hop9", .5, ("tock", .3)); ev("kiss", .15, ("ding", .6))
    ev("yay", .75, ("laugh", .6, {"seed": 9}), ("pop", .6)); ev("hug9", 1.2, ("shimmer", .4, {"length": .8})); ev("heart9", .6, ("whoosh", .5), ("shimmer", .5, {"length": 1.0}))
    ev("card9", 1.15, ("swish", .4)); ev("plus9", .55, ("ding", .9), ("pop", .6)); ev("end9", .8, ("ding", .7)); ev("black", 2.1)
    dur = round(E["black"] + .8, 1)

    pairs = [("open", "cTrip"), ("cDown", "cBlack"), ("drop", "bonk"), ("dust", "back"), ("mad", "st4"), ("huh1", "fling"), ("guard", "w1"), ("w2", "catch"), ("twirl", "snap1"),
             ("join", "bite"), ("rn1", "off"), ("grab", "jam"), ("punch", "butt2"), ("smirk", "tm1"), ("tm2", "chop4"), ("hop4", "box"), ("upW", "chop5"), ("pr1", "chop6"), ("rage", "last"), ("gulp2", "flat"),
             ("onTop", "flung"), ("g1", "g3"), ("chase", "trip"), ("down", "wedge"), ("ps1", "ps3"), ("rumb", "roar"), ("snatch", "ram"), ("seize", "crush3"), ("dash9", "slice"), ("spit", "bl3"), ("spit2", "eyeh"), ("charge", "swal"), ("in4", "kaboom")]
    sw = [(E[a], E[b]) for a, b in pairs]
    for (a, b), (c, _) in zip(sw, sw[1:]):
        assert a < b <= c, (a, b, c)
    heard = {s["at"] for s in S}
    acc = [(t, .95 if k in heard else .4) for k, t in E.items() if any(a <= t <= b for a, b in sw)]
    story = {
        "title": "Spark vs Geometry: the fight", "bpm": 100, "sampleRate": 48000, "duration": dur, "voices": {}, "lines": [], "events": E, "sfx": S,
        "music": [{"section": "hush", "from": 0, "to": dur}],
        "bed": {"swells": sw, "roots": [(0, 41.2), (E["title"], 55.0), (E["stand1"], 49.0), (E["join"], 46.2), (E["tri"], 41.2), (E["zen"], 49.0), (E["rage"], 55.0), (E["nudge"], 41.2), (E["chase"], 36.7), (E["rumb"], 32.7), (E["bump"], 49.0), (E["lamp"], 41.2), (E["kaboom"], 65.4)], "accents": acc},
        "musicGain": 2.2, "musicLowpass": 4000,
        "musicDuck": [[E[k] - .04, E[k] + .5, -8] for k in ("bonk", "st4", "catch", "bite", "jam", "chop4", "wedge", "ram", "slice", "bump", "kaboom")],
        "silences": [{"from": E["cBlack"] + .4, "to": E["title"]}, {"from": E["wedge"] + .6, "to": E["ps1"]}, {"from": E["bow2"] + .1, "to": E["nudge"]}, {"from": E["gulp9"] + .5, "to": E["burp"]}],
        "world": {"floor": FLOOR, "g": round(G, 3), "U": U, "headTop": HEAD_TOP, "headDx": HEAD_DX},
        "physics": {"sides": SIDES},
        "audit": {"impacts": sorted(heard), "holds": [k for k in E if k not in heard],
                  "declared": [[E["cBlack"], E["up"] + .3, "cut to black"]]},
    }
    # prefix rule of the auditor: an unheard cue must not start with a heard cue's name
    bad = [k for k in E if k not in heard and any(k.startswith(h) for h in heard)]
    assert not bad, bad
    out = ROOT / "audio/live_fight"
    out.mkdir(parents=True, exist_ok=True)
    (out / "story.json").write_text(json.dumps(story, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"{len(E)} cues, {len(S)} sounds, {dur} s, one cue every {dur/len(E):.2f} s")


if __name__ == "__main__":
    main()
