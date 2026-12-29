import {Line, Node} from '@motion-canvas/2d';
import {all, chain, createSignal, easeInCubic, easeInOutCubic, easeInQuad, easeOutCubic, linear, ThreadGenerator, useTime, Vector2, waitFor} from '@motion-canvas/core';
import {Pose} from '../../components/StickFigure';
import {Body, camY, gait, moves, setBody, solve, toBody, v2} from '../../first_angle/parts';
import {chips, shakeFx} from '../../first_turn/acts/fx';
import {BOW, turner} from '../../first_turn/acts/kit';
import {camGo, CROUCH, FLOOR, LAUGH, RECOIL, SIT, STAND, TurnStage} from '../../first_turn/world';
import {at, Cue, syncTo, world as W} from '../cues';
import {drive, Foe, fly, HR, left, lob, LW, mean, pour, Pts, reg, sit, slash, sprint} from '../foe';
import {burst, DARK, tally} from '../live';

/** Cold open to beat 3: a point, a line, a pair of jaws, and the triangle he makes by winning. */
export const XW = 3100;
export const X3 = 870;
export const R3 = 133;
export const TEAL = '#2ec4b6';
export const FL = FLOOR - LW / 2;
const D = Math.PI / 180;

export function kitFor(s: TurnStage) {
  const m = moves(s);
  const {fig, yS, yC} = m;
  const pz = (p: Pose, d = 0.2) => fig.pose({...STAND, ...p}, d, easeOutCubic);
  const cam = (x: number | (() => number), z: number, d: number, up = 0) => s.spawn(camGo(s, () => v2(typeof x === 'number' ? x : x(), camY(z) - up), z, d));
  const hit = (p: Vector2, amp = 12, r = 70) => {
    s.spawn(shakeFx(s, amp, 0.28));
    s.spawn(burst(s, p, r));
  };
  const face = (d: 1 | -1) => fig.scale.x(d * Math.abs(fig.scale.x()));
  const fist = () => s.at(fig.bones.rightFist);
  const skull = () => s.at(fig.bones.head);
  /** Jump on the spot (or to x), landing on a cue, height from real gravity. */
  const jump = function* (to: Cue, x: number, tuck: Pose, spin = 0): ThreadGenerator {
    const x0 = fig.x();
    const T = left(to);
    s.spawn(chain(fig.pose({...STAND, ...tuck}, T * 0.45, easeOutCubic), fig.pose(STAND, T * 0.5)));
    yield* drive(to, (u, t) => {
      fig.position(lob(v2(x0, yS), v2(x, yS), T, t));
      fig.rotation(spin * u);
    });
    fig.rotation(0);
  };
  /** Thrown: tumble to x and land on his backside. */
  const tossed = function* (to: Cue, x: number, spin: number, up = 0): ThreadGenerator {
    const a = fig.position();
    const T = left(to);
    s.spawn(fig.pose({...SIT, torso: -10, head: -20, leftShoulder: -140, rightShoulder: -120, rightKnee: 40}, 0.2));
    yield* drive(to, (u, t) => {
      fig.position(lob(a, v2(x, FLOOR - 9), T, t).add(v2(0, -up * 4 * u * (1 - u))));
      fig.rotation(spin * u);
    });
    fig.rotation(0);
    hit(v2(x, FLOOR), 14, 60);
    s.spawn(chips(s, v2(x, FLOOR), '#c9d6ff', 7, 220));
    s.spawn(fig.pose({...SIT, torso: 16, head: 18}, 0.12, easeOutCubic));
  };
  const up = (d: number, p: Pose = {}) => all(fig.pose({...STAND, ...p}, d, easeOutCubic), fig.y(yS, d, easeOutCubic));
  return {...m, pz, cam, hit, face, fist, skull, jump, tossed, up, yC};
}
export type Kit = ReturnType<typeof kitFor>;

/** The last sprint of the fight, used twice: as the cold open and as the real thing. */
export function* chase(s: TurnStage, k: Kit, foe: Foe, x0: number, ring0: number, trip: Cue, down: Cue, end: Cue, ringEnd: number): ThreadGenerator {
  const {fig, yS} = k;
  const R = 330;
  const c0 = v2(ring0, FL - R);
  const ringAt = (x: number) => {
    foe.wear(reg(96, R, v2(x, c0.y), ((x - ring0) / R / D)), v2(x, c0.y), 0);
  };
  foe.spoke(1);
  foe.w(LW * 1.5);
  foe.size(3.4);
  foe.be('π');
  foe.teeth(1);
  s.spawn(pour(s, foe, end, R));
  foe.mad(1);
  foe.mouth(0.8);
  foe.look(v2(4, 0));
  const ringTrip = XW - 720;
  k.face(1);
  s.spawn(
    drive(trip, u => {
      const e = 0.55 * u + 0.45 * u * u;
      ringAt(ring0 + (ringTrip - ring0) * e);
    }),
  );
  s.spawn(
    (function* () {
      const T = left(trip);
      while (useTime() < at(trip) - 0.25) {
        s.spawn(shakeFx(s, 7, 0.24));
        yield* waitFor(Math.min(0.24, T));
      }
    })(),
  );
  yield* drive(trip, u => {
    const back = Math.sin(u * 9) > 0.55;
    // He checks behind him. He should not have.
    fig.scale.x(Math.abs(fig.scale.x()));
    const x = x0 + (XW - 30 - x0) * u;
    const g = gait(x, 126);
    const p = Math.sin((x * Math.PI) / 126);
    setBody(s, {x, y: yS + g.dy * 0.8 - 12 * Math.abs(p), base: {...g.pose, leftKnee: g.pose.leftKnee! * 1.7, rightKnee: g.pose.rightKnee! * 1.7, torso: 26, head: back ? -52 : -12, leftShoulder: back ? -150 + 20 * p : 66 * p, rightShoulder: back ? -140 - 20 * p : -66 * p, leftElbow: back ? -20 : -86, rightElbow: back ? -20 : -86}});
  });
  k.hit(v2(XW, FLOOR - 40), 10, 50);
  s.spawn(
    drive(end, u => {
      ringAt(ringTrip + (ringEnd - ringTrip) * (0.75 * u + 0.25 * u * u));
    }),
  );
  // Head over heels across it: he lands sitting, facing what is coming.
  const a = fig.position();
  const T = left(down);
  s.spawn(fig.pose({...SIT, torso: 20, head: 20, leftShoulder: -120, rightShoulder: -130}, 0.15));
  let turned = false;
  yield* drive(down, (u, t) => {
    fig.position(lob(a, v2(XW + 138, FLOOR - 9), T, t));
    if (u > 0.5 && !turned) {
      turned = true;
      k.face(-1);
    }
    fig.rotation(360 * u);
  });
  fig.rotation(0);
  s.spawn(shakeFx(s, 14, 0.3));
  s.spawn(chips(s, v2(XW + 138, FLOOR), foe.col(), 7, 220));
}

export function* duelAct(s: TurnStage, k: Kit, foe: Foe, wedge: Node): ThreadGenerator {
  const {fig, yS, yC, pz, cam, hit, face, fist, skull, jump, tossed, up, laugh, sore} = k;
  const tr = turner(s);
  const say = (p: Vector2) => foe.head(p);

  // ================================================= cold open: the last two seconds of the fight
  s.blackout.opacity(0);
  s.cam(() => v2(fig.x() - 190, camY(1)));
  s.zoom(1);
  yield* chase(s, k, foe, XW - 1900, XW - 2600, 'cTrip', 'cDown', 'cBlack', XW - 215);
  s.spawn(fig.pose({...SIT, torso: -14, head: -26, leftShoulder: -130, rightShoulder: -120, leftElbow: -40, rightElbow: -50}, 0.15));
  yield* syncTo('cBlack', 0);
  s.blackout.opacity(1);

  // ================================================= the point
  yield* waitFor(0.1);
  foe.pts([]);
  foe.be('');
  foe.teeth(0);
  foe.spoke(0);
  foe.w(LW);
  foe.size(1);
  foe.mad(0);
  foe.mouth(0);
  foe.tilt(0);
  foe.node.opacity(0);
  wedge.opacity(0);
  face(1);
  fig.position(v2(0, yS));
  fig.setPose(STAND);
  s.cam(v2(90, camY(1.75)));
  s.zoom(1.75);
  yield* syncTo('up', 0);
  s.spawn(s.blackout.opacity(0, 0.15));
  yield* syncTo('title', 0);
  s.spawn(s.title.opacity(1, 0.15));
  yield* syncTo('drop', 0);
  s.spawn(chain(waitFor(0.35), s.title.opacity(0, 0.2, easeInCubic)));
  s.spawn(pz({head: -34, torso: -3}, 0.3));
  foe.node.opacity(1);
  const top = v2(W.headDx, W.headTop - HR);
  yield* drive('bonk', (_, t) => say(v2(W.headDx, -600 + (W.g * t * t) / 2)));
  say(top);
  hit(top.add(v2(0, 16)), 14, 80);
  s.spawn(chain(pz({head: 36, torso: 20, leftShoulder: 40, rightShoulder: 30}, 0.07), waitFor(0.15), pz({head: 16, torso: 6, leftShoulder: -150, leftElbow: -112}, 0.2)));
  s.spawn(foe.hop(v2(150, FLOOR - HR), left('land1')));
  yield* syncTo('gig1', 0);
  foe.look(v2(-4, -4));
  s.spawn(foe.giggle(0.55));
  yield* syncTo('windF', 0.2);
  // You think that's funny?
  const flickAt = v2(118, FLOOR - 22);
  yield* all(fig.pose(solve(s, {x: 40, y: yC, base: CROUCH, rh: flickAt.add(v2(-34, 0))}), 0.2), fig.y(yC, 0.2), fig.x(40, 0.2));
  yield* syncTo('flick', 0.06);
  yield* toBody(s, {x: 44, y: yC, base: {...CROUCH, torso: 40}, rh: flickAt.add(v2(20, -6))}, 0.06);
  hit(v2(140, FLOOR - 20), 6, 50);
  foe.mouth(0.9);
  s.spawn(drive(0.4, u => say(v2(150 + 2100 * u, FLOOR - HR - 260 * u))));
  yield* waitFor(0.12);
  yield* up(0.2, {torso: -6, head: -8});
  // Dusts off his hands. Job done.
  yield* syncTo('dust', 0);
  for (let i = 0; i < 2; i++) {
    yield* pz({torso: -4, head: -6, leftShoulder: -56, leftElbow: -50, rightShoulder: -40, rightElbow: -70}, 0.11);
    yield* pz({torso: -4, head: -6, leftShoulder: -40, leftElbow: -70, rightShoulder: -56, rightElbow: -50}, 0.11);
  }
  yield* syncTo('round', 0);
  // It went all the way round.
  const hb = skull().add(v2(-52, 4));
  foe.mouth(1);
  yield* drive('back', u => say(Vector2.lerp(v2(-1100, hb.y - 40), hb, u)));
  hit(hb, 16, 90);
  s.spawn(chain(pz({torso: 40, head: 34, leftShoulder: 60, rightShoulder: 70, leftHip: 26, rightHip: -20}, 0.07), waitFor(0.12), pz({torso: 8, head: 10, leftShoulder: -140, leftElbow: -116}, 0.2)));
  s.spawn(fig.x(74, 0.25, easeOutCubic));
  yield* foe.hop(v2(230, FLOOR - HR), at('land2') - at('back'));
  yield* syncTo('gig2', 0);
  s.spawn(foe.giggle(0.5));
  yield* syncTo('mad', 0);
  yield* pz({torso: 12, head: 14, leftShoulder: 30, leftElbow: -70, rightShoulder: 20, rightElbow: -90}, 0.12);
  // Miss. Miss. Miss.
  cam(210, 1.65, 0.8);
  const stomp = function* (c: Cue, px: number, next: number): ThreadGenerator {
    const x = px - 34;
    const T = left(c);
    yield* toBody(s, {x, y: yS - 24, base: {torso: -8, head: 22, rightHip: -96, rightKnee: 90, leftShoulder: -80, rightShoulder: -60}}, T * 0.62);
    s.spawn(foe.hop(v2(next, FLOOR - HR), 0.26));
    yield* toBody(s, {x, y: yS, base: {torso: 16, head: 20, rightHip: -20, rightKnee: 6, leftShoulder: 30, rightShoulder: 40}}, Math.max(0.03, left(c)), easeInCubic);
    s.spawn(shakeFx(s, 8, 0.2));
    s.spawn(chips(s, v2(px, FLOOR), foe.col(), 5, 160));
  };
  yield* stomp('st1', 230, 370);
  yield* stomp('st2', 370, 220);
  yield* stomp('st3', 220, 340);
  // Both feet.
  foe.look(v2(-3, -5));
  yield* all(fig.pose(CROUCH, 0.1), fig.y(yC, 0.1));
  s.spawn(chain(waitFor(0.12), all(foe.mouth(1, 0.1), foe.look(v2(0, -7), 0.1))));
  yield* jump('st4', 340, {leftHip: -80, leftKnee: 110, rightHip: -80, rightKnee: 110, leftShoulder: -150, rightShoulder: -150});
  foe.mouth(0);
  foe.size(0);
  hit(v2(340, FLOOR), 24, 110);
  s.spawn(chips(s, v2(340, FLOOR), foe.col(), 10, 300));
  yield* all(fig.pose({...CROUCH, torso: 30}, 0.07), fig.y(yC + -20, 0.07));
  yield* up(0.14, {head: 20});
  yield* syncTo('twist', 0);
  for (let i = 0; i < 4; i++) yield* pz({head: 22, torso: 6, rightHip: -6 + (i % 2 ? 14 : -10), leftShoulder: -20, rightShoulder: -20, leftElbow: -100, rightElbow: -100}, 0.09);
  yield* syncTo('ha1', 0);
  s.spawn(laugh(0.55, LAUGH));

  // ================================================= the line: a point, stretched
  yield* syncTo('sprout', 0);
  foe.closed(false);
  foe.size(1);
  const half = createSignal(0);
  s.spawn(half(140, 0.3, easeOutCubic));
  yield* drive(0.32, () => foe.wear([v2(340 - half(), FL), v2(340 + half(), FL)], v2(340 + half() + 4, FL - 10)));
  foe.look(v2(-4, -5));
  foe.mad(1);
  yield* syncTo('huh1', 0);
  yield* pz({head: 34, torso: 14}, 0.12);
  cam(520, 1.35, 0.7);
  yield* waitFor(0.12);
  s.spawn(foe.mouth(0.5, 0.1));
  yield* syncTo('fling', 0.1);
  // Its far end kicks up under his feet.
  const piv = v2(480, FL);
  const tilt = (a: number, bend: number): Pts => Array.from({length: 9}, (_, i) => {
    const r = (280 * i) / 8;
    return piv.add(v2(-Math.cos((a - bend * (i / 8)) * D) * r, -Math.sin((a - bend * (i / 8)) * D) * r));
  });
  yield* drive('fling', u => {
    const a = 30 * u * u;
    foe.wear(tilt(a, 8 * u), piv.add(v2(4, -10)));
    fig.y(yS - Math.sin(a * D) * 140);
  });
  s.spawn(drive(0.4, u => foe.wear(tilt(30 + 60 * easeOutCubic(u) , 34 * Math.exp(-4 * u) * Math.cos(u * 14)), piv.add(v2(4, -10)))));
  yield* tossed('butt1', 780, 400, 60);
  face(-1);

  // ---- it stands up, and it is taller than him.
  const L = 270;
  const C = Vector2.createSignal(v2(480, FL - L / 2));
  const A = createSignal(0);
  const rod = () => {
    const d = v2(Math.sin(A() * D), -Math.cos(A() * D));
    foe.wear([C().add(d.scale(-L / 2)), C().add(d.scale(L / 2))], C().add(d.scale(L / 2)));
  };
  /** One swing of the staff: starts slow, arrives like a hit. */
  const swing = function* (to: Cue | number, c: Vector2, a: number, ease = easeInCubic): ThreadGenerator {
    const c0 = C();
    const a0 = A();
    yield* drive(to, u => {
      C(Vector2.lerp(c0, c, ease(u)));
      A(a0 + (a - a0) * ease(u));
      rod();
    });
  };
  yield* syncTo('stand1', 0);
  foe.be('');
  foe.col('#ffd23f');
  s.spawn(tally(s, '1', '#ffd23f', v2(640, -112), 190, 0.55));
  // Its face climbs to the top: now it is a staff.
  yield* drive(0.16, u => foe.wear([v2(480, FL), v2(480, FL - L)], v2(480, FL - L * easeOutCubic(u))));
  rod();
  foe.look(v2(4, 0));
  foe.mouth(0);
  s.spawn(foe.giggle(0.3));
  s.spawn(up(0.3));
  yield* syncTo('guard', 0.05);
  const X = 780;
  s.spawn(fig.pose({...STAND, torso: 10, head: -4, leftHip: 16, rightHip: -24, rightKnee: 16, leftShoulder: -50, leftElbow: -90, rightShoulder: -64, rightElbow: -76}, 0.15));
  cam(690, 1.6, 0.5);
  yield* swing(0.2, v2(600, FL - L / 2 - 14), -14, easeOutCubic);
  yield* syncTo('w1', 0.2);
  const HD = skull().add(v2(-6, -34));
  const hold = (e: Vector2, a: number, back = 0) => e.sub(v2(Math.sin(a * D), -Math.cos(a * D)).scale(L / 2 - back));
  yield* swing('w1', hold(HD, 62), 62);
  hit(HD, 14, 80);
  s.spawn(slash(s, v2(600, 170), 200, -120, -30, foe.col()));
  s.spawn(chain(pz({torso: 26, head: 36, leftShoulder: 30, rightShoulder: 20}, 0.06), waitFor(0.1), pz({torso: 4, head: 4}, 0.12)));
  // Low!
  yield* waitFor(0.06);
  yield* swing(0.14, v2(560, FL - 60), 70, easeOutCubic);
  s.spawn(
    (function* () {
      yield* syncTo('w2', 0.2);
      const T = 0.62;
      const y0 = yS;
      s.spawn(chain(fig.pose({...STAND, torso: 14, leftHip: -96, leftKnee: 120, rightHip: -84, rightKnee: 116, leftShoulder: -120, rightShoulder: -130}, 0.16), waitFor(0.24), fig.pose({...STAND, torso: 6}, 0.18)));
      for (let j = 0; j < 2; j++) {
        yield* drive(j ? 0.36 : 0.36, (_, t) => fig.y(y0 - ((W.g * 1.35 * 0.36) / 2) * 1.6 * t + ((W.g * 1.35 * 1.6) / 2) * t * t));
        fig.y(y0);
        if (!j) {
          yield* waitFor(Math.max(0, at('w3') - 0.18 - useTime()));
          s.spawn(chain(fig.pose({...STAND, torso: 14, leftHip: -96, leftKnee: 120, rightHip: -84, rightKnee: 116, leftShoulder: -120, rightShoulder: -130}, 0.12), waitFor(0.08), fig.pose({...STAND, torso: 6}, 0.14)));
        }
      }
      void T;
    })(),
  );
  yield* swing(at('w2') - useTime() + 0.1, v2(930, FL - 6), 90, easeInOutCubic);
  s.spawn(slash(s, v2(780, FLOOR - 20), 170, 180, 60, foe.col(), 10));
  yield* swing(at('w3') - useTime() + 0.08, v2(560, FL - 6), 90, easeInOutCubic);
  // Gut.
  yield* swing(0.08, v2(500, 190), 90, easeOutCubic);
  yield* swing('w4', v2(X - 26 - L / 2, 186), 92);
  hit(v2(X - 26, 186), 12, 70);
  s.spawn(all(fig.pose({...STAND, torso: 44, head: 30, leftHip: -10, rightHip: -30, leftShoulder: -40, rightShoulder: -50}, 0.07), fig.x(X + 40, 0.2, easeOutCubic)));
  const X1 = X + 40;
  yield* waitFor(0.05);
  // Two he blocks.
  const G: Pose = {...STAND, torso: 4, head: -4, leftHip: 18, rightHip: -26, rightKnee: 18, leftShoulder: -96, leftElbow: -74, rightShoulder: -104, rightElbow: -66};
  const blk = (y: number) => v2(X1 - 58, y);
  s.spawn(fig.pose(G, 0.12));
  yield* swing(0.09, v2(620, 60), 10, easeOutCubic);
  yield* swing('w5', hold(blk(112), 66, 14), 66);
  hit(blk(112), 8, 50);
  s.spawn(fig.x(X1 + 14, 0.08));
  yield* swing(0.12, v2(620, 200), 130, easeOutCubic);
  s.spawn(fig.pose({...G, leftShoulder: -40, leftElbow: -60, rightShoulder: -48, rightElbow: -50, torso: 14}, 0.1));
  yield* swing('w6', hold(blk(176), 104, 14), 104);
  hit(blk(176), 8, 50);
  s.spawn(fig.x(X1 + 24, 0.08));
  // The big one: it goes up, and up...
  const X2 = X1 + 24;
  s.spawn(foe.mouth(0.9, 0.2));
  s.spawn(fig.pose({...STAND, torso: 6, head: -24, leftHip: 18, rightHip: -26, rightKnee: 18, leftShoulder: -40, leftElbow: -80, rightShoulder: -50, rightElbow: -80}, 0.2));
  yield* swing('over', v2(X2 - 210, -90), -34, easeOutCubic);
  // ... and he catches it between his palms.
  const palms = v2(X2 - 66, 96);
  s.spawn(toBody(s, {x: X2, y: yS + 16, base: {torso: 6, head: 2, leftHip: 26, leftKnee: 20, rightHip: -40, rightKnee: 44}, rh: palms.add(v2(0, -10)), lh: palms.add(v2(0, 12))}, 0.15));
  yield* swing('catch', hold(palms, 84, 34), 84);
  hit(palms, 18, 100);
  s.whiteout.opacity(0.25);
  s.spawn(s.whiteout.opacity(0, 0.2));
  // Nose to nose.
  yield* waitFor(0.12);
  s.spawn(foe.mouth(0, 0.1));
  s.spawn(foe.mad(0, 0.2));
  cam(X2 - 90, 2.1, 0.35);
  yield* syncTo('grin1', 0);
  foe.look(v2(5, 4));
  yield* fig.pose({head: -10}, 0.12);
  s.spawn(foe.mouth(0.6, 0.1));
  yield* syncTo('yank', 0.1);
  cam(X2 - 60, 1.55, 0.4);
  const grip = () => fist();
  s.spawn(all(fig.pose({...STAND, torso: -4, head: -20, leftHip: 16, rightHip: -20, rightShoulder: -160, rightElbow: -10, leftShoulder: 30, leftElbow: -90}, 0.12), fig.y(yS, 0.12)));
  yield* drive('twirl', u => {
    C(Vector2.lerp(C(), grip(), 0.4 + 0.6 * u));
    A(84 + 60 * u);
    rod();
  });
  foe.mouth(1);
  yield* drive(0.62, (u, t) => {
    C(grip());
    A(144 + 1296 * (0.3 * u + 0.7 * u * u));
    rod();
    foe.sq(0.12 * Math.sin(t * 60));
  });
  foe.sq(0);
  // Over the knee. Twice.
  const loose = [0, 1].map(() => {
    const n = new Node({opacity: 0, children: [new Line({points: [[-45, 0], [45, 0]], stroke: DARK, lineWidth: LW + 11, lineCap: 'round'}), new Line({points: [[-45, 0], [45, 0]], stroke: () => foe.col(), lineWidth: LW, lineCap: 'round'})]});
    s.props.add(n);
    return n;
  });
  const knee = v2(X2 - 70, FLOOR - 104);
  const kneel = (dy: number): Body => ({x: X2, y: yS, base: {torso: dy > 0 ? 14 : -10, head: dy > 0 ? 20 : -6, rightHip: -84, rightKnee: 84}, rh: knee.add(v2(-22, -LW + dy)), lh: knee.add(v2(30, -LW + dy))});
  s.spawn(toBody(s, kneel(-70), 0.14));
  yield* drive(Math.max(0.05, left('snap1') - 0.07), u => {
    C(Vector2.lerp(C(), knee.add(v2(0, -LW - 70)), u));
    A(1440 - 90 * u);
    rod();
  });
  s.spawn(toBody(s, kneel(0), 0.07, easeInCubic));
  yield* swing('snap1', knee.add(v2(0, -LW)), 1350);
  hit(knee, 14, 90);
  s.spawn(chips(s, knee, foe.col(), 8, 260));
  const bits = (d: number, two: boolean) => {
    const o = knee.add(v2(0, -LW - d));
    foe.wear([o.add(v2(-14, 0)), o.add(v2(-104, -20))], o.add(v2(-104, -20)));
    loose[0].position(o.add(v2(42, two ? -4 : -14)));
    loose[0].rotation(two ? 8 : -12);
    loose[1].position(o.add(v2(two ? 58 : 118, two ? -20 : -32)));
    loose[1].rotation(two ? -34 : -12);
  };
  for (const n of loose) n.opacity(1);
  bits(0, false);
  yield* waitFor(0.08);
  s.spawn(toBody(s, kneel(-60), 0.1));
  yield* drive(0.12, u => bits(60 * u, false));
  yield* syncTo('snap2', 0.06);
  s.spawn(toBody(s, kneel(0), 0.06, easeInCubic));
  yield* drive('snap2', u => bits(60 * (1 - u * u), u > 0.95));
  hit(knee, 14, 90);
  s.spawn(chips(s, knee, foe.col(), 8, 260));
  yield* waitFor(0.1);
  // Over the shoulder.
  yield* syncTo('toss1', 0.06);
  s.spawn(pz({torso: -10, rightShoulder: 60, rightElbow: -20, leftShoulder: 40, head: -8}, 0.14));
  const TT = at('clat') - at('toss1') + 0.06;
  const hd0 = foe.head();
  const e0 = foe.pts()[0];
  const XC = 1010;
  s.spawn(fly(loose[0], v2(XC, FL), TT, 720));
  s.spawn(fly(loose[1], v2(1150, FL), TT, 540));
  yield* drive(TT, (u, t) => {
    const c = lob(hd0.add(e0).scale(0.5), v2(1240, FL), TT, t);
    const a = 200 + 520 * u;
    const d = v2(Math.cos(a * D), Math.sin(a * D)).scale(45);
    foe.wear([c.sub(d), c.add(d)], c.add(d));
  });
  s.spawn(shakeFx(s, 6, 0.2));
  foe.wear([v2(1195, FL), v2(1285, FL)], v2(1290, FL - 9));
  foe.mouth(0);
  foe.look(v2(-4, 0));
  cam(X2 + 130, 1.5, 0.5);
  yield* syncTo('bow1', 0);
  s.spawn(fig.pose({...BOW, torso: 58}, 0.16, easeOutCubic));
  yield* syncTo('ha2', 0);
  s.spawn(laugh(0.8, LAUGH));

  // ================================================= the angle: two pieces and a hinge
  const JL = 98;
  const J = {h: v2(1290, FL - 46), f: 180, o: 60};
  const jaw = (h = J.h, f = J.f, o = J.o) => {
    J.h = h;
    J.f = f;
    J.o = o;
    foe.wear([h.add(v2(Math.cos((f - o / 2) * D), Math.sin((f - o / 2) * D)).scale(JL)), h, h.add(v2(Math.cos((f + o / 2) * D), Math.sin((f + o / 2) * D)).scale(JL))], h);
  };
  const l0 = loose[1].position();
  yield* drive('join', u => {
    const e = easeInCubic(u);
    const h = Vector2.lerp(v2(1290, FL - 9), J.h, e);
    loose[1].position(Vector2.lerp(l0, h.add(v2(-49 * Math.cos(30 * D), -49 * Math.sin(30 * D))), e));
    loose[1].rotation(30 * e);
    foe.wear([v2(1290 - 90, FL).add(v2(0, 0)), h], h);
  });
  loose[1].opacity(0);
  foe.col('#ffb62e');
  s.spawn(tally(s, '2', '#ffb62e', v2(1190, -120), 190, 0.5));
  foe.mad(1);
  jaw();
  hit(J.h, 6, 60);
  const creep = function* (c: Cue, x: number): ThreadGenerator {
    const a = J.h;
    yield* drive(c, u => jaw(v2(a.x + (x - a.x) * u, a.y - 34 * 4 * u * (1 - u)), 180, 60 - 40 * Math.sin(Math.PI * u)));
  };
  foe.look(v2(-5, 0));
  yield* creep('sneak1', 1130);
  yield* creep('sneak2', 1010);
  // ... wait for it...
  const seat = () => fig.position().add(v2(-Math.sign(fig.scale.x()) * 20, 6));
  yield* drive(0.16, u => jaw(v2(1010 + 16 * u, FL - 80 * u), 180, 60 + 40 * u));
  const h0 = J.h;
  yield* drive('bite', u => jaw(Vector2.lerp(h0, seat().add(v2(82, 0)), u * u), 180, 100 - 84 * u * u * u));
  hit(seat(), 20, 100);
  foe.mouth(0.7);
  let gap = 82;
  const clamp = createSignal(1);
  const wag = createSignal(0);
  s.spawn(
    (function* () {
      while (clamp()) {
        const sg = Math.sign(fig.scale.x());
        jaw(seat().add(v2(-sg * gap, 4 + 8 * Math.sin(useTime() * 26) * wag())), sg > 0 ? 0 : 180, 15 + 5 * Math.sin(useTime() * 40));
        yield* waitFor(1 / 60);
      }
    })(),
  );
  // Straight up.
  yield* syncTo('sky', 0);
  s.spawn(fig.pose({...STAND, torso: -10, head: -36, leftShoulder: -170, rightShoulder: -165, leftElbow: -6, rightElbow: -6, leftHip: 24, rightHip: -30, rightKnee: 40}, 0.08));
  const TS = left('skyL');
  yield* drive('skyL', (_, t) => fig.y(yS - (W.g * TS * t) / 2 + (W.g * t * t) / 2));
  s.spawn(shakeFx(s, 8, 0.2));
  wag(1);
  cam(700, 1.25, 0.5);
  const flap = function* (x: number, c: Cue): ThreadGenerator {
    const x0 = fig.x();
    const sg = x > x0 ? 1 : -1;
    face(sg as 1 | -1);
    yield* drive(c, u => {
      const xx = x0 + (x - x0) * u;
      const g = gait(sg * xx, 104);
      const p = Math.sin((sg * xx * Math.PI) / 104);
      setBody(s, {x: xx, y: yS + g.dy * 0.8 - 14 * Math.abs(p), base: {...g.pose, leftKnee: g.pose.leftKnee! * 1.6, rightKnee: g.pose.rightKnee! * 1.6, torso: 16, head: -26, leftShoulder: -150 + 34 * p, rightShoulder: -150 - 34 * p, leftElbow: -20, rightElbow: -20}});
    });
  };
  yield* flap(330, 'rn1');
  yield* flap(980, 'rn2');
  yield* flap(620, 'rn3');
  // Get. Off.
  yield* syncTo('tug', 0);
  wag(0);
  s.spawn(fig.y(yS + 10, 0.1));
  s.spawn(fig.pose({torso: 34, head: -10, leftHip: -20, leftKnee: 40, rightHip: -40, rightKnee: 46, leftShoulder: 76, leftElbow: -6, rightShoulder: 66, rightElbow: -6}, 0.12));
  yield* drive(left('off') - 0.02, (u, t) => {
    gap = 82 + 46 * u + 5 * Math.sin(t * 60);
    fig.x(620 - 34 * u + 2 * Math.sin(t * 70));
  });
  clamp(0);
  yield* syncTo('off', 0);
  hit(seat().add(v2(70, 0)), 12, 80);
  const j1 = J.h;
  s.spawn(drive(0.3, (_, t) => jaw(lob(j1, v2(900, FL - 60), 0.3, t), 180, 60)));
  s.spawn(chain(all(fig.x(560, 0.25, easeOutCubic), pz({torso: 30, head: 10, leftShoulder: 60}, 0.1)), up(0.12)));
  yield* waitFor(0.24);
  face(1);
  cam(700, 1.6, 0.4);
  // Snap. Snap. SNAP.
  loose[0].position(v2(655, FL));
  loose[0].rotation(0);
  const NX = [560, 540, 515];
  for (let i = 0; i < 3; i++) {
    const c = `n${i + 1}` as Cue;
    yield* syncTo(c, 0.24);
    const a = J.h;
    yield* drive(0.13, u => jaw(Vector2.lerp(a, v2(NX[i] + 240, 140), easeOutCubic(u)), 176, 40 + 60 * u));
    s.spawn(all(fig.pose({...RECOIL, torso: -22 - 6 * i, head: -16}, 0.1), fig.x(NX[i], 0.12)));
    const b = J.h;
    yield* drive(c, u => jaw(Vector2.lerp(b, v2(NX[i] + 150, 120), u * u), 178, 100 - 90 * u * u));
    s.spawn(shakeFx(s, 5, 0.12));
  }
  const b1 = J.h;
  s.spawn(drive(0.3, u => jaw(Vector2.lerp(b1, v2(880, 165), easeOutCubic(u)), 180, 10 + 90 * u)));
  yield* syncTo('grab', 0.22);
  yield* toBody(s, {x: 575, y: yC, base: CROUCH, rh: v2(655, FL)}, 0.22);
  yield* syncTo('grab', 0);
  // The piece he left lying there.
  const stick = createSignal(0);
  loose[0].position(() => fist());
  loose[0].rotation(() => stick() * 90);
  s.spawn(chain(waitFor(0.08), stick(1, 0.2)));
  const M = v2(880 - JL * Math.cos(30 * D), 165);
  s.spawn(
    (function* () {
      const a = J.h;
      yield* drive('jam', u => jaw(Vector2.lerp(a, v2(M.x + JL * Math.cos(30 * D), 165), u), 180, 100 - 40 * u * u * u));
    })(),
  );
  yield* toBody(s, {x: M.x - 84, y: yS, base: {torso: 16, head: 0, leftHip: 26, rightHip: -34, rightKnee: 26}, rh: M}, left('jam'), easeInCubic);
  hit(M, 22, 110);
  loose[0].position(M);
  loose[0].rotation(90);
  foe.mad(0);
  foe.look(v2(-5, 0));
  foe.mouth(0);
  yield* waitFor(0.2);
  s.spawn(pz({torso: -4, head: -4, rightShoulder: -50, rightElbow: -60}, 0.2));
  for (const c of ['try1', 'try2'] as Cue[]) {
    yield* syncTo(c, 0);
    yield* drive(0.24, (u, t) => {
      const q = v2(4 * Math.sin(t * 90) * (1 - u), 3 * Math.cos(t * 80) * (1 - u));
      jaw(v2(880, 165).add(q), 180, 60);
      loose[0].position(M.add(q));
    });
  }
  yield* syncTo('ha3', 0);
  s.spawn(laugh(0.6, {...LAUGH, rightShoulder: -86, rightElbow: -4}));
  foe.look(v2(-5, 5));
  yield* waitFor(0.35);
  // It looks at the stick. It counts its sides.
  s.spawn(foe.mad(1, 0.1));
  yield* syncTo('tri', 0);
  loose[0].opacity(0);
  foe.closed(true);
  foe.be('3');
  s.spawn(foe.pop());
  s.spawn(foe.size(1.8, 0.3));
  s.spawn(foe.giggle(0.35));
  s.spawn(foe.spring(reg(3, R3, sit(3, R3, X3)), 0.45, sit(3, R3, X3)));
  void [mean, linear, easeInQuad, tr, sore, sprint, jump];
  yield* syncTo('gulp1', 0);
  yield* all(pz({...RECOIL, torso: -14, head: -10}, 0.14), fig.x(X3 - 230, 0.2, easeOutCubic));
}
