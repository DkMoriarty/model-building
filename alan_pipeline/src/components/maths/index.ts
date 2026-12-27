import {Line, Node, Txt, TxtProps} from '@motion-canvas/2d';
import {all, createSignal, easeInCubic, easeOutBack, easeOutCubic, SimpleSignal, ThreadGenerator, Vector2, waitFor} from '@motion-canvas/core';

/**
 * Shared parts for the maths-symbol films (.claude/skills/maths-symbol-story):
 * symbols are physical objects, so a glyph is a node that can fall, be held,
 * thrown and eaten; equations are typed one key at a time in step with the
 * key sounds the timeline schedules (one tick per visible character at i/cps).
 */

// The reference palette: black ground, every symbol white, the hero the only colour.
// Emphasis comes from motion, scale and silence, never from hue. (GOLD, VIOLET and RED
// stay as names for the roles a symbol plays; all three are white.)
export const INK = '#ffffff';
export const MUTED = '#bdbdbd';
export const GOLD = '#ffffff';
export const VIOLET = '#ffffff';
export const RED = '#ffffff';
export const SHADE = '#7a7a7a';
// The reference sets numbers in a plain, thin sans face (decode doc, measured).
export const MATH_FONT = '"Segoe UI", "Open Sans", Arial, sans-serif';

/** A physical symbol: centred text in the maths face. */
export function glyph(text: string, size = 150, fill = INK, props: TxtProps = {}): Txt {
  return new Txt({text, fontSize: size, fill, fontFamily: MATH_FONT, ...props});
}

/** Type `text` into `t` at `cps`: character i appears at i/cps (matches the timeline's key ticks). */
export function* typeText(t: Txt, text: string, cps: number): ThreadGenerator {
  for (let i = 0; i < text.length; i++) {
    t.text(text.slice(0, i + 1));
    yield* waitFor(1 / cps);
  }
}

/** Pop a node in (scale overshoot) or out. */
export function* popIn(n: Node, d = 0.25, to = 1): ThreadGenerator {
  n.scale(0.01);
  n.opacity(1);
  yield* n.scale(to, d, easeOutBack);
}
export function* popOut(n: Node, d = 0.2): ThreadGenerator {
  yield* n.scale(0.01, d, easeInCubic);
  n.opacity(0);
}

/** One flight: a [x, y, rotation] sample per frame from t0 (tools/<ep>_timeline.py). */
export interface Path {
  t0: number;
  T: number;
  path: [number, number, number][];
  end: [number, number, number];
}
export function sample(p: Path, t: number): [number, number, number] {
  const i = Math.max(0, Math.min(p.path.length - 1, Math.round((t - p.t0) * 60)));
  return p.path[i];
}
/** Bind a node to a chain of flights: before the first it waits at the first's start, after the last it rests at its end. */
export function ride(n: Node, time: () => number, paths: Path[], rot0 = 0): void {
  const pick = () => {
    const t = time();
    let p = paths[0];
    for (const q of paths) if (t >= q.t0) p = q;
    return sample(p, t);
  };
  n.position(() => {
    const [x, y] = pick();
    return new Vector2(x, y);
  });
  n.rotation(() => rot0 + pick()[2]);
}
/** Put a node at the end of its flight (exactly where the plan lands it). */
export function land(n: Node, p: Path, rot0 = 0): void {
  n.position(new Vector2(p.end[0], p.end[1]));
  n.rotation(rot0 + p.end[2]);
}
/** Freeze a bound node where it is. */
export function freeze(n: Node): void {
  n.position(n.position());
  n.rotation(n.rotation());
}

/**
 * A number line on the floor: integer n at x = n * U. The negative half is
 * its own node, so it can fold over 0 (scale.x 1 -> -1) and the labels stay
 * readable. Every tick and label is hidden until shown.
 */
export interface NumberLine {
  node: Node;
  pos: Node;
  neg: Node;
  /** Label nodes by integer. */
  marks: Map<number, Node>;
  axisHi: SimpleSignal<number, void>;
  axisLo: SimpleSignal<number, void>;
  show(n: number, d?: number): ThreadGenerator;
  hide(n: number, d?: number): ThreadGenerator;
}
export function numberLine(from: number, to: number, U: number, y: number, size = 50): NumberLine {
  const node = new Node({y});
  const pos = new Node({});
  const neg = new Node({});
  node.add([neg, pos]);
  const axisHi = createSignal(0);
  const axisLo = createSignal(0);
  pos.add(
    new Line({
      points: () => [
        [0, 0],
        [axisHi() * U, 0],
      ],
      stroke: '#d0d0d0',
      lineWidth: 5,
      lineCap: 'round',
    }),
  );
  neg.add(
    new Line({
      points: () => [
        [0, 0],
        [axisLo() * U, 0],
      ],
      stroke: '#d0d0d0',
      lineWidth: 5,
      lineCap: 'round',
    }),
  );
  const marks = new Map<number, Node>();
  for (let n = from; n <= to; n++) {
    const half = n < 0 ? neg : pos;
    const m = new Node({x: n * U, opacity: 0});
    m.add(
      new Line({
        points: [
          [0, -10],
          [0, 16],
        ],
        stroke: '#d0d0d0',
        lineWidth: 4,
      }),
    );
    const label = new Txt({
      text: n < 0 ? `−${-n}` : `${n}`,
      fontSize: size,
      fill: MUTED,
      fontFamily: MATH_FONT,
      y: 54,
      // A folded label still reads left to right.
      scale: () => new Vector2(n < 0 && neg.scale.x() < 0 ? -1 : 1, 1),
    });
    m.add(label);
    half.add(m);
    marks.set(n, m);
  }
  return {
    node,
    pos,
    neg,
    marks,
    axisHi,
    axisLo,
    *show(n: number, d = 0.25) {
      const m = marks.get(n);
      if (!m) return;
      if (n > axisHi()) axisHi(n);
      if (n < axisLo()) axisLo(n);
      m.opacity(1);
      m.scale(0.2);
      yield* m.scale(1, d, easeOutBack);
    },
    *hide(n: number, d = 0.25) {
      const m = marks.get(n);
      if (!m) return;
      yield* m.opacity(0, d, easeOutCubic);
    },
  };
}

// ---------------------------------------------------------------- living symbols
/**
 * Symbols are characters, never props (reference decode, grammar G1): at rest
 * a glyph sways like a jelly (skew, so it never fights a node's position or
 * rotation bindings), it squashes when it lands, and it hops when it is made.
 */
export function alive(n: Node, time: () => number, amp = 4, rate = 2.2, seed = 0): void {
  n.skew.x(() => amp * Math.sin(time() * rate + seed * 1.7));
}
/** Squash on landing: wide and short, then spring back. */
export function* squash(n: Node, k = 0.28, d = 0.35): ThreadGenerator {
  const s0 = n.scale();
  n.scale(new Vector2(s0.x * (1 + k), s0.y * (1 - k)));
  yield* n.scale(s0, d, easeOutBack);
}
/** A little hop in place (the node's own y), for laughs, joins and reactions. */
export function* hop(n: Node, h = 36, d = 0.32): ThreadGenerator {
  const y0 = n.y();
  yield* n.y(y0 - h, d / 2, easeOutCubic);
  yield* n.y(y0, d / 2, easeInCubic);
  yield* squash(n, 0.18, 0.2);
}

// Advance widths (em) of the sans face, for laying out a row of glyph nodes.
const ADV: Record<string, number> = {' ': 0.3, '+': 0.62, '=': 0.62, '−': 0.62, '×': 0.62, '·': 0.3, '/': 0.4, '…': 0.85, '∞': 0.78, '(': 0.32, ')': 0.32, '²': 0.36, '√': 0.62, '?': 0.46, '≥': 0.62, '.': 0.27, i: 0.26, l: 0.26, s: 0.44, r: 0.36, t: 0.34, m: 0.84, u: 0.56, b: 0.56};
const adv = (ch: string) => ADV[ch] ?? 0.56;

/**
 * An equation as a row of living glyphs standing in the world (never a
 * caption): each character hops in on its key, the row sways, a new line
 * knocks the old one off, and a "that's it!" makes it bounce in a wave.
 */
export class EqRow {
  public readonly node: Node;
  private chars: Txt[] = [];
  /**
   * Who writes the row: a world point (a fingertip, i, infinity's mouth). With
   * a pen, no glyph appears in the air: each one leaves the pen with a chalk
   * streak and flies to its place. onWrite(d) runs when a row of d seconds of
   * writing starts (the writer's arm moves for that long).
   */
  public pen: (() => Vector2) | null = null;
  public onWrite: ((d: number) => void) | null = null;
  public constructor(
    parent: Node,
    private readonly time: () => number,
    private readonly spawn: (t: ThreadGenerator) => void,
    public size = 64,
  ) {
    this.node = new Node({});
    parent.add(this.node);
  }
  private layout(text: string, size: number): {ch: string; x: number}[] {
    const w = [...text].reduce((a, ch) => a + adv(ch) * size, 0);
    let x = -w / 2;
    return [...text].map(ch => {
      const c = {ch, x: x + (adv(ch) * size) / 2};
      x += adv(ch) * size;
      return c;
    });
  }
  private make(ch: string, x: number, size: number, k: number): Txt {
    const t = new Txt({text: ch, x, fontSize: size, fill: INK, fontFamily: MATH_FONT, opacity: 0});
    alive(t, this.time, 3, 2.4, k);
    this.node.add(t);
    return t;
  }
  /** Lay out a line without showing it (for a hand to draw): the old line falls, the new glyphs wait unseen. */
  public place(text: string, size = this.size): {t: Txt; ch: string}[] {
    const out: {t: Txt; ch: string}[] = [];
    for (const [k, {ch, x}] of this.layout(text, size).entries()) {
      if (ch === ' ') continue;
      const t = this.make(ch, x, size, k);
      this.chars.push(t);
      out.push({t, ch});
    }
    return out;
  }
  /** The row's width at a size (for left-aligned rows). */
  public width(text: string, size = this.size): number {
    return [...text].reduce((a, ch) => a + adv(ch) * size, 0);
  }
  /** The glyphs on the row now. */
  public get glyphs(): Txt[] {
    return this.chars;
  }
  /** Knock the current line off: the glyphs tip and fall away. */
  public *clear(d = 0.3): ThreadGenerator {
    const old = this.chars;
    this.chars = [];
    for (const [k, t] of old.entries()) {
      this.spawn(
        (function* () {
          yield* all(t.y(t.y() + 90, d, easeInCubic), t.rotation(k % 2 ? 30 : -30, d), t.opacity(0, d, easeInCubic));
          t.remove();
        })(),
      );
    }
    yield* waitFor(0);
  }
  /** Replace the line: the old one falls, the new glyphs hop in left to right. */
  public *show(text: string, size = this.size, stagger = 0.025): ThreadGenerator {
    yield* this.clear();
    const lay = this.layout(text, size);
    if (this.pen) {
      // Written, not popped: a steady hand, at most ~1.1 s for a long row.
      stagger = Math.max(stagger, Math.min(0.07, 1.1 / lay.length));
      this.onWrite?.(lay.length * stagger);
    }
    for (const [k, {ch, x}] of lay.entries()) {
      if (ch === ' ') continue;
      const t = this.make(ch, x, size, k);
      this.chars.push(t);
      this.spawn(this.arrive(t, k * stagger));
    }
  }
  /** Type the line one key at a time: character i lands at i/cps (the key ticks). */
  public *type(text: string, cps: number, size = this.size): ThreadGenerator {
    yield* this.clear(0.2);
    if (this.pen) this.onWrite?.(text.length / cps);
    for (const {ch, x} of this.layout(text, size)) {
      if (ch !== ' ') {
        const t = this.make(ch, x, size, this.chars.length);
        this.chars.push(t);
        this.spawn(this.arrive(t, 0));
      }
      yield* waitFor(1 / cps);
    }
  }
  private *arrive(t: Txt, delay: number): ThreadGenerator {
    if (delay > 0) yield* waitFor(delay);
    if (this.pen) {
      const slot = t.position();
      // The pen is a world point; rows live in world-aligned layers (no extra transform).
      const from = this.pen().sub(this.node.position());
      const streak = new Line({points: [from, from], stroke: '#ffffff', lineWidth: 2.5, lineCap: 'round', opacity: 0.45});
      this.node.add(streak);
      t.position(from);
      t.scale(0.15);
      t.opacity(1);
      this.spawn(
        (function* () {
          yield* streak.points([from, slot], 0.16, easeOutCubic);
          yield* streak.opacity(0, 0.2);
          streak.remove();
        })(),
      );
      yield* all(t.position(slot, 0.2, easeOutCubic), t.scale(1, 0.2, easeOutCubic));
      yield* squash(t, 0.25, 0.2);
      return;
    }
    const y = t.y();
    t.y(y - 50);
    t.opacity(1);
    yield* t.y(y, 0.16, easeInCubic);
    yield* squash(t, 0.3, 0.25);
  }
  /** The row celebrates: a bounce runs along it. */
  public *wave(): ThreadGenerator {
    for (const [k, t] of this.chars.entries()) this.spawn((function* () {
      yield* waitFor(k * 0.03);
      yield* hop(t, 26, 0.28);
    })());
    yield* waitFor(0);
  }
}
