import {Circle, Gradient, Line, Node, Rect, Txt} from '@motion-canvas/2d';
import {createSignal, easeInCubic, easeOutBack, easeOutCubic, SimpleSignal, ThreadGenerator, useTime, Vector2, Vector2Signal, waitFor} from '@motion-canvas/core';
import {strokeOf, CHUNKY} from '../figureSpec';
import {FLOOR, TurnStage} from '../first_turn/world';
import antonUrl from './font/anton.woff2?url';

/**
 * What makes this episode alive: a deep blue world, a Spark drawn as soft
 * curves that lag, stretch and squash over the same skeleton, goggles that
 * show what he feels, and digits with eyes.
 */
const v2 = (x: number, y: number) => new Vector2(x, y);
export const DARK = '#070b1e';
export const TEAL = '#2ec4b6';
export const MINT = '#9ff0e6';
export const YELLOW = '#ffd23f';
export const NUM = 'AntonLive';
export function* loadNumbers(): ThreadGenerator {
  const f = new FontFace(NUM, `url(${antonUrl})`);
  yield f.load().then(() => (document.fonts as unknown as {add(f: FontFace): void}).add(f)) as never;
}
/** Scene time, readable while drawing. */
export const clock: {now: () => number} = {now: () => 0};
const clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v));
const cap = (v: Vector2, m: number) => (v.magnitude > m ? v.scale(m / v.magnitude) : v);

// ------------------------------------------------------------------ the world
export function backdrop(s: TurnStage, tintAt: () => Vector2, tint: () => string): void {
  for (const c of [...s.back.children()]) c.remove();
  s.view.fill('#0a1029');
  const sky = new Rect({width: 1920, height: 1080, fill: new Gradient({type: 'radial', from: [0, 60], to: [0, 60], fromRadius: 0, toRadius: 1050, stops: [{offset: 0, color: '#213a86'}, {offset: 0.55, color: '#132152'}, {offset: 1, color: '#070b1e'}]})});
  s.view.insert(sky, 0);
  // Instruments and shapes, far behind, hardly there.
  const far = new Node({position: () => v2(s.cam().x * 0.72, 0)});
  const st = {stroke: '#2a3b7c', lineWidth: 7, lineJoin: 'round' as const, lineCap: 'round' as const};
  const icon = (k: number): Node[] => {
    switch (k % 6) {
      case 0: return [new Line({...st, closed: true, points: [[-34, 30], [34, 30], [-34, -34]]})];
      case 1: return [new Circle({...st, size: 74, startAngle: 180, endAngle: 360, closed: true})];
      case 2: return [new Line({...st, points: [[-26, 34], [0, -34], [26, 34]]}), new Line({...st, points: [[-14, 8], [14, 8]]})];
      case 3: return [new Rect({...st, width: 84, height: 28, rotation: -28})];
      case 4: return [new Node({scale: 0.7, children: piLines(() => st.stroke, 0)})];
      default: return [new Circle({...st, size: 62})];
    }
  };
  for (let i = 0; i < 22; i++) for (let j = 0; j < 3; j++) far.add(new Node({position: [-1700 + i * 270 + (j % 2) * 135, 120 - j * 215], opacity: 0.34, rotation: ((i * 37 + j * 53) % 40) - 20, children: icon(i * 5 + j * 2)}));
  s.back.add(far);
  // The villain lights the room in its own colour.
  s.back.add(new Circle({position: tintAt, size: 1700, opacity: 0.15, fill: () => new Gradient({type: 'radial', fromRadius: 0, toRadius: 850, stops: [{offset: 0, color: tint()}, {offset: 1, color: 'rgba(7,11,30,0)'}]})}));
  s.back.add(new Rect({y: FLOOR + 1500, width: 60000, height: 3000, fill: new Gradient({from: [0, -1500], to: [0, -1100], stops: [{offset: 0, color: '#19224f'}, {offset: 1, color: '#0b1130'}]})}));
  s.back.add(new Line({points: [[-30000, FLOOR], [30000, FLOOR]], stroke: '#2b3a78', lineWidth: 3}));
}

// ------------------------------------------------------------------ Spark's skin
export type Mood = 'dot' | 'happy' | 'shut' | 'wide' | 'x' | 'mad' | 'dizzy' | 'cute';
export class Skin {
  public readonly mood = createSignal<Mood>('dot');
  public readonly gaze: Vector2Signal<void> = Vector2.createSignal(Vector2.zero);
  private readonly blink = createSignal(0);
  private readonly lag: Record<string, SimpleSignal<Vector2, void>> = {};
  private readonly headLag = createSignal(Vector2.zero);
  private readonly q = createSignal(0);
  private readonly nodes: Record<string, Node>;
  private readonly t = createSignal(0);
  public constructor(private readonly s: TurnStage) {
    const fig = s.spark.body;
    fig.color('rgba(0,0,0,0)');
    fig.bones.head.removeChildren();
    const mid = (end: Node) => end.parent() as Node;
    this.nodes = {hip: fig, chest: fig.bones.chest, head: fig.bones.head, lh: fig.bones.leftFist, rh: fig.bones.rightFist, lf: fig.bones.leftFoot, rf: fig.bones.rightFoot, le: mid(fig.bones.leftFist), re: mid(fig.bones.rightFist), lk: mid(fig.bones.leftFoot), rk: mid(fig.bones.rightFoot)};
    for (const k of ['le', 're', 'lk', 'rk', 'spine']) this.lag[k] = createSignal(Vector2.zero);
    const p = (k: string) => s.at(this.nodes[k]);
    const full = Math.abs(fig.scale.x());
    const sc = () => Math.min(1, Math.abs(fig.scale.y()) / full);
    const W = strokeOf(CHUNKY) * Math.abs(fig.scale.x()) * 0.96;
    const w = () => W * Math.max(0.35, sc());
    // Every limb is one soft curve through its joint.
    const curve = (a: Vector2, b: Vector2, c: Vector2): Vector2[] => {
      const n = 14;
      const h = b.scale(1.62).sub(a.add(c).scale(0.31));
      return Array.from({length: n + 1}, (_, i) => {
        const u = i / n;
        return a.scale((1 - u) ** 2).add(h.scale(2 * u * (1 - u))).add(c.scale(u * u));
      });
    };
    const neck = () => {
      const m = this.m(this.nodes.head);
      const R = fig.proportions.headRadius - 2;
      return v2(m.c * R + m.e, m.d * R + m.f).add(this.headLag());
    };
    const limbs: [() => Vector2[]][] = [
      [() => curve(p('hip'), p('lk').add(this.lag.lk()), p('lf'))],
      [() => curve(p('hip'), p('rk').add(this.lag.rk()), p('rf'))],
      [() => {
        const a = p('hip');
        const c = p('chest');
        const e = neck();
        const lean = fig.joints.torso() * Math.sign(fig.scale.x());
        const d = c.sub(a);
        const b = a.add(c).scale(0.5).add(v2(-d.y, d.x).scale(-0.0024 * clamp(lean, 60))).add(this.lag.spine());
        return [...curve(a, b, c), e];
      }],
      [() => curve(p('chest'), p('le').add(this.lag.le()), p('lh'))],
      [() => curve(p('chest'), p('re').add(this.lag.re()), p('rh'))],
    ];
    const line = (pts: () => Vector2[], color: string, extra: number) => new Line({points: pts, stroke: color, lineWidth: () => w() + extra * Math.max(0.45, sc()), lineCap: 'round', lineJoin: 'round'});
    const legsBack = new Node({children: [...limbs.slice(0, 3).map(([f]) => line(f, DARK, 7)), ...limbs.slice(0, 3).map(([f]) => line(f, TEAL, 0))]});
    const arms = new Node({children: [...limbs.slice(3).flatMap(([f]) => [line(f, DARK, 7), line(f, TEAL, 0)])]});
    const H = CHUNKY.H;
    const eyes = this.eyes(H);
    const head = new Node({
      position: () => {
        const m = this.m(this.nodes.head);
        return v2(m.e, m.f).add(this.headLag());
      },
      rotation: () => {
        const m = this.m(this.nodes.head);
        return (Math.atan2(-m.c, m.d) * 180) / Math.PI + clamp(this.headLag().x * 0.7, 14);
      },
      scale: () => {
        const m = this.m(this.nodes.head);
        return v2(Math.sign(m.a * m.d - m.b * m.c || 1) * Math.hypot(m.a, m.b), Math.hypot(m.c, m.d));
      },
      children: [
        new Circle({size: H - 10, fill: '#090e24', stroke: DARK, lineWidth: 23}),
        new Circle({size: H - 13, stroke: TEAL, lineWidth: 14}),
        new Line({points: [[H * 0.16, H * 0.14], [H * 0.06, H * 0.24], [H * 0.17, H * 0.25], [H * 0.08, H * 0.38]].map(([x, y]) => [x - H * 0.24, y - 2] as [number, number]), stroke: YELLOW, lineWidth: 5, lineJoin: 'round', lineCap: 'round'}),
        new Line({points: [[-H * 0.5, -H * 0.02], [H * 0.08, -H * 0.1]], stroke: '#1d5a50', lineWidth: 7, lineCap: 'round'}),
        ...eyes,
      ],
    });
    // A soft teal light around him.
    const glow = new Circle({position: () => p('chest').add(v2(0, 20)), size: 620, fill: new Gradient({type: 'radial', fromRadius: 0, toRadius: 310, stops: [{offset: 0, color: 'rgba(46,196,182,0.30)'}, {offset: 0.45, color: 'rgba(46,196,182,0.10)'}, {offset: 1, color: 'rgba(46,196,182,0)'}]})});
    const aura = new Node({opacity: 0.16, cache: true, children: limbs.map(([f]) => line(f, TEAL, 20))});
    const aura2 = new Node({opacity: 0.16, cache: true, children: limbs.map(([f]) => line(f, TEAL, 11))});
    const pivot = () => v2(p('hip').x, Math.min(FLOOR, Math.max(p('lf').y, p('rf').y, p('hip').y) + 6));
    const inner = new Node({position: () => pivot().scale(-1), children: [aura, aura2, legsBack, head, arms]});
    s.cast.add([glow, new Node({position: pivot, scale: () => v2(1 + 0.7 * this.q(), 1 - this.q()), children: [inner]})]);
    s.spawn(this.live());
  }
  private m(n: Node): DOMMatrix {
    let m = new DOMMatrix();
    for (let c: Node | null = n; c && c !== this.s.world; c = c.parent()) m = c.localToParent().multiply(m);
    return m;
  }
  private eyes(H: number): Node[] {
    const out: Node[] = [];
    for (const [i, x] of [H * 0.14, H * 0.46].entries()) {
      const on = (...k: Mood[]) => () => (this.blink() < 0.5 && k.includes(this.mood()) ? 1 : 0);
      const st = {stroke: MINT, lineWidth: 5, lineCap: 'round' as const, lineJoin: 'round' as const};
      const spiral = Array.from({length: 26}, (_, k) => v2(Math.cos(k * 0.55) * k * 0.42, Math.sin(k * 0.55) * k * 0.42));
      out.push(
        new Node({
          position: [x, -H * 0.1],
          children: [
            new Circle({size: () => H * (this.mood() === 'wide' ? 0.46 : 0.38), fill: '#12332f', stroke: DARK, lineWidth: 11}),
            new Circle({size: () => H * (this.mood() === 'wide' ? 0.46 : 0.38), stroke: MINT, lineWidth: 5}),
            new Circle({size: () => (this.mood() === 'wide' ? 9 : this.mood() === 'cute' ? 19 : 12), fill: '#ffffff', position: () => this.gaze().scale(6).add(v2(2, 0)), opacity: on('dot', 'wide', 'mad', 'cute')}),
            new Line({points: [[-13, -12 + 9 * i], [13, -3 - 9 * i]], stroke: MINT, lineWidth: 6, lineCap: 'round', opacity: on('mad')}),
            new Line({...st, points: [[-9, 4], [0, -6], [9, 4]], opacity: on('happy')}),
            new Line({...st, points: [[-9, 1], [9, 1]], opacity: () => (this.mood() === 'shut' || this.blink() >= 0.5 ? 1 : 0)}),
            new Line({...st, points: [[-8, -8], [8, 8]], opacity: on('x')}),
            new Line({...st, points: [[-8, 8], [8, -8]], opacity: on('x')}),
            new Line({...st, lineWidth: 3.4, points: spiral, rotation: () => this.t() * 500, opacity: on('dizzy')}),
          ],
        }),
      );
    }
    return out;
  }
  /** Follow-through: joints trail, the head bobs, landings squash, falls stretch, eyes blink. */
  private *live(): ThreadGenerator {
    const {s} = this;
    const prev: Record<string, Vector2> = {};
    const vel: Record<string, Vector2> = {};
    const at = (k: string) => s.at(this.nodes[k]);
    let hl = Vector2.zero;
    let hv = Vector2.zero;
    let q = 0;
    let qv = 0;
    let vy0 = 0;
    const dt = 1 / 60;
    let next = 1.4;
    while (true) {
      const t = useTime();
      this.t(t);
      const v = (k: string): Vector2 => {
        const p = at(k);
        const o = prev[k] ?? p;
        prev[k] = p;
        const d = p.sub(o).magnitude > 130 ? Vector2.zero : p.sub(o).scale(60);
        vel[k] = Vector2.lerp(vel[k] ?? Vector2.zero, d, 0.45);
        return vel[k];
      };
      for (const [k, ends] of [['le', ['chest', 'lh']], ['re', ['chest', 'rh']], ['lk', ['hip', 'lf']], ['rk', ['hip', 'rf']]] as [string, string[]][]) {
        const a = v(k);
        const e = at(ends[1]).sub(at(ends[0]));
        // Only sideways to the limb: it whips, it never changes length much.
        const n = e.magnitude > 1 ? v2(-e.y, e.x).scale(1 / e.magnitude) : v2(1, 0);
        this.lag[k](n.scale(clamp(-0.014 * a.dot(n), 13)));
      }
      const c = v('chest');
      this.lag.spine(cap(c.scale(-0.012), 9));
      const h = v('head');
      const f = h.scale(-0.02).sub(hl).scale(420).sub(hv.scale(22));
      hv = hv.add(f.scale(dt));
      hl = cap(hl.add(hv.scale(dt)), 13);
      this.headLag(hl);
      const vy = v('hip').y;
      if (vy0 > 420 && vy < vy0 * 0.45) {
        qv += Math.min(3.4, vy0 * 0.0032);
        vy0 = 0;
      } else vy0 = Math.max(vy, vy0 * 0.8);
      const goal = -Math.min(0.1, Math.abs(vy) / 9000) + 0.008 * Math.sin(t * 5);
      qv += ((goal - q) * 330 - qv * 17) * dt;
      q = clamp(q + qv * dt, 0.17);
      this.q(q);
      if (t > next) next = t + 1.7 + ((t * 7.3) % 1.6);
      this.blink(next - t < 0.09 ? 1 : 0);
      yield* waitFor(dt);
    }
  }
}

// ------------------------------------------------------------------ marks of feeling
export type Mark = '!' | '?' | 'sweat' | 'heart' | 'stars';
export function* mark(s: TurnStage, kind: Mark, d = 0.7): ThreadGenerator {
  const fig = s.spark.body;
  const sg = () => Math.sign(fig.scale.x());
  const head = () => s.at(fig.bones.head);
  const k = createSignal(0);
  const n = new Node({scale: () => k()});
  s.fx.add(n);
  const t0 = useTime();
  const T = () => s.time() - t0;
  if (kind === '!' || kind === '?') {
    n.add(new Txt({text: kind, fontFamily: NUM, fontSize: 92, fill: kind === '!' ? YELLOW : '#ffffff', stroke: DARK, lineWidth: 12, strokeFirst: true, rotation: () => 10 + 7 * Math.sin(T() * 18)}));
    n.position(() => head().add(v2(sg() * -52, -88)));
  } else if (kind === 'heart') {
    n.add(new Line({closed: true, fill: '#ff4d6d', stroke: DARK, lineWidth: 5, lineJoin: 'round', points: Array.from({length: 40}, (_, i) => {
      const a = (i / 40) * Math.PI * 2;
      return v2(16 * Math.sin(a) ** 3, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))).scale(1.9);
    })}));
    n.position(() => head().add(v2(sg() * 50, -92 - 45 * T())));
  } else if (kind === 'sweat') {
    for (let i = 0; i < 3; i++) n.add(new Line({closed: true, fill: '#bfe3ff', stroke: DARK, lineWidth: 3, points: [[0, -13], [6, 1], [4, 7], [0, 9], [-4, 7], [-6, 1]], position: () => v2((i - 1) * 46, -58 - 16 * Math.abs(i - 1) * -0.6 - 30 * ((T() * 2.4 + i * 0.33) % 1)), opacity: () => 1 - ((T() * 2.4 + i * 0.33) % 1), rotation: (i - 1) * 32}));
    n.position(head);
  } else {
    for (let i = 0; i < 4; i++) n.add(new Line({closed: true, fill: YELLOW, stroke: DARK, lineWidth: 4, lineJoin: 'round', points: starPts(15), position: () => v2(66 * Math.cos(T() * 7 + (i * Math.PI) / 2), -56 + 17 * Math.sin(T() * 7 + (i * Math.PI) / 2)), rotation: () => T() * 200}));
    n.position(head);
  }
  yield* k(1, 0.16, easeOutBack);
  yield* waitFor(d);
  yield* k(0, 0.12, easeInCubic);
  n.remove();
}
export const starPts = (r: number) => Array.from({length: 10}, (_, i) => v2(Math.sin((i * Math.PI) / 5), -Math.cos((i * Math.PI) / 5)).scale(i % 2 ? r * 0.45 : r));

/** A hit: a crown of solid white spikes, thrown outwards. */
export function* burst(s: TurnStage, p: Vector2, r = 70, n = 11): ThreadGenerator {
  const u = createSignal(0);
  const g = new Node({position: p});
  for (let k = 0; k < n; k++) {
    const a = ((360 * k) / n + 11) * (Math.PI / 180);
    const d = v2(Math.cos(a), Math.sin(a));
    const m = r * (0.85 + 0.5 * (((k * 5) % 3) / 2));
    g.add(new Line({closed: true, fill: '#ffffff', points: () => {
      const a0 = m * (0.55 + 0.75 * u());
      const len = m * 0.62 * (1 - u());
      const w = d.perpendicular.scale(m * 0.13 * (1 - u()));
      return [d.scale(a0).add(w), d.scale(a0 + len), d.scale(a0).sub(w)];
    }}));
  }
  s.fx.add(g);
  yield* u(1, 0.3, easeOutCubic);
  g.remove();
}
export function* confetti(s: TurnStage, p: Vector2, n = 70, v = 1100, life = 2.4): ThreadGenerator {
  const cols = ['#ff3b3b', YELLOW, '#a974ff', TEAL, '#ff8f2b', '#4d8dff'];
  const t = createSignal(0);
  const g = new Node({});
  for (let i = 0; i < n; i++) {
    const a = -Math.PI * (0.06 + 0.88 * ((i * 0.618) % 1));
    const sp = v * (0.35 + 0.65 * ((i * 0.377) % 1));
    const vx = Math.cos(a) * sp;
    const vy = Math.sin(a) * sp;
    // Paper: fast out, then it drifts down.
    const pos = () => {
      const e = 1 - Math.exp(-2.6 * t());
      return v2(p.x + (vx * e) / 2.6 + 14 * Math.sin(t() * 5 + i), Math.min(FLOOR - 4, p.y + (vy * e) / 2.6 + 150 * t() * t() * 0.9 + 40 * t()));
    };
    g.add(new Rect({width: 15, height: 9, fill: cols[i % 6], position: pos, rotation: () => (pos().y >= FLOOR - 4 ? 0 : i * 40 + t() * (300 + ((i * 71) % 400))), scale: () => v2(1, pos().y >= FLOOR - 4 ? 0.6 : Math.cos(t() * 9 + i))}));
  }
  s.fx.add(g);
  yield* t(life, life, x => x);
  yield* g.opacity(0, 0.4);
  g.remove();
}

// ------------------------------------------------------------------ eyes, and digits that have them
/** One big eye. lid 0 open .. 1 shut; mad slants the lid (side: -1 left eye, 1 right). */
export function eye(r: number, col: () => string, look: () => Vector2, lid: () => number, mad: () => number, side: number): Node {
  const shut = () => lid() > 0.92;
  return new Node({
    children: [
      new Circle({size: 2 * r + r * 0.42, fill: DARK}),
      new Circle({
        size: 2 * r,
        clip: true,
        fill: () => (shut() ? col() : '#ffffff'),
        children: [
          new Circle({size: r * 0.86, fill: DARK, position: () => cap(look(), 1).scale(r * 0.5), opacity: () => (shut() ? 0 : 1), children: [new Circle({size: r * 0.28, fill: '#ffffff', position: [r * 0.12, -r * 0.14]})]}),
          new Rect({width: r * 4, height: r * 2.4, fill: col, stroke: DARK, lineWidth: r * 0.17, rotation: () => -side * 24 * mad(), y: () => -r * 2.3 + r * 0.72 * mad() + r * 2 * lid(), opacity: () => (shut() ? 0 : 1)}),
        ],
      }),
      new Line({points: [[-r * 0.55, 0], [0, r * 0.24], [r * 0.55, 0]], radius: r * 0.6, stroke: DARK, lineWidth: r * 0.2, lineCap: 'round', opacity: () => (shut() ? 1 : 0)}),
    ],
  });
}

/** A heavy pi, 100 units tall. */
export function piLines(col: () => string, extra: number): Line[] {
  const e = extra / 2;
  const l = (points: [number, number][], radius = 0) => new Line({points, radius, stroke: col, lineWidth: 24 + extra, lineCap: 'butt', lineJoin: 'round'});
  return [l([[-54 - e, -34], [52 + e, -34]]), l([[-22, -34], [-24, 50 + e]]), l([[22, -34], [22, 38], [48 + e, 38]], 16)];
}
export interface Face {
  look: () => Vector2;
  lid: () => number;
  mad: () => number;
  mouth: () => number;
}
/** A digit (or a few), 100 units tall, centred on the origin, with two eyes and a mouth. */
export function digit(text: () => string, col: () => string, f: Face): Node {
  const teeth = [-1, 0, 1].map(i => new Line({closed: true, fill: '#ffffff', points: [[i * 11 - 5.5, 0], [i * 11 + 5.5, 0], [i * 11, 10]]}));
  return new Node({
    children: [
      new Txt({text: () => (text() === 'π' ? '' : text()), fontFamily: NUM, fontSize: 116, lineHeight: 116, fill: col, stroke: DARK, lineWidth: 11, lineJoin: 'round', strokeFirst: true, y: 2}),
      new Node({opacity: () => (text() === 'π' ? 1 : 0), children: [...piLines(() => DARK, 11), ...piLines(col, 0)]}),
      new Node({position: [-16, -50], children: [eye(15.5, col, f.look, f.lid, f.mad, -1)]}),
      new Node({position: [16, -50], children: [eye(15.5, col, f.look, f.lid, f.mad, 1)]}),
      new Rect({y: 29, width: 34, height: () => Math.max(1, 21 * f.mouth()), radius: 9, clip: true, fill: '#3a0716', stroke: DARK, lineWidth: 5, opacity: () => (f.mouth() > 0.06 ? 1 : 0), children: [new Node({y: () => -10.5 * f.mouth(), scale: 0.8, children: teeth})]}),
    ],
  });
}
/** A digit that slams in, holds, and drops out of the picture. */
export function* tally(s: TurnStage, text: string, col: string, p: Vector2, h = 210, hold = 0.65): ThreadGenerator {
  const k = createSignal(0);
  const sq = createSignal(0);
  const d = digit(() => text, () => col, {look: () => v2(0.2, 0.6), lid: () => 0, mad: () => 0.7, mouth: () => 0.5});
  const n = new Node({position: p.add(v2(0, -420)), scale: () => v2((h / 100) * (1 + sq()), (h / 100) * (1 - sq())), children: [d]});
  s.props.add(n);
  void k;
  yield* n.position(p, 0.14, easeInCubic);
  s.spawn(burst(s, p.add(v2(0, h / 2)), h * 0.5, 9));
  sq(0.3);
  yield* sq(0, 0.35, u => 1 - Math.exp(-6 * u) * Math.cos(u * 14) * (1 - u));
  yield* waitFor(hold);
  yield* n.position(p.add(v2(0, -700)), 0.25, easeInCubic);
  n.remove();
}
