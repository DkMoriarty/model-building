import {Circle, Line, Node, Rect, Txt} from '@motion-canvas/2d';
import {all, createSignal, easeInCubic, easeInOutCubic, easeInOutSine, easeInQuad, easeOutBack, easeOutCubic, easeOutQuad, SimpleSignal, ThreadGenerator, useLogger, Vector2, waitFor} from '@motion-canvas/core';
import {Pose} from '../../components/StickFigure';
import {smoke} from '../../first_light/components/Fx';
import {Typography} from '../../styles';
import {at, Cue, equation as EQ, flights, physics, syncTo} from '../cues';
import {checkHand, reachAt, SIT, STAND} from '../kit';
import {arcOf, C, camTo, flightAt, frameBoth, label, PX, showLabel, StarStage, STAR_GOLD, surf, worldOf} from '../world';
import {freezeHead, HOLD_STAR, lookAt, shake, SIT_PELVIS} from './tries';

/**
 * The equation that decides the whole film, as three heavy tiles that fall
 * out of the star's empty place and land on the ground ahead of Spark:
 *
 *     [ v ]  [ < ]  [ √(2GM/r) ]
 *
 * His speed against escape speed. While v is less, whatever he throws comes
 * back. Every number on the tiles is the number the flights obey: v is his
 * throw (the dial goes 5 → 9 m/s and no further, his arm's limit), the right
 * side is √(2GM/r) for the release point (19.0 for a throw from his raised
 * hand, 18.9 on tiptoe, read live from the star's height), and at the end
 * v_run + ω·r = 5.9 + 13.5 = 19.4 m/s beats 19.2 and the < turns into a >.
 */

const RED = '#ff5d5d';
const INK = '#e9ecf4';
const deg = (r: number) => (r * 180) / Math.PI;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export interface Equation {
  v: SimpleSignal<number, void>;
  rhs: SimpleSignal<number, void>;
  vColor: SimpleSignal<string, void>;
  /** 0: a red <, 1: a gold > (the tile turns over). */
  flip: SimpleSignal<number, void>;
  glow: SimpleSignal<number, void>;
  pulse: SimpleSignal<number, void>;
  knobAngle: SimpleSignal<number, void>;
  knob: Node;
  tiles: Record<'v' | 'cmp' | 'gm' | 'rhs', Node>;
  /** 1: the GM block is whole; 0: it has burst into its primes. */
  gmWhole: SimpleSignal<number, void>;
  gmPulse: SimpleSignal<number, void>;
  typed: SimpleSignal<number, void>;
  formula: Txt;
}

const EQS = new WeakMap<StarStage, Equation>();
export function eqOf(s: StarStage): Equation {
  return EQS.get(s)!;
}

/** Escape speed from a world point: √(2GM/r). */
export function vEscAt(p: Vector2): number {
  return Math.sqrt((2 * physics.GM) / (p.sub(C).magnitude / PX));
}

export function buildEquation(s: StarStage): Equation {
  const v = createSignal(physics.vThrow1) as unknown as SimpleSignal<number, void>;
  const rhs = createSignal(EQ.vEscThrow) as unknown as SimpleSignal<number, void>;
  const vColor = createSignal(INK) as unknown as SimpleSignal<string, void>;
  const flip = createSignal(0) as unknown as SimpleSignal<number, void>;
  const glow = createSignal(0) as unknown as SimpleSignal<number, void>;
  const pulse = createSignal(1) as unknown as SimpleSignal<number, void>;
  const knobAngle = createSignal(0) as unknown as SimpleSignal<number, void>;
  const typed = createSignal(0) as unknown as SimpleSignal<number, void>;

  const gmWhole = createSignal(1) as unknown as SimpleSignal<number, void>;
  const gmPulse = createSignal(1) as unknown as SimpleSignal<number, void>;
  const tile = (key: 'v' | 'cmp' | 'gm' | 'rhs') => {
    const T = EQ.tiles[key];
    const fl = flights[`tile_${key}`];
    const pos = () => flightAt(fl, s.time());
    const node = new Node({position: pos, rotation: () => deg(arcOf(pos()) / physics.R), opacity: () => (s.time() >= fl.t0 ? 1 : 0)});
    s.props.add(node);
    return {node, w: T.w * PX, h: T.h * PX};
  };

  // ---- [ v ]: a tile with a dial on a short stalk, and its value above.
  const tv = tile('v');
  const knob = new Node({position: [-tv.w / 2 + 18, -tv.h / 2 - 34]});
  tv.node.add([
    new Line({points: [[-tv.w / 2 + 18, -tv.h / 2], [-tv.w / 2 + 18, -tv.h / 2 - 34]], stroke: STAR_GOLD, lineWidth: 5}),
    new Rect({width: tv.w, height: tv.h, fill: '#1b2030', stroke: STAR_GOLD, lineWidth: 3, radius: 8}),
    new Txt({text: 'v', fill: STAR_GOLD, fontFamily: Typography.family, fontStyle: 'italic', fontWeight: 700, fontSize: 50, y: -4}),
    new Txt({text: () => `${v().toFixed(1)} m/s`, fill: () => vColor(), fontFamily: Typography.mono, fontSize: 34, x: 56, y: -tv.h / 2 - 84}),
    knob,
  ]);
  knob.add([
    new Circle({size: 30, fill: '#2a3146', stroke: STAR_GOLD, lineWidth: 3}),
    new Line({points: [[0, 0], [0, -12]], stroke: STAR_GOLD, lineWidth: 4, lineCap: 'round', rotation: () => knobAngle()}),
  ]);

  // ---- [ < ]: red while v is less; it turns over into a gold > when v wins.
  const tc = tile('cmp');
  const col = () => (flip() < 0.5 ? RED : STAR_GOLD);
  const face = new Node({scale: () => new Vector2(Math.cos(Math.PI * flip()), pulse())});
  face.add([
    new Rect({width: tc.w, height: tc.h, fill: '#1b2030', stroke: col, lineWidth: 3, radius: 8, shadowColor: col, shadowBlur: () => 4 + 34 * glow()}),
    new Txt({text: '<', fill: col, fontFamily: Typography.mono, fontWeight: 700, fontSize: 46, y: 2}),
  ]);
  tc.node.add(face);

  // ---- [ GM = 3920 ]: the planet's own number, a block of its own.
  const tg = tile('gm');
  tg.node.add(
    new Node({
      opacity: () => gmWhole(),
      scale: () => gmPulse(),
      children: [
        new Rect({width: tg.w, height: tg.h, fill: '#1b2030', stroke: STAR_GOLD, lineWidth: 3, radius: 6}),
        new Txt({text: `${EQ.gm}`, fill: STAR_GOLD, fontFamily: Typography.mono, fontWeight: 700, fontSize: 30, y: 2}),
        new Txt({text: 'GM', fill: INK, fontFamily: Typography.mono, fontSize: 22, y: -tg.h / 2 - 18}),
      ],
    }),
  );

  // ---- [ √(2GM/r) ]: the planet's side. Heavy.
  const tr = tile('rhs');
  tr.node.add([
    new Rect({width: tr.w, height: tr.h, fill: '#1b2030', stroke: STAR_GOLD, lineWidth: 3, radius: 8}),
    new Txt({text: '√(2GM/r)', fill: STAR_GOLD, fontFamily: Typography.mono, fontWeight: 700, fontSize: 36, y: 2}),
    new Txt({text: () => `${rhs().toFixed(1)} m/s`, fill: INK, fontFamily: Typography.mono, fontSize: 34, y: -tr.h / 2 - 48}),
  ]);

  // ---- the integral's graph sits behind the tiles (built later, drawn first).
  s.props.insert(intGraph(s), 0);

  // ---- the idea, typed above the tiles (screen space, so it stays legible).
  const formula = new Txt({
    text: () => EQ.formula.slice(0, Math.min(EQ.formula.length, Math.floor(typed()))),
    fill: STAR_GOLD,
    fontFamily: Typography.mono,
    fontSize: 36,
    opacity: 0,
  });
  formula.position(() => {
    const p = s.worldToScreen(surf(EQ.tiles.cmp.s, 1.55));
    return new Vector2(clamp(p.x, -960 + 96 + 380, 960 - 96 - 380), clamp(p.y, -540 + 120, 540 - 120));
  });
  s.hud.insert(formula, 0);

  const e: Equation = {v, rhs, vColor, flip, glow, pulse, knobAngle, knob, tiles: {v: tv.node, cmp: tc.node, gm: tg.node, rhs: tr.node}, gmWhole, gmPulse, typed, formula};
  EQS.set(s, e);
  return e;
}

/** The < says no: a red flash and a jolt. */
function* buzz(e: Equation): ThreadGenerator {
  yield* all(e.glow(1, 0.08), e.pulse(1.2, 0.08, easeOutCubic));
  yield* all(e.glow(0, 0.45), e.pulse(1, 0.3, easeInOutSine));
}

/** He looks at the equation after a try: still a red <. */
export function* eqNo(s: StarStage, cue: Cue): ThreadGenerator {
  yield* syncTo(cue, 0.3);
  yield* s.spark.body.pose({head: 28}, 0.3, easeInOutSine);
  s.spawn(buzz(eqOf(s)));
}

/** Set the numbers at a cue (a new throw: v and the right side for its release point). */
export function* eqSet(s: StarStage, cue: Cue, v: number, rhs: number): ThreadGenerator {
  yield* syncTo(cue, 0);
  const e = eqOf(s);
  e.v(v);
  e.rhs(rhs);
}

/** The lowest clearance (m) of Spark's feet over the v and < tiles. */
function clearance(s: StarStage): number {
  const fig = s.spark.body;
  let worst = Infinity;
  for (const foot of [fig.bones.leftFoot, fig.bones.rightFoot]) {
    const p = worldOf(s, foot);
    const h = p.sub(C).magnitude / PX - physics.R - 0.03; // the sole's stroke
    const a = arcOf(p);
    for (const k of ['v', 'cmp'] as const) {
      const T = EQ.tiles[k];
      if (Math.abs(a - T.s) < T.w / 2 + 0.04) worst = Math.min(worst, h - T.h);
    }
  }
  return worst;
}

const crouch = (): Pose => ({...HOLD_STAR, torso: 24, head: -4, leftHip: -44, leftKnee: 76, rightHip: -34, rightKnee: 70, leftShoulder: 40, leftElbow: -30});

/**
 * An angry leap over the v and < tiles: the pelvis flies the planned
 * ballistic hop (rise 0.75 m, the same flight time both ways), knees tucked;
 * the feet's clearance over the tiles is checked on every frame.
 */
function* leap(s: StarStage, cue: Cue, from: number, to: number): ThreadGenerator {
  const fig = s.spark.body;
  const CR = crouch();
  const yC = s.standY(CR);
  yield* syncTo(cue, 0.25);
  yield* all(fig.pose(CR, 0.25, easeInOutSine), fig.y(yC, 0.25, easeInOutSine));
  yield* syncTo(cue, 0);
  const t0 = at(cue);
  const {T, vy} = EQ.leap;
  const g = physics.g;
  const tt = () => clamp(s.time() - t0, 0, T);
  fig.x(() => (from + ((to - from) * tt()) / T) * PX);
  fig.y(() => yC - (vy * tt() - 0.5 * g * tt() * tt()) * PX);
  const TUCK: Pose = {...HOLD_STAR, torso: 16, head: -8, leftHip: -104, leftKnee: 124, rightHip: -86, rightKnee: 118, leftShoulder: -50, leftElbow: -40};
  s.spawn(fig.pose(TUCK, 0.12, easeOutCubic));
  let worst = Infinity;
  while (s.time() < t0 + T - 0.15) {
    const c = clearance(s);
    worst = Math.min(worst, c);
    yield;
  }
  const mid = worst;
  s.spawn(fig.pose(CR, 0.15, easeInOutSine));
  while (s.time() < t0 + T) {
    worst = Math.min(worst, clearance(s));
    yield;
  }
  fig.x(to * PX);
  fig.y(yC);
  if (worst < 0.02) useLogger().warn(`contact: leap from ${from.toFixed(2)} clears the tiles by only ${(worst * 100).toFixed(0)} cm (in the air ${(mid * 100).toFixed(0)} cm)`);
  s.spawn(shake(s, 4, 3));
  const yS = s.standY(HOLD_STAR);
  yield* all(fig.pose(HOLD_STAR, 0.3, easeInOutSine), fig.y(yS, 0.3, easeInOutSine));
}

/** 18 - 22 s. A glint in the empty ring; three tiles fall and land ahead of him. */
export function* eqDrop(s: StarStage): ThreadGenerator {
  const fig = s.spark.body;
  const e = eqOf(s);
  const head = () => worldOf(s, fig.bones.head);
  yield* syncTo('eqGlint', 0);
  const ring = new Circle({position: s.socket.position(), size: 20, stroke: STAR_GOLD, lineWidth: 3});
  s.sky.add(ring);
  s.spawn(all(ring.size(160, 0.8, easeOutCubic), ring.opacity(0, 0.8)));
  s.spawn(camTo(s, frameBoth(s, head, () => surf(EQ.tiles.rhs.s, 0.6), {pad: 230, maxZoom: 1.2}), 1.3));
  yield* fig.pose({head: -40, torso: -6}, 0.4, easeInOutCubic);
  for (const [i, k] of (['v', 'cmp', 'gm', 'rhs'] as const).entries()) {
    s.spawn(
      (function* () {
        yield* syncTo(`eqLand${i}` as Cue, 0);
        const T = EQ.tiles[k];
        s.spawn(shake(s, 4 + 3 * i, 4));
        s.spawn(smoke(s.fx, surf(T.s - T.w / 2, 0.05), 3));
        s.spawn(smoke(s.fx, surf(T.s + T.w / 2, 0.05), 3));
      })(),
    );
  }
  // He startles at the first thud and turns to look.
  yield* syncTo('eqLook', 0);
  yield* fig.pose({torso: -10, head: 10, leftShoulder: -30, leftElbow: -60}, 0.1, easeOutCubic);
  lookAt(s, () => surf(EQ.tiles.cmp.s, 0.4), 0.8, -62, 40);
  yield* fig.pose({torso: 4, leftShoulder: 12, leftElbow: -12}, 0.4, easeInOutSine);
  yield* syncTo('eqRed', 0);
  s.spawn(buzz(e));
  yield* syncTo('eqRead', 0);
  freezeHead(s);
}

/**
 * 26 - 37 s. He plays with the equation. The v dial: 5, 6, 7, 8, 9... and it
 * will not go to 10 (9 m/s is the hardest he can throw); it springs back.
 * The other parameter, r: up on his toes with the star held high, the right
 * side drops from 19.0 to 18.9. Hardly anything. A shrug; back to throw.
 */
export function* eqDial(s: StarStage): ThreadGenerator {
  const fig = s.spark.body;
  const e = eqOf(s);
  const yStand = s.standY(HOLD_STAR);
  yield* syncTo('toEq', 0);
  s.spawn(camTo(s, {cam: () => surf(7.1, 1.05), zoom: () => 1.3}, 1.3));
  yield* fig.walkTo(EQ.dial * PX, {steps: 3, arriveAt: at('arriveEq'), settle: false});
  const knob = () => worldOf(s, e.knob);
  const base: Pose = {...HOLD_STAR, torso: 24, head: 20, leftHip: -20, leftKnee: 26, rightHip: -6, rightKnee: 22, rightShoulder: 70, rightElbow: -20};
  const yB = s.standY(base);
  const GRAB = reachAt(s, yB, 'leftArm', knob(), base);
  yield* syncTo('grabDial', 0.35);
  yield* all(fig.pose(GRAB, 0.35, easeInOutSine), fig.y(yB, 0.35, easeInOutSine));
  checkHand(s, 'dial', 'leftFist', knob(), 10);
  for (let i = 0; i < 4; i++) {
    yield* syncTo(`dial${i}` as Cue, 0.14);
    yield* all(e.knobAngle(e.knobAngle() + 40, 0.14, easeOutCubic), fig.pose({leftElbow: GRAB.leftElbow! - 10, head: 16}, 0.14));
    e.v(e.v() + 1);
    s.spawn(fig.pose({leftElbow: GRAB.leftElbow!, head: 20}, 0.2));
  }
  // ---- ... 10? It won't turn. He leans into it.
  yield* syncTo('strain', 0);
  e.vColor(RED);
  for (let i = 0; i < 4; i++) {
    yield* all(e.knobAngle(160 + (i % 2 ? -4 : 4), 0.1), fig.pose({torso: base.torso! + (i % 2 ? 2 : 6), head: i % 2 ? 26 : 30}, 0.1));
  }
  // ---- it springs back; his hand flies off. He shakes it.
  yield* syncTo('snap', 0);
  e.vColor(INK);
  s.spawn(e.knobAngle(160, 0.3, easeOutBack));
  yield* all(fig.pose({...HOLD_STAR, torso: -6, head: 6, leftShoulder: 50, leftElbow: -20}, 0.15, easeOutCubic), fig.y(yStand, 0.15, easeOutCubic));
  for (let i = 0; i < 2; i++) {
    yield* fig.pose({leftShoulder: 30, leftElbow: -70}, 0.12, easeInOutSine);
    yield* fig.pose({leftShoulder: 40, leftElbow: -10}, 0.12, easeInOutSine);
  }
  // ---- the other parameter: r. The star held as high as he can, on tiptoe.
  yield* syncTo('tiptoe', 0);
  const TIP: Pose = {...STAND, torso: -4, head: -2, leftShoulder: 30, leftElbow: -30, rightShoulder: -176, rightElbow: -4};
  const yT = s.standY(TIP);
  yield* all(fig.pose(TIP, 0.4, easeInOutCubic), fig.y(yT, 0.4, easeInOutCubic));
  e.rhs(() => vEscAt(s.starPos()));
  lookAt(s, () => surf(EQ.tiles.rhs.s, 0.9), 0.7, -62, 40);
  // ---- a jump, the star held up: r grows by 0.4 m at the top (planned hop).
  yield* syncTo('rJump', 0);
  const tJ = at('rJump');
  const J = EQ.rJump;
  const tj = () => clamp(s.time() - tJ, 0, J.T);
  fig.y(() => yT - (J.vy * tj() - 0.5 * physics.g * tj() * tj()) * PX);
  yield* syncTo('rLand', 0);
  fig.y(yT);
  s.spawn(shake(s, 3, 3));
  yield* syncTo('tiptoeDown', 0);
  freezeHead(s);
  yield* waitFor(0.15);
  e.rhs(EQ.vEscThrow);
  yield* all(fig.pose(HOLD_STAR, 0.35, easeInOutSine), fig.y(yStand, 0.35, easeInOutSine));
  // ---- a shrug: try it anyway, at 9.
  yield* syncTo('shrug1', 0);
  yield* fig.pose({...HOLD_STAR, head: -8, torso: -4, leftShoulder: 40, leftElbow: -110}, 0.25, easeOutCubic);
  yield* fig.pose(HOLD_STAR, 0.4, easeInOutSine);
  yield* syncTo('back2', 0);
  s.spawn(camTo(s, {cam: () => surf(physics.spots.s2 + 1.6, 1.3), zoom: () => 1.2}, 1.2));
  yield* fig.walkTo(physics.spots.s2 * PX, {steps: 3, arriveAt: at('arriveBack2'), settle: false});
  yield* fig.face(1, 0.15);
}

// ============================================================ the integral's graph

interface Graph {
  node: Node;
  draw: SimpleSignal<number, void>;
  fillU: SimpleSignal<number, void>;
  /** The count shown: the area so far (m²/s²) and the r it reaches (m; Infinity at the end). */
  area: SimpleSignal<number, void>;
  rTo: SimpleSignal<number, void>;
  inf: SimpleSignal<number, void>;
  result: Txt;
  typed: SimpleSignal<number, void>;
}
const GRAPHS = new WeakMap<StarStage, Graph>();

const G_SCALE = 0.174; // metres of graph per m/s² of g
const G_W = 4.8; // the r axis: 4.8 m long, from r0 to 10 r0
const G_MID = 7.7; // arc of the graph's centre
const G_BASE = 1.25; // the axis floats 1.25 m up, above the tiles and their numbers

/** g = GM/r² from r0 out to 10 r0 along a 4.8 m axis, and the area under it. */
function intGraph(s: StarStage): Node {
  const draw = createSignal(0) as unknown as SimpleSignal<number, void>;
  const fillU = createSignal(0) as unknown as SimpleSignal<number, void>;
  const area = createSignal(0) as unknown as SimpleSignal<number, void>;
  const rTo = createSignal(EQ.r0) as unknown as SimpleSignal<number, void>;
  const inf = createSignal(0) as unknown as SimpleSignal<number, void>;
  const typed = createSignal(0) as unknown as SimpleSignal<number, void>;
  const at0 = surf(G_MID, G_BASE);
  const node = new Node({position: at0, rotation: deg(G_MID / physics.R), opacity: 0});
  const X = (u: number) => (-G_W / 2 + G_W * u) * PX;
  const r = (u: number) => EQ.r0 * (1 + 9 * u);
  const Y = (u: number) => -(physics.GM / (r(u) * r(u))) * G_SCALE * PX;
  const N = 80;
  const curve = Array.from({length: N + 1}, (_, i) => new Vector2(X(i / N), Y(i / N)));
  const fill = new Line({
    points: () => {
      const u1 = fillU();
      const n = Math.max(2, Math.ceil(N * u1));
      const top = Array.from({length: n + 1}, (_, i) => new Vector2(X((u1 * i) / n), Y((u1 * i) / n)));
      return [new Vector2(X(0), 0), ...top, new Vector2(X(u1), 0)];
    },
    closed: true,
    fill: withA(STAR_GOLD, 0.3),
    opacity: () => (fillU() > 0.001 ? 1 : 0),
  });
  const axisW = 3;
  node.add([
    fill,
    new Line({points: [[X(0), 0], [X(1) + 70, 0]], stroke: INK, lineWidth: axisW, endArrow: true, arrowSize: 12, end: () => draw()}),
    new Line({points: [[X(0), 0], [X(0), Y(0) - 30]], stroke: INK, lineWidth: axisW, endArrow: true, arrowSize: 12, end: () => draw()}),
    new Line({points: curve, stroke: STAR_GOLD, lineWidth: 5, end: () => draw()}),
    new Txt({text: 'g = GM/r²', fill: STAR_GOLD, fontFamily: Typography.mono, fontSize: 30, position: [X(0.2), Y(0) * 0.55], opacity: () => draw()}),
    new Txt({text: 'r', fill: INK, fontFamily: Typography.mono, fontStyle: 'italic', fontSize: 30, position: [X(1) + 70, 26], opacity: () => draw()}),
    new Txt({text: '… ∞', fill: () => (inf() > 0.5 ? STAR_GOLD : INK), fontFamily: Typography.mono, fontSize: 34, position: [X(1) + 140, -4], opacity: () => draw(), scale: () => 1 + 0.4 * inf()}),
    new Txt({
      text: () => `∫ g dr = ${area().toFixed(1)}`,
      fill: STAR_GOLD,
      fontFamily: Typography.mono,
      fontWeight: 700,
      fontSize: 34,
      position: [X(0.62), Y(0) + 20],
      opacity: () => (fillU() > 0.001 ? 1 : 0),
    }),
    new Txt({
      text: () => (rTo() === Infinity ? 'r → ∞' : `r = ${rTo() >= 10000 ? rTo().toExponential(0).replace('e+', '×10^') : rTo().toFixed(0)} m`),
      fill: INK,
      fontFamily: Typography.mono,
      fontSize: 26,
      position: [X(0.62), Y(0) + 62],
      opacity: () => (fillU() > 0.001 ? 1 : 0),
    }),
  ]);
  const result = new Txt({text: () => EQ.result.slice(0, Math.floor(typed())), fill: STAR_GOLD, fontFamily: Typography.mono, fontSize: 34, opacity: 0});
  result.position(() => {
    const p = s.worldToScreen(surf(G_MID, G_BASE + 2.45));
    return new Vector2(clamp(p.x, -960 + 96 + 420, 960 - 96 - 420), clamp(p.y, -540 + 110, 540 - 110));
  });
  s.hud.insert(result, 0);
  GRAPHS.set(s, {node, draw, fillU, area, rTo, inf, result, typed});
  return node;
}
function withA(hex: string, a: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}
const areaTo = (r: number) => physics.GM / EQ.r0 - (r === Infinity ? 0 : physics.GM / r);

// ============================================================ the quadratic panel

interface Panel {
  node: Node;
  typedQ: SimpleSignal<number, void>;
  plot: Node;
  ask: Txt[];
  askTyped: SimpleSignal<number, void>[];
  crack: SimpleSignal<number, void>;
}
const PANELS = new WeakMap<StarStage, Panel>();
const PANEL_POS = new Vector2(-960 + 96 + 300, -540 + 96 + 180);
const PT = 150; // plot px per second
const PH = 28; // plot px per metre

function buildPanel(s: StarStage): Panel {
  const typedQ = createSignal(0) as unknown as SimpleSignal<number, void>;
  const crack = createSignal(0) as unknown as SimpleSignal<number, void>;
  const node = new Node({position: PANEL_POS, opacity: 0});
  node.add(new Rect({width: 600, height: 360, fill: 'rgba(10,13,20,0.88)', stroke: '#3a4256', lineWidth: 2, radius: 12}));
  node.add(new Txt({text: 'QUADRATIC', fill: STAR_GOLD, fontFamily: Typography.family, fontWeight: 700, fontSize: 24, letterSpacing: 7, y: -150}));
  node.add(new Txt({text: () => EQ.quad.slice(0, Math.floor(typedQ())), fill: INK, fontFamily: Typography.mono, fontSize: 32, y: -108}));
  // The plot: t across (0 - 3.2 s), height up (0 - 6.6 m); the parabola dashed.
  const plot = new Node({position: [-250, 160]});
  const top = -EQ.quadTop * PH;
  const flat = (t: number) => physics.overhead[1] + physics.vThrow2 * t - 0.5 * physics.g * t * t;
  const T_end = (physics.vThrow2 + Math.sqrt(physics.vThrow2 ** 2 + 2 * physics.g * physics.overhead[1])) / physics.g;
  const para = Array.from({length: 61}, (_, i) => new Vector2((T_end * i * PT) / 60, -flat((T_end * i) / 60) * PH));
  const t2 = flights['throw2'];
  const C_ = C;
  const hOf = (p: [number, number]) => Math.hypot(p[0] - C_.x, p[1] - C_.y) / PX - physics.R;
  const trace = new Line({
    points: () => {
      const n = clamp(Math.round((s.time() - t2.t0) * 60), 0, t2.path.length - 1);
      const pts = [];
      for (let i = 0; i <= n; i += 2) pts.push(new Vector2((i / 60) * PT, -hOf(t2.path[i]) * PH));
      pts.push(new Vector2((n / 60) * PT, -hOf(t2.path[n]) * PH));
      return pts.length > 1 ? pts : [Vector2.zero, Vector2.zero];
    },
    stroke: STAR_GOLD,
    lineWidth: 4,
    opacity: () => (s.time() >= t2.t0 ? 1 : 0),
  });
  const half = (sgn: number) =>
    new Line({
      points: [[sgn > 0 ? 240 : 0, top], [sgn > 0 ? 480 : 240, top]],
      stroke: '#5a6378',
      lineWidth: 2,
      rotation: () => sgn * -22 * crack(),
      position: () => new Vector2(sgn * 14 * crack(), -12 * crack()),
    });
  plot.add([
    new Line({points: [[0, 0], [490, 0]], stroke: '#8a93a8', lineWidth: 2}),
    new Line({points: [[0, 0], [0, top]], stroke: '#8a93a8', lineWidth: 2}),
    half(-1),
    half(1),
    new Line({points: para, stroke: INK, lineWidth: 3, lineDash: [10, 8], opacity: 0.8}),
    new Line({points: [[0, -EQ.quadApex * PH], [480, -EQ.quadApex * PH]], stroke: INK, lineWidth: 1.5, lineDash: [4, 6], opacity: 0.5}),
    new Txt({text: `apex ${EQ.quadApex.toFixed(1)} m`, fill: INK, fontFamily: Typography.mono, fontSize: 20, position: [420, -EQ.quadApex * PH + 16], opacity: 0.8}),
    new Txt({text: 't', fill: '#8a93a8', fontFamily: Typography.mono, fontStyle: 'italic', fontSize: 22, position: [500, -12]}),
    new Txt({text: 'h', fill: '#8a93a8', fontFamily: Typography.mono, fontStyle: 'italic', fontSize: 22, position: [-14, top + 4]}),
    trace,
  ]);
  node.add(plot);
  const askTyped: SimpleSignal<number, void>[] = [];
  const ask = EQ.ask.map((line, i) => {
    const k = createSignal(0) as unknown as SimpleSignal<number, void>;
    askTyped.push(k);
    const t = new Txt({text: () => line.slice(0, Math.floor(k())), fill: i === EQ.ask.length - 1 ? STAR_GOLD : INK, fontFamily: Typography.mono, fontSize: 28, y: -55 + 48 * i});
    node.add(t);
    return t;
  });
  s.hud.insert(node, 0);
  const pnl = {node, typedQ, plot, ask, askTyped, crack};
  PANELS.set(s, pnl);
  return pnl;
}

/** The quadratic, typed before throw 2; the real flight traced over it, punching out through the top. */
export function* quadPanel(s: StarStage): ThreadGenerator {
  const P = buildPanel(s);
  yield* syncTo('quadIn', 0);
  yield* P.node.opacity(1, 0.3, easeOutCubic);
  yield* P.typedQ(EQ.quad.length + 0.999, EQ.quad.length / 16, t => t);
  yield* syncTo('quadPass', 0);
  s.spawn(all(P.node.scale(1.03, 0.08), P.node.scale(1, 0.2)));
  yield* syncTo('quadBurst', 0);
  yield* all(P.crack(1, 0.25, easeOutBack), P.node.position(PANEL_POS.add([6, -4]), 0.05));
  yield* P.node.position(PANEL_POS, 0.2, easeOutCubic);
}

/**
 * "So when does it get to the sky?" The quadratic for h = 100 m has no real
 * root: the discriminant is negative and the answer comes out imaginary.
 * The i jumps out of the answer and multiplies Spark by i, four times:
 * a quarter turn each (i, i² = −1, i³ = −i, i⁴ = 1), floating, see-through.
 */
export function* eqImaginary(s: StarStage): ThreadGenerator {
  const fig = s.spark.body;
  const P = PANELS.get(s)!;
  const yStand = s.standY(HOLD_STAR);
  yield* syncTo('quadAsk', 0);
  s.spawn(P.plot.opacity(0, 0.3));
  s.spawn(fig.pose({...HOLD_STAR, head: -18, torso: -4, leftShoulder: -20, leftElbow: -120}, 0.4, easeInOutSine));
  for (let i = 0; i < EQ.ask.length; i++) {
    const line = EQ.ask[i];
    yield* P.askTyped[i](line.length + 0.999, line.length / EQ.askCps, t => t);
    yield* waitFor(0.3);
  }
  yield* syncTo('iPop', 0);
  const last = P.ask[EQ.ask.length - 1];
  const src = PANEL_POS.add(last.position()).add([last.width() / 2 - 40, 0]);
  const TAGS = ['× i  =  i', '× i  =  i² = −1', '× i  =  i³ = −i', '× i  =  i⁴ = 1'];
  const LIFT = [0.25, 0.5, 0.25, 0];
  const chest = () => s.worldToScreen(worldOf(s, fig.bones.chest));
  freezeHead(s);
  s.spawn(fig.pose({...HOLD_STAR, head: -6, torso: -8, leftShoulder: -40, leftElbow: -60}, 0.2, easeOutCubic));
  for (let k = 0; k < 4; k++) {
    const i = new Txt({text: 'i', fill: STAR_GOLD, fontFamily: Typography.family, fontStyle: 'italic', fontWeight: 700, fontSize: 64, position: src, shadowColor: STAR_GOLD, shadowBlur: 18});
    s.hud.add(i);
    const u = createSignal(0);
    i.position(() => Vector2.lerp(src, chest(), easeInCubic(u())).add([0, -120 * Math.sin(Math.PI * u())]));
    i.rotation(() => 720 * u());
    yield* syncTo(`iHit${k}` as Cue, 0.5);
    yield* u(1, 0.5, t => t);
    i.remove();
    // a quarter turn counter-clockwise: multiplying by i
    s.spawn(shake(s, 5, 3));
    const tag = new Txt({text: TAGS[k], fill: STAR_GOLD, fontFamily: Typography.mono, fontSize: 32, opacity: 0});
    tag.position(() => chest().add([330, -60]));
    s.hud.add(tag);
    s.spawn(
      (function* () {
        yield* tag.opacity(1, 0.1);
        yield* waitFor(0.45);
        yield* tag.opacity(0, 0.2);
        tag.remove();
      })(),
    );
    yield* all(fig.rotation(-90 * (k + 1), 0.25, easeOutBack), fig.y(yStand - LIFT[k] * PX, 0.25, easeOutCubic), fig.opacity(k < 3 ? 0.5 : 1, 0.2));
  }
  yield* syncTo('iLand', 0);
  fig.rotation(0);
  s.spawn(shake(s, 5, 4));
  yield* all(fig.pose({...HOLD_STAR, leftKnee: 30, rightKnee: 26, torso: 14}, 0.08), fig.y(s.standY({...HOLD_STAR, leftKnee: 30, rightKnee: 26, torso: 14}), 0.08));
  yield* all(fig.pose(HOLD_STAR, 0.25, easeInOutSine), fig.y(yStand, 0.25, easeInOutSine));
  // ---- dizzy: the head goes round.
  yield* syncTo('dizzy', 0);
  for (let i = 0; i < 3; i++) {
    yield* fig.pose({head: 14, torso: 8}, 0.18, easeInOutSine);
    yield* fig.pose({head: -10, torso: -6}, 0.18, easeInOutSine);
  }
  yield* fig.pose(HOLD_STAR, 0.2);
}

// ============================================================ primes

/**
 * 52 - 66 s. He fights the equation. Leaps the tiles and kicks GM itself:
 * the 3920 block bursts into its primes, 2·2·2·2·5·7·7, hanging in a row.
 * A cheer. One 7 drops in front of him; he stamps on it to break it
 * further. It won't: a prime. Ow, hop, hop, hop. The primes fly home and
 * fuse back into 3920. Nothing changed. He leaps back.
 */
export function* eqFight(s: StarStage): ThreadGenerator {
  const fig = s.spark.body;
  const e = eqOf(s);
  const P = PANELS.get(s)!;
  yield* syncTo('walkF', 0);
  s.spawn(P.node.opacity(0, 0.4));
  s.spawn(camTo(s, {cam: () => surf(7.4, 1.25), zoom: () => 1.2}, 1.3));
  yield* fig.walkTo(EQ.takeoff * PX, {steps: 3, arriveAt: at('arriveF'), settle: false});
  yield* leap(s, 'hopGo', EQ.takeoff, EQ.leapTo);
  // ---- KICK the GM block.
  const G = EQ.tiles.gm;
  const face = G.s - G.w / 2;
  const yS = s.standY(HOLD_STAR);
  const WIND: Pose = {...HOLD_STAR, torso: -8, head: 6, rightHip: 36, rightKnee: 80, leftHip: -6, leftKnee: 10, leftShoulder: -30, leftElbow: -40};
  const KICK: Pose = reachAt(s, yS, 'rightLeg', surf(face, 0.18), {...HOLD_STAR, torso: -14, head: 4, leftHip: 4, leftKnee: 4, leftShoulder: 40, leftElbow: -20});
  yield* syncTo('kick', 0.32);
  yield* all(fig.pose(WIND, 0.24, easeOutCubic), fig.y(s.standY(WIND), 0.24, easeOutCubic));
  yield* all(fig.pose(KICK, 0.08, easeInCubic), fig.y(yS, 0.08, easeInCubic));
  const toe = worldOf(s, fig.bones.rightFoot).sub(surf(face, 0.18)).magnitude;
  if (toe > 12) useLogger().warn(`contact: kick misses the GM block by ${toe.toFixed(0)} px`);
  s.spawn(shake(s, 9, 6));
  s.spawn(smoke(s.fx, surf(G.s, 0.2), 6));
  // ---- the block bursts into its prime factors, hanging in a row.
  e.gmWhole(0);
  const home = surf(G.s, G.h / 2);
  const slot = (k: number) => surf(EQ.leapTo + 0.23 + (k - 5) * 0.3, EQ.pRowH);
  const cubes = EQ.primes.map((p, k) => {
    const n = new Node({position: home, rotation: deg(G.s / physics.R), scale: 0.4});
    n.add([
      new Rect({width: 42, height: 42, fill: '#1b2030', stroke: STAR_GOLD, lineWidth: 3, radius: 6}),
      new Txt({text: `${p}`, fill: STAR_GOLD, fontFamily: Typography.mono, fontWeight: 700, fontSize: 32, y: 1}),
    ]);
    s.props.add(n);
    return n;
  });
  const dots = new Txt({text: EQ.primes.join(' · ') + ` = ${EQ.gm}`, fill: INK, fontFamily: Typography.mono, fontSize: 32, opacity: 0});
  dots.position(() => s.worldToScreen(surf(EQ.leapTo + 0.23 - 0.3 * 2, EQ.pRowH + 0.45)));
  s.hud.insert(dots, 0);
  s.spawn(all(...cubes.map((c, k) => all(c.position(slot(k), 0.55, easeOutBack), c.scale(1, 0.4), c.rotation(deg(arcOf(slot(k)) / physics.R) + 360, 0.55)))));
  yield* all(fig.pose({...HOLD_STAR, torso: -8, head: -26, leftShoulder: 40, leftElbow: -20}, 0.25, easeOutCubic), fig.y(yS, 0.25));
  yield* syncTo('pRow', 0);
  s.spawn(dots.opacity(1, 0.3));
  // ---- broken! a cheer.
  yield* syncTo('cheer', 0);
  const CHEER: Pose = {...HOLD_STAR, torso: -10, head: -24, leftShoulder: -150, leftElbow: -20};
  yield* fig.pose(CHEER, 0.2, easeOutBack);
  for (let i = 0; i < 2; i++) {
    yield* fig.pose({leftShoulder: -120, leftElbow: -50}, 0.15, easeInOutSine);
    yield* fig.pose({leftShoulder: -150, leftElbow: -20}, 0.15, easeInOutSine);
  }
  yield* fig.pose(HOLD_STAR, 0.3, easeInOutSine);
  // ---- a 7 drops in front of him (free fall, 1.8 m).
  yield* syncTo('pDrop', 0);
  const seven = cubes[5];
  const from = slot(5);
  const t0 = at('pDrop');
  const sx = arcOf(from);
  seven.position(() => {
    const t = clamp(s.time() - t0, 0, EQ.pDropT);
    return surf(sx, EQ.pRowH - 0.5 * physics.g * t * t);
  });
  lookAt(s, () => seven.position(), 0.8, -62, 50);
  yield* syncTo('pLand', 0);
  seven.position(surf(sx, 0.1));
  s.spawn(shake(s, 3, 3));
  // ---- he stamps on it, to break it further. A prime won't break.
  const top = surf(sx, 0.2);
  const LIFT: Pose = {...HOLD_STAR, torso: 6, head: 30, rightHip: -70, rightKnee: 96, leftShoulder: 30, leftElbow: -40};
  const STAMP = reachAt(s, yS, 'rightLeg', top, {...HOLD_STAR, torso: 8, head: 30, leftShoulder: 30, leftElbow: -40});
  yield* syncTo('stomp', 0.4);
  freezeHead(s);
  yield* fig.pose(LIFT, 0.3, easeOutCubic);
  yield* fig.pose(STAMP, 0.1, easeInCubic);
  const miss = worldOf(s, fig.bones.rightFoot).sub(top).magnitude;
  if (miss > 12) useLogger().warn(`contact: the stamp misses the 7 by ${miss.toFixed(0)} px`);
  s.spawn(shake(s, 8, 5));
  // ---- ow: he holds his foot and hops (0.12 m hops: 0.31 s each).
  const OW: Pose = {...HOLD_STAR, torso: 22, head: 26, rightHip: -40, rightKnee: 110, leftHip: 2, leftKnee: 4, leftShoulder: -40, leftElbow: -50};
  const yOw = s.standY(OW);
  yield* all(fig.pose(OW, 0.12, easeOutCubic), fig.y(yOw, 0.12, easeOutCubic));
  const hopH = 0.12 * PX;
  for (let i = 0; i < 3; i++) {
    yield* syncTo(`hop${i}` as Cue, 0.3);
    s.spawn(fig.x(fig.x() - 0.025 * PX, 0.3));
    yield* fig.y(yOw - hopH, 0.15, easeOutQuad);
    yield* fig.y(yOw, 0.15, easeInQuad);
  }
  // ---- the primes fly home and fuse: still 3920.
  yield* syncTo('refuse', 0);
  s.spawn(dots.opacity(0, 0.3));
  s.spawn(all(fig.pose(HOLD_STAR, 0.4, easeInOutSine), fig.y(yS, 0.4, easeInOutSine)));
  yield* all(...cubes.map(c => all(c.position(home, 0.6, easeInCubic), c.scale(0.4, 0.6, easeInCubic))));
  yield* syncTo('fused', 0);
  for (const c of cubes) c.remove();
  e.gmWhole(1);
  s.spawn(all(e.gmPulse(1.25, 0.08), e.gmPulse(1, 0.3)));
  s.spawn(shake(s, 4, 3));
  yield* syncTo('lblPrime', 0);
  const lp = label(s, () => surf(G.s, 0.5), 'PRIMES', `${EQ.gm} = 2⁴ · 5 · 7²  ·  a prime won't break`, [0, -330]);
  s.spawn(showLabel(lp, 2.2));
  // ---- he slumps.
  yield* syncTo('slump', 0);
  yield* fig.pose({...HOLD_STAR, torso: 22, head: 34, leftShoulder: 14, leftElbow: -4}, 0.5, easeInOutSine);
  yield* syncTo('hopBack', 0.6);
  yield* all(fig.pose(HOLD_STAR, 0.3, easeInOutSine), fig.face(-1, 0.12));
  yield* leap(s, 'hopBack', fig.x() / PX, EQ.takeoff);
  yield* syncTo('walkBack', 0);
  s.spawn(camTo(s, {cam: () => surf(physics.spots.s2 + 1.4, 1.2), zoom: () => 1.25}, 1.2));
  yield* fig.walkTo(physics.spots.s2 * PX, {steps: 3, arriveAt: at('arriveB'), settle: false});
  yield* fig.face(1, 0.15);
}

// ============================================================ the series

const FRAC: Record<number, string> = {1: '1', 2: '½', 3: '⅓', 4: '¼', 5: '⅕', 6: '⅙', 7: '⅐', 8: '⅛', 9: '⅑', 10: '⅒'};

/**
 * 80 - 95 s. The low point; he toys with a series: 1 − ½ + ⅓ − ¼ + ⅕ − ⅙ …
 * = ln 2 = 0.693. He flicks one term along: the whole series rearranges
 * itself (two positives, one negative, forever) and the sum is 1.040. Another
 * flick: 0.347. Then he slaps at it and it goes everywhere: 1.243, 0.000,
 * 1.386, 0.144. Same numbers every time (Riemann). He sweeps them back to
 * 0.693 and backs away slowly.
 */
export function* eqSeries(s: StarStage): ThreadGenerator {
  const fig = s.spark.body;
  const SER = EQ.series;
  const x0 = physics.spots.ser + 0.18;
  const H = 1.05;
  const W = 0.36;
  const slotPos = (k: number) => surf(x0 + W * k + W / 2, H);
  const dens = [...new Set(SER.flatMap(p => p.terms.map(Math.abs)))].sort((a, b) => a - b);
  const vis = createSignal(0);
  const sum = createSignal(SER[0].sum);
  const flash = createSignal(0);
  const tiles = new Map<number, {node: Node; slot: SimpleSignal<number, void>}>();
  for (const d of dens) {
    const slot = createSignal(7) as unknown as SimpleSignal<number, void>;
    const sign = d === 1 ? '' : d % 2 ? '+' : '−';
    const col = d % 2 ? STAR_GOLD : '#7fd4ff';
    const n = new Node({
      position: () => slotPos(slot()),
      rotation: () => deg(arcOf(slotPos(slot())) / physics.R),
      opacity: () => vis() * clamp(6.2 - slot(), 0, 1),
    });
    n.add([
      new Rect({width: W * PX - 8, height: 48, fill: '#1b2030', stroke: col, lineWidth: 3, radius: 6}),
      new Txt({text: `${sign}${FRAC[d]}`, fill: col, fontFamily: Typography.mono, fontWeight: 700, fontSize: 30, y: 1}),
    ]);
    s.props.add(n);
    tiles.set(d, {node: n, slot});
  }
  const more = new Txt({text: '…', fill: INK, fontFamily: Typography.mono, fontSize: 34, position: () => slotPos(6.1), opacity: () => vis()});
  const read = new Txt({
    text: () => `Σ = ${sum().toFixed(3)}`,
    fill: () => (flash() > 0.5 ? '#ffffff' : STAR_GOLD),
    fontFamily: Typography.mono,
    fontWeight: 700,
    fontSize: () => 34 + 8 * flash(),
    position: () => surf(x0 + W * 3, H + 0.5),
    rotation: () => deg((x0 + W * 3) / physics.R),
    opacity: () => vis(),
  });
  s.props.add([more, read]);
  const arrange = (k: number, d: number): ThreadGenerator[] => {
    const terms = SER[k].terms.map(Math.abs);
    return dens.map(dd => {
      const t = tiles.get(dd)!;
      const i = terms.indexOf(dd);
      return t.slot(i >= 0 ? i : 7, d, easeInOutCubic);
    });
  };
  const show = function* (k: number) {
    s.spawn(sum(SER[k].sum, 0.3, easeOutCubic));
    yield* flash(1, 0.08);
    yield* flash(0, 0.3);
  };
  for (const [d, t] of tiles) {
    const i = SER[0].terms.map(Math.abs).indexOf(d);
    t.slot(i >= 0 ? i : 7);
  }
  const yS = s.standY(STAND);
  yield* syncTo('serIn', 0);
  s.spawn(camTo(s, {cam: () => surf(x0 + 0.9, 1.1), zoom: () => 1.45}, 1.0));
  yield* vis(1, 0.6, easeOutCubic);
  yield* fig.pose({...STAND, head: 12}, 0.4, easeInOutSine);
  // ---- flick 1: one term along; the series rearranges itself.
  const tile1 = slotPos(1);
  const REACH = reachAt(s, yS, 'rightArm', tile1, {...STAND, torso: 12, head: 14});
  const FLICK: Pose = {...REACH, rightShoulder: REACH.rightShoulder! - 18, rightElbow: -4, torso: 4};
  yield* syncTo('serFlick1', 0.4);
  yield* fig.pose(REACH, 0.4, easeInOutSine);
  checkHand(s, 'series tile', 'rightFist', tile1, 12);
  s.spawn(fig.pose(FLICK, 0.15, easeOutCubic));
  yield* all(...arrange(1, 0.6));
  yield* syncTo('serSum1', 0);
  s.spawn(show(1));
  // ---- a double take.
  yield* syncTo('serWow', 0);
  yield* fig.pose({...STAND, torso: -12, head: -18, leftShoulder: -40, leftElbow: -70, rightShoulder: -40, rightElbow: -70}, 0.12, easeOutCubic);
  yield* fig.pose({...STAND, torso: 6, head: 16}, 0.5, easeInOutSine);
  // ---- flick 2.
  yield* syncTo('serFlick2', 0.4);
  yield* fig.pose(REACH, 0.4, easeInOutSine);
  s.spawn(fig.pose(FLICK, 0.15, easeOutCubic));
  yield* all(...arrange(2, 0.6));
  yield* syncTo('serSum2', 0);
  s.spawn(show(2));
  // ---- chaos: he slaps at it and the sum goes everywhere.
  const SLAP_L = reachAt(s, yS, 'leftArm', slotPos(0.6), {...STAND, torso: 14, head: 10});
  for (let k = 0; k < 4; k++) {
    yield* syncTo(`serSlap${k}` as Cue, 0.12);
    const P0 = k % 2 ? SLAP_L : REACH;
    yield* fig.pose({...P0, torso: 14, head: 10}, 0.12, easeOutCubic);
    s.spawn(all(...arrange(3 + k, 0.25)));
    s.spawn(show(3 + k));
    s.spawn(shake(s, 3, 2));
  }
  // ---- he sweeps it all back: ln 2. Then backs away, slowly.
  yield* syncTo('serReset', 0.3);
  yield* fig.pose({...STAND, torso: 20, head: 14, leftShoulder: -80, leftElbow: -10, rightShoulder: -80, rightElbow: -10}, 0.3, easeInOutSine);
  s.spawn(all(...arrange(SER.length - 1, 0.4)));
  s.spawn(show(SER.length - 1));
  yield* syncTo('lblRiemann', 0);
  const lr = label(s, () => slotPos(3), 'RIEMANN', 'same terms, new order: any sum you like', [0, -220]);
  s.spawn(showLabel(lr, 2.4));
  yield* fig.pose({...STAND, torso: -6, head: 6}, 0.4, easeInOutSine);
  yield* syncTo('serBack', 0);
  yield* fig.walkTo((physics.spots.ser - 0.45) * PX, {mode: 'backward', steps: 2, duration: 1.4, settle: false});
  yield* syncTo('walk3', 0.3);
  yield* vis(0, 0.3);
}

// ============================================================ the integral

/**
 * 113 - 133 s. Hit from behind, in front of the equation. A graph: the pull
 * of his world, g = GM/r², from the release radius out forever. He runs on
 * the spot and every step paints more area under it (∫ g dr). It grows...
 * slows... he runs faster and faster, r → 300, 1000, 10⁴, 10⁵ m... and it
 * stops at 183.6. Infinitely long, finite area: so ½v² = 183.6, v = 19.2,
 * and running + slinging gives 19.4. The < turns over into a gold >.
 */
export function* eqBreakthrough(s: StarStage): ThreadGenerator {
  const fig = s.spark.body;
  const e = eqOf(s);
  const g = GRAPHS.get(s)!;
  const yStand = s.standY(STAND);
  yield* syncTo('eqStare', 0);
  s.spawn(camTo(s, {cam: () => surf(7.4, 1.8), zoom: () => 1.15}, 1.2));
  yield* fig.pose({...STAND, head: 20, torso: 6}, 0.5, easeInOutSine);
  yield* syncTo('intIn', 0);
  g.node.opacity(1);
  s.spawn(fig.pose({...STAND, head: -10, torso: -2}, 0.5, easeInOutSine));
  yield* g.draw(1, 1.2, easeInOutCubic);
  // ---- he runs on the spot; every step paints more area.
  const A: Pose = {...STAND, torso: 12, head: -6, leftHip: -64, leftKnee: 80, rightHip: 8, rightKnee: 6, leftShoulder: 40, leftElbow: -80, rightShoulder: -60, rightElbow: -80};
  const B: Pose = {...STAND, torso: 12, head: -6, rightHip: -64, rightKnee: 80, leftHip: 8, leftKnee: 6, rightShoulder: 40, rightElbow: -80, leftShoulder: -60, leftElbow: -80};
  g.area(() => areaTo(g.rTo()));
  g.rTo(() => EQ.r0 * (1 + 9 * g.fillU()));
  for (let i = 0; i < 6; i++) {
    const P = i % 2 ? B : A;
    yield* syncTo(at('intRun') + 0.2 * i, 0.2);
    s.spawn(g.fillU((i + 1) / 6, 0.2, easeOutCubic));
    yield* all(fig.pose(P, 0.2, easeInOutSine), fig.y(s.standY(P), 0.2, easeInOutSine));
  }
  // ---- faster, faster: the curve goes on forever... the count hardly moves.
  const fA: Pose = {...A, torso: 20};
  const fB: Pose = {...B, torso: 20};
  const tail = EQ.tail;
  for (let i = 0; i < 10; i++) {
    const P = i % 2 ? fB : fA;
    yield* syncTo(at('intTail') + 0.12 * i, 0.12);
    if (i % 2 === 0 && i / 2 < tail.length) g.rTo(tail[i / 2]);
    yield* all(fig.pose(P, 0.12, easeInOutSine), fig.y(s.standY(P), 0.12, easeInOutSine));
  }
  // ---- it stops: 183.6. He stops too, hands on knees.
  yield* syncTo('intStall', 0);
  g.rTo(Infinity);
  s.spawn(all(g.inf(1, 0.2, easeOutBack)));
  const PANT: Pose = {...STAND, torso: 40, head: -20, leftHip: -30, leftKnee: 36, rightHip: -20, rightKnee: 30, leftShoulder: -40, leftElbow: -10, rightShoulder: -50, rightElbow: -10};
  yield* all(fig.pose(PANT, 0.3, easeOutCubic), fig.y(s.standY(PANT), 0.3, easeOutCubic));
  for (let i = 0; i < 1; i++) {
    yield* fig.pose({torso: 44}, 0.2, easeInOutSine);
    yield* fig.pose({torso: 38}, 0.2, easeInOutSine);
  }
  // ---- the area is the speed he needs: ½v² = GM/r.
  yield* syncTo('intResult', 0);
  s.spawn(all(fig.pose({...STAND, head: -20, torso: -2}, 0.4, easeInOutSine), fig.y(yStand, 0.4, easeInOutSine)));
  g.result.opacity(1);
  yield* g.typed(EQ.result.length + 0.999, EQ.result.length / EQ.typeCps, t => t);
  yield* syncTo('lblIntegral', 0);
  const li = label(s, () => surf(5.2, 2.6), 'INTEGRAL', `∫ GM/r² dr, r₀ → ∞  =  GM/r₀ = ${EQ.area.toFixed(1)}: endless, but finite`, [0, -160]);
  s.spawn(showLabel(li, 2.4));
  e.rhs(physics.vEsc);
  // ---- then back along his world: running AND slinging.
  yield* syncTo('lookBack', 0);
  s.spawn(all(g.node.opacity(0, 0.5), g.result.opacity(0, 0.5)));
  yield* fig.face(-1, 0.15);
  yield* fig.pose({head: -12, torso: -2, rightShoulder: -150, rightElbow: -30}, 0.4, easeInOutSine);
  for (let i = 0; i < 1; i++) {
    yield* fig.pose({rightShoulder: -60, rightElbow: -90}, 0.15);
    yield* fig.pose({rightShoulder: -150, rightElbow: -30}, 0.15);
  }
  // ---- the equation agrees with him, one character at a time.
  yield* syncTo('eqType', 0.35);
  yield* fig.face(1, 0.15);
  yield* fig.pose({...STAND, head: -16, torso: -2}, 0.2, easeInOutSine);
  e.formula.opacity(1);
  yield* e.typed(EQ.formula.length + 0.999, EQ.formula.length / EQ.typeCps, t => t);
  yield* syncTo('eqFlip', 0);
  e.v(physics.vEscape);
  e.vColor(STAR_GOLD);
  s.spawn(all(e.glow(1, 0.15), e.flip(1, 0.3, easeInOutCubic)));
  yield* fig.pose({head: 20, torso: 4}, 0.3, easeInOutSine);
  s.spawn(e.glow(0.4, 1.0));
  // ---- YES.
  yield* syncTo('fist', 0);
  const FIST: Pose = {...STAND, torso: -8, head: -14, rightShoulder: -150, rightElbow: -100, leftShoulder: 20, leftElbow: -60};
  yield* fig.pose(FIST, 0.15, easeOutBack);
  for (let i = 0; i < 2; i++) {
    yield* fig.pose({rightShoulder: -110, rightElbow: -120}, 0.14, easeInOutSine);
    yield* fig.pose({rightShoulder: -150, rightElbow: -100}, 0.14, easeInOutSine);
  }
  yield* fig.pose(STAND, 0.3, easeInOutSine);
  yield* syncTo('jog1', 0);
  s.spawn(e.formula.opacity(0, 0.6));
}
