# Alien Becker studio (alan_pipeline)

Code-driven, deterministic Alan Becker-style animation on Motion Canvas.
**Read `ALIEN_BECKER_HANDOVER.md` first**, then `docs/STYLE_BIBLE.md`. They
hold setup, architecture, the engineering and style rules, current state and
next steps.

**Making a film from a storyline:** follow the project skill
`.claude/skills/storyline-to-film/` (repo root). It is the full method behind
FIRST GAME v4: story refinement, physics planners, timeline, animation, sound
design, verification and delivery.

Non-negotiables (details in the handover, §6):
- Show, don't narrate: voice only for a cold open and character dialogue.
- Figures come from `src/figureSpec.ts` (ratios of H; stroke 0.14 H; open-ring
  heads). Never loose pixel lengths. Characters are original designs.
- Every action anchors to an absolute cue with `syncTo(cue, lead)`. A
  `[warn] ... late` or `contact ... miss` line is a bug. Render with `--strict`.
- Rig sign convention, authored facing +x: hip/shoulder negative = forward,
  knee positive = flex, elbow negative = flex. Left-facing = `scale.x < 0`.
- Springs need a settle tolerance; cut tails with `playUntil`; lead contact
  springs by `springContactTime`.
- Never fire-and-forget with a bare `yield task`; use `stage.spawn(task)`.
- Fight blades meet via `solveContactSep` / `checkContact`, never eyeballed.
- `audio/<episode>/story.json` is the timing source of truth; rebuild audio
  with `npm run audio:space`. Never hand-edit `cues.json`.
- Check work with stills (`node scripts/render.mjs --project=space_duel --at=80,125`)
  before full renders.
- A change local in time (one beat, label or move): don't re-render the film.
  `python tools/patch_render.py --episode <ep> --from <s> --to <s>` renders
  only that window (strict probe still runs) and patches it into the video.
  Full renders only when the change spans the film (rig, camera, timing).

**Maths films:** follow `.claude/skills/maths-symbol-story/` on top of
`storyline-to-film`: symbols are the cast, every value on screen is asserted in
`tools/<ep>_maths.py` (sympy). Reference decode: `docs/references/maths_zip_decode.md`.
Current: FIRST TURN, titled SPARK vs MATH, complete at 4:36; no one writes: maths shows as small live readouts pinned to what Spark handles (`Readout`) (`docs/episodes/first_turn.md`, `tools/first_turn_maths.py`; acts in `src/first_turn/acts/`);
history in `docs/HANDOVER_MATHS_SYMBOL_FILM.md`.

Episodes: `space_duel` (The Entangled Blade) and `first_light` (FIRST LIGHT,
episode 1 of the Spark series; treatment in `docs/episodes/first_light.md`)
and `first_game` (FIRST GAME; `docs/episodes/first_game.md`, second half in
`docs/episodes/first_game_v4.md`; physics plans in `tools/pong.py` and
`tools/first_game_plans.py`) and `first_star` (FIRST STAR, episode 3: a
physics lesson on a tiny round world; `docs/episodes/first_star.md`; every
flight in `tools/first_star_plans.py`).
Audio for an episode: `python tools/build_space_audio.py --episode <name>`;
audit: `python tools/frame_audit.py --episode <name>`.

Checks before any commit: `npm run typecheck`, and a probe/render with
`--strict` for any project you touched.
Never commit `audio/space_duel/master.wav` or `output_renders/`.
