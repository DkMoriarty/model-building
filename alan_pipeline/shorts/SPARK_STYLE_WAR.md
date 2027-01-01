# SPARK WAR: armies on a notebook page
Film: `spark_war`. Start here when the user asks for a battle.

- The ruled page is the ground, seen from above at an angle (`gx`, `gy`, `sc` in army.js). Everyone stands in a flat plane at a depth Z. No horizon: the page fills the frame.
- Ink stick figures with open heads. Only Spark (yellow) and the rival (red, horned helmet) have colour. Passers-by behind a fight are pencil grey so Spark stays readable.
- Scale comes from repetition with a delay: spears drop one after another, never together. Use it twice, the second time against Spark.
- Shape: our line, the empty page, their line, charge, arrows, one rides out, duel on horses, duel on foot, one quiet joke, the whole army answers.
- Things left on the field are used later: the arrows from the first volley are Spark's weapons in the duel.
- Sound: big drums, low strings, horn (`war()` in sound.py). It drops out for the joke and before the second army moves.

## Movie battle (`spark_war2`): use this one for a war film
User note on `spark_war`: make it "exactly like movie battle scene", not two figures. So the armies are the story and nobody gets a long duel.

- Blue pen against red pen, so sides read at once. Only Spark is yellow.
- Order: nerves before the fight, the empty field, charge, arrows, cavalry into spears, both lines run and collide, one long uncut shot inside the melee, surrounded, a horn, the rescue charge, the quiet field after.
- One small human thread: a recruit whose helmet is too big. Spark fixes it at the start and at the end; in between the recruit saves him.
- Everyone in the background is really fighting (`slot` in story.js): strike, block, fall, next one runs in.
- Far soldiers fade towards the paper (`hazed`). Without it the melee cannot be read.
- Sound: ears ring and the battle goes dull while Spark is on the ground.

## Hold the Line (`spark_line`): an original battle, scene by scene
User note: do not skip the battle; build it scene by scene, hero moments in slow motion, like watching a movie.

- When a show or film battle is asked for, make our own: new place, new weapon, new story. Here a torn page, a ruler for a bridge, a giant pencil.
- Spark is channel yellow with a black scarf; his army is amber, the enemy red.
- Every stage gets its own scene: escape, what is coming, goodbye, the line, charge, stare, fight, arrows, push, giant, fall, rescue, joke, roar.
- `SEQ` in story.js cuts extra scenes (numbered 2000 and up) into the film; `BASE` keeps the armies behind them at the right moment.
- The push is the heart: he loses ground to the last centimetre, then hands arrive on his back.

## SPARK vs HISTORY (`spark_rome`): real battles people can search for
- Real history instead of a show's scene: the name is known, the film is ours.
- First seconds: the odds as two numbers. Last seconds: the same numbers turned round.
- Show the plan early as a half-finished drawing on the page; finish the drawing at the end, when the recruit understands.
- Both armies are one shape driven by one track (`AR2` in story.js): front, bulge, gap, squeeze, wings, horses. Cut between that shape from above and Spark up close.
- Close fights use real bodies: the foe swings, Spark turns it, Spark answers, the foe falls (`blow`, with `par`).
