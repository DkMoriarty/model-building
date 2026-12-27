#!/usr/bin/env python3
"""Every number FIRST TURN puts on screen, computed and asserted.

    python tools/first_turn_maths.py          # checks everything, prints the table
    python tools/first_turn_maths.py --json   # the same values as JSON (for the timeline)

FIRST TURN is told with maths symbols as the cast. Rule (maths-symbol-story
skill): every equation shown is true, or its false step is a named joke that
the film catches. Each value below is checked with exact arithmetic (sympy /
fractions) and its on-screen string is formatted here, once. The timeline
imports `values()`; the scene never computes maths itself.
"""

from __future__ import annotations

import json
import math
import sys
from fractions import Fraction

import sympy as sp

I = sp.I


def fmt(x: float, d: int) -> str:
    """Truncate (not round) to d decimals: a running counter never shows a digit it hasn't reached."""
    s = f"{math.floor(abs(x) * 10**d) / 10**d:.{d}f}"
    return ("-" if x < 0 else "") + s


def cfmt(z: complex, d: int = 2) -> str:
    re, im = round(z.real, d), round(z.imag, d)
    re = 0.0 if re == 0 else re
    sign = "+" if im >= 0 else "−"
    return f"{re:.{d}f} {sign} {abs(im):.{d}f}i".replace("-", "−")


def values() -> dict:
    v: dict = {}

    # ---- Act I: the line ------------------------------------------------
    # Counting: ten ones make 10; the line is built from sums.
    assert sum([1] * 10) == 10
    # Gauss: 1+2+...+100 = 100·101/2. Two staircases make a 100 x 101 rectangle.
    n = sp.symbols("n", integer=True, positive=True)
    k = sp.symbols("k", integer=True, positive=True)
    assert sp.simplify(sp.summation(k, (k, 1, n)) - n * (n + 1) / 2) == 0
    assert sum(range(1, 101)) == 5050
    v["gauss"] = {"n": 100, "sum": 5050, "rect": [100, 101], "line": "1 + 2 + … + 100 = 100·101 / 2 = 5050"}
    # Infinity is not a number: ∞ + 1 = ∞ is a statement about limits / cardinality, not arithmetic.
    assert sp.oo + 1 == sp.oo and sp.oo + 100 == sp.oo
    # The fold: squaring folds the line at 0. (−a)² = a², so x² ≥ 0 for every real x.
    a = sp.symbols("a", real=True)
    assert sp.expand((-a) ** 2 - a**2) == 0
    assert sp.solveset(sp.Symbol("x") ** 2 + 1, sp.Symbol("x"), domain=sp.S.Reals) == sp.S.EmptySet
    v["fold"] = {"pairs": [[-2, 2, 4], [-1, 1, 1], [-0.5, 0.5, 0.25], [-3, 3, 9]]}
    for m, p, sq in v["fold"]["pairs"]:
        assert m * m == sq and p * p == sq
    # Three failed tries at x² = −1 (1, −1, 0.5), then √−1 cracks open: i.
    v["tries"] = [[1, 1], [-1, 1], [0.5, 0.25]]
    for x, y in v["tries"]:
        assert x * x == y and y != -1
    assert sp.sqrt(-1) == I

    # ---- Act II: the turn -----------------------------------------------
    # Multiplying by i is a quarter turn: 1 → i → −1 → −i → 1.
    pw = [I**p for p in range(1, 5)]
    assert pw == [I, -1, -I, 1]
    v["ipow"] = ["i", "−1", "−i", "1"]
    for p in range(1, 5):
        assert sp.arg(sp.exp(I * sp.pi / 2) ** p) == sp.arg(I**p)
    # Half a quarter turn: w = (1+i)/√2 turns 45°; w² = i ("the square root of i").
    w = (1 + I) / sp.sqrt(2)
    assert sp.simplify(sp.expand(w**2) - I) == 0
    assert sp.simplify(sp.Abs(w) - 1) == 0
    v["w"] = {"line": "((1+i)/√2)² = i", "deg": 45}
    # 1 + i: the corner of the square; its length is √2, which never ends.
    assert sp.Abs(1 + I) == sp.sqrt(2)
    v["sqrt2"] = str(sp.N(sp.sqrt(2), 41))  # 40 decimals spill out
    assert v["sqrt2"].startswith("1.41421356237309504880")

    # ---- Midpoint: the named cheat ---------------------------------------
    # −1 = i·i = √−1·√−1 "=" √((−1)(−1)) = √1 = 1. The false step is √a·√b = √(ab),
    # which holds only for a, b ≥ 0 (principal roots). Show the two sides really differ.
    lhs = sp.sqrt(-1) * sp.sqrt(-1)
    rhs = sp.sqrt((-1) * (-1))
    assert lhs == -1 and rhs == 1 and lhs != rhs
    for x_, y_ in [(2, 3), (4, 9), (0, 5)]:
        assert sp.sqrt(x_) * sp.sqrt(y_) == sp.sqrt(x_ * y_)  # fine for non-negatives
    v["cheat"] = {
        "steps": ["−1 = i · i", "= √−1 · √−1", "= √((−1)(−1))", "= √1", "= 1"],
        "bad": 2,  # index of the false step
        "rule": "√a · √b = √(ab)  only if a, b ≥ 0",
    }

    # ---- Act III: the hunger --------------------------------------------
    # The harmonic series looks tame and diverges like ln n.
    H = {}
    s = 0.0
    for m in range(1, 1_000_001):
        s += 1 / m
        if m in (10, 100, 1000, 10**6):
            H[m] = s
    assert abs(H[10] - float(sp.harmonic(10))) < 1e-12
    for m, h in H.items():
        assert abs(h - (math.log(m) + 0.5772156649)) < 1 / m  # H_n ≈ ln n + γ
    v["harmonic"] = [[m, fmt(h, 2)] for m, h in H.items()]  # 2.92, 5.18, 7.48, 14.39
    # Halving: 1 + ½ + ¼ + … = 2. Exact partial sums are 2 − 1/2^(n−1).
    ps, acc = [], Fraction(0)
    for j in range(8):
        acc += Fraction(1, 2**j)
        ps.append(acc)
        assert acc == 2 - Fraction(1, 2**j)
    assert sp.summation(sp.Rational(1, 2) ** k, (k, 0, sp.oo)) == 2
    v["halves"] = [str(float(p)) for p in ps]  # 1.0, 1.5, 1.75, 1.875 ...
    # The rumour 1+2+3+… = −1/12: that is ζ(−1), the analytic continuation; the sum itself diverges.
    assert sp.zeta(-1) == sp.Rational(-1, 12)
    assert sp.summation(k, (k, 1, sp.oo)) == sp.oo
    v["zeta"] = {"claim": "1 + 2 + 3 + … = −1/12", "truth": "ζ(−1) = −1/12, but the sum → ∞"}
    # Doubling (∞'s growth) and compounding: (1 + 1/n)^n climbs but stops at e.
    comp = []
    for m in (1, 2, 4, 12, 365, 10**6):
        val = (1 + 1 / m) ** m
        comp.append([m, fmt(val, 4)])
    assert comp[0][1] == "2.0000" and comp[1][1] == "2.2500"
    assert sp.limit((1 + 1 / n) ** n, n, sp.oo) == sp.E
    assert abs((1 + 1e-6) ** 10**6 - math.e) < 2e-6
    v["compound"] = comp
    v["e"] = str(sp.N(sp.E, 16))
    v["doubling"] = [2**j for j in range(11)]

    # ---- Act IV: the turn that wins --------------------------------------
    # e^{ix}: every term of Σ (ix)^n/n! is the last one turned 90° and shrunk;
    # the steps spiral onto the unit circle. |e^{ix}| = 1, so it never runs off to ∞.
    x = sp.symbols("x", real=True)
    assert sp.simplify(sp.Abs(sp.exp(I * x)) - 1) == 0
    assert sp.simplify(sp.exp(I * x) - (sp.cos(x) + I * sp.sin(x))).rewrite(sp.exp) == 0
    assert sp.exp(I * sp.pi / 2) == I
    assert sp.exp(I * sp.pi) == -1
    assert sp.exp(I * sp.pi) + 1 == 0
    # The spiral for θ = π: partial sums of Σ (iπ)^n / n!.
    terms, z, spiral = [], 0j, []
    for m in range(26):
        t = (1j * math.pi) ** m / math.factorial(m)
        z += t
        terms.append([round(t.real, 6), round(t.imag, 6)])
        spiral.append([round(z.real, 6), round(z.imag, 6)])
    assert abs(z - (-1)) < 1e-12
    # The first partial sums (what the counter shows as each step lands).
    v["spiral"] = {"terms": terms, "sums": spiral, "labels": [cfmt(complex(*p)) for p in spiral[:12]]}
    assert v["spiral"]["labels"][1] == "1.00 + 3.14i"
    # The angles: θ = π/2 lands on i (i's home), θ = π on −1.
    v["theta"] = [["0", "1"], ["π/2", "i"], ["π", "−1"], ["3π/2", "−i"], ["2π", "1"]]
    for th, val in zip([0, sp.pi / 2, sp.pi, 3 * sp.pi / 2, 2 * sp.pi], [1, I, -1, -I, 1]):
        assert sp.simplify(sp.exp(I * th) - val) == 0
    # The five constants of the hook: 0, 1, i, e, π.
    v["euler"] = "e^{iπ} + 1 = 0"
    # ∞ · 0 is undefined (an indeterminate form): ∞ chokes on the 0.
    assert sp.oo * 0 is sp.nan
    v["choke"] = "∞ · 0 = ?"
    return v


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    v = values()
    if "--json" in sys.argv:
        print(json.dumps(v, ensure_ascii=False, indent=1))
        return
    print("all FIRST TURN maths checks pass")
    print("  Gauss:", v["gauss"]["line"])
    print("  i powers:", " → ".join(v["ipow"]))
    print("  √2:", v["sqrt2"])
    print("  cheat:", " ".join(v["cheat"]["steps"]), "| false step:", v["cheat"]["steps"][v["cheat"]["bad"]])
    print("  harmonic:", v["harmonic"])
    print("  halves:", v["halves"])
    print("  compound:", v["compound"], "→ e =", v["e"])
    print("  spiral (θ = π):", v["spiral"]["labels"])


if __name__ == "__main__":
    main()
