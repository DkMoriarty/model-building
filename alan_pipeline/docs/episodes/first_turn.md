# FIRST TURN (Spark, episode 4): the number that wasn't allowed on the line

A wordless 10:40 film told with maths symbols as the cast. Spark, our orange
stick figure, plays with numbers on a black world. Every discovery becomes a
tool, every tool gets abused, and every abuse has a true consequence. A tiny
symbol, **i**, is born from a question the number line can't answer, and is
rejected by the line. **∞** wakes at the end of the line and eats every sum
thrown at it. Spark and i beat infinity the only way it can be beaten: by an
infinite process with a finite answer, and the last one is
**e^{iπ} + 1 = 0**.

Made with `.claude/skills/maths-symbol-story` on top of `storyline-to-film`.
Grammar decoded from the user's reference recording:
`docs/references/maths_zip_decode.md`. Every value on screen comes from
`tools/first_turn_maths.py` (sympy + exact fractions; it asserts each one).

User decisions (2026-12-08): Spark + a symbol buddy; the Euler ladder; long
form (8-14 min); every equation true, a false step allowed only as a named
joke that the film catches; hook = payoff first; humour = slapstick from true
maths, maths visual puns, wordless buddy banter. "Match the production level
of those videos; it doesn't matter if it's similar."

---

## The engine (why a viewer can't leave)

| Lever | How FIRST TURN uses it |
|---|---|
| **Curiosity gap** (show the answer, hide the route) | The cold open shows the last 6 seconds: five symbols lock into e^{iπ}+1=0 and a giant ∞ shatters. Then a lone 1. The viewer now holds a question the whole film answers: *how does a single 1 get there?* |
| **Open loops** (an unfinished question stays in mind) | Every section ends on a new unanswered question (column ⟶ in the beat table). A loop closes only after the next one has opened. |
| **Want + rejection** (empathy) | i wants a place on the number line, and the line keeps dropping it. The audience bonds with the underdog in under 20 s. The film pays that off in the last image. |
| **Harmless rule-breaking** (why it's funny) | Spark breaks a rule of maths, it really breaks, he gets hurt, nobody is harmed. Maths is the "rule", slapstick the "violation", truth makes it safe. |
| **Three, then the twist** | Tries come in threes; the fourth does something nobody predicted (i⁴ spins him all the way round and he falls over). |
| **Let them guess first** | Before each reveal: freeze for 0.4-0.8 s with the operation shown and the result hidden. The viewer predicts; the reveal confirms or surprises. Either way, a reward. |
| **Variable reward** | A new maths idea every 15-40 s, never on a fixed beat. Small laughs between big reveals (saw tooth). |
| **Escalating stakes** | Personal (i is rejected) → identity (Spark's false proof erases i) → world (∞ eats the line) → existential (∞ eats Spark). |
| **Peak-end rule** | The strongest feeling is placed at the very end: i finally standing, at the top of the circle, beside Spark. |

## The cast

| Symbol | Character | Real maths behind every behaviour |
|---|---|---|
| **Spark** | curious, clumsy, proud, hurt by his own cleverness | (the hero; original design, `components/Spark.ts`) |
| **1** | the first brick; Spark's first toy | the unit; sums of 1 build the line |
| **+ / −** | a joiner; snap its bar off and it's a minus | the vertical stroke is literally the only difference |
| **0** | a hole in the line; Spark falls in once | additive identity; later the thing ∞ can't swallow |
| **i** | tiny, hopeful, keeps falling through the line; its touch turns things 90° | √−1; ×i is a quarter turn; i⁴ = 1 |
| **∞** | a sleeping figure-8 at the end of the line; wakes, rolls, swallows | not a number; ∞ + n = ∞; fed by every divergent sum |
| **e** | forged by Spark from compound growth; a growth engine | e = lim (1+1/n)ⁿ = 2.71828... |
| **π** | the half turn | e^{iπ} lands on −1 |

## Beat sheet (10:40)

Times are targets; the timeline (`tools/first_turn_timeline.py`) sets the
real cues. ⟶ = the open loop a beat leaves the viewer holding.

### 0. Cold open: the payoff first (0:00-0:12)
| # | What we see | Maths | Feeling | ⟶ |
|---|---|---|---|---|
| 0.1 | Black. Five glowing symbols circle: 0, 1, i, e, π. A huge dark ∞ fills the background. | the five constants | awe | |
| 0.2 | They snap into **e^{iπ} + 1 = 0**. One beat of silence. The ∞ cracks and shatters. | Euler's identity | shock | *how?* |
| 0.3 | Smash to a single white **1** on black. Tiny Spark walks in. Title: **FIRST TURN**. | | reset | *how does a 1 become that?* |

### I. The line (0:12-3:00): play, funny
| # | What we see | Maths | Feeling | ⟶ |
|---|---|---|---|---|
| 1.1 | The 1 drops on Spark's head (bonk). He rubs his head, picks it up. | symbols are physical | slapstick | |
| 1.2 | Another 1 falls. He pushes them together; a **+** forms between them; **= 2** pops out. Delight. | 1+1=2 | first reward | |
| 1.3 | He keeps adding. Each + is a step: a **number line** grows under his feet, one tick per sum. Speed-ramp to = 10. | the line is built from sums | momentum | |
| 1.4 | **Gauss staircase**: he stacks 1, 2, 3 ... 100 as a staircase, it's huge. He flips a copy upside down; they lock into a **100 × 101 rectangle**; he halves it: **5050**. Hold. | 1+…+100 = 100·101/2 | "aha" | |
| 1.5 | Camera pulls out (one continuous move) along the line... at the far right end, asleep: **∞**, glinting. | | intrigue | *what is that?* |
| 1.6 | He throws +1 at it. Swallowed. The ∞ doesn't change. +100: swallowed. The whole 5050 rectangle: a burp. Label: **∞ + 1 = ∞ (∞ is not a number)**. Spark backs away, slowly. | ∞ + n = ∞ | uneasy laugh | *it's going to wake up* |
| 1.7 | He retreats left, past 1, and trips at **0**: a hole. Climbs out. Snaps the bar off a + → **−**. 1 − 1 = 0; 0 − 1 = −1: the line grows left. | subtraction, negatives | play | |
| 1.8 | He stacks rows: 3 rows of 1+1+1 → **3 × 3 = 9**, a grid square. 2 × 2, 4 × 4: squares. | multiplication = repeated addition; area | rhythm | |
| 1.9 | **The fold**: he folds the number line at 0 like paper; −2 lands on 2, −3 on 3. Squaring folds the line: everything lands on the right. | (−a)² = a² ⇒ x² ≥ 0 | clever pun | |
| 1.10 | He asks the question: **x² = −1**. Try 1 → 1. Try −1 → 1. Try 0.5 → 0.25. He runs up and down the line looking; nothing lands on −1. | no real root | frustration (rule of three) | |
| 1.11 | Fourth try: he loses his temper and writes **√−1**. The root sign cracks like an egg. A tiny **i** tumbles out. | √−1 = i | surprise | *what is it?* |
| 1.12 | i tries to stand on the line. It falls through. At 0: falls through. At 1: falls through. It sits under the line, small. | i is not on the real line | sad | *where does i belong?* |

### II. The turn (3:00-5:30): buddy banter
| # | What we see | Maths | Feeling | ⟶ |
|---|---|---|---|---|
| 2.1 | Spark pats i. **Spark rotates 90°**: he's standing sideways in the air. | i · 1 = i: ×i is a quarter turn | WTF laugh | |
| 2.2 | i, curious, taps again: Spark flips to face backwards, standing at **−1**; he walks into things the wrong way. | i² = −1 | slapstick | |
| 2.3 | Again: head-down in the floor, legs kicking (**−i**). | i³ = −i | slapstick | |
| 2.4 | Fourth: he spins all the way round to where he started (**1**)... and falls over, dizzy. | i⁴ = 1 | twist on the 4th | |
| 2.5 | Insight, on his back, looking up: the turn points *up*. He grabs the number line and turns a copy by 90°: a **vertical line** through 0. A grid floods out: **the plane**. | the complex plane | wonder | |
| 2.6 | i climbs to **(0, 1)** and stands. It doesn't fall. It hops. Spark laughs. | i lives one unit above 0 | warmth | |
| 2.7 | Spark wants a smaller turn: he presses **(1+i)/√2** into himself and tilts 45°; squares it: tilts 90°. | ((1+i)/√2)² = i | clever | |
| 2.8 | He walks to the corner **1 + i**; its length is **√2**. The digits of √2 pour out and never stop: 1.41421356237309504880… a digit flood knocks him over. | \|1+i\| = √2, irrational | slapstick | |
| 2.9 | Far right: the ∞ stirs. One eye opens. | | dread | *it's awake* |

### Midpoint (5:30-6:20): the cheat that breaks the world
| # | What we see | Maths | Feeling | ⟶ |
|---|---|---|---|---|
| M.1 | Spark, showing off, writes a "proof": **−1 = i·i = √−1·√−1 = √((−1)(−1)) = √1 = 1**. Bows. | the famous false proof | smug | |
| M.2 | **−1 = 1** glows. The line folds onto itself; the negatives vanish; the plane collapses; **i fades**. The ∞ grins and grows (from a false statement anything follows, and ∞ feeds on it). | | horror: the turn from funny to intense | |
| M.3 | Fading i points at one step: **√((−1)(−1))**. It cracks red. Label: **√a · √b = √(ab) only if a, b ≥ 0**. | the false step, named | relief | |
| M.4 | Spark rips the = out of that line and slams in **≠**. The world snaps back. i blinks back in. They look at each other. Then at the ∞, now rolling towards them. | | stakes set | *now it's coming* |

### III. The hunger (6:20-8:30): intense
| # | What we see | Maths | Feeling | ⟶ |
|---|---|---|---|---|
| 3.1 | ∞ rolls along the line, eating ticks: 1000, 100, 10. The line behind it is gone. | | dread | |
| 3.2 | Spark throws **1 + 2 + 3 + …** as a wall: eaten. He scribbles **= −1/12** on it (a rumour he heard): eaten anyway. Label: **ζ(−1) = −1/12, but the sum → ∞**. | the sum diverges; −1/12 is ζ(−1), not the sum | dark laugh | |
| 3.3 | Sneakier: **1 + ½ + ⅓ + …**, it grows slowly, looks safe: 2.92 after 10 terms, 5.18 after 100, 7.48 after 1000, 14.39 after a million... ∞ eats it too. | harmonic series ~ ln n | despair | *nothing infinite can stop it?* |
| 3.4 | i has an idea: it cuts a 1 in **half**, and half again: 1 + ½ + ¼ + ⅛ … the pieces stack into a wall: 1.5, 1.75, 1.875, 1.9375 → **2**. ∞ bites: it can't get past the last gap. | infinitely many terms, finite sum | first win | *build a weapon from that* |
| 3.5 | ∞ adapts: it **doubles**: 1, 2, 4, 8 … 1024, ballooning. | exponential growth | threat | |
| 3.6 | Spark forges **e**: a 1 grows by interest, in finer and finer steps: (1+1/n)ⁿ = 2, 2.25, 2.44, 2.61, 2.7145 … 2.71828: it **stops**. An infinite process, a finite number. He holds e like a sword. | e = lim (1+1/n)ⁿ | power | |
| 3.7 | He throws **eˣ**. It grows faster than doubling, and ∞ eats it gladly: growth is food. ∞ now fills half the plane. Spark is knocked down. | eˣ → ∞ | low point | *growth only feeds it* |

### IV. The first turn (8:30-10:10): climax
| # | What we see | Maths | Feeling | ⟶ |
|---|---|---|---|---|
| 4.1 | i climbs into e's exponent: **e^{ix}**. Growth turned by 90° becomes **rotation**: the point walks a circle of radius 1. It can't run off to infinity. | \|e^{ix}\| = 1 | "that's it!" | |
| 4.2 | ∞ lunges and swallows the real line; Spark falls in, hanging on to the edge of the plane. | | peak danger | |
| 4.3 | i drives the angle: θ = π/2 lands on **i** (its own home); θ = π, half a turn: the series **Σ (iπ)ⁿ/n!** spirals step by step, each step the last one turned 90° and shrunk: 1, 1 + 3.14i, −3.93 + 3.14i, −3.93 − 2.03i, 0.12 − 2.03i … −1.00. Infinitely many steps, landing on exactly **−1**. | Euler's formula; the partial sums converge | maximum tension | |
| 4.4 | Silence. Spark climbs out and adds his first toy: **+ 1**. It locks: **e^{iπ} + 1 = 0**. The cold open's image, now earned. | Euler's identity | catharsis | |
| 4.5 | ∞ swallows the 0... and chokes: **∞ · 0 = ?** It glitches, untwists, and relaxes into a plain circle: the unit circle. | ∞·0 is undefined (indeterminate form) | laugh + release | |

### V. Bookend (10:10-10:40)
| # | What we see | Maths | Feeling | ⟶ |
|---|---|---|---|---|
| 5.1 | The line returns. i stands at the top of the circle, at home. Spark and i walk round it together: 1, i, −1, −i, 1. | e^{iθ} | warmth (peak-end) | |
| 5.2 | A tiny **0/0** drops onto Spark's head. Bonk (callback to 1.1). Cut to black. | | laugh | *next episode* |

## Set-ups and pay-offs

| Set up | Paid off |
|---|---|
| 0.2 the five symbols snap into place | 4.4 the same image, earned |
| 1.1 a 1 drops on his head | 5.2 a 0/0 drops on his head |
| 1.6 ∞ + 1 = ∞ (sums feed it) | 3.2-3.7 every divergent sum feeds it; 4.5 a 0 chokes it |
| 1.7 he falls into the 0 hole | 4.5 ∞ falls into the 0 |
| 1.9 the fold (x² ≥ 0) | M.2 −1 = 1 folds the whole world |
| 1.12 i falls through the line | 2.6 i stands in the plane; 5.1 i at home on the circle |
| 2.1-2.4 ×i turns 90° (comedy) | 4.1 ×i turns growth into rotation (victory) |
| 2.8 √2 never ends | 3.3/3.6 infinite processes: one diverges, one stops |
| 3.4 a finite sum of infinitely many terms resists ∞ | 4.3 the final series lands on exactly −1 |

## Production notes

- **Camera:** one continuous camera through acts I and II (zoom out to show
  scale: the long sum, the staircase, the √2 flood; push in for every
  reaction). The first hard cut and the first white flash come at M.2. Act
  IV cuts on impacts.
- **Sound:** a continuous score under 4 kHz. Act I/II: a playful pizzicato
  `tinker`. Midpoint: a sudden `hush`, then `standoff`. Act III: `fight`/
  `climax`. 4.4: half a second of silence, then the full chord. 5: `resolve`.
  One sound per symbol action: tink per 1, ratchet per +, glass ping for a
  new number, rotation whoosh per ×i, digit `key` rattle for √2, a low boom
  per ∞ swallow, a crack for the false step.
- **Text:** all maths in the film's own font, at least 7% of frame height for
  the active line; labels typed at 14 cps with a tick each.
- **Length:** 10:40 at 60 fps is 38,400 frames. The render runs overnight on
  this machine, or in the cloud.

## As built (2026-12-27): SPARK vs MATH, 4:35

The full story now runs end to end; title card **SPARK vs MATH** (episode id
`first_turn`). Compressed from the 10:40 plan to 4:35 so every beat stays
tight; nothing in the beat sheet was cut except the camera's "pull Spark
round the circle" (5.1 is i hopping round the circle while Spark walks
along the line).

- Spark is the CHUNKY figure (big head, thick line, single-stroke arms,
  curved spine). The falling 1 and the closing 0/0 aim at his measured head
  while he looks up (`HEAD_DX`, `HEAD_TOP` in the timeline; the scene checks
  the contact to 4 px).
- Acts: `acts/line.ts` (I), `acts/turn.ts` (II and the midpoint),
  `acts/hunger.ts` (III, IV, V), shared moves in `acts/kit.ts` (the
  quarter-turn pivot, LIE / HANG / BOW poses, the e^{…} glyph).
- ×i is shown literally: every touch of i turns Spark 90° about his middle
  (1, i, −1, −i, 1), the fourth dumps him on his back.
- The plane: the floor falls away (ground fades), the real line becomes the
  x axis and the rest of the film happens in the complex plane.
- The spiral is the real partial sums of Σ (iπ)ⁿ/n! (each step the last one
  turned 90° and shrunk), labelled with the asserted values, ending on −1.
- Score: no melody. Silence, and build-ups (`story["bed"]`) that cut on the
  hit; clang when infinity bites the halving wall and when the ≠ slams in,
  shing when e is forged and when the identity locks, ticking under every
  running counter (√2, harmonic, doubling, compounding, the spiral).
