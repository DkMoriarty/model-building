import {Circle, Line, Node, Txt} from '@motion-canvas/2d';
import {all, easeInCubic, easeInOutCubic, easeInOutSine, easeOutBack, easeOutCubic, linear, ThreadGenerator, Vector2, waitFor} from '@motion-canvas/core';
import {glyph, hop, INK, MATH_FONT, MUTED, popIn, popOut, squash, typeText} from '../../components/maths';
import {at, Cue, maths, syncTo, world as W} from '../cues';
import {camGo, CHEER, FLOOR, holdCam, LAUGH, RECOIL, STAND, THINK, TurnStage, U} from '../world';
import {Cast} from './line';
import {chips, shakeFx} from './fx';
import {arcTrace, BOW, leftText, LIE, turner, Turner} from './kit';

/**
 * Act II, THE TURN, and the MIDPOINT (the cheat). i touches Spark and turns
 * him a quarter turn each time (1, i, −1, −i, 1: the fourth turn dumps him on
 * his back). Lying there he sees that the turn points up: a second line, the
 * floor falls away, the plane floods out and i finally has a home at (0, 1).
 * √2 never ends and buries him. Then he shows off with the famous false proof
 * that −1 = 1; the world folds, i fades, infinity grows, until i points at
 * the false step and Spark slams a ≠ into it. (first_turn.md, 2.1 - M.4.)
 */
const camY = (z: number) => FLOOR - 324 / z;
export interface Plane {
  vAxis: Node;
  grid: Node;
  ground: Node[];
  turn: Turner;
}

export function* turnAct(s: TurnStage, c: Cast, plane: Partial<Plane>): ThreadGenerator {
  const fig = s.spark.body;
  const iNode = c.iNode;
  const T = () => s.time();
  const yS = s.standY(STAND);
  const PIV = new Vector2(W.piv[0], W.piv[1]);
  const tr = turner(s);
  plane.turn = tr;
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
  const iFree = () => iNode.position(iNode.position());

  // ================================================= 2.1-2.4 every touch of i is a quarter turn
  yield* syncTo('reachI', 0);
  s.spawn(camGo(s, () => new Vector2(340, camY(1.6)), 1.6, 1.0));
  yield* all(fig.pose({...STAND, rightShoulder: -70, rightElbow: -20, head: -10}, 0.5, easeInOutCubic), fig.y(yS, 0.5, easeInOutCubic));
  yield* syncTo('iTo', 0);
  iFree();
  const iRest = new Vector2(PIV.x - 150, 60);
  yield* iNode.position(iRest, 0.6, easeInOutSine);
  fig.x(W.piv[0]);
  tr.bind(PIV);
  // Tagged on the pin he spins about.
  s.eqOn(() => PIV, 250);
  const lines = ['1 · i = i', 'i · i = −1', '−1 · i = −i', '−i · i = 1'];
  for (let k = 0; k < 4; k++) {
    yield* syncTo(`tap${k}` as Cue, 0.2);
    // i darts in and taps his middle.
    s.spawn(iNode.position(PIV.add(new Vector2(-60, -30)), 0.2, easeInCubic));
    yield* syncTo(`tap${k}` as Cue, 0);
    s.spawn(squash(iNode, 0.3, 0.25));
    s.spawn(iNode.position(iRest, 0.35, easeOutCubic));
    s.spawn(arcTrace(s, PIV, 150, -90 * k, -90 * (k + 1), 0.45));
    s.spawn(fig.pose({...RECOIL}, 0.2, easeOutCubic));
    yield* tr.ang(-90 * (k + 1), at(`turned${k}` as Cue) - at(`tap${k}` as Cue), easeInOutCubic);
    yield* syncTo(`turned${k}` as Cue, 0);
    s.spawn(shakeFx(s, 6, 0.2));
    yield* syncTo(`ipow${k}` as Cue, 0);
    say(lines[k], k === 3);
    s.spawn(fig.pose({...STAND, leftShoulder: -40, rightShoulder: 30, head: 14}, 0.4, easeInOutSine));
  }
  // Back where he started (−360° is 0°)... dizzy, he wobbles and falls on his back.
  yield* syncTo('wobble', 0);
  tr.ang(0);
  yield* fig.pose({torso: -10, head: -14}, 0.2, easeInOutSine);
  yield* fig.pose({torso: 10, head: 14}, 0.25, easeInOutSine);
  yield* fig.pose({torso: -6, head: -8}, 0.25, easeInOutSine);
  yield* syncTo('flop', 0);
  s.spawn(fig.pose(LIE, 0.35, easeInCubic));
  yield* all(tr.ang(90, at('flopLand') - at('flop'), easeInCubic), tr.py(FLOOR - 8, at('flopLand') - at('flop'), easeInCubic));
  yield* syncTo('flopLand', 0);
  s.spawn(shakeFx(s, 10, 0.3));
  yield* syncTo('dizzy', 0);
  // Little stars of dizziness: the i circles over his face.
  const face = () => new Vector2(tr.px() + 90, FLOOR - 70);
  iNode.position(() => face().add(new Vector2(46 * Math.cos(T() * 5), 14 * Math.sin(T() * 5))));

  // ================================================= 2.5 the turn points up: the plane
  yield* syncTo('lookUp2', 0);
  s.spawn(fig.pose({head: -30}, 0.5, easeInOutSine));
  iFree();
  s.spawn(iNode.position(new Vector2(300, 40), 0.6, easeInOutSine));
  s.spawn(camGo(s, () => new Vector2(160, 160), 1.0, 1.2));
  yield* syncTo('vAxis', 0);
  const vAxis = new Node({y: FLOOR});
  const up = new Line({points: [[0, 0], [0, -4 * U]], stroke: '#d0d0d0', lineWidth: 5, lineCap: 'round', end: 0});
  const dn = new Line({points: [[0, 0], [0, 4 * U]], stroke: '#d0d0d0', lineWidth: 5, lineCap: 'round', end: 0});
  vAxis.add([up, dn]);
  const vLabel: Node[] = [];
  for (const [k, lab] of [[1, 'i'], [2, '2i'], [-1, '−i'], [-2, '−2i']] as [number, string][]) {
    const m = new Node({position: [0, -k * U], opacity: 0});
    m.add(new Line({points: [[-12, 0], [12, 0]], stroke: '#d0d0d0', lineWidth: 4}));
    m.add(new Txt({text: lab, x: -52, fontSize: 46, fill: MUTED, fontFamily: MATH_FONT, fontStyle: 'italic'}));
    vAxis.add(m);
    vLabel.push(m);
  }
  s.props.insert(vAxis, 0);
  plane.vAxis = vAxis;
  yield* all(up.end(1, 0.45, easeOutCubic), dn.end(1, 0.45, easeOutCubic));
  for (let k = 0; k < 4; k++) {
    yield* syncTo(`vTick${k}` as Cue, 0);
    s.spawn(popIn(vLabel[k], 0.2));
  }
  // The floor falls away: under the line there is room now.
  yield* syncTo('floorGo', 0);
  const ground = s.back.children().filter(n => n !== s.hole);
  plane.ground = ground;
  s.spawn(all(...ground.map(g => g.opacity(0, 1.4, easeInCubic))));
  const grid = new Node({opacity: 0, y: FLOOR});
  for (let n = -10; n <= 14; n++) grid.add(new Line({points: [[n * U, -5 * U], [n * U, 5 * U]], stroke: '#262626', lineWidth: 2}));
  for (let k = -5; k <= 5; k++) if (k !== 0) grid.add(new Line({points: [[-10 * U, -k * U], [14 * U, -k * U]], stroke: '#262626', lineWidth: 2}));
  s.back.add(grid);
  plane.grid = grid;
  s.spawn(camGo(s, () => new Vector2(120, 260), 0.75, 1.6));
  yield* syncTo('grid', 0);
  s.spawn(shakeFx(s, 8, 0.3));
  yield* grid.opacity(1, 0.5, easeOutCubic);
  // He gets up.
  yield* syncTo('getUp2', 0);
  s.spawn(fig.pose(STAND, 0.8, easeInOutCubic));
  yield* all(tr.ang(0, 0.8, easeInOutCubic), tr.py(PIV.y, 0.8, easeInOutCubic));
  s.spawn(camGo(s, () => new Vector2(220, camY(1.4)), 1.4, 1.0));

  // ================================================= 2.6 i's home: one unit above 0
  yield* syncTo('iClimb', 0);
  const iHomeAt = new Vector2(0, FLOOR - U - 33);
  const homeDot = new Circle({position: [0, FLOOR - U], size: 18, fill: INK, opacity: 0});
  s.props.add(homeDot);
  s.spawn(fig.pose({head: -20, rightShoulder: -120, rightElbow: -20}, 0.4));
  yield* iNode.position(iHomeAt.add(new Vector2(0, -90)), 0.5, easeOutCubic);
  yield* iNode.position(iHomeAt, at('iHome') - at('iClimb') - 0.5, easeInCubic);
  yield* syncTo('iHome', 0);
  s.spawn(squash(iNode, 0.3, 0.35));
  s.spawn(popIn(homeDot, 0.2));
  s.eqOn(() => iHomeAt.add(new Vector2(0, -60)), 150);
  say('i = (0, 1)');
  yield* syncTo('iHop', 0);
  s.spawn(hop(iNode, 40, 0.34));
  yield* syncTo('laugh2', 0);
  yield* laugh(s, 1.0);
  yield* fig.pose(STAND, 0.3);

  // ================================================= 2.7 half a quarter turn
  yield* syncTo('wIn', 0);
  s.spawn(s.eq.type(maths.w.line, 14));
  yield* fig.pose(THINK, 0.4, easeInOutSine);
  yield* syncTo('tilt45', 0);
  s.spawn(arcTrace(s, PIV, 150, 0, -45, 0.4));
  s.spawn(fig.pose({...STAND, leftShoulder: -60, rightShoulder: 40}, 0.3));
  yield* tr.ang(-maths.w.deg, 0.4, easeInOutCubic);
  yield* syncTo('tilt90', 0);
  s.spawn(arcTrace(s, PIV, 150, -45, -90, 0.4));
  yield* tr.ang(-2 * maths.w.deg, 0.4, easeInOutCubic);
  yield* syncTo('tiltBack', 0.45);
  yield* tr.ang(0, 0.45, easeInOutCubic);
  yield* syncTo('tiltBack', 0);
  s.spawn(shakeFx(s, 5, 0.2));
  s.spawn(fig.pose(STAND, 0.3));

  // ================================================= 2.8 the corner 1 + i, and √2 never ends
  yield* syncTo('corner', 0);
  s.spawn(s.eq.clear());
  const cornerAt = new Vector2(U, FLOOR - U);
  const cDot = new Circle({position: cornerAt, size: 18, fill: INK, opacity: 0});
  const cLab = glyph('1 + i', 50, INK, {position: cornerAt.add(new Vector2(70, -36)), opacity: 0});
  s.props.add([cDot, cLab]);
  s.spawn(popIn(cDot, 0.2));
  yield* popIn(cLab, 0.25);
  yield* syncTo('diag', 0);
  const diag = new Line({points: [[0, FLOOR], cornerAt], stroke: INK, lineWidth: 6, lineCap: 'round', end: 0});
  s.props.add(diag);
  yield* diag.end(1, 0.4, easeOutCubic);
  yield* syncTo('rootTwo', 0);
  const r2 = glyph('√2', 56, INK, {position: [U / 2 - 50, FLOOR - U / 2 - 20], opacity: 0, rotation: -45});
  s.props.add(r2);
  yield* popIn(r2, 0.3);
  // The digits pour out of the √2 and never stop; they bury him.
  yield* syncTo('pour', 0);
  // The digits are counted off the √2 they pour out of.
  s.eqOn(() => r2.position().add(new Vector2(0, -30)), 160);
  s.spawn(fig.pose({...RECOIL, head: -20}, 0.3));
  const digits = maths.sqrt2;
  const src = new Vector2(U / 2 - 20, FLOOR - U / 2 - 30);
  const pile: Txt[] = [];
  const nD = digits.length;
  const span = at('buried') - at('pour');
  s.spawn(
    (function* () {
      for (let j = 0; j < nD; j++) {
        s.eq.set(`√2 = ${digits.slice(0, j + 1)}…`);
        yield* waitFor(span / nD);
      }
      yield* waitFor(1.2);
      yield* s.eq.clear(0.5);
    })(),
  );
  for (let j = 0; j < nD; j++) {
    const ch = digits[j];
    const g = glyph(ch, 44, INK, {position: src, opacity: 1}) as Txt;
    s.props.add(g);
    pile.push(g);
    // A ballistic arc under the film's g, landing in a heap around his feet.
    const land = new Vector2(W.piv[0] - 60 + ((j * 37) % 150), FLOOR - 16 - Math.floor(j / 6) * 9);
    const Tf = 0.55 + ((j * 13) % 5) * 0.04;
    const vx = (land.x - src.x) / Tf;
    const vy = (land.y - src.y - (W.g * Tf * Tf) / 2) / Tf;
    s.spawn(
      (function* () {
        yield* waitFor((j / nD) * (span - 0.6));
        g.opacity(1);
        const t0 = T();
        g.position(() => {
          const t = Math.min(T() - t0, Tf);
          return new Vector2(src.x + vx * t, src.y + vy * t + (W.g * t * t) / 2);
        });
        g.rotation(() => (T() - t0) * 360);
        yield* waitFor(Tf);
        g.position(land);
        g.rotation(((j * 47) % 60) - 30);
      })(),
    );
    g.opacity(0);
  }
  yield* syncTo('buried', 0.35);
  s.spawn(fig.pose(LIE, 0.3, easeInCubic));
  yield* all(tr.ang(90, 0.35, easeInCubic), tr.py(FLOOR - 8, 0.35, easeInCubic));
  yield* syncTo('buried', 0);
  s.spawn(shakeFx(s, 12, 0.3));
  yield* syncTo('digOut', 0);
  s.spawn(fig.pose(STAND, 0.9, easeInOutCubic));
  s.spawn(all(tr.ang(0, 0.9, easeInOutCubic), tr.py(PIV.y, 0.9, easeInOutCubic)));
  s.spawn(chips(s, new Vector2(W.piv[0], FLOOR - 20), INK, 8, 240));
  for (const g of pile) s.spawn(all(g.opacity(0, 0.6, easeInCubic), g.y(g.y() + 60, 0.6, easeInCubic)));

  // ================================================= 2.9 far down the line, infinity wakes
  yield* syncTo('infStir', 0);
  holdCam(s);
  s.cam(new Vector2(W.xInf, camY(1.2)));
  s.zoom(1.2);
  s.spawn(c.breath(2, 1.0));
  yield* syncTo('infEye', 0);
  s.spawn(shakeFx(s, 6, 0.3));
  // The eyes narrow: it has noticed them.
  yield* all(c.eyeL.scale([1.2, 0.45], 0.25, easeOutCubic), c.eyeR.scale([1.2, 0.45], 0.25, easeOutCubic), c.eyeL.y(14, 0.25), c.eyeR.y(14, 0.25));

  // ================================================= M.1 the cheat
  yield* syncTo('proofIn', 0);
  s.spawn(s.eq.clear());
  s.cam(new Vector2(-60, 40));
  s.zoom(0.95);
  s.spawn(diag.opacity(0.35, 0.3));
  s.spawn(all(cLab.opacity(0, 0.3), r2.opacity(0, 0.3)));
  const steps = maths.cheat.steps;
  const LX = -760;
  const rows: Txt[] = [];
  let badEq: Txt | null = null;
  const SLAB = 0.3;
  const proof = new Node({});
  s.fx.add(proof);
  for (let k = 0; k < steps.length; k++) {
    const y = -300 + 92 * k;
    // Nobody writes the proof: each line is a heavy slab that drops out of the dark
    // and slams onto the one below, and Spark flinches at every slam.
    yield* syncTo(`step${k}` as Cue, SLAB);
    const slab = new Node({y: -700});
    proof.add(slab);
    if (k === maths.cheat.bad) {
      // The false step: its "=" is a node of its own (Spark rips it out later).
      badEq = leftText(slab, LX, y, 64);
      const rest = leftText(slab, LX + 48, y, 64);
      rows.push(rest);
      badEq.text(steps[k].slice(0, 1));
      rest.text(steps[k].slice(1));
    } else {
      const t = leftText(slab, LX, y, 64);
      rows.push(t);
      t.text(steps[k]);
    }
    yield* slab.y(0, SLAB, easeInCubic);
    yield* syncTo(`step${k}` as Cue, 0);
    s.spawn(shakeFx(s, 6 + 2 * k, 0.2));
    s.spawn(chips(s, new Vector2(LX + 40, y + 30), INK, 5, 160));
    s.spawn(fig.pose(k === 0 ? {...RECOIL, head: -20} : {...STAND, head: -12 + 4 * k, torso: -4}, 0.2, easeOutCubic));
  }
  yield* syncTo('bow', 0);
  yield* fig.pose(BOW, 0.4, easeInOutCubic);
  yield* waitFor(0.4);
  yield* fig.pose({...STAND, head: -14, torso: -6}, 0.35, easeOutCubic);

  // ================================================= M.2 −1 = 1, and the world folds
  yield* syncTo('glowBad', 0);
  // The false line pulls itself up out of the proof and swells, glowing: it is true now.
  const bY = -300 + 92 * maths.cheat.bad;
  const big = glyph('−1 = 1', 150, INK, {position: [LX + 200, bY], scale: 0.43, opacity: 1, shadowColor: '#ffffff', shadowBlur: 0});
  s.fx.add(big);
  s.spawn(rows[maths.cheat.bad].opacity(0.3, 0.2));
  s.spawn(badEq!.opacity(0.3, 0.2));
  yield* all(big.position(new Vector2(-60, -440), 0.3, easeOutCubic), big.scale(1, 0.3, easeOutBack));
  s.spawn(big.shadowBlur(40, 1.2));
  s.spawn(fig.pose(LAUGH, 0.3));
  yield* syncTo('collapse', 0);
  s.whiteout.opacity(0.8);
  s.spawn(s.whiteout.opacity(0, 0.5, easeOutCubic));
  s.spawn(shakeFx(s, 24, 0.7));
  s.cam(new Vector2(0, 160));
  s.zoom(0.75);
  // −1 = 1: the negatives fold onto the positives and vanish; the plane collapses onto the line.
  s.spawn(all(s.line.neg.scale.x(-1, 0.5, easeInCubic), s.line.neg.y(-70, 0.5, easeInCubic)));
  s.spawn(all(grid.scale.y(0, 0.6, easeInCubic), vAxis.scale.y(0, 0.6, easeInCubic), homeDot.opacity(0, 0.3)));
  s.spawn(fig.pose(RECOIL, 0.2, easeOutCubic));
  yield* syncTo('iFade', 0);
  yield* all(iNode.opacity(0.15, 1.0, easeInOutSine), iNode.y(FLOOR - 40, 1.0, easeInOutSine), s.line.neg.opacity(0, 0.8));
  // Anything follows from a false statement: infinity feeds on it.
  yield* syncTo('infGrow', 0);
  s.cam(new Vector2(W.xInf - 100, camY(0.9)));
  s.zoom(0.9);
  s.spawn(shakeFx(s, 10, 0.4));
  yield* c.gulp(1.35, 0.6, easeOutBack);

  // ================================================= M.3 i points at the false step
  yield* syncTo('iPoint', 0);
  s.cam(new Vector2(-60, 40));
  s.zoom(0.95);
  const badRow = rows[maths.cheat.bad];
  const badY = -300 + 92 * maths.cheat.bad;
  iNode.position(new Vector2(LX + 520, badY + 30));
  s.spawn(all(iNode.rotation(-25, 0.3, easeOutCubic), iNode.opacity(0.6, 0.3)));
  yield* syncTo('badCrack', 0);
  const crack = new Line({
    points: [[LX - 10, badY + 6], [LX + 80, badY - 18], [LX + 150, badY + 14], [LX + 240, badY - 12], [LX + 330, badY + 16], [LX + 470, badY - 6]],
    stroke: '#ffffff',
    lineWidth: 7,
    lineJoin: 'miter',
    end: 0,
  });
  proof.add(crack);
  s.spawn(shakeFx(s, 14, 0.35));
  s.spawn(chips(s, new Vector2(LX + 220, badY), INK, 8, 260));
  s.spawn(all(badRow.rotation(-3, 0.08).to(3, 0.08).to(-2, 0.08), badRow.fill(MUTED, 0.2)));
  yield* crack.end(1, 0.25, easeOutCubic);
  s.spawn(big.opacity(0, 0.4));
  s.spawn(all(badRow.opacity(1, 0.3), badEq!.opacity(1, 0.3)));
  yield* syncTo('rule', 0);
  // The rule it broke is tagged on the crack, small and quiet.
  s.eqAt(() => new Vector2(LX + 330, -300 + 92 * steps.length + 30));
  yield* s.eq.show(maths.cheat.rule);

  // ================================================= M.4 Spark rips the = out and slams in ≠
  yield* syncTo('rip', 0.3);
  yield* fig.pose({...STAND, rightShoulder: -150, rightElbow: -10, torso: -8}, 0.3, easeOutCubic);
  yield* syncTo('rip', 0);
  const eqG = badEq!;
  const eqAt0 = eqG.position();
  const fist = () => s.at(fig.bones.rightFist);
  s.spawn(fig.pose({...STAND, rightShoulder: 30, rightElbow: -90, torso: 10}, 0.3, easeInCubic));
  eqG.position(() => fist().sub(proof.position()).add(new Vector2(-20, -30)));
  yield* waitFor(at('slam') - at('rip') - 0.25);
  eqG.text('≠');
  s.spawn(fig.pose({...STAND, rightShoulder: -140, rightElbow: -10, torso: -10}, 0.2, easeOutCubic));
  eqG.position(eqG.position());
  yield* eqG.position(eqAt0, 0.25, easeInCubic);
  yield* syncTo('slam', 0);
  s.spawn(s.eq.clear());
  s.spawn(shakeFx(s, 16, 0.35));
  s.spawn(squash(eqG, 0.4, 0.35));
  s.spawn(crack.opacity(0, 0.4));
  s.spawn(badRow.fill(INK, 0.3));
  yield* syncTo('snapBack', 0);
  s.whiteout.opacity(0.4);
  s.spawn(s.whiteout.opacity(0, 0.4, easeOutCubic));
  s.cam(new Vector2(160, 200));
  s.zoom(0.8);
  s.spawn(all(s.line.neg.scale.x(1, 0.5, easeOutCubic), s.line.neg.y(0, 0.5, easeOutCubic), s.line.neg.opacity(1, 0.3)));
  s.spawn(all(grid.scale.y(1, 0.5, easeOutBack), vAxis.scale.y(1, 0.5, easeOutBack)));
  s.spawn(all(proof.opacity(0, 0.6), c.gulp(1, 0.6)));
  yield* syncTo('iBack', 0);
  iNode.rotation(0);
  s.spawn(all(iNode.opacity(1, 0.3), iNode.position(iHomeAt, 0.4, easeOutCubic), homeDot.opacity(1, 0.3)));
  s.spawn(squash(iNode, 0.3, 0.35));
  yield* syncTo('lookEach', 0);
  s.spawn(fig.pose({...STAND, head: -16}, 0.4));
  s.spawn(hop(iNode, 30, 0.3));
  // He walks back to his place on the line, facing the far end.
  tr.release();
  fig.rotation(0);
  yield* fig.face(1);
  fig.y(yS);
  yield* fig.walkTo(260, {steps: 2, duration: 0.9});
  fig.y(yS);
  yield* fig.face(1);
  yield* syncTo('lookRight', 0);
  s.spawn(fig.pose({...STAND, head: 6}, 0.3));
  s.spawn(all(diag.opacity(0, 0.4), cDot.opacity(0, 0.4)));
  void linear;
  void CHEER;
  void easeInOutSine;
}

/** A running read-out (not a living row): it rewrites itself each step. */
function createCounter(s: TurnStage, p: Vector2): Txt {
  const t = new Txt({text: '', position: p, fontSize: 40, fill: INK, fontFamily: MATH_FONT, offset: [-1, 0]});
  s.fx.add(t);
  s.spawn(
    (function* () {
      yield* waitFor(at('buried') - at('pour') + 1.2);
      yield* t.opacity(0, 0.5);
      t.remove();
    })(),
  );
  return t;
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
export {laugh as laughT, popOut};
