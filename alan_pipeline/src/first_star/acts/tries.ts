import {Circle, Line} from '@motion-canvas/2d';
import {all, easeInCubic, easeInOutCubic, easeInOutSine, easeOutBack, easeOutCubic, ThreadGenerator, Vector2, waitFor} from '@motion-canvas/core';
import {Pose} from '../../components/StickFigure';
import {smoke} from '../../first_light/components/Fx';
import {at, equation, flights, physics, syncTo} from '../cues';
import {axes, checkHand, CROUCH, holdStar, reachAt, SIT, slingAngle, slingPos, slingPose, STAND} from '../kit';
import {eqDial, eqDrop, eqFight, eqImaginary, eqNo, eqSeries, eqSet, quadPanel} from './equation';
import {camTo, flightAt, followRoll, frameBoth, holdCam, label, onFlight, PX, showLabel, StarStage, STAR_GOLD, surf, worldOf} from '../world';

const SP = physics.spots;
export const HOLD_STAR: Pose = {...STAND, head: 14, rightShoulder: -62, rightElbow: -64, leftShoulder: 10};

/** Spark's head turns to follow a world point (elevation only). */
export function lookAt(s: StarStage, target: () => Vector2, gain = 0.75, lo = -62, hi = 34): void {
  const fig = s.spark.body;
  fig.joints.head(() => {
    const {fwd, up} = axes(s);
    const d = target().sub(worldOf(s, fig.bones.chest));
    const elev = (Math.atan2(d.dot(up), Math.abs(d.dot(fwd)) + 1) * 180) / Math.PI;
    return Math.max(lo, Math.min(hi, -elev * gain - fig.joints.torso()));
  });
}
export function freezeHead(s: StarStage): void {
  const h = s.spark.body.joints.head;
  h(h());
}

/** Crouch, take the star off the ground, stand up holding it. */
export function* pickUp(s: StarStage, cue: 'pick1' | 'pick2' | 'pick3' | 'pick4', star: Vector2): ThreadGenerator {
  const fig = s.spark.body;
  const yC = s.standY(CROUCH);
  const grab = reachAt(s, yC, 'rightArm', star, CROUCH);
  yield* syncTo(cue, 0.35);
  yield* all(fig.pose(grab, 0.35, easeInOutSine), fig.y(yC, 0.35, easeInOutSine));
  checkHand(s, cue, 'rightFist', star, 8);
  holdStar(s);
  const yS = s.standY(HOLD_STAR);
  yield* all(fig.pose(HOLD_STAR, 0.35, easeInOutSine), fig.y(yS, 0.35, easeInOutSine));
}

/** The star rests where a flight ended. */
export function restOf(name: string): Vector2 {
  const r = flights[name].rest!;
  return new Vector2(r[0], r[1]);
}

/**
 * 15 - 48 s. Three tries upwards. A lob falls back on his head (GRAVITY).
 * A harder throw goes four times higher and comes back into his hands. The
 * goggles become a sling: twenty metres up, and it comes down a step in
 * front of him, hard enough to knock him over. He sits there and sighs.
 */
export function* triesAct(s: StarStage): ThreadGenerator {
  const fig = s.spark.body;
  const yStand = s.standY(STAND);
  const head = () => worldOf(s, fig.bones.head);

  // ---------------------------------------------------- try 1: a lob
  const t1 = flights['throw1'];
  const rel1 = surf(SP.s1, physics.overhead[1], physics.overhead[0]);
  const WIND: Pose = {...STAND, torso: 10, head: -20, leftHip: -14, leftKnee: 26, rightHip: -2, rightKnee: 22, rightShoulder: 24, rightElbow: -96, leftShoulder: -20, leftElbow: -30};
  const yWind = s.standY(WIND);
  const UP: Pose = reachAt(s, yStand, 'rightArm', rel1, {...STAND, torso: -6, head: -30, leftShoulder: 24, leftElbow: -20});
  yield* syncTo('wind1', 0);
  const throwCam = frameBoth(s, head, () => s.starPos(), {pad: 300, maxZoom: 1.25});
  s.spawn(camTo(s, throwCam, 0.6));
  yield* all(fig.pose(WIND, 0.25, easeOutCubic), fig.y(yWind, 0.25, easeOutCubic));
  yield* syncTo('throw1', 0.15);
  yield* all(fig.pose(UP, 0.15, easeInCubic), fig.y(yStand, 0.15, easeInCubic));
  checkHand(s, 'throw1 release', 'rightFist', rel1);
  onFlight(s, t1);
  lookAt(s, () => s.starPos());
  s.spawn(fig.pose({rightShoulder: -150, rightElbow: -20}, 0.4, easeOutCubic));
  // ---- bonk: it lands on his head.
  yield* syncTo('bonk1', 0);
  freezeHead(s);
  const OUCH: Pose = {...STAND, torso: 18, head: 30, leftHip: -16, leftKnee: 30, rightHip: -4, rightKnee: 26, leftShoulder: -30, leftElbow: -70, rightShoulder: -40, rightElbow: -80};
  s.spawn(shake(s, 9, 5));
  yield* all(fig.pose(OUCH, 0.06, easeOutCubic), fig.y(s.standY(OUCH), 0.06, easeOutCubic));
  yield* waitFor(0.15);
  // ---- he rubs his head.
  yield* syncTo('rub1', 0);
  const top = () => head().add(axes(s).up.scale(26)).add(axes(s).fwd.scale(-4));
  const RUB: Pose = reachAt(s, yStand, 'leftArm', top(), {...STAND, torso: 6, head: 16, rightShoulder: 10});
  yield* all(fig.pose(RUB, 0.3, easeOutCubic), fig.y(yStand, 0.3, easeOutCubic));
  for (let i = 0; i < 2; i++) {
    yield* fig.pose({head: 8, leftElbow: RUB.leftElbow! - 14}, 0.1, easeInOutSine);
    yield* fig.pose({head: 18, leftElbow: RUB.leftElbow!}, 0.1, easeInOutSine);
  }
  // ---- GRAVITY, named once it has been felt.
  yield* syncTo('lblGravity', 0);
  const g = label(s, () => restOf('throw1'), 'GRAVITY', `g = ${physics.g} m/s²   ·   5 m/s → up ${physics.rise1.toFixed(1)} m`, [0, -170]);
  s.spawn(showLabel(g, 2.4));
  yield* fig.pose({...STAND, head: 24}, 0.4, easeInOutSine);
  holdCam(s);
  // ---- the equation falls out of the empty place: v < √(2GM/r).
  yield* eqDrop(s);

  // ---------------------------------------------- try 2: harder
  yield* syncTo('walk2', 0);
  s.spawn(camTo(s, {cam: () => surf(SP.s2 + 1.6, 1.3), zoom: () => 1.2}, 1.6));
  yield* fig.walkTo(SP.s2 * PX, {steps: 4, arriveAt: at('arrive2'), settle: false});
  yield* pickUp(s, 'pick2', restOf('throw1'));
  yield* eqDial(s);
  s.spawn(quadPanel(s));
  yield* syncTo('lookUp2', 0);
  yield* fig.pose({head: -34, torso: -4}, 0.4, easeInOutCubic);
  yield* waitFor(0.25);
  yield* fig.pose({head: -14}, 0.12, easeOutCubic);
  yield* fig.pose({head: -30}, 0.12, easeOutCubic);
  const t2 = flights['throw2'];
  const rel2 = surf(SP.s2, physics.overhead[1], physics.overhead[0]);
  const WIND2: Pose = {...WIND, torso: 22, leftKnee: 50, rightKnee: 44, leftHip: -26, rightHip: -10, rightShoulder: 60, rightElbow: -110};
  const UP2: Pose = reachAt(s, yStand, 'rightArm', rel2, {...STAND, torso: -8, head: -34, leftShoulder: 30, leftElbow: -20});
  yield* syncTo('wind2', 0);
  s.spawn(camTo(s, frameBoth(s, head, () => s.starPos(), {pad: 300, maxZoom: 1.2}), 1.2));
  yield* all(fig.pose(WIND2, 0.4, easeOutCubic), fig.y(s.standY(WIND2), 0.4, easeOutCubic));
  yield* syncTo('throw2', 0.13);
  yield* all(fig.pose(UP2, 0.13, easeInCubic), fig.y(yStand, 0.13, easeInCubic));
  checkHand(s, 'throw2 release', 'rightFist', rel2);
  onFlight(s, t2);
  lookAt(s, () => s.starPos(), 0.6);
  yield* fig.pose({rightShoulder: -170, rightElbow: -10, leftShoulder: 20}, 0.3, easeOutCubic);
  yield* syncTo('lblRise2', 0);
  const apex2 = t2.events.find(e => e.kind === 'apex')!;
  const r2 = label(s, () => new Vector2(apex2.at[0], apex2.at[1]), '', `9 m/s → up ${physics.rise2.toFixed(1)} m, not ${(equation.quadApex - physics.overhead[1]).toFixed(1)}!  g up there: ${equation.gTop.toFixed(1)}`, [300, 0]);
  s.spawn(showLabel(r2, 2.2));
  s.spawn(apexMark(s, new Vector2(apex2.at[0], apex2.at[1]), rel2));
  // ---- hands up for the catch: both hands meet it where it left.
  const CATCH: Pose = (() => {
    const right = reachAt(s, yStand, 'rightArm', rel2, {...STAND, torso: -6, head: -36});
    return reachAt(s, yStand, 'leftArm', rel2.add(axes(s).fwd.scale(-14)), right);
  })();
  yield* syncTo('catch2', 0.6);
  yield* fig.pose(CATCH, 0.45, easeInOutCubic);
  yield* syncTo('catch2', 0);
  freezeHead(s);
  holdStar(s);
  yield* all(fig.y(yStand + 8, 0.08, easeOutCubic), fig.pose({leftKnee: 14, rightKnee: 14}, 0.08));
  yield* all(fig.y(yStand, 0.2, easeInOutSine), fig.pose({leftKnee: 4, rightKnee: 4}, 0.2));
  // ---- proud: arms up, a laugh.
  yield* syncTo('proud2', 0);
  s.spawn(camTo(s, {cam: () => surf(SP.s2 + 1.4, 1.2), zoom: () => 1.25}, 1.2));
  const PROUD: Pose = {...STAND, torso: -8, head: -10, rightShoulder: -150, rightElbow: -20, leftShoulder: -150, leftElbow: -10};
  yield* fig.pose(PROUD, 0.25, easeOutBack);
  yield* waitFor(0.6);
  yield* fig.pose(HOLD_STAR, 0.4, easeInOutSine);
  yield* eqImaginary(s);
  yield* eqFight(s);

  // ---------------------------------------- try 3: the goggles sling
  yield* syncTo('think', 0);
  yield* fig.pose({head: -36, torso: -4}, 0.5, easeInOutCubic);
  yield* waitFor(0.45);
  yield* fig.pose({head: 10, torso: 6}, 0.35, easeInOutSine);
  // The left hand finds the goggles on his head.
  yield* syncTo('goggles', 0);
  const gog = fig.bones.head.children().slice(-3);
  const brow = () => head().add(axes(s).up.scale(8)).add(axes(s).fwd.scale(14));
  const TOUCH: Pose = reachAt(s, yStand, 'leftArm', brow(), {...HOLD_STAR, head: 4});
  yield* fig.pose(TOUCH, 0.35, easeOutCubic);
  yield* syncTo('strapOff', 0);
  for (const n of gog) n.opacity(0);
  s.strap('held');
  s.strapHand(() => worldOf(s, fig.bones.leftFist));
  const OFF: Pose = {...HOLD_STAR, head: 10, leftShoulder: -40, leftElbow: -60};
  yield* fig.pose(OFF, 0.35, easeOutCubic);
  // Tie the strap round the star; the right hand takes the strap's end.
  yield* syncTo('tie', 0.35);
  const mid = worldOf(s, fig.bones.chest).add(axes(s).fwd.scale(50)).add(axes(s).up.scale(-10));
  const TIE: Pose = reachAt(s, yStand, 'leftArm', mid.add(axes(s).fwd.scale(-8)), reachAt(s, yStand, 'rightArm', mid, {...STAND, head: 20, torso: 8}));
  yield* fig.pose(TIE, 0.35, easeInOutSine);
  yield* fig.pose({rightElbow: TIE.rightElbow! - 10, leftElbow: TIE.leftElbow! - 10}, 0.1);
  yield* fig.pose({rightElbow: TIE.rightElbow!, leftElbow: TIE.leftElbow!}, 0.1);
  const SLING = slingPose(s, yStand);
  const hang = slingAngle(at('spin1'), at('sling1'), 'up');
  s.starPos(() => slingPos(s, hang(s.time())));
  s.strapHand(() => worldOf(s, fig.bones.rightFist));
  yield* all(fig.pose(SLING, 0.4, easeInOutSine), fig.y(yStand, 0.4, easeInOutSine));
  // ---- spin: omega grows to 27 rad/s; release on the up-swing.
  yield* syncTo('spin1', 0);
  lookAt(s, () => s.starPos(), 0.3);
  yield* syncTo('sling1', 0);
  checkHand(s, 'sling hand', 'rightFist', s.local(physics.slingC[0], physics.slingC[1]), 10);
  const sl1 = flights['sling1'];
  onFlight(s, sl1);
  s.spawn(eqSet(s, 'eqV3', physics.vSling, equation.vEscSlingUp));
  s.strap('free');
  lookAt(s, () => s.starPos(), 0.7);
  s.spawn(fig.pose({...STAND, torso: -6, rightShoulder: -160, rightElbow: -10}, 0.3, easeOutCubic));
  s.spawn(camTo(s, frameBoth(s, head, () => s.starPos(), {pad: 260, maxZoom: 1.2, minZoom: 0.26}), 0.8));
  yield* syncTo('lblSling', 0);
  const sl = label(s, () => surf(SP.s2, 1.1, -1.2), 'SLING', `v = ω·r = ${physics.omega} rad/s × ${physics.slingL} m = ${physics.vSling} m/s`, [0, -260]);
  s.spawn(showLabel(sl, 2.4));
  yield* syncTo('lblApex3', 0);
  const apex3 = sl1.events.find(e => e.kind === 'apex')!;
  const a3 = label(s, () => new Vector2(apex3.at[0], apex3.at[1]), '', `up ${physics.rise3.toFixed(1)} m`, [220, 0]);
  s.spawn(showLabel(a3, 1.8));
  s.spawn(apexMark(s, new Vector2(apex3.at[0], apex3.at[1]), surf(SP.s2, physics.slingC[1], physics.slingC[0] + physics.slingL)));
  // ---- it is coming back down, right at him.
  yield* syncTo('flinch', 0);
  freezeHead(s);
  const FLINCH: Pose = {...STAND, torso: -20, head: -20, leftHip: 10, leftKnee: 20, rightHip: 18, rightKnee: 26, leftShoulder: -120, leftElbow: -90, rightShoulder: -110, rightElbow: -100};
  yield* fig.pose(FLINCH, 0.12, easeOutCubic);
  yield* syncTo('crater', 0);
  const hit = new Vector2(...(sl1.rest as [number, number]));
  crater(s, hit);
  s.spawn(shake(s, 15, 8));
  s.spawn(smoke(s.fx, hit.add(axes(s).up.scale(-6)), 6));
  yield* all(fig.pose(SIT, 0.18, easeInCubic), fig.y(SIT_PELVIS, 0.18, easeInCubic), fig.x(fig.x() - 0.25 * PX, 0.18, easeOutCubic));
  // ---- the low point: he sits there, and sighs.
  yield* eqNo(s, 'eqNo3');
  yield* syncTo('sigh1', 0);
  s.spawn(camTo(s, {cam: () => surf(SP.s2 + 0.6, 1.0), zoom: () => 1.45}, 1.4));
  yield* fig.pose({torso: 26, head: 34, leftShoulder: 30, rightShoulder: 20, leftElbow: -20, rightElbow: -20}, 1.0, easeInOutSine);
  yield* waitFor(0.6);
  holdCam(s);
  yield* syncTo('stand3', 0);
  yield* all(fig.pose(STAND, 0.5, easeInOutSine), fig.y(yStand, 0.5, easeInOutSine));
  yield* eqSeries(s);
  yield* syncTo('walk3', 0);
  yield* fig.walkTo(SP.s3 * PX, {steps: 2, arriveAt: at('arrive3'), settle: false});
  yield* pickUp(s, 'pick3', hit);
  s.strap('held');
  s.strapHand(() => s.starPos().add(axes(s).up.scale(-physics.slingL * PX)));
  // ---- a stamp of the foot.
  yield* syncTo('huff', 0.12);
  yield* fig.pose({leftHip: -30, leftKnee: 40, torso: 10, head: 20}, 0.12, easeOutCubic);
  yield* fig.pose({leftHip: 6, leftKnee: 4}, 0.08, easeInCubic);
  s.spawn(shake(s, 4, 3));
  yield* fig.pose({head: -10, torso: 0}, 0.3, easeInOutSine);
}

export const SIT_PELVIS = physics.floor - 7;

/** A dented patch of ground where the star came down. */
export function crater(s: StarStage, p: Vector2): void {
  const up = p.sub(new Vector2(0, physics.floor + physics.R * PX)).normalized;
  const ground = p.sub(up.scale(physics.starR * PX));
  const rot = (Math.atan2(up.y, up.x) * 180) / Math.PI + 90;
  const dent = new Circle({position: ground.add(up.scale(2)), width: 0, height: 22, rotation: rot, fill: '#12141b', stroke: '#8a93a8', lineWidth: 2, startAngle: 0, endAngle: 180});
  s.back.add(dent);
  s.spawn(dent.width(78, 0.2, easeOutCubic));
}

/** A short single-frame camera jolt (style bible: minor / medium shake tiers). */
export function* shake(s: StarStage, amp: number, frames: number): ThreadGenerator {
  for (let i = 0; i < frames; i++) {
    const a = (i * 2.399) % (Math.PI * 2);
    const k = amp * (1 - i / frames);
    s.shake(new Vector2(Math.cos(a) * k, Math.sin(a) * k));
    yield;
  }
  s.shake(Vector2.zero);
}

/** A dashed rise marker from the release point up to the apex, drawn on, then faded. */
export function* apexMark(s: StarStage, apex: Vector2, from: Vector2): ThreadGenerator {
  const w = () => Math.max(2, 1.6 / s.zoom());
  const rise = new Line({points: [from, apex], stroke: STAR_GOLD, lineWidth: w, lineDash: [10, 10], end: 0, opacity: 0.7});
  const tickDir = apex.sub(from).normalized.perpendicular;
  const tick = new Line({points: [apex.add(tickDir.scale(-40)), apex.add(tickDir.scale(40))], stroke: STAR_GOLD, lineWidth: w, opacity: 0});
  s.fx.add([rise, tick]);
  yield* all(rise.end(1, 0.4, easeOutCubic), tick.opacity(0.9, 0.3));
  yield* waitFor(1.6);
  yield* all(rise.opacity(0, 0.4), tick.opacity(0, 0.4));
  rise.remove();
  tick.remove();
}

export {flightAt, followRoll, easeInOutCubic};
