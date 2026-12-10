# Verifying the maths

Every number, equation and label on screen comes from `tools/<ep>_maths.py`.
That file computes it, asserts it and formats the string. The timeline imports
`values()` and writes them to story.json (`"maths"`, passed through to cues.json);
the scene only displays strings and positions from there.
Worked example: `alan_pipeline/tools/first_turn_maths.py`.

## Rules

- **V1 Symbolic first.** Identities with sympy:
  `assert sp.simplify(lhs - rhs) == 0`, `sp.exp(sp.I*sp.pi) == -1`,
  `sp.limit(...)`, `sp.summation(...)`, `sp.solveset(..., domain=sp.S.Reals)`.
- **V2 Exact arithmetic** for anything rational: `fractions.Fraction`
  (geometric partial sums, Gauss, rearrangements).
- **V3 Series:** assert both the closed form and a long partial sum
  (`abs(partial(N) - closed) < tol`), and print the partial sums the counter
  shows. A divergent series is asserted to grow past a bound
  (H_n ≈ ln n + γ within 1/n).
- **V4 Named jokes** are asserted to be false where the film says so:
  `assert sp.sqrt(-1)*sp.sqrt(-1) != sp.sqrt((-1)*(-1))`, and the rule's
  valid domain is asserted true (`sqrt(2)*sqrt(3) == sqrt(6)`).
- **V5 Undefined things** are asserted undefined: `sp.oo*0 is sp.nan`,
  `1/sp.Integer(0) == sp.zoo`.
- **V6 Each displayed string** is built in the maths file from the checked
  value, never retyped in TypeScript.

## Formatting

- A running counter **truncates** (never shows a digit it hasn't reached):
  `fmt(x, d)` in first_turn_maths.py. A final result is **rounded** and
  says so only if it matters.
- Decimals: counters 2 places; limits that matter (e) 4 places on the way, the
  full constant at the end; spilling digits (√2, π) 40+ places from
  `sp.N(x, 41)`.
- Complex numbers: `a ± bi` with 2 decimals, `−` (U+2212) for minus,
  "0.00" never "−0.00".
- Use real typography: − (U+2212), × (U+00D7), · (U+00B7), √, π, ∞, ½ ⅓ ¼,
  superscripts in the scene's glyph layout (not Unicode superscripts) when
  they're animated.

## Run

```
python tools/<ep>_maths.py          # asserts all, prints the table
python tools/<ep>_maths.py --json   # the values the timeline uses
```

`sympy` is in `tools/requirements.txt`. On Windows, force UTF-8 output
(`sys.stdout.reconfigure(encoding="utf-8")`) or printing ∞/− crashes.
