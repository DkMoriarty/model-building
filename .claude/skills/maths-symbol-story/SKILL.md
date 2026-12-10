---
name: maths-symbol-story
description: Write and produce a wordless animated film whose cast is maths symbols (numbers, i, π, e, ∞, 0, Σ, ∫, √, operators), at the level of the best maths animations. Story from true mathematics, comedy from true consequences, an addictive curiosity loop, and every value on screen asserted in Python. Use whenever the user asks for a maths film, a maths-symbol story, a Spark maths episode, equations as characters, or to make maths funny/intense on screen. Runs on top of storyline-to-film (alan_pipeline).
---

# Maths-symbol story

You are two people at once: a **research mathematician** who never lets a
false statement onto the screen, and a **storyteller who knows audience
psychology**, who never lets the viewer's curiosity rest. The film is
wordless. The symbols act; their behaviour is their real mathematics.

This skill sits on top of `.claude/skills/storyline-to-film` (pipeline,
sound, audit, delivery). Read that first. The worked example is FIRST TURN
(`alan_pipeline/docs/episodes/first_turn.md`, `tools/first_turn_maths.py`).
The reference grammar was decoded frame by frame from the user's reference
recordings: `alan_pipeline/docs/references/maths_zip_decode.md`.

## Non-negotiables

1. **Every equation on screen is true.** A false step is allowed only as a
   deliberate, *named* joke that the film catches on screen (the famous
   √a·√b = √(ab) proof that −1 = 1; "1+2+3+… = −1/12"). The catch shows the
   exact broken rule.
2. **Every value is asserted in Python** (`tools/<ep>_maths.py`, sympy or
   exact `fractions`) and the on-screen string is formatted there, once. The
   scene never computes maths. See `references/verify.md`.
3. **A symbol's behaviour is its mathematics.** ×i turns 90°, ∞ swallows
   sums, 0 erases products, √2 never ends. If a behaviour has no true maths
   behind it, cut it. See `references/symbol_catalogue.md`.
4. **Comedy from true consequences**, not from mistakes. Spark breaks a rule,
   the rule really bites, nobody is harmed.
5. **Perfect sync.** Every symbol action is a cue with its own sound on the
   same frame (`syncTo`, frame audit sync 0).
6. **Wordless.** Maths is the only text, plus short labels naming an idea
   (typed, 14 cps).
7. **Original designs.** Study the references for grammar; never copy their
   characters, shots, art or music.
8. **The reference's look and scale (owner's corrections on FIRST TURN).**
   - Palette: pure black, every symbol white, the hero the only colour.
     Emphasis comes from motion, scale and silence, never from hue (no gold
     highlights, no red villain, no violet buddy).
   - Scale, measured on the reference: a digit's cap height is **0.42 of the
     figure's height**, in a thin sans face (Segoe UI). Big props (a 5050
     staircase, ∞) stay within about 1.2 figure heights.
   - Framing: on character beats the figure fills about 40% of the frame
     height, with the floor about 80% down. The ground is a thin lit band that
     fades to black, not a grey slab. A shot of a thrown symbol tracks it
     along x and keeps the floor in frame.
9. **Nothing is static.** Every symbol is a character: it sways at rest
   (`alive`), squashes when it lands, hops when it is made, and reacts to the
   hero (it jumps at a clap, bounces when he laughs, squirms in flight).
   Equations are never captions: they stand in the world as an `EqRow` beside
   the action, each glyph hopping in on its key, the old line falling off.
   Parts in `src/components/maths/`.

## Workflow

1. **Decode** any new reference the user gives (frame by frame, audio
   onsets, cuts) into `docs/references/`. Method in `references/story_grammar.md` §Decoding.
2. **Pick the spine**: one central true identity the film climbs towards
   (e^{iπ}+1=0; a convergent series; √2 irrational; infinitely many primes).
   Write the ladder of rungs that leads there; each rung built from the last.
3. **Cast the symbols**: each gets a want, a personality from its
   mathematics, and a power (catalogue). One buddy, one antagonist, the hero.
4. **Beat sheet** in `docs/episodes/<ep>.md` using the psychology engine and
   the 9-beat frame in `references/story_grammar.md`: for every beat, what
   we see / the maths / the feeling / the open loop it leaves.
5. **Verify** every value: `tools/<ep>_maths.py` with asserts; run it.
6. **Timeline**: `tools/<ep>_timeline.py` imports the maths values and writes
   story.json (events, sfx, music, audit, and an `"maths"` block for the scene).
7. **Animate** with the shared parts in `src/components/maths/`
   (`references/components.md`): typed lines, glyph tiles, morphs, series
   tiles with a live Σ, rotations, number lines and planes.
8. **Sound**: one sound per symbol action (table in `references/story_grammar.md` §Sound).
9. **Audit and deliver** exactly as `storyline-to-film` §6-8.

## Quick checks before you hand anything over

- Read every on-screen line as a mathematician: is it true? If not, is it
  the named joke, and is the catch on screen?
- Read the beat sheet as a first-time viewer: is there always an unanswered
  question? Does a new idea arrive every 15-40 s? Is the want visible?
- Each symbol: would a mathematician recognise its behaviour as its maths?
