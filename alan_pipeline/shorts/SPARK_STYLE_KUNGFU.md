# SPARK KUNGFU

The fight style. When the user says "Spark Kungfu", start here.
Film: `spark_fight` (SPARK vs EVERYONE). Start code from `spark_fight/film.js`.

## Look
- Flat grey arena `#373b42` with a darker floor strip `#25282d`. Nothing else in the background.
- Spark is teal. Everyone else is white. A real rival gets one colour of their own (orange `#ff9a3c`) and the same powers.
- Powers are lightning that turns solid: staff, pillars, wall, giant block, chair. Pale glowing edges.
- Beaten fighters stay on the floor and pile up. No blood.
- A few silly weapons in the crowd: frying pan, plunger, umbrella, fish.

## Fight grammar
- No cuts. The camera follows, closer for a joke and wider for something huge.
- One or two attackers at a time, a new beat every 0.3 to 0.6 s, from both sides.
- Every big hit: wind up, hit, freeze for 0.03 to 0.07 s, shake, shards, ragdoll. Fast moves leave ghost copies.
- Each weapon is made, used, spent, and gives way to the next one. Never repeat a finishing move.
- Every 8 to 12 s of fighting, one quiet joke with the music pulled out.

## Story
- Open on Spark sitting calmly with a crowd on both sides.
- Lines are one to four words, only when they are funny ("you go first", "next", "nope", "uh oh").
- Plant a harmless line early and make it the twist later ("it's my first day" ... "AS THE BOSS").
- The rival wins with Spark's own moves. Spark wins back with the rival's own trick.
- End classy and sharp: one small gesture, music out, the huge hit lands behind Spark, and Spark never looks back.
- One black-and-white impact frame, used once, only for the final hit.
- The last word finishes a line planted earlier ("first day..." "OFF."), then a hard cut to black.

## Sound
- Own synthesised phonk at 134 bpm: cowbell tune, loud sub, hats, clap on two and four.
- Drop on the first hit, near silence for the joke, full weight for the boss.

## Helpers in `film.js`
`come` (attacker arrives), `strike` (hit), `swing` (staff), `ko` (ragdoll), `hs` (freeze), `zig` (lightning), `shard`, `say`, `fol` (camera).
