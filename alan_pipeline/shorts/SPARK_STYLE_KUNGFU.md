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

# Two kinds of Spark Kungfu
- **Powers** (`spark_fight`, SPARK vs EVERYONE): the lightning version described above.
- **Real kung fu** (`spark_kungfu`, SPARK vs THE GANG): no powers. Start here when the user asks for a real fight, a gang, or an action film.

## Real kung fu
- Every block and hit touches. `tc(f, 'l'|'r'|'k', point)` sends a hand or foot to a real point; `ex(t, A, B)` is one punch turned away at the wrist; `jab`, `fin`, `clash` build the rest.
- The gang keeps changing its plan (one, two at once, a grab, sticks, darkness, the boss) and Spark finds a new way each time.
- Spark must get hit sometimes. Winning only counts after that.
- One small object carries the whole story (a cup of tea).
- Slow motion only at hero moments (`hero`), with black bars, a closer camera, and one thing hanging in the air.
- Fallen fighters go behind and turn grey, so the footwork stays clear.
- Smooth: 12 small time steps per frame, the last 7 blended, like a real shutter. A turn or a cut starts the blend again.
- Sharp: no ghost trails, tiny camera shake, thin hit lines, a hard cut when the mood changes.
- Set: two red lanterns, a pale moon, one table, one stool. Rain only for the last duel.
- Sound: big drums, plucked string, bamboo flute. Silence before the last punch.

## Speed and Strength (`spark_speed`, SPEED vs STRENGTH)
- Two fighters who are opposites in everything: small/teal/quick with light streaks, giant/orange/slow with dust, cracks and rocks. Strength glows red when angry.
- Each one wins with their own power, in turns, and every turn is a new idea (a flick, rocks, frozen time, the floor as a ramp, a run around the world).
- They fight over one object. Both quietly fail to open it early on, so the ending is fair.
- Frozen time turns the whole picture dark teal; only Spark moves; a soft clock ticks.
- Music is two bands at one tempo: fast plucks for speed, low brass and drums for strength. They only play together when the fighters are equal.

## Flow fights (spark_flow): use this for every new fight
The older fights felt robotic because each pose eased in, stopped, and eased out. `spark_flow/engine.js` replaces that.
- 30 drawings a second. Bodies are crisp, with no motion blur and no ghost trails.
- Keys sit 2 to 5 frames apart and every joint runs through them on one curve. A move stops only where a key says `H` (hold).
- Each move starts from where the last one ended. The body always leans; it almost never stands straight.
- Planted feet stay locked to the floor. Forearms, shins and head drag behind the body.
- Solid hits freeze the picture for 1 to 3 frames, with a one-frame white burst and a short shake.
- Weapon swings leave one solid teal crescent. Anyone hit goes limp, tumbles with bent limbs and stays on the pile in grey.
- Wide framing, small figures, flat grey room. Hero blue, everyone else white, and one coral prop carries the joke.
- `node render.cjs --sheet out.jpg from to step cols width [--wide]` puts the drawings on one page; check every 2 frames.

## Fights across places (spark_battery)
- One daily-life goal carries the film (a free socket), and one number on screen counts down (the battery).
- Every place is a room on one long street in `ROOMS`, so there are no cuts: Spark leaps out of one room and lands in the next.
- Each place gets its own fight idea and its own joke: chair into the socket, train brakes, plates and tray, dents in closed lift doors.
- Fights break for a calm stare or a silent beat. The ending is an everyday mistake (switch off), then a second, faster one (power cut).

### Story rules for fight films (from spark_battery v2)
- Open on the reason, not the fight: one clear question in the first 4 seconds ("dinner tomorrow?" and she is typing).
- Keep that question alive on screen the whole film, and let it stop and start (the typing bubble).
- One rival with one visible mark (small, yellow cap) returns in every place, and changes: enemy, fellow victim, rival, helper.
- Give the answer, then block it (one new message, dead phone). Reveal it last, as the joke.
- Close-ups are `INS` in story.js: story time stops while the phone fills the frame. Check them with `render.cjs --strip`.

## Wave fights, the series (spark_waves)
- Look: near-black room, one ground line. Spark is yellow (#ffd02e) and the only thing that glows; enemies grey, each boss one bold colour. He keeps his cheek scratch once he has it.
- The counter is computed, never typed: every `down(...)` is one enemy. Episode 1 takes 3, 8, 15 and 22, so it ends on 52 and episode 2 starts on 52.
- `GLOW` is how bright he is, `ENERGY` is the bar; `LAB` slams a wave label in and parks it top left. All words stay clear of the app buttons.
- A giant is `new Actor({sc: 3, ax: X})`, scaled about one spot so his feet hold the floor.
- Sound: light beat until the sword, full beat from the sword grab, half a second of nothing before the boss.

## Object fights (spark_maths)
- Enemies are signs, drawn as thick paths in marks.js (`Mark`): keys on a frame number, then `fly()` gives them weight. A path can be drawn on, snapped, tied in a knot, cut or stretched.
- Let each sign fight as what it is: + snaps into two minuses, two minuses cross into a times sign, 9 cut in half is two zeros, 8 traps him in its loops.
- The graph paper takes part: it ripples on hits (`grid`), cracks go down into the floor, `TILT` turns it, `HOLE` breaks it.
- Spark has two small eyes here (`EXP`): happy, angry, hurt, annoyed, scared. Small joke about every 15 seconds.

## The essence of a "SPARK vs X" film (spark_maths2)
- X must fight by its own rules. Maths attacks with sums that are true, not with props shaped like numbers.
- One chain, no resets: each thing Spark does causes the next enemy (1+1=2, 2x3=6, 6 upside down is 9, 9x9=81). If a beat can be cut without breaking the next one, it does not belong.
- He wins by understanding, never by hitting harder: 81x0=0, pi is about 3.
- Something thrown away early comes back (his wrong 3, the scared = sign, the little 0). The final boss is his own fault.
