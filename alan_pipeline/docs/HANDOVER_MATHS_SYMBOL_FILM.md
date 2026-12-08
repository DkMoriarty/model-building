# Handover: a maths-symbol storytelling film (for a local agent)

Written at the end of a cloud session on 2026-12-08. The user has a zip of
reference videos (more than 30 MB, too big to upload to the cloud chat) on
their PC. A **local** Claude Code agent picks up from here: it can read the
zip directly.

Repo: `DkMoriarty/model-building`. Branch to work on and push to:
`claude/spark-studio-video-concept-k4bsnp` (pull it first; it holds all the
work below).

---

## 1. What the user asked for (their words, cleaned up)

> Check, watch and listen to the zip file I downloaded. Watch and understand
> critically how the figures unfold the story, how the equations, iota (i)
> and other symbols play, how the story is narrated. Act as a top
> mathematician: understand all the maths, what comes out after combining
> what, and use that knowledge to build the story. Read all the files, watch
> all the files, and develop the skill so we can create storytelling even
> better than, or at that level, using just maths symbols. Decode everything,
> then build our video.

Earlier feedback that still applies:
- "Too basic." The user wants **hardcore** maths: primes, equations being
  bent, quadratics, integrals, i. They want it **funny**, not a lesson.
- "How series is expanding: if he puts one number from here to there, how the
  result gets chaotic." They loved the idea of a small move to a symbol
  causing a big, surprising change in the result.

So the deliverables are, in order:
1. A full decode of every file in the zip (section 3).
2. A new project skill: `.claude/skills/maths-symbol-story/` (section 4).
3. A new film built with that skill, rendered, audited, delivered (section 5).
4. Everything committed and pushed (section 6).

---

## 2. Where things stand (already done and pushed)

`alan_pipeline/` is a deterministic, code-driven 2D animation studio on
Motion Canvas 3.17.2 (TypeScript), with Python planners and a Python audio
builder. **Read first:** `alan_pipeline/CLAUDE.md`,
`alan_pipeline/ALIEN_BECKER_HANDOVER.md`, `alan_pipeline/docs/STYLE_BIBLE.md`,
`alan_pipeline/docs/LEARNING_LOG.md` and the existing skill
`.claude/skills/storyline-to-film/SKILL.md` with its `references/`.

Episodes: `space_duel`, `first_light`, `first_game`, `first_star`.

**FIRST STAR** (latest, 2:49, `docs/episodes/first_star.md`): Spark, an
original stick figure, puts a fallen star back in the sky of a tiny round
world. Its maths layer is the closest thing to what the new film needs, so
reuse its parts:

| Beat | Maths (all verified in `tools/first_star_timeline.py`) | Code |
|---|---|---|
| Equation tiles | v < √(2GM/r) as four physical tiles that drop, glint, flip | `src/first_star/acts/equation.ts` `buildEquation`, `eqDrop` |
| Parameter play | dial on v; jump changes r, the right side updates live | `eqDial` |
| Quadratic | h = 1.7 + 9t − 4.9t² typed in a HUD panel; the real flight breaks the curve (g at the top is 5.0, not 9.8) | `quadPanel` |
| Imaginary i | h = 100 has D < 0, t = 0.92 ± 4.38i; each "i" hit rotates Spark −90° (i, −1, −i, 1) | `eqImaginary` |
| Primes fight | GM = 3920 = 2⁴·5·7² bursts into prime cubes; a 7 falls on his foot; they refuse to split and fuse back | `eqFight` |
| Riemann series | 1 − ½ + ⅓ − … rearranged (p positives, q negatives) sums to ln2 + ½ln(p/q): 0.693, 1.040, 0.347, 1.243, 0.000, 1.386, 0.144, 0.693 | `eqSeries` |
| Integral | ∫ GM/r² dr from r0 to ∞ = 183.6, so v = 19.2; the area fills while r runs to ∞ | `eqBreakthrough`, `intGraph` |

The deliverables of FIRST STAR are not in git. They are built in
`alan_pipeline/deliver/` (ignored).

### Pipeline in one screen

```
cd alan_pipeline
npm install                      # once
pip install -r tools/requirements.txt   # numpy (piper-tts only for narration)
python tools/<ep>_timeline.py    # writes audio/<ep>/story.json (events, sfx, music, audit data, plan data)
python tools/build_space_audio.py --episode <ep>   # writes audio/<ep>/cues.json + master.wav
npm run typecheck
node scripts/render.mjs --project=<ep> --at=12,40,80   # stills to check
node scripts/render.mjs --project=<ep> --strict         # full render -> output_renders/<ep>.mp4
python tools/frame_audit.py --episode <ep>              # must be: 0 hard-flagged, sync 0, dead air 0
```

Wait for the render process to exit before auditing: ffmpeg keeps writing
after "rendered N frames".

If only the audio or story changed (not the picture), rebuild the audio and
remux it; there is no need to re-render:
```
ffmpeg -y -i output_renders/<ep>.mp4 -i audio/<ep>/master.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest out.mp4
```

Delivery:
```
ffmpeg -i output_renders/<ep>.mp4 -c:v libx264 -profile:v high -pix_fmt yuv420p -crf 18 -c:a aac -ar 44100 -ac 2 -b:a 192k -movflags +faststart deliver/<EP>_1080p.mp4
ffmpeg -i output_renders/<ep>.mp4 -vf scale=1280:-2 -c:v libx264 -profile:v main -pix_fmt yuv420p -crf 26 -c:a aac -ar 44100 -ac 2 -b:a 192k -movflags +faststart deliver/<EP>_phone.mp4
```

Registering a new episode: add it to `vite.config.js` (project list),
`scripts/render.mjs` PROJECTS, `package.json` scripts (`render:<x>`,
`audio:<x>`), `.gitignore` (`audio/<ep>/master.wav`), add `src/<ep>.ts`,
`src/<ep>/scenes/<ep>.ts`, `src/<ep>/cues.ts`, and the episode key in
`tools/build_space_audio.py`. Copy `first_star` as the template.

---

## 3. Step 1: decode the zip (do every part)

1. Unzip into its own folder outside the repo, for example
   `~/refs/maths_zip/`. Never commit the reference files. They are
   **study material only**: never copy their characters, art, music or
   shots.
2. Inventory: list every file with its type, size and duration
   (`ffprobe -v error -show_entries format=duration -of csv=p=0 f.mp4`).
   Read every text, PDF or image file.
3. Watch each video **frame by frame**:
   - Contact sheet at 2 fps:
     `ffmpeg -i v.mp4 -vf "fps=2,scale=480:-1,tile=6x5" sheet_%03d.png`.
   - Full-res frames at every cut and change:
     `ffmpeg -i v.mp4 -vf "select='gt(scene,0.08)',showinfo" -vsync vfr cut_%04d.png`.
   - Open and read the images. Note the timestamp of every symbol change.
4. Listen: `ffmpeg -i v.mp4 -ac 1 -ar 16000 a.wav`. Find the onsets (sound
   hits) and line them up with the visual changes. If there is speech,
   transcribe it (for example with `pip install openai-whisper` and
   `whisper a.wav`). Note the music: tempo, when it drops out, which sounds
   go with which symbol action.
5. Write `alan_pipeline/docs/references/maths_zip_decode.md` with:
   - **Per video, a timeline table:**

     | t | what is on screen | the maths | what it combines with | the result | why it is funny or tense | sound |
     |---|---|---|---|---|---|---|

   - **The maths, decoded as a mathematician:** every identity used,
     checked; for example e^{iπ} + 1 = 0, i² = −1, Euler's formula,
     series, limits, primes, factorials, 0/0, ∞ − ∞. Note each transformation
     step and whether it is valid. Where the video "cheats" (a famous false
     proof, dividing by zero), say exactly where. These cheats are
     often the joke.
   - **The storytelling grammar:**
     - how a symbol becomes a character: its want, its personality, how it
       moves;
     - how combining symbols creates conflict;
     - how the result pays off; set-ups and callbacks; rule of three;
     - timing: holds before a reveal, speed of the change;
     - the camera and the sound.
   - **Symbol behaviour catalogue:** for each symbol (i, π, e, ∞, 0, 1, Σ, ∫,
     √, !, primes, ±, =, ≠), list what it does on screen and the real maths
     that makes that behaviour true. For example, multiplying by i is a 90°
     turn, so "i hits" is a rotation; √(−1) "summons" i; e^{iθ} walks a
     circle; ∞ swallows anything added to it; 0 × anything erases it.

---

## 4. Step 2: write the skill `.claude/skills/maths-symbol-story/`

Same layout as `storyline-to-film` (`SKILL.md` + `references/`). It must
contain:

- **SKILL.md**:
  - when to use it: any film told with maths symbols as the characters;
  - the non-negotiables: every equation shown is true, or its false step is
    the deliberate, named joke; every transformation is asserted in a Python
    planner; perfect sync; every symbol impact has a sound; original designs;
  - the workflow:
    decode → pick the core identity → cast the symbols → beat sheet →
    verify the maths in Python (sympy) → timeline → animate → sound → audit →
    deliver.
- **references/symbol_catalogue.md**: the catalogue from section 3, with the
  verified maths per behaviour.
- **references/story_grammar.md**: the grammar from section 3, turned into
  rules. Include the 9-beat framework from `storyline-to-film/references/story.md`
  mapped onto maths. Example: the *want* is "make the equation balance", the
  *obstacle* is "it has no real root", the *twist* is "enter i".
- **references/verify.md**: how to assert each step in Python, with `sympy` or
  exact `fractions`; series partial sums vs closed forms; numeric checks of
  any value that appears on screen; formatting rules (how many decimals).
- **references/components.md**: reusable Motion Canvas parts. Lift them from
  `src/first_star/acts/equation.ts` into a shared
  `src/components/maths/` module:
  - typed equation line;
  - tile that drops, glints and flips;
  - symbol that rotates, splits or fuses;
  - series tiles with a live Σ readout;
  - graph with an area fill and a running integral counter;
  - prime-burst cubes;
  - a morph from one expression to another, term by term (Motion Canvas
    `Txt` with per-glyph nodes, or `Latex` from `@motion-canvas/2d`).

Add `sympy` to `tools/requirements.txt`. Mention the new skill in
`alan_pipeline/CLAUDE.md`.

---

## 5. Step 3: build the film

Run `.claude/skills/storyline-to-film` with the new skill on top.

- **Story:** pick one central, true, surprising identity, built from what the
  decode shows works best. Good candidates:
  - e^{iπ} + 1 = 0, five constants that "can't" belong together;
  - the Riemann rearrangement, already proven funny;
  - 1 + 2 + 3 + … = −1/12, shown as what it really is (zeta regularisation),
    with the false "proof" step exposed as the joke;
  - √2 is irrational, a proof by contradiction as a chase.

  The symbols are the cast, and Spark is optional. Every beat needs
  want → action → maths result → reaction. Write it to
  `docs/episodes/<ep>.md` first.
- **Planner:** `tools/<ep>_plans.py` / `tools/<ep>_timeline.py` assert every
  value that appears on screen.
- **Animate:** one act per story section, every action on `syncTo(cue, lead)`,
  and fire-and-forget only with `s.spawn`.
- **Sound:**
  - a continuous score under 4 kHz;
  - a distinct sound per symbol action (rotation whoosh for i, glass ping for
    a prime, a deep boom for ∞);
  - silence before each reveal.
- **Checks:**
  - `npm run typecheck`;
  - stills across every act, and read them;
  - `--strict` render;
  - `frame_audit.py`: 0 hard-flagged, sync 0, dead air 0. Declare deliberate
    exceptions with a reason in the timeline's `"declared"` list.
- **Deliver:** 1080p and phone MP4s (commands in section 2), plus a
  beat-by-beat description for the user.

---

## 6. Git rules

- Branch: `claude/spark-studio-video-concept-k4bsnp`. Pull before starting,
  commit often, and `git push -u origin claude/spark-studio-video-concept-k4bsnp`.
- Never commit:
  - `output_renders/`;
  - `deliver/`;
  - any `audio/*/master.wav`;
  - the zip or its contents.
- Do commit:
  - `story.json` and `cues.json`;
  - the decode doc;
  - the skill;
  - the episode doc;
  - all code;
  - LEARNING_LOG entries.
- No model names or IDs in commit messages or code.
- Do not open a pull request unless the user asks.

---

## 7. Paste this to the local agent

> Pull branch `claude/spark-studio-video-concept-k4bsnp` of
> `DkMoriarty/model-building` and read
> `alan_pipeline/docs/HANDOVER_MATHS_SYMBOL_FILM.md`. Then follow it. The
> zip is at `<PATH TO ZIP>`. Decode every file in it (watch frame by frame,
> listen, decode all the maths as a mathematician). Write the decode doc and
> the new `maths-symbol-story` skill, build and render the new film with
> 0 audit flags, and commit and push everything to that branch.
