import {Circle, Line, Node, Rect} from '@motion-canvas/2d';
import {all, chain, createSignal, easeInCubic, easeInOutCubic, easeInOutSine, easeInQuad, easeOutCubic, linear, ThreadGenerator, useTime, Vector2, waitFor} from '@motion-canvas/core';
import {INK, Readout, squash} from '../../components/maths';
import {chips, shakeFx} from '../../first_turn/acts/fx';
import {camGo, CHEER, CROUCH, FLOOR, LAUGH, RECOIL, STAND, THINK, TurnStage} from '../../first_turn/world';
import {at, Cue, flights, syncTo, world as W} from '../cues';
import {Angle, BASE, Body, camY, deg, dir, drive, gait, HOLD0, HOLD1, HOLD2, holdBody, JAW, jawOn, L, monster, moves, press, R, ROD, S1, setBody, SOLE, stance, TH, toBody, trail, v2, XV} from '../parts';
import {Cast, raise} from './play';

/**
 * Beats 7 to the end. The angle comes back big. A circle squirts out of it, a
 * square folds in it, a triangle stops it until it opens wide; then its own two
 * arms and one more side make a triangle, and it can't move at all.
 */
const ARENA = {x: 1565, z: 1.18};
/** Shapes slide up onto the monster's lower arm as they pass its tip. */
const onArm = (x: number) => {
  const u = Math.max(0, Math.min(1, (x - (XV - L)) / 60));
  return JAW * u * u * (3 - 2 * u);
};

export function* biteAct(s: TurnStage, c: Cast): ThreadGenerator {
  const {fig, yS, yC, walk, stand, laugh, sore} = moves(s);
  const {dot, sq, tri, circle, read} = c;
  const T = () => s.time();
  const arena = (d: number) => camGo(s, () => v2(ARENA.x, camY(ARENA.z)), ARENA.z, d);

  // ================================================= 7 it's back
  for (const [k, q] of (['rum0', 'rum1', 'rum2'] as Cue[]).entries()) {
    yield* syncTo(q, 0);
    s.spawn(shakeFx(s, 6 + 5 * k, 0.4));
    s.spawn(dot.hop(dot.p, 0.22, 12 + 10 * k));
    if (k === 1) s.spawn(fig.pose({head: -10}, 0.2));
  }
  yield* syncTo('turn7', 0);
  yield* fig.face(1, 0.1);
  s.spawn(dot.hop(v2(905, FLOOR - W.dot), 0.6, 60));
  s.spawn(fig.pose({...RECOIL, torso: -6}, 0.25));
  const m = monster(s, 3300);
  m.th(46);
  m.lid(0.6);
  m.gaze(v2(-14, 0));
  // The circle it ate is stuck in its throat, touching both arms: r / sin(θ/2) from the corner.
  const RE = R + ROD / 2 + JAW / 2;
  const thRing = (d: number) => (2 * Math.asin(RE / d) * 180) / Math.PI;
  const dRing = (th: number) => RE / Math.sin((th * Math.PI) / 360);
  const inThroat = createSignal(1);
  circle.opacity(1);
  circle.position(() => {
    const d = dRing(m.th());
    return m.V().add(v2(-Math.sqrt(d * d - RE * RE) * inThroat(), -RE));
  });
  circle.rotation(() => -m.V().x * 0.2);
  yield* syncTo('cam7', 0);
  s.spawn(camGo(s, () => v2(m.V().x - 270, camY(1.0)), 1.0, 0.5));
  s.spawn(
    (function* () {
      yield* waitFor(0.5);
      yield* walk(W.xj, 'step3', 4);
      yield* fig.pose({...RECOIL, torso: -8}, 0.3);
    })(),
  );
  for (let k = 0; k < 4; k++) {
    const q = `step${k}` as Cue;
    const x0 = m.V().x;
    const x1 = 3300 + ((XV - 3300) * (k + 1)) / 4;
    yield* waitFor(k ? 0.16 : 0);
    yield* drive(q, u => m.V(v2(x0 + (x1 - x0) * u, FLOOR - JAW / 2 - 60 * 4 * u * (1 - u))));
    s.spawn(shakeFx(s, 14, 0.35));
    s.spawn(chips(s, m.tipLo(), INK, 5, 180));
  }
  const rd = {on: 1};
  read.at(() => m.V().add(v2(120, -96)));
  s.spawn(
    (function* () {
      yield* syncTo('glare7', 0);
      while (rd.on) {
        read.set(deg(m.th()));
        yield* waitFor(1 / 60);
      }
    })(),
  );
  yield* syncTo('glare7', 0.3);
  s.spawn(arena(0.7));
  yield* syncTo('glare7', 0);
  s.spawn(m.arc(1, 0.3));
  s.spawn(m.lid(1, 0.1));
  // It gulps the circle down, then bites: closing an angle drives a circle out.
  yield* syncTo('gulp7', 0.4);
  s.spawn(m.lid(0.6, 0.3));
  const thOpen = thRing(R / Math.sin(Math.PI / 6));
  yield* m.th(thOpen, 0.4, easeInOutCubic);
  s.spawn(
    (function* () {
      yield* syncTo('leap', 0.22);
      yield* all(fig.pose({...CROUCH, leftShoulder: 60, rightShoulder: 70}, 0.2), fig.y(yC, 0.2));
      yield* syncTo('leap', 0);
      s.spawn(chain(fig.pose({...STAND, torso: 16, head: 10, leftHip: -92, leftKnee: 118, rightHip: -78, rightKnee: 112, leftShoulder: -130, rightShoulder: -140}, 0.28), waitFor(0.4), fig.pose({...STAND, torso: 8, leftHip: 6, rightHip: -26, rightKnee: 22, leftShoulder: -80, rightShoulder: -70}, 0.38)));
      yield* drive('landJ', (_, t) => fig.y(yS - (W.vj * t - (W.g * t * t) / 2)));
      s.spawn(shakeFx(s, 6, 0.2));
      s.spawn(chips(s, v2(fig.x(), FLOOR), INK, 5, 140));
      yield* all(fig.pose(CROUCH, 0.09), fig.y(yC, 0.09));
      yield* stand({head: 4}, 0.28);
    })(),
  );
  yield* syncTo('fire', 0);
  yield* drive('fired', (_, t) => {
    const d = W.ringD0 + (W.ringA * t * t) / 2;
    m.th(thRing(Math.max(d, RE + 1)));
  });
  const exitX = circle.position().x;
  const exitY = circle.position().y;
  circle.position(circle.position());
  circle.rotation(circle.rotation());
  const rot = circle.rotation();
  // It bumps over the flat square on the floor.
  const over = (x: number) => 26 * Math.max(0, Math.min(1, (1262 - x) / 45, (x - 905) / 45));
  s.spawn(
    (function* () {
      yield* drive(2.2, (_, t) => {
        circle.position(v2(exitX - W.ringV * t, Math.min(FLOOR - R - ROD / 2, exitY + (W.g * t * t) / 2) - over(exitX - W.ringV * t)));
        circle.rotation(rot - ((W.ringV * t) / R) * 57.2958);
      });
      circle.opacity(0);
    })(),
  );
  s.spawn(shakeFx(s, 14, 0.3));
  s.spawn(chain(m.th(4, 0.07, easeInCubic), waitFor(0.5), m.th(75, 0.5, easeInOutCubic)));
  yield* syncTo('pass', -0.06);
  s.spawn(chain(dot.node.scale(v2(1.7, 0.25), 0.05), waitFor(0.4), dot.node.scale(1, 0.2), dot.hop(v2(760, FLOOR - W.dot), 0.4, 50)));

  // ================================================= 8 a square folds
  yield* syncTo('landJ', -0.4);
  yield* walk(sq.tl().x - 62, at('grab8') - 0.12, 2);
  yield* fig.face(1, 0.05);
  const c1 = sq.tl();
  yield* toBody(s, {x: c1.x - 62, y: yC, base: CROUCH, rh: c1, lh: c1.add(v2(0, 14))}, 0.07);
  yield* syncTo('grab8', 0);
  yield* raise(s, sq, 'stood8');
  const shove = (left: number, lift: number, t: number): Body => {
    const g = gait(left, 60);
    return {x: left - 88, y: yS + 6 + g.dy, base: {...g.pose, torso: 24 + 2 * Math.sin(t * 20), head: -8}, rh: v2(left - 4, FLOOR - 128 - lift), lh: v2(left - 4, FLOOR - 100 - lift)};
  };
  yield* toBody(s, shove(W.SQX, 0, 0), at('push8') - useTime(), easeInOutCubic);
  yield* syncTo('push8', 0);
  const sEnd = XV - W.dSq - S1;
  const tp = at('rel8') - at('push8');
  const ts = at('in8') - at('rel8');
  const v8 = (sEnd - W.SQX) / (tp / 2 + ts / 2);
  const setSq = (x: number) => sq.bl(v2(x, BASE - onArm(x + S1)));
  yield* drive('rel8', (_, t) => {
    const x = W.SQX + (v8 / tp) * t * t * 0.5;
    setSq(x);
    setBody(s, shove(x, 0, t));
  });
  const xr = sq.bl().x;
  s.spawn(
    (function* () {
      yield* stand({torso: 12, leftShoulder: -70, rightShoulder: -80, leftHip: 18, rightHip: -22}, 0.2);
      yield* waitFor(0.4);
      yield* fig.pose({...STAND, head: -6}, 0.3);
    })(),
  );
  yield* drive('in8', (_, t) => setSq(xr + v8 * t - ((v8 / ts) * t * t) / 2));
  setSq(sEnd);
  yield* syncTo('shut8', 0);
  const GAP = (JAW + ROD) / 2;
  const phiOf = (th: number) => {
    let lo = 0;
    let hi = 90;
    for (let i = 0; i < 40; i++) {
      const q = (lo + hi) / 2;
      const r = Math.PI / 180;
      // Rod and arm have thickness: the pin rides GAP under the arm's centre line.
      if (GAP + S1 * Math.sin(q * r) + GAP / Math.cos(th * r) > (W.dSq + S1 * Math.cos(q * r)) * Math.tan(th * r)) hi = q;
      else lo = q;
    }
    return lo;
  };
  let thT = 75;
  while (phiOf(thT) > 89.9) thT -= 0.05;
  yield* m.th(thT, at('touch8') - at('shut8'), easeInQuad);
  s.spawn(shakeFx(s, 5, 0.15));
  const sqRead = new Readout(s.fx, t => s.spawn(t), () => s.zoom(), 34);
  sqRead.at(() => sq.bl().add(v2(-70, -46)));
  yield* drive('flat8', u => {
    m.th(thT + (11 - thT) * u * u);
    // The opening's top arm folds it the way every loaded square folds.
    sq.phi(180 - phiOf(m.th()));
  });
  s.spawn(shakeFx(s, 24, 0.4));
  s.spawn(fig.pose({...RECOIL, head: -12}, 0.15));
  yield* syncTo('spit8', 0);
  sq.node.opacity(0);
  for (let k = 0; k < 4; k++) {
    const r = new Rect({width: S1 * 0.9, height: ROD, radius: 6, fill: INK, position: v2(sEnd + 100, FLOOR - 60)});
    s.props.add(r);
    const vx = -260 - 150 * k;
    const vy = -620 + 90 * k;
    s.spawn(
      (function* () {
        const p = r.position();
        yield* drive(1.1, (u, t) => {
          r.position(p.add(v2(vx * t, Math.min(FLOOR - 10 - p.y, vy * t + (W.g * t * t) / 2))));
          r.rotation((k % 2 ? 1 : -1) * 420 * u);
          r.opacity(1 - u ** 4);
        });
        r.remove();
      })(),
    );
  }
  yield* m.th(75, 0.22, easeOutCubic);

  // ================================================= 9 the triangle
  yield* syncTo('run9', 0);
  s.spawn(camGo(s, () => v2(fig.x() + 210, camY(1.3)), 1.3, 0.35));
  yield* walk(W.TRX - 60, at('arr9') - 0.12, 9);
  yield* fig.face(1, 0.1);
  const tPush = at('rel9') - at('push9');
  const tSlide = at('in9') - at('rel9');
  const gap = (JAW + ROD) / 2;
  const tEnd = XV - gap * Math.sqrt(3) - S1;
  const v9 = (tEnd - W.TRX) / (tPush / 2 + tSlide / 2);
  const setTri = (left: number) => tri.node.position(v2(left + S1 / 2, BASE - onArm(left + S1) * (gap / JAW)));
  const push = (left: number, t: number): Body => {
    const g = gait(left, 64);
    const h = (k: number) => v2(left + k / Math.sqrt(3) - 6, FLOOR - k);
    return {x: left - 34, y: yS + 8 + g.dy, base: {...g.pose, torso: 28 + 2 * Math.sin(t * 20), head: -10}, rh: h(122), lh: h(92)};
  };
  yield* toBody(s, push(W.TRX, 0), at('push9') - useTime(), easeInOutCubic);
  yield* syncTo('push9', 0);
  yield* drive('rel9', (_, t) => {
    const x = W.TRX + ((v9 / tPush) * t * t) / 2;
    setTri(x);
    setBody(s, push(x, t));
  });
  const xt = tri.node.position().x - S1 / 2;
  s.spawn(arena(0.8));
  s.spawn(stand({torso: 14, leftShoulder: -70, rightShoulder: -86, leftHip: 18, rightHip: -22}, 0.25));
  s.spawn(dot.hop(v2(W.TRX + 40, FLOOR - W.dot), 0.2, 20));
  s.spawn(
    (function* () {
      while (useTime() < at('in9') - 0.4) yield* dot.hop(v2(Math.min(fig.x() - 90, dot.p.x + 170), FLOOR - W.dot), 0.22, 46);
    })(),
  );
  yield* drive('in9', (_, t) => setTri(xt + v9 * t - ((v9 / tSlide) * t * t) / 2));
  setTri(tEnd);
  yield* m.th(60, at('lock9') - at('in9'), easeInCubic);
  s.spawn(shakeFx(s, 22, 0.4));
  s.spawn(chips(s, v2(XV - 100, FLOOR - 180), INK, 8, 260));
  s.spawn(m.lid(1, 0.08));
  const strain = function* (d: number, amp = 4): ThreadGenerator {
    const V = m.V();
    m.lid(0.35);
    yield* drive(d, (u, t) => m.V(V.add(v2(amp * Math.sin(t * 90) * (1 - u), amp * 0.5 * Math.cos(t * 77) * (1 - u)))));
    m.V(V);
    s.spawn(m.lid(0.9, 0.15));
  };
  yield* syncTo('str1', 0);
  s.spawn(read.wave());
  yield* strain(0.4);
  yield* syncTo('str2', 0);
  s.spawn(read.wave());
  yield* strain(0.4, 6);
  yield* syncTo('yes9', 0);
  s.spawn(laugh(0.6, CHEER));
  s.spawn(dot.hop(v2(1490, FLOOR - W.dot), 0.7, 120));
  yield* syncTo('into9', 0.05);
  const XM = XV - HOLD0.d - 8;
  s.spawn(camGo(s, () => v2(XV - 270, camY(1.15)), 1.15, 1.2));
  yield* walk(XM, 'dance', 6);
  s.spawn(stand({}, 0.1));
  s.spawn(m.gaze(v2(-14, 3), 0.2));
  for (let k = 0; k < 4; k++) {
    const a = k % 2 ? 1 : -1;
    s.spawn(chain(fig.y(yS - 26, 0.16, easeOutCubic), fig.y(yS, 0.14, easeInQuad)));
    yield* fig.pose({torso: 12 * a, head: -14 * a, leftShoulder: a > 0 ? -170 : -40, leftElbow: a > 0 ? -20 : -110, rightShoulder: a > 0 ? -40 : -170, rightElbow: a > 0 ? -110 : -20, leftHip: 16 * a, rightHip: -16 * a, leftKnee: 14, rightKnee: 14}, 0.3, easeOutCubic);
    yield* syncTo(`dn${k}` as Cue, 0);
  }
  // It thinks. Then it does the other thing a hinge can do.
  yield* syncTo('narrow', 0);
  s.spawn(m.lid(0.4, 0.2));
  s.spawn(m.gaze(v2(-15, -2), 0.2));
  s.spawn(laugh(0.5, {...LAUGH}));
  yield* syncTo('wide9', 0.45);
  yield* m.th(104, 0.45, easeInOutCubic);
  yield* fig.pose({...STAND, head: -24, torso: -6}, 0.2);
  yield* syncTo('throw9', 0.1);
  yield* m.lo(170, 0.1, easeInCubic);
  yield* syncTo('throw9', 0);
  s.spawn(m.lo(180, 0.2, easeOutCubic));
  s.spawn(shakeFx(s, 12, 0.3));
  const TF = at('thrown') - at('throw9');
  const a = tri.node.position().add(v2(0, -TH / 3));
  const bEnd = v2(1330, BASE - TH / 3);
  s.spawn(all(fig.pose({...CROUCH, head: -30, leftShoulder: -120, rightShoulder: -120, leftElbow: -90, rightElbow: -90}, 0.25), fig.y(yC, 0.25)));
  s.spawn(camGo(s, () => v2(1690, camY(1.0)), 1.0, 0.7));
  s.spawn(dot.hop(v2(1500, FLOOR - W.dot), 0.4, 50));
  yield* drive('thrown', (u, t) => {
    const vy = (bEnd.y - a.y - (W.g * TF * TF) / 2) / TF;
    const p = v2(a.x + (bEnd.x - a.x) * u, a.y + vy * t + (W.g * t * t) / 2);
    const rot = -360 * u;
    tri.node.rotation(rot);
    tri.node.position(p.add(v2(0, TH / 3).rotate(rot)));
  });
  tri.node.rotation(0);
  s.spawn(shakeFx(s, 10, 0.3));
  s.spawn(chips(s, v2(1330, FLOOR), INK, 7, 200));
  s.spawn(stand({head: -28, torso: -8}, 0.3));
  // He is standing in an open mouth.
  yield* syncTo('gulp9', 0);
  s.spawn(camGo(s, () => v2(XV - 330, camY(1.25)), 1.25, 0.45));

  // ================================================= 10 the hold
  yield* syncTo('slam', 0.26);
  const th0 = jawOn(HOLD0.d, HOLD0.hh);
  s.spawn(toBody(s, holdBody(HOLD0.d, HOLD0.hh), 0.24));
  const wide = m.th();
  yield* drive('slam', u => m.th(wide + (th0 - wide) * u * u));
  s.spawn(shakeFx(s, 26, 0.5));
  s.spawn(chips(s, v2(XV - HOLD0.d, FLOOR - HOLD0.hh), INK, 10, 300));
  s.spawn(s.zoom(1.5, 2.6, linear));
  yield* press(s, m, 'press', HOLD0, {d: 400, hh: 248});
  yield* press(s, m, 'low', {d: 400, hh: 248}, HOLD1);
  const strainHold = function* (to: Cue): ThreadGenerator {
    yield* drive(to, (_, t) => {
      const hh = HOLD1.hh + 2.5 * Math.sin(t * 43);
      m.th(jawOn(HOLD1.d, hh));
      setBody(s, {...holdBody(HOLD1.d, hh, undefined, 1.5 * Math.sin(t * 61))});
    });
  };
  yield* strainHold('seeTri');
  // What he sees: the boring one. Three sides, and it has not moved all film.
  const back = {c: s.cam(), z: s.zoom()};
  s.cam(v2(1390, camY(1.9)));
  s.zoom(1.9);
  dot.look(v2(-5, -3));
  s.spawn(strainHold('seeBack'));
  const three = new Readout(s.fx, t => s.spawn(t), () => s.zoom(), 34);
  three.at(() => v2(1330, FLOOR - TH - 60));
  s.spawn(
    (function* () {
      yield* dot.hop(v2(1330 + 74, FLOOR - 118), 0.24, 60);
      s.spawn(dot.hop(v2(1470, FLOOR - W.dot), 0.36, 60));
    })(),
  );
  yield* syncTo('tri3', 0);
  s.spawn(three.show('60°'));
  for (const sd of tri.sides) {
    s.spawn(all(sd.lineWidth(ROD * 2.1, 0.12).to(ROD, 0.3), sd.shadowColor('#ffffff', 0), sd.shadowBlur(40, 0.12).to(0, 0.35)));
    yield* waitFor(0.24);
  }
  yield* syncTo('seeBack', 0);
  s.spawn(three.clear(0.01));
  s.cam(back.c);
  s.zoom(back.z);
  s.spawn(camGo(s, () => v2(XV - 290, camY(1.05)), 1.05, 2.2));
  yield* strainHold('march');
  // Same height, closer to the hinge: every step opens it.
  const h1 = HOLD1;
  const h2 = HOLD2;
  const cues: Cue[] = ['m0', 'm1', 'm2', 'm3', 'm4', 'm5'];
  const dAt = (k: number) => h1.d + ((h2.d - h1.d) * k) / 6;
  const xOf = (d: number) => XV - d - 8;
  let feet = stance(xOf(h1.d));
  let dNow = h1.d;
  s.spawn(
    (function* () {
      yield* syncTo('m4', 0);
      yield* dot.hop(m.tipLo().add(v2(-60, -2)), 0.35, 40);
    })(),
  );
  for (let k = 0; k < 6; k++) {
    const f0 = feet;
    const next = stance(xOf(dAt(k + 1)));
    const lead = k % 2 === 0;
    const last = k === 5;
    const half = xOf(dAt(k + 1)) + 20;
    const goal = {rf: lead ? v2(half + 24, SOLE) : f0.rf, lf: !lead ? v2(next.lf.x + 12, SOLE) : f0.lf};
    if (last) goal.rf = f0.rf;
    const d0 = dNow;
    yield* drive(cues[k], (u, t) => {
      const e = easeInOutCubic(Math.min(1, u * 1.25));
      const d = d0 + (dAt(k + 1) - d0) * e;
      dNow = d;
      const p = (h1.d - d) / (h1.d - h2.d);
      const hh = h1.hh + (h2.hh - h1.hh) * p + 1.6 * Math.sin(t * 50) * (1 - p);
      const up = 26 * Math.sin(Math.PI * e);
      const mix = (q0: Vector2, q1: Vector2) => (q0.x === q1.x ? q0 : v2(q0.x + (q1.x - q0.x) * e, SOLE - up));
      m.th(jawOn(d, hh));
      const b = holdBody(d, hh, {rf: mix(f0.rf, goal.rf), lf: mix(f0.lf, goal.lf)}, 1.2 * Math.sin(t * 61) * (1 - p));
      setBody(s, {...b, base: {torso: 8 + 8 * (1 - p), head: -18}});
    });
    feet = goal;
    s.spawn(shakeFx(s, 4 + k, 0.15));
  }
  m.th(60);
  const hold2 = holdBody(h2.d, h2.hh, feet);
  s.spawn(
    drive('third', (_, t) => {
      setBody(s, {...hold2, x: hold2.x + 1.2 * Math.sin(t * 61), base: {torso: 8, head: -6}});
    }),
  );
  // And the point does what a point does: it moves, and leaves a line.
  const A = m.tipLo();
  const B = m.tipUp();
  yield* syncTo('tip', 0.26);
  yield* dot.hop(A.add(v2(0, -JAW / 2 - W.dot)), 0.25, 60);
  s.spawn(dot.look(v2(3, -5), 0.1));
  s.spawn(camGo(s, () => v2(XV - 300, 20), 1.0, 0.6));
  yield* syncTo('dash', 0);
  const third = trail(s.props, A, () => dot.p, JAW);
  dot.node.moveToTop();
  yield* drive('third', u => dot.put(Vector2.lerp(A, B, easeInQuad(u))));
  third.points([A, B]);
  const pins = [A, B].map(p => new Circle({size: JAW * 1.5, fill: INK, stroke: '#000000', lineWidth: 5, position: p}));
  s.props.add(pins);
  dot.put(B.add(v2(0, -JAW / 2 - W.dot)));
  s.spawn(shakeFx(s, 30, 0.45));
  s.whiteout.opacity(0.35);
  s.spawn(s.whiteout.opacity(0, 0.3, easeOutCubic));
  s.spawn(m.lid(1, 0.05));

  // ================================================= 11 it can't move. At all.
  yield* syncTo('still', 0);
  yield* syncTo('letGo10', 0.1);
  yield* fig.pose({...STAND, torso: 14, head: 10, leftShoulder: -140, leftElbow: -80, rightShoulder: -140, rightElbow: -80}, 0.1);
  s.spawn(fig.y(yS, 0.3, easeOutCubic));
  yield* syncTo('peek', 0);
  yield* stand({head: -24, torso: -4, leftShoulder: -40, leftElbow: -60, rightShoulder: -50, rightElbow: -60}, 0.35);
  yield* syncTo('try1', 0);
  s.spawn(fig.pose({...RECOIL, head: -10}, 0.12));
  yield* strain(0.45, 5);
  yield* syncTo('try2', 0);
  yield* strain(0.45, 7);
  s.spawn(m.gaze(v2(-10, 8), 0.3));
  yield* syncTo('all60', 0);
  s.spawn(shadow(s, third));
  const cn = [A.add(v2(-84, -56)), B.add(v2(100, -4)), m.V().add(v2(120, -96))];
  rd.on = 0;
  s.spawn(read.clear());
  const R3 = cn.map(p => {
    const r = new Readout(s.fx, t => s.spawn(t), () => s.zoom(), 34);
    r.at(() => p);
    s.spawn(r.show('60°'));
    return r;
  });
  s.spawn(m.arc(0, 0.3));
  yield* laugh(0.8, CHEER);
  yield* syncTo('proud', 0);
  yield* fig.pose({...STAND, torso: -6, head: -10, leftShoulder: 40, leftElbow: -100, rightShoulder: 40, rightElbow: -100}, 0.25);
  // Out he goes. Except a triangle has an inside.
  yield* syncTo('walk11', 0);
  yield* fig.face(-1, 0.1);
  s.spawn(camGo(s, () => v2(XV - 330, camY(1.2)), 1.2, 1.0));
  fig.setPose({torso: 5, head: 0});
  const gone = s.at(fig.bones.head).sub(v2(fig.x(), 0));
  const lineX = (y: number) => A.x + (A.y - y) / Math.sqrt(3);
  const xHit = lineX(gone.y) + (37.7 + JAW / 2) / Math.sin(Math.PI / 3) - gone.x + 14;
  yield* walk(xHit, 'head11', 3);
  s.spawn(shakeFx(s, 8, 0.2));
  s.spawn(chips(s, s.at(fig.bones.head).add(v2(-34, -10)), INK, 6, 180));
  s.spawn(all(fig.pose({...STAND, torso: -22, head: -16, leftShoulder: -40, rightShoulder: -30}, 0.12), fig.x(xHit + 48, 0.2, easeOutCubic)));
  yield* syncTo('rub11', 0);
  yield* stand({head: 12, torso: 4, leftShoulder: -150, leftElbow: -110}, 0.25);
  // The rod's inner face at height h.
  const face = (h: number) => v2(lineX(FLOOR - h) + JAW / 2 + 5, FLOOR - h);
  yield* syncTo('tap1', 0.3);
  s.spawn(fig.x(xHit + 32, 0.25));
  yield* toBody(s, {x: xHit + 32, y: yS, base: {torso: -4, head: 4}, rh: face(150).add(v2(20, 0))}, 0.22);
  for (const q of ['tap1', 'tap2'] as Cue[]) {
    yield* syncTo(q, 0.07);
    yield* toBody(s, {x: xHit + 32, y: yS, base: {torso: -2, head: 6}, rh: face(150)}, 0.07);
    s.spawn(toBody(s, {x: xHit + 32, y: yS, base: {torso: -4, head: 4}, rh: face(150).add(v2(24, 0))}, 0.12));
    yield* waitFor(0.02);
  }
  // He knows better. He does it anyway.
  const XK = face(84).x + 88;
  for (const r of R3) s.spawn(r.clear());
  yield* syncTo('kw11', 0.1);
  yield* toBody(s, {x: XK + 14, y: yS, base: {torso: -14, head: 8, rightHip: 46, rightKnee: 70, leftShoulder: -60, rightShoulder: 50}}, 0.4);
  yield* syncTo('kick11', 0.1);
  yield* toBody(s, {x: XK, y: yS, base: {torso: -26, head: 6, leftShoulder: 40, rightShoulder: -50}, rf: face(84)}, 0.1, easeInCubic);
  yield* syncTo('kick11', 0);
  s.spawn(chips(s, face(84), INK, 6, 200));
  s.spawn(shakeFx(s, 6, 0.15));
  yield* syncTo('ouch11', 0);
  yield* sore(['oh0', 'oh1', 'oh2'], 34, -4);

  // ================================================= 12 peace
  yield* syncTo('sad', 0);
  s.spawn(m.lid(0.55, 0.5));
  s.spawn(m.gaze(v2(-6, 12), 0.5));
  yield* stand({head: 6}, 0.3);
  yield* syncTo('turn12', 0);
  s.spawn(camGo(s, () => v2(XV - 210, camY(1.2)), 1.2, 1.0));
  yield* walk(XV - 166, at('pat1') - 0.35, 3);
  yield* fig.face(1, 0.05);
  const pat = v2(XV - 78, FLOOR - 78 * Math.sqrt(3) + JAW / 2);
  yield* toBody(s, {x: XV - 166, y: yS, base: {torso: 10, head: 12}, rh: pat.add(v2(-6, 26))}, 0.2);
  for (const q of ['pat1', 'pat2'] as Cue[]) {
    yield* syncTo(q, 0.08);
    yield* toBody(s, {x: XV - 166, y: yS, base: {torso: 10, head: 12}, rh: pat.add(v2(0, 5))}, 0.08);
    s.spawn(toBody(s, {x: XV - 166, y: yS, base: {torso: 10, head: 12}, rh: pat.add(v2(-6, 26))}, 0.14));
    yield* waitFor(0.02);
  }
  s.spawn(m.gaze(v2(-12, 0), 0.3));
  s.spawn(m.lid(0.9, 0.3));
  yield* syncTo('nod12', 0);
  s.spawn(camGo(s, () => v2(XV - 280, 30), 1.0, 0.5));
  s.spawn(stand({head: -26, rightShoulder: -120, rightElbow: -20}, 0.25));
  s.spawn(dot.look(v2(4, 5), 0.2));
  // The point takes its line back, the way it came.
  yield* syncTo('undo', 0);
  dot.put(B);
  third.points(() => [A, dot.p]);
  pins[1].remove();
  yield* drive('undone', u => dot.put(Vector2.lerp(B, A, easeInOutCubic(u))));
  third.remove();
  pins[0].remove();
  s.spawn(dot.hop(A.add(v2(-60, JAW / 2 - W.dot)), 0.25, 40));
  // It could bite now.
  yield* syncTo('hush12', 0);
  s.spawn(fig.pose({...RECOIL, torso: -8, head: -16}, 0.25));
  yield* m.th(55, 0.5, easeInOutSine);
  yield* waitFor(0.35);
  yield* syncTo('yawn', 0);
  read.at(() => m.V().add(v2(0, 120 - 0)));
  read.at(() => v2(XV - 20, FLOOR - 120));
  rd.on = 1;
  s.spawn(
    (function* () {
      while (m.th() < 100) yield* waitFor(1 / 60);
      s.spawn(read.show(deg(m.th())));
      while (useTime() < at('flat12')) {
        read.set(deg(m.th()));
        yield* waitFor(1 / 60);
      }
      read.set('180°');
      s.spawn(read.wave());
    })(),
  );
  s.spawn(m.lid(0.5, 1.6));
  s.spawn(camGo(s, () => v2(XV - 60, camY(0.95)), 0.95, 1.8));
  s.spawn(chain(waitFor(0.5), stand({head: -20}, 0.4), fig.pose({head: 4}, 1.0)));
  s.spawn(m.V(v2(XV, FLOOR - 4), at('flat12') - at('yawn')));
  yield* m.th(180, at('flat12') - at('yawn'), t => (t < 0.75 ? easeInOutSine(t / 0.75) * 0.86 : 0.86 + 0.14 * ((t - 0.75) / 0.25) ** 2));
  s.spawn(shakeFx(s, 8, 0.3));
  yield* syncTo('sleep', 0);
  s.spawn(m.lid(0.07, 0.7, easeInOutSine));
  s.spawn(fig.pose({...THINK, head: 14}, 0.3));
  yield* waitFor(0.8);
  s.spawn(read.clear());
  yield* syncTo('walkE', 0);
  s.spawn(camGo(s, () => v2(1500, camY(1.6)), 1.6, 1.9));
  yield* walk(W.xe, at('leanE') - 0.35, 6);
  yield* fig.face(1, 0.08);
  const rs = (h: number) => v2(1330 + S1 / 2 - h / Math.sqrt(3) + ROD * 0.6, FLOOR - h);
  const rest: Body = {x: W.xe, y: yS, base: {torso: -3, head: 0, leftHip: -14, rightHip: -26, rightKnee: 6}, lh: rs(80)};
  yield* toBody(s, rest, 0.25);
  yield* syncTo('dotE', 0.45);
  yield* dot.hop(v2(1330, FLOOR - TH - ROD * 1.4 - W.dot + 2), 0.44, 90);
  s.spawn(dot.look(v2(4, -2), 0.3));
  // Something falls. Something with depth.
  yield* syncTo('lookE', 0);
  s.spawn(dot.look(v2(4, -6), 0.3));
  yield* fig.pose({head: -34, torso: -3}, 0.35, easeInOutSine);
  yield* syncTo('dropE', 0);
  const cube = new Node({});
  const spin = createSignal(0);
  const V3 = [0, 1, 2, 3, 4, 5, 6, 7].map(i => [i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1]);
  const proj = (p: number[]) => {
    const [ca, sa] = [Math.cos(spin()), Math.sin(spin())];
    const [cb, sb] = [Math.cos(0.5), Math.sin(0.5)];
    const x = p[0] * ca + p[2] * sa;
    const z = -p[0] * sa + p[2] * ca;
    return v2(x * 31, (p[1] * cb - z * sb) * 31);
  };
  for (let i = 0; i < 8; i++) for (const b of [1, 2, 4]) if (!(i & b)) cube.add(new Line({points: () => [proj(V3[i]), proj(V3[i | b])], stroke: INK, lineWidth: 7, lineCap: 'round'}));
  s.props.add(cube);
  const fly = (k: 'dropE' | 'bE') => (_: number, t: number) => {
    const f = flights[k];
    const q = f.path[Math.min(f.path.length - 1, Math.round(t * 60))];
    cube.position(v2(q[0], q[1]));
    spin(T() * 2.2);
  };
  yield* drive('bonkE', fly('dropE'));
  s.spawn(shakeFx(s, 12, 0.3));
  s.spawn(all(chain(fig.pose({head: 34, torso: 18, leftShoulder: 40, rightShoulder: 30, leftElbow: -30, rightElbow: -30}, 0.08), waitFor(0.3), fig.pose({...STAND, head: 14, torso: 6, leftShoulder: -150, leftElbow: -110}, 0.25)), dot.hop(dot.p, 0.3, 40)));
  yield* drive('cubeLand', fly('bE'));
  s.spawn(squash(cube, 0.25, 0.25));
  s.spawn(spin(spin() + 0.9, 1.6, easeOutCubic));
  yield* syncTo('huhE', 0);
  read.on(() => cube.position().add(v2(0, -46)), 70);
  s.spawn(read.show('3D ?'));
  s.spawn(fig.pose({...STAND, head: 22, torso: 10}, 0.3));
  yield* syncTo('black', 0);
  s.blackout.opacity(1);
  yield* waitFor(1);
  void [linear, dir, Angle, BASE];
}

/** A soft glow along the new side. */
function* shadow(_s: TurnStage, l: Line): ThreadGenerator {
  l.shadowColor('#ffffff');
  yield* l.shadowBlur(40, 0.2).to(0, 0.6);
}
