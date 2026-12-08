import {Line} from '@motion-canvas/2d';
import {all, easeInCubic, easeInOutCubic, easeInOutSine, easeOutCubic, ThreadGenerator, Vector2, waitFor} from '@motion-canvas/core';
import {at, flights, physics, syncTo} from '../cues';
import {SIT, STAND} from '../kit';
import {camTo, flightAt, followRoll, frameBoth, holdCam, onFlight, PX, StarStage, STAR_CORE, surf, worldOf} from '../world';
import {freezeHead, HOLD_STAR, lookAt, pickUp, restOf, shake, SIT_PELVIS} from './tries';

/**
 * 0 - 15 s. Night on a tiny world. Spark sits and looks at one star. It
 * flares, leaves its place (an empty ring stays in the sky), and falls,
 * landing a few steps from him. He picks it up, looks at it, then up at the
 * empty place it came from. Title: FIRST STAR.
 */
export function* openingAct(s: StarStage): ThreadGenerator {
  const fig = s.spark.body;
  followRoll(s);
  fig.x(0);
  fig.face(1);
  fig.setPose({...SIT, head: -20});
  fig.y(SIT_PELVIS);
  s.cam(surf(1.4, 1.3));
  s.zoom(1.45);
  const head = () => worldOf(s, fig.bones.head);

  yield* syncTo('open', 0);
  s.spawn(s.blackout.opacity(0, 1.6, easeOutCubic));
  // He looks up at one star (the socket star, upper right).
  yield* syncTo('gaze0', 0);
  yield* fig.pose({head: -42, torso: -8, leftShoulder: 40, leftElbow: -20}, 1.0, easeInOutSine);

  // ---- the star flares and leaves its place.
  yield* syncTo('flare', 0);
  const fall = flights['fall'];
  const entry = flightAt(fall, fall.t0);
  const sock = s.socketScreen();
  const ent = s.worldToScreen(entry).rotate(s.roll());
  const streak = new Line({points: [sock, sock], stroke: STAR_CORE, lineWidth: 3, lineCap: 'round', shadowColor: '#ffd166', shadowBlur: 16});
  s.sky.add(streak);
  yield* all(s.socketStar.size(30, 0.3, easeOutCubic));
  s.spawn(all(s.socketStar.size(14, 0.3), s.socketEmpty(1, 0.5)));
  const p = (u: number) => Vector2.lerp(sock, ent, u);
  yield* streak.points([sock, p(1)], at('fall') - at('flare') - 0.3, easeInCubic);
  s.spawn(all(streak.points([p(1), p(1)], 0.25, easeOutCubic), streak.opacity(0, 0.25)));

  // ---- the fall: the camera widens to keep him and the star in frame.
  yield* syncTo('fall', 0);
  onFlight(s, fall);
  lookAt(s, () => s.starPos(), 0.8);
  s.spawn(camTo(s, frameBoth(s, head, () => s.starPos(), {pad: 280, maxZoom: 1.45}), 0.8));
  yield* syncTo('land', 0);
  s.spawn(shake(s, 10, 6));
  yield* syncTo('startle', 0);
  yield* fig.pose({torso: -18, leftShoulder: -60, leftElbow: -80, rightShoulder: -50, rightElbow: -90}, 0.1, easeOutCubic);
  yield* fig.pose({torso: 2, leftShoulder: 20, leftElbow: -40, rightShoulder: -30, rightElbow: -70}, 0.5, easeInOutSine);
  yield* syncTo('rest0', 0);
  holdCam(s);
  s.spawn(camTo(s, {cam: () => surf(1.9, 1.15), zoom: () => 1.45}, 1.4));

  // ---- he gets up, walks over and picks it up.
  yield* syncTo('stand1', 0);
  freezeHead(s);
  const yStand = s.standY(STAND);
  yield* all(fig.pose({...STAND, head: 18}, 0.5, easeInOutSine), fig.y(yStand, 0.5, easeInOutSine));
  yield* syncTo('walk1', 0);
  yield* fig.walkTo(physics.spots.s1 * PX, {steps: 3, arriveAt: at('arrive1'), settle: false});
  yield* pickUp(s, 'pick1', restOf('fall'));
  // ---- he looks at it in his hand...
  yield* syncTo('admire', 0);
  yield* fig.pose({head: 24, torso: 6, rightShoulder: -70, rightElbow: -60}, 0.5, easeInOutSine);
  yield* fig.pose({head: 18}, 0.4, easeInOutSine);
  // ---- ... and up at the empty place in the sky.
  yield* syncTo('gazeUp', 0);
  yield* fig.pose({head: -40, torso: -6}, 0.6, easeInOutCubic);
  yield* syncTo('title', 0);
  yield* s.title.opacity(1, 0.4, easeOutCubic);
  yield* syncTo('titleOut', 0.4);
  yield* s.title.opacity(0, 0.4, easeInCubic);
  yield* fig.pose(HOLD_STAR, 0.4, easeInOutCubic);
  void easeInOutCubic;
  void waitFor;
}
