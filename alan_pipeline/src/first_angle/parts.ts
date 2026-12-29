import {Circle, Line, Node} from '@motion-canvas/2d';
import {all, createSignal, easeOutBack, easeOutCubic, linear, SimpleSignal, ThreadGenerator, useTime, Vector2, Vector2Signal, waitFor} from '@motion-canvas/core';
import {INK, squash} from '../components/maths';
import {Joint, Pose} from '../components/StickFigure';
import {CROUCH, FLOOR, STAND, TurnStage} from '../first_turn/world';
import {at, Cue, syncTo, world as W} from './cues';

/** The cast of SPARK vs GEOMETRY: the point, the angle, and shapes that are real linkages. */
export const ROD = 13;
export const JAW = 26;
export const S1 = W.U;
export const R = W.R;
export const XV = W.XV;
export const L = W.L;
export const BASE = FLOOR - ROD / 2;
const RAD = Math.PI / 180;
/** Unit vector at a maths angle (degrees, up is positive). */
export const dir = (a: number) => new Vector2(Math.cos(a * RAD), -Math.sin(a * RAD));
export const v2 = (x: number, y: number) => new Vector2(x, y);
export const camY = (z: number) => FLOOR - 324 / z;
export const deg = (n: number) => `${Math.round(n)}°`;

/** Run fn every frame until a cue (u goes 0 to 1). */
export function* drive(to: Cue | number, fn: (u: number, t: number) => void): ThreadGenerator {
  const t0 = useTime();
  const t1 = typeof to === 'number' ? t0 + to : at(to);
  while (useTime() < t1 - 1e-4) {
    fn((useTime() - t0) / (t1 - t0), useTime() - t0);
    yield* waitFor(1 / 60);
  }
  fn(1, t1 - t0);
}

// ------------------------------------------------------------------ the point
export class Dot {
  public readonly node: Node;
  public readonly look: Vector2Signal<void> = Vector2.createSignal(new Vector2(3, -2));
  public constructor(parent: Node) {
    const eye = (x: number) => new Circle({position: () => this.look().add(v2(x, 0)), size: 6, fill: '#000000'});
    this.node = new Node({opacity: 0, children: [new Circle({size: W.dot * 2, fill: INK}), eye(-5), eye(5)]});
    parent.add(this.node);
  }
  public get p(): Vector2 {
    return this.node.position();
  }
  public put(p: Vector2 | (() => Vector2)): void {
    this.node.position(p as Vector2);
  }
  /** One springy hop to a point; it lands squashed. */
  public *hop(to: Vector2, T: number, h = 60): ThreadGenerator {
    const a = this.p;
    this.put(a);
    this.node.scale(1);
    const u = createSignal(0);
    this.node.position(() => Vector2.lerp(a, to, u()).add(v2(0, -h * 4 * u() * (1 - u()))));
    yield* u(1, T, linear);
    this.put(to);
    yield* squash(this.node, 0.35, 0.18);
  }
  /** Little hops on the spot until a cue. */
  public *bounceUntil(to: Cue, h = 26, T = 0.34): ThreadGenerator {
    const p = this.p;
    while (useTime() + T + 0.2 < at(to)) yield* this.hop(p, T, h);
  }
}

/** The path of the moving point: a line from a to wherever the point is. */
export function trail(parent: Node, a: Vector2, tip: () => Vector2, w = ROD): Line {
  const l = new Line({points: () => [a, tip()], stroke: INK, lineWidth: w, lineCap: 'round'});
  parent.add(l);
  return l;
}

// ------------------------------------------------------------------ the angle
export class Angle {
  public readonly node: Node;
  public readonly V: Vector2Signal<void>;
  /** Direction of the lower arm, and the opening; m = -1 when the mouth faces left. */
  public readonly lo: SimpleSignal<number, void>;
  public readonly th: SimpleSignal<number, void>;
  public m = -1;
  public readonly lid = createSignal(0);
  public readonly arc = createSignal(0);
  public readonly gaze: Vector2Signal<void> = Vector2.createSignal(new Vector2(-6, 0));
  public constructor(parent: Node, public len: number, w: number, eye: number, V: Vector2, lo: number, th: number) {
    this.V = Vector2.createSignal(V);
    this.lo = createSignal(lo);
    this.th = createSignal(th);
    const up = () => this.lo() + this.m * this.th();
    const arm = (a: () => number) => new Line({points: () => [this.V(), this.V().add(dir(a()).scale(this.len))], stroke: INK, lineWidth: w, lineCap: 'round'});
    const ar = len * 0.28;
    this.node = new Node({
      children: [
        new Line({
          points: () => Array.from({length: 25}, (_, k) => this.V().add(dir(this.lo() + (this.m * this.th() * k) / 24).scale(ar))),
          stroke: INK,
          lineWidth: Math.max(3, w * 0.22),
          opacity: () => this.arc(),
        }),
        arm(() => this.lo()),
        arm(up),
        new Node({
          position: () => this.V().add(v2(eye * 0.16, -eye * 0.3)),
          opacity: () => (this.lid() > 0.02 ? 1 : 0),
          scale: () => v2(1, Math.max(0.05, this.lid())),
          children: [
            new Circle({size: eye, fill: INK, stroke: '#000000', lineWidth: eye * 0.14}),
            new Circle({size: eye * 0.36, fill: '#000000', position: () => this.gaze()}),
          ],
        }),
      ],
    });
    parent.add(this.node);
  }
  public tipLo(): Vector2 {
    return this.V().add(dir(this.lo()).scale(this.len));
  }
  public tipUp(): Vector2 {
    return this.V().add(dir(this.lo() + this.m * this.th()).scale(this.len));
  }
}
export const monster = (s: TurnStage, x = XV) => new Angle(s.props, L, JAW, 60, v2(x, FLOOR - JAW / 2), 180, 75);

// ------------------------------------------------------------------ the square: four rods and four pins
export class Square {
  public readonly node: Node;
  public readonly bl: Vector2Signal<void>;
  public readonly phi = createSignal(90);
  public constructor(parent: Node, x: number) {
    this.bl = Vector2.createSignal(v2(x, BASE));
    const pts = () => [this.bl(), this.tl(), this.tl().add(v2(S1, 0)), this.bl().add(v2(S1, 0))];
    this.node = new Node({
      opacity: 0,
      children: [
        new Line({points: pts, closed: true, stroke: INK, lineWidth: ROD, lineJoin: 'round'}),
        ...[0, 1, 2, 3].map(k => new Circle({size: ROD * 1.7, fill: INK, stroke: '#000000', lineWidth: 3, position: () => pts()[k]})),
      ],
    });
    parent.add(this.node);
  }
  public tl(): Vector2 {
    return this.bl().add(dir(this.phi()).scale(S1));
  }
}

export const TH = (S1 * Math.sqrt(3)) / 2;
/** The triangle: same rods, same pins, nothing to drive but its place. Node origin = middle of the base. */
export function triangle(parent: Node, left: number): {node: Node; sides: Line[]} {
  const c = [v2(-S1 / 2, 0), v2(0, -TH), v2(S1 / 2, 0)];
  const sides = [0, 1, 2].map(k => new Line({points: [c[k], c[(k + 1) % 3]], stroke: INK, lineWidth: ROD, lineCap: 'round'}));
  const node = new Node({opacity: 0, position: v2(left + S1 / 2, BASE), children: [...sides, ...c.map(p => new Circle({size: ROD * 1.7, fill: INK, stroke: '#000000', lineWidth: 3, position: p}))]});
  parent.add(node);
  return {node, sides};
}

export function ring(parent: Node): Node {
  const n = new Node({opacity: 0, children: [new Circle({size: 2 * R, stroke: INK, lineWidth: ROD}), new Circle({size: 10, fill: INK}), new Line({points: [[0, 0], [0, R]], stroke: INK, lineWidth: 3, opacity: 0.5})]});
  parent.add(n);
  return n;
}

// ------------------------------------------------------------------ Spark's body, solved from where his hands and feet are
export const SOLE = FLOOR - 5.5;
export interface Body {
  x: number;
  y: number;
  base?: Pose;
  rh?: Vector2;
  lh?: Vector2;
  rf?: Vector2;
  lf?: Vector2;
}
export function solve(s: TurnStage, b: Body): Pose {
  const fig = s.spark.body;
  const x0 = fig.position();
  fig.position(v2(b.x, b.y));
  let p: Pose = {...STAND, ...b.base};
  if (b.rf) p = s.reachAt(b.y, 'rightLeg', b.rf, p);
  if (b.lf) p = s.reachAt(b.y, 'leftLeg', b.lf, p);
  if (b.rh) p = s.reachAt(b.y, 'rightArm', b.rh, p);
  if (b.lh) p = s.reachAt(b.y, 'leftArm', b.lh, p);
  fig.position(x0);
  return p;
}
export function setBody(s: TurnStage, b: Body): void {
  const p = solve(s, b);
  s.spark.body.position(v2(b.x, b.y));
  for (const k of Object.keys(p) as Joint[]) s.spark.body.joints[k](p[k]!);
}
export function* toBody(s: TurnStage, b: Body, d: number, ease = easeOutCubic): ThreadGenerator {
  const p = solve(s, b);
  yield* all(s.spark.body.pose(p, d, ease), s.spark.body.x(b.x, d, ease), s.spark.body.y(b.y, d, ease));
}
/** Legs of a walk as a function of where the pelvis is (same gait as walkTo). */
export function gait(x: number, step = 46): {pose: Pose; dy: number} {
  const LEG = 100.8;
  const leg = (q: number) => {
    const t = q - Math.floor(q);
    const f = t < 0.5 ? step / 2 - step * 2 * t : -step / 2 + step * (0.5 - 0.5 * Math.cos(Math.PI * (2 * t - 1)));
    return {h: Math.asin(-f / LEG) / RAD, k: t < 0.5 ? 0 : 48 * Math.sin(Math.PI * (2 * t - 1)), st: t < 0.5};
  };
  const l = leg(x / step / 2);
  const r = leg(x / step / 2 + 0.5);
  return {pose: {leftHip: l.h, leftKnee: l.k, rightHip: r.h, rightKnee: r.k}, dy: LEG * (1 - Math.cos((l.st ? l.h : r.h) * RAD))};
}

export function moves(s: TurnStage) {
  const fig = s.spark.body;
  const yS = s.standY(STAND);
  const yC = s.standY(CROUCH);
  const walk = function* (x: number, to: Cue | number, steps?: number): ThreadGenerator {
    fig.y(yS);
    yield* fig.walkTo(x, {steps, arriveAt: typeof to === 'number' ? to : at(to), settle: false});
    s.spawn(fig.y(yS, 0.12, easeOutCubic));
  };
  const stand = (pose: Pose = {}, d = 0.3) => all(fig.pose({...STAND, ...pose}, d, easeOutCubic), fig.y(yS, d, easeOutCubic));
  const crouch = (p: Vector2, d: number, both = false) => all(fig.pose(solve(s, {x: fig.x(), y: yC, base: CROUCH, rh: p, lh: both ? p : undefined}), d), fig.y(yC, d));
  const laugh = function* (d: number, base: Pose): ThreadGenerator {
    yield* fig.pose(base, 0.15, easeOutCubic);
    for (let i = 0; i < Math.round(d / 0.24); i++) {
      yield* fig.pose({torso: (base.torso ?? 0) - 8, head: (base.head ?? 0) - 6}, 0.12);
      yield* fig.pose({torso: base.torso ?? 0, head: base.head ?? 0}, 0.12);
    }
  };
  /** Hop on one foot, holding the other. */
  const sore = function* (cues: Cue[], away: number, lean = 22): ThreadGenerator {
    const P: Pose = {...STAND, torso: lean, head: 14, rightHip: -88, rightKnee: 112, rightShoulder: -52, rightElbow: -34, leftShoulder: -44, leftElbow: -40};
    yield* fig.pose(P, 0.1, easeOutCubic);
    for (const c of cues) {
      const x0 = fig.x();
      const d = at(c) - useTime();
      yield* drive(c, u => {
        fig.y(yS - 42 * 4 * u * (1 - u));
        fig.x(x0 + away * u);
      });
      void d;
    }
  };
  return {fig, yS, yC, walk, stand, crouch, laugh, sore};
}

// ------------------------------------------------------------------ holding the jaw up
/** The jaw's opening when its underside rests on hands hh above the floor, d from the hinge. */
export function jawOn(d: number, hh: number): number {
  let lo = 1;
  let hi = 85;
  for (let i = 0; i < 40; i++) {
    const m = (lo + hi) / 2;
    if (JAW / 2 + d * Math.tan(m * RAD) - JAW / 2 / Math.cos(m * RAD) > hh) hi = m;
    else lo = m;
  }
  return lo;
}
export const HOLD0 = {d: 400, hh: 258};
export const HOLD1 = {d: 400, hh: 226};
export const HOLD2 = {d: (252 - JAW / 2 + JAW) / Math.tan(60 * RAD), hh: 252};
/** Feet for a body at x. */
export const stance = (x: number) => ({rf: v2(x + 30, SOLE), lf: v2(x - 34, SOLE)});
export function holdBody(d: number, hh: number, feet?: {rf: Vector2; lf: Vector2}, shake = 0): Body {
  const x = XV - d - 8;
  const th = jawOn(d, hh);
  const hand = (dx: number) => v2(XV - d + dx, FLOOR - hh + dx * Math.tan(th * RAD) + 5);
  return {x: x + shake, y: Math.min(FLOOR - 40, FLOOR - hh + 156), base: {torso: 8, head: -14 + shake}, rh: hand(15), lh: hand(-17), ...(feet ?? stance(x))};
}
/** Press down on him from HOLD0 to HOLD1 until a cue, trembling. */
export function* press(s: TurnStage, m: Angle, to: Cue, from = HOLD0, goal = HOLD1): ThreadGenerator {
  yield* drive(to, (u, t) => {
    const e = u * u * (3 - 2 * u);
    const hh = from.hh + (goal.hh - from.hh) * e + 2 * Math.sin(t * 47) * (1 - 0.5 * u);
    m.th(jawOn(from.d, hh));
    setBody(s, holdBody(from.d, hh, undefined, 1.5 * Math.sin(t * 61)));
  });
}
void easeOutBack;
void syncTo;
