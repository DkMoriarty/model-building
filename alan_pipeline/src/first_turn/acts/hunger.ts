import {Circle, Line, Node, Rect, Txt} from '@motion-canvas/2d';
import {all, createSignal, easeInCubic, easeInOutCubic, easeInOutSine, easeInQuad, easeOutBack, easeOutCubic, linear, ThreadGenerator, Vector2, waitFor} from '@motion-canvas/core';
import {EqRow, glyph, hop, INK, land, MATH_FONT, popIn, popOut, ride, squash} from '../../components/maths';
import {at, Cue, flights, maths, syncTo, world as W} from '../cues';
import {camGo, CHEER, FLOOR, holdCam, LAUGH, RECOIL, STAND, TurnStage, U} from '../world';
import {Cast} from './line';
import {chips, shakeFx} from './fx';
import {ePow, HANG, LIE} from './kit';
import {Plane} from './turn';
import {drawMarks, nodeMarks, write} from './hand';

/**
 * Acts III-V. THE HUNGER: infinity rolls down the line and eats every sum
 * Spark throws (1 + 2 + 3 + …, the "−1/12" rumour, the slow harmonic tower),
 * until i halves a 1 again and again: infinitely many pieces, a wall of height
 * 2 that infinity cannot bite through. It doubles; Spark forges e from
 * compounding and throws eˣ, and growth only feeds it: the burp knocks him
 * flat. THE FIRST TURN: i climbs into e's exponent and growth becomes
 * rotation; infinity swallows the line, Spark hangs from the circle at −i, and
 * the series for e^{iπ} spirals onto exactly −1. −1 is real, so the line comes
 * back; he adds his first toy, + 1, and e^{iπ} + 1 = 0 locks. Infinity eats
 * the 0, chokes (∞ · 0 is undefined) and relaxes into the unit circle.
 * BOOKEND: i hops round the circle; a 0/0 lands on Spark's head.
 */
const camY = (z: number) => FLOOR - 324 / z;
const ARENA = {cam: new Vector2(980, 20), zoom: 0.8};
const nfmt = (n: number) => `${n}`.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

export function* hungerAct(s: TurnStage, c: Cast, P: Plane): ThreadGenerator {
  const fig = s.spark.body;
  const iNode = c.iNode;
  const inf = c.inf;
  const T = () => s.time();
  const yS = s.standY(STAND);
  const tr = P.turn;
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
  // Infinity sits on the line at every size: its bottom stays on the axis.
  inf.y(() => FLOOR - 98 * c.gulp());
  const halfW = () => 203 * c.gulp();
  const pulse = function* (k = 1.12) {
    const g0 = c.gulp();
    yield* c.gulp(g0 * k, 0.08, easeOutCubic);
    yield* c.gulp(g0, 0.35, easeOutBack);
  };
  const H2 = new Vector2(W.hand2[0], W.hand2[1]);
  const fist = () => s.at(fig.bones.rightFist);
  /** He draws `text` in front of him, picks the line up, and winds up to throw it at `cue` (g rides the throw). */
  const drawThenThrow = function* (text: string, size: number, g: Txt, cue: Cue) {
    const row = new EqRow(s.props, T, t => s.spawn(t), size);
    yield* write(s, row, text, {flick: false});
    const p0 = row.node.position();
    const k = createSignal(0);
    row.node.position(() => Vector2.lerp(p0, fist().add(new Vector2(0, -40)), k()));
    s.spawn(k(1, 0.3, easeInOutCubic));
    yield* windUp(cue);
    row.node.remove();
    g.opacity(1);
  };
  const windUp = function* (cue: Cue) {
    yield* fig.pose({...STAND, rightShoulder: 60, rightElbow: -100, torso: -6, head: 4}, 0.35, easeInOutCubic);
    const rel = s.reachAt(yS, 'rightArm', H2.add(new Vector2(-8, 24)), {...STAND, torso: 10});
    yield* syncTo(cue, 0.15);
    yield* fig.pose({...STAND, torso: 10, ...rel}, 0.15, easeInCubic);
    yield* syncTo(cue, 0);
    s.spawn(fig.pose({...STAND, torso: 6, rightShoulder: -40, rightElbow: -10}, 0.4, easeOutCubic));
  };

  // ================================================= 3.1 infinity rolls down the line
  yield* syncTo('roll', 0);
  const x0 = inf.x();
  const k = createSignal(0);
  inf.x(() => x0 + (W.xStop - x0) * k());
  inf.rotation(() => 7 * Math.sin(T() * 11) * (k() < 1 ? 1 : 0));
  s.cam(() => new Vector2(inf.x() - 300, ARENA.cam.y));
  s.zoom(ARENA.zoom);
  // It eats the ticks as it passes them.
  s.spawn(
    (function* () {
      for (let n = 40; n >= 9; n--) {
        while (inf.x() - halfW() > n * U) yield* waitFor(1 / 60);
        s.spawn(s.line.hide(n, 0.15));
        s.line.axisHi(Math.min(s.line.axisHi(), n));
      }
    })(),
  );
  s.spawn(fig.pose({...RECOIL, head: -4}, 0.4));
  s.spawn(
    (function* () {
      yield* waitFor(2.4);
      holdCam(s);
      yield* camGo(s, () => ARENA.cam, ARENA.zoom, 1.1);
    })(),
  );
  yield* k(1, at('rollStop') - at('roll'), t => 1 - (1 - t) * (1 - t));
  yield* syncTo('rollStop', 0);
  inf.rotation(0);
  inf.x(W.xStop);
  s.spawn(shakeFx(s, 16, 0.4));
  s.spawn(squash(inf, 0.15, 0.4));
  yield* syncTo('brace', 0);
  yield* fig.pose({...STAND, torso: 8, leftHip: 16, rightHip: -22, leftShoulder: -40, rightShoulder: 30, head: 6}, 0.3);

  // ================================================= 3.2 the counting sum, and the −1/12 rumour
  s.eqAt(() => new Vector2(980, -430));
  yield* syncTo('sumUp', 0);
  const sumG = glyph('1 + 2 + 3 + …', 54, INK, {opacity: 0});
  s.props.add(sumG);
  ride(sumG, T, [flights.throwS]);
  yield* drawThenThrow('1 + 2 + 3 + …', 54, sumG, 'thrS');
  yield* syncTo('eatS', 0);
  sumG.opacity(0);
  s.spawn(pulse(1.16));
  s.spawn(shakeFx(s, 8, 0.25));
  s.by('inf');
  say(maths.zeta.claim.split(' =')[0] + ' → ∞');
  yield* syncTo('zetaUp', 0);
  // He answers with the rumour: "= −1/12".
  const zG = glyph(maths.zetaThrow, 54, INK, {opacity: 0});
  s.props.add(zG);
  ride(zG, T, [flights.throwZ]);
  yield* drawThenThrow(maths.zetaThrow, 54, zG, 'thrZ');
  yield* syncTo('eatZ', 0);
  zG.opacity(0);
  s.spawn(pulse(1.16));
  s.spawn(shakeFx(s, 8, 0.25));
  yield* syncTo('zetaTruth', 0);
  s.by('i');
  say(maths.zeta.truth, false, 50);
  s.spawn(fig.pose({...STAND, head: 16, torso: 6}, 0.4));

  // ================================================= 3.3 the harmonic tower
  yield* syncTo('writeHarm', 0);
  const TX = 1050;
  const th = createSignal(0);
  const tower = new Rect({x: TX, width: 90, height: () => th(), y: () => FLOOR - th() / 2, fill: '#e6e6e6', radius: 4});
  const tLab = new Txt({text: '', x: TX, y: () => FLOOR - th() - 50, fontSize: 46, fill: INK, fontFamily: MATH_FONT});
  s.props.add([tower, tLab]);
  yield* write(s, s.eq, maths.harmLine, {home: s.eqHome});
  for (let j = 0; j < maths.harmonic.length; j++) {
    const [n, h] = maths.harmonic[j];
    yield* syncTo(`harm${j}` as Cue, 0.35);
    yield* th(parseFloat(h) * 30, 0.35, easeOutCubic);
    yield* syncTo(`harm${j}` as Cue, 0);
    tLab.text(`${nfmt(n)} terms: ${h}`);
    s.spawn(squash(tLab, 0.25, 0.25));
  }
  yield* syncTo('infAdvance', 0);
  yield* inf.x(W.xNear, at('eatH') - at('infAdvance'), easeInCubic);
  yield* syncTo('eatH', 0);
  const mouthH = new Vector2(W.xNear - halfW() + 60, FLOOR - 150);
  s.spawn(all(tower.position(mouthH, 0.4, easeInCubic), tower.scale(0.05, 0.4, easeInCubic), tLab.opacity(0, 0.3)));
  s.spawn(shakeFx(s, 14, 0.4));
  s.by('inf');
  say('1 + ½ + ⅓ + … → ∞');
  yield* syncTo('gulpH', 0);
  yield* pulse(1.2);
  yield* syncTo('despair', 0);
  yield* fig.pose({...STAND, torso: 30, head: 34, leftShoulder: 10, rightShoulder: -6}, 0.6, easeInOutSine);

  // ================================================= 3.4 i halves a 1: a wall of height 2
  yield* syncTo('iIdea', 0);
  const WX = 650;
  iNode.position(iNode.position());
  s.spawn(
    (function* () {
      yield* iNode.position(new Vector2(560, FLOOR - 33 - 120), 0.4, easeOutCubic);
      yield* iNode.position(new Vector2(560, FLOOR - 33), 0.3, easeInCubic);
      yield* squash(iNode, 0.3, 0.3);
    })(),
  );
  s.spawn(fig.pose({...STAND, head: 10}, 0.4));
  const pieces: Rect[] = [];
  const wLab = new Txt({text: '', x: WX, y: FLOOR - 2 * U - 60, fontSize: 50, fill: INK, fontFamily: MATH_FONT});
  s.props.add(wLab);
  let base = 0;
  for (let j = 0; j < maths.halves.length; j++) {
    const h = U / 2 ** j;
    const y = FLOOR - base - h / 2;
    base += h;
    const r = new Rect({x: WX, y: y - 700, width: 70, height: Math.max(2, h - 2), fill: '#e6e6e6', stroke: '#ffffff', lineWidth: 2, radius: 2, opacity: 0});
    s.props.add(r);
    pieces.push(r);
    s.spawn(
      (function* () {
        yield* syncTo(`half${j}` as Cue, 0.3);
        r.opacity(1);
        yield* r.y(y, 0.3, easeInQuad);
        wLab.text(`= ${maths.halves[j]}`);
        yield* squash(r, 0.2, 0.2);
      })(),
    );
  }
  yield* syncTo('wallTwo', 0);
  wLab.text('= 2');
  s.spawn(squash(wLab, 0.3, 0.3));
  s.by('i');
  say('1 + ½ + ¼ + ⅛ + … = 2', true);
  yield* syncTo('lunge', 0);
  const wallEdge = WX + 35;
  yield* inf.x(wallEdge + halfW() - 12, at('bite') - at('lunge'), easeInCubic);
  yield* syncTo('bite', 0);
  s.spawn(shakeFx(s, 20, 0.45));
  s.spawn(squash(inf, 0.25, 0.4));
  for (const r of pieces) s.spawn(r.rotation(-3, 0.06).to(2, 0.06).to(0, 0.1));
  yield* syncTo('bounce', 0);
  yield* inf.x(W.xNear, at('recoil') - at('bounce'), easeOutCubic);
  yield* syncTo('win1', 0);
  s.spawn(hop(iNode, 40, 0.34));
  yield* fig.pose(CHEER, 0.2, easeOutCubic);
  yield* laugh(s, 1.0, CHEER);
  yield* fig.pose(STAND, 0.3);

  // ================================================= 3.5 infinity doubles
  yield* syncTo('dbl', 0);
  const dLab = new Txt({text: '', x: () => inf.x(), y: () => FLOOR - 200 * c.gulp() - 60, fontSize: 64, fill: INK, fontFamily: MATH_FONT});
  s.props.add(dLab);
  for (let j = 0; j < maths.doubling.length; j++) {
    yield* syncTo(`dbl${j}` as Cue, 0);
    dLab.text(`${maths.doubling[j]}`);
    s.spawn(squash(dLab, 0.2, 0.2));
    s.spawn(c.gulp(1.6 ** (j / (maths.doubling.length - 1)), 0.25, easeOutBack));
  }
  yield* syncTo('dblDone', 0);
  s.spawn(shakeFx(s, 12, 0.4));
  s.spawn(fig.pose(RECOIL, 0.3));
  yield* syncTo('gulp2', 0);
  s.spawn(dLab.opacity(0, 0.4));
  yield* pulse(1.06);

  // ================================================= 3.6 Spark forges e
  yield* syncTo('forge', 0);
  s.eqAt(() => new Vector2(330, -300));
  yield* write(s, s.eq, maths.forgeLine, {home: s.eqHome});
  // What he wrote works on its own: n grows, the value under it climbs and stops.
  const cLab = new Txt({text: '', fontSize: 46, fill: INK, fontFamily: MATH_FONT, position: () => s.eqHome().add(new Vector2(0, 70))});
  s.fx.add(cLab);
  for (let j = 0; j < maths.compound.length; j++) {
    const [n, v] = maths.compound[j];
    yield* syncTo(`comp${j}` as Cue, 0);
    cLab.text(`n = ${nfmt(n)}:  ${v}`);
    s.spawn(squash(cLab, 0.2, 0.2));
  }
  yield* syncTo('eForged', 0);
  const eG = glyph('e', 140, INK, {fontStyle: 'italic', shadowColor: '#ffffff', shadowBlur: 30}) as Txt;
  s.props.add(eG);
  eG.position(() => fist().add(new Vector2(6, -62)));
  s.spawn(popIn(eG, 0.3, 1));
  cLab.text(`e = ${maths.e.slice(0, 7)}…`);
  s.spawn(squash(cLab, 0.3, 0.3));
  s.spawn(fig.pose({...STAND, rightShoulder: -170, rightElbow: -8, head: -14, torso: -4}, 0.3, easeOutCubic));
  yield* syncTo('eHold', 0);
  yield* fig.pose({...STAND, rightShoulder: -100, rightElbow: -10, leftShoulder: 20, torso: 6, leftHip: 18, rightHip: -24}, 0.4, easeInOutCubic);

  // ================================================= 3.7 eˣ: growth is food
  yield* syncTo('expUp', 0);
  // He sets the e in the air in front of him and draws an x on it.
  const eAt = fist().add(new Vector2(6, -62));
  eG.position(eAt);
  const supX = glyph('ˣ', 140, INK, {position: eAt.add(new Vector2(62, 0)), opacity: 0, fontStyle: 'italic'}) as Txt;
  s.props.add(supX);
  yield* drawMarks(s, nodeMarks([{t: supX, ch: 'ˣ', size: 140}]), {lead: 0.3, stayPut: true});
  supX.remove();
  eG.text('eˣ');
  s.spawn(squash(eG, 0.25, 0.3));
  {
    const k = createSignal(0);
    eG.position(() => Vector2.lerp(eAt, fist().add(new Vector2(6, -62)), k()));
    s.spawn(k(1, 0.3, easeInOutCubic));
  }
  yield* syncTo('thrE', 0.5);
  s.spawn(windUp('thrE'));
  yield* syncTo('thrE', 0);
  ride(eG, T, [flights.throwE]);
  s.spawn(cLab.opacity(0, 0.4));
  yield* syncTo('eatE', 0);
  eG.opacity(0);
  s.spawn(pulse(1.1));
  yield* syncTo('swell', 0);
  yield* c.gulp(2.2, at('blast') - at('swell'), easeInCubic);
  // The burp: a shockwave knocks Spark flat, scatters the wall, and spits the e back out.
  yield* syncTo('blast', 0);
  s.spawn(shakeFx(s, 26, 0.7));
  const ring = new Circle({position: [W.xNear - halfW() + 40, FLOOR - 160], size: 40, stroke: INK, lineWidth: 14});
  s.props.add(ring);
  s.spawn(all(ring.size(1600, 0.7, easeOutCubic), ring.opacity(0, 0.7), ring.lineWidth(2, 0.7)));
  pieces.forEach((r, j) =>
    s.spawn(all(r.position(r.position().add(new Vector2(-300 - 40 * j, -200 + 30 * j)), 0.6, easeOutCubic), r.rotation(-200 + 50 * j, 0.6), r.opacity(0, 0.6, easeInCubic))),
  );
  s.spawn(wLab.opacity(0, 0.3));
  const eLand = new Vector2(-420, FLOOR - 50);
  const eFrom = new Vector2(W.xNear - halfW() + 40, FLOOR - 160);
  const Tb = at('knocked') - at('blast');
  const vyB = (eLand.y - eFrom.y - (W.g * Tb * Tb) / 2) / Tb;
  eG.text('e');
  eG.shadowBlur(0);
  eG.opacity(1);
  const tB = T();
  eG.position(() => {
    const t = Math.min(T() - tB, Tb);
    return new Vector2(eFrom.x + ((eLand.x - eFrom.x) * t) / Tb, eFrom.y + vyB * t + (W.g * t * t) / 2);
  });
  eG.rotation(() => Math.min(T() - tB, Tb) * 720);
  // Spark is thrown back onto his back; i tumbles after him.
  tr.bind(new Vector2(fig.x(), 175));
  s.spawn(fig.pose(LIE, 0.3, easeOutCubic));
  s.spawn(tr.px(-650, Tb, easeOutCubic));
  s.spawn(tr.ang(-90, Tb, easeOutCubic));
  s.spawn(tr.py(110, Tb * 0.4, easeOutCubic).to(FLOOR - 8, Tb * 0.6, easeInQuad));
  s.spawn(all(iNode.position(new Vector2(-540, FLOOR - 33), Tb, easeOutCubic), iNode.rotation(-720, Tb)));
  s.spawn(camGo(s, () => new Vector2(320, 120), 0.7, 0.5));
  yield* syncTo('knocked', 0);
  eG.position(eLand);
  eG.rotation(0);
  iNode.rotation(0);
  s.spawn(squash(eG, 0.3, 0.3));
  s.spawn(squash(iNode, 0.3, 0.3));
  s.spawn(shakeFx(s, 12, 0.3));
  yield* syncTo('expLabel', 0);
  s.eqAt(() => new Vector2(320, -360));
  s.by('inf');
  say('eˣ → ∞');
  yield* syncTo('low', 0);
  yield* fig.pose({head: -12}, 0.8, easeInOutSine);

  // ================================================= 4.1 i climbs into e's exponent
  yield* syncTo('iToE', 0);
  s.spawn(s.eq.clear());
  const expAt = eLand.add(new Vector2(62, -66));
  yield* all(iNode.position(expAt.add(new Vector2(0, -60)), 0.4, easeOutCubic), iNode.scale(0.6, 0.4));
  yield* iNode.position(expAt, 0.3, easeInCubic);
  yield* syncTo('eix', 0);
  const xG = glyph('x', 60, INK, {position: expAt.add(new Vector2(34, 8)), fontStyle: 'italic', opacity: 0});
  s.props.add(xG);
  s.spawn(popIn(xG, 0.25));
  s.spawn(squash(iNode, 0.3, 0.3));
  s.spawn(all(eG.shadowBlur(30, 0.3), eG.shadowColor('#ffffff', 0)));
  // Growth turned a quarter: rotation. The point walks a circle of radius 1.
  yield* syncTo('circle', 0);
  const circPts: Vector2[] = [];
  for (let j = 0; j <= 96; j++) circPts.push(new Vector2(U * Math.cos((j / 96) * 2 * Math.PI), FLOOR - U * Math.sin((j / 96) * 2 * Math.PI)));
  const circ = new Line({points: circPts, stroke: INK, lineWidth: 5, end: 0});
  s.props.add(circ);
  const theta = createSignal(0);
  const onCircle = (a: number) => new Vector2(U * Math.cos(a), FLOOR - U * Math.sin(a));
  const dot = new Circle({size: 24, fill: INK, position: () => onCircle(theta()), opacity: 0});
  s.props.add(dot);
  dot.opacity(1);
  s.spawn(circ.end(1, at('circleDone') - at('circle'), linear));
  yield* theta(2 * Math.PI, at('circleDone') - at('circle'), linear);
  theta(0);
  s.spawn(
    (function* () {
      const t0 = T();
      while (T() < at('theta')) {
        theta(((T() - t0) * 1.6) % (2 * Math.PI));
        yield* waitFor(1 / 60);
      }
    })(),
  );
  yield* syncTo('unitLbl', 0);
  s.eqAt(() => new Vector2(0, -260));
  s.by('i');
  say('|eⁱˣ| = 1', true);
  // He gets up and walks under the circle.
  yield* syncTo('fist', 0);
  s.spawn(fig.pose(STAND, 0.5, easeInOutCubic));
  yield* all(tr.ang(0, 0.5, easeInOutCubic), tr.py(175, 0.5, easeInOutCubic));
  tr.release();
  fig.rotation(0);
  fig.y(yS);
  yield* fig.walkTo(-8, {steps: 4, arriveAt: at('swallow') - 0.4});
  fig.y(yS);
  yield* fig.pose({...STAND, rightShoulder: -170, rightElbow: -10, head: -10}, 0.1);

  // ================================================= 4.2 infinity swallows the line; he hangs from −i
  yield* syncTo('swallow', 0);
  s.spawn(inf.x(1000, at('lineGone') - at('swallow'), easeInCubic));
  const ln = s.line.node;
  s.spawn(all(ln.x(820, at('lineGone') - at('swallow'), easeInCubic), ln.scale.x(0.02, at('lineGone') - at('swallow'), easeInCubic)));
  s.spawn(fig.pose({...RECOIL, head: 20}, 0.3));
  s.spawn(camGo(s, () => new Vector2(-150, 260), 0.62, 1.4));
  yield* syncTo('lineGone', 0);
  ln.opacity(0);
  s.spawn(shakeFx(s, 16, 0.4));
  s.spawn(pulse(1.1));
  yield* fig.pose(HANG, 0.18, easeOutCubic);
  yield* syncTo('drop', 0);
  const hang = new Vector2(W.hang[0], W.hang[1]);
  fig.x(fig.x() + (hang.x - fist().x));
  const yHang = fig.y() + (hang.y - fist().y);
  yield* fig.y(yHang, at('catch') - at('drop'), easeInQuad);
  yield* syncTo('catch', 0);
  s.check('hands catch the circle at −i', fig.bones.rightFist, hang, 14);
  s.spawn(shakeFx(s, 10, 0.3));
  s.spawn(fig.pose({...HANG, leftKnee: 60, rightKnee: 40}, 0.2));
  yield* syncTo('dangle', 0);
  for (let j = 0; j < 2; j++) {
    yield* fig.pose({leftHip: -20, rightHip: 20, leftKnee: 50}, 0.35, easeInOutSine);
    yield* fig.pose({leftHip: 16, rightHip: -14, leftKnee: 20}, 0.35, easeInOutSine);
  }

  // ================================================= 4.3 i drives the angle: π/2 is i, π spirals onto −1
  yield* syncTo('theta', 0);
  const th0 = theta();
  yield* theta(th0 > Math.PI / 2 ? Math.PI / 2 + 2 * Math.PI : Math.PI / 2, at('atI') - at('theta'), easeInOutCubic);
  yield* syncTo('atI', 0);
  theta(Math.PI / 2);
  const flash = new Circle({position: [0, FLOOR - U], size: 30, stroke: INK, lineWidth: 6});
  s.props.add(flash);
  s.spawn(all(flash.size(140, 0.5, easeOutCubic), flash.opacity(0, 0.5)));
  s.eqAt(() => new Vector2(-250, -380));
  say('θ = π/2:  eⁱᶿ = i');
  yield* syncTo('spiral', 0);
  s.spawn(camGo(s, () => new Vector2(-280, 200), 0.55, 1.0));
  s.spawn(dot.opacity(0, 0.3));
  const sums = maths.spiral.sums;
  const Pk = (j: number) => new Vector2(sums[j][0] * U, FLOOR - sums[j][1] * U);
  const spLab = new Txt({text: '', fontSize: 60, fill: INK, fontFamily: MATH_FONT});
  s.fx.add(spLab);
  say('θ = π:  1 + iπ + (iπ)²/2! + (iπ)³/3! + …', false, 50);
  const seg = (a: Vector2, b: Vector2) => {
    const l = new Line({points: [a, b], stroke: INK, lineWidth: 6, lineCap: 'round', endArrow: true, arrowSize: 16, end: 0});
    s.props.add(l);
    return l;
  };
  const tip = new Circle({size: 20, fill: INK, position: [0, FLOOR]});
  s.props.add(tip);
  // The running sum is the tip's own label: it rides the tip.
  spLab.position(() => tip.position().add(new Vector2(0, -64)));
  const first = seg(new Vector2(0, FLOOR), Pk(0));
  yield* all(first.end(1, 0.4, easeOutCubic), tip.position(Pk(0), 0.4, easeOutCubic));
  spLab.text(maths.spiral.labels[0]);
  const segs: Line[] = [first];
  for (let j = 1; j < maths.nsp; j++) {
    const cue = `sp${j}` as Cue;
    const d = Math.min(0.25, (at(cue) - (j === 1 ? at('spiral') + 0.4 : at(`sp${j - 1}` as Cue))) * 0.8);
    yield* syncTo(cue, d);
    const l = seg(Pk(j - 1), Pk(j));
    segs.push(l);
    yield* all(l.end(1, d, easeOutCubic), tip.position(Pk(j), d, easeOutCubic));
    spLab.text(maths.spiral.labels[j]);
    s.spawn(squash(spLab, 0.15, 0.2));
    s.spawn(squash(tip, 0.4, 0.25));
  }
  yield* syncTo('minusOne', 0);
  s.spawn(shakeFx(s, 18, 0.45));
  const m1 = glyph('−1', 110, INK, {position: [-U, FLOOR + 90], opacity: 0, shadowColor: '#ffffff', shadowBlur: 30});
  s.props.add(m1);
  s.spawn(popIn(m1, 0.3, 1));
  spLab.text('−1');
  // e^{iπ} = −1, set big over the plane.
  const EQ = new Node({position: [-400, -420]});
  s.fx.add(EQ);
  const ep = ePow('iπ', 140);
  const eqSign = glyph('=', 120, INK, {x: 230});
  const rhs = glyph('−1', 130, INK, {x: 370});
  EQ.add([ep.node, eqSign, rhs]);
  s.spawn(all(spLab.opacity(0, 0.3), s.eq.clear()));
  for (const [j, n] of [ep.node, eqSign, rhs].entries()) s.spawn(flyIn(n, EQ, s.pens.i(), j * 0.12));

  // −1 is real: the line comes back out of infinity, and he climbs up onto it.
  yield* syncTo('lineBack', 0);
  ln.opacity(1);
  s.spawn(all(ln.x(0, 0.5, easeOutCubic), ln.scale.x(1, 0.5, easeOutBack)));
  s.spawn(inf.x(1800, 0.6, easeOutCubic));
  s.spawn(all(...segs.map(l => l.opacity(0.25, 0.6)), tip.opacity(0, 0.4)));
  s.spawn(camGo(s, () => new Vector2(-120, 120), 0.75, 1.2));
  yield* waitFor(0.3);
  yield* all(fig.pose({...STAND, torso: 40, leftShoulder: -100, rightShoulder: -100, leftHip: -80, leftKnee: 100}, 0.5, easeInOutCubic), fig.y(s.standY({...STAND, torso: 40, leftHip: -80, leftKnee: 100}), 0.5, easeInOutCubic), fig.x(-120, 0.5, easeInOutCubic));
  yield* syncTo('climbUp', 0);
  s.spawn(shakeFx(s, 8, 0.25));
  yield* syncTo('standUp', 0);
  yield* all(fig.pose(STAND, 0.4, easeInOutCubic), fig.y(yS, 0.4, easeInOutCubic));
  yield* fig.pose({head: -16}, 0.3);

  // ================================================= 4.4 silence... + 1
  yield* syncTo('addOne', 0);
  const plusG = glyph('+', 120, INK, {x: 220, opacity: 0});
  const oneG = glyph('1', 130, INK, {x: 330, opacity: 0});
  EQ.add([plusG, oneG]);
  // The identity makes room...
  s.spawn(all(eqSign.x(450, 0.35, easeInOutCubic), rhs.x(570, 0.35, easeInOutCubic)));
  // ... and he writes his + 1 by hand and flicks it up into the gap.
  const addRow = new EqRow(s.fx, T, t => s.spawn(t), 125);
  yield* write(s, addRow, '+ 1', {home: () => EQ.position().add(new Vector2(275, 0))});
  const [gp, g1] = addRow.glyphs;
  plusG.position(gp.position().add(addRow.node.position()).sub(EQ.position()));
  oneG.position(g1.position().add(addRow.node.position()).sub(EQ.position()));
  plusG.opacity(1);
  oneG.opacity(1);
  addRow.node.remove();
  s.spawn(all(plusG.position(new Vector2(220, 0), 0.12), oneG.position(new Vector2(330, 0), 0.12)));
  yield* syncTo('lockE', 0);
  rhs.text('0');
  s.spawn(squash(rhs, 0.4, 0.35));
  const bar = new Line({points: [[-90, 100], [640, 100]], stroke: INK, lineWidth: 5, end: 0});
  EQ.add(bar);
  s.spawn(bar.end(1, 0.35, easeOutCubic));
  for (const [j, n] of [ep.node, plusG, oneG, eqSign, rhs].entries())
    s.spawn(
      (function* () {
        yield* waitFor(j * 0.05);
        yield* hop(n, 30, 0.3);
      })(),
    );
  s.spawn(fig.pose(CHEER, 0.2, easeOutCubic));
  // The 0 is a real place: the origin glows.
  yield* syncTo('zeroGlow', 0);
  const zero = glyph('0', 90, INK, {position: [0, FLOOR - 50], opacity: 0, shadowColor: '#ffffff', shadowBlur: 40});
  s.props.add(zero);
  s.spawn(popIn(zero, 0.3, 1));
  s.spawn(fig.pose(STAND, 0.3));
  yield* fig.walkTo(-330, {steps: 2, mode: 'backward', duration: 0.8});
  fig.y(yS);

  // ================================================= 4.5 infinity eats the 0... and chokes
  yield* syncTo('lunge2', 0);
  s.spawn(fig.pose(RECOIL, 0.25));
  yield* inf.x(halfW() * 0.55, at('gulp0') - at('lunge2'), easeInCubic);
  yield* syncTo('gulp0', 0);
  s.spawn(all(zero.position(new Vector2(halfW() * 0.2, FLOOR - 140), 0.2, easeInCubic), zero.opacity(0, 0.2)));
  s.spawn(pulse(1.1));
  yield* syncTo('choke', 0);
  const xc = inf.x();
  inf.x(() => xc + 10 * Math.sin(T() * 70) * Math.max(0, 1 - (T() - at('choke')) / 2.2));
  s.spawn(all(c.eyeL.scale([1, 1], 0.1), c.eyeR.scale([1, 1], 0.1), c.eyeL.y(6, 0.1), c.eyeR.y(6, 0.1)));
  s.spawn(shakeFx(s, 10, 0.6));
  yield* syncTo('chokeLbl', 0);
  s.eqAt(() => new Vector2(160, -230));
  s.by('inf');
  say(maths.choke, false, 70);
  yield* syncTo('untwist', 0);
  const ring2 = new Circle({position: () => new Vector2(xc, inf.y()), size: 10, stroke: INK, lineWidth: 10, opacity: 0});
  s.props.add(ring2);
  s.spawn(all(c.infBody.scale([0.05, 1], 1.2, easeInOutCubic), c.infBody.opacity(0, 1.2, easeInCubic), c.eyeL.opacity(0, 0.6), c.eyeR.opacity(0, 0.6)));
  ring2.opacity(1);
  yield* ring2.size(380, 1.2, easeInOutCubic);
  yield* syncTo('isCircle', 0);
  ring2.position(ring2.position());
  s.spawn(s.eq.clear());
  yield* all(ring2.position(new Vector2(0, FLOOR), 0.5, easeInOutCubic), ring2.size(2 * U, 0.5, easeInOutCubic), ring2.lineWidth(5, 0.5));
  inf.opacity(0);
  yield* syncTo('cheer4', 0);
  s.spawn(fig.pose(CHEER, 0.2, easeOutCubic));
  s.spawn(laugh(s, 1.2, CHEER));
  s.spawn(all(xG.opacity(0, 0.3), eG.opacity(0, 0.5)));
  s.spawn(all(iNode.scale(1, 0.4), iNode.position(new Vector2(U, FLOOR - 33), 0.5, easeInOutCubic)));
  s.spawn(camGo(s, () => new Vector2(60, camY(1.05)), 1.05, 1.2));

  // ================================================= 5.1 round the circle, together
  yield* syncTo('roundGo', 0);
  s.spawn(EQ.opacity(0, 0.5));
  s.spawn(m1.opacity(0, 0.4));
  s.spawn(all(...segs.map(l => l.opacity(0, 0.6))));
  const ia = createSignal(0);
  iNode.position(() => onCircle(ia()).add(new Vector2(0, -33)));
  s.eqAt(() => new Vector2(60, FLOOR - 470));
  s.by('i');
  const thetas = maths.theta;
  for (let j = 0; j < thetas.length; j++) {
    const cue = `rnd${j}` as Cue;
    if (j > 0) {
      yield* syncTo(cue, 0.55);
      yield* ia((j * Math.PI) / 2, 0.55, easeInOutCubic);
    }
    yield* syncTo(cue, 0);
    s.spawn(squash(iNode, 0.3, 0.25));
    say(`θ = ${thetas[j][0]}:  eⁱᶿ = ${thetas[j][1]}`);
    if (j === 1) s.spawn(fig.walkTo(420, {steps: 5, arriveAt: at('together')}));
  }
  yield* syncTo('together', 0);
  fig.y(yS);
  yield* fig.face(-1);
  s.spawn(fig.pose(LAUGH, 0.3));
  s.spawn(hop(iNode, 30, 0.3));

  // ================================================= 5.2 0/0 on his head
  yield* syncTo('lookUp5', 0);
  s.spawn(s.eq.clear());
  s.spawn(camGo(s, () => new Vector2(380, camY(1.5)), 1.5, 0.6));
  const zz = glyph('0/0', W.glyph, INK);
  s.props.add(zz);
  ride(zz, T, [flights.drop5]);
  yield* fig.pose({...STAND, head: -34, torso: -3}, 0.45, easeInOutSine);
  yield* syncTo('bonk5', 0);
  s.check('the 0/0 on his head', fig.bones.head, new Vector2(420 - W.headDx, W.headTop + W.headR), 4);
  land(zz, flights.drop5);
  s.spawn(shakeFx(s, 12, 0.3));
  s.spawn(squash(zz, 0.35, 0.3));
  yield* fig.pose({...STAND, head: 34, torso: 16, leftShoulder: 40, leftElbow: -30, rightShoulder: 30, rightElbow: -30}, 0.08, easeOutCubic);
  yield* syncTo('black', 0);
  s.blackout.opacity(1);
  void popOut;
  void LAUGH;
}

/** A piece of written maths leaves a hand (a world point) and flies to its place in its row. */
function* flyIn(n: Node, row: Node, from: Vector2, delay: number): ThreadGenerator {
  const slot = n.position();
  n.opacity(0);
  if (delay > 0) yield* waitFor(delay);
  const local = from.sub(row.position());
  const streak = new Line({points: [local, local], stroke: '#ffffff', lineWidth: 3, lineCap: 'round', opacity: 0.45});
  row.add(streak);
  n.position(local);
  n.scale(0.15);
  n.opacity(1);
  yield* all(n.position(slot, 0.25, easeOutCubic), n.scale(1, 0.25, easeOutCubic), streak.points([local, slot], 0.18, easeOutCubic));
  s_fade(streak);
  yield* squash(n, 0.25, 0.2);
}
function s_fade(l: Line): void {
  l.opacity(0);
  l.remove();
}

function* laugh(s: TurnStage, d: number, base = LAUGH): ThreadGenerator {
  const fig = s.spark.body;
  yield* fig.pose(base, 0.15, easeOutCubic);
  const n = Math.max(1, Math.round(d / 0.24));
  for (let i = 0; i < n; i++) {
    yield* fig.pose({torso: (base.torso ?? 0) - 8, head: (base.head ?? 0) - 6}, 0.12, easeInOutSine);
    yield* fig.pose({torso: base.torso ?? 0, head: base.head ?? 0}, 0.12, easeInOutSine);
  }
}
