# Decode: the user's maths reference zip

Source: `WhatsApp Unknown 2026-12-08 at 7.25.47 PM.zip` (the user's PC, 140 MB,
10 phone screen recordings; a second zip from the same minute held the first 9
of them and nothing else). **Study material only: never copied, never
committed.** Unzipped outside the repo (`E:\FUC\refs\maths_zip`).

Method: every video cropped to its picture area, contact sheets at 1 fps with
timestamps (≈ 1,000 frames read), full-res crops where labels were small,
audio extracted to 16 kHz mono, onsets / tempo / spectral centroid / quiet
gaps measured with numpy, speech checked with faster-whisper (none: the few
transcribed words were hallucinations on music), hard cuts measured with
ffmpeg scene detection.

## Inventory

| file | what it is | length | picture area |
|---|---|---|---|
| v01 | Instagram reel "POV: This video will teach you more physics than school ever did", PART 1 (an Alan-Becker-style physics animation) | 96.7 s | 9:16 reel, animation band y≈190-520 |
| v02 | the same reel continued (loop + end: "FOLLOW FOR PART 2") | 64.4 s | same |
| v03 | YouTube, Alan Becker, **Animation vs. Math**, player time ≈ 0:00-1:22 | 82.8 s | 16:9 player, y=54-270 of 384×848 |
| v04 | Animation vs. Math ≈ 1:35-3:04 | 90.1 s | same |
| v05 | Animation vs. Math ≈ 3:05-4:30 | 86.1 s | same |
| v06 | Animation vs. Math ≈ 4:30-6:45 | 134.6 s | same |
| v07 | Animation vs. Math ≈ 6:57-8:16 | 80.3 s | same |
| v08 | Animation vs. Math ≈ 8:16-9:33 | 77.5 s | same |
| v09 | Animation vs. Math ≈ 9:37-10:46 | 69.8 s | same |
| v10 | Animation vs. Math ≈ 10:48-13:00 (the player reads 14:02 in all) | 132.0 s | same |

All are 384×848 at 60 fps with AAC audio. The recordings have small gaps
between them (the user paused); together they cover about 12.5 of the 14
minutes.

## Sound, measured

| video | sound hits/s | pulse | brightness (median centroid) | silences |
|---|---|---|---|---|
| v03 counting | 3.8 | ~176 bpm feel | 900 Hz | none; hits stop for 4.5 s exactly during the zoom-out over the long sum (52.9-57.5 s) |
| v04 ÷, e^{iπ} | 3.5 | 120 bpm | 880 Hz | none |
| v05 powers, √, i | 2.7 | 120 bpm | 1,320 Hz | none |
| v06 fight, circle | 3.5 | 120 bpm | 1,110 Hz | none |
| v07 waves, Euler | 4.1 | 158 bpm | 1,470 Hz | none |
| v08 swarm | 2.6 | 158 bpm | **1,665 Hz** (brightest) | none |
| v09 boss | 2.1 | 162 bpm | 1,490 Hz | none |
| v10 finale | 2.1 | 182 bpm | 1,180 Hz | **the only two**: 73.5-73.9 s and 79.1-79.8 s, the quiet after the boss when he sits with e^{iπ} |
| v01/v02 physics reel | 1.4-1.7 | 160-190 bpm | 930 Hz | none |

There is no speech. The music never stops. The sound gets brighter as the
stakes rise (900 Hz → 1,665 Hz at the swarm) and darker again for the ending.
The only true silences are saved for the emotional turn after the climax.

## Cuts, measured

Hard cuts (scene score > 0.25 in the picture area): **v03-v07: zero.** The
first ~7 minutes are one continuous camera that only zooms and pans. Cuts
start at v08 76 s (the f-armour charge) and cluster in the boss fight and
finale (v09 57-67 s, v10 17-69 s): flashes, white-outs and impact frames.

## Animation vs. Math: timeline

### v03 (0:00-1:22): counting, the line of sums
| t | on screen | the maths | combines with | result | why it works | sound |
|---|---|---|---|---|---|---|
| 0-4 | orange stick figure; a **1** falls from the sky | the unit | | | a toy appears | soft hits |
| 5-12 | he pokes it; builds **1 = 1** | identity | | | he learns the rules by playing | tick per stroke |
| 13 | **1 + 1 = 2** | addition | a second 1 | the result updates itself | the equation is *alive* | pop |
| 20-24 | he grabs the + and makes **1+1+1 = 3** | | | | rule of three | |
| 25-37 | rapid adding: =4, =7, =10, =11, =12 | repeated addition | | | speed-ramp comedy | dense hits (3.8/s) |
| 38-47 | he **plucks a 2** and swaps it for 1+1: 1+1+1+2 = 12 → 14 → 16; 2+2+2+2 = 20 | regrouping | | | substitution as a physical move | |
| 48-53 | he plucks 20s: 20+20+20+20 = 100 | | | | the numbers get big | |
| 54-61 | **zoom out**: the whole sum is a tiny thread across the screen | scale | | | the camera shows how far he went | hits drop out for 4.5 s |
| 62-74 | regroups back: 1+99 = 100, **100 = 100** | | | | everything collapses to one fact | |
| 75-82 | he snaps the bar off a + → **−**: 100 − 1 = 99, 98 | subtraction = a broken plus | | | a visual pun | |

### v04 (1:35-3:04): negatives, e^{iπ}, ×, ÷, ÷0
| t | on screen | maths | result | why | 
|---|---|---|---|---|
| 0-5 | …−98−1 = 0, then = **−1** | negatives | | |
| 6-14 | he replaces −1 with **e^{iπ}** (true) and steps between them; the e^{iπ} drifts away | Euler | | the first "too-big" symbol, a stranger |
| 15-21 | **i·e^{iπ}** opens a white portal door; he is pushed and crawls | i·e^{iπ} = −i | | danger planted (pays off at 12:xx) |
| 22-49 | back: 52−52−1 = −1, −1−1 = −2, −1−1−1 = −3 | | | breather |
| 50-57 | rows (1+1+1) + (1+1+1) + (1+1+1) = **3×(1+1+1)**, 4×(3), 6×(2) | × = repeated + | | |
| 58-62 | 12 = 6 × 2; he tilts the × into **/** : 3 = 6/2 | ÷ | | pun |
| 63-72 | 6 −2 −2 −2 reaches 0 in 3 steps: **6 ÷ 2 = 3**; 6÷3 = 2; 6÷1 = 6 (six −1s) | ÷ = repeated − | | the definition, shown |
| 74-82 | **6 ÷ 0**: a tower of −0 grows off the top of the frame and never reaches 0; he gives up | ÷0 undefined | | the first "uh-oh", true and funny |
| 83-89 | 6 = 6 − 0; 6 + 6 = 12; 2(6) = 12 | | | reset |

### v05 (3:05-4:30): powers, roots, i
| t | maths | what it looks like |
|---|---|---|
| 0-5 | (6−2)² = 16 ones in a 4×4 grid; **4²** | a square of 1s |
| 6-13 | 4^{2+1}, 4^{2+1+1+1} = **4⁵ = 1024** | the grid becomes a 3-D block, then a huge stack |
| 15-19 | 4^{5−1} = 256, 4^{5−1−1−1} = 16, …, 4¹ = 4, **4⁰ = 1** | counting the exponent down |
| 20-25 | **4⁻¹ = 1/4** = 1 ÷ 4 | |
| 26-29 | 4^{1/1} = 4, 4^{1/(1+1)} = 2, **4^{1/2} = 2** | the exponent ½ becomes a radical |
| 30-36 | **√4 = 2**; **√2 = 1.41421356237309504880168872420…** runs off screen | irrational: the digits never stop |
| 37-40 | √1 = 1, √(1−1) = 0, **√−1 = i** | i is summoned |
| 41-50 | he holds the i like a stick; 2i = i + i; **−1 = i × i** | |
| 50-59 | **i·e^{iπ} = i × i × i** | true: both equal −i |
| 60-75 | e^{iπ} comes alive, fights; −e^{iπ} …; it runs a **semicircle**: e⁰ at one end, e^{iπ} at the other | e^{iθ} walks the circle |
| 76-84 | = i × i × i; he dodges | |

### v06 (4:30-6:45): the fight, the unit circle, radians, π
| t | maths | what it looks like |
|---|---|---|
| 0-13 | +, ×, 1, 2, 3 used as weapons; a giant **0** as a shield; 2×3 as a bow | every symbol is a tool |
| 15-24 | **e^{iπ/4}**: an eighth turn; it flies off along an arc | e^{iθ} is rotation |
| 27-29 | arcs, = i × i | |
| 30-47 | the = sign floats free; he finds **a point** (a dot) and a vertical number line through −1, 0, 1 | |
| 48-54 | horizontal number line 0-3; he **turns the line up 90°** | the second axis |
| 55-63 | **unit circle**; the point walks it; the swept angle is shaded as a pie (≈ 6.28 slices) | radians |
| 65-75 | he bends the radius **r** along the circle: 1 radian = 1 radius of arc | |
| 76-112 | **θr =**, the circle scales; **θ/r = 0, 1.25, 2.95, π** | arc / radius; half a turn is π |
| 120-134 | he breaks π into two sticks, **cos** and **sin**; spun, they draw sine waves along t | cos, sin as projections |

### v07 (6:57-8:16): waves, the helix, Euler's formula, the series
| t | maths | what it looks like |
|---|---|---|
| 0-15 | cos/sin draw waves on two axes; 5π, 6π, 7π; a 3-D **helix** | e^{it} as a helix in time |
| 22-24 | **cos(π) + i sin(π) = e^{iπ}** | Euler's formula assembled from his weapons |
| 25-36 | e^{iπ} fights back; **e^{iπ−2π}** (the same point: periodicity) | |
| 37-50 | e^{iπ} unfolds into **Σ (iπ)ⁿ/n!**; terms (iπ)⁴/4!, (iπ)¹⁴/14! fly at him; running partial sums | the Taylor series |
| 54-60 | **r − θe^{iπ} = r + θ**, then **r + 0.2, r + 17**: editing the equation rescales the world | one small symbol change, a huge change |
| 61-79 | polar zoom; the series' digits spill out | |

### v08 (8:16-9:33): definitions breed an army
| t | maths | what it looks like |
|---|---|---|
| 0-5 | Σ, e^{iπ} | |
| 5-10 | **cos π + i sin π**, cos = (e^{iπ}+e^{−iπ})/2, sin = (e^{iπ}−e^{−iπ})/2i, substituted into itself again and again | each definition contains more e's: a swarm |
| 11-14 | 9 × sin(π)/cos(π) = 9 tan; he becomes **= f(•)**, a function, with the dot as its input | |
| 15-70 | an army of e^{iπ}s and Σs; glowing 0s; he rides the graph of a straight line | |
| 71-77 | vertical lines, 0 0 0 | asymptotes |

### v09 (9:37-10:46): the boss
| t | maths | what it looks like |
|---|---|---|
| 0-3 | **Span({x₁, x₂, x₃, x₄}) = ℝ⁴** | a dimension jump |
| 7-17 | the definitions stack into one giant creature: a crown of Σ and e, a body of stacked fractions ( /2 /2 /2 ) | the boss is built from maths |
| 20-31 | it wields **∫₀^∞** like a staff, **lim**, and sweeps shaded areas | integrals as attacks |
| 33-53 | he is knocked into a circle world; θ; zoom far out | |
| 54-66 | **= f(•)** armour on a 3-D grid; a helix beam | |

### v10 (10:48-13:00): the win, the friend
| t | maths | what it looks like |
|---|---|---|
| 0-6 | the boss falls apart | |
| 7-12 | **r = 100**: he scales the radius; the world becomes huge, the boss tiny | |
| 14-24 | f(•) vs the boss; white-out | |
| 25 | **f(π) × 87.24** | |
| 28-60 | the boss shatters into black, tree-like shapes; i·e^{iπ} fragments | intense, many cuts |
| 61-104 | he finds the little e^{iπ}, hurt; they sit together; **e^{×iπ}** (the × slips in) | 73-80 s: the only silences in the film |
| 105-110 | **i·e^{iπ}** portal again; **iiii·e^{iπ}**: four i's are a full turn (i⁴ = 1), the door shuts | callback to 1:50 |
| 111-132 | e^{iπ} becomes his companion, in a unit circle; they walk on | friendship ending |

## The physics reel (v01-v02), briefly

| t | physics | how it's shown |
|---|---|---|
| v01 2-10 | a dot drops: **MASS**, then **ACCELERATION**, then **FORCE** | words written in thin small caps beside the action |
| 11 | **F = ma** | |
| 18 | a jump as a force vector: F cos θ up, F sin θ across, **512 N** reaction into the ground | (θ measured from the vertical; consistent) |
| 19-22 | projectile arcs with bounces, each smaller (restitution) | |
| 23-38 | sliding: **FRICTION** arrows at the feet; he falls flat | |
| 55-64 | a ball on a string: **L = mvr**, **L = Pr** (angular momentum) | |
| 65-80 | **P = mv** arrows with speed and mass | |
| 80-96 / v02 0-50 | a giant ball rolls into a valley: **POTENTIAL ENERGY** and **KINETIC ENERGY** as bars; it can't climb higher than it started; he swings on a rope, **ADDED KINETIC**, and the ball crests | conservation, then the rule beaten by adding energy |

Same grammar in a different subject: a concept appears as a word or
equation next to the object that shows it, and the climax is a rule beaten
by honest means (adding energy), not by cheating.

## The maths, decoded as a mathematician

Every step of Animation vs. Math, checked:

| step | valid? | note |
|---|---|---|
| 1+1 = 2 … 2+2+2+2 = 20, regrouping | yes | associativity/commutativity, used physically |
| + with its bar snapped off = − | pun | visual only, but the operation shown is right |
| 3 × (1+1+1) = (1+1+1)+(1+1+1)+(1+1+1) | yes | × as repeated + |
| 6 ÷ 2 = 3 as 6 −2 −2 −2 = 0 | yes | ÷ as repeated − (counting subtractions) |
| 6 ÷ 0: subtracting 0 forever | yes, as a picture | the count never ends: undefined. Correctly not given a value |
| −1 = e^{iπ} | yes | Euler's identity |
| i·e^{iπ} = i × i × i | yes | both are −i |
| 4^{2+1} etc., 4⁰ = 1, 4⁻¹ = 1/4 | yes | laws of exponents |
| 4^{1/2} = √4 = 2 | yes | principal root |
| √2 = 1.41421356237… | yes | digits correct as far as readable |
| √−1 = i | yes | by definition (principal root) |
| −1 = i × i | yes | |
| e^{iπ/4} as an eighth turn | yes | |
| θ/r = π for a half turn | yes, with a caveat | angle in radians is arc / radius, s/r; the film writes θ/r where θ stands for the arc |
| cos π + i sin π = e^{iπ} | yes | Euler's formula |
| e^{iπ − 2π} | **careless** | e^{iπ−2π} = −e^{−2π} ≈ −0.0019, not e^{iπ}. Periodicity needs e^{i(π−2π)} = e^{−iπ} = −1. Probably meant as e^{i(π−2π)}; on screen it's ambiguous |
| Σ (iπ)ⁿ/n! = e^{iπ} | yes | Taylor series; converges for all arguments |
| cos = (e^{iθ}+e^{−iθ})/2, sin = (e^{iθ}−e^{−iθ})/2i | yes | substituting them into cos + i sin just gives e^{iθ} back: the "army" is a true but endless loop of definitions |
| 9 × sin π / cos π | yes | = 9 tan π = 0 |
| Span{x₁..x₄} = ℝ⁴ | yes if the four are independent | shown as a fact |
| e^{×iπ} | pun | a × slipped into the exponent: e × iπ ≈ 8.54i, not −1. Played as a joke |
| iiii·e^{iπ} | yes | i⁴ = 1, so the portal (i·) is undone by a full turn |

Where it cheats: almost nowhere. The jokes are true consequences (÷0 never
ends, √2 never ends, the definitions loop forever). The only slips are
e^{iπ−2π} (ambiguous brackets) and e^{×iπ} (a deliberate visual joke).
**Lesson: the comedy comes from consequences that are true, not from
mistakes.**

## The storytelling grammar

1. **Play, then a rule, then abuse, then consequence.** He never studies
   maths. He pokes at a symbol; the equation answers; he pushes the rule
   until it bites (adding until the screen can't hold it; ÷0; √−1).
2. **A symbol becomes a character by what it does.** e^{iπ} is hostile
   because it is bigger than anything he has (complex, a stranger); i is a
   tool because ×i *does* something (turns). Behaviour = the real
   operation.
3. **Every discovery becomes a tool, and tools escalate.** 1 → + → − → × →
   ÷ → powers → √ → i → the circle → π → cos/sin → e^{iθ} → Σ → f(•). Each
   new rung is built from the last.
4. **Combination is conflict.** Two symbols meeting = an operation =
   an event: + joins, × stacks, ÷ hacks away, i turns, e^{iπ} replaces −1.
5. **Small change, big result.** Edit one number in an equation and the
   world changes size (r + 0.2 → r + 17; r = 100).
6. **Set-ups and callbacks.** The i·e^{iπ} portal at 1:50 returns at 12:30
   and is shut by i⁴. The first enemy becomes the friend.
7. **The tone curve.** About 6 minutes of playful discovery, an ambush (the
   e^{iπ} fight), a long middle of learning *during* the fight, then
   swarm → boss → white-out → quiet → friendship.
8. **Timing.** A hold of 0.5-1 s with the operation written and the result
   hidden, then the result pops. Speed-ramps for repetition (adding to 100
   in 6 s). Zoom-outs at every "how far have we gone" moment.
9. **Camera.** One continuous camera for 7 minutes; scale is shown by
   zooming, never by cutting. Cuts are kept for the violence.
10. **Sound.** No words. A continuous score; a hit for every symbol action
    (2-4 per second); brighter as stakes rise; silence only for the
    emotional turn.

## Symbol behaviour catalogue

The verified version is in `.claude/skills/maths-symbol-story/references/symbol_catalogue.md`.

| symbol | on screen | the true maths |
|---|---|---|
| 1 | the first brick; summed into everything | the unit |
| + | joins two things; a sword | addition |
| − | a + with its bar snapped off; a blade | subtraction |
| × | stacks rows; tilts into / | repeated addition; area |
| ÷ | hacks away pieces of a fixed size | repeated subtraction |
| 0 | a shield, a hole, an eraser | 0·x = 0; ÷0 undefined |
| ^ | grows grids into cubes and stacks | repeated multiplication |
| √ | an exponent ½ curling into a hook | x^{1/2} |
| √2, π | digits that never stop | irrational |
| i | summoned by √−1; a turn of 90° | i² = −1 |
| e^{iθ} | walks a circle; flies off along an arc | Euler's formula |
| π | half a turn; splits into cos and sin | e^{iπ} = −1 |
| Σ | an army of terms | series |
| ∫ | a staff that sweeps area | integral |
| f(•) | armour with an input slot | a function |
| ∞ | (the boss holds ∫₀^∞) | not a number; limits |
