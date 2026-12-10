# Symbol catalogue: behaviour = mathematics

For each symbol: what it does on screen, and the true statement that makes
the behaviour honest. "Check" names the assert to put in `tools/<ep>_maths.py`.

| symbol | personality | on-screen behaviour | the maths | check |
|---|---|---|---|---|
| **1** | the first brick | summed into lines, stacked into grids | the unit; n = 1+…+1 | `sum([1]*n) == n` |
| **+** | joiner | joins two blocks; snap its bar off → − | addition | |
| **−** | a + with its bar snapped off | cuts; walks the line left into negatives | subtraction; negatives | |
| **×** | stacker | stacks n rows of a block; tilts into / | repeated addition; area | `3*3 == 3+3+3` |
| **÷** | butcher | hacks equal pieces off until 0; counts the hacks | repeated subtraction | `6//2 == 3` via a loop |
| **0** | a hole / an eraser / a shield | swallows a product; ÷0 builds a tower that never reaches 0 | 0·x = 0; x/0 undefined | `sp.zoo == 1/sp.Integer(0)` |
| **=** | the referee | glows when true, cracks when false; ripped out and replaced by ≠ | equality | sympy `simplify(lhs-rhs)==0` |
| **²** | the folder | folds the line at 0 like paper; everything lands right of 0 | (−a)² = a² ⇒ x² ≥ 0 | `solveset(x**2+1, x, Reals) == EmptySet` |
| **√** | a hook; cracks like an egg on a negative | √−1 hatches i | principal root; x^{1/2} | `sqrt(-1) == I` |
| **√2, π, e** | spillers | digits pour out and never stop | irrational (π, e transcendental) | `N(sqrt(2), 41)` |
| **i** | small, hopeful, rejected by the line | falls through the real line; touching turns things 90°; stands at (0,1) in the plane | i² = −1; ×i rotates by 90°; i⁴ = 1 | `[I**k for k in 1..4] == [I,-1,-I,1]` |
| **(1+i)/√2** | half a turn of i | tilts 45° | its square is i | `expand(w**2) == I` |
| **e** | forged from growth; a growth engine | a 1 compounding in finer steps that stops at 2.718… | e = lim (1+1/n)ⁿ | `limit((1+1/n)**n, n, oo) == E` |
| **eˣ** | growth | flies off; feeds ∞ | eˣ → ∞ | |
| **e^{iθ}** | growth turned 90° | walks the unit circle; never escapes | \|e^{iθ}\| = 1; Euler's formula | `exp(I*pi) == -1` |
| **π** | the half turn | angle π lands on −1; splits into cos and sin | e^{iπ} = −1; arc/radius | |
| **Σ** | an army / a staircase | terms land one by one with a live running sum | partial sums; convergence | assert partial sums against the closed form |
| **1+½+¼+…** | a wall | finite length 2, infinitely many bricks | geometric series | exact `Fraction` partial sums = 2 − 2^{1−n} |
| **1+½+⅓+…** | a slow trickle that looks safe | grows forever: 2.92, 5.18, 7.48, 14.39 | harmonic, ~ ln n + γ | numeric H_n vs ln n + γ |
| **1+2+3+…** | food for ∞ | swallowed; the "−1/12" label doesn't save it | diverges; ζ(−1) = −1/12 is analytic continuation | `zeta(-1) == -1/12`, `summation(k,(k,1,oo)) == oo` |
| **Riemann rearrangement** | a shape-shifter | move the terms, the sum goes anywhere | conditionally convergent series | ln2 + ½ln(p/q) vs long partial sum (FIRST STAR) |
| **∞** | sleeps at the end of the line; swallows sums; chokes on 0 | ∞ + n = ∞; fed by divergence; ∞·0 is undefined | not a number; limits | `oo + 1 == oo`, `oo*0 is nan` |
| **primes** | refuse to split | a composite bursts into prime cubes; a prime won't break | unique factorisation | `prod(factor(n)) == n` (FIRST STAR) |
| **∫** | a staff that sweeps area | the area fills while the bound runs to ∞, then stops | improper integral | closed form vs numeric (FIRST STAR) |
| **±** | a fork | splits a path in two (the quadratic's two roots) | quadratic formula | sympy `solve` |
| **≠** | the referee's red card | replaces a false = | | |
| **f(•)** | armour with an input slot | the hero wears a function; anything fed in comes out changed | functions | |

## Named jokes (false steps the film is allowed to show and must catch)

| the cheat | where it breaks | the on-screen catch |
|---|---|---|
| −1 = i·i = √−1·√−1 = √((−1)(−1)) = √1 = 1 | √a·√b = √(ab) needs a, b ≥ 0 | the step cracks red: "√a · √b = √(ab) only if a, b ≥ 0" |
| a = b ⇒ a² − b² = ab − b² ⇒ (a+b)(a−b) = b(a−b) ⇒ a+b = b ⇒ 2 = 1 | divides by a − b = 0 | the ÷(a−b) turns into ÷0 and the tower of −0 appears |
| 1 + 2 + 3 + … = −1/12 | the sum diverges; −1/12 is ζ(−1) | ∞ eats the sum with its label; "ζ(−1) = −1/12, but the sum → ∞" |
| ∞ − ∞ = 0 | indeterminate | the two ∞ fight and the result is "?" |
| 0/0 = 1 | indeterminate | the 0/0 refuses to sit on the line |
