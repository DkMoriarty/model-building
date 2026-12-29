import {Node, Txt} from '@motion-canvas/2d';
import {all, chain, createSignal, easeInCubic, easeInOutCubic, easeInOutSine, easeInQuad, easeOutBack, easeOutCubic, ThreadGenerator, useTime, Vector2, waitFor} from '@motion-canvas/core';
import {Pose} from '../../components/StickFigure';
import {setBody, SOLE, toBody, v2} from '../../first_angle/parts';
import {chips, shakeFx} from '../../first_turn/acts/fx';
import {CHEER, CROUCH, FLOOR, LAUGH, RECOIL, SIT, STAND, TurnStage} from '../../first_turn/world';
import {Beast, LIME, NS} from '../beast';
import {at, Cue, syncTo} from '../cues';
import {apo, drive, fly, Foe, HEAT, hopTo, left, lob, LW, Pip, pol, reg, runAt, sit, slash, sprint} from '../foe';
import {burst, confetti, DARK, mark, NUM, TEAL, YELLOW} from '../live';
import {FL, Kit, XW} from './duel';

/** Something neither of them can beat alone. */
const DANGLE: Pose = {...STAND, torso: 6, head: 24, leftHip: 16, leftKnee: 20, rightHip: -22, rightKnee: 30, leftShoulder: -150, leftElbow: -30, rightShoulder: -140, rightElbow: -30};
const HERO: Pose = {...STAND, torso: 12, head: -8, leftHip: 34, leftKnee: 24, rightHip: -44, rightKnee: 40, leftShoulder: 40, leftElbow: -90, rightShoulder: -92, rightElbow: -4};
const RW = 125;
const R4 = 163;

export function* teamAct(s: TurnStage, k: Kit, foe: Foe, pet: Pip, t5: Node): ThreadGenerator {
  const {fig, yS, yC, pz, cam, hit, face, fist, tossed, up, laugh} = k;
  const b = new Beast(s);
  (s as unknown as {room: (f: () => unknown) => void}).room(() => (b.g() > 0.05 && !b.gone() ? {p: b.pos(), c: LIME} : null));
  const sx = Math.abs(fig.scale.x());
  /** Pi as a wheel: centre, radius, how far it has turned. */
  const ring = (c: Vector2, r: number, rot = 0) => {
    foe.w(LW * (1 + (0.5 * (r - 112)) / 218));
    foe.size(Math.max(0.4, 1.8 + ((r - 112) * 1.6) / 218));
    foe.wear(reg(96, r, c, rot), c, rot);
  };
  const flash = (o: number) => {
    s.whiteout.opacity(o);
    s.spawn(s.whiteout.opacity(0, 0.25));
  };
  const later = (c: Cue, d: number, fn: () => ThreadGenerator) =>
    s.spawn(
      (function* () {
        yield* waitFor(Math.max(0, at(c) + d - useTime()));
        yield* fn();
      })(),
    );

  // ================================================= the floor has something to say
  const cR = foe.head();
  yield* syncTo('rumb', 0);
  s.spawn(shakeFx(s, 9, 0.5));
  s.spawn(pz({head: 10, leftShoulder: -20, rightShoulder: -24}, 0.12));
  s.spawn(foe.mad(0, 0.1));
  s.spawn(foe.mouth(0, 0.1));
  s.spawn(foe.look(v2(5, 5), 0.15));
  yield* syncTo('rumb2', 0);
  s.spawn(shakeFx(s, 16, 0.6));
  s.spawn(pz({...RECOIL, head: 20}, 0.12));
  // Every scrap he ever cut off comes past.
  b.pos(v2(4090, FLOOR - 250));
  cam(3500, 0.8, 1.1);
  b.shards.forEach((h, i) => {
    const x0 = i % 5 === 4 ? 4900 + i * 14 : 2440 - i * 24;
    const t0 = at('scrap') + 0.022 * i;
    const t1 = at('rise1') + (i / NS) * (at('eyes') - at('rise1') - 0.25);
    const x1 = 4090 + 150 * Math.sin(i * 2.4);
    h.lid(0);
    h.mad(1);
    h.look(v2(x1 > x0 ? 1 : -1, 0));
    h.free(v2(x0, h.ground));
    s.spawn(
      (function* () {
        yield* waitFor(Math.max(0, t0 - useTime()));
        const n = Math.max(3, Math.round((t1 - t0) / 0.2));
        yield* drive(t1 - t0, u => {
          const q = (u * n) % 1;
          h.free(v2(x0 + (x1 - x0) * u, h.ground - (u < 1 ? (55 + 9 * (i % 6)) * 4 * q * (1 - q) : 0)));
          h.rot(18 * Math.sin(u * n * Math.PI));
        });
        yield* h.k(1, 0.3, easeInOutCubic);
      })(),
    );
  });
  yield* syncTo('scrap', 0);
  const p5 = t5.position();
  t5.rotation(t5.rotation() % 360);
  s.spawn(fig.pose({...STAND, head: 24, torso: 6, leftShoulder: -40, rightShoulder: -50}, 0.15));
  s.spawn(foe.look(v2(5, 6), 0.2));
  s.spawn(
    chain(
      drive(at('rise1') - useTime(), u => {
        const q = (u * 4) % 1;
        t5.position(v2(p5.x + (4000 - p5.x) * u, p5.y - 70 * 4 * q * (1 - q)));
      }),
      t5.opacity(0, 0.05),
    ),
  );
  yield* waitFor(0.3);
  face(1);
  s.spawn(pz({head: 6, torso: 4}, 0.15));
  // ---- it stands up
  for (const [c, g] of [['rise1', 0.42], ['rise2', 0.72], ['rise3', 1]] as [Cue, number][]) {
    yield* syncTo(c, 0);
    s.spawn(shakeFx(s, 10 + 14 * g, 0.35));
    s.spawn(chips(s, v2(4090, FLOOR), LIME, 9, 420));
    if (c === 'rise1') s.spawn(pz({...RECOIL, head: -4}, 0.12));
    if (c === 'rise2') s.spawn(all(fig.x(fig.x() - 40, 0.25), pz({...RECOIL, head: -16, torso: -14}, 0.2), foe.look(v2(6, -2), 0.2)));
    if (c === 'rise3') s.spawn(pz({...RECOIL, head: -30, torso: -18, leftShoulder: -40, rightShoulder: -40, leftElbow: -100, rightElbow: -110}, 0.2));
    const g0 = b.g();
    s.spawn(
      drive(0.3, u => {
        const e = 1 - Math.exp(-5 * u) * Math.cos(u * 12) * (1 - u);
        b.g(g0 + (g - g0) * e);
        b.pos(v2(4090, FLOOR - 250 * b.g()));
      }),
    );
  }
  yield* syncTo('eyes', 0);
  s.spawn(b.lid(0, 0.1));
  yield* syncTo('roar', 0.16);
  yield* all(b.sq(0.12, 0.16), b.lean(6, 0.16));
  s.spawn(b.open(1.15, 0.1));
  s.spawn(b.sq(-0.06, 0.12));
  s.spawn(b.lean(-9, 0.15));
  s.spawn(shakeFx(s, 30, 0.9));
  flash(0.3);
  for (let i = 0; i < 5; i++) later('roar', 0.1 * i, () => chips(s, b.mouthAt(), i % 2 ? '#ffffff' : LIME, 9, 700));
  // The wind of it.
  const xr = fig.x();
  yield* drive(0.75, (u, t) => {
    fig.x(xr - 70 * easeOutCubic(u));
    setBody(s, {x: fig.x(), y: yS, base: {...STAND, torso: -30 + 3 * Math.sin(t * 60), head: -20, leftHip: -24, rightHip: -34, leftShoulder: 90 + 14 * Math.sin(t * 50), leftElbow: -8, rightShoulder: 104 + 14 * Math.sin(t * 47), rightElbow: -8}});
    foe.mouth(0.2);
    foe.head(cR.add(v2(-6 * Math.sin(t * 50) * (1 - u), 0)));
  });
  s.spawn(b.open(0.3, 0.2));
  s.spawn(b.lean(0, 0.25));
  // ---- the two of them look at each other, and agree about something for the first time
  yield* syncTo('glance', 0);
  cam(3090, 1.28, 0.22, 30);
  s.spawn(pz({head: 0}, 0.12));
  yield* fig.scale.x(-sx, 0.14);
  s.spawn(foe.look(v2(5, 6), 0.1));
  s.spawn(fig.pose({head: -16}, 0.12));
  yield* syncTo('yell', 0);
  s.spawn(foe.mouth(1, 0.06));
  yield* fig.pose({...STAND, torso: -8, head: -26, leftShoulder: -150, rightShoulder: -155, leftElbow: -40, rightElbow: -40}, 0.08);
  s.spawn(drive(0.4, (_, t) => foe.sq(0.05 * Math.sin(t * 70))));

  // ================================================= it takes him. And pi could just leave.
  const [A, B] = b.arms;
  yield* syncTo('snatch', 0.16);
  cam(3500, 0.8, 0.3);
  A.tip(b.pos().add(v2(-260, 0)));
  A.grip(A.tip());
  A.on(1);
  const chest = () => s.at(fig.bones.chest).add(v2(0, 14));
  const a0 = A.tip();
  yield* drive('snatch', u => {
    A.tip(Vector2.lerp(a0, chest(), easeInCubic(u)));
    A.grip(A.tip());
    A.r(70 - 14 * u);
  });
  hit(chest(), 18, 90);
  foe.sq(0);
  A.tip(chest);
  A.grip(chest);
  A.r(52);
  const H = v2(3690, FLOOR - 700);
  const f0 = fig.position();
  s.spawn(fig.pose(DANGLE, 0.15));
  yield* drive('hoist', u => {
    const e = easeInOutSine(u);
    fig.position(Vector2.lerp(f0, H, e).add(v2(90 * Math.sin(Math.PI * u), 0)));
  });
  face(1);
  let held = true;
  s.spawn(b.look(v2(-0.6, -0.9), 0.15));
  s.spawn(b.open(0.8, 0.5));
  s.spawn(
    (function* () {
      while (held) {
        const t = useTime();
        fig.position(H.add(v2(10 * Math.sin(t * 9), 8 * Math.sin(t * 13))));
        for (const [j, q] of [['leftHip', 1], ['rightHip', -1]] as const) fig.joints[j](40 * q * Math.sin(t * 22));
        fig.joints.leftKnee(30 + 26 * Math.sin(t * 22 + 1));
        fig.joints.rightKnee(30 + 26 * Math.sin(t * 22 + 3));
        yield* waitFor(1 / 60);
      }
    })(),
  );
  yield* syncTo('dang', 0);
  s.spawn(foe.look(v2(5, -4), 0.12));
  s.spawn(foe.mouth(0.3, 0.1));
  // Hmm. He did cut you ninety-three times.
  yield* syncTo('think', 0);
  yield* foe.look(v2(-5, 0), 0.12);
  yield* waitFor(0.22);
  yield* foe.look(v2(5, -4), 0.12);
  s.spawn(foe.mad(1, 0.1));
  s.spawn(foe.mouth(0.9, 0.12));
  // The pet lets go.
  yield* syncTo('free', 0);
  pet.lid(0);
  pet.mad(1);
  pet.look(v2(1, -0.4));
  const w0 = pet.node.position();
  const cw = createSignal(cR);
  const topOf = () => cw().add(v2(0, -330 - LW * 0.75 - 16));
  s.spawn(
    chain(
      drive('ram0', u => {
        pet.node.position(Vector2.lerp(w0, topOf(), u).add(v2(150 * Math.sin(Math.PI * u), -120 * Math.sin(Math.PI * u))));
        pet.node.rotation(360 * u);
      }),
      (function* () {
        pet.node.rotation(0);
        pet.node.position(topOf);
      })(),
    ),
  );
  s.spawn(cw(cR.add(v2(-90, 0)), left('ram0'), easeOutCubic));
  yield* drive('ram0', () => ring(cw(), 330, 0));
  // ---- three hundred and thirty of radius, downhill
  const c1 = cw();
  const c2 = v2(3486, cR.y);
  yield* drive('ram', u => {
    cw(Vector2.lerp(c1, c2, u * u));
    foe.w(LW * 1.5);
    foe.wear(reg(96, 330, cw()), cw(), 0);
  });
  hit(v2(3815, FLOOR - 330), 40, 260);
  flash(0.6);
  held = false;
  A.on(0);
  s.spawn(chips(s, v2(3815, FLOOR - 300), LIME, 16, 620));
  s.spawn(chain(all(b.lean(20, 0.12, easeOutCubic), b.pos(v2(4210, FLOOR - 250), 0.3, easeOutCubic), b.open(1.1, 0.08), b.ouch(1, 0.05)), all(b.lean(0, 0.5, easeOutBack), b.ouch(0, 0.3), b.open(0.1, 0.3))));
  const c3 = v2(3380, cR.y);
  s.spawn(drive(0.45, u => {
    cw(Vector2.lerp(c2, c3, easeOutCubic(u)));
    ring(cw(), 330);
  }));
  const pp = topOf();
  s.spawn(
    (function* () {
      yield* fly(pet.node, v2(3000, w0.y), 1.0, -720);
      pet.node.rotation(0);
      pet.mad(0);
    })(),
  );
  void pp;
  const a1 = fig.position();
  const seat = v2(c3.x + 10, FL - 660 - 21);
  const TL = left('sit9');
  s.spawn(fig.pose({...SIT, torso: -16, head: -20, leftShoulder: -150, rightShoulder: -130}, 0.2));
  yield* drive('sit9', (u, t) => {
    fig.position(lob(a1, seat, TL, t));
    fig.rotation(-360 * easeInOutSine(u));
  });
  fig.rotation(0);
  s.spawn(shakeFx(s, 10, 0.2));
  s.spawn(fig.pose({...SIT, torso: 10, head: 10}, 0.12));
  s.spawn(drive(0.3, u => foe.sq(0.08 * Math.exp(-4 * u) * Math.cos(u * 14))));
  // You...?
  yield* syncTo('sure', 0);
  cam(3400, 1.3, 0.25, 330);
  s.spawn(foe.mad(0, 0.12));
  s.spawn(foe.mouth(0.12, 0.12));
  s.spawn(foe.look(v2(1, -7), 0.15));
  yield* fig.pose({...SIT, torso: 26, head: 34}, 0.18);

  // ================================================= so it takes pi instead. And he could just leave.
  yield* syncTo('seize', 0.18);
  cam(3500, 0.8, 0.3);
  s.spawn(b.mad(1, 0.1));
  s.spawn(b.open(0.7, 0.1));
  s.spawn(b.look(v2(-0.9, 0.1), 0.1));
  B.tip(b.pos().add(v2(-250, 40)));
  B.on(1);
  const rr = createSignal(330);
  const hold = () => cw().add(pol(-12, rr()));
  const a2 = B.tip();
  B.r(360);
  yield* drive('seize', u => {
    B.tip(Vector2.lerp(a2, hold(), easeInCubic(u)));
    B.grip(B.tip().add(v2(-330 * u, 0)));
    B.r(120 + 210 * u);
  });
  B.tip(hold);
  B.grip(() => cw());
  B.r(() => rr());
  hit(hold(), 24, 130);
  s.spawn(foe.mouth(0.8, 0.06));
  s.spawn(foe.look(v2(5, 0), 0.06));
  const cL = v2(3640, FLOOR - 470);
  s.spawn(
    drive('crush1', u => {
      cw(Vector2.lerp(c3, cL, easeInOutCubic(u)));
      ring(cw(), rr());
    }),
  );
  yield* tossed('fall9', 2860, -540, 60);
  s.spawn(foe.teeth(0, 0.8));
  const stay = {on: true};
  s.spawn(
    (function* () {
      yield* waitFor(Math.max(0, at('crush1') - useTime()));
      while (stay.on) {
        const t = useTime();
        cw(cL.add(v2(5 * Math.sin(t * 40), 5 * Math.cos(t * 33))));
        ring(cw(), rr(), 0);
        yield* waitFor(1 / 60);
      }
    })(),
  );
  later('crush1', 0.05, () => fig.pose({...SIT, torso: -8, head: -26}, 0.15));
  for (const [c, r] of [['crush1', 245], ['crush2', 175], ['crush3', RW]] as [Cue, number][]) {
    yield* syncTo(c, 0);
    s.spawn(shakeFx(s, 12, 0.25));
    s.spawn(chips(s, cw(), HEAT['π'], 8, 420));
    s.spawn(rr(r, 0.16, easeOutBack));
    s.spawn(drive(0.3, u => foe.sq(-0.18 * Math.exp(-4 * u) * Math.cos(u * 16))));
  }
  yield* syncTo('plea', 0);
  s.spawn(foe.mouth(0.2, 0.15));
  s.spawn(foe.lid(0.15, 0.15));
  s.spawn(foe.look(v2(-5, 6), 0.15));
  // ---- this is his chance
  yield* syncTo('flee', 0.16);
  yield* up(0.16, {torso: -10, head: -14});
  yield* syncTo('flee', 0);
  s.spawn(cam9(k, 3340, 0.76));
  yield* sprint(s, 2580, 'stop9', yS, 126, -6);
  s.spawn(chips(s, v2(fig.x() - 30, FLOOR), '#c9d6ff', 6, 240));
  pet.look(v2(-1, -0.6));
  s.spawn(chain(fig.pose({...STAND, torso: -26, head: 6, leftHip: -30, rightHip: -40, leftKnee: 10, rightKnee: 14, leftShoulder: -40, rightShoulder: -50}, 0.1), pz({torso: 10, head: 26}, 0.25)));
  // ...
  yield* syncTo('halt9', 0.2);
  yield* fig.scale.x(sx, 0.2);
  s.spawn(pz({torso: 0, head: -8}, 0.15));
  // The pet is already mad at it.
  pet.mad(1);
  pet.look(v2(-1, -0.7));
  yield* waitFor(0.12);
  s.spawn(pz({torso: 8, head: -4, leftShoulder: 30, leftElbow: -100, rightShoulder: -30, rightElbow: -110}, 0.1));
  yield* sprint(s, 2935, 'pick9', yS, 120);
  s.spawn(toBody(s, {x: 2935, y: yC, base: CROUCH, rh: pet.node.position().add(v2(-10, 0))}, 0.07));
  yield* waitFor(0.08);
  // Third use of a corner: a sword.
  const blade = createSignal(-30);
  pet.node.position(() => fist().add(pol(blade(), 38)));
  pet.node.rotation(() => blade() + 90);
  pet.node.scale(1.5);
  pet.look(v2(0.3, -0.8));
  yield* syncTo('dash9', 0.1);
  yield* up(0.1, {torso: 14});
  yield* syncTo('dash9', 0);
  s.spawn(foe.look(v2(-5, 6), 0.1));
  yield* sprint(s, 3300, 'leap9', yS, 126);
  s.spawn(foe.lid(0, 0.1));
  s.spawn(foe.mouth(0.7, 0.1));
  s.spawn(blade(-110, 0.2));
  s.spawn(fig.pose({...STAND, torso: -14, head: -4, leftHip: 40, leftKnee: 60, rightHip: -70, rightKnee: 90, leftShoulder: -60, rightShoulder: -190, rightElbow: -10}, 0.16));
  const a3 = fig.position();
  const cutAt = v2(3850, FLOOR - 440);
  yield* drive('slice', u => {
    const e = 0.75 * u + 0.25 * u * u;
    const p = Vector2.lerp(a3, v2(3790, FLOOR - 500), e);
    fig.position(p.add(v2(0, -330 * Math.sin(Math.PI * e) ** 0.9)));
    if (u > 0.72) {
      const q = (u - 0.72) / 0.28;
      fig.joints.rightShoulder(-190 + 150 * q);
      fig.joints.torso(-14 + 50 * q);
      blade(-110 + 130 * q);
    }
  });
  hit(cutAt, 34, 220);
  flash(0.55);
  s.spawn(slash(s, cutAt.add(v2(-70, 40)), 250, -140, 50, '#ffffff', 40));
  s.spawn(slash(s, cutAt.add(v2(-70, 40)), 215, -140, 50, TEAL, 30));
  s.spawn(chips(s, cutAt, LIME, 16, 700));
  B.on(0);
  stay.on = false;
  s.spawn(chain(all(b.lean(16, 0.12), b.open(1.1, 0.08), b.lid(0.7, 0.05), b.pos(v2(4430, FLOOR - 250), 0.45, easeOutCubic)), all(b.lean(0, 0.45, easeOutBack), b.lid(0, 0.3), b.open(0.15, 0.3))));
  // Both fall. Both land.
  const X0 = 3480;
  const XS = 3717;
  const p0 = cw();
  const T9 = left('drop9');
  s.spawn(
    chain(
      drive('drop9', (_, t) => ring(lob(p0, v2(X0, FL - RW), T9, t), RW, 0)),
      foe.pop(),
    ),
  );
  const a4 = fig.position();
  s.spawn(fig.pose({...STAND, torso: 20, leftHip: -40, leftKnee: 60, rightHip: -70, rightKnee: 80, leftShoulder: 60, rightShoulder: 20}, 0.2));
  yield* drive('drop9', (_, t) => fig.position(lob(a4, v2(XS, yS), T9, t)));
  s.spawn(shakeFx(s, 14, 0.25));
  s.spawn(chips(s, v2(XS, FLOOR), '#c9d6ff', 7, 260));
  s.spawn(fig.pose({...STAND, torso: 20, head: -10, leftHip: 30, rightHip: -40, rightKnee: 40}, 0.08));
  cam(3850, 0.95, 0.6);

  // ================================================= partners
  yield* syncTo('face9', 0.14);
  s.spawn(foe.mouth(0, 0.1));
  s.spawn(foe.look(v2(6, 0), 0.12));
  yield* all(fig.scale.x(-sx, 0.14), pz({head: 4}, 0.14));
  // The pet hops down beside them.
  const drop = pet.node.position();
  pet.node.position(drop);
  pet.node.rotation(0);
  s.spawn(all(fly(pet.node, v2(3270, w0.y), 0.55, 360), pet.node.scale(1, 0.4)));
  later('face9', 0.7, function* () {
    pet.node.rotation(0);
    pet.look(v2(1, -0.4));
    pet.mad(0);
  });
  yield* waitFor(0.1);
  s.spawn(foe.mad(1, 0.2));
  s.spawn(foe.mouth(0.35, 0.2));
  s.spawn(pz({torso: -16, head: 0, rightShoulder: 60, rightElbow: -110, leftShoulder: 20, leftElbow: -90}, 0.14));
  yield* syncTo('bump', 0.1);
  const rim = v2(X0 + RW + 12, FLOOR - 150);
  s.spawn(drive('bump', u => ring(v2(X0 + 14 * u * u, FL - RW), RW, 0)));
  yield* toBody(s, {x: X0 + RW + 100, y: yS, base: {torso: 14, head: -4, leftHip: 26, rightHip: -30, leftShoulder: 50}, rh: rim.add(v2(10, 0))}, left('bump'), easeInCubic);
  hit(rim, 26, 210);
  flash(0.45);
  s.spawn(confettiPop(s, rim));
  // As one.
  yield* syncTo('glare', 0.12);
  yield* fig.scale.x(sx, 0.12);
  s.spawn(all(fig.x(XS, 0.15), fig.pose(HERO, 0.15)));
  s.spawn(foe.look(v2(6, 0), 0.1));
  pet.mad(1);
  s.spawn(b.look(v2(-0.9, 0.2), 0.1));

  // ================================================= everything he fought, on his side: the 4 is a shield
  const shots: ThreadGenerator[] = [];
  void shots;
  const shot = function* (from: Cue, d: number, to: Cue, p: Vector2, n: number): ThreadGenerator {
    const h = b.shards[n];
    yield* waitFor(Math.max(0, at(from) + d - useTime()));
    h.free(b.mouthAt());
    h.size(0.95);
    h.k(0);
    const f = h.free();
    yield* drive(to, (u, t) => {
      h.free(Vector2.lerp(f, p, u).add(v2(0, -50 * 4 * u * (1 - u))));
      h.rot(t * 900);
    });
  };
  yield* syncTo('spit', 0.12);
  yield* all(b.open(1, 0.12), b.lean(7, 0.12));
  s.spawn(b.lean(-6, 0.1));
  const wallX = XS + apo(4, R4) + 26;
  for (const [i, c] of (['bl1', 'bl2', 'bl3'] as Cue[]).entries()) s.spawn(shot(c, -0.3, c, v2(wallX, FLOOR - 190 + 55 * i), 18 + i));
  s.spawn(foe.mouth(0.8, 0.08));
  const c4 = sit(4, R4, XS);
  yield* syncTo('box9', 0.2);
  const cS = foe.head();
  s.spawn(all(fig.y(FLOOR - 74, 0.2), fig.pose({...CROUCH, torso: 30, leftShoulder: -130, leftElbow: -80, rightShoulder: -130, rightElbow: -80}, 0.2)));
  yield* drive('box9', u => {
    const c = Vector2.lerp(cS, c4, u).add(v2(0, -250 * Math.sin(Math.PI * u)));
    foe.w(LW * 1.15);
    foe.size(1.8);
    foe.wear(reg(4, RW + (R4 - RW) * u, c, 90 * Math.round(4 * (1 - u)) * 0), c.add(v2(0, -apo(4, R4) * u)), 0);
  });
  foe.be('4');
  foe.lift(1);
  s.spawn(foe.pop());
  setBody(s, {x: XS, y: FLOOR - 74, base: {torso: 22, head: 20, leftShoulder: -140, leftElbow: -90, rightShoulder: -140, rightElbow: -90}, rf: v2(XS + 30, SOLE), lf: v2(XS - 30, SOLE)});
  s.spawn(shakeFx(s, 14, 0.25));
  for (const [i, c] of (['bl1', 'bl2', 'bl3'] as Cue[]).entries()) {
    yield* syncTo(c, 0);
    const h = b.shards[18 + i];
    const p = h.free();
    s.spawn(burst(s, p, 80, 8));
    s.spawn(shakeFx(s, 9, 0.2));
    s.spawn(drive(0.22, u => foe.wear(reg(4, R4, c4.add(v2(-12 * Math.sin(Math.PI * u), 0))), c4.add(v2(-12 * Math.sin(Math.PI * u), -apo(4, R4))), 0)));
    // Back it goes, to where it came from.
    s.spawn(
      (function* () {
        const land = v2(4010 + 40 * i, FLOOR - 330 - 90 * i);
        yield* drive(0.4, (_, t) => {
          h.free(lob(p, land, 0.4, t));
          h.rot(-t * 900);
        });
        yield* h.k(1, 0.2);
      })(),
    );
    if (i === 1) s.spawn(fig.pose({head: 0, torso: 10}, 0.12));
  }
  // ---- the 1 is a bat
  yield* syncTo('bat9', 0.18);
  foe.lift(0);
  const st = createSignal(-150);
  const LB = 235;
  s.spawn(fig.y(yS, 0.16));
  s.spawn(fig.pose({...STAND, torso: -14, head: 0, leftHip: 30, rightHip: -36, rightKnee: 24, rightShoulder: -150, rightElbow: -60, leftShoulder: -140, leftElbow: -50}, 0.16));
  const q0 = foe.pts();
  const hd = foe.head();
  yield* drive('bat9', u => {
    const e = easeInCubic(u);
    const f = fist();
    const tip = f.add(pol(st(), LB));
    foe.pts([Vector2.lerp(q0[2], f, e), Vector2.lerp(q0[3], tip, e), Vector2.lerp(q0[0], tip, e), Vector2.lerp(q0[1], f, e)]);
    foe.head(Vector2.lerp(hd, tip, e));
  });
  foe.be('');
  foe.col('#ffd23f');
  foe.closed(false);
  foe.size(1.25);
  foe.w(LW * 1.4);
  foe.mouth(0.4);
  let bat = true;
  s.spawn(burst(s, fist(), 90, 8));
  s.spawn(
    (function* () {
      while (bat) {
        foe.pts([fist().add(pol(st(), -16)), fist().add(pol(st(), LB))]);
        foe.head(fist().add(pol(st(), LB)));
        foe.tilt(st() + 90);
        yield* waitFor(1 / 60);
      }
    })(),
  );
  s.spawn(chain(st(-140, 0.12), st(-158, 0.12), st(-140, 0.12)));
  const sweet = v2(XS + 215, FLOOR - 215);
  yield* syncTo('spit2', 0.1);
  s.spawn(chain(b.lean(8, 0.1), b.lean(-8, 0.08), b.lean(0, 0.3)));
  s.spawn(b.open(1.1, 0.08));
  s.spawn(shot('spit2', 0, 'crackb', sweet, 21));
  yield* syncTo('crackb', 0.14);
  s.spawn(fig.pose({...STAND, torso: 24, head: -10, leftHip: 40, leftKnee: 20, rightHip: -40, rightKnee: 30, rightShoulder: -84, rightElbow: -6, leftShoulder: -80, leftElbow: -6}, 0.12, easeInCubic));
  yield* st(-24, left('crackb'), easeInCubic);
  hit(sweet, 30, 200);
  flash(0.4);
  s.spawn(st(70, 0.16, easeOutCubic));
  s.spawn(slash(s, v2(XS + 30, FLOOR - 190), 250, -150, 40, YELLOW, 30));
  const home = b.shards[21];
  const h1 = home.free();
  yield* drive('eyeh', (u, t) => {
    home.free(Vector2.lerp(h1, b.eyeAt(), u));
    home.rot(t * 1400);
  });
  hit(b.eyeAt(), 26, 170);
  b.ouch(1);
  s.spawn(home.k(1, 0.3));
  s.spawn(chain(all(b.lean(18, 0.1), b.open(1.2, 0.08)), drive(0.5, (_, t) => b.lean(12 * Math.cos(t * 16))), b.lean(0, 0.2)));
  s.spawn(laugh(0.24, {...LAUGH, rightShoulder: -86, rightElbow: -4}));

  // ================================================= and pi is a ride
  yield* syncTo('wheel9', 0.1);
  bat = false;
  foe.node.moveToTop();
  yield* waitFor(0.02);
  const XM = 3640;
  const f3 = fist();
  foe.closed(true);
  foe.be('π');
  foe.tilt(0);
  foe.mad(1);
  foe.mouth(0.8);
  s.spawn(foe.look(v2(6, 0), 0.05));
  s.spawn(foe.teeth(0.8, 0.2));
  const wc = createSignal(v2(XM, FL - RW));
  s.spawn(drive(0.25, u => ring(Vector2.lerp(f3, wc(), Math.min(1, u * 1.2)), RW * (0.2 + 0.8 * easeOutBack(u)), 0)));
  s.spawn(fig.pose({...STAND, torso: 6, leftHip: -60, leftKnee: 90, rightHip: -80, rightKnee: 90, leftShoulder: -120, rightShoulder: -130}, 0.14));
  const a5 = fig.position();
  const topY = yS - 2 * RW - LW;
  const T5 = left('mount');
  yield* drive('mount', (_, t) => fig.position(lob(a5, v2(XM, topY), T5, t).add(v2(0, -60 * Math.sin((Math.PI * t) / T5)))));
  s.spawn(fig.pose(HERO, 0.12));
  s.spawn(b.ouch(0.35, 0.3));
  s.spawn(b.look(v2(-0.8, 0), 0.1));
  yield* syncTo('charge', 0);
  s.spawn(b.open(1.55, left('swal')));
  s.spawn(b.sq(-0.08, 0.4));
  cam(4030, 1.0, 0.9);
  const mouth = () => b.mouthAt();
  yield* drive('swal', u => {
    const e = u * u;
    const q = Math.max(0, (e - 0.5) / 0.5);
    const x = XM + (4430 - XM) * e;
    const r = RW * (1 - 0.55 * q);
    const c = Vector2.lerp(v2(x, FL - RW), mouth(), q * q);
    const m = 1 - 0.55 * q;
    ring(c, r, 0);
    foe.w(LW * (1 - 0.4 * q));
    foe.tilt(((x - XM) / RW) * 57.3);
    fig.scale(v2(sx * m, sx * m));
    fig.position(v2(c.x, c.y - r - LW + (topY - (FL - 2 * RW - LW)) * m));
  });

  // ================================================= gulp
  s.cast.opacity(0);
  foe.node.opacity(0);
  s.spawn(b.open(0, 0.06));
  yield* syncTo('gulp9', 0);
  s.spawn(shakeFx(s, 20, 0.3));
  s.spawn(chain(b.sq(0.16, 0.08), b.sq(0, 0.4, easeOutBack)));
  b.ouch(0);
  b.mad(0);
  s.spawn(pet.node.position(v2(3600, w0.y), 0.01));
  pet.node.position(v2(3560, w0.y));
  pet.mad(0);
  pet.lid(0);
  pet.look(v2(1, -0.5));
  cam(4170, 0.92, 0.9);
  // Nobody breathes.
  yield* syncTo('hush9', 0);
  s.spawn(b.lid(0.45, 0.25));
  s.spawn(b.look(v2(0, 0.6), 0.25));
  s.spawn(pet.look(v2(0.3, 0.9), 0.4));
  s.spawn(chain(...[0, 1, 2].map(() => chain(b.sq(0.04, 0.13), b.sq(0, 0.13)))));
  yield* syncTo('burp', 0);
  s.spawn(chain(b.open(0.4, 0.06), waitFor(0.16), b.open(0, 0.08)));
  s.spawn(chips(s, b.mouthAt().add(v2(0, -20)), HEAT['π'], 6, 260));
  s.spawn(b.sq(-0.06, 0.08).to(0, 0.2));
  // ---- three. four. five.
  const grow: [Cue, string, number, string][] = [['in3', '3', 1.04, HEAT['3']], ['in4', '4', 1.09, HEAT['4']], ['in5', '5', 1.15, HEAT['5']], ['in6', '6', 1.21, HEAT['6']], ['in7', '7', 1.27, HEAT['7']], ['in8', '12', 1.33, '#4fe07a'], ['in9', '24', 1.4, '#2fd3ff'], ['in10', '96', 1.47, '#ffffff'], ['in11', 'π', 1.56, '#a974ff']];
  for (const [i, [c, g, z, col]] of grow.entries()) {
    yield* syncTo(c, 0);
    b.belly(g);
    b.bellyCol(col);
    b.bellySq(-0.3);
    s.spawn(b.bellySq(0, 0.2, easeOutBack));
    s.spawn(shakeFx(s, 6 + 2 * i, 0.2));
    if (i === 0) {
      s.spawn(b.lid(0, 0.08));
      s.spawn(b.look(v2(0, 1), 0.1));
      pet.look(v2(1, -0.5));
      cam(4170, 0.84, 1.6);
    }
    if (i === 3) s.spawn(b.look(v2(-0.3, -0.2), 0.1));
    const z0 = b.swell();
    s.spawn(
      drive(0.16, u => {
        const e = 1 - Math.exp(-4 * u) * Math.cos(u * 10) * (1 - u);
        b.swell(z0 + (z - z0) * e);
        b.pos(v2(b.pos().x, FLOOR - 250 * b.swell()));
      }),
    );
  }
  s.spawn(b.open(0.25, 0.3));
  yield* syncTo('swell9', 0);
  yield* drive('kaboom', (u, t) => {
    b.sq(0.05 * u * Math.sin(t * 75));
    b.lean(3 * u * Math.sin(t * 61));
    b.swell(1.56 + 0.14 * u * u);
    b.pos(v2(b.pos().x, FLOOR - 250 * b.swell()));
  });

  // ================================================= BOOM
  const boom = b.pos();
  const from = b.shards.map(h => ({p: h.node.position(), r: h.node.rotation(), z: h.node.scale.x()}));
  b.gone(true);
  b.belly('');
  flash(1);
  s.spawn(s.whiteout.opacity(0, 0.5));
  s.spawn(shakeFx(s, 46, 0.8));
  s.spawn(burst(s, boom, 520, 16));
  s.spawn(confetti(s, boom, 110, 2300, 3.4));
  b.shards.forEach((h, i) => {
    const x = i % 2 ? 4330 + 38 * i : 3790 - 21 * i;
    const T = 1.15 + 0.045 * ((i * 7) % 11);
    h.free(from[i].p);
    h.rot(from[i].r);
    h.size(from[i].z);
    h.k(0);
    h.mad(0);
    h.lid(1);
    h.look(v2(x > 4060 ? -1 : 1, -0.4));
    s.spawn(h.size(0.62 + 0.05 * (i % 4), 0.6));
    s.spawn(
      (function* () {
        yield* drive(T, (u, t) => {
          h.free(lob(from[i].p, v2(x, h.ground), T, t).add(v2(0, -120 * 4 * u * (1 - u))));
          h.rot(from[i].r + (720 - from[i].r) * u);
        });
        h.rot(0);
      })(),
    );
  });
  s.cast.opacity(1);
  foe.node.opacity(1);
  foe.teeth(0);
  foe.mad(0);
  foe.lid(0);
  foe.mouth(1);
  foe.sq(0);
  fig.scale(v2(sx, sx));
  fig.position(boom.add(v2(-60, -40)));
  const XP = 4140;
  const TP = left('landQ');
  s.spawn(
    chain(
      drive('landQ', (_, t) => {
        ring(lob(boom, v2(XP, FL - RW), TP, t), RW * Math.min(1, 0.5 + t * 1.6), 0);
        foe.tilt((1 - t / TP) * -720);
      }),
      foe.pop(),
    ),
  );
  cam(4000, 1.12, 1.2);
  yield* tossed('landS', 3930, 720, 80);
  yield* syncTo('calm9', 0.2);
  foe.tilt(0);
  s.spawn(foe.look(v2(-5, 3), 0.2));
  s.spawn(foe.mouth(0, 0.15));
  yield* up(0.22, {head: 4});
  fig.y(yS);

  // ================================================= they were only ever scraps
  yield* syncTo('tiny', 0);
  face(-1);
  b.shards.forEach((h, i) => s.spawn(chain(waitFor(0.02 * i), h.lid(0, 0.08))));
  s.spawn(pz({...RECOIL, torso: -8, head: 2}, 0.12));
  yield* syncTo('scar', 0);
  s.spawn(
    (function* () {
      const x = b.shards.map(h => h.free().x);
      while (useTime() < at('give9') + 0.2) {
        b.shards.forEach((h, i) => h.free.x(x[i] + 3.5 * Math.sin(useTime() * 70 + i)));
        yield* waitFor(1 / 60);
      }
      b.shards.forEach((h, i) => h.free.x(x[i]));
    })(),
  );
  s.spawn(pz({head: 18, torso: 6}, 0.25));
  // The pet goes first.
  s.spawn(hopTo(pet.node, 3650, 0.3, 70));
  yield* syncTo('give9', 0.2);
  yield* toBody(s, {x: 3905, y: yC, base: {...CROUCH, torso: 34, head: 10}, rh: v2(3828, FLOOR - 60)}, 0.2);
  yield* syncTo('hop9', 0.28);
  s.spawn(hopTo(pet.node, 3745, 0.26, 90));
  yield* syncTo('kiss', 0);
  pet.lid(1);
  b.shards[0].lid(1);
  s.spawn(b.shards[0].free(v2(3800, b.shards[0].ground), 0.18));
  s.spawn(foe.mouth(0.3, 0.15));
  yield* syncTo('yay', 0);
  b.shards.forEach((h, i) => s.spawn(chain(waitFor(0.012 * i), h.lid(1, 0.06))));
  s.spawn(b.cheer(1, 0.2));
  s.spawn(confetti(s, v2(4030, FLOOR - 260), 90, 1700, 3.2));
  s.spawn(foe.giggle(0.7));
  yield* up(0.14, CHEER);
  for (let i = 0; i < 2; i++) yield* chain(fig.y(yS - 58, 0.13, easeOutCubic), fig.y(yS, 0.12, easeInQuad));
  s.spawn(pet.look(v2(1, -0.6), 0.1));
  // ---- up high
  yield* syncTo('high', 0.34);
  yield* fig.scale.x(sx, 0.1);
  yield* pz({torso: -14, rightShoulder: 40, rightElbow: -100, leftShoulder: 20}, 0.12);
  const palm = v2(XP - RW - 10, FLOOR - 190);
  s.spawn(drive('high', u => ring(v2(XP - 10 * u * u, FL - RW), RW, 0)));
  yield* toBody(s, {x: palm.x - 82, y: yS, base: {torso: 12, head: -8, leftHip: 22, rightHip: -26, leftShoulder: 40}, rh: palm}, left('high'), easeInCubic);
  hit(palm, 18, 170);
  s.spawn(foe.pop());
  // ---- come here, you
  yield* syncTo('hug9', 0.22);
  s.spawn(foe.lid(1, 0.15));
  s.spawn(foe.mouth(0, 0.1));
  yield* toBody(s, {x: XP - RW - 40, y: yS, base: {torso: 14, head: 22, leftHip: 14, rightHip: -4}, rh: v2(XP - RW + 34, FLOOR - 186), lh: v2(XP - RW + 26, FLOOR - 118)}, 0.2);
  s.spawn(drive(0.9, (_, t) => foe.sq(0.03 * Math.sin(t * 12))));
  // ---- not versus. And.
  yield* syncTo('card9', 0);
  const card = new Node({y: -330, scale: 0});
  const word = (text: string, x: number, fill: string, size = 118) => new Txt({text, x, fill, fontFamily: NUM, fontSize: size, letterSpacing: 5, stroke: DARK, lineWidth: 16, lineJoin: 'round', strokeFirst: true});
  const vs = word('vs', -165, '#ffffff', 78);
  const plus = word('+', -160, '#ff4d6d', 250);
  plus.scale(0);
  card.add([word('SPARK', -385, TEAL), vs, plus, word('GEOMETRY', 175, YELLOW)]);
  s.hud.insert(card, 0);
  yield* card.scale(1, 0.22, easeOutBack);
  yield* syncTo('plus9', 0);
  s.spawn(all(vs.position(v2(-90, 700), 0.5, easeInCubic), vs.rotation(200, 0.5)));
  s.spawn(plus.scale(1, 0.25, easeOutBack));
  s.spawn(shakeFx(s, 8, 0.2));

  // ================================================= off they go
  yield* syncTo('ride9', 0);
  foe.lid(0);
  s.spawn(foe.look(v2(6, 0), 0.1));
  s.spawn(foe.mouth(0.4, 0.1));
  s.spawn(card.scale(0, 0.25, easeInCubic));
  const a6 = v2(fig.x(), yS);
  s.spawn(fig.pose({...STAND, torso: 6, leftHip: -60, leftKnee: 90, rightHip: -80, rightKnee: 90, leftShoulder: -120, rightShoulder: -130}, 0.15));
  s.spawn(
    chain(
      hopTo(pet.node, 3930, 0.3, 80),
      hopTo(pet.node, 4000, 0.2, 60),
    ),
  );
  const T6 = left('off9');
  yield* drive('off9', (_, t) => fig.position(lob(a6, v2(XP - 10, topY), T6, t).add(v2(0, -70 * Math.sin((Math.PI * t) / T6)))));
  s.spawn(fig.pose({...STAND, ...CHEER, rightShoulder: -150}, 0.15));
  const cam0 = s.cam();
  s.cam(cam0);
  b.shards.forEach(h => {
    h.lid(0);
    h.look(v2(1, -0.2));
  });
  const xs = b.shards.map(h => h.free().x);
  const px = pet.node.position().x;
  yield* drive('black', (u, t) => {
    const x = XP - 10 + 190 * t + 330 * t * t;
    const rot = ((x - XP + 10) / RW) * 57.3;
    ring(v2(x, FL - RW), RW, rot);
    foe.tilt(12 * Math.sin(t * 6));
    fig.position(v2(x + 6 * Math.sin(t * 7), topY));
    fig.joints.torso(8 * Math.sin(t * 7));
    fig.joints.leftShoulder(-165 + 22 * Math.sin(t * 11));
    fig.joints.rightShoulder(-150 - 22 * Math.sin(t * 11));
    // Everybody after them.
    const run = 170 * t + 330 * t * t;
    b.shards.forEach((h, i) => h.free.x(Math.max(xs[i], Math.min(xs[i] + run * (0.8 + 0.02 * (i % 7)), xs[i] > x - 150 ? x + 170 + 26 * (i % 9) : 1e9))));
    pet.node.position(v2(Math.max(px, px + run * 0.98), w0.y - 80 * Math.abs(Math.sin(t * 8))));
    s.cam(v2(cam0.x + 120 * t, cam0.y));
    void u;
  });
  s.blackout.opacity(1);
  yield* waitFor(0.8);
  void [mark, runAt];
}
function* cam9(k: Kit, x: number, z: number): ThreadGenerator {
  k.cam(x, z, 0.7);
}
function* confettiPop(s: TurnStage, p: Vector2): ThreadGenerator {
  yield* all(chips(s, p, YELLOW, 10, 520), chips(s, p, TEAL, 8, 380));
}
