import {Line, Node, Txt} from '@motion-canvas/2d';
import {all, waitFor, easeInOutCubic, easeInOutSine, easeOutCubic, ThreadGenerator, useLogger, Vector2} from '@motion-canvas/core';
import {EqRow, INK} from '../../components/maths';
import {reach} from '../../first_light/stage';
import {world as W} from '../cues';
import {CROUCH, FLOOR, STAND, TurnStage} from '../world';

/**
 * Spark writes maths the way a person does: his fingertip goes to where the
 * symbol starts and traces it, stroke by stroke, and the chalk is wherever his
 * finger has been. He steps along a long line as he writes it, crouches for
 * the floor, and flicks a finished line up to where it lives. Nothing appears
 * on its own. The clock is shared with tools/first_turn_timeline.py (drawn()):
 * LEAD to get there, GLYPH per symbol (SMALL ones 0.6x; 35% to carry the hand,
 * 65% to trace), FLICK to send it home.
 */
export const GLYPH = W.glyphT;
export const LEAD = W.leadT;
export const FLICK = W.flickT;
const SMALL = W.small;
const glyphTime = (ch: string) => GLYPH * (SMALL.includes(ch) ? 0.6 : 1);
/** Seconds of writing for a line (spaces skipped), as the timeline counts it. */
export const writeTime = (text: string, lead = LEAD, flick = true) =>
  lead + [...text].filter(c => c !== ' ').reduce((a, c) => a + glyphTime(c), 0) + (flick ? FLICK : 0);

// ------------------------------------------------------------------ the stroke font
// Each symbol is the strokes a hand makes, in order, in em units around the
// glyph's centre (x right, y down; a digit is about 0.45 em wide, 0.7 em tall).
type P = [number, number];
const SX = 0.55;
const SY = 0.7;
const arc = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n = 18): P[] =>
  Array.from({length: n + 1}, (_, k) => {
    const a = ((a0 + ((a1 - a0) * k) / n) * Math.PI) / 180;
    return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)] as P;
  });
const dot = (x: number, y: number, r = 0.05): P[] => arc(x, y, r, r, 0, 360, 10);
const fit = (strokes: P[][], cx: number, cy: number, k: number): P[][] => strokes.map(st => st.map(([x, y]) => [cx + x * k, cy + y * k] as P));

const D: Record<string, P[][]> = {
  '0': [arc(0, 0, 0.36, 0.5, 270, 630, 28)],
  '1': [[[-0.22, -0.3], [0.04, -0.5], [0.04, 0.5]]],
  '2': [[...arc(0, -0.2, 0.33, 0.3, 190, 380), [-0.36, 0.5], [0.38, 0.5]]],
  '3': [[...arc(0, -0.25, 0.3, 0.25, 200, 450), ...arc(0, 0.25, 0.34, 0.25, 270, 520)]],
  '4': [[[0.16, 0.5], [0.16, -0.5], [-0.38, 0.2], [0.4, 0.2]]],
  '5': [[[0.34, -0.5], [-0.26, -0.5], [-0.3, -0.04], ...arc(0, 0.2, 0.34, 0.3, 235, 520)]],
  '6': [[...arc(0.02, 0.06, 0.36, 0.48, 305, 180), ...arc(0, 0.24, 0.32, 0.26, 180, 540)]],
  '9': [[...arc(0, -0.22, 0.32, 0.28, 0, -360), [0.32, 0.5]]],
  '+': [[[-0.4, 0], [0.4, 0]], [[0, -0.4], [0, 0.4]]],
  '−': [[[-0.4, 0], [0.4, 0]]],
  '=': [[[-0.4, -0.15], [0.4, -0.15]], [[-0.4, 0.15], [0.4, 0.15]]],
  '×': [[[-0.3, -0.3], [0.3, 0.3]], [[0.3, -0.3], [-0.3, 0.3]]],
  '÷': [[[-0.4, 0], [0.4, 0]], dot(0, -0.3, 0.06), dot(0, 0.3, 0.06)],
  '·': [dot(0, -0.02, 0.07)],
  '…': [dot(-0.3, 0.42, 0.06), dot(0, 0.42, 0.06), dot(0.3, 0.42, 0.06)],
  '(': [arc(0.42, 0, 0.42, 0.6, 235, 125)],
  ')': [arc(-0.42, 0, 0.42, 0.6, -55, 55)],
  '/': [[[0.3, -0.55], [-0.3, 0.55]]],
  '√': [[[-0.5, 0.06], [-0.32, -0.02], [-0.08, 0.5], [0.22, -0.62], [0.62, -0.62]]],
  i: [[[0, -0.12], [0, 0.5]], dot(0, -0.4, 0.06)],
  x: [[[-0.3, -0.18], [0.3, 0.5]], [[0.3, -0.18], [-0.3, 0.5]]],
  n: [[[-0.28, -0.2], [-0.28, 0.5]], [[-0.28, 0.08], ...arc(0, 0.08, 0.28, 0.28, 180, 360), [0.28, 0.5]]],
  '?': [[...arc(0, -0.25, 0.3, 0.25, 200, 450), [0, 0.18]], dot(0, 0.46, 0.06)],
  '≥': [[[-0.32, -0.42], [0.32, -0.12], [-0.32, 0.18]], [[-0.32, 0.44], [0.32, 0.44]]],
  '∞': [
    Array.from({length: 41}, (_, k) => {
      const t = (k / 40) * 2 * Math.PI + Math.PI / 2;
      const d = 1 + Math.sin(t) ** 2;
      return [(0.6 * Math.cos(t)) / d, (0.55 * Math.sin(t) * Math.cos(t)) / d] as P;
    }),
  ],
};
// Raised and fraction forms are the same hand, smaller.
D['²'] = fit(D['2'], 0.02, -0.3, 0.5);
D['ⁿ'] = fit(D.n, 0.02, -0.3, 0.55);
D['ˣ'] = fit(D.x, 0.02, -0.3, 0.55);
D['ⁱ'] = fit(D.i, 0.02, -0.3, 0.55);
const frac = (b: string): P[][] => [...fit(D['1'], -0.28, -0.22, 0.45), ...fit(D['/'], 0, 0, 0.8), ...fit(D[b], 0.28, 0.26, 0.45)];
D['½'] = frac('2');
D['⅓'] = frac('3');
D['¼'] = frac('4');

/** The strokes of a symbol in px around its centre. */
export function strokesOf(ch: string, size: number): Vector2[][] {
  const d = D[ch];
  if (!d) {
    useLogger().warn(`hand: no strokes for "${ch}"`);
    return [[new Vector2(-0.2 * size, 0), new Vector2(0.2 * size, 0)]];
  }
  return d.map(st => st.map(([x, y]) => new Vector2(x * SX * size, y * SY * size)));
}

// ------------------------------------------------------------------ the hand
/** One symbol to draw: its glyph (hidden until drawn), where its centre is in the world, and the layer for the chalk. */
export interface Mark {
  t: Txt;
  ch: string;
  size: number;
  /** World centre of the glyph now. */
  at: () => Vector2;
  /** Node the chalk goes in, and that node's world origin. */
  layer: Node;
  origin: () => Vector2;
}

/** Run f(u) every frame from the absolute time t0 to t1 (u 0 → 1); no drift across many calls. */
function* span(s: TurnStage, t0: number, t1: number, f: (u: number) => void): ThreadGenerator {
  for (;;) {
    const u = t1 <= t0 ? 1 : Math.min(1, Math.max(0, (s.time() - t0) / (t1 - t0)));
    f(u);
    if (u >= 1 || s.time() >= t1) {
      f(1);
      return;
    }
    yield;
  }
}

/** Put Spark's right fingertip on a world point (two-bone IK on his current body). */
export function handTo(s: TurnStage, p: Vector2): void {
  const fig = s.spark.body;
  // reach() solves on the body as it is now (reachAt would move the pelvis, unbinding a turner).
  const q = reach(s, fig, 'rightArm', p, {});
  fig.joints.rightShoulder(q.rightShoulder ?? fig.joints.rightShoulder());
  fig.joints.rightElbow(q.rightElbow ?? fig.joints.rightElbow());
}

/** His arm's reach in the world (the rig is scaled). */
const armLen = (s: TurnStage) => (s.spark.body.proportions.upperArm + s.spark.body.proportions.forearm) * Math.abs(s.spark.body.scale.y());
const REACH = 0.55;
const fingertip = (s: TurnStage) => s.at(s.spark.body.bones.rightFist);
const shoulder = (s: TurnStage) => s.at(s.spark.body.bones.chest);

export interface DrawOpts {
  /** Seconds to get there (walk, turn, crouch, raise the hand). */
  lead?: number;
  /** Never step (he reaches instead). */
  stayPut?: boolean;
  /** How to move him sideways (default fig.x); a turner moves its pivot instead. */
  xs?: {get(): number; set(v: number): void};
  /** Leave his pelvis height alone (a turner owns it). */
  keepY?: boolean;
}

/**
 * Draw marks in order with his fingertip, on the shared clock. Steps along
 * when the next symbol is out of comfortable reach, crouches for symbols near
 * the floor. Each glyph's chalk hands over to the glyph as it finishes.
 */
export function* drawMarks(s: TurnStage, marks: Mark[], o: DrawOpts = {}): ThreadGenerator {
  const fig = s.spark.body;
  const lead = o.lead ?? LEAD;
  const t0 = s.time();
  if (!marks.length) return;
  const arm = armLen(s);
  const low = marks[0].at().y > FLOOR - 0.75 * fig.proportions.torso * Math.abs(fig.scale.y()) - 60;
  // Where he stands for a symbol: its centre ~0.55 of an arm (plus a quarter of its size) in front of his shoulder.
  const reachDx = (m: Mark) => REACH * arm + 0.25 * m.size;
  const standFor = (m: Mark) => m.at().x - reachDx(m) - (shoulder(s).x - fig.x());
  const yS = s.standY(STAND);
  const yC = s.standY(CROUCH);

  // --- lead: face the line, get to the first symbol, raise the hand to its first stroke
  const X = o.xs ?? {get: () => fig.x(), set: (v: number) => fig.x(v)};
  if (fig.facing !== 1) yield* fig.face(1, Math.min(0.12, lead * 0.2));
  const want = standFor(marks[0]);
  const needWalk = !o.stayPut && Math.abs(want - fig.x()) > 14;
  if (needWalk && (o.keepY || o.xs)) {
    yield* glideTo(s, want, Math.max(0.1, t0 + lead * 0.6 - s.time()), X);
  } else if (needWalk) {
    const tw = t0 + lead * 0.6 - s.time();
    yield* fig.walkTo(want, {steps: Math.max(1, Math.round(Math.abs(want - fig.x()) / 90)), duration: Math.max(0.1, tw), settle: false, mode: want < fig.x() ? 'backward' : 'auto'});
  }
  const body = low ? {...CROUCH, head: 22} : {...STAND, torso: -3, head: 10};
  const bodyY = low ? yC : yS;
  const tBody = Math.max(0.08, t0 + lead * 0.75 - s.time());
  const {rightShoulder: _a, rightElbow: _b, ...rest} = body;
  void _a;
  void _b;
  yield* all(fig.pose(rest, tBody, easeInOutCubic), o.keepY ? waitFor(tBody) : fig.y(bodyY, tBody, easeInOutCubic));
  const firstAt = () => marks[0].at().add(strokesOf(marks[0].ch, marks[0].size)[0][0]);
  const from0 = fingertip(s);
  yield* span(s, s.time(), t0 + lead, u => handTo(s, Vector2.lerp(from0, firstAt(), easeInOutSine(u))));

  // --- each symbol: carry the hand (and step if needed), then trace
  let tk = t0 + lead;
  for (const m of marks) {
    const G = glyphTime(m.ch);
    const strokes = strokesOf(m.ch, m.size);
    const start = () => m.at().add(strokes[0][0]);
    const from = fingertip(s);
    const x0 = X.get();
    const step = o.stayPut ? x0 : standFor(m);
    const doStep = step - x0 > 0.3 * arm || step - x0 < -0.35 * arm;
    yield* span(s, s.time(), tk + 0.35 * G, u => {
      if (doStep) {
        // A small side-step: the pelvis glides, the near foot lifts and plants.
        X.set(x0 + (step - x0) * easeInOutSine(u));
        const lift = Math.sin(Math.PI * u);
        fig.joints.leftHip((low ? CROUCH.leftHip! : STAND.leftHip!) - 16 * lift);
        fig.joints.leftKnee((low ? CROUCH.leftKnee! : STAND.leftKnee!) + 28 * lift);
      }
      handTo(s, Vector2.lerp(from, start(), easeInOutSine(u)));
    });
    // Trace: path length with pen-ups at half weight (they are quick).
    const seg: {a: Vector2; b: Vector2; ink: number; w: number}[] = [];
    strokes.forEach((st, k) => {
      if (k > 0) seg.push({a: strokes[k - 1][strokes[k - 1].length - 1], b: st[0], ink: -1, w: 0.5});
      for (let j = 1; j < st.length; j++) seg.push({a: st[j - 1], b: st[j], ink: k, w: 1});
    });
    const len = seg.map(q => q.a.sub(q.b).magnitude * q.w);
    const total = len.reduce((a, b) => a + b, 0) || 1;
    const ink = strokes.map(
      () =>
        new Line({
          points: [],
          stroke: INK,
          lineWidth: Math.max(3, m.size * 0.075),
          lineCap: 'round',
          lineJoin: 'round',
        }),
    );
    m.layer.add(ink);
    const pts: Vector2[][] = strokes.map(() => []);
    const local = (p: Vector2) => m.at().sub(m.origin()).add(p);
    yield* span(s, s.time(), tk + G, u => {
      let d = easeInOutSine(u) * total;
      for (const st of pts) st.length = 0;
      let tipAt = seg[0].a;
      for (let j = 0; j < seg.length; j++) {
        const q = seg[j];
        const f = len[j] > 0 ? Math.min(1, d / len[j]) : 1;
        const p = Vector2.lerp(q.a, q.b, f);
        if (q.ink >= 0) {
          if (!pts[q.ink].length) pts[q.ink].push(q.a);
          pts[q.ink].push(p);
        }
        tipAt = p;
        d -= len[j];
        if (d <= 0) break;
      }
      ink.forEach((l, k) => l.points(pts[k].map(local)));
      handTo(s, m.at().add(tipAt));
    });
    // The chalk settles into the symbol.
    m.t.opacity(1);
    ink.forEach(l => {
      l.points(() => pts[ink.indexOf(l)].map(local));
      s.spawn(
        (function* () {
          yield* l.opacity(0, 0.22, easeOutCubic);
          l.remove();
        })(),
      );
    });
    if (doStep) {
      fig.joints.leftHip(low ? CROUCH.leftHip! : STAND.leftHip!);
      fig.joints.leftKnee(low ? CROUCH.leftKnee! : STAND.leftKnee!);
    }
    tk += G;
  }
}

/**
 * A few quick steps sideways without touching his arms or pelvis height (so
 * it works while a turner owns his position): the pelvis glides, the feet
 * take turns.
 */
export function* glideTo(s: TurnStage, x: number, d: number, X?: {get(): number; set(v: number): void}): ThreadGenerator {
  const fig = s.spark.body;
  const M = X ?? {get: () => fig.x(), set: (v: number) => fig.x(v)};
  const x0 = M.get();
  const n = Math.max(1, Math.round(Math.abs(x - x0) / 80));
  const lh = fig.joints.leftHip();
  const lk = fig.joints.leftKnee();
  const rh = fig.joints.rightHip();
  const rk = fig.joints.rightKnee();
  const t0 = s.time();
  yield* span(s, t0, t0 + d, u => {
    M.set(x0 + (x - x0) * easeInOutSine(u));
    const ph = u * n;
    const k = Math.floor(Math.min(ph, n - 1e-6));
    const lift = Math.sin(Math.PI * (ph - k)) * (u < 1 ? 1 : 0);
    const left = k % 2 === 0;
    fig.joints.leftHip(lh - (left ? 18 * lift : 0));
    fig.joints.leftKnee(lk + (left ? 30 * lift : 0));
    fig.joints.rightHip(rh - (left ? 0 : 18 * lift));
    fig.joints.rightKnee(rk + (left ? 0 : 30 * lift));
  });
}

/** Marks for the glyphs of a row (world = row node + glyph slot; the layer is the row). */
export function rowMarks(row: EqRow, placed: {t: Txt; ch: string}[], size: number): Mark[] {
  return placed.map(({t, ch}) => ({
    t,
    ch,
    size,
    at: () => row.node.position().add(t.position()),
    layer: row.node,
    origin: () => row.node.position(),
  }));
}

/** Marks for loose glyph nodes in a world-aligned layer. */
export function nodeMarks(nodes: {t: Txt; ch: string; size: number}[]): Mark[] {
  return nodes.map(({t, ch, size}) => ({
    t,
    ch,
    size,
    at: () => t.position(),
    layer: t.parent()!,
    origin: () => Vector2.zero,
  }));
}

export interface WriteOpts extends DrawOpts {
  size?: number;
  /** Where the line lives afterwards; with flick (default) it is written in front of him, then flicked there. */
  home?: () => Vector2;
  /** Write in front of where he stands at this x (he steps back there first), not where he is now. */
  anchorX?: number;
  /** Where he steps back to afterwards (default: the anchor, else where he started). */
  backX?: number;
  /** Stay where the writing left him (default: step back). */
  stay?: boolean;
  flick?: boolean;
}

/**
 * Spark writes a line on an equation row, by hand. With flick (the default)
 * he writes it in front of his chest and flicks it up to `home`; without, he
 * goes to the row where it is and writes it there.
 */
export function* write(s: TurnStage, row: EqRow, text: string, o: WriteOpts = {}): ThreadGenerator {
  const fig = s.spark.body;
  const size = o.size ?? row.size;
  const flick = o.flick ?? true;
  yield* row.clear(0.2);
  // While he writes, the line is behind him (he stands in front of his own work); it goes back on top once it leaves his hand.
  const layer0 = row.node.parent()!;
  if (layer0 !== s.props) row.node.reparent(s.props);
  const placed = row.place(text, size);
  const marks = rowMarks(row, placed, size);
  const home = o.home ?? (() => row.node.position());
  const X = o.xs ?? {get: () => fig.x(), set: (v: number) => fig.x(v)};
  const xBack = o.backX ?? o.anchorX ?? X.get();
  const facing0 = fig.facing;
  if (flick || !o.home) {
    // In front of him, at chest height: the first symbol where his hand is comfortable.
    const arm = armLen(s);
    const sh = shoulder(s);
    const x0 = placed.length ? placed[0].t.x() : 0;
    // Shoulder once he faces +x and stands (at the anchor): the line goes just below it, out in front, clear of his head.
    const shx = (fig.facing === 1 ? sh.x : 2 * fig.x() - sh.x) + ((o.anchorX ?? fig.x()) - fig.x());
    const shy = (o.keepY ? fig.y() : s.standY(STAND)) - fig.proportions.torso * Math.abs(fig.scale.y());
    row.node.position(new Vector2(shx + REACH * arm + 0.25 * size - x0, shy + 0.12 * arm + 0.1 * size));
  } else {
    row.node.position(home);
  }
  yield* drawMarks(s, marks, o);
  // He steps back to where he wrote from (unless he was meant to stay by the line).
  // ... and turns back the way he was facing.
  if (fig.facing !== facing0) s.spawn(fig.face(facing0, 0.12));
  if (!o.stay && Math.abs(X.get() - xBack) > 6) s.spawn(glideTo(s, xBack, Math.min(0.45, 0.2 + Math.abs(X.get() - xBack) / 900), X));
  if (!flick) {
    if (layer0 !== s.props) row.node.reparent(layer0);
    return;
  }

  // The flick: the hand snaps up and the line sails to its place.
  const p0 = row.node.position();
  const sh0 = fig.joints.rightShoulder();
  s.spawn(
    (function* () {
      yield* fig.pose({rightShoulder: sh0 - 50, rightElbow: -8}, FLICK * 0.35, easeOutCubic);
      yield* fig.pose({rightShoulder: STAND.rightShoulder!, rightElbow: STAND.rightElbow!, head: 0, torso: 0}, FLICK * 0.65, easeInOutSine);
    })(),
  );
  const t0 = s.time();
  yield* span(s, t0, t0 + FLICK, u => {
    row.node.position(Vector2.lerp(p0, home(), easeInOutCubic(u)));
    if (u > 0.15 && row.node.parent() !== layer0) row.node.reparent(layer0);
  });
  row.node.position(home);
}

/** Back to standing after writing without a flick. */
export function* putDown(s: TurnStage, d = 0.3): ThreadGenerator {
  const fig = s.spark.body;
  yield* all(fig.pose({...STAND}, d, easeInOutSine), fig.y(s.standY(STAND), d, easeInOutSine));
}
