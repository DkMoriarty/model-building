import {Circle, Line, Node, Rect, Txt} from '@motion-canvas/2d';
import {all, createSignal, easeInCubic, easeInOutCubic, easeInOutSine, easeInQuad, easeOutBack, easeOutCubic, easeOutQuad, SimpleSignal, ThreadGenerator, useLogger, Vector2, waitFor} from '@motion-canvas/core';
import {Pose} from '../../components/StickFigure';
import {smoke} from '../../first_light/components/Fx';
import {Typography} from '../../styles';
import {at, Cue, equation as EQ, flights, physics, syncTo} from '../cues';
import {checkHand, reachAt, SIT, STAND} from '../kit';
import {arcOf, C, camTo, flightAt, frameBoth, PX, StarStage, STAR_GOLD, surf, worldOf} from '../world';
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
  tiles: Record<'v' | 'cmp' | 'rhs', Node>;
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

  const tile = (key: 'v' | 'cmp' | 'rhs') => {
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

  // ---- [ √(2GM/r) ]: the planet's side. Heavy.
  const tr = tile('rhs');
  tr.node.add([
    new Rect({width: tr.w, height: tr.h, fill: '#1b2030', stroke: STAR_GOLD, lineWidth: 3, radius: 8}),
    new Txt({text: '√(2GM/r)', fill: STAR_GOLD, fontFamily: Typography.mono, fontWeight: 700, fontSize: 36, y: 2}),
    new Txt({text: () => `${rhs().toFixed(1)} m/s`, fill: INK, fontFamily: Typography.mono, fontSize: 34, y: -tr.h / 2 - 48}),
  ]);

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

  const e: Equation = {v, rhs, vColor, flip, glow, pulse, knobAngle, knob, tiles: {v: tv.node, cmp: tc.node, rhs: tr.node}, typed, formula};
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
  for (const [i, k] of (['v', 'cmp', 'rhs'] as const).entries()) {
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

/**
 * 43 - 57 s. Caught at 9 m/s... and the < is still red. He deflates, then
 * fights it: leaps the tiles and kicks the planet's side (it doesn't move;
 * he hops, holding his foot), shoves it (it pushes back just as hard, and
 * he skids back onto his bottom), and leaps back.
 */
export function* eqFight(s: StarStage): ThreadGenerator {
  const fig = s.spark.body;
  const e = eqOf(s);
  yield* syncTo('eqNo2', 0.3);
  yield* fig.pose({...HOLD_STAR, head: 26, torso: 6}, 0.3, easeInOutSine);
  s.spawn(buzz(e));
  yield* syncTo('deflate', 0);
  yield* fig.pose({...HOLD_STAR, torso: 20, head: 32, leftShoulder: 16, leftElbow: -4, rightShoulder: -40, rightElbow: -50}, 0.5, easeInOutSine);
  yield* fig.pose(HOLD_STAR, 0.3, easeInOutSine);

  yield* syncTo('walkF', 0);
  s.spawn(camTo(s, {cam: () => surf(7.3, 1.0), zoom: () => 1.25}, 1.3));
  yield* fig.walkTo(EQ.takeoff * PX, {steps: 3, arriveAt: at('arriveF'), settle: false});
  yield* leap(s, 'hopGo', EQ.takeoff, EQ.leapTo);
  // ---- KICK the planet's side.
  const R_ = EQ.tiles.rhs;
  const face = R_.s - R_.w / 2;
  const yS = s.standY(HOLD_STAR);
  const WIND: Pose = {...HOLD_STAR, torso: -8, head: 6, rightHip: 36, rightKnee: 80, leftHip: -6, leftKnee: 10, leftShoulder: -30, leftElbow: -40};
  const KICK: Pose = reachAt(s, yS, 'rightLeg', surf(face, 0.28), {...HOLD_STAR, torso: -14, head: 4, leftHip: 4, leftKnee: 4, leftShoulder: 40, leftElbow: -20});
  yield* syncTo('kick', 0.32);
  yield* all(fig.pose(WIND, 0.24, easeOutCubic), fig.y(s.standY(WIND), 0.24, easeOutCubic));
  yield* all(fig.pose(KICK, 0.08, easeInCubic), fig.y(yS, 0.08, easeInCubic));
  const toe = worldOf(s, fig.bones.rightFoot).sub(surf(face, 0.28)).magnitude;
  if (toe > 12) useLogger().warn(`contact: kick misses the block by ${toe.toFixed(0)} px`);
  s.spawn(shake(s, 8, 5));
  s.spawn(smoke(s.fx, surf(face, 0.28), 4));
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
  // ---- SHOVE: hands on the block, push...
  const PUSHB: Pose = {...HOLD_STAR, torso: 34, head: 4, leftHip: 6, leftKnee: 10, rightHip: 28, rightKnee: 8};
  const yP = s.standY(PUSHB);
  const PUSH = reachAt(s, yP, 'leftArm', surf(face, 0.5), PUSHB);
  yield* syncTo('shove', 0.35);
  yield* all(fig.pose(PUSH, 0.35, easeInOutSine), fig.y(yP, 0.35, easeInOutSine));
  checkHand(s, 'shove', 'leftFist', surf(face, 0.5), 10);
  for (let i = 0; i < 5; i++) yield* fig.pose({torso: PUSH.torso! + (i % 2 ? 0 : 3), head: i % 2 ? 4 : -2}, 0.2, easeInOutSine);
  // ---- ...and the block pushes back just as hard: he skids back and sits down.
  yield* syncTo('slip', 0);
  yield* all(fig.x(fig.x() - 0.15 * PX, 0.28, easeOutCubic), fig.pose({...SIT, torso: -10, head: -6, leftShoulder: 30, leftElbow: -60, rightShoulder: -62, rightElbow: -64}, 0.28, easeInCubic), fig.y(SIT_PELVIS, 0.28, easeInCubic));
  s.spawn(shake(s, 8, 5));
  yield* syncTo('standF', 0);
  yield* all(fig.pose(HOLD_STAR, 0.5, easeInOutSine), fig.y(yS, 0.5, easeInOutSine));
  yield* fig.face(-1, 0.12);
  yield* leap(s, 'hopBack', fig.x() / PX, EQ.takeoff);
  yield* syncTo('walkBack', 0);
  s.spawn(camTo(s, {cam: () => surf(physics.spots.s2 + 1.4, 1.2), zoom: () => 1.25}, 1.2));
  yield* fig.walkTo(physics.spots.s2 * PX, {steps: 3, arriveAt: at('arriveB'), settle: false});
  yield* fig.face(1, 0.15);
}

/**
 * 92 - 101 s. Hit from behind, in front of the equation. He looks at it,
 * then back along his world, and runs on the spot: running AND slinging.
 * The idea types itself above the tiles, v = v_run + ω·r = 5.9 + 13.5 =
 * 19.4, and the < turns over into a gold >.
 */
export function* eqBreakthrough(s: StarStage): ThreadGenerator {
  const fig = s.spark.body;
  const e = eqOf(s);
  const yStand = s.standY(STAND);
  yield* syncTo('eqStare', 0);
  s.spawn(camTo(s, {cam: () => surf(6.9, 1.0), zoom: () => 1.15}, 1.2));
  yield* fig.pose({...STAND, head: 24, torso: 6}, 0.5, easeInOutSine);
  yield* syncTo('lookBack', 0);
  yield* fig.face(-1, 0.15);
  yield* fig.pose({head: -12, torso: -2}, 0.4, easeInOutSine);
  // ---- he runs on the spot, swinging an arm round like the sling.
  const A: Pose = {...STAND, torso: 12, head: -6, leftHip: -64, leftKnee: 80, rightHip: 8, rightKnee: 6, leftShoulder: 40, leftElbow: -80, rightShoulder: -60, rightElbow: -80};
  const B: Pose = {...STAND, torso: 12, head: -6, rightHip: -64, rightKnee: 80, leftHip: 8, leftKnee: 6, rightShoulder: 40, rightElbow: -80, leftShoulder: -60, leftElbow: -80};
  for (let i = 0; i < 6; i++) {
    const P = i % 2 ? B : A;
    yield* syncTo(at('mime') + 0.2 * i, 0.2); // a foot lands on every thud
    yield* all(fig.pose(P, 0.2, easeInOutSine), fig.y(s.standY(P), 0.2, easeInOutSine));
  }
  yield* all(fig.pose(STAND, 0.2, easeInOutSine), fig.y(yStand, 0.2, easeInOutSine));
  // ---- the equation agrees with him, one character at a time.
  yield* syncTo('eqType', 0.35);
  yield* fig.face(1, 0.15);
  yield* fig.pose({head: -16, torso: -2}, 0.2, easeInOutSine);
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
