# FIRST STAR: Spark series, episode 3

**Brief (from the user):** watch two reference reels (an orange stick figure
"teaching more physics than school": a star falls, the figure discovers
mass, gravity, friction, momentum and energy by playing with it, each law
named by a small label after it is shown; part 1 ends on "follow for part
2"), understand the theme, the storytelling and the concept, and make the
next Spark Studio video.

**What we kept from the references (technique only):** a wordless figure
on a near-empty night stage; one fallen star as the toy; every law is
*discovered by trying* and only then *named* by a quiet label with real
numbers; each result becomes the next problem; escalation from a lob to a
whole-world idea; a cliffhanger last image. **What is ours:** the character
(Spark), the tiny round world, the story (putting the star back), the
physics chain (gravity → sling → orbit → escape), the look (slate planet,
gold labels), the music and every sound. Nothing was downloaded or copied.

**One-line want:** *put the star back in its place in the sky.* The want is
an object in frame the whole film: the star in Spark's hand and the empty
gold ring where it was (C1).

## The world

A planet of radius 20 m with surface gravity 9.8 m/s² (GM = g R²), no air,
inverse-square gravity everywhere (`tools/first_star_plans.py`). On so
small a world the ideas a child knows (things fall back; throw harder, it
goes higher) lead straight to the ones they don't (orbit, escape speed),
and every number on screen is the number the picture obeys.

## Want → try → result → reaction (C1-C10)

(Times below are from before the equation layer; from 0:19 on, every beat
is later. With the equation the film runs 134 s; the escape is at 1:54.)

| time | want / goal in frame | try → result | reaction | new want |
| --- | --- | --- | --- | --- |
| 0:00 | Spark gazes at one star (upper right) | it flares, leaves an empty ring, falls; lands a few steps away (3.9 s) | startle; walks over, picks it up, looks at it, then up at the ring | **put it back** (title FIRST STAR, 11.4 s) |
| 0:14 | the ring | **try 1:** a lob at 5 m/s: up 1.6 m, straight back down on his head | oof, rubs head; label **GRAVITY**, g = 9.8 m/s² | throw harder |
| 0:22 | the ring (head up, a nod) | **try 2:** his hardest, 9 m/s: up 6.3 m (the camera widens with it), back into his hands | proud arms up, a laugh; label "9 m/s → up 6.3 m" | it still came back: something faster |
| 0:28 | the star, the ring, then his goggles | **try 3:** the goggles' strap becomes a sling: v = ω·r = 27 rad/s × 0.5 m = 13.5 m/s; up 20 m, and it comes back down hard, 0.8 m in front of him | flinch, knocked on his bottom; long sigh, head drops (the low point) | — |
| 0:46 | (temper) | stamps, slings it **sideways** | it doesn't come down; he scratches his head | *where did it go?* |
| 0:51 | — | **pull back (C10):** his world is tiny and round; the star is falling all the way round it. Label **ORBIT** v = √(GM/r) = 13.5 m/s | — | — |
| 0:58 | — | 9.75 s after the throw it comes round and **hits him from behind** (the tool turns on its maker) | flat on his face; sits up and laughs at himself | get it back |
| 1:03 | the star (it bounced 8 m behind him), then the ring, then the long curve of his world | an idea: a run-up | jogs away round the world; **cut** to the far side | — |
| 1:12 | the star hanging on the strap | silence (0.5 s), then **sprint + sling at once:** 5.9 + 13.5 = 19.4 m/s, more than escape speed √(2GM/r) = 19.2 m/s | label **RUN + SLING**; pull back: it climbs away and doesn't come back; label **ESCAPE** | — |
| 1:22 | the ring | the star shrinks into the distance and fills its ring | arms up | — |
| 1:27 | **bookend:** cut home, the opening framing; the star back in its place | he feels for his goggles: gone with the star; a shrug | the star winks | — |
| 1:32 | **open loop** | another star flares and comes down, straight at him | arms up; cut to black | episode 4 |

## The equation he plays with and fights (added on the user's request)

*"Make him play with equations, its parameters, and how the equation and
his fights unfold."* The law that decides the film, escape speed, becomes
three heavy tiles that fall out of the star's empty place after the first
bonk and land ahead of him (`tile_*` flights, dropped from 7 m):

    [ v ]  [ < ]  [ √(2GM/r) ]

v is his throw; the right side is escape speed for the release point; the
< glows red while v is less, which is exactly when whatever he throws
comes back. Every number on a tile is the number the flights obey.

| time | beat | what the equation shows |
| --- | --- | --- |
| 0:19 | a glint in the ring; three tiles fall and land with thuds; the < lights red (buzz) | 5.0 < 19.0 |
| 0:27 | **plays with v:** turns the v tile's dial, 5 → 6 → 7 → 8 → 9 (ratchet ticks); 10 won't go (his arm's limit), it strains and springs back | 9.0 (red while straining) |
| 0:32 | **plays with r:** star held straight up, then a jump (0.4 m, planned hop); the right side is read live from the star's height | 19.0 → 18.8 at the top → 19.0: hardly anything |
| 0:38 | shrug; throws at 9 anyway (try 2), catches it, proud... | |
| 0:43 | ...glances at the equation: still red (buzz); he deflates | 9.0 < 19.0 |
| 0:45 | **the fight:** leaps the tiles (ballistic hop, rise 0.9 m, feet clear by ≥ 24 cm, checked per frame), kicks the planet's side: it doesn't move; ow, hops holding his foot (0.12 m hops) | |
| 0:50 | shoves it: it pushes back just as hard (Newton's third law), he skids back and sits down; leaps back | |
| 1:02 | sling throw | 13.5 < 19.4 (higher release, r = 20.85 m) |
| 1:10 | sitting by the crater: still red (buzz), the sigh | |
| 1:18 | sideways sling | 13.5 < 19.2 |
| 1:32 | after the orbit bonk, he stands in front of the equation, looks back along his world, runs on the spot | |
| 1:36 | the idea types itself above the tiles: `v = v_run + ω·r = 5.9 + 13.5 = 19.4`; the < turns over into a gold > (ding) | 19.4 > 19.2 |
| 1:40 | a fist pump; then the run and the escape prove it | |

Layout (arc m, centre / width / height): v 6.6 / 0.6 / 0.4, < 7.1 / 0.35 /
0.3, √ block 8.95 / 1.4 / 0.6. Clear of every flight: the sling throw lands
at 4.9, the orbit passes over at 1.35 m, his faceplant reaches 6.0.

## Set-ups and pay-offs

- The star in the sky (0:01) → the star back in the sky (1:24); the opening
  framing → the same framing at the end.
- The goggles on his head (all along) → the sling (0:30) → gone with the
  star (1:29).
- Things come back down (tries 1-3) → something that *doesn't* come down
  (orbit) → something that never comes back (escape).
- The orbit's bonk from behind → it lands far behind him → the run-up.
- The curve of the ground, visible from the first frame → the pull-back
  that shows the whole world.
- Rule of three upwards: lob, hard throw, sling (fail, fail higher, fail
  worst).
- The red < (0:21) → red again after every try → turned over into a gold
  > by his own idea (1:39) → proved by the escape (1:54; the ESCAPE label
  repeats the same numbers).
- He fights the planet's side of the equation (kick, shove) and loses; he
  wins by changing his own side.

## Physics (all asserted in `tools/first_star_plans.py`)

- Every flight: RK4 at 2400 Hz, inverse-square gravity, sampled at 60 fps;
  the scene draws the samples frame by frame.
- Try 1 must hit his head on the way down; try 2 must return to the
  release point (his hands); the sling throw must land in front of him,
  not on him; the orbit must clear the ground all the way round (lowest
  1.05 m) and return in 9-11 s to hit his head; the running throw must
  exceed escape speed while the sling alone must not.
- The run: 6 m/s² to 5.5 m/s, a cruise, release, 5 m/s² braking; the gait is
  bound to the distance run, so the feet never slip. The hand rides round
  the planet with the runner: 5.5 × r/R = 5.9 m/s.
- The release point of the escape is searched so the escape path heads out
  towards the star's place in the sky (50° from home).

## Changes from the reference structure, and why

- A **round** world instead of a flat floor: it lets the same gravity that
  brings every throw back also explain orbit and escape, without a lecture.
- Fewer laws, each with a consequence (four labels, not ten): the style
  bible's child rule and C3 loop beat a list.
- Two ellipsis cuts (to the far side of the world for the run, and home
  for the bookend): the escape has to leave from 82° round the world for
  its path to head towards the star's place, and the place is only in
  Spark's sky from home.
