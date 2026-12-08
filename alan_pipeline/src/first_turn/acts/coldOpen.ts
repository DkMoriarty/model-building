import {Circle, Gradient, Line, Node, Txt} from '@motion-canvas/2d';
import {all, easeInCubic, easeOutCubic, ThreadGenerator, Vector2} from '@motion-canvas/core';
import {GOLD, glyph, INK, RED} from '../../components/maths';
import {at, maths, syncTo} from '../cues';
import {FLOOR, STAND, TurnStage} from '../world';
import {shakeFx} from './fx';

/**
 * 0 - 12 s. Payoff first: on black, five constants circle (e, i, π, 1, 0),
 * then snap into e^{iπ} + 1 = 0 one key at a time. A breath of silence; an
 * infinity looms over it and shatters. Smash cut: black, a single 1. Spark
 * walks in. Title: FIRST TURN. (The film then rewinds to how he got there.)
 */
// Slots of e^{iπ} + 1 = 0: [x, y, size]. Superscripts ride high and small.
const SLOTS: [number, number, number][] = [
  [-400, 20, 220],
  [-296, -74, 120],
  [-228, -74, 120],
  [-50, 20, 180],
  [110, 20, 200],
  [265, 20, 180],
  [420, 20, 200],
];
const ORBIT = [0, 1, 2, 4, 6]; // e, i, π, 1, 0 circle; + and = appear from nowhere

export function* coldOpen(s: TurnStage): ThreadGenerator {
  const c = s.cold;
  const fig = s.spark.body;
  // The world waits behind the blackout: Spark off to the left, camera at home.
  fig.setPose(STAND);
  fig.x(-650);
  fig.y(s.standY(STAND));
  s.cam(new Vector2(0, 130));
  s.zoom(1.9);

  const glow = new Circle({
    size: 1500,
    fill: new Gradient({
      type: 'radial',
      fromRadius: 0,
      toRadius: 750,
      stops: [
        {offset: 0, color: 'rgba(255,255,255,0.10)'},
        {offset: 0.55, color: 'rgba(255,255,255,0.04)'},
        {offset: 1, color: 'rgba(255,255,255,0)'},
      ],
    }),
    opacity: 0,
  });
  c.add(glow);
  const L = maths.lock;
  const gs: Txt[] = L.map((ch, k) => glyph(ch, 150, INK, {opacity: 0, fontStyle: ch === 'e' || ch === 'i' ? 'italic' : 'normal'}) as Txt);
  c.add(gs);
  ORBIT.forEach((k, j) => {
    const a0 = (j / ORBIT.length) * Math.PI * 2;
    gs[k].position(() => {
      const a = a0 + s.time() * 0.9;
      return new Vector2(Math.cos(a) * 330, Math.sin(a) * 210 + 10 * Math.sin(s.time() * 2 + j));
    });
  });

  yield* syncTo('open', 0);
  s.spawn(glow.opacity(1, 2.0, easeOutCubic));
  s.spawn(all(...ORBIT.map(k => gs[k].opacity(1, 1.2, easeOutCubic))));

  // ---- each symbol snaps into its slot on its key (lock0..lock6).
  for (let k = 0; k < L.length; k++) {
    s.spawn(
      (function* () {
        yield* syncTo(`lock${k}` as 'lock0', 0.28);
        const [x, y, size] = SLOTS[k];
        if (ORBIT.includes(k)) {
          gs[k].position(gs[k].position());
          yield* all(gs[k].position(new Vector2(x, y), 0.28, easeInCubic), gs[k].fontSize(size, 0.28, easeInCubic));
        } else {
          gs[k].position(new Vector2(x, y));
          gs[k].fontSize(size);
          gs[k].scale(2.2);
          yield* all(gs[k].opacity(1, 0.28), gs[k].scale(1, 0.28, easeInCubic));
        }
      })(),
    );
  }
  yield* syncTo('locked', 0);
  const bar = new Line({
    points: [
      [-470, 140],
      [490, 140],
    ],
    stroke: GOLD,
    lineWidth: 5,
    end: 0,
  });
  c.add(bar);
  s.spawn(bar.end(1, 0.35, easeOutCubic));
  s.spawn(all(...gs.map(g => g.fill(GOLD, 0.15).to(INK, 0.5))));

  // ---- silence. Infinity rises behind it, eyes open...
  yield* syncTo('hushCO', 0);
  const inf = new Node({y: -330, opacity: 0, scale: 0.85});
  const infG = glyph('∞', 520, RED);
  const eye = (x: number) => new Circle({x, y: -6, size: 26, fill: '#ffffff', scale: [1, 0.12]});
  const eyes = [eye(-92), eye(92)];
  inf.add([infG, ...eyes]);
  c.insert(inf, 1);
  s.spawn(all(inf.opacity(1, 0.4, easeOutCubic), inf.scale(1, 0.5, easeOutCubic)));
  s.spawn(all(...eyes.map(e => e.scale([1, 1], 0.2))));

  // ---- ... and shatters.
  yield* syncTo('crack', 0);
  s.spawn(shakeFx(s, 22, 0.5));
  s.whiteout.opacity(0.55);
  s.spawn(s.whiteout.opacity(0, 0.35, easeOutCubic));
  inf.opacity(0);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2 + 0.3 * Math.sin(i * 7.1);
    const v = 380 + 260 * ((i * 37) % 10) / 10;
    const sh = new Line({
      points: [
        [-14, 0],
        [14, 6],
      ],
      stroke: RED,
      lineWidth: 8,
      lineCap: 'round',
      position: [Math.cos(a) * 60, -330 + Math.sin(a) * 30],
      rotation: (a * 180) / Math.PI,
    });
    c.add(sh);
    const p0 = sh.position();
    const end = p0.add(new Vector2(Math.cos(a) * v, Math.sin(a) * v * 0.7 + 420));
    s.spawn(all(sh.position(end, 1.4, easeOutCubic), sh.rotation(sh.rotation() + 540, 1.4), sh.opacity(0, 1.4, easeInCubic)));
  }

  // ---- smash cut: black, a single 1.
  yield* syncTo('cutOne', 0);
  for (const n of [...c.children()]) n.remove();
  const one = glyph('1', 200, INK);
  c.add(one);

  // ---- the world fades in; Spark walks in from the left.
  yield* syncTo('walkIn', 0);
  s.spawn(one.opacity(0, 0.5, easeOutCubic));
  s.spawn(s.blackout.opacity(0, 0.8, easeOutCubic));
  yield* fig.walkTo(0, {steps: 6, arriveAt: at('arriveIn')});
  yield* syncTo('title', 0);
  yield* s.title.opacity(1, 0.4, easeOutCubic);
  yield* syncTo('titleOut', 0);
  yield* s.title.opacity(0, 0.4, easeInCubic);
  void FLOOR;
}
