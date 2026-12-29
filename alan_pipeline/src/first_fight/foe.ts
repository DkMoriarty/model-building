import {Circle, Line, Node} from '@motion-canvas/2d';
import {all, createSignal, easeInOutCubic, easeOutCubic, linear, SimpleSignal, ThreadGenerator, useTime, Vector2, Vector2Signal, waitFor} from '@motion-canvas/core';
import {INK} from '../components/maths';
import {gait, setBody, v2} from '../first_angle/parts';
import {FLOOR, STAND, TurnStage} from '../first_turn/world';
import {at, Cue, world as W} from './cues';

/**
 * One villain, every shape. The point is the character; the shape is what it is
 * wearing. Its body is a list of corners, so chopping one off really does give
 * it another side, and a polygon rolls by tumbling over its corners.
 */
export const LW = 15;
export const HR = 19;
const D = Math.PI / 180;
export type Pts = Vector2[];
export const pol = (a: number, r: number) => v2(Math.cos(a * D) * r, Math.sin(a * D) * r);
export const mean = (p: Pts) => p.reduce((a, b) => a.add(b), Vector2.zero).scale(1 / Math.max(1, p.length));
export const mix = (a: Pts, b: Pts, u: number) => a.map((p, i) => Vector2.lerp(p, b[i], u));

/** Run fn every frame until a cue, or for d seconds. */
export function* drive(to: Cue | number, fn: (u: number, t: number) => void): ThreadGenerator {
  const t0 = useTime();
  const t1 = typeof to === 'number' ? t0 + to : at(to);
  while (useTime() < t1 - 1e-4) {
    fn((useTime() - t0) / (t1 - t0), useTime() - t0);
    yield* waitFor(1 / 60);
  }
  fn(1, t1 - t0);
}
export const left = (c: Cue) => Math.max(1 / 60, at(c) - useTime());

/** Where a body thrown from a to b in T seconds is at time t, under real gravity. */
export const lob = (a: Vector2, b: Vector2, T: number, t: number) => v2(a.x + ((b.x - a.x) * t) / T, a.y + ((b.y - a.y - (W.g * T * T) / 2) / T) * t + (W.g * t * t) / 2);

// ------------------------------------------------------------------ polygons
/** Corners of a regular n-gon resting on a side (rot in degrees). */
export const reg = (n: number, r: number, c: Vector2, rot = 0): Pts => Array.from({length: n}, (_, k) => c.add(pol(90 + 180 / n + (360 * k) / n + rot, r)));
export const apo = (n: number, r: number) => r * Math.cos(Math.PI / n);
export const side = (n: number, r: number) => 2 * r * Math.sin(Math.PI / n);
/** Centre of an n-gon sitting on the floor at x. */
export const sit = (n: number, r: number, x: number) => v2(x, FLOOR - LW / 2 - apo(n, r));
/** An n-gon that started flat at x0 and has rolled by th degrees: it tumbles over each corner in turn. */
export function rolled(n: number, r: number, x0: number, th: number): {c: Vector2; pts: Pts} {
  const sg = th < 0 ? -1 : 1;
  const st = 360 / n;
  const k = Math.floor(Math.abs(th) / st + 1e-6);
  const f = (Math.abs(th) - k * st) * sg;
  const s = side(n, r);
  const c = v2(x0 + sg * (k * s + s / 2), FLOOR - LW / 2).add(v2((-sg * s) / 2, -apo(n, r)).rotate(f));
  return {c, pts: reg(n, r, c, th)};
}
/** The rolling angle that carries it dx along the floor. */
export const turnFor = (n: number, r: number, dx: number) => (dx / side(n, r)) * (360 / n);
/** Cut corner j off: one corner goes, two come. */
export function cut(p: Pts, j: number, f = 0.34): {body: Pts; tip: Pts} {
  const n = p.length;
  const a = Vector2.lerp(p[j], p[(j + n - 1) % n], f);
  const b = Vector2.lerp(p[j], p[(j + 1) % n], f);
  return {body: [...p.slice(0, j), a, b, ...p.slice(j + 1)], tip: [p[j], b, a]};
}
/** Reorder b's corners to start next to a's (same direction round), so a morph never crosses itself. */
export function match(a: Pts, b: Pts): Pts {
  let best = b;
  let bd = Infinity;
  for (let k = 0; k < b.length; k++) {
    const c = [...b.slice(k), ...b.slice(0, k)];
    const d = c.reduce((m, p, i) => m + p.sub(a[i % a.length]).squaredMagnitude, 0);
    if (d < bd) [bd, best] = [d, c];
  }
  return best;
}
export const nearest = (p: Pts, q: Vector2) => p.reduce((m, v, i) => (v.sub(q).magnitude < p[m].sub(q).magnitude ? i : m), 0);

export class Foe {
  public readonly node: Node;
  public readonly pts: SimpleSignal<Pts, void> = createSignal<Pts>([]);
  public readonly closed = createSignal(false);
  public readonly w = createSignal(LW);
  /** Where its face is, and which way up. */
  public readonly head: Vector2Signal<void> = Vector2.createSignal(Vector2.zero);
  public readonly tilt = createSignal(0);
  public readonly size = createSignal(1);
  public readonly sq = createSignal(0);
  public readonly look: Vector2Signal<void> = Vector2.createSignal(new Vector2(3, 0));
  public readonly mad = createSignal(0);
  public readonly mouth = createSignal(0);
  public readonly spoke = createSignal(0);
  public constructor(parent: Node) {
    const eye = (x: number) => new Circle({position: () => this.look().add(v2(x, -1)), width: 7.5, height: () => 9 - 2 * this.mad(), fill: '#000000'});
    const brow = (d: number) => new Line({points: () => [this.look().add(v2(d * 3.5, -7)), this.look().add(v2(d * 12.5, -12.5))], stroke: '#000000', lineWidth: 3, lineCap: 'round', opacity: () => this.mad()});
    this.node = new Node({
      children: [
        new Line({points: () => this.pts(), closed: () => this.closed(), stroke: INK, lineWidth: () => this.w(), lineCap: 'round', lineJoin: 'round', opacity: () => (this.pts().length > 1 ? 1 : 0)}),
        new Line({points: () => [this.head(), this.pts()[0] ?? this.head()], stroke: INK, lineWidth: 4, opacity: () => 0.45 * this.spoke()}),
        new Node({
          position: () => this.head(),
          rotation: () => this.tilt(),
          scale: () => v2(this.size() * (1 + this.sq()), this.size() * (1 - this.sq())),
          children: [
            new Circle({size: HR * 2, fill: INK, stroke: '#000000', lineWidth: 5}),
            eye(-6.5),
            eye(6.5),
            brow(-1),
            brow(1),
            new Circle({position: () => this.look().add(v2(0, 9)), width: 13, height: () => 10 * this.mouth(), fill: '#000000', opacity: () => (this.mouth() > 0.05 ? 1 : 0)}),
          ],
        }),
      ],
    });
    parent.add(this.node);
  }
  /** Freeze and wear these corners; the face goes to their middle. */
  public wear(p: Pts, head?: Vector2, tilt = 0): void {
    this.pts(p);
    this.head(head ?? mean(p));
    this.tilt(tilt);
  }
  public roll(n: number, r: number, x0: number, th: number): Vector2 {
    const q = rolled(n, r, x0, th);
    this.wear(q.pts, q.c, th);
    return q.c;
  }
  public *hop(b: Vector2, T: number): ThreadGenerator {
    const a = this.head();
    yield* drive(T, (_, t) => this.head(lob(a, b, T, t)));
    this.sq(0.3);
    yield* this.sq(0, 0.14, easeOutCubic);
  }
  public *giggle(d: number): ThreadGenerator {
    const h = this.head();
    yield* drive(d, (u, t) => {
      this.mouth(u < 1 ? 0.35 + 0.65 * Math.abs(Math.sin(t * 15)) : 0);
      this.sq(u < 1 ? 0.13 * Math.sin(t * 30) : 0);
    });
    void h;
  }
  /** Spring from the corners it has to new ones. */
  public *spring(to: Pts, d: number, head?: Vector2): ThreadGenerator {
    const a = this.pts();
    const m0 = match(a, to);
    const m1 = match(a, [...to].reverse());
    const far = (q: Pts) => q.reduce((t, p, i) => t + p.sub(a[i]).squaredMagnitude, 0);
    const b = far(m0) <= far(m1) ? m0 : m1;
    const h0 = this.head();
    const h1 = head ?? mean(to);
    const t0 = this.tilt();
    const t1 = Math.round(t0 / 360) * 360;
    yield* drive(d, u => {
      const e = 1 + Math.exp(-6 * u) * -Math.cos(u * 13) * (1 - u);
      this.pts(mix(a, b, e));
      this.head(Vector2.lerp(h0, h1, e));
      this.tilt(t0 + (t1 - t0) * e);
    });
  }
}

// ------------------------------------------------------------------ fight effects
/** A blade of motion: an arc that flashes and is gone. */
export function* slash(s: TurnStage, c: Vector2, r: number, a0: number, a1: number, color: string, w = 16): ThreadGenerator {
  const u = createSignal(0);
  const l = new Line({points: () => Array.from({length: 17}, (_, k) => c.add(pol(a0 + (a1 - a0) * (u() * 0.9 + (1 - u() * 0.9) * (k / 16)), r))), stroke: color, lineWidth: () => w * (1 - u()), lineCap: 'round', opacity: 0.9});
  s.fx.add(l);
  yield* u(1, 0.2, easeOutCubic);
  l.remove();
}
/** A hit: spikes burst out of the contact point. */
export function* burst(s: TurnStage, p: Vector2, r = 70, n = 9): ThreadGenerator {
  const u = createSignal(0);
  const ls = Array.from({length: n}, (_, k) => {
    const a = (360 * k) / n + 17;
    const q = r * (0.7 + 0.5 * ((k * 5) % 3) / 2);
    return new Line({points: () => [p.add(pol(a, q * (0.25 + 0.75 * u()))), p.add(pol(a, q * Math.min(1, 0.45 + 0.75 * u())))], stroke: INK, lineWidth: () => 7 * (1 - u()), lineCap: 'round'});
  });
  s.fx.add(ls);
  yield* u(1, 0.22, easeOutCubic);
  for (const l of ls) l.remove();
}
/** Little stars round a rung head. */
export function* stars(s: TurnStage, c: () => Vector2, d: number): ThreadGenerator {
  const t0 = useTime();
  const ds = [0, 1, 2].map(k => new Circle({size: 11, fill: INK, position: () => c().add(v2(58 * Math.cos((s.time() - t0) * 9 + (k * 2 * Math.PI) / 3), 15 * Math.sin((s.time() - t0) * 9 + (k * 2 * Math.PI) / 3)))}));
  s.fx.add(ds);
  yield* waitFor(d);
  for (const n of ds) n.remove();
}
/** A corner he cut off: it spins away and stays where it lands. */
export function tipNode(s: TurnStage, tip: Pts): Node {
  const c = mean(tip);
  const n = new Node({position: c, children: [new Line({points: tip.map(p => p.sub(c)), closed: true, fill: INK, stroke: INK, lineWidth: 7, lineJoin: 'round'})]});
  s.props.add(n);
  return n;
}
export function* fly(n: Node, b: Vector2, T: number, rot: number): ThreadGenerator {
  const a = n.position();
  const r0 = n.rotation();
  yield* drive(T, (u, t) => {
    n.position(lob(a, b, T, t));
    n.rotation(r0 + (rot - r0) * u);
  });
}

// ------------------------------------------------------------------ Spark at full speed
/** Sprint to x, arriving on a cue. */
export function* sprint(s: TurnStage, x: number, to: Cue | number, yS: number, step = 120, look = 0): ThreadGenerator {
  const fig = s.spark.body;
  const x0 = fig.x();
  const sg = x < x0 ? -1 : 1;
  fig.scale.x(sg * Math.abs(fig.scale.x()));
  yield* drive(to, u => runAt(s, x0 + (x - x0) * u, sg, yS, step, look));
}
export function runAt(s: TurnStage, x: number, sg: number, yS: number, step: number, look = 0): void {
  const g = gait(sg * x, step);
  const p = Math.sin((sg * x * Math.PI) / step);
  setBody(s, {x, y: yS + g.dy * 0.8 - 10 * Math.abs(p), base: {...g.pose, leftKnee: g.pose.leftKnee! * 1.7, rightKnee: g.pose.rightKnee! * 1.7, torso: 24, head: -10 + look, leftShoulder: 62 * p, rightShoulder: -62 * p, leftElbow: -86, rightElbow: -86}});
}
void [all, easeInOutCubic, linear, STAND];
