import {Line, Node, Txt} from '@motion-canvas/2d';
import {createSignal, easeInOutCubic, ThreadGenerator, Vector2, waitFor} from '@motion-canvas/core';
import {glyph, INK, MATH_FONT} from '../../components/maths';
import {Pose} from '../../components/StickFigure';
import {Sig, TurnStage} from '../world';

/**
 * Shared moves for acts II-V. A "turner" spins Spark about a pivot (his middle),
 * which is how multiplying by i shows on screen: a quarter turn per touch.
 */
export interface Turner {
  ang: Sig;
  px: Sig;
  py: Sig;
  bind(pivot: Vector2): void;
  release(): void;
}
export function turner(s: TurnStage): Turner {
  const fig = s.spark.body;
  const ang = createSignal(0);
  const px = createSignal(0);
  const py = createSignal(0);
  let rel = Vector2.zero;
  return {
    ang,
    px,
    py,
    bind(pivot: Vector2) {
      px(pivot.x);
      py(pivot.y);
      ang(0);
      fig.rotation(0);
      rel = fig.position().sub(pivot);
      fig.rotation(() => ang());
      fig.position(() => new Vector2(px(), py()).add(rel.rotate(ang())));
    },
    release() {
      fig.position(fig.position());
      fig.rotation(fig.rotation());
    },
  };
}

/** Lying flat: limbs along the body. */
export const LIE: Pose = {torso: 0, head: 0, leftHip: 4, leftKnee: 6, rightHip: -4, rightKnee: 6, leftShoulder: 8, leftElbow: -6, rightShoulder: -8, rightElbow: -8};
/** Hanging by both hands overhead. */
export const HANG: Pose = {torso: 0, head: -10, leftHip: 8, leftKnee: 14, rightHip: -6, rightKnee: 20, leftShoulder: -176, leftElbow: -4, rightShoulder: -172, rightElbow: -6};
/** A bow from the waist (he faces his audience). */
export const BOW: Pose = {torso: 62, head: 20, leftHip: -10, leftKnee: 6, rightHip: -14, rightKnee: 6, leftShoulder: 40, leftElbow: -20, rightShoulder: -60, rightElbow: -40};

/** A left-aligned line of maths, typed one key at a time (key ticks at k/cps in the timeline). */
export function leftText(parent: Node, x: number, y: number, size: number): Txt {
  const t = new Txt({text: '', x, y, fontSize: size, fill: INK, fontFamily: MATH_FONT, offset: [-1, 0]});
  parent.add(t);
  return t;
}

/** A composite "e^{...}" glyph: a big e with a small raised exponent. */
export function ePow(exp: string, size = 150): {node: Node; e: Txt; x: Txt} {
  const node = new Node({});
  const e = glyph('e', size, INK, {fontStyle: 'italic'}) as Txt;
  const x = glyph(exp, size * 0.5, INK, {x: size * 0.42, y: -size * 0.42, offset: [-1, 0], fontStyle: 'italic'}) as Txt;
  node.add([e, x]);
  return {node, e, x};
}

/** A thin arc around a pivot from a0 to a1 (degrees, screen rotation), drawn then faded: the trace of a turn. */
export function* arcTrace(s: TurnStage, c: Vector2, r: number, a0: number, a1: number, d: number): ThreadGenerator {
  const k = createSignal(0);
  const arc = new Line({
    points: () => {
      const pts: Vector2[] = [];
      const n = 24;
      for (let j = 0; j <= n; j++) {
        const a = ((a0 + (a1 - a0) * k() * (j / n) - 90) * Math.PI) / 180;
        pts.push(c.add(new Vector2(Math.cos(a) * r, Math.sin(a) * r)));
      }
      return pts;
    },
    stroke: '#9a9a9a',
    lineWidth: 4,
    lineCap: 'round',
    endArrow: true,
    arrowSize: 14,
  });
  s.fx.add(arc);
  yield* k(1, d, easeInOutCubic);
  yield* waitFor(0.3);
  yield* arc.opacity(0, 0.4);
  arc.remove();
}
