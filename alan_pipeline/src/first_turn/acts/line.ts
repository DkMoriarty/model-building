import {Circle, Line, Node, Rect, Txt} from '@motion-canvas/2d';
import {all, createSignal, SimpleSignal, easeInCubic, easeInOutCubic, easeInOutSine, easeOutBack, easeOutCubic, linear, ThreadGenerator, Vector2, waitFor} from '@motion-canvas/core';
import {alive, GOLD, glyph, hop, INK, land, MATH_FONT, popIn, popOut, ride, RED, SHADE, squash, typeText, VIOLET} from '../../components/maths';
import {SIT_Y} from '../../first_light/stage';
import {Pose} from '../../components/StickFigure';
import {at, flights, maths, syncTo, world as W} from '../cues';
import {both, camGo, CHEER, CROUCH, FLOOR, holdCam, LAUGH, RECOIL, SIT, SLUMP, STAND, THINK, TurnStage, U} from '../world';
import {chips, shakeFx} from './fx';

/**
 * Act I, THE LINE (12 - 118 s). A 1 falls on Spark's head; two 1s make a 2;
 * counting becomes walking along a number line; Gauss's staircase doubles to
 * 100 by 101; far down the line infinity sleeps and eats every sum he throws;
 * the 0 is a hole, a + snaps into a −, the line runs left; squaring folds it
 * at 0 so nothing lands on −1; he writes √−1, the root cracks and i falls
 * out, a little violet symbol that can't stand on the line. It floats above
 * it. (docs/episodes/first_turn.md, beats 1.1 - 1.12.)
 */
const GH = W.glyphH;
const GS = W.glyph;
/** Close shot: Spark ~40% of the frame, floor ~80% down (as in the reference). */
const CLOSE = 1.9;
const MID = 1.6;
const camY = (z: number) => FLOOR - 324 / z;
const ON_FLOOR = FLOOR - GH / 2;

/** What act I hands on to the rest of the film. */
export interface Cast {
  iNode: Node;
  inf: Node;
  infBody: Txt;
  eyeL: Circle;
  eyeR: Circle;
  gulp: SimpleSignal<number, void>;
  breath: SimpleSignal<number, void>;
}

export function* lineAct(s: TurnStage, cast: Partial<Cast>): ThreadGenerator {
  const fig = s.spark.body;
  const T = () => s.time();
  const yS = s.standY(STAND);
  const yC = s.standY(CROUCH);
  const follow = (dx: number, z: number, y = 120) => () => new Vector2(fig.x() + dx, y);
  /** walkTo, then ease the pelvis back to standing height (no-settle walks end mid-stride low). */
  const walk = function* (x: number, opts: Parameters<typeof fig.walkTo>[1]): ThreadGenerator {
    fig.y(yS);
    yield* fig.walkTo(x, opts);
    s.spawn(fig.y(yS, 0.12, easeOutCubic));
  };
  /** A new equation hops into the row; a cheer makes it bounce. */
  // No floating equations: the maths here is only what his hands put on the floor.
  const say = (_text: string, _cheer = false, _size?: number) => {
    void _text;
    void _cheer;
    void _size;
  };
  const life = (n: Node, amp = 4, seed = 0) => alive(n, T, amp, 2.2, seed);

  // ================================================= 1.1 the 1 on his head
  const one = glyph('1', GS);
  s.props.add(one);
  life(one, 4, 1);
  ride(one, T, [flights.drop1, flights.bounce1]);
  yield* syncTo('lookUp1', 0);
  yield* fig.pose({head: -34, torso: -3}, 0.45, easeInOutSine);
  yield* syncTo('bonk1', 0);
  s.check('the falling 1 on his head', fig.bones.head, new Vector2(W.headDx, W.headTop + W.headR), 4);
  s.spawn(shakeFx(s, 12, 0.3));
  s.spawn(squash(one, 0.35, 0.3));
  yield* fig.pose({head: 34, torso: 16, leftShoulder: 40, leftElbow: -30, rightShoulder: 30, rightElbow: -30}, 0.08, easeOutCubic);
  yield* syncTo('rub1', 0);
  yield* fig.pose({head: 14, torso: 6, leftShoulder: -150, leftElbow: -110}, 0.22, easeOutCubic);
  for (let i = 0; i < 2; i++) {
    yield* fig.pose({leftElbow: -130, head: 18}, 0.08);
    yield* fig.pose({leftElbow: -105, head: 12}, 0.08);
  }
  yield* syncTo('land1', 0);
  land(one, flights.bounce1);
  s.spawn(squash(one, 0.3, 0.4));
  yield* fig.pose({...STAND, head: 22, torso: 4}, 0.3, easeInOutSine);
  yield* syncTo('walk1', 0);
  const x1 = W.x1;
  s.spawn(camGo(s, () => new Vector2(300, camY(CLOSE)), CLOSE, 1.5));
  yield* walk(x1 - 78, {steps: 2, arriveAt: at('arrive1'), settle: false});
  // He crouches and his hand closes on the 1.
  const grip1 = new Vector2(x1 - 6, ON_FLOOR + 8);
  const pick = s.reachAt(yC, 'rightArm', grip1, CROUCH);
  yield* all(fig.pose({...CROUCH, ...pick}, at('pick1') - at('arrive1'), easeInOutCubic), fig.y(yC, at('pick1') - at('arrive1'), easeInOutCubic));
  yield* syncTo('pick1', 0);
  s.check('hand on the 1', fig.bones.rightFist, grip1, 14);
  const inHand = (dx = 4, dy = -30) => () => s.at(fig.bones.rightFist).add(new Vector2(dx, dy));
  one.position(inHand(8, -36));
  one.rotation(0);
  s.spawn(squash(one, -0.2, 0.3));
  yield* syncTo('rise1', 0);
  yield* all(fig.pose({...STAND, rightShoulder: -96, rightElbow: -50, head: -12}, 0.3, easeOutCubic), fig.y(yS, 0.3, easeOutCubic));
  yield* syncTo('admire', 0);
  yield* fig.pose({head: -20, torso: -4}, 0.5, easeInOutSine);
  yield* fig.pose({head: -6, torso: 0}, 0.5, easeInOutSine);

  // ================================================= 1.2 one and one
  const one2 = glyph('1', GS);
  s.props.add(one2);
  life(one2, 4, 2);
  ride(one2, T, [flights.drop2]);
  yield* syncTo('glint2', 0);
  yield* fig.pose({head: -36}, 0.4, easeInOutSine);
  yield* syncTo('flinch2', 0);
  yield* fig.pose({...RECOIL, rightShoulder: -96, rightElbow: -50}, 0.12, easeOutCubic);
  yield* syncTo('land2', 0);
  land(one2, flights.drop2);
  s.spawn(shakeFx(s, 8, 0.25));
  s.spawn(squash(one2, 0.35, 0.4));
  s.spawn(squash(one, 0.15, 0.3));
  yield* fig.pose({...STAND, rightShoulder: -96, rightElbow: -50, head: 18}, 0.4, easeInOutSine);
  // He sets his 1 down where it landed.
  const place = new Vector2(x1, ON_FLOOR);
  const put = s.reachAt(yC, 'rightArm', place.add(new Vector2(-6, 8)), CROUCH);
  yield* syncTo('place1', 0.55);
  yield* all(fig.pose({...CROUCH, ...put}, 0.55, easeInOutCubic), fig.y(yC, 0.55, easeInOutCubic));
  yield* syncTo('place1', 0);
  one.position(place);
  s.spawn(squash(one, 0.25, 0.3));
  s.spawn(camGo(s, () => new Vector2(390, camY(CLOSE)), CLOSE, 1.2));

  // Nothing pops in. A + and an = fall too, into the wrong slots: "1 = 1 +".
  // He sorts it out with his hands, then stomps the = and the 2 springs out.
  const OPS_H = 640;
  const S1 = x1 + 100;
  const S2 = x1 + 300;
  const S3 = x1 + 400;
  const eqs = glyph('=', GS, INK, {position: [S1, ON_FLOOR - OPS_H]});
  const plus = glyph('+', GS, INK, {position: [S2, ON_FLOOR - OPS_H]});
  const two = glyph('2', GS, GOLD, {position: [S2, ON_FLOOR], opacity: 0});
  s.props.add([plus, eqs, two]);
  [plus, eqs, two].forEach((g, k) => life(g, 4, 3 + k));
  const lFist = () => s.at(fig.bones.leftFist);
  const inLeft = (dx = -4, dy = -30) => () => lFist().add(new Vector2(dx, dy));
  const carry = {...STAND, rightShoulder: -96, rightElbow: -50, head: -6};
  const stand = (pose: Pose, d = 0.3) => all(fig.pose(pose, d, easeOutCubic), fig.y(yS, d, easeOutCubic));
  const crouchTo = (p: Vector2, d: number, left?: Vector2) => {
    const r = s.reachAt(yC, 'rightArm', p.add(new Vector2(-6, 8)), CROUCH);
    const l = left ? s.reachAt(yC, 'leftArm', left.add(new Vector2(6, 8)), CROUCH) : {};
    return all(fig.pose({...CROUCH, ...l, ...r}, d, easeInOutCubic), fig.y(yC, d, easeInOutCubic));
  };
  yield* syncTo('opsDrop', 0);
  s.spawn(eqs.y(ON_FLOOR, at('opsLand') - at('opsDrop'), easeInCubic));
  s.spawn(plus.y(ON_FLOOR, at('opsLand') - at('opsDrop'), easeInCubic));
  yield* syncTo('opsLand', 0);
  s.spawn(shakeFx(s, 8, 0.25));
  s.spawn(squash(eqs, 0.35, 0.4));
  s.spawn(squash(plus, 0.35, 0.4));
  yield* stand({...RECOIL}, 0.2);
  // "1 = 1 + ?" He looks it over and scratches his head.
  yield* syncTo('huh', 0);
  yield* fig.pose({...STAND, head: 20, torso: 4, leftShoulder: -150, leftElbow: -110}, 0.3, easeInOutSine);
  yield* fig.pose({leftElbow: -128, head: 24}, 0.1);
  yield* fig.pose({leftElbow: -105, head: 18}, 0.1);
  yield* fig.pose(STAND, 0.2);
  // Pick up the = ...
  yield* syncTo('walkA', 0);
  yield* walk(S1 - 75, {steps: 1, arriveAt: at('atA'), settle: false});
  yield* crouchTo(new Vector2(S1, ON_FLOOR), at('pickEq') - at('atA'));
  yield* syncTo('pickEq', 0);
  eqs.position(inHand(8, -30));
  s.spawn(squash(eqs, -0.15, 0.25));
  yield* stand(carry, 0.3);
  // ... carry it over, and swap: the = goes down, the + comes up in the other hand.
  yield* syncTo('walkB', 0);
  yield* walk(S2 - 75, {steps: 2, arriveAt: at('atB'), settle: false});
  yield* crouchTo(new Vector2(S2, ON_FLOOR), at('swap') - at('atB'), new Vector2(S2 + 10, ON_FLOOR));
  yield* syncTo('swap', 0);
  eqs.position(new Vector2(S2, ON_FLOOR));
  plus.position(inLeft());
  s.spawn(squash(eqs, 0.25, 0.3));
  yield* stand({...STAND, leftShoulder: -96, leftElbow: -50, head: -6}, 0.3);
  // He carries the + back and slots it between the 1s.
  yield* syncTo('walkC', 0);
  yield* walk(S1 - 75, {steps: 2, arriveAt: at('atC') - 0.15, settle: false});
  yield* fig.face(1, 0.15);
  yield* crouchTo(new Vector2(S1, ON_FLOOR), at('putPlus') - at('atC'), new Vector2(S1, ON_FLOOR));
  yield* syncTo('putPlus', 0);
  plus.position(new Vector2(S1, ON_FLOOR));
  s.spawn(squash(plus, 0.25, 0.3));
  yield* stand(STAND, 0.3);
  // A held breath... then he stomps the = like a pedal, and the 2 springs out.
  yield* syncTo('walkD', 0);
  yield* walk(S2 - 62, {steps: 2, arriveAt: at('atD'), settle: false});
  yield* fig.pose({...STAND, rightHip: -70, rightKnee: 80, torso: -4, leftShoulder: 30, rightShoulder: -30, head: 10}, at('join') - at('atD') - 0.1, easeOutCubic);
  yield* fig.pose({...STAND, rightHip: -26, rightKnee: 4, torso: 8, head: 16}, 0.1, easeInCubic);
  yield* syncTo('join', 0);
  s.spawn(shakeFx(s, 8, 0.25));
  s.spawn(squash(eqs, 0.5, 0.35));
  for (const g of [one, plus, one2]) s.spawn(squash(g, 0.2, 0.3));
  two.opacity(1);
  const u2 = createSignal(0);
  const p0 = new Vector2(S2, ON_FLOOR - 20);
  const p1 = new Vector2(S3, ON_FLOOR);
  two.position(() => Vector2.lerp(p0, p1, u2()).add(new Vector2(0, -170 * 4 * u2() * (1 - u2()))));
  two.scale(0.3);
  s.spawn(two.scale(1, at('two') - at('join'), easeOutCubic));
  s.spawn(two.rotation(360, at('two') - at('join'), easeOutCubic));
  s.spawn(fig.pose({...STAND, head: -10}, 0.3, easeInOutSine));
  yield* u2(1, at('two') - at('join'), linear);
  yield* syncTo('two', 0);
  two.position(p1);
  two.rotation(0);
  s.spawn(squash(two, 0.35, 0.4));
  yield* syncTo('laugh1', 0);
  // They laugh with him.
  [one, plus, one2, eqs, two].forEach((g, k) =>
    s.spawn(
      (function* () {
        yield* waitFor(k * 0.06);
        yield* hop(g, 30, 0.3);
        yield* hop(g, 18, 0.26);
      })(),
    ),
  );
  yield* laugh(s, 1.2);

  // ================================================= 1.3 counting is walking
  yield* syncTo('rowUp', 0);
  // The row is alive: its glyphs hop off together, out of the way.
  const row = [one, plus, one2, eqs, two];
  row.forEach((g, k) =>
    s.spawn(
      (function* () {
        yield* waitFor(k * 0.05);
        const y0 = g.y();
        for (let h = 0; h < 2; h++) {
          yield* all(g.x(g.x() - 160, 0.3, linear), g.y(y0 - 50, 0.15, easeOutCubic).to(y0, 0.15, easeInCubic));
        }
        yield* g.opacity(0, 0.1);
      })(),
    ),
  );
  // He stomps, and the number line shoots out from under his foot.
  yield* fig.pose({...STAND, rightHip: -60, rightKnee: 70, torso: -4}, 0.4, easeOutCubic);
  yield* syncTo('lineIn', 0.08);
  yield* fig.pose({...STAND, rightHip: -14, rightKnee: 4, torso: 6, head: 12}, 0.08, easeInCubic);
  yield* syncTo('lineIn', 0);
  s.spawn(shakeFx(s, 8, 0.2));
  s.spawn(fig.pose(STAND, 0.3, easeInOutSine));
  for (let k = 0; k < 3; k++) {
    yield* syncTo(`tick${k}` as 'tick0', 0);
    s.spawn(s.line.show(k));
  }
  yield* syncTo('toTwo', 0);
  yield* walk(2 * U, {steps: 3, arriveAt: at('atTwo')});
  s.spawn(camGo(s, follow(200, MID, camY(MID)), MID, 1.2));
  for (let n = 3; n <= 10; n++) {
    yield* walk(n * U, {steps: 2, arriveAt: at(`add${n}` as 'add3'), settle: false});
    s.spawn(s.line.show(n));
    say(`${n - 1} + 1 = ${n}`);
  }
  yield* syncTo('ten', 0);

  yield* fig.pose(CHEER, 0.2, easeOutCubic);
  yield* laugh(s, 0.9, CHEER);
  yield* fig.pose(STAND, 0.3, easeInOutSine);

  // ================================================= 1.4 Gauss
  const SX = W.stairX;
  const C = W.cell;
  const n = maths.gauss.n;
  const cx = SX + (n * C) / 2;
  const cy = FLOOR - ((n + 1) * C) / 2;
  const stairPts = (m: number, ox: number, oy: number): [number, number][] => {
    const pts: [number, number][] = [[SX - ox, FLOOR - oy]];
    for (let k = 1; k <= m; k++) {
      pts.push([SX + (k - 1) * C - ox, FLOOR - k * C - oy]);
      pts.push([SX + k * C - ox, FLOOR - k * C - oy]);
    }
    pts.push([SX + m * C - ox, FLOOR - oy]);
    return pts;
  };
  const grow = createSignal(0);
  // The staircase rests at (cx, 40): that is where the shove will throw it from.
  const [scx, scy] = W.stairC;
  const stair = new Node({position: [scx, scy]});
  stair.add(new Line({points: () => stairPts(Math.max(1, Math.round(n * grow())), scx, scy), closed: true, fill: '#e6e6e6', stroke: '#ffffff', lineWidth: 2, opacity: () => (grow() > 0 ? 1 : 0)}));
  const copy = new Node({position: [cx, cy], opacity: 0});
  copy.add(new Line({points: stairPts(n, cx, cy), closed: true, fill: SHADE, stroke: '#bdbdbd', lineWidth: 2}));
  s.props.add([stair, copy]);
  yield* syncTo('gaussIn', 0);
  s.spawn(camGo(s, () => new Vector2(2190, FLOOR - 324 / 1.5), 1.5, 1.2));
  // Everything here is his hands. He walks to where the staircase's tall corner will be,
  // crouches, grabs the floor there, and hauls the staircase up out of the ground:
  // its top corner is always exactly where his fist is.
  const XS = SX + n * C - 78;
  const corner = new Vector2(SX + n * C, FLOOR);
  const rFist = () => s.at(fig.bones.rightFist);
  yield* walk(XS, {steps: 3, arriveAt: at('stairUp') - 0.5, settle: false});
  yield* all(fig.pose({...CROUCH, ...s.reachAt(yC, 'rightArm', corner.add(new Vector2(0, 6)), CROUCH)}, 0.45, easeInOutCubic), fig.y(yC, 0.45, easeInOutCubic));
  yield* syncTo('stairUp', 0);
  const blend = (a: Pose, b: Pose, u: number): Pose => {
    const o: Pose = {};
    for (const k of Object.keys(b) as (keyof Pose)[]) o[k] = (a[k] ?? 0) + ((b[k] ?? 0) - (a[k] ?? 0)) * u;
    return o;
  };
  const LIFT_TOP = {...STAND, torso: -10, head: -24, leftShoulder: -40, leftElbow: -30};
  {
    const t0 = T();
    const D = at('stairDone') - at('stairUp');
    while (T() < t0 + D - 1.5 / 60) {
      const u = easeInOutCubic(Math.min(1, (T() - t0) / D));
      const y = yC + (yS - yC) * u;
      const base = blend(CROUCH, LIFT_TOP, u);
      const goal = corner.add(new Vector2(0, -n * C * u));
      const pz = {...base, ...s.reachAt(y, 'rightArm', goal, base)};
      for (const k of Object.keys(pz) as (keyof Pose)[]) fig.joints[k](pz[k]!);
      fig.y(y);
      grow(Math.max(1 / n, Math.min(1, (FLOOR - rFist().y) / (n * C))));
      yield* waitFor(1 / 60);
    }
  }
  yield* syncTo('stairDone', 0);
  grow(1);
  s.spawn(shakeFx(s, 6, 0.2));
  s.spawn(fig.pose({...STAND, head: -16}, 0.4, easeInOutSine));
  yield* syncTo('puzzle', 0);
  yield* fig.pose({...THINK, head: 6}, 0.4, easeInOutSine);
  // He grabs the top corner and peels a copy off it, hoists it, flips it in his hands ...
  const top = new Vector2(SX + n * C, FLOOR - n * C);
  yield* syncTo('lift', 0.35);
  yield* fig.pose({...LIFT_TOP, ...s.reachAt(yS, 'rightArm', top, LIFT_TOP)}, 0.35, easeInOutCubic);
  yield* syncTo('lift', 0);
  copy.opacity(1);
  const off = new Vector2(cx, cy).sub(rFist());
  copy.position(() => rFist().add(off));
  const HOIST = {...STAND, torso: -14, head: -30, leftShoulder: -175, leftElbow: -10, rightShoulder: -178, rightElbow: -6, leftHip: 14, rightHip: -18};
  yield* all(fig.pose(HOIST, 0.5, easeOutCubic), fig.y(yS - 50, 0.3, easeOutCubic).to(yS, 0.2, easeInCubic));
  yield* syncTo('flip', 0);
  s.spawn(
    (function* () {
      yield* fig.pose({...HOIST, torso: 6, leftShoulder: -150, rightShoulder: -165}, 0.3, easeInOutSine);
      yield* fig.pose(HOIST, 0.3, easeInOutSine);
    })(),
  );
  yield* copy.rotation(180, 0.6, easeInOutCubic);
  // ... and slams it down on top: a 100 by 101 block.
  const pHeld = copy.position();
  copy.position(pHeld);
  s.spawn(fig.pose({...STAND, torso: 20, head: 10, leftShoulder: -70, rightShoulder: -70, leftElbow: -10, rightElbow: -10}, at('lock100') - at('flip') - 0.6, easeInCubic));
  yield* copy.position(new Vector2(cx, cy), at('lock100') - at('flip') - 0.6, easeInCubic);
  yield* syncTo('lock100', 0);
  s.spawn(shakeFx(s, 14, 0.35));
  s.spawn(squash(copy, 0.12, 0.3));
  s.spawn(squash(stair, 0.12, 0.3));
  // He slaps its side: it is 100 wide and 101 tall (the sizes sit on its edges).
  yield* syncTo('dims', 0.2);
  yield* fig.pose({...STAND, ...s.reachAt(yS, 'rightArm', new Vector2(SX + n * C, FLOOR - 120), STAND)}, 0.2, easeInCubic);
  yield* syncTo('dims', 0);
  const dimW = glyph(`${maths.gauss.rect[0]}`, 40, INK, {position: [cx, FLOOR + 40], opacity: 0});
  const dimH = glyph(`${maths.gauss.rect[1]}`, 40, INK, {position: [SX - 44, cy], opacity: 0});
  s.props.add([dimW, dimH]);
  s.spawn(squash(copy, 0.06, 0.2));
  s.spawn(popIn(dimW));
  s.spawn(popIn(dimH));
  yield* fig.pose(STAND, 0.3, easeInOutSine);
  // Wind up ... and a karate chop splits it down the diagonal, from his hand.
  yield* syncTo('rectLine', 0);
  yield* all(fig.pose({...STAND, torso: -10, head: -20, rightShoulder: -175, rightElbow: -60, leftShoulder: 30, leftHip: 10, rightHip: -20}, 1.0, easeInOutSine), fig.x(XS - 30, 1.0, easeInOutSine));
  yield* syncTo('halve', 0.1);
  yield* fig.pose({...STAND, torso: 24, head: 10, rightShoulder: -40, rightElbow: -4, leftShoulder: 40, leftHip: -20, rightHip: 10}, 0.1, easeInCubic);
  yield* syncTo('halve', 0);
  s.spawn(shakeFx(s, 10, 0.25));
  const crack = new Line({points: [top, [SX, FLOOR]], stroke: '#ffffff', lineWidth: 6, end: 0});
  s.props.add(crack);
  yield* crack.end(1, 0.25, easeOutCubic);
  // He shoves the top half away.
  yield* syncTo('halfAway', 0.25);
  yield* fig.pose({...STAND, torso: 4, leftShoulder: -40, rightShoulder: -50, leftElbow: -70, rightElbow: -70}, 0.25, easeInOutCubic);
  yield* syncTo('halfAway', 0);
  s.spawn(fig.pose({...STAND, torso: 18, leftShoulder: -80, rightShoulder: -86, leftElbow: -4, rightElbow: -4, leftHip: 14, rightHip: -30}, 0.15, easeOutCubic));
  s.spawn(all(copy.position(new Vector2(cx + 300, cy - 900), 0.7, easeInCubic), copy.opacity(0, 0.7, easeInCubic), crack.opacity(0, 0.3)));
  // Half of 100 x 101 is left: he pats it, and the half says what it holds.
  yield* syncTo('gauss', 0.3);
  yield* fig.pose({...STAND, ...s.reachAt(yS, 'rightArm', new Vector2(SX + n * C - 10, FLOOR - 70), STAND), head: 10}, 0.3, easeInOutCubic);
  yield* syncTo('gauss', 0);
  const sum = glyph(`${maths.gauss.sum}`, 34, '#15151c', {opacity: 0});
  stair.add(sum);
  sum.position(new Vector2(48 - scx + cx, FLOOR - 40 - scy));
  s.spawn(squash(stair, 0.05, 0.2));
  s.spawn(all(popOut(dimW), popOut(dimH)));
  yield* popIn(sum);
  yield* syncTo('aha', 0);
  yield* fig.pose(CHEER, 0.2, easeOutCubic);
  yield* laugh(s, 0.9, CHEER);
  yield* fig.pose(STAND, 0.3, easeInOutSine);

  // ================================================= 1.5 far down the line
  // Infinity rests on the floor: the sans ∞ at 520 px is ~190 px tall.
  const inf = new Node({position: [W.xInf, FLOOR - 98]});
  const infBody = glyph('∞', 520, RED, {shadowColor: RED, shadowBlur: 0});
  const eyeL = new Circle({x: -84, y: 6, size: 26, fill: '#ffffff', scale: [1, 0.1]});
  const eyeR = new Circle({x: 84, y: 6, size: 26, fill: '#ffffff', scale: [1, 0.1]});
  inf.add([infBody, eyeL, eyeR]);
  const gulp = createSignal(1);
  const breath = createSignal(0);
  inf.scale(() => gulp() * (1 + breath() * 0.035 * Math.sin(s.time() * 1.7)));
  s.props.add(inf);
  life(inf, 3, 7);
  yield* syncTo('pullOut', 0);
  holdCam(s);
  s.spawn(s.eq.clear());
  // Everything it eats is tallied on its belly.
  s.eqOn(() => inf.position().add(new Vector2(0, -90)), 110);
  const head = () => s.at(fig.bones.head);
  s.spawn(camGo(s, both(() => new Vector2(fig.x(), 150), () => new Vector2(W.xInf + 200, 140), 220, 20).cam, both(() => new Vector2(fig.x(), 150), () => new Vector2(W.xInf + 200, 140), 220).zoom, 3.2));
  s.spawn(
    (function* () {
      for (let k = 11; k <= 40; k++) {
        s.spawn(s.line.show(k, 0.15));
        yield* waitFor(3.0 / 30);
      }
    })(),
  );
  yield* walk(2200, {steps: 2, duration: 1.0});
  yield* syncTo('infGlint', 0);
  s.spawn(infBody.shadowBlur(60, 0.6).to(20, 0.6));
  yield* all(eyeL.scale([1, 1], 0.25), eyeR.scale([1, 1], 0.25));
  yield* syncTo('infBreath', 0);
  yield* breath(1, 0.8);

  // ================================================= 1.6 it eats every sum
  const throwOne = function* (label: string, grab: 'grab1' | 'grab2', thr: 'thr1' | 'thr2', eat: 'eat1' | 'eat2', path: string, eqLine: string, eqCue: 'infEq1' | 'infEq2'): ThreadGenerator {
    yield* syncTo(grab, 0);
    // Cut in close on Spark for the wind-up.
    s.cam(new Vector2(fig.x() + 140, camY(MID)));
    s.zoom(MID);
    const g = glyph(label, GS, INK, {opacity: 0});
    s.props.add(g);
    life(g, 9, 5);
    g.position(inHand(10, -26));
    s.spawn(popIn(g, 0.2));
    yield* fig.pose({...STAND, rightShoulder: 60, rightElbow: -100, torso: -6, head: 4}, 0.45, easeInOutCubic);
    const rel = s.reachAt(yS, 'rightArm', new Vector2(W.hand[0] - 10, W.hand[1] + 26), {...STAND, torso: 10});
    yield* syncTo(thr, 0.15);
    yield* fig.pose({...STAND, torso: 10, ...rel}, 0.15, easeInCubic);
    yield* syncTo(thr, 0);
    ride(g, T, [flights[path]]);
    // The camera rides the number down the line to infinity.
    // Track along x only, wide enough to keep the floor in shot and the apex in frame.
    s.spawn(camGo(s, () => new Vector2(g.position().x + 150, camY(0.9)), 0.9, 0.5));
    s.spawn(fig.pose({...STAND, torso: 6, rightShoulder: -40, rightElbow: -10}, 0.4, easeOutCubic));
    yield* syncTo(eat, 0.35);
    holdCam(s);
    s.spawn(camGo(s, () => new Vector2(W.xInf - 120, camY(1.3)), 1.3, 0.35, easeOutCubic));
    yield* syncTo(eat, 0);
    g.opacity(0);
    yield* gulp(1.14, 0.08, easeOutCubic).to(1, 0.35, easeOutBack);
    yield* syncTo(eqCue, 0);
    say(eqLine);
  };
  yield* throwOne('1', 'grab1', 'thr1', 'eat1', 'throw1', maths.infEq[0], 'infEq1');
  yield* throwOne('100', 'grab2', 'thr2', 'eat2', 'throw2', maths.infEq[1], 'infEq2');
  // The whole 5050 staircase, with a grunt.
  yield* syncTo('shove', 0);
  s.cam(new Vector2(fig.x() + 100, camY(MID)));
  s.zoom(MID);
  s.spawn(fig.face(1));
  yield* fig.pose({...STAND, torso: 18, leftShoulder: -84, leftElbow: -12, rightShoulder: -84, rightElbow: -12, leftHip: -20, rightHip: 26}, 0.3, easeOutCubic);
  yield* syncTo('thr3', 0);
  ride(stair, T, [flights.throw3]);
  s.spawn(camGo(s, () => new Vector2(stair.position().x + 150, camY(0.7)), 0.7, 0.5));
  s.spawn(fig.pose(STAND, 0.5, easeInOutSine));
  yield* syncTo('eat3', 0.35);
  holdCam(s);
  s.spawn(camGo(s, () => new Vector2(W.xInf - 120, camY(1.3)), 1.3, 0.35, easeOutCubic));
  yield* syncTo('eat3', 0);
  stair.opacity(0);
  s.spawn(shakeFx(s, 18, 0.4));
  yield* gulp(1.25, 0.1, easeOutCubic).to(1, 0.4, easeOutBack);
  say(maths.infEq[2]);
  yield* syncTo('burp', 0);
  const ring = new Circle({position: [W.mouth[0] - 40, W.mouth[1]], size: 20, stroke: RED, lineWidth: 10});
  s.props.add(ring);
  s.spawn(all(ring.size(260, 0.6, easeOutCubic), ring.opacity(0, 0.6), ring.lineWidth(2, 0.6)));
  yield* gulp(1.08, 0.12).to(1, 0.3);
  yield* syncTo('notNum', 0);
  say(maths.notNum, true);
  yield* syncTo('backAway', 0);
  // Cut back to him.
  s.cam(new Vector2(fig.x() - 120, camY(MID)));
  s.zoom(MID);
  yield* fig.pose(RECOIL, 0.35, easeOutCubic);

  // ================================================= 1.7 the hole at 0, the snapped +
  yield* syncTo('run0', 0);
  s.spawn(s.eq.clear());
  s.eqOn(() => new Vector2(fig.x(), FLOOR - 255), 55);
  s.spawn(camGo(s, follow(-160, MID, camY(MID)), MID, 1.0));
  yield* walk(0, {steps: 12, arriveAt: at('hole'), settle: false});
  // The 0 is open: he drops in to the waist.
  s.hole.opacity(1);
  s.cover.opacity(1);
  s.line.marks.get(0)!.opacity(0);
  holdCam(s);
  yield* all(fig.y(yS + 130, at('stuck') - at('hole'), easeInCubic), fig.pose({...STAND, leftShoulder: -165, leftElbow: -10, rightShoulder: -160, rightElbow: -10, head: -10}, 0.2));
  yield* syncTo('stuck', 0);
  s.spawn(shakeFx(s, 12, 0.3));
  yield* fig.pose({head: 20, torso: 10, leftShoulder: 70, leftElbow: -20, rightShoulder: 70, rightElbow: -20}, 0.15, easeOutCubic);
  yield* waitFor(0.4);
  yield* all(fig.y(yS, at('climb') - at('stuck') - 0.55, easeInOutCubic), fig.x(80, at('climb') - at('stuck') - 0.55, easeInOutCubic), fig.pose({...STAND, torso: 20, leftShoulder: -20, rightShoulder: -20}, 0.4));
  yield* syncTo('climb', 0);
  s.cover.opacity(0);
  yield* fig.pose(STAND, 0.25, easeOutCubic);
  s.spawn(s.hole.opacity(0, 0.6));
  // A + lands in front of him...
  const px = -430;
  const plus2 = new Node({position: [px, FLOOR - 52], opacity: 0});
  const hBar = new Rect({width: 76, height: 10, radius: 3, fill: INK});
  const vBar = new Rect({width: 10, height: 76, radius: 3, fill: INK});
  plus2.add([hBar, vBar]);
  s.props.add(plus2);
  life(plus2, 5, 9);
  yield* syncTo('plusIn', 0);
  s.spawn(fig.pose({head: 14}, 0.3));
  yield* popIn(plus2);
  // ... and its bar snaps off: a minus.
  yield* syncTo('snap', 0);
  s.spawn(chips(s, new Vector2(px, FLOOR - 52), INK, 6, 220));
  s.spawn(squash(plus2, 0.3, 0.4));
  yield* all(vBar.rotation(90, 0.35, easeInCubic), vBar.position(new Vector2(60, 47), 0.35, easeInCubic));
  yield* syncTo('minus1', 0);
  s.spawn(s.line.show(0));
  say(maths.minus[0]);
  yield* syncTo('minus2', 0);
  say(maths.minus[1]);
  for (let k = 0; k < 5; k++) {
    yield* syncTo(`neg${k}` as 'neg0', 0);
    s.spawn(s.line.show(-(k + 1)));
  }
  yield* syncTo('toNeg', 0);
  s.spawn(popOut(plus2, 0.3));
  s.spawn(camGo(s, () => new Vector2(-380, camY(MID)), MID, 1.0));
  yield* walk(-200, {steps: 3, arriveAt: at('atNeg')});
  yield* fig.face(-1);

  // ================================================= 1.8 rows stack into squares
  const cell = 56;
  const gx = -700;
  const cells: Rect[][] = [];
  for (let r = 0; r < 4; r++) {
    cells.push([]);
    for (let c = 0; c < 4; c++) {
      const b = new Rect({position: [gx + cell * (c + 0.5), FLOOR - cell * (r + 0.5)], width: cell - 4, height: cell - 4, radius: 4, fill: '#1a1a1a', stroke: INK, lineWidth: 3, opacity: 0});
      b.add(new Txt({text: '1', fontSize: 34, fill: INK, fontFamily: MATH_FONT}));
      s.props.add(b);
      life(b, 3, r * 4 + c);
      cells[r].push(b);
    }
  }
  for (let r = 0; r < 3; r++) {
    const cue = `row${r}` as 'row0';
    yield* syncTo(cue, 0.3);
    for (let c = 0; c < 3; c++) {
      const b = cells[r][c];
      const y = b.y();
      b.y(y - 260);
      b.opacity(1);
      s.spawn(
        (function* () {
          yield* b.y(y, 0.3, easeInCubic);
          yield* squash(b, 0.25, 0.3);
        })(),
      );
    }
    if (r === 0) s.spawn(fig.pose({...STAND, rightShoulder: -60, rightElbow: -30}, 0.3));
  }
  yield* syncTo('nine', 0);
  // Tagged on the block of tiles itself.
  s.eqOn(() => new Vector2(gx + cell * 1.5, FLOOR - cell * 3 - 6), 70);
  say(maths.squares[0], true);
  yield* syncTo('sq2', 0);
  say(maths.squares[1]);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) if (r === 2 || c === 2) s.spawn(popOut(cells[r][c]));
  yield* syncTo('sq4', 0);
  say(maths.squares[2]);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (r >= 2 || c >= 2) s.spawn(popIn(cells[r][c], 0.2));

  // ================================================= 1.9 the fold
  yield* waitFor(0.2);
  s.spawn(camGo(s, () => new Vector2(60, camY(MID)), MID, 1.0));
  yield* walk(60, {steps: 3, arriveAt: at('foldGrab') - 0.3, settle: false});
  for (const rr of cells) for (const b of rr) if (b.opacity() > 0) s.spawn(popOut(b));
  yield* syncTo('foldGrab', 0);
  yield* fig.pose({...STAND, torso: 10, leftShoulder: -50, leftElbow: -30, rightShoulder: -50, rightElbow: -30, head: 16}, 0.2);
  yield* syncTo('fold', 0);
  s.spawn(fig.pose({...STAND, torso: -6, leftShoulder: -150, leftElbow: -20, rightShoulder: -140, rightElbow: -20, head: -10}, 0.6, easeInOutCubic));
  yield* all(s.line.neg.scale.x(-1, 0.6, easeInOutCubic), s.line.neg.y(-70, 0.6, easeInOutCubic));
  yield* syncTo('folded', 0);
  yield* fig.pose({...STAND, head: 16}, 0.4);
  yield* syncTo('squareUp', 0);
  // Tagged on the 2 that −2 just landed on.
  s.eqOn(() => new Vector2(2 * U, FLOOR - 60), 150);
  say(maths.foldLine, true);
  const lab = (k: number) => s.line.marks.get(k)!.children()[1] as Txt;
  // Hop the marks, not the labels: a label's flip is bound to the fold.
  s.spawn(hop(s.line.marks.get(-2)!, 26, 0.3));
  s.spawn(hop(s.line.marks.get(2)!, 26, 0.3));
  yield* syncTo('geq', 0);
  say(maths.geqLine);
  yield* syncTo('unfold', 0);
  yield* all(s.line.neg.scale.x(1, 0.6, easeInOutCubic), s.line.neg.y(0, 0.6, easeInOutCubic));

  // ================================================= 1.10 x² = −1 ?
  yield* syncTo('ask', 0);
  s.spawn(camGo(s, () => new Vector2(110, camY(MID)), MID, 1.2));
  const mark = new Circle({position: [-U, FLOOR], size: 70, stroke: RED, lineWidth: 6, opacity: 0});
  s.props.add(mark);
  s.spawn(mark.opacity(1, 0.3));
  mark.scale(() => 1 + 0.08 * Math.sin(s.time() * 6));
  // The question is tagged on the −1 mark he cannot reach.
  s.eqOn(() => new Vector2(-U, FLOOR - 40), 200);

  yield* walk(420, {steps: 3, arriveAt: at('try1') - 1.1, settle: false});
  yield* fig.face(-1);
  for (let k = 0; k < 3; k++) {
    const [x, sq] = maths.tries[k];
    const cue = `try${k + 1}` as 'try1';
    const g = glyph(`${x < 0 ? '−' + -x : x}`, 80, INK, {opacity: 0});
    s.props.add(g);
    life(g, 7, k);
    const from = s.at(fig.bones.rightFist).add(new Vector2(0, -24));
    const to = new Vector2(sq * U, FLOOR - 34);
    const Tf = 0.7;
    const vy = (to.y - from.y - (W.g * Tf * Tf) / 2) / Tf;
    const u = createSignal(0);
    g.position(() => new Vector2(from.x + (to.x - from.x) * u(), from.y + vy * Tf * u() + (W.g * Tf * Tf * u() * u()) / 2));
    yield* syncTo(cue, Tf + 0.15);
    yield* fig.pose({rightShoulder: 40, rightElbow: -90}, 0.15);
    g.opacity(1);
    s.spawn(fig.pose({rightShoulder: -110, rightElbow: -10}, 0.2, easeOutCubic));
    yield* u(1, Tf, linear);
    yield* syncTo(cue, 0);
    g.text(`${sq}`);
    s.spawn(squash(g, 0.35, 0.35));
    // The result is tagged on the number where it landed.
    s.eqOn(() => g.position().add(new Vector2(0, -40)), 90);
    say(`${x < 0 ? `(−${-x})` : x}² = ${sq}`);
    const xMark = glyph('×', 90, RED, {position: [-U, FLOOR - 70], opacity: 0});
    s.props.add(xMark);
    s.spawn(popIn(xMark, 0.15));
    s.spawn(xMark.opacity(0, 0.6));
    s.spawn(g.opacity(0, 1.2, easeInCubic));
    s.spawn(fig.pose(STAND, 0.4));
  }
  yield* syncTo('scan', 0);
  // The question comes back and hangs there, unanswered.
  s.eqOn(() => new Vector2(-U, FLOOR - 40), 200);
  say(maths.askLine);
  holdCam(s);
  s.spawn(camScan(s));
  yield* fig.pose({head: -6, torso: -4}, 0.6, easeInOutSine);
  yield* fig.pose({head: 14, torso: 4}, 0.6, easeInOutSine);
  yield* syncTo('slump1', 0);
  yield* all(fig.pose(SIT, 0.5, easeInOutCubic), fig.y(SIT_Y, 0.5, easeInOutCubic));
  yield* fig.pose(SLUMP, 0.6, easeInOutSine);

  // ================================================= 1.11 √−1
  yield* syncTo('rage', 0.25);
  yield* all(fig.pose({...STAND, torso: 8, leftShoulder: 30, leftElbow: -10, rightShoulder: 30, rightElbow: -10}, 0.25, easeOutCubic), fig.y(yS, 0.25, easeOutCubic));
  yield* syncTo('rage', 0);
  s.spawn(shakeFx(s, 10, 0.25));
  // Nobody writes it: his tantrum shakes it loose and a heavy √−1 falls out of the sky
  // onto the −1 mark. He grabs it with both hands and heaves; it will not give.
  const ROOT_H = 620;
  const rootRest = new Vector2(-U, FLOOR - 66);
  const root = glyph('√−1', 130, INK, {position: rootRest.add(new Vector2(0, -ROOT_H)), opacity: 0});
  s.props.add(root);
  yield* syncTo('root', 0);
  s.spawn(fig.pose({...STAND, head: -30, leftShoulder: -40, rightShoulder: -40}, 0.3));
  root.opacity(1);
  yield* root.position(rootRest, at('rootLand') - at('root'), easeInCubic);
  yield* syncTo('rootLand', 0);
  s.spawn(shakeFx(s, 12, 0.3));
  s.spawn(squash(root, 0.35, 0.3));
  s.spawn(chips(s, new Vector2(-U, FLOOR - 4), INK, 8, 220));
  s.spawn(s.eq.clear());
  // The slam knocks him back a step; the thing rocks on the mark.
  s.spawn(fig.pose({...RECOIL, head: -16}, 0.2, easeOutCubic));
  s.spawn(root.rotation(-6, 0.15).to(4, 0.15).to(0, 0.2));
  yield* syncTo('rootCrack', 0);
  s.spawn(s.eq.clear());
  s.spawn(shakeFx(s, 14, 0.35));
  s.spawn(chips(s, rootRest, INK, 10, 300));
  yield* all(root.rotation(-4, 0.08).to(4, 0.08).to(-3, 0.08), root.fill('#c9c9d4', 0.2));
  yield* syncTo('iOut', 0);
  s.spawn(all(root.opacity(0, 0.25), root.scale(1.3, 0.25)));
  const iNode = new Node({opacity: 1});
  const iDot = new Circle({y: -52, size: 34, fill: VIOLET});
  const iStem = new Rect({y: 4, width: 22, height: 58, radius: 9, fill: VIOLET});
  const ie = (x: number) => new Circle({x, y: -54, size: 7, fill: '#000000'});
  // i is alive: it sways, and its eyes look around.
  const eyes = new Node({x: () => 3 * Math.sin(s.time() * 1.3), children: [ie(-6), ie(7)]});
  iNode.add([iStem, iDot, eyes]);
  s.props.add(iNode);
  life(iNode, 6, 11);
  ride(iNode, T, [flights.iFall]);
  yield* syncTo('iLand', 0);
  land(iNode, flights.iFall);
  s.spawn(squash(iNode, 0.35, 0.4));
  yield* fig.pose({...STAND, head: 18, torso: 6}, 0.3);

  // ================================================= 1.12 it can't stand on the line
  const spots = [flights.iFall.end[0], 0, U];
  for (let k = 0; k < 3; k++) {
    yield* syncTo(`iSink${k}` as 'iSink0', 0);
    yield* all(iNode.y(FLOOR + 60, 0.6, easeInCubic), iNode.opacity(0, 0.6, easeInCubic));
    if (k < 2) {
      yield* syncTo(`iUp${k}` as 'iUp0', 0);
      iNode.position(new Vector2(spots[k + 1], FLOOR - 32));
      yield* popIn(iNode, 0.25);
      s.spawn(hop(iNode, 30, 0.3));
    }
  }
  // Fourth time it doesn't touch the line at all: it floats above it.
  yield* syncTo('iSit', 0);
  iNode.position(new Vector2(U, FLOOR - 170));
  yield* popIn(iNode, 0.3);
  const y0 = iNode.y();
  iNode.y(() => y0 + 8 * Math.sin((s.time() - at('iSit')) * 2.4));
  yield* syncTo('crouchLook', 0);
  yield* all(fig.pose({...CROUCH, head: -26, torso: 34}, 0.7, easeInOutCubic), fig.y(yC, 0.7, easeInOutCubic));
  yield* syncTo('act1End', 0);
  s.spawn(mark.opacity(0, 0.6));
  yield* fig.pose({head: -16}, 0.8, easeInOutSine);
  Object.assign(cast, {iNode, inf, infBody, eyeL, eyeR, gulp, breath});
  void head;
  void easeInOutSine;
}

/** A short wobble of the torso for a laugh. */
function* laugh(s: TurnStage, d: number, base = LAUGH): ThreadGenerator {
  const fig = s.spark.body;
  yield* fig.pose(base, 0.15, easeOutCubic);
  const n = Math.max(1, Math.round(d / 0.24));
  for (let i = 0; i < n; i++) {
    yield* fig.pose({torso: (base.torso ?? 0) - 8, head: (base.head ?? 0) - 6}, 0.12, easeInOutSine);
    yield* fig.pose({torso: base.torso ?? 0, head: base.head ?? 0}, 0.12, easeInOutSine);
  }
}

/** The camera looks left along the negatives, then back. */
function* camScan(s: TurnStage): ThreadGenerator {
  const c0 = s.cam();
  yield* s.cam(new Vector2(c0.x - 150, c0.y), 0.7, easeInOutSine);
  yield* s.cam(c0, 0.8, easeInOutSine);
}
