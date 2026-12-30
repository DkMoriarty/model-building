# Spark style 3: code makes the world

Used in `spark_and_the_hill`. It keeps the flat inks of `SPARK_STYLE_JOURNEY.md` and changes how the story is told.
Studied from recordings (0:00 to 3:05) of a well-known stick-figure coding animation. We take the method, never its scenes, characters, props or code.

## Rules

1. **Code is the only text.** No captions. One line of code, top left, typed live. The closing message is the one exception.
2. **Every line makes a real thing**, and the thing gets used: `o` drops a ball, `up = 99` is a launch, `step(i)` is a staircase.
3. **Try, bigger, too big.** Small result, bigger result, disaster. Then an error, a sulk and a better idea.
4. **Everything pays off.** The ball, the keyboard, the hill and the `z z z` are all in frame early and all come back.
5. **Hide the monster in the scenery.** The hill breathes and has closed eyes from the first frame.
6. **Quiet before loud.** Cut the music before the roar and before the numbers run out.
7. **The camera never cuts.** It follows, or pulls back to show scale. The one black moment is part of the story.
8. **The body acts.** Look, think, slump, tiptoe, flex. The faces only help.
9. **End where it began**, with the same frame, so the loop is a second joke: Spark is about to do it again.

## Build

- `cues.json` holds length and slow motion. `film.js` is the story and the drawing.
- `node events.cjs` runs the story without drawing and writes every sound with its time to `events.json`.
- `python3 sound.py` turns those events into `master.wav`, so key clicks and footsteps always match the picture.
- `node render.cjs out.mp4` renders. `node render.cjs --sheet out.png s1,s2` makes stills at story seconds.
- World units: `x` along the ground, `h` above it. The camera is `x`, ground height on screen `g`, and zoom `z`.
