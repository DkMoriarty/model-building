import {Circle, Line, Node} from '@motion-canvas/2d';
import {all, createSignal, easeInOutCubic, easeOutCubic, linear, SimpleSignal, ThreadGenerator, useTime, Vector2, Vector2Signal, waitFor} from '@motion-canvas/core';
import {clock, DARK, digit, eye} from './live';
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

/** Hotter with every side. */
export const HEAT: Record<string, string> = {'': '#ffd166', '1': '#ffd23f', '2': '#ffb62e', '3': '#ff9a2e', '4': '#ff7a2c', '5': '#ff5a30', '6': '#ff3f3a', '7': '#ff2b52', 'π': '#a974ff', '3D': '#ff3d8b'};
const RAINBOW = ['#ff3b3b', '#ff8f2b', '#ffd23f', '#4fe07a', '#2fd3ff', '#4d8dff', '#a974ff', '#ff5fc4', '#ffffff'];
/** How big the digit is for the shape it lives in. */
const FIT: Record<string, number> = {'3': 0.98, '4': 1.5, '5': 1.35, '6': 1.5, '7': 1.5, 'π': 1.3};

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
  /** The number it is, its colour, its eyelids, its teeth. */
  public readonly glyph = createSignal('');
  public readonly col = createSignal(HEAT['']);
  public readonly lid = createSignal(0);
  public readonly teeth = createSignal(0);
  public readonly fit = createSignal(1);
  /** 1 = the digit stands on top of its face point instead of around it. */
  public readonly lift = createSignal(0);
  public constructor(parent: Node) {
    const blink = () => (clock.now() % 2.9 > 2.82 ? 1 : this.lid());
    const face = {look: () => this.look().scale(1 / 6), lid: blink, mad: () => this.mad(), mouth: () => this.mouth()};
    const ball = () => this.glyph() === '';
    const many = () => this.pts().length > 1;
    const ring = () => this.pts().length > 40;
    const R = () => (ring() ? this.pts()[0].sub(this.pts()[48] ?? this.pts()[0]).magnitude / 2 : 0);
    const mid = () => mean(this.pts());
    const NT = 22;
    this.node = new Node({
      children: [
        new Line({points: () => this.pts(), closed: () => this.closed(), stroke: DARK, lineWidth: () => this.w() + 11, lineCap: 'round', lineJoin: 'round', opacity: () => (many() ? 1 : 0)}),
        new Line({points: () => this.pts(), closed: true, fill: () => this.col(), opacity: () => (many() && this.closed() ? 0.2 : 0)}),
        ...Array.from({length: NT}, (_, i) => new Line({
          closed: true,
          fill: '#ffffff',
          stroke: DARK,
          lineWidth: 3,
          opacity: () => (this.teeth() > 0.02 && ring() ? 1 : 0),
          points: () => {
            if (this.teeth() <= 0.02 || !ring()) return [v2(0, 0), v2(1, 0), v2(0, 1)];
            const r = R() - this.w() * 0.35;
            const a = (360 * i) / NT;
            const c = mid();
            return [c.add(pol(a - 6.6, r)), c.add(pol(a + 6.6, r)), c.add(pol(a, r * (1 - 0.17 * this.teeth())))];
          },
        })),
        new Line({points: () => this.pts(), closed: () => this.closed(), stroke: () => this.col(), lineWidth: () => this.w(), lineCap: 'round', lineJoin: 'round', opacity: () => (many() ? 1 : 0)}),
        new Node({
          position: () => this.head(),
          rotation: () => this.tilt(),
          scale: () => v2(this.size() * (1 + this.sq()), this.size() * (1 - this.sq())),
          children: [
            new Node({
              opacity: () => (ball() ? 1 : 0),
              children: [
                // Little feet when it stands on its own.
                ...[-1, 1].map(d => new Line({points: [[d * 7, HR - 3], [d * 8, HR + 1], [d * 14, HR + 1]], stroke: () => this.col(), lineWidth: 5, lineCap: 'round', opacity: () => (many() ? 0 : 1)})),
                new Circle({size: HR * 2 + 7, fill: DARK}),
                new Circle({size: HR * 2, fill: () => this.col()}),
                new Node({y: () => -4 * this.mouth(), children: [eye(12.5, () => this.col(), face.look, face.lid, face.mad, 1)]}),
                new Circle({y: 13, width: 13, height: () => 10 * this.mouth(), fill: '#3a0716', opacity: () => (this.mouth() > 0.06 ? 1 : 0)}),
              ],
            }),
            new Node({scale: () => 0.58 * this.fit(), y: () => 6 * this.fit() * (1 - this.lift()) - 34 * this.fit() * this.lift(), opacity: () => (ball() ? 0 : 1), children: [digit(() => this.glyph(), () => this.col(), face)]}),
          ],
        }),
      ],
    });
    parent.add(this.node);
  }
  /** Become a number: its shape, its colour, and a bounce. */
  public be(g: string, i = -1): void {
    this.glyph(g);
    this.col(i >= 0 ? RAINBOW[i % RAINBOW.length] : HEAT[g] ?? this.col());
    this.fit(FIT[g] ?? (g.length > 1 ? 1.2 : 1.5));
  }
  public *pop(): ThreadGenerator {
    yield* drive(0.36, u => this.sq(-0.34 * Math.exp(-5 * u) * Math.cos(u * 15) * (1 - u)));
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
/** A corner he cut off: it has an eye of its own. */
export interface Pip {
  node: Node;
  look: Vector2Signal<void>;
  lid: SimpleSignal<number, void>;
  mad: SimpleSignal<number, void>;
}
export function pip(parent: Node, pts: Pts, at: Vector2, col: string): Pip {
  const look = Vector2.createSignal(new Vector2(0, 0));
  const lid = createSignal(0);
  const mad = createSignal(0);
  const node = new Node({
    position: at,
    children: [
      new Line({points: pts, closed: true, stroke: DARK, lineWidth: 17, lineJoin: 'round'}),
      new Line({points: pts, closed: true, fill: col, stroke: col, lineWidth: 7, lineJoin: 'round'}),
      eye(13, () => col, () => look(), () => (clock.now() % 2.3 > 2.22 ? 1 : lid()), () => mad(), 1),
    ],
  });
  parent.add(node);
  return {node, look, lid, mad};
}
export function tipNode(s: TurnStage, tip: Pts, col: string): Node {
  const c = mean(tip);
  return pip(s.props, tip.map(p => p.sub(c)), c, col).node;
}
export function* hopTo(n: Node, x: number, T: number, h = 70): ThreadGenerator {
  const a = n.position();
  yield* drive(T, u => {
    n.position(v2(a.x + (x - a.x) * u, a.y - h * 4 * u * (1 - u)));
    n.scale(v2(1 - 0.12 * Math.sin(Math.PI * u), 1 + 0.16 * Math.sin(Math.PI * u)));
  });
  yield* drive(0.12, u => n.scale(v2(1 + 0.22 * (1 - u), 1 - 0.22 * (1 - u))));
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

/** The digits of pi, pouring off the wheel and hopping after him. */
const PI = '3.14159265358979323846';
export function* pour(s: TurnStage, foe: Foe, until: Cue, R: number): ThreadGenerator {
  const live: {n: Node; x0: number; t0: number; v: number; T: number; gap: number}[] = [];
  const heels = () => Math.min(s.spark.body.x(), at(until) - useTime() < 0.75 ? s.spark.body.x() - 170 : 1e9);
  let i = 0;
  let next = useTime() + 0.05;
  let px = foe.head().x;
  let v = 0;
  while (useTime() < at(until) - 1e-4) {
    const t = useTime();
    const x = foe.head().x;
    v = v * 0.8 + (x - px) * 60 * 0.2;
    px = x;
    if (t >= next) {
      next = t + 0.17;
      const ch = PI[i % PI.length];
      if (ch !== '.') {
        const c = ['#ffd23f', '#ff8f2b', '#ff4f5e', '#4fe07a', '#2fd3ff', '#ff5fc4'][i % 6];
        const n = new Node({children: [digit(() => ch, () => c, {look: () => v2(0.9, 0.1), lid: () => 0, mad: () => 1, mouth: () => 0.7})]});
        s.props.add(n);
        live.push({n, x0: x + R * 0.55, t0: t, v: v * 1.16 + 190 + (i % 3) * 70, T: 0.3 + 0.05 * (i % 3), gap: 105 + ((i * 5) % 7) * 62});
      }
      i++;
    }
    for (const d of live) {
      const a = t - d.t0;
      const u = (a / d.T) % 1;
      const k = Math.min(1, a * 6) * 0.86;
      const land = u < 0.14 ? 0.26 * (1 - u / 0.14) : 0;
      const first = Math.max(0, 1 - a / 0.25);
      d.n.scale(v2(k * (1 + land), k * (1 - land)));
      // At his heels, never past them.
      d.n.position(v2(Math.min(d.x0 + d.v * a, heels() - d.gap), FLOOR - 50 * k * (1 - land) - 88 * 4 * u * (1 - u) - 160 * first));
      d.n.rotation(14 * Math.sin(a * 13));
      // The wheel catches the slow ones.
      d.n.opacity(d.n.position().x < x + R * 0.2 ? 0 : 1);
    }
    yield* waitFor(1 / 60);
  }
  // The wheel stops; they don't.
  const g = live.filter(d => d.n.opacity() > 0).map(d => ({n: d.n, a: d.n.position()}));
  yield* drive(1.1, (u, t) => g.forEach((d, j) => {
    d.n.position(lob(d.a, v2(d.a.x + 900 + j * 160, FLOOR + 700), 1.1, t).add(v2(0, -500 * u * (1 - u))));
    d.n.rotation(t * (400 + j * 90));
  }));
  for (const d of live) d.n.remove();
}
