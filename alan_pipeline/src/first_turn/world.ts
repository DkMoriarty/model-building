import {Circle, Gradient, Line, Node, Rect, Txt, View2D} from '@motion-canvas/2d';
import {createSignal, easeInOutCubic, easeInOutSine, SimpleSignal, ThreadGenerator, useLogger, Vector2} from '@motion-canvas/core';
import {JOINTS, Pose} from '../components/StickFigure';
import {EqRow, NumberLine, numberLine, RED} from '../components/maths';
import {CHUNKY, strokeOf} from '../figureSpec';
import {buildStage, FLOOR, Limb, reach, Stage} from '../first_light/stage';
import {world as W} from './cues';

/**
 * FIRST TURN's world: a dark flat floor with a lit ground band (the number
 * line lies on it, integer n at x = n * U), an equation strip at the top of
 * the screen, and the cold open's own layer above everything.
 */

export const U = W.U;
export {FLOOR};

export const STAND: Pose = {torso: 0, head: 0, leftHip: 6, leftKnee: 4, rightHip: -6, rightKnee: 4, leftShoulder: 12, leftElbow: -12, rightShoulder: -12, rightElbow: -14};
export const SIT: Pose = {torso: 4, head: 0, leftHip: -84, leftKnee: 8, rightHip: -112, rightKnee: 96, leftShoulder: 20, leftElbow: -40, rightShoulder: -30, rightElbow: -70};
export const CROUCH: Pose = {torso: 48, head: 6, leftHip: -96, leftKnee: 118, rightHip: -62, rightKnee: 96, leftShoulder: 24, leftElbow: -30, rightShoulder: -40, rightElbow: -20};
export const SLUMP: Pose = {torso: 28, head: 26, leftHip: -84, leftKnee: 8, rightHip: -100, rightKnee: 60, leftShoulder: 10, leftElbow: -20, rightShoulder: 6, rightElbow: -20};
export const LAUGH: Pose = {torso: -12, head: -22, leftHip: 8, leftKnee: 6, rightHip: -8, rightKnee: 6, leftShoulder: 30, leftElbow: -110, rightShoulder: 20, rightElbow: -120};
export const THINK: Pose = {torso: 4, head: 12, rightShoulder: -40, rightElbow: -140, leftShoulder: 20, leftElbow: -100};
export const CHEER: Pose = {torso: -6, head: -18, leftShoulder: -170, leftElbow: -10, rightShoulder: -165, rightElbow: -12};
export const RECOIL: Pose = {torso: -16, head: -8, leftHip: 14, leftKnee: 10, rightHip: -20, rightKnee: 14, leftShoulder: -70, leftElbow: -60, rightShoulder: -80, rightElbow: -50};

export interface TurnStage extends Stage {
  /** The cold open's layer (above the blackout). */
  cold: Node;
  /** The equation of the moment: a row of living glyphs standing in the world. */
  eq: EqRow;
  /** Where the equation row stands (a world point); defaults to just above Spark's head. */
  eqAt(p: () => Vector2): void;
  /** Where the equation row lives (eqAt's target): a hand-drawn line is flicked there. */
  eqHome: () => Vector2;
  line: NumberLine;
  /** The hole the 0 opens, and the ground that hides what falls into it. */
  hole: Circle;
  cover: Rect;
  /** Spark's pelvis height for a pose with his lower foot on the floor. */
  standY(pose: Pose): number;
  /** IK for a limb with the pelvis at height y. */
  reachAt(y: number, limb: Limb, target: Vector2, base: Pose): Pose;
  /** A node's position in world space (not through the camera). */
  at(n: Node): Vector2;
  /** Warn when a node misses a world point by more than tol px. */
  check(what: string, n: Node, p: Vector2, tol?: number): void;
  /** Pens: where written maths comes from (acts add 'i' and 'inf' once those exist). */
  pens: Record<string, () => Vector2>;
  /**
   * Who writes what s.eq shows next (sticky): 'hand' = Spark writes it, his
   * arm moving; 'pen' = from his hand while his arm is busy (walking,
   * throwing); 'i' / 'inf' = that character makes it.
   */
  by(who: Writer): void;
  /** Make any row written by a writer. */
  writer(row: EqRow, who: Writer): void;
}
export type Writer = 'hand' | 'pen' | 'i' | 'inf';

/** Spark's writing hand: the right arm raised forward, a quick zig-zag for d seconds, then back. */
export function* scribble(s: Stage, d: number): ThreadGenerator {
  const fig = s.spark.body;
  const sh0 = fig.joints.rightShoulder();
  const el0 = fig.joints.rightElbow();
  yield* fig.pose({rightShoulder: -118, rightElbow: -34}, 0.12, easeInOutCubic);
  const n = Math.max(1, Math.round((d - 0.12) / 0.11));
  for (let k = 0; k < n; k++) yield* fig.pose({rightShoulder: -118 + (k % 2 ? 9 : -7), rightElbow: k % 2 ? -22 : -46}, 0.11, easeInOutSine);
  yield* fig.pose({rightShoulder: sh0, rightElbow: el0}, 0.15, easeInOutCubic);
}

export function buildTurn(view: View2D): TurnStage {
  const s = buildStage(view, 'SPARK vs MATH', CHUNKY) as TurnStage;
  view.fill('#000000');
  (s.title.children()[1] as Line).stroke('#ffffff');
  for (const c of [...s.back.children()]) c.remove();

  // ---- the ground: a lit band under the floor line, fading down.
  s.back.add(
    new Rect({
      x: 0,
      y: FLOOR + 1500,
      width: 60000,
      height: 3000,
      fill: new Gradient({
        from: [0, -1500],
        to: [0, -1380],
        stops: [
          {offset: 0, color: '#2e2e2e'},
          {offset: 1, color: '#000000'},
        ],
      }),
    }),
  );
  // A faint haze over the horizon.
  s.back.add(
    new Rect({
      x: 0,
      y: FLOOR - 200,
      width: 60000,
      height: 400,
      fill: new Gradient({
        from: [0, 200],
        to: [0, -200],
        stops: [
          {offset: 0, color: 'rgba(255,255,255,0.05)'},
          {offset: 1, color: 'rgba(255,255,255,0)'},
        ],
      }),
    }),
  );
  const hole = new Circle({x: 0, y: FLOOR, width: 190, height: 46, fill: '#000000', stroke: '#d0d0d0', lineWidth: 5, opacity: 0});
  s.back.add(hole);
  s.hole = hole;
  const line = numberLine(-6, 40, U, FLOOR);
  s.props.add(line.node);
  s.line = line;
  // Matches the ground's top 160 px, so a body sunk in the hole is hidden by "ground".
  const cover = new Rect({
    x: 0,
    y: FLOOR + 6 + 80,
    width: 160,
    height: 160,
    // Same fade as the ground (#2e2e2e at the floor to black 120 px down).
    fill: new Gradient({
      from: [0, -86],
      to: [0, 34],
      stops: [
        {offset: 0, color: '#2e2e2e'},
        {offset: 1, color: '#000000'},
      ],
    }),
    opacity: 0,
  });
  s.fx.add(cover);
  s.cover = cover;

  const eq = new EqRow(s.fx, () => s.time(), t => s.spawn(t), 64);
  s.eq = eq;
  s.eqAt = p => {
    s.eqHome = p;
    eq.node.position(p);
  };
  s.eqAt(() => new Vector2(s.spark.body.x(), FLOOR - 330));
  const cold = new Node({});
  s.hud.add(cold);
  s.cold = cold;

  const fig = s.spark.body;
  s.standY = (pose: Pose) => {
    const saved = fig.y();
    const savedPose = Object.fromEntries(JOINTS.map(k => [k, fig.joints[k]()])) as Pose;
    fig.setPose(pose);
    fig.y(0);
    const sole = strokeOf(CHUNKY) * 0.5 * Math.abs(fig.scale.y());
    const lowest = Math.max(s.at(fig.bones.leftFoot).y, s.at(fig.bones.rightFoot).y);
    const y = FLOOR - sole - lowest;
    fig.setPose(savedPose);
    fig.y(saved);
    return y;
  };
  s.reachAt = (y, limb, target, base) => {
    const saved = fig.y();
    fig.y(y);
    const pose = reach(s, fig, limb, target, base);
    fig.y(saved);
    return pose;
  };
  s.at = (n: Node) => {
    let m = new DOMMatrix();
    for (let c: Node | null = n; c && c !== s.world; c = c.parent()) m = c.localToParent().multiply(m);
    return Vector2.zero.transformAsPoint(m);
  };
  s.check = (what, n, p, tol = 8) => {
    const miss = s.at(n).sub(p).magnitude;
    if (miss > tol) useLogger().warn(`contact: ${what} misses by ${miss.toFixed(0)} px (at ${s.at(n).x.toFixed(1)}, ${s.at(n).y.toFixed(1)})`);
  };
  const fingertip = () => s.at(fig.bones.rightFist);
  s.pens = {hand: fingertip, pen: fingertip};
  s.writer = (row, who) => {
    row.pen = () => (s.pens[who] ?? fingertip)();
    row.onWrite = who === 'hand' ? d => s.spawn(scribble(s, d)) : null;
  };
  s.by = who => s.writer(eq, who);
  s.by('hand');
  void RED;
  return s;
}

/** Blend the camera to a (possibly moving) target over d seconds, then follow it. */
export function* camGo(s: Stage, cam: () => Vector2, zoom: number | (() => number), d: number, ease = easeInOutCubic): ThreadGenerator {
  const c0 = s.cam();
  const z0 = s.zoom();
  const zt = typeof zoom === 'number' ? () => zoom : zoom;
  const k = createSignal(0);
  // Zoom changes geometrically, so a big pull-out feels even.
  s.cam(() => Vector2.lerp(c0, cam(), ease(k())));
  s.zoom(() => z0 * Math.pow(zt() / z0, ease(k())));
  yield* k(1, d, t => t);
  s.cam(cam);
  s.zoom(zt);
}
export function holdCam(s: Stage): void {
  s.cam(s.cam());
  s.zoom(s.zoom());
}

/** A frame that holds two world points, for a wide shot. */
export function both(a: () => Vector2, b: () => Vector2, pad = 260, lift = 0): {cam: () => Vector2; zoom: () => number} {
  const zoom = () => {
    const d = b().sub(a());
    return Math.min(1.3, Math.min(1920 / (Math.abs(d.x) + pad * 2), 1080 / (Math.abs(d.y) + pad * 2)) * 0.85);
  };
  return {cam: () => a().add(b()).scale(0.5).add(new Vector2(0, -lift)), zoom};
}

export type Sig = SimpleSignal<number, void>;
