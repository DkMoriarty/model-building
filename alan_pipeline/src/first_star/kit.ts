import {easeInOutSine, ThreadGenerator, useLogger, Vector2} from '@motion-canvas/core';
import {JOINTS, Pose, StickFigure} from '../components/StickFigure';
import {Limb, reach} from '../first_light/stage';
import {physics} from './cues';
import {PX, StarStage, surf, worldOf} from './world';

export const STAND: Pose = {torso: 0, head: 0, leftHip: 6, leftKnee: 4, rightHip: -6, rightKnee: 4, leftShoulder: 12, leftElbow: -12, rightShoulder: -12, rightElbow: -14};
export const SIT: Pose = {torso: 4, head: 0, leftHip: -84, leftKnee: 8, rightHip: -112, rightKnee: 96, leftShoulder: 20, leftElbow: -40, rightShoulder: -30, rightElbow: -70};
export const CROUCH: Pose = {torso: 48, head: 6, leftHip: -96, leftKnee: 118, rightHip: -62, rightKnee: 96, leftShoulder: 24, leftElbow: -30, rightShoulder: -40, rightElbow: -20};
export const FLAT: Pose = {torso: 0, head: 0, leftHip: 0, leftKnee: 0, rightHip: 0, rightKnee: 0, leftShoulder: 10, leftElbow: -10, rightShoulder: -10, rightElbow: -10};

/** IK for a limb with the pelvis at height y (the pose is solved where the body will be). */
export function reachAt(s: StarStage, y: number, limb: Limb, target: Vector2, base: Pose): Pose {
  const fig = s.spark.body;
  const saved = fig.y();
  fig.y(y);
  const pose = reach(s, fig, limb, target, base);
  fig.y(saved);
  return pose;
}

/** Warn when a hand misses its target by more than `tol` px. */
export function checkHand(s: StarStage, what: string, limb: 'rightFist' | 'leftFist', target: Vector2, tol = 6): void {
  const miss = worldOf(s, s.spark.body.bones[limb]).sub(target).magnitude;
  if (miss > tol) useLogger().warn(`reach: ${what} misses by ${miss.toFixed(0)} px`);
}

/** The world axes of Spark's frame at arc s (forward for the way he faces, and up). */
export function axes(s: StarStage): {fwd: Vector2; up: Vector2} {
  const a = s.spark.body.x() / PX;
  const f = s.spark.body.scale.x() < 0 ? -1 : 1;
  const o = surf(a);
  return {fwd: surf(a, 0, f).sub(o).normalized, up: surf(a, 1).sub(o).normalized};
}

/** The star in Spark's right hand. */
export function holdStar(s: StarStage): void {
  s.starPos(() => worldOf(s, s.spark.body.bones.rightFist).add(axes(s).up.scale(-2)));
  s.starVel(new Vector2(0, -1));
}

/**
 * Bind the legs and arms to the distance travelled along the surface (as
 * walkTo does), so a run whose position comes from a physics plan never
 * slips its feet. Returns a function that freezes the current pose.
 */
export function gait(fig: StickFigure, step: number, lean: number, armBend = -14): () => void {
  const startX = fig.x();
  const leg = fig.legLength;
  const baseY = fig.y();
  const deg = (r: number) => (r * 180) / Math.PI;
  const frac = (v: number) => v - Math.floor(v);
  const progress = () => Math.abs(fig.x() - startX) / step;
  const hipFor = (footX: number) => deg(Math.asin(Math.max(-1, Math.min(1, -footX / leg))));
  const legAt = (t: number) => {
    if (t < 0.5) {
      const u = t / 0.5;
      return {hip: hipFor(step / 2 - step * u), knee: 0, stance: true};
    }
    const u = (t - 0.5) / 0.5;
    return {hip: hipFor(-step / 2 + step * easeInOutSine(u)), knee: 62 * Math.sin(Math.PI * u), stance: false};
  };
  const left = () => legAt(frac(progress() / 2));
  const right = () => legAt(frac(progress() / 2 + 0.5));
  fig.joints.leftHip(() => left().hip);
  fig.joints.leftKnee(() => left().knee);
  fig.joints.rightHip(() => right().hip);
  fig.joints.rightKnee(() => right().knee);
  fig.joints.leftShoulder(() => -1.1 * left().hip);
  fig.joints.rightShoulder(() => -1.1 * right().hip);
  fig.joints.leftElbow(armBend);
  fig.joints.rightElbow(armBend);
  fig.joints.torso(lean);
  fig.y(() => {
    const planted = left().stance ? left() : right();
    return baseY + leg * (1 - Math.cos((planted.hip * Math.PI) / 180));
  });
  return () => {
    for (const j of JOINTS) fig.joints[j](fig.joints[j]());
    fig.y(fig.y());
  };
}

/** Arc position (px) of the planned sprint at time t. */
export function runX(t: number): number {
  const ph = physics.run.phases;
  let p = ph[0];
  for (const q of ph) if (t >= q.t) p = q;
  const dt = Math.max(0, Math.min(t, p.until) - p.t);
  return (p.s0 + p.v0 * dt + 0.5 * p.a * dt * dt) * PX;
}

/**
 * The sling's angle (radians, counter-clockwise from Spark's forward, y up)
 * at time t: spin-up from hanging straight down at `t0` to full speed
 * (omega = v / r) at the release `t1`, arriving exactly at the release angle.
 * The angular speed grows as ((t - t0) / T)^p; p is chosen so the total
 * turn lands on the release angle.
 */
export function slingAngle(t0: number, t1: number, release: 'up' | 'forward'): (t: number) => number {
  const w = physics.omega;
  const T = t1 - t0;
  const hang = -Math.PI / 2;
  const dir = release === 'up' ? 1 : -1;
  const aRel = release === 'up' ? 0 : Math.PI / 2;
  // total turn X with dir * X = aRel - hang (mod 2 pi), X <= w T / 2 (p >= 1).
  const base = (((dir * (aRel - hang)) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  let X = base;
  while (X + 2 * Math.PI <= (w * T) / 2) X += 2 * Math.PI;
  const p = (w * T) / X - 1;
  return t => {
    if (t <= t0) return hang;
    const u = Math.min(1, (t - t0) / T);
    return hang + dir * X * Math.pow(u, p + 1);
  };
}

/** The star on the sling: centre = the spinning hand's planned point. */
export function slingPos(s: StarStage, angle: number): Vector2 {
  const {fwd, up} = axes(s);
  const hand = s.local(physics.slingC[0], physics.slingC[1]);
  const L = physics.slingL * PX;
  return hand.add(fwd.scale(Math.cos(angle) * L)).add(up.scale(Math.sin(angle) * L));
}

/** The pose that holds the sling hand on its planned point, the other arm out for balance. */
export function slingPose(s: StarStage, y: number, extra: Pose = {}): Pose {
  const base: Pose = {...STAND, torso: 6, head: -6, leftShoulder: 40, leftElbow: -50, ...extra};
  return reachAt(s, y, 'rightArm', s.local(physics.slingC[0], physics.slingC[1]), base);
}
