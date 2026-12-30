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

## The shape (about 55 s)

warning, fall, dark, friend, light, joy, sound behind, reveal, chase, loop, break, silence, hiding, mistake, dead end, understanding, gift, dark again, change, flight, message, home.

## How it is built

- `film.js`: `makeKeys` lays out the road; `s.cam` and the target `ct` are the camera (`ct.lock` holds it on a place, otherwise it follows Spark); `s.dark`, `s.lit`, `s.grey` and `s.lamp` set the mood; `s.ra` is the angle on the loop.
- `cues.json` holds all times; picture and sound both read it. `slow` marks the slow-motion moments.
- `python3 sound.py`, then `node render.cjs out.mp4` (or `--sheet out.png t1,t2` for stills).
