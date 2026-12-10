# Story grammar for maths-symbol films

Decoded from Animation vs. Math (Alan Becker) and an Alan-Becker-style physics
reel (`alan_pipeline/docs/references/maths_zip_decode.md`), turned into rules.
Rule numbers (G1…) are cited in episode docs.

## The core loop (every 15-40 s)

**G1. Play → rule → abuse → consequence.** The hero pokes a symbol; the
maths answers; he pushes the rule until it bites; the bite is true.
(Adding until the sum is a thread across the screen; 6 ÷ 0 as subtraction
that never ends; √−1 cracking open.)

**G2. Every discovery becomes a tool, and tools escalate.** Each rung is
built from the last: 1 → + → − → × → ÷ → powers → √ → i → the plane →
the circle → π → e → e^{iθ} → Σ. The climax uses the whole ladder.

**G3. Combination is conflict.** Two symbols meeting = an operation = an
event with a result and a reaction.

**G4. Small change, big result.** Change one symbol (a term moved, r + 0.2 →
r + 17, a bracket, a sign) and the world changes. The user loves this:
use it at least once per act.

**G5. Show the definition, not the name.** ÷ is shown as repeated
subtraction; × as stacked rows; i as a quarter turn; e as compounding that
stops. The label comes after the picture.

## The psychology engine

| Rule | Mechanism | How to apply |
|---|---|---|
| **P1 Payoff-first hook** | curiosity gap | 0-12 s: show the final image (the identity locking, the villain breaking), then cut to the simplest start (a lone 1). |
| **P2 Open loops** | an unfinished question stays in mind | Every section ends on a question the next section answers; never close a loop before opening the next. Write the ⟶ column. |
| **P3 Want + rejection** | empathy for the underdog | The buddy symbol wants something the maths denies it (i wants a place on the real line). Pay it off in the last image. |
| **P4 Harmless rule-breaking** | why it's funny | Maths is the rule; slapstick is the break; truth keeps it safe. The hero is hurt by his own cleverness, never badly. |
| **P5 Three, then the twist** | pattern, then surprise | Three tries the same way; the fourth does something unexpected (i⁴ spins him all the way round, and he falls over). |
| **P6 Let them guess** | prediction | Hold 0.4-0.8 s on the written operation with the result hidden, then pop it. |
| **P7 Variable reward** | slot-machine pacing | A new idea every 15-40 s, irregular; small laughs between big reveals (saw tooth). |
| **P8 Escalate the stakes** | | personal → identity → world → existential. |
| **P9 Peak-end** | memory is the peak and the end | Spend the most emotion on the final image; end with a small laugh and an open loop for the next film. |
| **P10 The turn** | tonal contrast | Funny for the first half, then one beat turns it intense (an ambush, or a cheat that breaks the world). After it, the camera can cut and flash. |

## The 9-beat frame, mapped onto maths

From `storyline-to-film/references/story.md`:

| beat | in a maths film | FIRST TURN |
|---|---|---|
| 1 world | one symbol, one rule | a lone 1; sums build the line |
| 2 want | an equation to balance, a place to belong | x² = −1 has no place; i wants one |
| 3 goal object in frame | the unsolved line on screen | x² = −1 written above the line |
| 4 first try | the obvious method | try 1, −1, 0.5 |
| 5 obstacle | no real root / it diverges / ÷0 | the fold: x² ≥ 0 |
| 6 twist | a new kind of number / move | √−1 cracks: enter i |
| 7 low point | the hero's own cleverness backfires | the false proof erases i; growth feeds ∞ |
| 8 breakthrough | a planted tool combines with another | i in e's exponent: growth becomes rotation |
| 9 bookend | the first image, earned | e^{iπ}+1=0, i home on the circle |

## Timing

- **T1 Holds:** 0.4-0.8 s before a result pops; 1-2 s reaction after a big one.
- **T2 Speed-ramps** for repetition: 10 additions in 2 s, then a hold.
- **T3 Zoom-out for scale** whenever "how far have we come" is the joke
  (the long sum, the ÷0 tower, √2's digits). In the reference the score's
  hits stop during that zoom (4.5 s).
- **T4 One continuous camera** for the playful half (the reference has zero
  hard cuts in its first 7 minutes). The first cut or flash marks the turn (P10).
- **T5 Text** at least 7% of frame height for the active line; at most one
  new line at a time.

## Sound

- A continuous score, low-passed at 4 kHz, getting **brighter as stakes rise**
  (reference: spectral centroid 900 Hz → 1,665 Hz at the swarm → 1,180 Hz at
  the end).
- 2-4 sound hits per second in play sections, one per symbol action.
- **Silence only for the emotional turn** (reference: the only two silences
  in 12 minutes are the quiet after the boss).

| action | sound kind (`build_space_audio.py`) |
|---|---|
| a digit lands | `tink` |
| + / = forms | `ratchet`, `pop` |
| a result pops | `blip` or `ding` (big) |
| a symbol snaps / breaks | `crack` |
| ×i quarter turn | `whoosh` + `zap` |
| digits pour out (√2, π) | a run of `key` |
| ∞ swallows | `boom` (low) + `thud` |
| a series term lands | `tick`, pitch rising |
| the false step is caught | `buzz` + `glitch` |
| the identity locks | silence 0.5 s, then `ding` + `shimmer` |
| hero hurt | `thud` + `oof`; laugh, sigh as needed |

## Decoding a new reference

1. Crop to the picture area (phone recordings carry UI), sheets at 1 fps with
   timestamps: `crop=...,fps=1,scale=288:-1,drawtext=fontfile=arial.ttf:text='%{pts\:hms}',tile=5x5`.
2. Read every sheet; zoom full-res crops where labels are small.
3. Audio: onsets (spectral flux), tempo (autocorrelation), centroid,
   quiet gaps; check for speech (whisper).
4. Cuts: `select='gt(scene,0.25)',showinfo`.
5. Write the per-video timeline table (t / on screen / maths / combines with /
   result / why it works / sound), then check every equation as a mathematician.
