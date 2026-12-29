import {Circle, Node} from '@motion-canvas/2d';
import {all, chain, createSignal, easeInCubic, easeInOutCubic, easeInOutSine, easeInQuad, easeOutCubic, ThreadGenerator, useTime, Vector2, waitFor} from '@motion-canvas/core';
import {Pose} from '../../components/StickFigure';
import {camY, gait, setBody, SOLE, toBody, v2} from '../../first_angle/parts';
import {chips, shakeFx} from '../../first_turn/acts/fx';
import {BOW} from '../../first_turn/acts/kit';
import {CHEER, CROUCH, FLOOR, LAUGH, RECOIL, SIT, STAND, THINK, TurnStage} from '../../first_turn/world';
import {at, Cue, SIDES, syncTo, world as W} from '../cues';
import {apo, cut, drive, fly, Foe, HR, left, lob, LW, mean, nearest, pol, Pts, reg, rolled, side, sit, slash, sprint, tipNode, hopTo, Pip, turnFor} from '../foe';
import {burst, confetti} from '../live';
import {chase, FL, Kit, R3, TEAL, X3, XW} from './duel';

/** Beat 4 to the end: every corner he chops off gives it another side. */
const R4 = 163;
const R5 = 128;
const RC = 112;
const KARATE: Pose = {...STAND, torso: 4, head: -2, leftHip: 34, leftKnee: 24, rightHip: -44, rightKnee: 40, leftShoulder: 20, leftElbow: -96, rightShoulder: -84, rightElbow: -26};

export function* chopAct(s: TurnStage, k: Kit, foe: Foe, tip4: Pip): ThreadGenerator {
  const wedge = tip4.node;
  const {fig, yS, yC, pz, cam, hit, face, fist, skull, tossed, up, laugh, sore} = k;

  // ================================================= 3 sides: nothing bends
  const wall = (h: number) => v2(X3 - 115 + h / Math.sqrt(3) - LW * 0.55, FLOOR - h);
  cam(X3 - 60, 1.7, 0.4);
  for (const [i, c] of (['punch', 'punch2'] as Cue[]).entries()) {
    const p = wall(134 - 24 * i);
    const limb = i ? 'lh' : 'rh';
    yield* syncTo(c, 0.24);
    yield* pz({torso: -12, rightShoulder: i ? -60 : 50, rightElbow: -100, leftShoulder: i ? 50 : -60, leftElbow: -100, leftHip: 20, rightHip: -20}, 0.15);
    yield* toBody(s, {x: p.x - 90, y: yS, base: {torso: 18, head: -4, leftHip: 26, rightHip: -30, rightKnee: 18}, [limb]: p}, left(c), easeInCubic);
    hit(p, 10, 70);
    // The hand swells with the pain of it.
    s.spawn(chain(fig.pose({...STAND, torso: -14, head: -24, rightShoulder: i ? 20 : -120, leftShoulder: i ? -120 : 20, rightElbow: -60, leftElbow: -60}, 0.07), fig.pose({rightElbow: -20, leftElbow: -20}, 0.05), fig.pose({rightElbow: -80, leftElbow: -80}, 0.05)));
    yield* waitFor(0.14);
  }
  // Use your head.
  yield* syncTo('butt2', 0.36);
  yield* all(fig.pose({...STAND, torso: -30, head: -20, leftShoulder: 50, rightShoulder: 40, leftHip: 26, rightHip: -26}, 0.22), fig.x(X3 - 210, 0.22));
  yield* all(fig.pose({...STAND, torso: 46, head: 6, leftShoulder: 70, rightShoulder: 70, leftHip: 40, rightHip: -20}, left('butt2'), easeInCubic), fig.x(X3 - 166, left('butt2'), easeInCubic));
  hit(skull().add(v2(36, 10)), 22, 110);
  yield* syncTo('dizzy', 0);
  s.spawn(fig.x(X3 - 200, 0.2));
  s.spawn(
    (function* () {
      for (let i = 0; i < 4; i++) yield* pz({torso: i % 2 ? 12 : -14, head: i % 2 ? 20 : -20, leftHip: i % 2 ? 14 : -4, rightHip: i % 2 ? -14 : 6}, 0.15);
    })(),
  );
  yield* syncTo('smirk', 0);
  s.spawn(foe.giggle(0.4));
  // It falls on his toe.
  let th = 0;
  const tumble = function* (n: number, r: number, x0: number, c: Cue, steps: number): ThreadGenerator {
    const a = th;
    yield* drive(c, u => {
      th = a + steps * (360 / n) * u * u;
      foe.roll(n, r, x0, th);
    });
    s.spawn(shakeFx(s, 14, 0.25));
  };
  yield* syncTo('tm1', 0.36);
  s.spawn(pz({head: -20, torso: -8}, 0.1));
  s.spawn(fig.x(X3 - 366, 0.34, easeInOutCubic));
  yield* tumble(3, R3, X3, 'tm1', -1);
  hit(v2(X3 - 342, FLOOR), 16, 70);
  cam(() => fig.x() + 130, 1.55, 0.35);
  yield* fig.pose({...STAND, torso: 22, head: 14, rightHip: -88, rightKnee: 112, rightShoulder: -52, rightElbow: -34, leftShoulder: -44, leftElbow: -40}, 0.06);
  for (const c of ['ow1', 'ow2'] as Cue[]) {
    const x0 = fig.x();
    yield* drive(c, u => fig.position(v2(x0 - 60 * u, yS - 34 * 4 * u * (1 - u))));
  }
  for (const c of ['tm2', 'tm3'] as Cue[]) {
    s.spawn(sprintBack(k, fig.x() - 215, c));
    yield* tumble(3, R3, X3, c, -1);
  }
  const T0 = rolled(3, R3, X3, th).c;
  // Breathe.
  yield* syncTo('zen', 0);
  const XZ = T0.x - 215;
  s.spawn(all(fig.x(XZ, 0.15), fig.y(yS + 22, 0.2)));
  s.spawn(fig.pose(KARATE, 0.2, easeOutCubic));
  cam(T0.x - 60, 1.6, 0.4);
  yield* waitFor(0.2);
  /** Leap and bring the edge of the hand down on a corner. */
  const chop = function* (c: Cue, dir: 1 | -1, target: Vector2, xLand: number, high = 60): ThreadGenerator {
    const T = left(c);
    const x0 = fig.x();
    const xh = target.x - dir * 74;
    s.spawn(fig.pose({...STAND, torso: -14, head: -4, rightShoulder: -178, rightElbow: -16, leftShoulder: 40, leftElbow: -70, leftHip: 20, rightHip: -60, rightKnee: 90}, T * 0.6));
    const y0 = fig.y();
    const yh = Math.min(yS, target.y + 150);
    yield* drive(T * 0.72, u => fig.position(v2(x0 + (xh - x0) * u * 0.8, y0 + (yh - high - y0) * easeOutCubic(u))));
    yield* toBody(s, {x: xh, y: yh, base: {torso: 26, head: 8, leftShoulder: 60, leftHip: 30, leftKnee: 40, rightHip: -30, rightKnee: 50}, rh: target}, left(c), easeInCubic);
    s.spawn(slash(s, v2(xh, target.y + 10), 92, dir > 0 ? -130 : -50, dir > 0 ? 50 : 130 + 0, TEAL, 22));
    hit(target, 18, 110);
    s.spawn(
      (function* () {
        const a = fig.position();
        const t = Math.max(0.06, Math.sqrt((2 * Math.max(0, yS - a.y)) / W.g));
        yield* drive(t, u => fig.position(v2(a.x + (xLand - a.x) * u, a.y + (yS - a.y) * u * u)));
      })(),
    );
  };
  /** Take the corner off for real, then let it spring into its new, better shape. */
  const slice = (j: number): Node => {
    const q = cut(foe.pts(), j);
    foe.pts(q.body);
    return tipNode(s, q.tip, foe.col());
  };

  // ================================================= chop: 3 becomes 4
  yield* syncTo('chop4', 0.36);
  const apex = foe.pts().reduce((m, p) => (p.y < m.y ? p : m));
  yield* chop('chop4', 1, apex.add(v2(-6, 6)), T0.x - 130);
  foe.mouth(1);
  foe.mad(0);
  const t4 = slice(nearest(foe.pts(), apex));
  s.whiteout.opacity(0.3);
  s.spawn(s.whiteout.opacity(0, 0.2));
  s.spawn(
    (function* () {
      // That corner goes a long, long way. Remember it.
      yield* fly(t4, v2(XW, FLOOR - 26), 2.1, 1440);
      t4.remove();
      wedge.opacity(1);
    })(),
  );
  s.spawn(chain(waitFor(0.3), pz({...CHEER}, 0.15)));
  yield* waitFor(0.25);
  s.spawn(foe.look(v2(4, -5), 0.1));
  yield* syncTo('pose4', 0);
  s.spawn(fig.y(yS, 0.1));
  s.spawn(fig.pose({...KARATE, head: -12}, 0.12));
  yield* syncTo('four', 0);
  foe.mad(1);
  foe.mouth(0.5);
  foe.look(v2(-4, 0));
  foe.be('4');
  s.spawn(foe.pop());
  foe.tilt(0);
  s.spawn(foe.spring(reg(4, R4, sit(4, R4, T0.x + 40)), 0.4, sit(4, R4, T0.x + 40)));
  yield* syncTo('huh4', 0);
  s.spawn(pz({...RECOIL, head: 6}, 0.12));

  // ================================================= 4 sides: a box
  yield* syncTo('hop4', 0);
  const XB = fig.x();
  const c0 = foe.head();
  const TB = left('box');
  s.spawn(foe.lift(1, TB * 0.8));
  s.spawn(chain(fig.pose({head: -34, torso: -8, leftShoulder: -120, rightShoulder: -130}, 0.2), waitFor(0.1)));
  const inBox = (dx: number, p: Pose, rh?: Vector2, lh?: Vector2) => ({x: XB + dx, y: FLOOR - 74, base: p, rh, lh, rf: v2(XB + dx + 30, SOLE), lf: v2(XB + dx - 30, SOLE)});
  yield* drive('box', (u, t) => {
    const c = lob(c0, sit(4, R4, XB), TB, t).add(v2(0, -190 * 4 * u * (1 - u)));
    foe.wear(reg(4, R4, c), c.add(v2(0, -apo(4, R4) * u - 2 * u)));
    if (u > 0.82) setBody(s, inBox(0, {torso: 8, head: 16}));
  });
  s.spawn(shakeFx(s, 18, 0.3));
  s.spawn(chips(s, v2(XB - 115, FLOOR), foe.col(), 5, 200));
  s.spawn(chips(s, v2(XB + 115, FLOOR), foe.col(), 5, 200));
  foe.look(v2(0, 6));
  cam(XB + 40, 1.9, 0.35);
  // The oldest mime joke there is.
  const palm = (sx: number, y: number) => v2(XB + sx * 100, y);
  s.spawn(toBody(s, inBox(-8, {torso: 4, head: 0}), 0.1));
  for (const c of ['mm1', 'mm2', 'mm3'] as Cue[]) {
    s.spawn(
      (function* () {
        yield* waitFor(Math.max(0, at(c) - 0.1 - useTime()));
        yield* foe.lift(1.35, 0.09, easeOutCubic);
        yield* foe.lift(1, 0.06, easeInQuad);
        yield* foe.pop();
      })(),
    );
  }
  yield* syncTo('mm1', 0.14);
  yield* toBody(s, inBox(14, {torso: 6, head: 0}, palm(1, 130), palm(1, 180)), 0.14);
  yield* syncTo('mm2', 0.14);
  face(-1);
  yield* toBody(s, inBox(-14, {torso: 6, head: 0}, palm(-1, 130), palm(-1, 180)), 0.14);
  yield* syncTo('mm3', 0.14);
  face(1);
  yield* toBody(s, inBox(0, {torso: 0, head: 10}, v2(XB + 40, FLOOR - 218), v2(XB - 40, FLOOR - 218)), 0.14);
  s.spawn(foe.giggle(0.3));
  yield* syncTo('shrugM', 0);
  yield* toBody(s, inBox(0, {torso: 0, head: 6, leftShoulder: -20, leftElbow: -120, rightShoulder: -20, rightElbow: -120}), 0.12);
  // Fine.
  yield* syncTo('upW', 0.12);
  yield* toBody(s, {x: XB - 20, y: FLOOR - 46, base: {torso: 34, head: 10, rightShoulder: 60, rightElbow: -80}, rf: v2(XB + 14, SOLE), lf: v2(XB - 50, SOLE)}, 0.12);
  yield* syncTo('chop5', 0.12);
  const corner = foe.pts().reduce((m, p) => (p.x - p.y > m.x - m.y ? p : m));
  yield* toBody(s, {x: corner.x - 44, y: corner.y + 122, base: {torso: 10, head: -20, leftShoulder: 40, leftHip: 26, rightHip: -40, rightKnee: 70}, rh: corner.add(v2(-6, 6))}, left('chop5'), easeInCubic);
  hit(corner, 24, 130);
  s.spawn(slash(s, corner.add(v2(-40, 60)), 100, 70, -60, TEAL, 22));
  const t5 = slice(nearest(foe.pts(), corner));
  s.spawn(fly(t5, v2(XW + 340, FLOOR - 22), 2.2, 1395));
  foe.mouth(1);
  foe.mad(0);
  cam(XB + 190, 1.6, 0.5);
  s.spawn(fig.pose({...STAND, torso: 0, head: -10, rightShoulder: -178, rightElbow: -4, leftHip: 10, rightHip: -70, rightKnee: 100}, 0.12));
  const a5 = fig.position();
  const T5 = left('landU');
  yield* drive('landU', (_, t) => fig.position(lob(a5, v2(XB + 330, yS), T5, t)));
  s.spawn(shakeFx(s, 6, 0.2));
  s.spawn(pz({torso: -4, head: -10}, 0.12));
  yield* syncTo('five', 0);
  foe.mad(1);
  foe.be('5');
  s.spawn(foe.lift(0, 0.15));
  s.spawn(foe.pop());
  s.spawn(foe.mouth(0.4, 0.1));
  s.spawn(foe.look(v2(5, 0), 0.1));
  s.spawn(chain(waitFor(0.1), all(fig.scale.x(-Math.abs(fig.scale.x()), 0.06))));
  yield* foe.spring(reg(5, R5, sit(5, R5, XB)), 0.22, sit(5, R5, XB));

  // ================================================= 5, 6, 7: it keeps coming, he keeps chopping
  th = 0;
  cam(() => fig.x() - 100, 1.55, 0.4);
  s.spawn(chain(waitFor(0.1), all(fig.x(XB + 430, 0.4, easeOutCubic), fig.pose(KARATE, 0.2), fig.y(yS + 20, 0.2))));
  yield* syncTo('pr1', 0.24);
  yield* tumble(5, R5, XB, 'pr1', 1);
  yield* tumble(5, R5, XB, 'pr2', 1);
  let X = rolled(5, R5, XB, th).c.x;
  const upright = (n: number, r: number): Pts => reg(n, r, sit(n, r, X));
  foe.wear(match5(foe.pts(), upright(5, R5)), sit(5, R5, X));
  const tops = (): Vector2 => foe.pts().reduce((m, p) => (p.x * 0.8 - p.y > m.x * 0.8 - m.y ? p : m));
  for (const [c, d, n] of [['chop6', 'six', 6], ['chop7', 'seven', 7]] as [Cue, Cue, number][]) {
    const p = tops();
    yield* chop(c, -1, p.add(v2(4, 0)), X + 205, 30);
    const tip = slice(nearest(foe.pts(), p));
    s.spawn(chain(fly(tip, v2(p.x + (n === 6 ? 700 : -760), FLOOR + 400), 1.2, 900), waitFor(0)));
    foe.mouth(1);
    yield* syncTo(d, 0);
    foe.be(`${n}`);
    s.spawn(foe.pop());
    s.spawn(foe.spring(upright(n, 122), 0.22, sit(n, 122, X)));
    s.spawn(foe.mouth(0.3, 0.2));
  }
  // The 7 climbs out of its own shape and hooks his ankle.
  yield* syncTo('hook7', 0.26);
  const h7 = v2(X, foe.head().y);
  foe.look(v2(6, 5));
  const F7 = v2(fig.x() - 22, FLOOR - 50);
  s.spawn(all(fig.y(yS, 0.2), pz({head: 18, torso: 4}, 0.2)));
  yield* drive('hook7', u => {
    const e = easeInOutCubic(u);
    foe.head(Vector2.lerp(h7, F7, e).add(v2(0, -60 * Math.sin(Math.PI * u))));
    foe.tilt(90 * e);
  });
  yield* syncTo('yank7', 0.06);
  const x7 = fig.x();
  s.spawn(fig.pose({...STAND, torso: -20, head: 30, leftHip: -30, rightHip: -52, leftKnee: 10, rightKnee: 6, leftShoulder: -140, rightShoulder: -120}, 0.14));
  const T7 = left('butt7');
  foe.mouth(1);
  yield* drive('butt7', u => {
    fig.rotation(78 * u * u);
    fig.position(v2(x7 + 26 * u, yS - 70 * 4 * u * (1 - u) + (FLOOR - 14 - yS) * u * u));
    foe.head(v2(F7.x - 130 * easeOutCubic(u), F7.y - 30 * Math.sin(Math.PI * u)));
  });
  void T7;
  hit(v2(x7 + 60, FLOOR), 20, 100);
  s.spawn(chips(s, v2(x7 + 60, FLOOR), '#c9d6ff', 8, 240));
  s.spawn(fig.pose({...STAND, torso: 4, head: -10, leftHip: -70, leftKnee: 60, rightHip: -30, rightKnee: 20, leftShoulder: -80, rightShoulder: -100}, 0.1));
  const b7 = foe.head();
  yield* drive(0.26, (u, t) => {
    foe.head(lob(b7, h7, 0.26, t).add(v2(0, 0)));
    foe.tilt(90 - 90 * u);
  });
  foe.tilt(0);
  s.spawn(foe.giggle(0.45));
  // Enough.
  yield* syncTo('rage', 0.22);
  yield* drive('rage', u => {
    const e = easeOutCubic(u);
    fig.rotation(78 * (1 - e));
    fig.position(v2(x7 + 26 * (1 - e), FLOOR - 14 + (yS - FLOOR + 14) * e));
  });
  fig.rotation(0);
  yield* all(fig.x(X + 196, 0.12), fig.y(yS, 0.12), fig.pose({...STAND, torso: 14, head: 4, leftHip: 26, rightHip: -30, leftShoulder: -170, rightShoulder: 30, rightElbow: -90}, 0.12));
  s.spawn(s.zoom(2.0, 1.2, easeInCubic));
  for (let i = 0; i < SIDES.length; i++) {
    const c = `f${i}` as Cue;
    const p = v2(X, FL - RC).add(pol(-70 + ((i * 47) % 100) - 10, RC));
    const hand = i % 2 ? 'lh' : 'rh';
    const gapT = left(c);
    yield* toBody(s, {x: X + 176 + 5 * (i % 2), y: yS + 6 * (i % 2), base: {torso: 16 + 6 * (i % 2), head: 4, leftHip: 26, rightHip: -30, leftShoulder: -175, leftElbow: -30, rightShoulder: -175, rightElbow: -30}, [hand]: p.add(v2(12, 0))}, gapT, easeInCubic);
    s.spawn(slash(s, v2(X + 110, 130), 96, i % 2 ? -40 : 40, i % 2 ? -200 : -160 - 60, TEAL, 18));
    s.spawn(burst(s, p, 60, 7));
    s.spawn(chips(s, p, foe.col(), 3, 320));
    s.spawn(shakeFx(s, 5 + i, 0.12));
    foe.be(`${SIDES[i]}`, i);
    const body = reg(SIDES[i], RC + 8 - i, v2(X, FL - RC));
    foe.wear(body, v2(X, FL - RC).add(v2(4 * Math.sin(i * 9), 4 * Math.cos(i * 7))));
    foe.mouth(1);
    foe.sq(i % 2 ? 0.12 : -0.12);
  }
  foe.sq(0);
  yield* syncTo('last', 0.1);
  s.spawn(foe.mouth(0, 0.1));
  yield* toBody(s, {x: X + 200, y: yS + 26, base: {torso: 24, head: -6, leftHip: 40, leftKnee: 20, rightHip: -50, rightKnee: 46, leftShoulder: 60}, rh: v2(X + 110, 210)}, left('last'), easeInCubic);
  s.spawn(slash(s, v2(X + 150, 120), 190, -160, 40, TEAL, 30));
  s.whiteout.opacity(0.35);
  s.spawn(s.whiteout.opacity(0, 0.3));
  s.spawn(shakeFx(s, 20, 0.35));
  foe.wear(reg(96, RC, v2(X, FL - RC)), v2(X, FL - RC));
  foe.look(v2(4, 0));
  cam(X + 130, 1.75, 0.5);
  // He blows on his hand, turns his back, and takes a bow.
  yield* syncTo('blow', 0.2);
  yield* all(fig.y(yS, 0.2), fig.pose({...STAND, head: 4, torso: -4, rightShoulder: -56, rightElbow: -128, leftShoulder: 40, leftElbow: -100}, 0.2));
  yield* waitFor(0.25);
  yield* syncTo('bow2', 0.14);
  face(1);
  s.spawn(foe.look(v2(0, 6), 0.15));
  s.spawn(fig.pose({...BOW}, 0.2, easeOutCubic));

  // ================================================= the circle. Oh.
  yield* waitFor(0.3);
  s.spawn(foe.look(v2(5, -2), 0.1));
  foe.spoke(1);
  const roll = (x0: number, x: number) => {
    const r = (x - x0) / RC / (Math.PI / 180);
    foe.wear(reg(96, RC, v2(x, FL - RC), r), v2(x, FL - RC), r);
  };
  yield* syncTo('nudge', 0.35);
  const X6 = X;
  yield* drive('nudge', u => roll(X6, X6 + 62 * u * u));
  s.spawn(all(fig.x(fig.x() + 26, 0.12, easeOutCubic), fig.pose({...STAND, torso: 26, head: -30, leftShoulder: -60, rightShoulder: -70}, 0.08)));
  yield* waitFor(0.16);
  s.spawn(pz({}, 0.12));
  yield* syncTo('turn1', 0.16);
  yield* fig.scale.x(-Math.abs(fig.scale.x()), 0.16);
  foe.be('π');
  s.spawn(foe.pop());
  s.spawn(fig.pose({...STAND, head: 14}, 0.12));
  s.spawn(foe.giggle(0.4));
  yield* syncTo('gulp2', 0);
  s.spawn(fig.pose({...RECOIL, head: 2, torso: -8}, 0.1));
  yield* syncTo('flat', 0.3);
  cam(X + 420, 1.35, 0.6);
  const X7 = X6 + 62;
  const XF = fig.x();
  const xEnd = XF + 430;
  const flat = createSignal(0);
  const sx = Math.abs(fig.scale.x());
  const speed = (XF - X7) / 0.3;
  s.spawn(
    drive(0.3 + (xEnd - XF) / speed + 0.25, (_, t) => {
      roll(X6, Math.min(xEnd, X7 + speed * t));
    }),
  );
  yield* drive('flat', u => {
    if (u > 0.55) {
      const q = (u - 0.55) / 0.45;
      flat(q);
      fig.scale(v2(-sx * (1 + 0.5 * q), sx * (1 - 0.9 * q)));
      fig.y(FLOOR - (FLOOR - yS) * (1 - 0.9 * q));
    }
  });
  hit(v2(XF, FLOOR), 22, 120);
  // Paper.
  yield* syncTo('peel', 0.12);
  yield* drive('peel', u => {
    fig.scale(v2(-sx * (1.5 - 0.2 * u), sx * (0.1 - 0.05 * u)));
  });
  s.spawn(fig.pose({...STAND, leftShoulder: -80, rightShoulder: -80}, 0.05));
  yield* drive(0.34, u => {
    const e = 1 - Math.exp(-5 * u) * Math.cos(u * 16) * (1 - u);
    fig.scale(v2(sx * (1.5 - 0.5 * e), sx * Math.max(0.1, e)));
    fig.y(FLOOR - (FLOOR - yS) * Math.max(0.1, e));
  });
  fig.scale(v2(sx, sx));
  fig.y(yS);
  // Here it comes again. This time he has an idea.
  const X8 = xEnd;
  const XT = XF + 90;
  yield* syncTo('again', 0);
  foe.look(v2(-5, 0));
  const tMeet = left('onTop');
  s.spawn(drive('onTop', u => roll(X6, X8 + (XT - X8) * u)));
  yield* all(fig.pose(CROUCH, 0.16), fig.y(yC, 0.16));
  void tMeet;
  yield* syncTo('hopOn', 0);
  const topY = yS - 2 * RC - LW;
  const a8 = v2(fig.x(), yS);
  const T8 = left('onTop');
  s.spawn(fig.pose({...STAND, torso: 10, leftHip: -60, leftKnee: 90, rightHip: -80, rightKnee: 90, leftShoulder: -120, rightShoulder: -130}, 0.15));
  yield* drive('onTop', (_, t) => fig.position(lob(a8, v2(XT, topY), T8, t)));
  // Log rolling: it goes left, so he runs right, faster and faster.
  cam(XT + 40, 1.25, 0.5);
  const XQ = XT - 170;
  yield* drive('flung', (u, t) => {
    const x = XT + (XQ - XT) * u;
    const r = -(t * 2.2 + 5.5 * t * t);
    foe.wear(reg(96, RC, v2(x, FL - RC), (r * 180) / Math.PI), v2(x, FL - RC), (r * 180) / Math.PI);
    const g = gait(-r * RC, 90);
    const w = Math.sin(t * 8);
    setBody(s, {x: x + 8 * w, y: topY + g.dy * 0.7, base: {...g.pose, leftKnee: g.pose.leftKnee! * 1.6, rightKnee: g.pose.rightKnee! * 1.6, torso: 8 + 12 * w * u, head: -8 * w, leftShoulder: -100 + 50 * Math.sin(t * 23) * (0.3 + u), rightShoulder: -90 - 50 * Math.sin(t * 23) * (0.3 + u), leftElbow: -10, rightElbow: -10}});
  });
  s.spawn(foe.giggle(0.5));
  const XL = 1000;
  cam(() => (fig.x() + XQ) / 2, 1.2, 0.6);
  yield* tossed('butt3', XL, 720, 40);
  face(-1);
  const th9 = foe.tilt();
  s.spawn(drive(0.3, u => foe.tilt(th9 + (Math.round(th9 / 360) * 360 - th9) * easeOutCubic(u))));

  // ================================================= it has had enough of being small
  let r0 = RC;
  s.spawn(chain(waitFor(0.15), fig.pose({...SIT, head: -14, torso: -6}, 0.2), waitFor(0.4), fig.pose({...SIT, head: -30, torso: -14}, 0.4)));
  s.spawn(foe.teeth(1, 1.1));
  const cs: [Cue, number, number][] = [['g1', 170, 2.2], ['g2', 245, 2.7], ['g3', 330, 3.4]];
  foe.mad(1);
  cam((XL + XQ) / 2 - 20, 0.98, 1.2);
  for (const [c, r, z] of cs) {
    yield* syncTo(c, 0);
    s.spawn(shakeFx(s, 8 + r / 25, 0.3));
    const a = r0;
    const z0 = foe.size();
    yield* drive(0.26, u => {
      const e = 1 - Math.exp(-5 * u) * Math.cos(u * 12) * (1 - u);
      const q = a + (r - a) * e;
      foe.w(LW * (1 + (0.5 * (q - RC)) / 218));
      foe.size(z0 + (z - z0) * e);
      foe.wear(reg(96, q, v2(XQ, FL - q)), v2(XQ, FL - q));
    });
    r0 = r;
  }
  s.spawn(foe.mouth(0.9, 0.15));
  yield* syncTo('look3', 0);
  s.spawn(foe.look(v2(5, 5), 0.1));
  yield* fig.pose({...SIT, head: -34, torso: -18, leftShoulder: -110, rightShoulder: -120}, 0.12);
  yield* syncTo('run', 0.22);
  yield* up(0.2, {torso: -10, head: -30, leftShoulder: -120, rightShoulder: -130});
  face(1);
  const lead = createSignal(0);
  s.spawn(lead(1, 0.8, easeInOutSine));
  const cx = s.cam().x;
  const z1 = s.zoom();
  s.cam(() => v2(cx + (fig.x() - 190 - cx) * lead(), camY(s.zoom())));
  s.zoom(z1);
  s.spawn(s.zoom(1, 0.6));
  yield* syncTo('chase', 0);

  // ================================================= the chase, for real this time
  wedge.opacity(1);
  yield* chase(s, k, foe, fig.x(), XQ, 'trip', 'down', 'wedge', XW - 198);
  s.spawn(fig.pose({...SIT, torso: -14, head: -26, leftShoulder: -130, rightShoulder: -120, leftElbow: -40, rightElbow: -50}, 0.08));
  // The corner he cut off, a minute ago. It has made up its mind.
  tip4.look(v2(-1, -0.6));
  tip4.mad(1);
  yield* syncTo('foot', 0);
  s.spawn(toBody(s, {x: XW + 138, y: FLOOR - 9, base: {...SIT, torso: -18, head: 20, leftShoulder: -150, leftElbow: -100, rightShoulder: -150, rightElbow: -100, leftHip: -88, leftKnee: 4, rightHip: -92, rightKnee: 4}}, 0.12));
  yield* syncTo('wedge', 0);
  tip4.lid(0.55);
  hit(v2(XW - 24, FLOOR - 40), 34, 150);
  s.whiteout.opacity(0.45);
  s.spawn(s.whiteout.opacity(0, 0.25));
  s.spawn(chips(s, v2(XW, FLOOR), foe.col(), 12, 340));
  const RCx = XW - 198;
  const cR = v2(RCx, FL - 330);
  const spin = foe.tilt();
  const upr = Math.round(spin / 360) * 360;
  const stuck = (dx: number, dy = 0) => foe.wear(reg(96, 330, cR.add(v2(dx, dy))), cR.add(v2(dx, dy)), 0);
  foe.tilt(upr);
  foe.spoke(0);
  stuck(0);
  foe.mouth(0);
  foe.mad(0);
  foe.look(v2(4, 6));
  cam(XW - 40, 1.02, 0.6);
  yield* syncTo('peek', 0);
  yield* fig.pose({head: 6, leftShoulder: -120, leftElbow: -70, rightShoulder: -100, rightElbow: -60, torso: -8}, 0.25);
  foe.mad(1);
  for (const [i, c] of (['ps1', 'ps2', 'ps3'] as Cue[]).entries()) {
    yield* syncTo(c, 0);
    yield* drive(0.3, (u, t) => stuck((10 + 5 * i) * Math.sin(Math.PI * u) + 2 * Math.sin(t * 90), -4 * Math.sin(Math.PI * u)));
  }
  s.spawn(foe.mouth(0.2, 0.1));
  s.spawn(foe.mad(0, 0.2));
  yield* syncTo('ha4', 0);
  s.spawn(fig.x(XW + 215, 0.16));
  yield* up(0.14);
  s.spawn(laugh(0.24, LAUGH));
  yield* waitFor(0.28);
  // He shows it exactly what he thinks of it.
  face(1);
  for (let i = 0; i < 4; i++) {
    const w = i % 2 ? 1 : -1;
    s.spawn(chain(fig.y(yS - 26, 0.13, easeOutCubic), fig.y(yS + 8, 0.12, easeInQuad)));
    yield* fig.pose({...STAND, torso: 44, head: -40, leftHip: -34 + 14 * w, leftKnee: 30, rightHip: -44 - 14 * w, rightKnee: 34, leftShoulder: -150 + 20 * w, leftElbow: -90, rightShoulder: -150 - 20 * w, rightElbow: -90}, 0.24, easeOutCubic);
    yield* syncTo(`d${i}` as Cue, 0);
  }
  // And he finds another corner.
  yield* syncTo('pick', 0.3);
  yield* toBody(s, {x: XW + 272, y: yC, base: CROUCH, rh: v2(XW + 340, FLOOR - 24)}, 0.3);
  yield* syncTo('pick', 0);
  t5.position(() => fist().add(v2(-Math.sign(-fig.scale.x()) * 6, -8)));
  yield* syncTo('sly', 0.2);
  face(-1);
  yield* up(0.2, {torso: 4, head: -4, rightShoulder: -60, rightElbow: -100, leftShoulder: 20, leftElbow: -100});
  t5.rotation(1305);
  s.spawn(all(foe.look(v2(5, 7), 0.1), foe.mouth(0.5, 0.2)));
  const pk = v2(XW + 74, 150);
  const XK = pk.x + 112;
  yield* drive(0.24, u => {
    const x = XW + 272 + (XK + 20 - XW - 272) * u;
    const g = gait(-x, 60);
    setBody(s, {x, y: yS + g.dy, base: {...g.pose, torso: 4, head: -4, rightShoulder: 30, rightElbow: -110, leftShoulder: 20, leftElbow: -100}});
  });
  yield* syncTo('poke', 0.09);
  yield* toBody(s, {x: XK, y: yS, base: {torso: 16, head: -4, leftHip: 24, rightHip: -30, rightKnee: 20, leftShoulder: 50}, rh: pk.add(v2(22, 0))}, left('poke'), easeInCubic);
  hit(pk, 26, 190);
  s.whiteout.opacity(0.6);
  s.spawn(s.whiteout.opacity(0, 0.25));

  // ================================================= pfffffft
  foe.mouth(1);
  const T9 = left('bonk2');
  const g0 = cR;
  s.spawn(chain(pz({...RECOIL, head: -20}, 0.1), fig.pose({head: -30, torso: -8}, 0.3)));
  t5.position(t5.position());
  // The blast clears the floor.
  s.spawn(fly(t5, v2(XK + 1500, FLOOR - 22), 1.1, 1395 + 1080));
  tip4.lid(0);
  tip4.mad(0);
  s.spawn(
    (function* () {
      const y0 = wedge.position().y;
      yield* fly(wedge, v2(XK + 128, y0), 1.5, 1080);
      wedge.rotation(0);
      tip4.look(v2(-0.6, -0.8));
      s.spawn(shakeFx(s, 4, 0.15));
      yield* drive(0.14, u => wedge.scale(v2(1 + 0.3 * (1 - u), 1 - 0.3 * (1 - u))));
      for (const c of ['pat1', 'pat2', 'hug'] as Cue[]) {
        yield* waitFor(Math.max(0, at(c) - 0.24 - useTime()));
        yield* hopTo(wedge, wedge.position().x - (c === 'hug' ? 46 : 0), 0.24, 46);
      }
      tip4.lid(1);
      yield* waitFor(Math.max(0, at('leave') - useTime()));
      tip4.lid(0);
      tip4.look(v2(1, -0.2));
      for (let i = 0; i < 2; i++) yield* hopTo(wedge, wedge.position().x + 24, 0.26, 40);
      // It sees it first.
      yield* waitFor(Math.max(0, at('p2') - useTime()));
      tip4.look(v2(-0.9, -0.7));
      yield* drive(0.3, u => wedge.position(v2(wedge.position().x, y0 - 60 * 4 * u * (1 - u))));
      yield* waitFor(Math.max(0, at('look5') + 0.1 - useTime()));
      tip4.look(v2(1, 0));
      while (useTime() < at('black')) yield* hopTo(wedge, wedge.position().x + 190, 0.2, 70);
    })(),
  );
  s.spawn(confetti(s, v2(XW, 40), 80, 1500, 2.6));
  const crown = () => skull().add(v2(0, -37.7 - HR));
  const TF = 0.5;
  yield* drive(T9 - TF, (u, t) => {
    const r = 330 * (1 - u) ** 1.25;
    const a = u * 15;
    const c = Vector2.lerp(g0, v2(XK, -330), Math.min(1, u * 1.1)).add(v2(Math.sin(a) * 430 * (1 - u) ** 0.6 * Math.min(1, 6 * u), Math.sin(a * 1.7) * 190 * (1 - u) * Math.min(1, 6 * u)));
    const wob = Array.from({length: 48}, (_, i) => c.add(pol(i * 7.5, r * (1 + 0.16 * Math.sin(i * 0.8 + t * 50) + 0.1 * Math.sin(i * 0.52 - t * 37)))));
    foe.pts(r > 14 ? wob : []);
    foe.w(LW * (0.4 + (1 - u) * 1.1));
    foe.head(c);
    foe.tilt(t * 900);
    foe.size(1 + 2 * (1 - u));
  });
  foe.pts([]);
  foe.be('');
  foe.col('#c9a2ff');
  foe.teeth(0);
  foe.closed(false);
  foe.tilt(0);
  foe.size(1);
  s.spawn(fig.pose({...STAND, head: 0}, 0.3));
  const f0 = foe.head();
  yield* drive('bonk2', u => foe.head(Vector2.lerp(f0, crown(), u * u)));
  hit(crown().add(v2(0, 16)), 8, 60);
  foe.mouth(0);
  s.spawn(chain(fig.pose({head: 26, torso: 10}, 0.06), fig.pose({head: 0, torso: 0}, 0.2)));
  cam(XK + 10, 2.0, 0.6);
  // One last hop: into his hand.
  const hand = () => fist().add(v2(-2, -HR - 5));
  s.spawn(fig.pose({...STAND, rightShoulder: -92, rightElbow: -34, head: 8}, 0.2));
  yield* waitFor(0.12);
  const f1 = foe.head();
  const Tp = left('palm');
  yield* drive('palm', (_, t) => foe.head(lob(f1, hand(), Tp, t)));
  foe.head(hand);
  // Big wet eyes.
  yield* syncTo('sad', 0);
  s.spawn(foe.look(v2(5, 5), 0.25));
  s.spawn(foe.sq(0.12, 0.3));
  s.spawn(fig.pose({head: 16, torso: 6}, 0.3));
  yield* syncTo('aww', 0);
  yield* fig.pose({head: -6, torso: -4}, 0.2);
  for (const c of ['pat1', 'pat2'] as Cue[]) {
    yield* syncTo(c, 0.08);
    yield* toBody(s, {x: XK, y: yS, base: {torso: 6, head: 8, rightShoulder: -92, rightElbow: -34}, lh: hand().add(v2(4, -HR - 4))}, 0.08);
    s.spawn(foe.sq(0.3, 0.05).to(0.05, 0.1));
    s.spawn(toBody(s, {x: XK, y: yS, base: {torso: 4, head: 6, rightShoulder: -92, rightElbow: -34}, lh: hand().add(v2(4, -HR - 34))}, 0.1));
    yield* waitFor(0.02);
  }
  // Come here, you.
  yield* syncTo('hug', 0.2);
  s.spawn(foe.lid(1, 0.12));
  yield* fig.pose({...STAND, torso: -4, head: 22, rightShoulder: -62, rightElbow: -118, leftShoulder: -58, leftElbow: -112}, 0.2, easeOutCubic);
  for (let i = 0; i < 2; i++) yield* fig.pose({torso: i % 2 ? -5 : 5}, 0.17);
  foe.lid(0);
  foe.look(v2(4, -3));
  foe.sq(0);
  yield* syncTo('downP', 0.38);
  const f2 = foe.head();
  foe.head(f2);
  const XD = XK - 130;
  yield* foe.hop(v2(XD, FLOOR - HR), Math.max(0.1, left('downP')));
  // All friends. Off he goes.
  yield* syncTo('leave', 0);
  cam(XK + 60, 1.45, 0.7);
  s.spawn(sprintWalk(k, XK + 190, at('p1') - 0.05));
  yield* syncTo('shk', 0);
  s.spawn(foe.mad(1, 0.15));
  yield* drive('p1', (u, t) => {
    foe.head(v2(XD + 5 * Math.sin(t * 80) * (0.4 + u), FLOOR - HR));
    foe.sq(0.12 * Math.sin(t * 60));
  });
  foe.sq(0);

  // ================================================= it has one more direction to grow in
  const ball = new Node({});
  const br = createSignal(20);
  const ph = createSignal(0);
  const pitch = createSignal(0);
  ball.position(() => foe.head());
  ball.add(new Circle({size: () => 2 * br(), stroke: () => foe.col(), lineWidth: LW}));
  for (let i = 0; i < 4; i++) ball.add(new Circle({width: () => Math.max(1, 2 * br() * Math.abs(Math.cos(ph() + (i * Math.PI) / 4))), height: () => 2 * br(), stroke: () => foe.col(), lineWidth: 4, opacity: 0.55}));
  for (const q of [-0.5, 0, 0.5]) ball.add(new Circle({width: () => 2 * br() * Math.sqrt(1 - q * q), height: () => br() * 0.34 * Math.sqrt(1 - q * q), y: () => br() * q * 0.95, stroke: () => foe.col(), lineWidth: 4, opacity: 0.55}));
  void pitch;
  s.props.insert(ball, 0);
  s.spawn(
    (function* () {
      while (true) {
        ph(ph() + 0.035);
        yield* waitFor(1 / 60);
      }
    })(),
  );
  foe.node.moveToTop();
  for (const [c, r, z] of [['p1', 70, 1.4], ['p2', 140, 2.2], ['p3', 235, 3.2]] as [Cue, number, number][]) {
    yield* syncTo(c, 0);
    s.spawn(shakeFx(s, 10 + r / 14, 0.3));
    if (c === 'p2') s.spawn(fig.pose({...STAND, head: -4, torso: -2}, 0.1));
    if (c === 'p2') cam(XK + 20, 1.1, 0.7);
    const a = br();
    const z0 = foe.size();
    yield* drive(0.24, u => {
      const e = 1 - Math.exp(-5 * u) * Math.cos(u * 12) * (1 - u);
      br(a + (r - a) * e);
      foe.size(z0 + (z - z0) * e);
      foe.head(v2(XD - r * 0.35, FL - br()));
    });
  }
  foe.mouth(0.9);
  foe.be('3D');
  s.spawn(foe.pop());
  // Slowly...
  yield* syncTo('look5', 0.18);
  yield* fig.scale.x(-Math.abs(fig.scale.x()), 0.18);
  s.spawn(fig.pose({...STAND, head: -28, torso: -8}, 0.15));
  yield* syncTo('cam5', 0);
  s.spawn(fig.pose({...THINK, head: 20, torso: 0, leftShoulder: 12, leftElbow: -12, rightShoulder: -12, rightElbow: -14}, 0.1));
  yield* syncTo('run5', 0.12);
  yield* fig.pose({...RECOIL, leftShoulder: -150, rightShoulder: -150}, 0.12);
  const b0 = foe.head().x;
  s.spawn(sprint(s, XK + 190 + 1050, 'black', yS, 126, -10));
  s.cam(v2(XK + 20, camY(1.1)));
  s.spawn(s.cam(v2(XK + 620, camY(1.1)), left('black'), easeInOutSine));
  yield* drive('black', u => {
    const e = u * u;
    foe.head(v2(b0 + 1130 * e, FL - br()));
    foe.tilt(((1130 * e) / br()) * 57.3);
    ph(ph() + 0.1 * u);
  });
  s.blackout.opacity(1);
  yield* waitFor(1);
  void [mean, side, turnFor, XK, RECOIL];
}

function match5(_a: Pts, b: Pts): Pts {
  return b;
}
/** Back-pedal in a hurry, still facing the thing. */
function* sprintBack(k: Kit, x: number, to: Cue): ThreadGenerator {
  yield* k.fig.pose({...STAND, torso: -10, head: 4, leftShoulder: -100, rightShoulder: -110}, 0.06);
  yield* k.fig.walkTo(x, {steps: 3, arriveAt: at(to), settle: false, mode: 'backward'} as never);
  k.fig.y(k.yS);
}
/** An easy stroll, hands swinging. */
function* sprintWalk(k: Kit, x: number, t: number): ThreadGenerator {
  k.face(1);
  k.fig.y(k.yS);
  k.fig.setPose(STAND);
  yield* k.fig.walkTo(x, {steps: 4, arriveAt: t, settle: false});
  k.fig.y(k.yS);
}
void useTime;
