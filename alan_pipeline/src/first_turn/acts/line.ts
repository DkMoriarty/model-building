import {Circle, Line, Node, Rect, Txt} from '@motion-canvas/2d';
import {all, createSignal, SimpleSignal, easeInCubic, easeInOutCubic, easeInOutSine, easeOutBack, easeOutCubic, linear, ThreadGenerator, Vector2, waitFor} from '@motion-canvas/core';
import {alive, EqRow, GOLD, glyph, hop, INK, land, MATH_FONT, popIn, popOut, ride, RED, SHADE, squash, typeText, VIOLET} from '../../components/maths';
import {SIT_Y} from '../../first_light/stage';
import {at, flights, maths, syncTo, world as W} from '../cues';
import {both, camGo, CHEER, CROUCH, FLOOR, holdCam, LAUGH, RECOIL, SIT, SLUMP, STAND, THINK, TurnStage, U} from '../world';
import {chips, shakeFx} from './fx';
import {drawMarks, nodeMarks, putDown, write} from './hand';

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
  const say = (text: string, cheer = false, size?: number) =>
    s.spawn(
      (function* () {
        yield* s.eq.show(text, size);
        if (cheer) {
          yield* waitFor(0.35);
          yield* s.eq.wave();
        }
      })(),
    );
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
  yield* syncTo('join', 0.4);
  yield* all(fig.pose({...STAND, leftShoulder: -70, leftElbow: -40, rightShoulder: -80, rightElbow: -20}, 0.4, easeInOutCubic), fig.y(yS, 0.4, easeInOutCubic));
  yield* syncTo('join', 0);
  yield* fig.pose({leftShoulder: -80, leftElbow: -8, rightShoulder: -80, rightElbow: -8}, 0.08);
  // The clap: both 1s jump.
  s.spawn(hop(one, 40, 0.3));
  s.spawn(hop(one2, 40, 0.3));
  const plus = glyph('+', GS, INK, {position: [x1 + 100, ON_FLOOR], opacity: 0});
  const eqs = glyph('=', GS, INK, {position: [x1 + 300, ON_FLOOR], opacity: 0});
  const two = glyph('2', GS, GOLD, {position: [x1 + 400, ON_FLOOR], opacity: 0});
  s.props.add([plus, eqs, two]);
  [plus, eqs, two].forEach((g, k) => life(g, 4, 3 + k));
  // He crouches and draws a + between them with his finger...
  yield* syncTo('plusPop', 0);
  yield* drawMarks(s, nodeMarks([{t: plus, ch: '+', size: GS}]), {lead: 0.7});
  s.spawn(squash(plus, 0.2, 0.25));
  // ... and an = after the second 1.
  yield* syncTo('eqPop', 0);
  yield* drawMarks(s, nodeMarks([{t: eqs, ch: '=', size: GS}]), {lead: 0.7});
  s.spawn(squash(eqs, 0.2, 0.25));
  yield* putDown(s, 0.3);
  // A held breath (silence), the answer hidden...
  yield* fig.pose({head: 14, torso: 6}, 0.3, easeInOutSine);
  yield* syncTo('two', 0);
  yield* popIn(two, 0.3, 1.1);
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
  const row = [one, plus, one2, eqs, two];
  s.spawn(all(...row.map(g => all(g.y(g.y() - 260, 0.6, easeInCubic), g.opacity(0, 0.6, easeInCubic)))));
  // The written line itself rises to where lines live.
  s.eq.pen = () => new Vector2(x1 + 200, ON_FLOOR - 260 * Math.min(1, (s.time() - at('rowUp')) / 0.6));
  s.eq.onWrite = null;
  say('1 + 1 = 2');
  yield* syncTo('lineIn', 0);
  for (let k = 0; k < 3; k++) {
    yield* syncTo(`tick${k}` as 'tick0', 0);
    s.spawn(s.line.show(k));
  }
  yield* syncTo('toTwo', 0);
  // He counts by walking: each step's number lights up on the line under his feet.
  s.spawn(s.eq.clear());
  yield* walk(2 * U, {steps: 3, arriveAt: at('atTwo')});
  s.spawn(camGo(s, follow(200, MID, camY(MID)), MID, 1.2));
  for (let n = 3; n <= 10; n++) {
    yield* walk(n * U, {steps: 2, arriveAt: at(`add${n}` as 'add3'), settle: false});
    s.spawn(s.line.show(n));
  }
  yield* syncTo('ten', 0);
  s.spawn(hop(s.line.marks.get(10)!, 26, 0.3));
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
  yield* syncTo('writeGauss', 0);
  s.spawn(camGo(s, () => new Vector2(2190, FLOOR - 324 / 1.5), 1.5, 1.2));
  s.spawn(fig.pose({head: 10}, 0.4));
  s.eqAt(() => new Vector2(2150, FLOOR - 420));
  yield* write(s, s.eq, maths.gaussLine, {size: 46, home: s.eqHome});
  yield* syncTo('stairUp', 0);
  yield* grow(1, at('stairDone') - at('stairUp'), linear);
  yield* syncTo('puzzle', 0);
  yield* fig.pose({...THINK, head: 6}, 0.4, easeInOutSine);
  yield* syncTo('lift', 0);
  copy.opacity(1);
  s.spawn(fig.pose({...STAND, head: -24}, 0.4, easeInOutSine));
  yield* copy.position(new Vector2(cx, cy - 120), 0.6, easeOutCubic);
  yield* syncTo('flip', 0);
  yield* copy.rotation(180, 0.6, easeInOutCubic);
  yield* copy.position(new Vector2(cx, cy), at('lock100') - at('flip') - 0.6, easeInCubic);
  yield* syncTo('lock100', 0);
  s.spawn(shakeFx(s, 14, 0.35));
  s.spawn(squash(copy, 0.12, 0.3));
  s.spawn(squash(stair, 0.12, 0.3));
  yield* syncTo('dims', 0);
  const dimW = glyph(`${maths.gauss.rect[0]}`, 40, INK, {position: [cx, FLOOR + 40], opacity: 0});
  const dimH = glyph(`${maths.gauss.rect[1]}`, 40, INK, {position: [SX - 44, cy], opacity: 0});
  s.props.add([dimW, dimH]);
  s.spawn(popIn(dimW));
  yield* popIn(dimH);
  yield* syncTo('rectLine', 0);
  yield* write(s, s.eq, maths.rectLine, {size: 46, home: s.eqHome});
  yield* syncTo('halve', 0);
  const crack = new Line({points: [[SX, FLOOR], [SX + n * C, FLOOR - n * C]], stroke: '#ffffff', lineWidth: 6, end: 0});
  s.props.add(crack);
  yield* crack.end(1, 0.25, easeOutCubic);
  yield* syncTo('halfAway', 0);
  s.spawn(all(copy.position(new Vector2(cx + 300, cy - 900), 0.7, easeInCubic), copy.opacity(0, 0.7, easeInCubic), crack.opacity(0, 0.3)));
  yield* syncTo('gauss', 0);
  // Half the rectangle: he writes ÷ 2 under it, and the stair shows its own sum.
  const halfRow = new EqRow(s.fx, T, t => s.spawn(t), 46);
  const halfHome = () => s.eqHome().add(new Vector2(60, 64));
  const sum = glyph(`${maths.gauss.sum}`, 34, '#15151c', {opacity: 0});
  stair.add(sum);
  sum.position(new Vector2(48 - scx + cx, FLOOR - 40 - scy));
  s.spawn(all(popOut(dimW), popOut(dimH)));
  s.spawn(popIn(sum));
  s.spawn(camGo(s, () => new Vector2((cx + fig.x() + 220) / 2, camY(1.2)), 1.2, 0.5));
  yield* write(s, halfRow, maths.halfLine, {home: halfHome});
  s.spawn(s.eq.wave());
  s.spawn(halfRow.wave());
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
  // Infinity's own sums come out of its mouth (the left lobe).
  s.pens.inf = () => inf.position().add(new Vector2(-110 * inf.scale.x(), -10));
  life(inf, 3, 7);
  yield* syncTo('pullOut', 0);
  s.by('inf');
  holdCam(s);
  s.spawn(s.eq.clear());
  s.spawn(halfRow.clear());
  s.eqAt(() => new Vector2(W.xInf, FLOOR - 330));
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
  s.eqAt(() => new Vector2(s.spark.body.x(), FLOOR - 330));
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
  s.spawn(camGo(s, follow(120, MID, camY(MID)), MID, 0.5));
  yield* write(s, s.eq, maths.minus[0], {home: s.eqHome});
  yield* syncTo('minus2', 0);
  yield* write(s, s.eq, maths.minus[1], {home: s.eqHome});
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
  s.eqAt(() => new Vector2(gx + 112, FLOOR - 330));
  s.spawn(camGo(s, () => new Vector2(-260, camY(MID)), MID, 0.6));
  yield* write(s, s.eq, maths.squares[0], {home: s.eqHome});
  s.spawn(s.eq.wave());
  yield* syncTo('sq2', 0);
  yield* write(s, s.eq, maths.squares[1], {home: s.eqHome});
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) if (r === 2 || c === 2) s.spawn(popOut(cells[r][c]));
  yield* syncTo('sq4', 0);
  yield* write(s, s.eq, maths.squares[2], {home: s.eqHome});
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
  s.eqAt(() => new Vector2(0, FLOOR - 330));
  yield* write(s, s.eq, maths.foldLine, {home: s.eqHome});
  s.spawn(s.eq.wave());
  const lab = (k: number) => s.line.marks.get(k)!.children()[1] as Txt;
  // Hop the marks, not the labels: a label's flip is bound to the fold.
  s.spawn(hop(s.line.marks.get(-2)!, 26, 0.3));
  s.spawn(hop(s.line.marks.get(2)!, 26, 0.3));
  yield* syncTo('geq', 0);
  yield* write(s, s.eq, maths.geqLine, {home: s.eqHome});
  yield* syncTo('unfold', 0);
  yield* all(s.line.neg.scale.x(1, 0.6, easeInOutCubic), s.line.neg.y(0, 0.6, easeInOutCubic));

  // ================================================= 1.10 x² = −1 ?
  yield* syncTo('ask', 0);
  s.spawn(camGo(s, () => new Vector2(220, camY(MID)), MID, 1.2));
  const mark = new Circle({position: [-U, FLOOR], size: 70, stroke: RED, lineWidth: 6, opacity: 0});
  s.props.add(mark);
  s.spawn(mark.opacity(1, 0.3));
  mark.scale(() => 1 + 0.08 * Math.sin(s.time() * 6));
  s.eqAt(() => new Vector2(-U, FLOOR - 420));
  yield* write(s, s.eq, maths.askLine, {home: s.eqHome});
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
    // The line answers where the number landed.
    s.eq.pen = () => to;
    s.eq.onWrite = null;
    say(`${x < 0 ? `(−${-x})` : x}² = ${sq}`);
    const xMark = glyph('×', 90, RED, {position: [-U, FLOOR - 70], opacity: 0});
    s.props.add(xMark);
    s.spawn(popIn(xMark, 0.15));
    s.spawn(xMark.opacity(0, 0.6));
    s.spawn(g.opacity(0, 1.2, easeInCubic));
    s.spawn(fig.pose(STAND, 0.4));
  }
  yield* syncTo('scan', 0);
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
  const rootRow = new EqRow(s.props, T, t => s.spawn(t), 130);
  const root = rootRow.node;
  yield* syncTo('root', 0);
  s.spawn(s.eq.clear());
  s.spawn(camGo(s, () => new Vector2(260, camY(MID)), MID, 0.5));
  // He writes it big, in front of him, and slams it down where −1 is.
  yield* write(s, rootRow, '√−1', {home: () => new Vector2(-U, 40)});
  yield* syncTo('rootCrack', 0);
  s.spawn(s.eq.clear());
  s.spawn(shakeFx(s, 14, 0.35));
  s.spawn(chips(s, new Vector2(-U, 40), INK, 10, 300));
  yield* all(root.rotation(-4, 0.08).to(4, 0.08).to(-3, 0.08), all(...rootRow.glyphs.map(g => g.fill('#c9c9d4', 0.2))));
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
  yield* s.cam(new Vector2(c0.x - 220, c0.y), 0.7, easeInOutSine);
  yield* s.cam(c0, 0.8, easeInOutSine);
}
