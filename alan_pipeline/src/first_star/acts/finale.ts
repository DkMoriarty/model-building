import {Circle, Line} from '@motion-canvas/2d';
import {all, createSignal, easeInCubic, easeInOutCubic, easeInOutSine, easeOutBack, easeOutCubic, ThreadGenerator, Vector2, waitFor} from '@motion-canvas/core';
import {Pose} from '../../components/StickFigure';
import {at, flights, physics, syncTo} from '../cues';
import {axes, checkHand, FLAT, gait, reachAt, runX, SIT, slingAngle, slingPos, slingPose, STAND} from '../kit';
import {C, camTo, flightAt, frameBoth, holdCam, label, onFlight, PX, R_PX, showLabel, StarStage, STAR_CORE, STAR_GOLD, surf, worldOf} from '../world';
import {eqBreakthrough, eqSet} from './equation';
import {freezeHead, HOLD_STAR, lookAt, pickUp, restOf, shake, SIT_PELVIS} from './tries';

const SP = physics.spots;
const deg = (r: number) => (r * 180) / Math.PI;

/**
 * 48 - 64 s. In a temper he slings it sideways. It doesn't come down. The
 * camera pulls out: his world is tiny and round, and the star is falling
 * all the way round it (ORBIT). Ten seconds later it comes back round and
 * hits him from behind. He laughs.
 */
export function* orbitAct(s: StarStage): ThreadGenerator {
  const fig = s.spark.body;
  const yStand = s.standY(STAND);
  const head = () => worldOf(s, fig.bones.head);
  // ---- spin, release at the top: forward, flat, 13.5 m/s.
  yield* syncTo('spin2', 0.4);
  const SLING = slingPose(s, yStand, {head: 4});
  const ang = slingAngle(at('spin2'), at('sling2'), 'forward');
  s.starPos(() => slingPos(s, ang(s.time())));
  s.strapHand(() => worldOf(s, fig.bones.rightFist));
  yield* fig.pose(SLING, 0.4, easeInOutSine);
  yield* syncTo('sling2', 0);
  checkHand(s, 'sling2 hand', 'rightFist', s.local(physics.slingC[0], physics.slingC[1]), 10);
  const orb = flights['orbit'];
  onFlight(s, orb);
  s.spawn(eqSet(s, 'eqV4', physics.vSling, physics.vEsc));
  s.strap('free');
  s.spawn(fig.pose({...STAND, torso: 10, rightShoulder: -100, rightElbow: -6, leftShoulder: 30}, 0.25, easeOutCubic));
  lookAt(s, () => s.starPos(), 0.5);
  // It goes... and goes. He waits for it to land; it doesn't.
  yield* syncTo('puzzled', 0);
  freezeHead(s);
  yield* fig.pose({...STAND, head: -6}, 0.3, easeInOutSine);
  const SCRATCH: Pose = reachAt(s, yStand, 'leftArm', head().add(axes(s).up.scale(24)), {...STAND, head: 10, torso: 4});
  yield* fig.pose(SCRATCH, 0.35, easeOutCubic);
  for (let i = 0; i < 1; i++) {
    yield* fig.pose({leftElbow: SCRATCH.leftElbow! - 16, head: 16}, 0.12);
    yield* fig.pose({leftElbow: SCRATCH.leftElbow!, head: 6}, 0.12);
  }
  // ---- pull out: the whole world, and the star going round it.
  yield* syncTo('pullOut', 0);
  const rollNow = s.roll();
  s.roll(rollNow);
  yield* all(
    camTo(s, {cam: () => C.add(new Vector2(0, -260).rotate(rollNow)), zoom: () => 0.135}, 2.6, easeInOutCubic, () => s.local(0, 1)),
    fig.pose(STAND, 0.6, easeInOutSine),
  );
  holdCam(s);
  yield* syncTo('lblOrbit', 0);
  const ol = label(s, () => C.add(new Vector2(0, R_PX * 0.15).rotate(rollNow)), 'ORBIT', `falling all the way round · v = √(GM/r) = ${physics.vCirc.toFixed(1)} m/s`, [0, 0]);
  s.spawn(showLabel(ol, 1.6));
  // ---- push back in: it is coming round behind him.
  yield* syncTo('pushIn', 0);
  yield* camTo(s, {cam: () => surf(SP.s3 - 0.4, 1.1), zoom: () => 1.25}, 2.0, easeInOutCubic, () => s.local(0, 1));
  holdCam(s);
  s.roll(() => deg(s.phi()));
  // ---- BONK from behind; flat on his face.
  yield* syncTo('bonk2', 0);
  s.spawn(shake(s, 14, 8));
  const yFlat = physics.floor - 8;
  yield* all(
    fig.rotation(90, 0.4, easeInCubic),
    fig.pose({...FLAT, head: -10, leftShoulder: -150, rightShoulder: -160, leftElbow: -20, rightElbow: -20}, 0.3, easeOutCubic),
    fig.y(yFlat, 0.4, easeInCubic),
    fig.x(fig.x() + 0.25 * PX, 0.4, easeOutCubic),
  );
  yield* syncTo('faceplant', 0);
  s.spawn(shake(s, 6, 4));
  // ---- he sits up and laughs at himself.
  yield* syncTo('upLaugh', 0);
  yield* all(fig.rotation(0, 0.5, easeInOutCubic), fig.pose(SIT, 0.5, easeInOutCubic), fig.y(SIT_PELVIS, 0.5, easeInOutCubic));
  for (let i = 0; i < 5; i++) {
    yield* fig.pose({torso: -4, head: -22, leftShoulder: -20, rightShoulder: -30}, 0.13, easeInOutSine);
    yield* fig.pose({torso: 10, head: -8, leftShoulder: 10, rightShoulder: -10}, 0.13, easeInOutSine);
  }
}

/**
 * 64 s - end. He goes to get it (it bounced far behind him), looks up at
 * the empty place, then along his world: an idea. Cut: the far side. A
 * run-up, a sprint and the sling at once: 5.9 + 13.5 = 19.4 m/s, more than
 * escape speed. The star leaves his world and goes back to its place. His
 * goggles went with it. A wink from the sky... and another star falls.
 */
export function* finaleAct(s: StarStage): ThreadGenerator {
  const fig = s.spark.body;
  const yStand = s.standY(STAND);
  const head = () => worldOf(s, fig.bones.head);
  yield* syncTo('stand4', 0);
  yield* all(fig.pose(STAND, 0.5, easeInOutSine), fig.y(yStand, 0.5, easeInOutSine));
  yield* eqBreakthrough(s);
  // ---- it bounced away behind him: jog back to it.
  yield* syncTo('jog1', 0);
  s.spawn(camTo(s, {cam: () => worldOf(s, fig.bones.chest).add(axes(s).fwd.scale(220)), zoom: () => 1.2}, 0.8));
  yield* fig.walkTo(SP.s4 * PX, {stride: 140, arriveAt: at('arrive4'), settle: false});
  yield* pickUp(s, 'pick4', restOf('orbit'));
  s.strapHand(() => s.starPos().add(axes(s).up.scale(-physics.slingL * PX)));
  holdCam(s);
  // ---- the empty place in the sky (behind him, upper right)...
  yield* syncTo('gazeSky', 0);
  s.spawn(camTo(s, {cam: () => surf(SP.s4 + 1.6, 1.3), zoom: () => 1.2}, 1.0));
  yield* fig.face(1, 0.15);
  yield* fig.pose({head: -42, torso: -6}, 0.5, easeInOutCubic);
  // ---- ...then the star in his hand, then the long way round: an idea.
  yield* syncTo('idea', 0);
  yield* fig.pose({head: 26, torso: 6}, 0.3, easeInOutSine);
  yield* waitFor(0.15);
  yield* fig.face(-1, 0.15);
  yield* fig.pose({head: -4, torso: 0}, 0.2, easeOutCubic);
  yield* syncTo('jog2', 0);
  holdCam(s);
  const jogTo = (SP.s4 - physics.jog * (at('cutWide') - at('jog2'))) * PX;
  s.spawn(camTo(s, {cam: () => worldOf(s, fig.bones.chest).add(axes(s).fwd.scale(240)), zoom: () => 1.1}, 0.6));
  yield* fig.walkTo(jogTo, {stride: 140, arriveAt: at('cutWide'), settle: false});

  // ===== CUT: the far side of his world; the last metres of the jog.
  yield* syncTo('cutWide', 0);
  holdCam(s);
  fig.x(SP.sCut * PX);
  fig.face(-1);
  s.roll(() => deg(s.phi()));
  s.cam(() => surf(fig.x() / PX + 1.0, 2.4));
  s.zoom(0.62);
  yield* fig.walkTo(SP.sGo * PX, {stride: 140, arriveAt: at('arriveStart'), settle: true});
  yield* syncTo('turnRun', 0);
  yield* fig.face(1, 0.15);
  // ---- set: the star hangs from the strap, knees bent, eyes on the sky.
  yield* syncTo('set', 0);
  const READY: Pose = slingPose(s, s.standY({...STAND, torso: 18, leftHip: -30, leftKnee: 40, rightHip: 10, rightKnee: 30}), {torso: 18, head: -14, leftHip: -30, leftKnee: 40, rightHip: 10, rightKnee: 30, leftShoulder: 30, leftElbow: -60});
  const yReady = s.standY(READY);
  const ang = slingAngle(at('spin3'), at('sling3'), 'forward');
  s.starPos(() => slingPos(s, ang(s.time())));
  s.starVel(new Vector2(0, -1));
  s.strap('held');
  s.strapHand(() => worldOf(s, fig.bones.rightFist));
  yield* all(fig.pose(READY, 0.5, easeInOutSine), fig.y(yReady, 0.5, easeInOutSine), camTo(s, {cam: () => worldOf(s, fig.bones.chest).add(axes(s).fwd.scale(260)).add(axes(s).up.scale(60)), zoom: () => 1.05}, 1.4));
  // ---- GO: the planned sprint; the sling spins up as he runs.
  yield* syncTo('go', 0);
  fig.setPose(STAND);
  fig.y(yStand);
  const freeze = gait(fig, 1.25 * PX, 16, -80);
  fig.x(() => runX(s.time()));
  const RUNARM = slingPose(s, yStand, {torso: 16});
  fig.joints.rightShoulder(RUNARM.rightShoulder!);
  fig.joints.rightElbow(RUNARM.rightElbow!);
  yield* syncTo('sling3', 0);
  const esc = flights['escape'];
  onFlight(s, esc);
  s.strap('free');
  fig.joints.rightShoulder(-120);
  fig.joints.rightElbow(-10);
  lookAt(s, () => s.starPos(), 0.6);
  // ---- pull out: the star climbs away from his world and doesn't come back.
  yield* syncTo('pullOut2', 0);
  holdCam(s);
  const rollFrom = s.roll();
  const rollEnd = -30;
  const k = createSignal(0);
  s.roll(() => rollFrom + (rollEnd - rollFrom) * easeInOutCubic(k()));
  s.spawn(k(1, 3.6, t => t));
  s.spawn(camTo(s, {cam: () => C.add(new Vector2(380, -1200).rotate(rollEnd)), zoom: () => 0.115}, 3.6, easeInOutCubic, () => s.local(0, 1)));
  yield* syncTo('lblRun', 0);
  const lr = label(s, () => worldOf(s, fig.bones.head), 'RUN + SLING', `${physics.vHand.toFixed(1)} + ${physics.vSling} = ${physics.vEscape.toFixed(1)} m/s`, [0, -150]);
  s.spawn(showLabel(lr, 2.0));
  yield* syncTo('stopRun', 0);
  freeze();
  fig.x(fig.x());
  yield* all(fig.pose({...STAND, torso: -6}, 0.3, easeOutCubic), fig.y(yStand, 0.3, easeOutCubic));
  freezeHead(s);
  yield* fig.pose({head: -40}, 0.4, easeInOutSine);
  yield* syncTo('lblEscape', 0);
  const le = label(s, () => s.starPos(), 'ESCAPE', `${physics.vEscape.toFixed(1)} m/s > √(2GM/r) = ${physics.vEsc.toFixed(1)} m/s`, [0, 110]);
  s.spawn(showLabel(le, 2.0));
  holdCam(s);
  s.roll(rollEnd);

  // ---- into the distance: the star shrinks back into its own place.
  yield* syncTo('recede', 0);
  const from = s.worldToScreen(s.starPos()).rotate(s.roll());
  const to = s.socket.position();
  const far = new Node2(from, s);
  s.starPos(new Vector2(0, -1e6));
  s.strap('none');
  const u = createSignal(0);
  far.dot.position(() => Vector2.lerp(from, to, easeInOutSine(u())));
  far.dot.scale(() => 1 - 0.55 * easeInOutSine(u()));
  yield* u(1, at('starHome') - at('recede'), t => t);
  // ---- home: the ring fills, a flash.
  yield* syncTo('starHome', 0);
  far.dot.remove();
  s.socketStar.size(40);
  s.spawn(all(s.socketEmpty(0, 0.3), s.socketStar.size(14, 0.6, easeOutCubic)));
  const ring = new Circle({position: to, size: 20, stroke: STAR_GOLD, lineWidth: 3});
  s.sky.add(ring);
  s.spawn(all(ring.size(220, 0.9, easeOutCubic), ring.opacity(0, 0.9)));
  // He throws his arms up.
  yield* fig.pose({...STAND, head: -40, torso: -8, leftShoulder: -160, rightShoulder: -160, leftElbow: -10, rightElbow: -10}, 0.25, easeOutBack);

  // ===== CUT, bookend: home again, sitting where he sat at the start, under his star.
  yield* syncTo('pushEnd', 0);
  holdCam(s);
  fig.x(0);
  fig.face(1);
  fig.rotation(0);
  fig.setPose({...SIT, head: -42, torso: -8, leftShoulder: 40, leftElbow: -20});
  fig.y(SIT_PELVIS);
  s.roll(() => deg(s.phi()));
  s.cam(surf(1.4, 1.3));
  s.zoom(1.45);
  s.strap('none');
  yield* syncTo('sitEnd', 0);
  yield* fig.pose({torso: -14, head: -46}, 0.8, easeInOutSine);
  // ---- no goggles: they went with it. A shrug.
  yield* syncTo('bareHead', 0);
  const TOP: Pose = reachAt(s, SIT_PELVIS, 'leftArm', head().add(axes(s).up.scale(26)), {...SIT, head: 10, torso: -4});
  yield* fig.pose(TOP, 0.35, easeOutCubic);
  yield* fig.pose({head: 4}, 0.2);
  yield* fig.pose({head: 14}, 0.2);
  yield* syncTo('shrug', 0);
  yield* fig.pose({...SIT, head: -16, torso: -4, leftShoulder: 40, leftElbow: -110, rightShoulder: 30, rightElbow: -110}, 0.25, easeOutCubic);
  yield* fig.pose({...SIT, head: -36, torso: -8}, 0.6, easeInOutSine);
  // ---- the star winks back.
  yield* syncTo('wink', 0);
  yield* s.socketStar.size(30, 0.15, easeOutCubic);
  yield* s.socketStar.size(14, 0.35, easeInOutSine);
  // ---- open loop: another star flares, and comes down, towards him.
  yield* syncTo('flare2', 0);
  const other = new Vector2(-380, -300);
  const o = new Circle({position: other, size: 10, fill: STAR_CORE, shadowColor: STAR_GOLD, shadowBlur: 20});
  s.sky.add(o);
  yield* o.size(26, 0.3, easeOutCubic);
  yield* syncTo('fall2', 0);
  const target = s.worldToScreen(head()).rotate(s.roll());
  const trail = new Line({points: [other, other], stroke: STAR_CORE, lineWidth: 3, lineCap: 'round', shadowColor: STAR_GOLD, shadowBlur: 14});
  s.sky.add(trail);
  const v = createSignal(0);
  o.position(() => Vector2.lerp(other, target, easeInCubic(v()) * 0.8));
  o.size(() => 26 + 40 * easeInCubic(v()));
  trail.points(() => [Vector2.lerp(other, target, Math.max(0, easeInCubic(v()) * 0.8 - 0.25)), o.position()]);
  s.spawn(v(1, at('end') - at('fall2') + 0.2, t => t));
  yield* syncTo('uhOh', 0);
  yield* fig.pose({...SIT, head: -30, torso: -16, leftShoulder: -90, leftElbow: -70, rightShoulder: -80, rightElbow: -80}, 0.12, easeOutCubic);
  yield* syncTo('end', 0);
  yield* s.blackout.opacity(1, 0.12, easeInCubic);
  void flightAt;
  void frameBoth;
  void easeInOutCubic;
}

/** The receding star, drawn in the sky layer (at infinity). */
class Node2 {
  public dot: Circle;
  public constructor(at: Vector2, s: StarStage) {
    this.dot = new Circle({position: at, size: 36, fill: STAR_CORE, shadowColor: STAR_GOLD, shadowBlur: 30});
    s.sky.add(this.dot);
  }
}
