# Learning log

Everything learned while building these films, in one place. Each entry
says where it came from and where the rule now lives. Add to it every time
a study or a mistake teaches something.

## Studies (technique only; nothing downloaded)

| date | source | what we learned | where it lives |
| --- | --- | --- | --- |
| 10-13 | "Animation vs. Geometry", passes 1 and 2 | figure construction in head units, stroke weight, 3–8 f anticipation, 2–4 f holds, line tiers 3 : 2 : 1, composition (ground at two-thirds, lead room), shot lengths | style bible §2, §3, §5 |
| 10-14 | "Animation vs. Coding", technique pass | three shake tiers, reaction freeze 6–12 f, contact squash, silence before the climax, a sound for every spawn | §3, §4, §8, §9.3 |
| 10-14 | "Animation vs. Coding", story pass | the hook = the first try refused; the child loop; cause → effect → new question; the tool turns on its maker; the bookend | §7, `references/animation_vs_coding_story.md` |
| 10-14 | Math, Physics, Animator vs. Animation, Minecraft: clarity | the want is an object in frame; gaze → reach → move; want/try/result/reaction loop; reaction holds; rule of three; same-shot causality; pay-offs | §7 C1–C10, `references/clarity_study.md` |
| 12-08 | two "physics" reels the user screen-recorded (an orange stick figure and a fallen star; frames sampled at 1 fps, watched as a viewer) | a single toy (a fallen star) carries a whole physics lesson; each law is discovered by playing, then named by a quiet spaced-caps label with real numbers; each result is the next problem; the stage widens (flat ground → hills → whole scenes) as the ideas grow; a cliffhanger end card | FIRST STAR (`docs/episodes/first_star.md`) |
| 10-14 | "Animation vs. Coding", code-on-screen pass | type 10–14 chars/s with a cursor and 1:1 key clicks; the active line ≥ 8% of frame height; push in on the code, hold ≥ 1 s, pull back for the reaction; the result fires within 6 frames of Enter | §5 K1–K6, `references/code_on_screen.md` |

## Lessons from our own mistakes and feedback

| lesson | how we found it | rule now |
| --- | --- | --- |
| Narration that explains is worse than showing | user feedback on the space duel | voice only for a cold open and dialogue |
| Figures must be measured, not eyeballed | user feedback | `figureSpec.ts`, head-unit ratios |
| A film needs a small toy first, then the story | user feedback | §7 "open small" |
| Empty backgrounds feel dead; props must come and go | user feedback | §5 background-prop rules |
| **The audience must always know what the character wants** | user feedback on FIRST LIGHT ("nobody understood he invented the machine") | §7 C1–C10; every episode gets a want → try → result → reaction map |
| **Show the code itself, close up, then pull back** | user feedback on FIRST GAME | §5 K1–K6 |
| **Whatever the character does must work exactly as in the real world**, in 2D | user feedback on FIRST GAME | K5; physics constants live in `story.json` and drive both the timeline and the picture |
| A bare `yield` task is cancelled with its parent | frozen effects in the space duel | `stage.spawn` |
| Hand-rolled screen-to-world maths drifts 100+ px | the nut catch missed | `toWorldLocal` / `worldOf` |
| `rgba()` with alpha in exponent notation crashes the canvas | FIRST LIGHT render failure at 2:15 | `withAlpha` prints fixed-point |
| Sounds authored as offsets from an event are tied to it | audit false positives | `frame_audit.py` treats offset sounds as anchored |
| Medium close-ups crop at the knees by design | audit false positives | subject audit skips feet at zoom ≥ 1.8 |
| **Keep the approved half; grow the story from its last beat** | user feedback on FIRST GAME v3 ("perfect till he invents the game") | v4 keeps 0–55 s exactly as it was; the new half starts at the computer losing |
| The villain's power should come from what the hero just did | the computer learns *because* it lost | §7: cause → effect → new question |
| A rule the audience can count beats a rule they must remember | "win 3 games" | three lock lights on the door and in every round's HUD; one lights per win |
| A physics plan must check the outcome it promises | the red cars must not be able to stop | `first_game_plans.race` asserts stopping distance > room, the jump span > gap, and that no two cars overlap |
| One lane can't hold a chase where the hero brakes | a red car would have hit Spark from behind | two lanes in side view: rammers pull into the far lane, then can't stop |
| A jump that lands level needs both edges level | the kicker lifts the car 37 units | the far side of the gap is raised by the kicker's rise |
| Aimed hazards need a moving target | falling blocks at fixed spots let Spark stand still | `dodge(aim=True)`: each block aims at where Spark stands when it drops |
| **The score must be heard, end to end** | user feedback on FIRST GAME v4 ("music hasn't come") | music measured per section; no gaps between sections; `musicGain` per episode (FIRST GAME: x2.2, about +7 dB) |
| **Measure the music where people listen: phone speakers** | user still couldn't hear the music after +7 dB | the score's energy was below 300 Hz (bass, kick, low pads), which phones don't play; every FIRST GAME section now carries a melody at 500 Hz - 1 kHz, and the check measures the 300 Hz - 4 kHz band |
| **Dramatic beats need their own sound, not just music** | user feedback: anger, wins, hits, falls, relief and the cars all needed sound | angry computer = heartbeat panic bed + two-tone alarm with the music ducked under it; a laugh on every win; falling whistle + "oof" on every fall and hit; a relief sigh; engines whose pitch follows each car's real speed, tyre screech on braking, crash on every bump |
| Contrast beats volume | the alarm measured only +2 dB louder until the music was ducked | `musicDuck` in story.json drops the score under a moment that a sound must own |
| **A voice needs a throat, not a chord** | user: the laugh sounded robotic | laughs come from a glottal pulse source (jitter, shimmer, breath) through vocal-tract resonances, uneven syllables, an in-breath and a small room; a different seed per laugh |
| **Comfortable listening: no harsh highs** | user: the game music was "too itchy" | soft chiptune tone (first odd harmonics only), melody kept between G4 and G5, the score low-passed at 4 kHz; energy above 4 kHz fell from 4% to 0.2% |
| **A physics lesson needs a world built for it** | FIRST STAR | a 20 m planet with g = 9.8 m/s²: the gravity that returns every throw also gives orbit (one lap in 10 s) and escape (19 m/s), so one rule teaches four ideas |
| An escape path bends ~130° before it leaves; the target in the sky must be where the path goes | FIRST STAR | the release point is solved for the heading (`solve_escape_arc`); the bookend cuts home, where that direction is in Spark's sky |
| A camera that follows a body can't read that body's position through the camera | circular-signal crash | `first_star/world.ts: worldOf` multiplies transforms only up to the world node |
| Big pull-outs swing the subject out of frame when camera and zoom are lerped separately | F3s flags at the orbit pull-out | `camTo(..., anchor)`: the subject glides straight across the screen while the zoom changes geometrically |
| Retiming the timeline moves every cue: never check stills against an old cue list | stills "showed" the sling releasing a second early | re-print cues.json after every timeline change |

### FIRST STAR: equation tiles (user: "make him play with equations, its parameters, and how the equation and his fights unfold")
- An equation as **props** works when every value on it is the value the
  picture obeys: v from the throw, the right side read live from the
  star's height. Parameter play = turn one knob, watch one number.
- Lay props out against every planned path first (landing points, orbit
  height, faceplant reach) and record the clearances in the timeline.
- Check a character's feet against props **per frame** during a leap; the
  first failure was at take-off (crouched toes over a tile edge), not at
  the apex. Fix by moving the take-off spot, not by loosening the check.
- A prop in front of the face hides readouts: hold the star behind him
  while he works the dial; place readouts where the head is not.
- Sounds for a fight with an object: heavy thud + crash on contact, an oof
  just after, small thuds for every hop landing, a grind for the strain.

### FIRST STAR: hardcore maths (user: "too basic... primes, quadratic, integral... funny"; "move one number and the result gets chaotic")
- "Basic" meant one equation, one idea. What lands: several branches of
  maths, each a *physical* gag whose punchline is a true theorem (i as a
  quarter turn, primes as unbreakable blocks, Riemann's rearrangement as
  chaos, an endless curve with finite area).
- Let the maths fail the character before it saves him: the flat-g
  quadratic is honestly wrong on a 20 m world, and that is the comedy and
  the reason for the integral.
- Assert every theorem shown in the timeline (factorisation product,
  partial sums of each rearrangement, D < 0) so a number can't drift.
- Typed text and flying glyphs need their own lead times: spawn reaction
  poses instead of yielding them when a fixed-interval sequence follows.


## Figure build: the reference look (FIRST STAR)

- The user wanted Spark "exactly" like the reference figure: bigger head,
  thicker line, arms as one stroke. Measured off the reel (standing frame):
  head ring 98 px outer, stroke 13-14 px, 311 px head-top to soles, raised arm
  131 px shoulder to hand. That is 3.24 H tall, limbs 1.34 H each, stroke
  0.145 H. New spec `CHUNKY` in `src/figureSpec.ts`; BIPED is unchanged, so
  approved episodes keep their look.
- Pick H from what the story needs the figure to reach, not from height
  alone: the quadratic on screen uses a 1.70 m release, so H = 94 (the
  figure grew 12%). Then re-measure HEAD_C / HEAD_R in the planner; the
  bonk flight moves with the bigger head.
- `singleStrokeArms`: one Line through shoulder, elbow and hand, corner
  radius 0.6 x the shorter segment, so the arm bends like a noodle, not a
  hinge. Fist nodes stay for props and reach checks.
- A changed rig shows up as `reach ... misses` in the probe: fix each one
  (here: one fig.y left off his stand height after a walk).
- `curvedSpine`: torso + neck as one stroke along a circular arc that ends
  exactly at the chest (so arms and head stay where poses put them); the
  base leans by half the torso angle and the top by 1.5x, so crouches and
  slumps read as a bent back, like the reference.

## Sound grammar from the reference reels (FIRST STAR sound pass)

- Read the reels as spectrograms: a pulsing sub bed under everything, a held
  metal hum, plucked mids, broadband swishes and clicks, a grainy swell that
  thickens into a whoosh. New original sfx: `shing`, `swish`, `clang`,
  `tock`, `ticking` (can accelerate), `tension` (the rising bed).
- The pattern: a bed rises into each big hit and **cuts on it**; a clock
  ticks while he thinks or the maths runs; fast moves swish; decisive
  "draw" moments (goggles off, the inequality flip) ring like a blade.
- Where a designed silence precedes the hit, end the bed and the clock where
  the silence starts: the drop is the drama.
- A bed must rise in the phone band (300 Hz-4 kHz), not just in the sub:
  overtones of the pulse, and hum/grain/rise gains that grow with progress.
  Check the band level per half second across the build.
- The user dropped the melodic score ("that piano"): the score is now the
  bed itself (`story["bed"]`, `build_bed`). Level keys per stretch of
  story, swells that cut on the hit (or into a designed silence), dips after
  big hits, a root per act, and a thump of the pulse on every action cue,
  so the music moves exactly with the figure. No melody unless asked.
- Then: "so rusty, I need exactly like the Alan Becker silence then build
  up, not constant cirrr". A bed that never stops reads as hiss, and beating
  metal partials read as rust. The score is now **silence + build-ups only**:
  outside a swell nothing plays but the action's own sounds; a swell starts
  from zero, rises (pulse speeding up, a clean sine tone and its fifth
  rising 1.5 octaves, soft grain only near the top, a whoosh) and cuts
  instantly on the hit. Thumps on actions only inside a build.

## 2026-12-27: SPARK vs MATH (FIRST TURN finished)

- **Aim falls at the head the figure has in that beat.** A rig change (CHUNKY)
  moved the head; and a figure looking up has its head 29 px behind and 9 px
  lower than when standing. Measure the head in the looking-up pose, put it
  in the timeline (`HEAD_DX`, `HEAD_TOP`), and check the contact tight (4 px),
  never with a loose 40 px tolerance.
- **Turning a figure about its middle** (a pivot, not the pelvis) is a
  turner: bind `rotation` to an angle and `position` to pivot + offset rotated
  by it (`acts/kit.ts`). Lying down is the same turner at ±90° with the pivot
  dropped to the floor. Facing −x, a fall onto the back is +90°.
- **Long read-outs grow one way.** A counter whose text grows (√2's digits)
  must be left-aligned (`offset: [-1, 0]`) from a fixed x, or it runs off both
  edges of the frame.
- **Never leave a big character half in frame.** After a camera move, put a
  large body (∞ at 2.2×) wholly inside the frame or wholly out.
- **Nobody writes. Maths is a readout of what the body does** (user, after
  two wrong tries, glyphs flying from a hand and then Spark drawing every
  stroke: "im not asking u to write, check the Alan Becker video"). Watched
  frame by frame, the reference figure never writes: he lifts, drops, swings,
  pushes and throws things, and the maths is a small, thin, quiet label
  pinned to the object or motion it measures (MASS, F = ma, L = Pr, a
  "4.0 m/s · 50 kg" arrow whose number ticks with his speed). So:
  `Readout` (`components/maths`) replaces the typed equation row: ~34 px at
  any zoom, a hairline down to the thing measured (`s.eqOn(target, lift)`),
  fades in once, then ticks its value over. It is pinned to the staircase,
  ∞'s back, the tiles, the landed number, the √2 it counts, i. Big symbols
  arrive physically: the √−1 falls out of the sky onto −1, the proof drops
  in slab by slab, the false line rises out of the proof, Spark throws "+ 1"
  into Euler's equation. Watch the reference before guessing what the user
  means; their words describe a feeling, the frames show the technique.

## SPARK vs GEOMETRY (`first_angle`)
- The hero makes his own villain: the line he snaps for a joke comes back as the giant angle. One cause, one film.
- The answer sits in plain sight as the boring beat (the triangle that won't move) and returns as the only thing that works.
- Solve his body from his hands: `holdBody` puts his hands on the jaw's underside, and the angle follows from hand height and distance to the hinge, so walking in really opens it.
- A shape under a moving arm needs the thickness of both rods in its contact equation, or the arm cuts through it.
- Name a cue after an impact (`kick…`, `title…`) only if it makes a sound: the auditor matches prefixes.

## SPARK vs GEOMETRY, the fight (`first_fight`)
- Owner's note on `first_angle`: motion, movement and style right; the story lacked comedy, drama, a fight and evolution, and was slow. Fix: one shapeshifting villain, one true running joke (cut a corner, gain a side), a cue every 0.4 s, 69 s.
- Every win causes the next form. The hero never meets a new enemy; he makes it.
- The save is an object thrown away early (the first corner), seen first in the cold open.

## SPARK vs GEOMETRY, alive (`live_fight`)
- When the owner names a film as the reference, check for the newest one by date (Drive as well as the repos) before studying it.
- Liveliness can be a skin over a finished skeleton: contacts stay true because only the middle joints, head and overall squash are allowed to lag.
- A digit with eyes must still read as a digit: put the eyes on top of it, not across it.
- Build the monster out of what the heroes did: a new threat needs no introduction if the audience has already seen every piece of it.
- A rescue only counts if leaving was possible. Give each hero one beat of nearly walking away.
- Do not run the typecheck while the cue file is being rebuilt: it reads the old cue names.
- An ending needs a cause the audience can see (show the inside, not a symbol of it), one face in close-up before any crowd, and a last picture that holds still.
