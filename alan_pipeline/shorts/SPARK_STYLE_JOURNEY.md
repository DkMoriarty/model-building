# Spark, style 2: one unbroken journey

Built on style 1 (`SPARK_STYLE_WORDS.md`): same Spark, same outlines, same tablet at the start and the end.
Style 1 keeps the camera still and changes the word. Style 2 goes inside the word and never cuts.
First film: `spark_inside_the_code/`.

## The rules

1. **One take.** The camera follows Spark. No cuts and no fades between places; only darkness, falling and light.
2. **Every place is made of the last one.** The letter on the tablet is the door, the cursor behind the door types the road, the road bends into a loop, the loop breaks and drops Spark into the comments, the last key finishes the monster, and the monster carries Spark home.
3. **Every beat is "but" or "so", never "and then".** Spark is alone, *but* someone is there. The cursor writes a road, *so* something can eat it.
4. **Hear it before you see it.** Crunching first, then missing road, then eyes, then the animal.
5. **Tension, then a laugh, then more tension.** A scream answered by a scream; lapping the monster and tapping it on the back; a sneeze after the hiding.
6. **Plant it early, use it late.** The road is made of keys, so the last key can be the missing one. "hello?" in the dark comes back at the end.
7. **The enemy wants something.** The fight ends when Spark reads it, not when Spark beats it.
8. **Few words.** One short line at a time, on screen for at least a second when the story depends on it.
9. **The last frame is the first frame**, and the warning is funnier the second time.

## Colour: flat inks, one per feeling

Taken from the HUNGRY reference: one solid colour, black shapes, white eyes, one red.
**No gradients, no glow, no vignette, no purple, no rainbow.** They make it look machine-made.

| Moment | Colour |
| --- | --- |
| the word, joy, the silly loop, understanding | yellow `#ffb91a` |
| alone, unknown | black `#141414` |
| danger | red `#f23a2b` |
| hiding | stone `#cbc5b9` |
| free | cream `#ffeccb` |

- The colour changes in one hard-edged circle that grows from whatever caused it (`paint(colour, x, y)`).
- Darkness is a shape with bites in its edge, not a fade.
- Spark is the only teal thing in the film. The monster is black, so in the dark only its eyes show.
- The background city is the same colour, one shade down.

## The shape (about 55 s)

warning, fall, dark, friend, light, joy, sound behind, reveal, chase, loop, break, silence, hiding, mistake, dead end, understanding, gift, dark again, change, flight, message, home.

## How it is built

- `film.js`: `makeKeys` lays out the road; `s.cam` and the target `ct` are the camera (`ct.lock` holds it on a place, otherwise it follows Spark); `paint` sets the colour of the world; `s.ra` is the angle on the loop.
- `cues.json` holds all times; picture and sound both read it. `slow` marks the slow-motion moments.
- `python3 sound.py`, then `node render.cjs out.mp4` (or `--sheet out.png t1,t2` for stills).
