#!/usr/bin/env python3
"""Physics plans for FIRST STAR: every flight of the star, computed.

Spark lives on a tiny round world (radius 20 m, surface gravity 9.8 m/s^2,
so GM = g R^2). Gravity is inverse-square towards the centre, everywhere:
the same law makes a thrown star fall back, a fast sideways throw orbit, and
a faster one escape. There is no air.

Units: metres and seconds inside, world pixels outside (PX per metre).
The planet's centre sits at (0, FLOOR + R) in world pixels, so its top is
the stage floor. Arc position s (metres along the surface from the top,
positive to the right) and a local frame (forward, up) describe where Spark
stands and where the hand releases the star.

Every flight is integrated with RK4 at 2400 Hz and sampled at 60 fps. The
planner asserts the outcome the story needs: the first throw falls on
Spark's head, the second falls back into his hands, the sling throw comes
back down in front of him, the sideways sling throw comes all the way
round and hits him from behind, and the running throw escapes.
"""

from __future__ import annotations

import math
from dataclasses import dataclass, field

PX = 150.0  # world pixels per metre (Spark: 1.62 m = 244 px)
FLOOR = 300.0  # stage floor (world px): the top of the planet
R = 20.0  # planet radius, m
G_SURF = 9.8  # surface gravity, m/s^2
GM = G_SURF * R * R  # m^3/s^2
FPS = 60
SUB = 40  # integration substeps per frame

STAR_R = 0.12  # star radius, m
STAR_MASS = 0.4  # kg (only for labels; nothing on screen depends on it)
REST_E = 0.35  # restitution of the star on the ground
HEAD_E = 0.45  # ... and on Spark's head
GRIP = 0.5  # tangential speed kept in a ground bounce

# Spark, measured from the rig (CHUNKY, scale 0.8, STAND pose), in metres
# above the soles.
HEAD_C = 1.407
HEAD_R = 0.251
OVERHEAD = (0.15, 1.70)  # the hand at release for an overhead throw (forward, up)
SLING_C = (0.35, 0.85)  # the hand that spins the sling (forward, up)
SLING_L = 0.5  # strap length, m

V_THROW1 = 5.0  # a lob
V_THROW2 = 9.0  # Spark's hardest throw
V_SLING = 13.5  # the sling: v = omega * r
V_RUN = 5.5  # Spark's sprint (feet speed)


def v_circ(r: float) -> float:
    return math.sqrt(GM / r)


def v_esc(r: float) -> float:
    return math.sqrt(2 * GM / r)


# --------------------------------------------------------------- geometry


def surf_point(s: float, up: float = 0.0, fwd: float = 0.0) -> tuple[float, float]:
    """Planet-centred metres (x right, y UP) of a point in Spark's frame at arc s."""
    phi = s / R
    r = R + up
    ux, uy = math.sin(phi), math.cos(phi)  # up (y up)
    fx, fy = math.cos(phi), -math.sin(phi)  # forward, facing right
    return (ux * r + fx * fwd, uy * r + fy * fwd)


def up_dir(p: tuple[float, float]) -> tuple[float, float]:
    d = math.hypot(*p)
    return (p[0] / d, p[1] / d)


def fwd_dir(p: tuple[float, float]) -> tuple[float, float]:
    u = up_dir(p)
    return (u[1], -u[0])


def to_px(p: tuple[float, float]) -> list[float]:
    """Planet-centred metres (y up) -> world pixels (y down)."""
    return [round(p[0] * PX, 2), round(FLOOR + R * PX - p[1] * PX, 2)]


# ---------------------------------------------------------------- flights


@dataclass
class Flight:
    name: str
    t0: float
    path: list[list[float]] = field(default_factory=list)  # world px per frame from t0
    events: list[dict] = field(default_factory=list)  # {kind, t, ...}
    rest: list[float] | None = None  # world px where it ends at rest

    @property
    def t1(self) -> float:
        return self.t0 + (len(self.path) - 1) / FPS

    def at(self, kind: str, n: int = 0) -> dict:
        return [e for e in self.events if e["kind"] == kind][n]

    def to_json(self) -> dict:
        return {"t0": round(self.t0, 5), "path": self.path, "events": self.events, "rest": self.rest}


def accel(p: tuple[float, float]) -> tuple[float, float]:
    r2 = p[0] ** 2 + p[1] ** 2
    r = math.sqrt(r2)
    k = -GM / (r2 * r)
    return (k * p[0], k * p[1])


def rk4(p, v, dt):
    def f(p_, v_):
        return v_, accel(p_)

    def add(a, b, k):
        return (a[0] + b[0] * k, a[1] + b[1] * k)

    k1p, k1v = f(p, v)
    k2p, k2v = f(add(p, k1p, dt / 2), add(v, k1v, dt / 2))
    k3p, k3v = f(add(p, k2p, dt / 2), add(v, k2v, dt / 2))
    k4p, k4v = f(add(p, k3p, dt), add(v, k3v, dt))
    p2 = (p[0] + dt / 6 * (k1p[0] + 2 * k2p[0] + 2 * k3p[0] + k4p[0]), p[1] + dt / 6 * (k1p[1] + 2 * k2p[1] + 2 * k3p[1] + k4p[1]))
    v2 = (v[0] + dt / 6 * (k1v[0] + 2 * k2v[0] + 2 * k3v[0] + k4v[0]), v[1] + dt / 6 * (k1v[1] + 2 * k2v[1] + 2 * k3v[1] + k4v[1]))
    return p2, v2


def fly(
    name: str,
    t0: float,
    p: tuple[float, float],
    v: tuple[float, float],
    until: float,
    head: tuple[float, float] | None = None,
    head_armed_after: float = 0.0,
    catch: tuple[float, float] | None = None,
    bounce: bool = True,
    stop_on_ground: bool = False,
    rad: float = STAR_R,
) -> Flight:
    """Integrate one flight from t0 for at most `until` seconds.

    head: centre of Spark's head (planet metres); a hit reflects the star.
    catch: a point the star stops at (Spark's hands) when it returns to it.
    The star bounces on the ground until it is slow enough to rest.
    """
    fl = Flight(name, t0)
    dt = 1 / (FPS * SUB)
    t = 0.0
    fl.path.append(to_px(p))
    r_start, apex_done = math.hypot(*p), False
    rising = (p[0] * v[0] + p[1] * v[1]) > 0
    bounces = 0
    resting = False
    frame = 0
    while t < until - 1e-9:
        for _ in range(SUB):
            if resting:
                break
            p, v = rk4(p, v, dt)
            t += dt
            r = math.hypot(*p)
            vr = (p[0] * v[0] + p[1] * v[1]) / r
            if rising and vr <= 0 and not apex_done:
                fl.events.append({"kind": "apex", "t": round(t0 + t, 5), "h": round(r - R, 3), "rise": round(r - r_start, 3), "at": to_px(p)})
                apex_done = True
                rising = False
            if head is not None and t > head_armed_after:
                d = math.hypot(p[0] - head[0], p[1] - head[1])
                if d <= HEAD_R + STAR_R:
                    n = ((p[0] - head[0]) / d, (p[1] - head[1]) / d)
                    vn = v[0] * n[0] + v[1] * n[1]
                    if vn < 0:
                        speed = math.hypot(*v)
                        v = (v[0] - (1 + HEAD_E) * vn * n[0], v[1] - (1 + HEAD_E) * vn * n[1])
                        fl.events.append({"kind": "head", "t": round(t0 + t, 5), "speed": round(speed, 2), "at": to_px(p)})
                        head = None
            if catch is not None and not rising and math.hypot(p[0] - catch[0], p[1] - catch[1]) < 0.03:
                fl.events.append({"kind": "catch", "t": round(t0 + t, 5), "speed": round(math.hypot(*v), 2), "at": to_px(p)})
                fl.path.append(to_px(p))
                return fl
            if r <= R + rad:
                n = up_dir(p)
                vn = v[0] * n[0] + v[1] * n[1]
                if vn < 0:
                    speed = abs(vn)
                    fl.events.append({"kind": "ground", "t": round(t0 + t, 5), "speed": round(speed, 2), "at": to_px(p)})
                    bounces += 1
                    if stop_on_ground or not bounce or speed < 0.8:
                        resting = True
                        p = (n[0] * (R + rad), n[1] * (R + rad))
                        v = (0.0, 0.0)
                        fl.events.append({"kind": "rest", "t": round(t0 + t, 5), "at": to_px(p)})
                        fl.rest = to_px(p)
                        break
                    ft = fwd_dir(p)
                    vt = v[0] * ft[0] + v[1] * ft[1]
                    vn2 = -REST_E * vn
                    vt2 = GRIP * vt
                    v = (n[0] * vn2 + ft[0] * vt2, n[1] * vn2 + ft[1] * vt2)
                    p = (n[0] * (R + rad), n[1] * (R + rad))
        frame += 1
        fl.path.append(to_px(p))
        if resting:
            break
    return fl


def arc_of(px: list[float]) -> float:
    """World px of a point -> arc position (m) of the surface point below it."""
    x = px[0] / PX
    y = (FLOOR + R * PX - px[1]) / PX
    return math.atan2(x, y) * R


# ------------------------------------------------------------------- plans


def opening_fall(t0: float, s_land: float) -> Flight:
    """The star comes down out of the sky: it enters 12 m up, moving at 7 m/s
    down and to the left (from its place in the sky), and lands at arc s_land.
    The start is searched so the first touchdown is at s_land."""
    v0 = 7.0
    ang = 0.0  # straight down: a sideways entry would bounce it along the ground

    def land_at(s0: float) -> tuple[float, Flight]:
        p = surf_point(s0, 12.0)
        u, f = up_dir(p), fwd_dir(p)
        v = (-u[0] * v0 * math.cos(ang) - f[0] * v0 * math.sin(ang), -u[1] * v0 * math.cos(ang) - f[1] * v0 * math.sin(ang))
        fl = fly("fall", t0, p, v, 6.0)
        return arc_of(fl.at("ground")["at"]), fl

    lo, hi = s_land, s_land + 8.0
    for _ in range(40):
        mid = (lo + hi) / 2
        if land_at(mid)[0] < s_land:
            lo = mid
        else:
            hi = mid
    return land_at((lo + hi) / 2)[1]


def throw_up(name: str, t0: float, s: float, speed: float, hit_head: bool, catch: bool) -> Flight:
    """An overhead throw straight up (radially) from Spark standing at arc s."""
    p = surf_point(s, OVERHEAD[1], OVERHEAD[0])
    u = up_dir(p)
    head = surf_point(s, HEAD_C)
    return fly(name, t0, p, (u[0] * speed, u[1] * speed), 8.0, head=head if hit_head else None, catch=p if catch else None)


def sling_release(s: float, kind: str) -> tuple[tuple[float, float], tuple[float, float]]:
    """Release point and direction of the sling: 'up' (front of the circle,
    moving up) or 'forward' (top of the circle, moving forward)."""
    if kind == "up":
        p = surf_point(s, SLING_C[1], SLING_C[0] + SLING_L)
        return p, up_dir(p)
    p = surf_point(s, SLING_C[1] + SLING_L, SLING_C[0])
    return p, fwd_dir(p)


def sling_up(t0: float, s: float) -> Flight:
    p, d = sling_release(s, "up")
    return fly("sling1", t0, p, (d[0] * V_SLING, d[1] * V_SLING), 12.0, stop_on_ground=True)


def sling_orbit(t0: float, s: float) -> Flight:
    p, d = sling_release(s, "forward")
    head = surf_point(s, HEAD_C)
    period = 2 * math.pi * math.sqrt(math.hypot(*p) ** 3 / GM)
    return fly("orbit", t0, p, (d[0] * V_SLING, d[1] * V_SLING), period + 3.0, head=head, head_armed_after=period * 0.5)


def tile_drop(name: str, t0: float, s: float, h: float, drop: float) -> Flight:
    """An equation tile (height h) falls straight down from `drop` metres and
    stops dead on the ground (heavy, no bounce). The path is the tile's centre."""
    p = surf_point(s, drop + h / 2)
    return fly(name, t0, p, (0.0, 0.0), 4.0, stop_on_ground=True, rad=h / 2)


def leap(dist: float, rise: float) -> dict:
    """Spark's angry leap over the v and < tiles: a ballistic hop of the pelvis
    (flat-ground approximation: over 2 m the surface turns 6 degrees and g
    changes by 0.1 %), `rise` metres up, `dist` along the ground."""
    vy = math.sqrt(2 * G_SURF * rise)
    T = 2 * vy / G_SURF
    return {"dist": dist, "rise": rise, "T": round(T, 4), "vx": round(dist / T, 3), "vy": round(vy, 3)}


def run_plan(s_start: float, t_go: float, s_release: float) -> dict:
    """Spark's sprint: constant acceleration to V_RUN, cruise, release at
    s_release, then brake to a stop. Positions are arc metres."""
    A_RUN = 6.0  # m/s^2
    A_BRAKE = 5.0
    t_acc = V_RUN / A_RUN
    d_acc = 0.5 * A_RUN * t_acc**2
    cruise = s_release - s_start - d_acc
    assert cruise > 0.5, f"run-up too short ({cruise:.2f} m of cruise)"
    t_rel = t_go + t_acc + cruise / V_RUN
    t_stop = t_rel + V_RUN / A_BRAKE
    s_stop = s_release + V_RUN**2 / (2 * A_BRAKE)
    return {
        "phases": [
            {"t": round(t_go, 5), "until": round(t_go + t_acc, 5), "s0": s_start, "v0": 0.0, "a": A_RUN},
            {"t": round(t_go + t_acc, 5), "until": round(t_rel, 5), "s0": round(s_start + d_acc, 5), "v0": V_RUN, "a": 0.0},
            {"t": round(t_rel, 5), "until": round(t_stop, 5), "s0": s_release, "v0": V_RUN, "a": -A_BRAKE},
        ],
        "release": round(t_rel, 5),
        "stop": round(t_stop, 5),
        "sStop": round(s_stop, 4),
    }


def sling_escape(t0: float, s: float) -> tuple[Flight, float]:
    p, d = sling_release(s, "forward")
    r = math.hypot(*p)
    v_hand = V_RUN * r / R  # the hand rides round the planet with the runner
    speed = V_SLING + v_hand
    return fly("escape", t0, p, (d[0] * speed, d[1] * speed), 14.0, bounce=False), v_hand


# ------------------------------------------------------------------ checks


def check(plans: dict) -> None:
    f1, f2, f3, orb, esc = plans["throw1"], plans["throw2"], plans["sling1"], plans["orbit"], plans["escape"]
    assert any(e["kind"] == "head" for e in f1.events), "throw 1 must land on Spark's head"
    assert any(e["kind"] == "catch" for e in f2.events), "throw 2 must come back to Spark's hands"
    assert f2.at("apex")["rise"] > 3 * f1.at("apex")["rise"], "the harder throw goes much higher"
    g = f3.at("ground")
    assert f3.at("apex")["h"] > 15, "the sling throw goes very high"
    s_sp = plans["sSling1"]
    assert 0.6 < arc_of(g["at"]) - s_sp < 1.1, "the sling throw comes down in front of Spark, not on him"
    hit = orb.at("head")
    period = hit["t"] - orb.t0
    assert 9.0 < period < 11.0, f"one lap takes about 10 s ({period:.2f})"
    # the orbit clears the ground all the way round
    cy = FLOOR + R * PX
    lowest = min(math.hypot(x, y - cy) for x, y in orb.path[: int(period * FPS) - 30]) / PX - R
    assert lowest > STAR_R + 0.6, f"the orbit skims the ground ({lowest:.2f} m)"
    r_rel = math.hypot(*sling_release(plans["sEscape"], "forward")[0])
    assert plans["vEscape"] > v_esc(r_rel), "the running sling throw must escape"
    assert V_SLING < v_esc(r_rel), "the sling alone must not escape"
    rs = [math.hypot(x, y - cy) for x, y in esc.path]
    assert all(b >= a - 1e-6 for a, b in zip(rs[10:], rs[11:])), "the escaping star never comes back down"


def summary(plans: dict) -> str:
    f1, f2, f3, orb = plans["throw1"], plans["throw2"], plans["sling1"], plans["orbit"]
    r_rel = math.hypot(*sling_release(plans["sEscape"], "forward")[0])
    return (
        f"throw1 h={f1.at('apex')['h']:.2f} m, head at {f1.at('head')['t'] - f1.t0:.2f} s; "
        f"throw2 h={f2.at('apex')['h']:.2f} m, catch at {f2.at('catch')['t'] - f2.t0:.2f} s; "
        f"sling1 h={f3.at('apex')['h']:.2f} m, ground at {f3.at('ground')['t'] - f3.t0:.2f} s; "
        f"orbit lap {orb.at('head')['t'] - orb.t0:.2f} s (v_c {v_circ(R + SLING_C[1] + SLING_L):.2f}); "
        f"escape {plans['vEscape']:.2f} vs v_esc {v_esc(r_rel):.2f} m/s"
    )
