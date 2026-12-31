# Spark style 4: black void, real code, bodies with weight

Used in `spark_me_you`. Studied frame by frame from recordings of a well-known stick-figure coding animation.
We use its visual grammar. The characters, story, gags, code, props, music and drawings are our own.

## Look
- Pure black. No scenery, no captions, no gradients.
- Figures are one flat colour with no face. Spark is teal with a spark on the head. The friend is coral with a curl. Copies are pale grey.
- Code uses normal editor colours, and it lives in the world, so the camera moves over it.
- Typed letters flash grey. Running code flashes a grey box. Errors get a dark red box with a small red error name. Selected things turn black on white, people included.

## Acting
- The body does everything: look, think, slump, lean in, laugh.
- Every joint follows its target on its own spring, so hands and head arrive after the hips.
- Anything thrown is a real ragdoll (`limp`), then `up` blends it back into a pose.
- Walks and runs are cycles driven by distance, so feet do not slide.

## Story
1. Curious, small result, bigger result, too far, error, alone.
2. A line of code changes everything (`you = copy(me)`).
3. Play, prank, prank back, fight over the laptop, accident.
4. The accident becomes the storm (`while True`). They need each other.
5. Silence. A fix that threatens the one thing worth keeping (`del copies`).
6. The message is a line of code that is true: `me + friend > me`.
7. Last frame is the first frame.

## Suspense (what the second study of the reference taught us)
- One question from the first seconds to the last. In `spark_zero`: what happens when n reaches 0?
- Join every two beats with "because of that" or "but". If they only join with "and then", cut one.
- Every result is the next question. Change one digit, not the whole line, so cause and effect can be seen.
- Show the line before it runs, then wait. The audience should read the danger before Spark does.
- Teach the rule while it is harmless, then turn the same rule on Spark (`clear()` sweeps the floor, then `clear(all)`).
- Each fix works for a moment and makes things worse. Then take the tools away: laptop, distance, strength.
- Nothing resets. What falls stays, and closes in.
- Get quieter near the end, not louder. Hold the last seconds long. Leave a second of real silence after.
- The answer must explain the clues (the coral cursor was the friend, the first line was the year).

## Relatable first (what `spark_zero` got wrong)
- Give Spark one small human wish that needs no code to understand, and show it in the first five seconds.
- Use things people already know from daily life (the red squiggle), and feelings they have had: begging, giving up, one silly missing character.
- Keep the failed tries on screen, so the audience can see Spark getting closer when Spark cannot.

## Build
`node events.cjs`, then `python3 sound.py` (needs numpy and scipy), then `node render.cjs out.mp4`.

## Episodes
- `spark_me_you`: a copy becomes a friend. Message: `me + friend > me`.
- `spark_bug`: a bug eats characters and the code still means what is left (`1.9` becomes `19`, `0.09` becomes `9`). Message: ask `bug.why` before you fight it.
- `spark_zero`: somebody else sets a countdown to `clear(all)` and Spark cannot stop it. Zero is New Year. Message: the end you fear can be a beginning. The loop goes from 2027 back to 2026 on purpose.
- `spark_hello`: Spark only wants the computer to say hello back. Every mistake grows a red squiggle. Message: mistakes are not attacking you, they point at what is missing.

## Creature rules (`spark_bug`)
- One flat colour, no face. Antennae and mouth do the acting, and both are on springs.
- Same shape small and giant, so the audience knows it is the same bug.
- Plant the rule early as a joke, use it again as the threat, then use it a third time as the happy ending.

## Curious kid (spark_mess)
- Suspense starts in the first seconds: a closed box in the dark, a knock, and something knocks back.
- Spark knows nothing. Press first, find out after. Every discovery comes from messing around.
- No creatures or villains. The danger is built from what Spark typed: `.` is a ball, `------` a plank, `O` a wheel, and too many zeros a black hole.
- Real science, one number at a time: `g` 9.8, 1, 0, 99; a seesaw; mass; an orbit; a big bang.
- Everything made stays in the world and comes back later (the plank breaks, lies on the floor, then is swallowed).
- Loop: the last dive lands on the same closed box.

## Copies (spark_copies), built on spark_me_you, the favourite so far
- The favourite film is me + you: Spark accidentally copies themself. Characters beat concepts. spark_mess (physics experiments one after another) was liked less.
- One relatable want: not doing the `todo`. Every copy has the same idea, so the joke is also the plot.
- Suspense: the audience sees the copy standing behind Spark before Spark does.
- The danger is everything they did not do: one more `todo` per copy, until the tower falls.
- The smallest copy is the only one who tries. That is the heart of the film.
- Message, never written out: nobody else is coming, it takes all of you (`me = all(me)`).

## Sequel: undo (spark_undo)

- A sequel opens on the last picture of the film before it: the same `todo` is carried back in. It closes on a hook nobody in the scene sees (`hello?` typed on an unattended laptop).
- The new power is found by accident, played with, then pushed too far. Its price shows on someone we care about: the tiny copy gets paler with every rewind.
- Rewind is real: `remember(s)` stores joints and block every step, `back(t, to, d, both, end)` plays them backwards with dim trails.
- Same action three times with one change each (miss, too hard, perfect but too faded to touch).
- `shove(f, vx, vy, spin)` spins a ragdoll about its own centre, so repeated hits keep it in frame. Spinning about the head throws it off screen.
- Fading: keep opacity at .5 or more on black, or the figure is lost on a phone.

## Long adventure: geometry (spark_geometry)

- One aim for the whole film (get the tiny one home). Each shape becomes the next: line folds to square, frame spins into the mirror, mirror axis opens to a circle, circle unrolls to a line, square folds to a cube, cube to hypercube, all of it falls flat into tiles.
- Compute the shapes, never fake them: pin-jointed frame, circles shrinking by phi, a real cube net, a 4D projection. The joke and the rule then match.
- Bodies stand on anything through `f.M` (place, tilt, which x) and hang by a hand through `f.hang`. `mto` blends onto a new surface.
- Show first, label after. White wireframes, grey fills, no new colours.
- Spark causes trouble by poking; the tiny one looks first. Pay off an old running gag at the end (the high five finally lands).
- When teleporting a ragdoll, work out the shift before the loop, or the limbs are left behind.

## A villain that belongs (spark_reflection)

- The villain comes from Spark's own mistake: the punch cracks the mirror and the reflection stops copying. Same body, black inside, white outline. No new monster.
- Each fight uses the shape it happens in: the mirror (it knows every move), the spiral (run fast enough and you catch it from behind), one edge of the hypercube (the missed punch breaks the way home), the tiles (every blow comes back).
- Hitting never wins. A fist let it out, an open hand lets it back in: ME = ME.
- `free` sends a body flying from where it is, `clash` makes two blows meet, `blow` lands one, `up3` gets up on the tiled floor. `g.tw2` makes the reflection copy Spark exactly.
- Before a body goes limp, lift every point out of the floor, or it shoots upwards.
- Impacts: hold the frame for a blink (`cues.json`, k .12 for .035 s), push the camera in and tilt it, throw small wireframe triangles, leave darker copies behind a fast body. No glow.
- Escalate the villain: late in a door, one, then seven. The answer is geometry too: three mirror lines make a kaleidoscope and all of them must follow Spark.
- Hide the villain early. In the first minute the shut door shows a Spark that waves when Spark does not.
- Very fast poses need more spring steps, or the body flies off the screen.
- 16:9: `node render.cjs out.mp4 --wide`. Same film, same sound; `VIEW` in `film.js` frames each scene for the wide window, labels sit top right.

## The bar is real (spark_time)

- The world is the film's own progress bar. The clock starts true, Spark breaks it, and it snaps back to the true time: the film's length is the message.
- Rewind uses recorded joints (`echo` replays what Spark did as a second body, `back` runs everybody backwards). Copies are Spark's past, so they have to leave.
- One loop: the pause button that falls on Spark at 0:08 is the one Spark throws at the end of the fight.
- The villain is Time: it uses the player's own buttons (rewind, 2x, 0.25x, pause) and is a friend once Spark stops fighting it.
- Music obeys the bar: silent on pause, backwards on rewind.
- Made for 16:9 and 9:16 from the same story (`--wide`); only the framing changes.
- **The favourite film so far. Start the next one from here.** What it has: one object everybody already knows (a progress bar), a rule learned as a joke and then used against Spark, copies with a reason to exist, an early mystery (0:08) solved late, a villain who becomes a friend, and a message the film itself proves.

## The number is his body (spark_likes)

- One rule the eye can check: the counter goes up, Spark gets bigger; it goes down, he gets smaller. Nobody has to explain it.
- The answer walks past in plain sight: the tiny one brings a heart four times and is kicked away before we learn who sent the first.
- A replay (`echo`) of the opening, from a wider camera, is the reveal: same moment, one more person in the frame.
- The ending turns the rule round: a heart that is given makes both of them grow, and the counter breaks because nobody looks at it.
- The villain is made of the crowd's hearts, and gets one of his own at the end.
- Giants need a wide camera: about .74 at twice his size, so heads stay under the words.

## The door is the joke and the plot (spark_tomorrow)

- One prop does everything: a job pushed through TOMORROW comes back bigger; the villain, the copies and the answer to 0:08 all use the same door.
- Turn the set round for act two: same door, other side, other sign (YESTERDAY). It explains time travel without a word.
- The villain's line comes back in the hero's mouth: "TOMORROW?" / "NOW".
- The winning move is the object's own gesture: Spark's flight draws the tick.
- After the big win, test the lesson with the smallest version of the problem, and let him almost fail.
- Copies are darker shades of teal so the real Spark always stands out.

## The enemy was holding everything together (spark_gravity)

- One arrow is the rule: everything falls where it points. Bodies, props and the camera story all obey it, so walls and ceiling become floors.
- The hero wins too early. The middle turn is getting what he wanted and losing the person he had.
- Take the music's drums and bass away with gravity, and bring them back with it.
- Near miss first (two hands, slow, no sound), then the real catch. The second only works because of the first.
- The villain is not beaten. He is asked for help, helps, and is then invited to play.
- A counter can change its word: FALLS 29 becomes CAUGHT 1.
- Two characters and one opponent are enough; no crowd, no copies, no hidden clue.

## The enemy is your own head (spark_overthinking)

- Start from something everybody has lived: awake at night, replaying one small embarrassing moment.
- The counter is a loss people feel: SLEEP 8:00 runs down every time the brain speaks.
- Words have owners: Spark speaks teal, the brain speaks pink, the friend speaks coral, the film speaks white.
- Rule of three for every joke, then break it: door, stove, door again; sheep 1, 2, 3, and number 4 is the brain.
- Fighting it makes it bigger. Asking it "why" makes it small.
- Replay the first scene near the end with the part that was left out: the other person is awake too.
- The tune is a lullaby that never gets to finish until the ending lets it.
- Last word after the black: HEY.

## One toy, ten uses (spark_typing)

- Built from `docs/references/alan_becker_what_works.md`. Go through its checklist before writing a new film.
- The toy is three dots. They are a message, a trap for his mood, three little animals, a ball, a hat, falling fears, a countdown, a stolen part, and the villain's face.
- Words are objects with weight. Only two lines in the film are captions; every other word can be held, thrown or crumpled.
- The villain has a tell: one, two, three, and it kicks on three. Teach it, dodge it, steal it, then beat it before three.
- The clue is a sound: two thumps on the wall at the start. The replay with both sides in the picture explains the dots and the thumps at once.
- When a scene is a replay, put a rewind sign and the real film time on screen.
- The ammunition for the last fight is everything the friend was too scared to send.

## Pure slapstick, no lesson (spark_mosquito)

Not every film needs a message. When the goal is only laughter:

- **One rule, broken never.** Every weapon hits Spark, not the mosquito. The viewer learns it early and then enjoys waiting for it.
- **The enemy is tiny and calm.** It does almost nothing; Spark hurts himself. The smaller it is, the funnier the big weapon.
- **Weapons grow:** hand, slipper, racket, six copies, giant hammer, giant slipper.
- **Keep score on screen.** 0 : 45 is a joke that needs no words, and it gives the ending something to do.
- **Hold still before and after a hit.** The pause gets the laugh, so the band stops too.
- **He wins by accident** (asleep, snoring), then loses it: the door knocks.
- **End on a number, not a sentence.** No moral card.

## The laptop does what it is told (spark_hungry)

Made after watching the reference recordings again at two frames a second. We take the visual grammar, never the scenes, jokes or code.

- **The laptop is a character.** Spark sits at it, carries it, is thrown by it. Everything the code makes falls out of it.
- **Change one thing, look, react.** `* 3` becomes `* 9`. The reaction is longer than the typing.
- **Nothing goes away.** Slices settle into a real pile (`settle`, `hAt`), bodies stand on it (`onp`), and the pile becomes the problem.
- **One wish anyone understands in two seconds:** a growling stomach.
- **The bug is a joke people can see:** `while hungry:` and nobody ever changes `hungry`. Spark points at a full belly; the code does not care.
- **Act two is the mirror of act one:** `while hungry: pizza` becomes `while pizza: Spark()`.
- **The answer was one line, visible from the start:** `hungry = False`.
- **Errors have weight.** The red box falls on Spark, both times.
- **No message.** The last line (`thirsty = True`) is the last joke.

## One thing, always changing (spark_ball)

The pizza film was good but stretched: it stayed on one situation too long. Fix: **one toy, and each line of code edits the last result.**

- A new use for the ball about every six seconds: drop, bounce, bounce higher, juggle, flood, follow, merge, chase, see, revenge, bowling, football, giant, tiny, legs.
- **Every problem is caused by the previous fix.** It still follows when it is huge. It gets angry because Spark gave it eyes.
- **The toy becomes the villain and uses the same tool.** It types on the laptop by bouncing, and does to Spark what Spark did to it.
- **The way out is an accident the audience can follow:** Spark, now a ball, lands on the keys.
- **The end answers the first ten seconds.** Spark kicked the ball; the ball gets legs.
- One line of code on screen at a time, never a block to read.
- No beat longer than it takes to understand it.

## The instant connection (spark_skip)

Feedback on the code films: "Not like Spark vs Time, it has a real timeline like a YouTube video, that red dot and pause button, instant connect." So the toy must be **a screen the viewer already fights with every day**, not something to be explained.

- **First frame:** the red bar, the dot, the pause button and a real running timer. No setup.
- **The floor is the interface.** Spark stands on the bar, stomps the buttons, punches the menu.
- **The villain is the thing everybody hates** (an advert), with its own jingle.
- **Every rule is true to life:** you can't drag an advert, 4K makes it buffer, the count takes real seconds.
- Each button causes the next problem: mute, volume 100, 144p, 4K, buffering, more adverts, Skip as a hammer.
- **The end:** the box he was trying to open was an advert.
- Next toys to test by the same rule: battery at 1%, "typing...", Wi-Fi, an alarm, a loading bar at 99%.

**The player look is fixed (spark_time is the reference).** Feedback on the first SKIP AD: "follow the exact bar that you used in Spark vs Time, the camera zoom and all."

- One bar: grey track, fill, dot of radius 20 with a black outline, and one big timer under it that follows the camera (`barDraw`). No row of small controls.
- Every button is a white rounded block that **falls in and stands on the bar** when the story needs it (pause, mute, gear, Skip). Not ready yet = grey block.
- An advert uses the same bar in yellow, with `Sponsored 2 of 2 · 0:26` under it.
- **All words on a player film are in Roboto** (`RB`, 500 for the player, 700 for big labels), never the code font: "those text at the bottom look AI slop, it should be more like a YouTube video". Timer small and white, Skip a rounded pill (grey counting, white ready), quality list a dark panel with a tick and small red HD / 4K.
- Camera: open at x -215, zoom 1.25 with the dot in frame; 1.35-1.65 for two people or a look; about 1.0 only for crowds and big hits; a new move on every beat.

**Make the ending impossible to dislike** (feedback: "make it more hard to unlike"). Do not stop on the loss. Give the villain a likable side and let the fight end in company: Spark slaps DISLIKE on the advert, the advert turns the button over and it is a LIKE, they flip it until it spins, it lands on LIKE; Spark skips, and the last shot is the two of them sitting on the bar watching ad 13 of 99. The like button is a toy in the story, never a request to the viewer.
