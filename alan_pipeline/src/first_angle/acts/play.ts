import {Line, Node} from '@motion-canvas/2d';
import {all, chain, createSignal, easeInCubic, easeInOutCubic, easeInOutSine, easeInQuad, easeOutCubic, linear, ThreadGenerator, useTime, Vector2, waitFor} from '@motion-canvas/core';
import {INK, land, Readout, ride, squash} from '../../components/maths';
import {chips, shakeFx} from '../../first_turn/acts/fx';
import {turner} from '../../first_turn/acts/kit';
import {camGo, CHEER, CROUCH, FLOOR, LAUGH, RECOIL, SIT, STAND, THINK, TurnStage} from '../../first_turn/world';
import {at, Cue, flights, folds, syncTo, world as W} from '../cues';
import {Angle, BASE, camY, deg, dir, Dot, drive, gait, HOLD0, holdBody, JAW, jawOn, monster, moves, press, R, ring, ROD, S1, setBody, solve, Square, toBody, trail, triangle, v2, XV} from '../parts';

/**
 * Cold open to beat 6: the point, the line, the angle (the hero makes his own
 * villain), the circle, the square that folds and the triangle that will not.
 */
export interface Cast {
  dot: Dot;
  sq: Square;
  tri: {node: Node; sides: Line[]};
  circle: Node;
  read: Readout;
}

const TOPT = (S1 * Math.sqrt(3)) / 2;

/** Stand the flat square up by its corner, walking with it. */
export function* raise(s: TurnStage, sq: Square, to: Cue): ThreadGenerator {
  const {yS, yC} = moves(s);
  const p0 = sq.phi();
  yield* drive(to, u => {
    const e = easeInOutCubic(u);
    sq.phi(p0 + (90 - p0) * e);
    const c = sq.tl();
    const x = c.x - 62;
    const k = Math.min(1, Math.max(0, (FLOOR - c.y) / 170));
    const g = gait(x);
    const base = k > 0.55 ? {...g.pose, torso: 8, head: 4} : {...CROUCH, torso: 48 - 60 * k, head: 6};
    setBody(s, {x, y: k > 0.55 ? yS + g.dy : yC + (yS - yC) * (k / 0.55), base, rh: c, lh: c.add(v2(0, 14))});
  });
}

export function* playAct(s: TurnStage): Generator<any, Cast, any> {
  const {fig, yS, yC, walk, stand, crouch, laugh, sore} = moves(s);
  const T = () => s.time();
  const fist = () => s.at(fig.bones.rightFist);
  const read = s.eq;
  const tr = turner(s);
  const follow = (dx: number, z: number) => () => v2(fig.x() + dx, camY(z));

  // ================================================= cold open: the jaws
  const m0 = monster(s);
  m0.th(98);
  m0.lid(0.55);
  m0.gaze(v2(-14, 2));
  m0.arc(1);
  fig.position(v2(XV - HOLD0.d - 8, yS));
  fig.setPose({...STAND, head: -30, torso: -6});
  s.cam(v2(XV - 330, camY(1.25)));
  s.zoom(1.25);
  s.blackout.opacity(0);
  read.at(() => m0.V().add(v2(100, -80)));
  read.set(deg(98));
  s.spawn(fig.pose({...RECOIL, head: -30}, 0.35));
  yield* syncTo('cSlam', 0.26);
  const th0 = jawOn(HOLD0.d, HOLD0.hh);
  s.spawn(toBody(s, holdBody(HOLD0.d, HOLD0.hh), 0.24));
  yield* drive('cSlam', u => {
    m0.th(98 + (th0 - 98) * u * u);
    read.set(deg(m0.th()));
  });
  s.spawn(shakeFx(s, 26, 0.5));
  s.spawn(chips(s, v2(XV - HOLD0.d, FLOOR - HOLD0.hh), INK, 10, 300));
  s.spawn(s.zoom(1.5, at('cBlack') - at('cSlam'), linear));
  const live = createSignal(1);
  s.spawn(
    (function* () {
      while (live()) {
        read.set(deg(m0.th()));
        yield* waitFor(1 / 60);
      }
    })(),
  );
  yield* press(s, m0, 'cPress', HOLD0, {d: 400, hh: 248});
  yield* press(s, m0, 'cBlack', {d: 400, hh: 248}, {d: 400, hh: 222});
  s.blackout.opacity(1);
  live(0);
  yield* waitFor(1 / 30);
  s.spawn(read.clear(0.01));
  m0.node.remove();

  // ================================================= the empty world, the title
  fig.position(v2(0, yS));
  fig.setPose(STAND);
  s.cam(v2(110, camY(1.55)));
  s.zoom(1.55);
  yield* syncTo('cUp', 0);
  s.spawn(s.blackout.opacity(0, 0.4, easeOutCubic));
  yield* syncTo('title', 0);
  s.spawn(s.title.opacity(1, 0.4, easeOutCubic));
  s.spawn(chain(fig.pose({head: -12}, 0.6), fig.pose({head: 0}, 0.6)));
  yield* syncTo('fadeTitle', 0);
  yield* s.title.opacity(0, 0.35, easeInCubic);

  // ================================================= 1 the point
  const dot = new Dot(s.props);
  yield* syncTo('lookUp', 0);
  yield* fig.pose({head: -34, torso: -3}, 0.45, easeInOutSine);
  yield* syncTo('drop', 0);
  dot.node.opacity(1);
  ride(dot.node, T, ['drop', 'b0', 'b1', 'b2', 'b3'].map(k => flights[k]));
  yield* syncTo('bonk', 0);
  s.check('the point on his head', fig.bones.head, v2(W.headDx, W.headTop + 37.7), 4);
  s.spawn(shakeFx(s, 10, 0.3));
  s.spawn(squash(dot.node, 0.4, 0.25));
  yield* fig.pose({head: 34, torso: 16, leftShoulder: 40, leftElbow: -30, rightShoulder: 30, rightElbow: -30}, 0.08, easeOutCubic);
  yield* waitFor(0.3);
  yield* fig.pose({head: 14, torso: 6, leftShoulder: -150, leftElbow: -110}, 0.22, easeOutCubic);
  for (let i = 0; i < 2; i++) {
    yield* fig.pose({leftElbow: -130, head: 18}, 0.08);
    yield* fig.pose({leftElbow: -105, head: 12}, 0.08);
  }
  s.spawn(camGo(s, () => v2(180, camY(1.8)), 1.8, 1.2));
  yield* fig.pose({...STAND, head: 14, torso: 4}, 0.4, easeInOutSine);
  yield* syncTo('b3', 0);
  land(dot.node, flights.b3);
  dot.node.rotation(0);
  s.spawn(squash(dot.node, 0.25, 0.2));
  // It has eyes. They look at each other.
  yield* syncTo('dotLook', 0);
  s.spawn(dot.look(v2(-5, -4), 0.2));
  yield* fig.pose({head: 24, torso: 14}, 0.3);
  yield* syncTo('dotHi', 0.32);
  yield* dot.hop(dot.p, 0.32, 34);
  yield* syncTo('walk1', 0);
  yield* walk(W.xd - 92, 'arr1', 3);
  yield* syncTo('handDown', 0.45);
  yield* crouch(v2(W.xd - 26, FLOOR - 16), 0.45);
  yield* syncTo('dotIn', 0.3);
  const palm = () => fist().add(v2(4, -20));
  yield* dot.hop(palm(), 0.3, 40);
  dot.put(palm);
  yield* syncTo('rise1', 0);
  yield* stand({rightShoulder: -96, rightElbow: -50, head: 6}, 0.3);
  yield* syncTo('joy1', 0);
  s.spawn(dot.look(v2(-4, -5), 0.2));
  yield* laugh(0.7, {...LAUGH, rightShoulder: -96, rightElbow: -50});
  yield* fig.pose({...STAND, rightShoulder: -92, rightElbow: -30}, 0.2);

  // ================================================= 2 the line: the path of a moving point
  const HY = 150;
  const X2 = fig.x();
  const hand = (x: number) => v2(x + 84, HY);
  yield* syncTo('pull', 0.25);
  yield* toBody(s, {x: X2, y: yS, rh: hand(X2)}, 0.25);
  yield* syncTo('pull', 0);
  dot.put(fist);
  const A = fist();
  const tail = createSignal(1);
  const line = new Line({points: () => [A, tail() ? dot.p : A.add(v2(S1, 0))], stroke: INK, lineWidth: ROD, lineCap: 'round'});
  s.props.insert(line, 0);
  read.on(() => A.add(v2(22, 0)), -60);
  s.spawn(dot.look(v2(5, -2), 0.2));
  s.spawn(camGo(s, () => v2(A.x + 110, camY(1.8)), 1.8, 1.4));
  yield* drive('pulled', u => {
    const x = X2 + S1 * easeInOutSine(u);
    const g = gait(x);
    setBody(s, {x, y: yS + g.dy, base: {...g.pose, torso: 6, head: 10}, rh: hand(x)});
    read.set((dot.p.sub(A).magnitude / W.U).toFixed(2));
  });
  tail(0);
  read.set('1.00');
  s.spawn(read.wave());
  yield* stand({rightShoulder: -92, rightElbow: -30, head: 12}, 0.3);
  dot.put(palm);
  // It lets go of the air: a line is a thing now, and it falls.
  yield* syncTo('letGo', 0);
  s.spawn(read.clear());
  const TL = at('lineLand') - at('letGo');
  yield* line.y(BASE - A.y, TL, easeInQuad);
  s.spawn(shakeFx(s, 5, 0.2));
  s.spawn(chips(s, v2(A.x + S1, FLOOR), INK, 4, 120));
  yield* syncTo('dotOff', 0.4);
  yield* dot.hop(v2(A.x + S1 + 130, FLOOR - W.dot), 0.38, 70);
  yield* syncTo('look2', 0);
  s.spawn(dot.look(v2(-5, -3), 0.2));

  // ================================================= 3 the angle: he makes his own villain
  const MX = A.x + S1 / 2;
  yield* fig.pose({head: 22, torso: 12}, 0.3);
  yield* syncTo('walk3', 0);
  s.spawn(camGo(s, () => v2(MX + 110, camY(1.8)), 1.8, 0.8));
  const X3 = MX - 78;
  yield* walk(X3, 'arr3', 2);
  yield* fig.face(1, 0.08);
  yield* syncTo('pick3', 0.36);
  yield* crouch(v2(MX, BASE), 0.36, true);
  yield* syncTo('pick3', 0);
  line.remove();
  const rod = new Node({position: fist});
  rod.add(new Line({points: [[-S1 / 2, 0], [S1 / 2, 0]], stroke: INK, lineWidth: ROD, lineCap: 'round'}));
  s.props.add(rod);
  yield* syncTo('rise3', 0);
  const G3 = v2(X3 + 66, 150);
  yield* toBody(s, {x: X3, y: yS, base: {head: 14}, rh: G3, lh: G3.add(v2(-16, 0))}, 0.35);
  // Up, and down over his knee.
  yield* syncTo('knee', 0.3);
  yield* toBody(s, {x: X3, y: yS, base: {torso: -8, head: -6, rightHip: -78, rightKnee: 84}, rh: v2(X3 + 62, 84), lh: v2(X3 + 44, 84)}, 0.3);
  yield* syncTo('snap', 0.1);
  yield* toBody(s, {x: X3, y: yS, base: {torso: 14, head: 16, rightHip: -86, rightKnee: 86}, rh: v2(X3 + 78, 172), lh: v2(X3 + 60, 172)}, 0.1, easeInCubic);
  yield* syncTo('snap', 0);
  rod.remove();
  s.spawn(shakeFx(s, 10, 0.25));
  s.spawn(chips(s, fist(), INK, 9, 260));
  const toy = new Angle(s.props, S1 / 2, ROD, 26, fist(), -75, 150);
  toy.m = 1;
  toy.V(fist);
  toy.arc(1);
  const open = (a: number) => {
    toy.th(a);
    toy.lo(-a / 2);
  };
  open(200);
  read.on(() => toy.V().add(v2(0, -10)), 110);
  const TP = {...STAND, rightShoulder: -88, rightElbow: -14};
  yield* syncTo('huh3', 0);
  yield* all(stand({...TP, head: 16}, 0.35), drive(0.35, u => open(200 - 60 * u)));
  s.spawn(read.show(deg(140)));
  yield* syncTo('open90', 0.4);
  yield* drive('open90', u => {
    open(140 - 50 * easeInOutCubic(u));
    read.set(deg(toy.th()));
  });
  // It looks like a mouth. The point looks like a snack.
  yield* syncTo('grin3', 0);
  s.spawn(fig.pose({head: -8, torso: -4}, 0.3));
  s.spawn(dot.hop(v2(X3 + 270, FLOOR - W.dot), 0.4, 40));
  const claps: Cue[] = ['clap1', 'clap2', 'clap3'];
  for (let k = 0; k < 3; k++) {
    const x = X3 + (k + 1) * 26;
    yield* syncTo(claps[k], 0.32);
    s.spawn(fig.x(x, 0.3, easeInOutCubic));
    s.spawn(fig.pose({...TP, torso: 8 + 4 * k, rightShoulder: -78 + 6 * k, leftHip: 16, rightHip: -20, head: 6}, 0.3));
    const a0 = toy.th();
    yield* drive(0.2, u => {
      open(a0 + (80 - a0) * easeOutCubic(u));
      read.set(deg(toy.th()));
    });
    yield* syncTo(claps[k], 0.08);
    yield* drive(claps[k], u => {
      open(80 - 74 * u * u);
      read.set(deg(toy.th()));
    });
    s.spawn(shakeFx(s, 4, 0.12));
    if (k < 2) s.spawn(dot.hop(dot.p.add(v2(26, 0)), 0.2, 30));
  }
  yield* syncTo('flee', 0);
  s.spawn(dot.hop(v2(X3 - 90, FLOOR - W.dot), 0.5, 330));
  yield* syncTo('laugh3', 0);
  s.spawn(
    (function* () {
      for (let k = 0; k < 4; k++) {
        yield* drive(0.13, u => open(6 + 34 * u));
        yield* drive(0.12, u => open(40 - 34 * u));
        read.set(deg(6));
      }
    })(),
  );
  yield* laugh(0.95, {...LAUGH, rightShoulder: -88, rightElbow: -14});
  // Bored of it: over his shoulder... into the dark.
  yield* syncTo('windT', 0);
  s.spawn(read.clear());
  yield* fig.pose({...STAND, torso: -10, rightShoulder: 70, rightElbow: -30, head: 0}, 0.3, easeInOutCubic);
  yield* syncTo('toss', 0.1);
  yield* fig.pose({...STAND, torso: 14, rightShoulder: -110, rightElbow: -6}, 0.1, easeInCubic);
  yield* syncTo('toss', 0);
  const V0 = toy.V();
  toy.V(V0);
  const a0 = toy.th() / 2;
  toy.m = -1;
  toy.lo(a0);
  s.spawn(fig.pose({...STAND, torso: 6, rightShoulder: -50}, 0.4));
  const TT = at('tossLand') - at('toss');
  const VE = v2(1060, FLOOR - ROD / 2);
  s.spawn(camGo(s, () => v2(toy.V().x - 30, camY(1.7)), 1.7, 0.7));
  yield* drive('tossLand', (u, t) => {
    const vy = (VE.y - V0.y - (W.g * TT * TT) / 2) / TT;
    toy.V(v2(V0.x + (VE.x - V0.x) * u, V0.y + vy * t + (W.g * t * t) / 2));
    toy.lo(a0 + (180 + 360 - a0) * u);
    toy.th(2 * a0 + (24 - 2 * a0) * u);
  });
  toy.lo(180);
  s.spawn(shakeFx(s, 6, 0.2));
  s.spawn(chips(s, VE, INK, 5, 160));
  yield* drive('tossB', u => toy.th(24 + 30 * 4 * u * (1 - u) - 12 * u));
  // Alone in the dark, it moves.
  yield* syncTo('twitch', 0);
  yield* drive(0.18, u => toy.th(12 + 16 * Math.sin(Math.PI * u)));
  yield* syncTo('twitch2', 0);
  yield* drive(0.22, u => toy.th(12 + 30 * Math.sin(Math.PI * u)));
  s.spawn(s.zoom(2.4, 1.2, easeInOutSine));
  s.spawn(s.cam(v2(VE.x - 30, camY(2.4)), 1.2, easeInOutSine));
  yield* syncTo('eyeOpen', 0);
  s.spawn(toy.lid(1, 0.15));
  s.spawn(toy.th(38, 0.3, easeOutCubic));
  toy.gaze(v2(-4, 0));
  yield* waitFor(0.35);
  yield* toy.gaze(v2(5, 0), 0.15);
  yield* syncTo('crawl', 0);
  yield* drive('back3', u => {
    toy.V(v2(VE.x + 620 * u * u, VE.y - Math.abs(Math.sin(u * Math.PI * 4)) * 26));
    toy.th(38 - 26 * Math.abs(Math.sin(u * Math.PI * 4)));
  });
  toy.node.remove();

  // ================================================= 4 the circle
  s.cam(v2(X3 + 120, camY(1.7)));
  s.zoom(1.7);
  const X4 = X3 + 78;
  fig.x(X4);
  yield* syncTo('dotBack', 0.36);
  s.spawn(fig.pose({...STAND, head: 18}, 0.2));
  yield* dot.hop(v2(X4 + 96, FLOOR - W.dot), 0.34, 60);
  yield* syncTo('dotIn4', 0.4);
  s.spawn(fig.pose({...STAND, rightShoulder: -70, rightElbow: -20, head: 14}, 0.2));
  yield* dot.hop(palm(), 0.3, 50);
  dot.put(palm);
  yield* syncTo('armOut', 0);
  const C4 = v2(X4 + 88, 128);
  yield* toBody(s, {x: X4, y: yS, base: {torso: 2, head: 4}, rh: C4}, 0.2);
  // One end stays in his fist; the point goes out to 0.5 and round.
  const rad = createSignal(0);
  const ang = createSignal(0);
  dot.put(() => C4.add(dir(-ang()).scale(rad())));
  const spoke = new Line({points: () => [C4, dot.p], stroke: INK, lineWidth: ROD * 0.6, lineCap: 'round'});
  const arc = new Line({
    points: () => {
      const a = Math.min(360, ang());
      const n = Math.max(2, Math.ceil(a / 5));
      return Array.from({length: n + 1}, (_, k) => C4.add(dir((-a * k) / n).scale(R)));
    },
    stroke: INK,
    lineWidth: ROD,
    lineCap: 'round',
    opacity: () => (ang() > 0.5 ? 1 : 0),
  });
  s.props.add([arc, spoke]);
  dot.node.moveToTop();
  read.on(() => C4.add(v2(0, -R)), 60);
  s.spawn(read.show('r = 0.00'));
  yield* syncTo('radius', 0.3);
  yield* drive('radius', u => {
    rad(R * easeOutCubic(u));
    read.set(`r = ${(rad() / W.U).toFixed(2)}`);
  });
  yield* syncTo('whirl', 0);
  s.spawn(camGo(s, () => v2(X4 + 130, camY(1.5)), 1.5, 1.0));
  yield* drive('closed', u => {
    ang(720 * (u * u * (3 - 2 * u)));
    const w = Math.sin(ang() / 57.3);
    setBody(s, {x: X4, y: yS, base: {torso: 2 + 3 * w, head: 4 + 5 * w, leftShoulder: 20 + 10 * w}, rh: C4});
  });
  const circle = ring(s.props);
  circle.position(C4);
  circle.opacity(1);
  arc.remove();
  spoke.remove();
  s.spawn(read.wave());
  dot.put(C4.add(v2(R, 0)));
  s.spawn(dot.hop(v2(C4.x + 210, FLOOR - W.dot), 0.45, 40));
  s.spawn(squash(circle, 0.08, 0.3));
  yield* syncTo('ringDrop', 0);
  s.spawn(read.clear());
  s.spawn(all(stand({head: 10}, 0.3), fig.x(X4 - 40, 0.3)));
  const cy = FLOOR - R - ROD / 2;
  yield* circle.y(cy, at('ringLand') - at('ringDrop'), easeInQuad);
  s.spawn(shakeFx(s, 6, 0.2));
  s.spawn(squash(circle, 0.1, 0.3));
  yield* syncTo('eye4', 0);
  yield* fig.pose({...THINK, head: 10}, 0.3);
  // Up on top: a real jump.
  const X0 = C4.x;
  yield* syncTo('crouch4', 0);
  yield* all(fig.pose(CROUCH, 0.22), fig.y(yC, 0.22));
  yield* syncTo('jump4', 0);
  const top = yS - 2 * R - ROD;
  const TJ = at('on4') - at('jump4');
  s.spawn(chain(fig.pose({...STAND, torso: 10, rightHip: -70, rightKnee: 80, leftHip: -30, leftKnee: 70, leftShoulder: -120, rightShoulder: -130}, 0.3), fig.pose({...STAND, torso: 6, leftHip: 14, rightHip: -14, leftShoulder: -70, rightShoulder: 60}, TJ - 0.35)));
  s.spawn(camGo(s, () => v2(circle.x() + 90, camY(1.15)), 1.15, 1.0));
  const y0 = fig.y();
  yield* drive('on4', (u, t) => {
    fig.x(X4 - 40 + (X0 - X4 + 40) * u);
    fig.y(y0 + ((top - y0 - (W.g * TJ * TJ) / 2) / TJ) * t + (W.g * t * t) / 2);
  });
  s.spawn(squash(circle, 0.04, 0.2));
  // The point rides the rim: it starts underneath.
  s.spawn(dot.hop(v2(X0 + 60, FLOOR - W.dot), 0.2, 20));
  const wob = (t: number) => 9 * Math.sin(t * 7);
  yield* drive('ride', (_, t) => {
    fig.setPose({...STAND, torso: 4 + wob(t), head: -wob(t), leftShoulder: -80 + 4 * wob(t), rightShoulder: 70 + 4 * wob(t), leftElbow: -10, rightElbow: -10});
    if (t > 0.25) dot.put(Vector2.lerp(dot.p, v2(X0, FLOOR - ROD / 2), 0.3));
  });
  s.line.node.x(X0);
  s.line.marks.get(0)!.opacity(1);
  read.on(() => v2(circle.x(), cy), 0);
  const zero = X0;
  read.at(() => v2(circle.x() + 170, FLOOR - 60));
  const cyc: Vector2[] = [];
  const cycL = new Line({points: () => cyc, stroke: INK, lineWidth: 3, opacity: 0.55, lineDash: [2, 12], lineCap: 'round'});
  cyc.push(v2(X0, FLOOR - ROD / 2), v2(X0, FLOOR - ROD / 2));
  s.props.insert(cycL, 0);
  const bump = createSignal(0);
  for (const [k, c] of (['u1', 'u2', 'u3'] as Cue[]).entries()) {
    s.spawn(
      (function* () {
        yield* syncTo(c, 0);
        yield* s.line.show(k + 1);
      })(),
    );
  }
  s.spawn(
    (function* () {
      yield* syncTo('half', 0.04);
      yield* bump(46, 0.17, easeOutCubic);
      yield* bump(0, 0.17, easeInQuad);
    })(),
  );
  const TR = at('pi') - at('ride');
  const pts = createSignal(0);
  cycL.points(() => {
    pts();
    return cyc;
  });
  yield* drive('pi', (u, t) => {
    const p = 2 * Math.PI * u;
    circle.x(zero + R * p);
    circle.rotation((p * 180) / Math.PI);
    dot.put(v2(circle.x() - R * Math.sin(p), cy + R * Math.cos(p)));
    cyc.push(dot.p);
    pts(cyc.length);
    s.line.axisHi((R * p) / W.U);
    const st = Math.sin(t * 13);
    fig.position(v2(circle.x() + 5 * Math.sin(t * 5), top - bump()));
    fig.setPose({torso: 5 + 7 * Math.sin(t * 5), head: -6 * Math.sin(t * 5), leftHip: 24 * st, rightHip: -24 * st, leftKnee: 14 + 26 * Math.max(0, Math.cos(t * 13)), rightKnee: 14 + 26 * Math.max(0, -Math.cos(t * 13)), leftShoulder: -78 + 30 * Math.sin(t * 9), rightShoulder: 74 + 30 * Math.sin(t * 9 + 1), leftElbow: -12, rightElbow: -12});
    read.set((((R * p) / W.U)).toFixed(2));
  });
  void TR;
  read.set('π ≈ 3.14');
  s.spawn(read.wave());
  s.spawn(dot.node.scale(v2(1.7, 0.3), 0.05));
  const xPi = circle.x();
  const vR = (2 * Math.PI * R) / 3;
  const rolling = createSignal(1);
  s.spawn(
    (function* () {
      const t0 = useTime();
      while (rolling()) {
        const t = useTime() - t0;
        circle.x(xPi + vR * t + 190 * t * t);
        circle.rotation(((circle.x() - zero) / R) * 57.2958);
        yield* waitFor(1 / 60);
      }
    })(),
  );
  // It keeps going. He does not.
  yield* syncTo('slip', 0);
  s.spawn(camGo(s, () => v2(xPi + 40, camY(1.35)), 1.35, 0.9));
  s.spawn(fig.pose({...SIT, torso: -16, head: -20, leftShoulder: -140, rightShoulder: -120}, 0.4));
  const yf = fig.y();
  const xf = fig.x();
  const SITY = FLOOR - 9;
  yield* drive('butt', u => {
    fig.x(xf - 90 * u);
    fig.y(yf + (SITY - yf) * u * u);
  });
  s.spawn(shakeFx(s, 14, 0.3));
  s.spawn(chips(s, v2(fig.x(), FLOOR), INK, 6, 200));
  yield* fig.pose({...SIT, head: 16, torso: 14}, 0.15, easeOutCubic);
  yield* syncTo('rollOff', 0);
  s.spawn(cycL.opacity(0, 0.6));
  s.spawn(read.clear());
  dot.put(v2(xPi, FLOOR - W.dot));
  s.spawn(squash(dot.node, -0.2, 0.3));
  dot.node.scale(1);
  s.spawn(dot.look(v2(5, -1), 0.2));
  yield* syncTo('look4', 0);
  yield* fig.pose({...SIT, head: -4}, 0.4);
  yield* syncTo('chomp', 0);
  rolling(0);
  circle.opacity(0);
  s.spawn(shakeFx(s, 12, 0.35));
  s.spawn(dot.hop(dot.p.add(v2(-50, 0)), 0.3, 60));
  yield* syncTo('freeze4', 0);
  yield* fig.pose({...SIT, torso: -8, head: -10, leftShoulder: -50, rightShoulder: -60}, 0.1);
  yield* waitFor(0.5);
  s.spawn(dot.look(v2(-5, -4), 0.15));
  yield* syncTo('shrug', 0.25);
  yield* fig.pose({...SIT, head: 8, leftShoulder: -20, leftElbow: -120, rightShoulder: -20, rightElbow: -120}, 0.25);

  // ================================================= 5 the square
  yield* syncTo('up5', 0);
  s.spawn(s.line.node.opacity(0, 0.4));
  yield* all(fig.pose(STAND, 0.4), fig.y(yS, 0.4));
  yield* syncTo('dot5', 0.4);
  const sq = new Square(s.props, W.SQX);
  yield* dot.hop(sq.bl(), 0.38, 40);
  s.spawn(camGo(s, () => v2(W.SQX + 40, camY(1.6)), 1.6, 1.2));
  const run = function* (p: Vector2[], cues: Cue[]): ThreadGenerator {
    const ls: Line[] = [];
    let a = p[0];
    for (let k = 0; k < cues.length; k++) {
      const from = a;
      const l = trail(s.props, from, () => dot.p);
      ls.push(l);
      dot.node.moveToTop();
      yield* drive(cues[k], u => dot.put(Vector2.lerp(from, p[k + 1], easeInOutCubic(u))));
      l.points([from, p[k + 1]]);
      a = p[k + 1];
    }
    for (const l of ls) l.remove();
  };
  const B = sq.bl();
  const T1 = sq.tl();
  s.spawn(
    (function* () {
      yield* fig.pose({head: 14, torso: 4}, 0.4);
    })(),
  );
  yield* run([B, T1, T1.add(v2(S1, 0)), B.add(v2(S1, 0)), B], ['sq0', 'sq1', 'sq2', 'sq3']);
  sq.node.opacity(1);
  dot.node.moveToTop();
  s.spawn(dot.hop(v2(W.SQX - 170, FLOOR - W.dot), 0.45, 90));
  yield* walk(W.SQX - 70, 'arr5', 1);
  // He leans on it, cool as you like.
  yield* syncTo('lean5', 0.4);
  const lean = (phi: number) => {
    sq.phi(phi);
    return {x: W.SQX - 70, y: yS, base: {torso: 14, head: -14, leftHip: -14, rightHip: 10}, rh: sq.tl().add(v2(0, -8))};
  };
  yield* toBody(s, lean(90), 0.4);
  read.on(() => sq.tl(), 90);
  s.spawn(read.show('90°'));
  yield* drive('fold1', u => {
    setBody(s, lean(90 - 8 * u * u));
    read.set(deg(sq.phi()));
  });
  tr.bind(v2(fig.x(), FLOOR));
  s.spawn(fig.pose({...STAND, leftShoulder: -120, rightShoulder: -130, head: -14}, 0.4));
  s.spawn(tr.ang(74, at('face1') - at('fold1'), easeInCubic));
  yield* drive('fold1Hit', (_, t) => {
    sq.phi(folds.f1[Math.min(folds.f1.length - 1, Math.round(t * 60))]);
    read.set(deg(sq.phi()));
  });
  s.spawn(shakeFx(s, 10, 0.3));
  yield* syncTo('face1', 0);
  s.spawn(shakeFx(s, 8, 0.2));
  s.spawn(chips(s, v2(fig.x() + 150, FLOOR), INK, 6, 160));
  s.spawn(fig.pose({leftShoulder: -160, rightShoulder: -165, leftHip: -10, rightHip: 14, rightKnee: 40}, 0.2));
  yield* syncTo('up5b', 0);
  s.spawn(read.clear());
  yield* all(tr.ang(0, 0.35, easeInOutCubic), fig.pose({...STAND, head: 20}, 0.35));
  tr.release();
  fig.rotation(0);
  fig.y(yS);
  // Up it goes again.
  const c1 = sq.tl();
  yield* walk(c1.x - 62, useTime() + 0.35, 3);
  yield* toBody(s, {x: c1.x - 62, y: yC, base: CROUCH, rh: c1, lh: c1.add(v2(0, 14))}, at('grab5') - useTime());
  yield* syncTo('grab5', 0);
  read.on(() => sq.tl(), 90);
  s.spawn(
    (function* () {
      s.spawn(read.show(deg(sq.phi())));
      while (useTime() < at('fold2Hit')) {
        read.set(deg(sq.phi() > 90 ? 180 - sq.phi() : sq.phi()));
        yield* waitFor(1 / 60);
      }
      s.spawn(read.clear());
    })(),
  );
  yield* raise(s, sq, 'stood');
  // Hands off. Slowly.
  const XS = fig.x();
  yield* syncTo('hands5', 0.3);
  yield* stand({torso: -2, rightShoulder: -70, rightElbow: -50, leftShoulder: -60, leftElbow: -60, head: 6}, 0.3);
  yield* syncTo('nod5', 0);
  yield* chain(fig.pose({head: 20}, 0.12), fig.pose({head: 2}, 0.12));
  yield* drive('fold2', u => sq.phi(90 + 8 * u * u));
  tr.bind(v2(XS, FLOOR));
  s.spawn(dot.hop(v2(W.SQX - 360, FLOOR - W.dot), 0.5, 120));
  yield* drive('fold2Hit', (_, t) => {
    sq.phi(folds.f2[Math.min(folds.f2.length - 1, Math.round(t * 60))]);
    const c = sq.tl();
    // The rod pushes him over: he leans exactly as far as it does.
    const lie = Math.max(0, Math.min(72, Math.atan2(XS + 30 - c.x, FLOOR - c.y) * 57.2958));
    tr.ang(-lie);
    fig.setPose({head: 0, torso: 0, leftShoulder: -60 - lie, rightShoulder: -70 - lie, leftHip: 6 - lie * 0.4, rightHip: -6 - lie * 0.5, leftKnee: lie * 0.4, rightKnee: lie * 0.5});
  });
  s.spawn(shakeFx(s, 14, 0.35));
  s.spawn(chips(s, v2(XS - 120, FLOOR), INK, 7, 180));
  s.spawn(fig.pose({leftShoulder: -170, rightShoulder: -160, leftHip: 6, rightHip: -40, leftKnee: 4, rightKnee: 60}, 0.25));

  // ================================================= 6 the triangle
  yield* syncTo('up6', 0);
  yield* all(tr.ang(0, 0.4, easeInOutCubic), fig.pose({...STAND, head: 18}, 0.4));
  tr.release();
  fig.rotation(0);
  fig.y(yS);
  s.spawn(camGo(s, () => v2(W.TRX + 160, camY(1.6)), 1.6, 1.2));
  const tri = triangle(s.props, W.TRX);
  const c0 = v2(W.TRX, BASE);
  s.spawn(
    (function* () {
      yield* dot.hop(c0, at('walk6') - useTime() - 0.22, 120);
    })(),
  );
  yield* fig.face(-1, 0.1);
  yield* syncTo('walk6', 0);
  s.spawn(walk(W.TRX + S1 + 28, 'arr6', 5));
  yield* run([c0, c0.add(dir(60).scale(S1)), c0.add(v2(S1, 0)), c0], ['tr0', 'tr1', 'tr2']);
  tri.node.opacity(1);
  s.spawn(dot.hop(v2(W.TRX - 90, FLOOR - W.dot), 0.35, 50));
  yield* syncTo('arr6', 0);
  const XT = W.TRX + S1 + 28;
  const side = (h: number) => v2(W.TRX + S1 - h / Math.sqrt(3) + ROD * 0.6, FLOOR - h);
  yield* syncTo('lean6', 0.4);
  yield* toBody(s, {x: XT, y: yS, base: {torso: 20, head: -16, leftHip: -10, rightHip: 14}, rh: side(138)}, 0.4);
  read.on(() => tri.node.position().add(v2(0, -TOPT)), 80);
  s.spawn(read.show('60°'));
  yield* syncTo('wait6', 0);
  yield* fig.pose({head: 14}, 0.25);
  // All he has: two hands, and feet that slide.
  yield* syncTo('push6', 0.2);
  yield* toBody(s, {x: XT + 26, y: yS + 14, base: {torso: 40, head: -10}, rh: side(120), lh: side(100)}, 0.2);
  yield* drive('pushEnd', (u, t) => {
    const g = gait(t * 260, 52);
    const x = XT + 26 + 10 * Math.sin(t * 9);
    setBody(s, {x, y: yS + 14 + g.dy * 0.6, base: {...g.pose, leftHip: g.pose.leftHip! + 26, rightHip: g.pose.rightHip! + 26, torso: 42, head: 4 + 6 * Math.sin(t * 20)}, rh: side(120), lh: side(100)});
    void u;
  });
  s.spawn(read.wave());
  yield* toBody(s, {x: XT + 32, y: yS, base: {torso: -8, head: 10, rightHip: 40, rightKnee: 60, leftShoulder: -50, rightShoulder: 50}}, 0.35);
  yield* syncTo('kick', 0.1);
  yield* toBody(s, {x: XT + 32, y: yS, base: {torso: -14, leftShoulder: 40, rightShoulder: -60}, rf: side(52).add(v2(4, 0))}, 0.1, easeInCubic);
  yield* syncTo('kick', 0);
  s.spawn(chips(s, side(52), INK, 6, 200));
  s.spawn(shakeFx(s, 5, 0.15));
  yield* syncTo('ouch', 0);
  yield* sore(['ow0', 'ow1', 'ow2'], 22);
  yield* syncTo('shrug6', 0);
  yield* stand({leftShoulder: -20, leftElbow: -120, rightShoulder: -20, rightElbow: -120, head: 8}, 0.25);
  s.spawn(read.clear());
  yield* syncTo('sit6', 0.36);
  yield* dot.hop(tri.node.position().add(v2(0, -TOPT - ROD - W.dot + 4)), 0.35, 60);
  yield* fig.pose(STAND, 0.3);
  void [solve, JAW, CHEER, linear];
  return {dot, sq, tri, circle, read} as Cast;
}
