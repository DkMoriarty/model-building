// SPARK vs. CODING, inside the code. One take: the camera never cuts, every place is made of the one before.
'use strict';
const W = 1080, H = 1920, SW = 935, SH = 1378, FLOOR = 978;
const DARK = '#080c1f'; let TEAL = '#2ec4b6', MINT = '#9ff0e6', YEL = '#ffd23f';
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, u) => a + (b - a) * u, RAD = Math.PI / 180;
const E = {
  io: u => u < .5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2, out: u => 1 - (1 - u) ** 3, in: u => u ** 3, lin: u => u, sin: u => .5 - .5 * Math.cos(Math.PI * u),
  back: u => 1 + 2.70158 * (u - 1) ** 3 + 1.70158 * (u - 1) ** 2,
};
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const blend = (a, b, u) => { const p = hex(a), q = hex(b); return '#' + p.map((v, i) => Math.round(mix(v, q[i], cl(u))).toString(16).padStart(2, '0')).join(''); };
const WORD = 'CODING', LW = [135, 135, 135, 90, 145, 135], LH = 230, LX = [110, 260, 410, 537, 669, 823], I = 3, HOME = 300, TOPY = FLOOR - LH;
const DIM = '#59638f', LIME = '#a8f04c', GOLD = '#ffc93d', RED = '#ff3b57', CX = 146, CW = 31.2, CY = 152;
let END = 51;
// ---------------------------------------------------------------- the clock: story seconds for every film frame
const slowAt = (C, t) => C.slow.find(w => t >= w.a - 1e-9 && t < w.b - 1e-9);
const speed = (C, t) => { const w = slowAt(C, t); return C.rate * (w ? mix(1, w.k, cl((t - w.a) / .03)) : 1); };
function clock(C) { const a = [0]; while (a[a.length - 1] < C.end) a.push(a[a.length - 1] + speed(C, a[a.length - 1]) / 60); a.pop(); return a; }
const frames = C => clock(C).length;

const P = {
  lie: {hy: 20, lean: -80, head: -14, lhx: -60, lhy: -22, rhx: 40, rhy: -26, lfx: 128, lfh: 0, rfx: 152, rfh: 0},
  hang: {hy: 40, lean: -34, head: -40, lhx: 30, lhy: -120, rhx: 60, rhy: -110, lfx: 84, lfh: -100, rfx: 110, rfh: -84},
  air: {hy: 110, lean: -70, head: -30, lhx: 40, lhy: -100, rhx: 84, rhy: -80, lfx: 84, lfh: 60, rfx: 120, rfh: 20},
  dive: {hy: 90, lean: 60, head: 20, lhx: 100, lhy: 40, rhx: 110, rhy: 10, lfx: -110, lfh: 80, rfx: -90, rfh: 40},
  stand: {hy: 160, lean: 0, head: 0, lhx: -26, lhy: -128, rhx: 28, rhy: -128, lfx: -20, lfh: 0, rfx: 22, rfh: 0},
  groggy: {hy: 148, lean: 10, head: 24, lhx: 0, lhy: -132, rhx: 26, rhy: -126, lfx: -26, lfh: 0, rfx: 26, rfh: 0},
  star: {hy: 156, lean: 0, head: -8, lhx: -100, lhy: 92, rhx: 100, rhy: 92, lfx: -66, lfh: 26, rfx: 66, rfh: 26},
  hurdle: {hy: 150, lean: 22, head: -8, lhx: -80, lhy: 30, rhx: 96, rhy: 40, lfx: -110, lfh: 96, rfx: 118, rfh: 108},
  bonk: {hy: 110, lean: -64, head: -20, lhx: -40, lhy: 110, rhx: 70, rhy: 90, lfx: 90, lfh: 130, rfx: 120, rfh: 70},
  flop: {hy: 24, lean: -40, head: -10, lhx: -76, lhy: -96, rhx: -20, rhy: -100, lfx: 104, lfh: 0, rfx: 130, rfh: 0},
  pant: {hy: 140, lean: 34, head: 14, lhx: -6, lhy: -112, rhx: 14, rhy: -112, lfx: -30, lfh: 0, rfx: 30, rfh: 0},
  zombie: {hy: 156, lean: -10, head: 10, lhx: -110, lhy: 10, rhx: -104, rhy: -14, lfx: -26, lfh: 0, rfx: 26, rfh: 0},
  bliss: {hy: 30, lean: -16, head: -14, lhx: -92, lhy: -10, rhx: 92, rhy: -10, lfx: 60, lfh: -40, rfx: 84, rfh: -40},
  hold: {hy: 90, lean: -30, head: 0, lhx: 40, lhy: 120, rhx: 70, rhy: 110, lfx: -40, lfh: 0, rfx: -70, rfh: 20},
  shout: {hy: 160, lean: -14, head: 4, lhx: -86, lhy: 34, rhx: -40, rhy: 60, lfx: -38, lfh: 0, rfx: 34, rfh: 0},
  salute: {hy: 164, lean: 0, head: 0, lhx: 26, lhy: -128, rhx: 30, rhy: 52, lfx: -14, lfh: 0, rfx: 14, rfh: 0},
  guard: {hy: 146, lean: 12, head: -10, lhx: -60, lhy: 40, rhx: 40, rhy: 60, lfx: -30, lfh: 0, rfx: 44, rfh: 0},
  stare: {hy: 22, lean: 20, head: 14, lhx: 34, lhy: -40, rhx: 52, rhy: -34, lfx: 84, lfh: 0, rfx: 110, rfh: 0},
  lotus: {hy: 34, lean: 0, head: 0, lhx: -78, lhy: -92, rhx: 78, rhy: -92, lfx: -10, lfh: 6, rfx: 10, rfh: 6},
  reach: {hy: 40, lean: 34, head: 6, lhx: -50, lhy: -70, rhx: 138, rhy: -2, lfx: -60, lfh: 16, rfx: -90, rfh: 40},
  blown: {hy: 100, lean: -60, head: 26, lhx: 100, lhy: 30, rhx: 110, rhy: -10, lfx: 110, lfh: 60, rfx: 130, rfh: 110},
  matrix: {hy: 112, lean: -84, head: -8, lhx: -70, lhy: -84, rhx: 34, rhy: -104, lfx: 34, lfh: 0, rfx: 96, rfh: 0},
  pulled: {hy: 140, lean: 24, head: 14, lhx: 120, lhy: 30, rhx: 128, rhy: 4, lfx: -70, lfh: 0, rfx: -34, rfh: 0},
  bend: {hy: 128, lean: -36, head: -26, lhx: -74, lhy: -88, rhx: -30, rhy: -112, lfx: -24, lfh: 0, rfx: 40, rfh: 0},
  aim: {hy: 150, lean: -4, head: 0, lhx: 80, lhy: -66, rhx: 92, rhy: 6, lfx: -52, lfh: 0, rfx: 40, rfh: 0},
  fly: {hy: 120, lean: 30, head: -6, lhx: 60, lhy: 100, rhx: 84, rhy: 92, lfx: -96, lfh: 70, rfx: -30, rfh: 30},
  chop: {hy: 130, lean: 36, head: 8, lhx: 110, lhy: -20, rhx: 128, rhy: -36, lfx: -70, lfh: 20, rfx: 60, rfh: 0},
  ready: {hy: 146, lean: 8, head: 0, lhx: 44, lhy: -30, rhx: 92, rhy: 6, lfx: -44, lfh: 0, rfx: 44, rfh: 0},
  look: {hy: 158, lean: -8, head: -22, lhx: -30, lhy: -124, rhx: 40, rhy: 40, lfx: -22, lfh: 0, rfx: 24, rfh: 0},
  offer: {hy: 120, lean: 30, head: 12, lhx: 96, lhy: -84, rhx: 116, rhy: -78, lfx: -40, lfh: 0, rfx: 34, rfh: 0},
  touch: {hy: 128, lean: 22, head: 6, lhx: -30, lhy: -100, rhx: 118, rhy: -26, lfx: -40, lfh: 0, rfx: 34, rfh: 0},
  hug: {hy: 24, lean: 18, head: 22, lhx: 40, lhy: -60, rhx: 66, rhy: -52, lfx: 74, lfh: 0, rfx: 96, rfh: 0},
  sit: {hy: 20, lean: -6, head: -10, lhx: -70, lhy: -70, rhx: 70, rhy: -60, lfx: 74, lfh: -30, rfx: 100, rfh: -24},
  sneeze: {hy: 130, lean: 60, head: 40, lhx: 60, lhy: -90, rhx: 90, rhy: -70, lfx: -60, lfh: 0, rfx: 30, rfh: 0},
};

// ---------------------------------------------------------------- the world: a road of keyboard keys
const KP = 74, RX = 6808, RR = 436, X1 = 18 * KP, GY = 1560, GX = RX + 560;
const gy = x => x > X1 && x < RX ? -50 * Math.sin((x - X1) * 2 * Math.PI / 1369) : 0;
function makeKeys(C) {
  const K = [], row = (txt, x0, y, set) => [...txt].forEach((ch, i) => { if (ch !== '~') K.push({ch, x: x0 + (i + .5) * KP, y: y === null ? gy(x0 + (i + .5) * KP) : y, r: 0, set, i, t0: 1e9, te: 1e9, dn: 0}); });
  row('let there = light;', 0, null, 'A'); row('x+=1; x+=10; x+=100;', X1, null, 'B');
  let road = 'run();run();~~run();run();~~run();run();~~run();RUN();'; road = road.slice(0, 54); row(road.padEnd(54, ';'), X1 + 20 * KP, null, 'C');
  [...'while(true){run();run();run();run();}'].forEach((ch, i) => { const a = i / 37 * 2 * Math.PI; K.push({ch, x: RX + RR * Math.sin(a), y: -RR + RR * Math.cos(a), r: -a, set: 'R', i, a, t0: 1e9, te: 1e9, dn: 0}); });
  row('// nobody reads this', GX, GY, 'D');
  for (const k of K) { if (k.set === 'A') k.t0 = C.typeA + k.i * .125; if (k.set === 'B') k.t0 = C.typeB + k.i * .11; if (k.set === 'R') k.t0 = C.ring - .75 + k.i * .02; if (k.set === 'D') k.t0 = 0; }
  return K;
}
function makeSim(C) {
  END = C.end;
  const s = {
    t: 0, col: LIME, glow: 0, flat: 0, clones: [], p: {...P.touch}, x: 392, wy: TOPY, up: LH, j: 0, f: 1, mood: 'dot', run: 0, tread: 0, phase: 0, vx: 0, shake: 0, hide: 0, lotus: 0, sh: 1, sr: 0, rot: 0, ra: null, rv: 0,
    q: 0, qv: 0, hl: [0, 0], hv: [0, 0], d: [...WORD].map(() => ({sy: 1, sv: 0, r: 0, rv: 0, y: 0, yv: 0})),
    k: {on: 1, x: LX[I], y: FLOOR - 150, r: 0, z: 1, ap: 0, gx: -1, gy: -.3, mad: 0, joy: 0, o: 0, sq: 1, sv: 0, dim: 0, mode: '', vx: 0, vy: 0},
    b: {on: 0, x: 0, y: 0, wy: 0, r: 170, mouth: 0, mad: 0, sad: 0, joy: 0, sq: 1, sv: 0, rot: 0, walk: 0, hat: 0, xray: 0, bulge: 0, ra: null, say: 0},
    bf: {on: 0, x: 0, y: 0, z: 1, page: 0}, tab: 1, Z: 1, black: 0, white: 0, lit: 0, lamp: 1, dark: 1, front: null, grey: 0, eyes: 0, eye: [0, 0], ring: 0, end: 0,
    cam: {x: 0, y: -200, z: 1, r: 0}, ct: {dx: 0, dy: -200, z: 1, r: 0, k: 5, lock: null}, qk: 0, qkv: 0, line: 'do not touch it.', lineAt: -9, big: 1, msg: 0,
    keys: makeKeys(C), bits: [], fx: [], slo: 0, hist: [], tw: new Map(), fr: -1,
  };
  const ev = [], later = [], ids = new Map(), k = s.k, b = s.b, bf = s.bf, ct = s.ct;
  const at = (t, f) => ev.push({t, f}), at2 = (dt, f) => later.push({t: s.t + dt, f});
  const id = q => { if (!ids.has(q)) ids.set(q, ids.size); return ids.get(q); };
  const tw = (q, n, to, d, e = E.io) => { s.tw.set(id(q) + n, {o: q, k: n, a: q[n], b: to, t0: s.t, d: Math.max(d, .001), e}); };
  const stop = (q, n) => s.tw.delete(id(q) + n);
  const pose = (n, d, e = E.out, more = {}) => { for (const [q, v] of Object.entries({...P[n], ...more})) tw(s.p, q, v, d, e); };
  const fx = (kind, q = {}) => s.fx.push({kind, t0: s.t, d: .5, ...q});
  const say = (ch, q = {}) => fx('shout', {ch, d: .6, x: s.x + 150, y: s.wy - 420, c: MINT0, s: .8, ...q});
  const words = (t, big = 0) => { s.line = t; s.lineAt = s.t; s.big = big; };
  const jump = (h, d, land = 1) => { tw(s, 'j', h, d * .5, E.out); at2(d * .5, () => tw(s, 'j', 0, d * .5, E.in)); at2(d, () => { s.qv += 3 * land; }); };
  const face = (f, d = .1) => tw(s, 'f', f, d);
  const quake = v => { s.qkv += v; };
  const dust = (x, y) => { fx('dust', {x, y, n: 1}); fx('dust', {x, y, n: -1}); };

  // ------------------------------------------------ the tablet: a sign, and a finger
  at(C.touch, () => { s.mood = 'wide'; fx('burst', {x: 500, y: 640, r: 120, d: .3}); fx('flash', {d: .1}); words(''); pose('blown', .1); s.shake = 1; k.sv += 9; });
  at(C.touch + .16, () => { say('UH OH', {x: 300, y: 330, s: 1.1, d: .4}); tw(s, 'sh', .04, C.dive - s.t + .12, E.in); tw(s, 'sr', 420, C.dive - s.t + .12, E.in); });
  at(C.dive, () => { tw(s, 'Z', 70, C.inside - C.dive, E.in); });
  // ------------------------------------------------ inside: nothing but a voice
  at(C.inside, () => { Object.assign(s, {tab: 0, Z: 1, sh: 1, sr: 0, shake: 0, x: 300, wy: 0, j: 900, black: 1, lit: 0, dark: 1, lamp: 0}); s.tw.clear(); k.on = 0; k.ap = 0; tw(s, 'black', 0, .3); tw(s, 'j', 0, C.land - C.inside, E.in); pose('air', .01); s.cam = {x: 300, y: -260, z: 1.5, r: 0}; Object.assign(ct, {dx: 0, dy: -230, z: 1.5}); });
  at(C.land, () => { pose('flop', .06); s.qv += 5; quake(700); dust(300, 0); s.mood = 'shut'; });
  at(C.land + .28, () => { pose('groggy', .2, E.back); s.mood = 'dot'; });
  at(C.hello, () => { say('hello?', {x: 450, y: -440, s: .6, d: .5}); pose('shout', .15, E.out, {lhx: -30, rhx: 60, rhy: 60}); tw(ct, 'z', 1.2, 1.2); });
  at(C.echo, () => { say('hello?', {x: 90, y: -640, s: .4, d: .5, c: '#5f8f93'}); pose('look', .2); face(-1); });
  at(C.echo + .3, () => { say('…llo?', {x: 560, y: -800, s: .28, d: .5, c: '#3f5f6b'}); });
  at(C.eyes, () => { Object.assign(k, {on: 1, x: 470, y: 0, z: .62, mode: 'stay', gx: -1, gy: -.4, dim: 1}); tw(k, 'ap', 1, .1); s.lamp = 0; words(''); });
  at(C.eyes + .22, () => { face(1, .08); s.mood = 'wide'; });
  at(C.boo, () => { say('AAAH!', {x: 270, y: -690, s: 1.1, d: .45}); say('AAAH!', {x: 600, y: -200, s: .6, d: .4, c: '#fff'}); pose('star', .07); jump(150, .36, 2); tw(s, 'x', 190, .3, E.out); k.o = 1; k.sv += 8; quake(500); tw(k, 'x', 520, .2); });
  at(C.hi, () => { tw(k, 'dim', 0, .2); tw(s, 'lamp', 1, .4); k.o = 0; k.joy = 1; k.sv += 5; say('hi.', {x: 540, y: -200, s: .5, c: '#fff'}); pose('pant', .2); s.mood = 'shut'; Object.assign(ct, {dx: 140, dy: -210}); tw(ct, 'z', 1.35, .5); });
  at(C.hi + .35, () => { pose('stand', .2, E.back); s.mood = 'happy'; });
  // ------------------------------------------------ the road is typed ahead of him
  at(C.typeA - .1, () => { k.joy = 0; k.gy = .4; k.gx = 1; tw(k, 'x', -40, .14); tw(k, 'y', -160, .1); s.mood = 'dot'; words('it writes the road'); });
  at(C.typeA, () => { k.mode = 'type'; k.set = 'A'; });
  at(C.walk, () => { stop(s, 'x'); s.run = .5; tw(s, 'x', 1010, C.light - C.walk - .05, E.sin); face(1); });
  at(C.light - .12, () => { tw(k, 'y', -230, .1, E.out); });
  at(C.light, () => { s.run = 0; k.mode = 'stay'; tw(k, 'y', 0, .1, E.in); tw(s, 'lit', 1, .7, E.out); tw(s, 'dark', 0, .6, E.out); fx('flash', {d: .16}); fx('ring', {x: 1300, y: -60, d: .7}); fx('burst', {x: 1300, y: -60, r: 180, d: .35}); quake(700); s.mood = 'wide'; pose('look', .15); words('let there = light;'); tw(ct, 'z', .82, .8, E.out); tw(ct, 'dy', -330, .8); k.joy = 1; });
  at(C.typeB, () => { k.joy = 0; k.mode = 'type'; k.set = 'B'; s.mood = 'happy'; tw(ct, 'z', 1.08, .8); tw(ct, 'dy', -230, .8); Object.assign(ct, {dx: 170}); });
  at(C.runB, () => { s.run = 1; tw(s, 'x', X1 + 20 * KP - 90, C.stopB - C.runB, E.sin); words('x += fun;'); });
  for (const q of [.55, 1.15, 1.75]) at(C.runB + q, () => { jump(120, .42); });
  at(C.runB + .6, () => say('WOOO!', {x: s.x + 330, y: s.wy - 610, s: .9}));
  at(C.stopB, () => { s.run = 0; k.mode = 'stay'; k.o = 0; pose('stand', .14, E.back); s.mood = 'happy'; words(''); });
  // ------------------------------------------------ something is behind them
  at(C.crunch1, () => { s.mood = 'dot'; words('crunch.'); k.gx = -1; k.gy = -.2; tw(s, 'dark', .5, 1.4); tw(s, 'lit', .45, 2); });
  at(C.crunch1 + .25, () => { face(-1, .14); pose('look', .3); Object.assign(ct, {dx: -200, k: 2.2}); tw(ct, 'z', 1.02, 1.6); });
  at(C.crunch2, () => { words('crunch. crunch.'); s.mood = 'wide'; quake(160); });
  at(C.crunch3, () => { words('CRUNCH.'); quake(300); });
  at(C.front, () => { s.front = X1 - 500; tw(s, 'front', 2330, C.dark - C.front, E.in); k.o = 1; pose('guard', .5); });
  for (let n = 0; n < 7; n++) at(C.front + (C.dark - C.front) * Math.cbrt((n + .8) / 7.8), () => { quake(220 + 50 * n); });
  at(C.dark, () => { words(''); Object.assign(b, {on: 1, x: 2170, wy: 0, r: 170, mad: 1, mouth: 0}); s.eyes = 0; s.shake = 1; tw(ct, 'z', 1.08, .8); tw(s, 'dark', .68, .4); tw(s, 'lit', .25, .4); });
  at(C.open, () => { tw(s, 'eyes', 1, .28, E.back); words('…hi?'); });
  at(C.roar, () => { say('RAAAH!', {x: 2330, y: -520, s: 1.5, c: '#e3cfff', d: .5}); b.mouth = 1.2; b.sv += 7; quake(1300); s.mood = 'scream'; tw(s, 'eyes', 0, .15); s.shake = 0; pose('star', .1); words(''); });
  at(C.chase, () => { b.walk = 1; s.chase = 1; s.run = 1; s.zom = 1; face(1, .05); ct.k = 6; Object.assign(ct, {dx: -120, dy: -190}); tw(ct, 'z', .97, .4); tw(s, 'dark', .35, .5); tw(s, 'lit', .8, .6); stop(s, 'x'); tw(s, 'x', RX, C.ring - C.chase, E.lin); tw(b, 'x', RX - 400, C.ring - C.chase, E.lin); k.mode = 'type'; k.set = 'C'; words('run();', 1); });
  for (const n of [12, 26, 40]) { const x = X1 + 20 * KP + (n + 1) * KP, x0 = X1 + 20 * KP - 90, t = C.chase + (x - x0) / (RX - x0) * (C.ring - C.chase); at(t - .2, () => { jump(150, .42); s.qv -= 2; }); at(t + .3, () => { b.sv += 6; quake(500); }); }
  at(C.chase + 1.5, () => { say('EEEK!', {x: s.x + 200, y: -430, s: .7, d: .5}); words('run(); run();', 1); });
  at(C.chase + 2.9, () => { words('RUN();', 1); tw(ct, 'r', -4, .5); });
  // ------------------------------------------------ an endless loop
  at(C.ring - .55, () => { k.mode = 'orbit'; ct.lock = {x: RX, y: -RR + 85}; tw(s, 'dark', 0, .6); tw(s, 'lit', 1, .6); ct.k = 4; tw(ct, 'z', .93, .7); tw(ct, 'r', 0, .5); words('while(true)', 1); });
  at(C.ring, () => { stop(s, 'x'); s.ra = 0; tw(s, 'ra', 4 * Math.PI - .8, C.behind - C.ring, E.lin); stop(b, 'x'); tw(b, 'x', RX, C.bugin - C.ring, E.lin); });
  at(C.bugin, () => { b.ra = 0; tw(b, 'ra', 2 * Math.PI + .62, C.behind - C.bugin, E.lin); s.chase = 0; s.front = null; tw(s, 'dark', 0, .1); });
  [['lap 1', .25], ['lap 2', 1.45], ['lap 2… wait.', 2.35]].forEach(([w, q]) => at(C.ring + q, () => words(w, 1)));
  at(C.behind, () => { s.run = 0; s.zom = 0; b.walk = 0; b.mad = 0; b.mouth = 0; s.mood = 'dot'; pose('stand', .1, E.back); });
  at(C.tap, () => { pose('ready', .1, E.back, {rhx: 128, rhy: -10}); b.sv += 4; say('tap tap', {x: RX - 60, y: -430, s: .5, c: '#fff', d: .4}); words(''); });
  at(C.stare, () => { b.mouth = 0; b.sad = 1; fx('mark', {ch: '?', d: .35}); s.mood = 'wide'; pose('stand', .08); words('…'); });
  at(C.scream, () => { b.mouth = 1.3; b.sv += 9; b.rot = 10; s.mood = 'scream'; pose('star', .06); quake(1100); say('AAAAH!', {x: RX - 190, y: -560, s: 1, d: .4}); say('AAAAH!', {x: RX + 180, y: -690, s: 1.1, c: '#e3cfff', d: .4}); words(''); });
  at(C.back, () => { s.run = 1; s.zom = 1; face(-1, .06); tw(s, 'ra', 4 * Math.PI - 2.25, C.brk - C.back, E.in); b.walk = 1; b.rot = 0; b.sad = 0; tw(b, 'ra', 2 * Math.PI + 2, C.brk - C.back + .3, E.in); words('break;', 1); k.mode = 'fly'; k.mad = 1; k.o = 0; tw(k, 'x', RX - 420, .5, E.io); tw(k, 'y', -RR - 260, .5, E.out); tw(k, 'r', -700, .58, E.in); });
  at(C.brk, () => {
    s.ring = s.t; s.fling = 1; const a = -2.25; s.run = 0; s.zom = 0; s.x = RX + RR * Math.sin(a); s.wy = -RR + RR * Math.cos(a) - 0; s.ra = null; stop(s, 'ra'); s.rot = 0; fx('flash', {d: .12}); fx('ring', {x: s.x, y: s.wy, d: .6}); fx('burst', {x: s.x, y: s.wy, r: 220, d: .4}); quake(1500); say('BREAK!', {x: RX - 30, y: -RR - 80, s: 1.5, c: '#fff', d: .32});
    words(''); ct.lock = null; Object.assign(ct, {dx: 0, dy: -120, k: 5}); tw(ct, 'z', 1.05, .5); tw(s, 'x', RX + 900, C.grey - C.brk, E.lin); tw(s, 'wy', -1080, .6, E.out); at2(.6, () => tw(s, 'wy', GY, C.grey - C.brk - .6, E.in)); pose('blown', .1); face(1); tw(s, 'rot', 720 * RAD, C.grey - C.brk, E.lin); s.mood = 'spiral';
    k.r = 0; k.mode = 'follow'; k.mad = 0; b.walk = 0; b.sad = 1; b.mouth = .7; b.ra = null; stop(b, 'ra'); b.x = RX + 250; b.wy = -90; tw(b, 'wy', GY + 1500, 1.1, E.in); at2(1.12, () => { b.on = 0; });
  });
  at(C.fall, () => { tw(s, 'lit', .12, .9); tw(s, 'grey', 1, .8); tw(s, 'dark', .7, .9); });
  // ------------------------------------------------ the quiet place
  at(C.grey, () => { s.rot = 0; pose('flop', .05); s.qv += 5; quake(1000); dust(s.x, GY); s.mood = 'shut'; tw(ct, 'z', 1.35, .8); ct.dy = -200; tw(k, 'dim', .8, .3); });
  at(C.grey + .45, () => { pose('stand', .25, E.back); s.mood = 'dot'; words('nobody reads the comments'); k.mode = 'stay'; k.x = s.x + 120; k.y = GY; });
  at(C.thud - .16, () => { stop(b, 'wy'); stop(b, 'x'); Object.assign(b, {on: 1, x: RX + 480, wy: GY - 900, mad: 1, sad: 0, mouth: .5, r: 190, rot: 0}); tw(b, 'wy', GY, .16, E.in); });
  at(C.thud, () => { quake(1300); dust(RX + 480, GY); words(''); s.mood = 'wide'; fx('mark', {ch: '!', d: .35}); b.sv -= 8; });
  at(C.thud + .25, () => { pose('hug', .16); face(1); k.mode = 'hug'; s.mood = 'shut'; words('do not move.'); tw(ct, 'z', 1.52, 1.6); ct.dy = -190; ct.k = 3; });
  at(C.hush, () => { b.walk = 1; tw(b, 'x', RX + 660, C.sniff - C.hush, E.io); tw(b, 'mouth', 0, .3); });
  at(C.blink, () => { s.mood = 'dot'; k.dim = 0; at2(.14, () => k.dim = .85); at2(.3, () => { k.dim = 0; s.mood = 'wide'; }); at2(.42, () => { pose('hug', .06, E.out, {lhx: 70, lhy: -30, rhx: 96, rhy: -30}); k.dim = .95; words('shhh.'); }); });
  at(C.sniff, () => { b.walk = 0; b.mad = 0; s.mood = 'shut'; tw(b, 'rot', 13, .3); say('sniff', {x: RX + 910, y: GY - 420, s: .45, c: '#d9d0ee', d: .35}); words(''); s.shake = 1; });
  at(C.sniff + .42, () => { say('sniff', {x: RX + 960, y: GY - 360, s: .5, c: '#d9d0ee', d: .35}); b.sv += 4; });
  at(C.pass, () => { s.shake = 0; b.walk = 1; tw(b, 'rot', 0, .2); tw(b, 'x', RX + 1420, 1.05, E.io); });
  at(C.phew, () => { s.mood = 'half'; tw(ct, 'z', 1.15, .8); say('phew.', {x: RX + 1010, y: GY - 450, s: .42, d: .4}); pose('stand', .25); k.mode = 'stay'; k.x = s.x - 110; k.y = GY; k.dim = .6; ct.dx = 100; });
  at(C.ah, () => { b.walk = 0; s.mood = 'shut'; pose('bonk', .4, E.io, {hy: 158, lean: -20, lfx: -20, lfh: 0, rfx: 30, rfh: 0, lhx: 20, lhy: 70, rhx: 40, rhy: 70}); say('ah… ah…', {x: RX + 1010, y: GY - 480, s: .5, d: .45}); k.o = 1; k.ap = 1; });
  at(C.achoo, () => { say('ACHOOO!', {x: RX + 1080, y: GY - 360, s: 1.2, d: .5}); pose('sneeze', .05); s.mood = 'happy'; quake(1200); s.grey = 0; s.dark = .15; s.lit = .75; k.dim = 0; fx('ring', {x: s.x + 60, y: GY - 200, d: .6}); fx('burst', {x: s.x + 90, y: GY - 220, r: 180, d: .35}); s.sneeze = s.t; });
  at(C.turn, () => { pose('stand', .12, E.back); s.mood = 'wide'; b.mad = 1; b.sv += 5; words('oops.'); fx('mark', {ch: '!', d: .4}); });
  // ------------------------------------------------ the end of the road
  at(C.corner, () => { s.run = 1; s.zom = 1; face(-1, .05); tw(s, 'x', GX + 70, .42, E.lin); b.walk = 1; tw(b, 'x', GX + 560, .75, E.lin); tw(b, 'mouth', 1, .3); k.mode = 'follow'; at2(.43, () => { s.run = 0; s.zom = 0; face(1); pose('guard', .12); quake(500); words('no more road.'); }); ct.dx = 170; });
  at(C.loom, () => { b.walk = 0; tw(b, 'r', 235, .5, E.back); tw(ct, 'z', .98, .5); k.mode = 'stay'; k.x = GX + 190; k.y = GY; k.mad = 1; k.gx = 1; k.sv += 7; s.dark = .15; tw(s, 'dark', .5, .5); say('BACK OFF!', {x: GX + 190, y: GY - 215, s: .42, c: '#fff', d: .5}); });
  at(C.mouth, () => { tw(b, 'mouth', 1.32, .2); tw(b, 'x', GX + 500, .5); s.mood = 'shut'; pose('guard', .1, E.out, {lean: -24}); words(''); b.say = 1; });
  at(C.read, () => { s.mood = 'one'; ct.lock = {x: GX + 440, y: GY - 210}; tw(ct, 'z', 1.55, .8, E.io); ct.k = 4; s.mood = 'dot'; });
  at(C.read + .35, () => { words('one key is missing'); k.mad = 0; });
  at(C.sad, () => { ct.lock = null; Object.assign(ct, {dx: 230, dy: -230}); tw(ct, 'z', .98, .6); tw(b, 'mouth', 0, .3); b.mad = 0; b.sad = 1; b.say = 0; fx('tear', {d: 1.1}); pose('look', .3); s.mood = 'half'; words(''); at2(.3, () => words("it isn't mean. it isn't finished.")); });
  at(C.ask, () => { k.gx = -1; k.gy = -.6; s.mood = 'dot'; pose('bend', .3, E.out, {lean: 16, head: 14}); words('one last key…'); });
  at(C.nod, () => { k.joy = 1; k.sv -= 6; at2(.16, () => { k.sv -= 5; }); });
  at(C.give, () => { k.joy = 0; k.mode = 'fly'; tw(k, 'x', GX + 460, C.click - C.give, E.io); tw(k, 'y', GY - 150, C.click - C.give, E.io); tw(k, 'r', 360, C.click - C.give, E.io); tw(k, 'z', .3, C.click - C.give, E.in); s.mood = 'wide'; pose('ready', .2, E.out, {rhx: 120, rhy: 10}); });
  at(C.click, () => { k.on = 0; b.xray = 1; b.sv += 4; fx('burst', {x: GX + 500, y: GY - 170, r: 90, d: .3}); words('click.'); b.sad = 1; });
  at(C.black, () => { tw(s, 'dark', 1, .35); tw(s, 'lit', 0, .35); s.lamp = 0; b.on = 0; b.xray = 0; s.mood = 'half'; words(''); tw(ct, 'z', 1.3, 1.4); ct.dx = 190; ct.dy = -210; s.dimSpark = 1; });
  at(C.alone, () => { say('…hello?', {x: GX + 210, y: GY - 440, s: .5, d: .6}); pose('stand', .3); });
  at(C.eyes2, () => { s.eye = [GX + 520, GY - 330]; s.soft = 1; tw(s, 'eyes', 1, .25, E.out); s.mood = 'dot'; });
  at(C.burst, () => { s.eyes = 0; s.soft = 0; s.dimSpark = 0; Object.assign(bf, {on: 1, x: GX + 520, y: GY - 330, z: .15}); tw(bf, 'z', 1, .35, E.back); s.dark = 0; tw(s, 'lit', 1, .3); s.joy = s.t; fx('flash', {d: .2}); fx('ring', {x: GX + 520, y: GY - 330, d: .8}); fx('burst', {x: GX + 520, y: GY - 330, r: 340, d: .5}); quake(1500); s.mood = 'wide'; pose('star', .12); s.lamp = 1; tw(ct, 'z', .88, .5); ct.dx = 250; ct.dy = -290; for (let n = 0; n < 60; n++) s.bits.push({n, t0: s.t, x: GX + 520, y: GY - 330}); });
  at(C.burst + .55, () => { words('let me fly;', 1); s.mood = 'happy'; jump(70, .3); });
  at(C.hi2, () => { Object.assign(k, {on: 1, x: GX + 130, y: GY - 700, z: .62, r: 0, mode: 'fly', joy: 1, dim: 0}); tw(k, 'y', GY, .25, E.in); at2(.25, () => { k.sv -= 8; k.mode = 'stay'; say('hi.', {x: GX + 170, y: GY - 200, s: .5, c: '#fff'}); s.mood = 'heart'; dust(k.x, GY); }); });
  at(C.hop, () => { words(''); tw(bf, 'y', GY - 130, .3); tw(bf, 'x', GX + 380, .3); pose('hurdle', .1); tw(s, 'x', GX + 380, .4, E.lin); tw(s, 'j', 330, .24, E.out); at2(.24, () => tw(s, 'j', 0, .16, E.in)); tw(s, 'wy', GY - 222, .4); at2(.4, () => { pose('lotus', .1); s.lotus = 1; s.ride = 1; bf.dip = s.t; s.mood = 'happy'; }); k.mode = 'fly'; tw(k, 'x', GX + 290, .4); tw(k, 'y', GY - 175, .4, E.back); });
  // ------------------------------------------------ up, past everything that happened
  at(C.ride, () => { k.mode = 'ride'; words(''); tw(bf, 'x', RX + 150, 2.6, E.sin); tw(bf, 'y', -3900, C.white - C.ride + .3, u => u * u * .55 + u * .45); ct.dx = 0; ct.dy = 60; ct.k = 5; tw(ct, 'z', .95, 1); at2(2.6, () => tw(bf, 'x', RX - 300, 3, E.sin)); });
  at(C.msg, () => { s.msg = 1; s.lineAt = s.t; });
  at(C.white - .35, () => { s.msg = 0; tw(s, 'white', 1, .4, E.in); tw(ct, 'z', 1.5, .5, E.in); });
  // ------------------------------------------------ and out again
  at(C.out, () => { Object.assign(s, {tab: 1, Z: 70, ride: 0, lotus: 0, hide: 1, x: LX[I], wy: TOPY, j: 0, rot: 0, sh: 1, sr: 0, bits: []}); s.tw.clear(); s.joy = 0; tw(s, 'white', 0, .5); tw(s, 'Z', 1, C.eject - C.out, E.out); Object.assign(k, {on: 1, x: LX[I], y: FLOOR - 150, r: 0, z: 1, mode: '', ap: 0, joy: 0, dim: 0, o: 0}); bf.on = 0; });
  at(C.eject, () => { s.hide = 0; s.x = 520; s.sh = .1; tw(s, 'sh', 1, .25, E.out); tw(s, 'x', 392, C.home - C.eject, E.lin); tw(s, 'j', 170, .24, E.out); at2(.24, () => tw(s, 'j', 0, .26, E.in)); pose('star', .1); s.mood = 'happy'; k.sv += 8; fx('burst', {x: LX[I], y: 713, r: 130, d: .3}); face(1); words(''); });
  at(C.leave - .1, () => { Object.assign(bf, {on: 1, page: 1, x: 560, y: 1010, z: .08}); tw(bf, 'z', .42, .5, E.out); tw(bf, 'x', 800, .8, E.sin); tw(bf, 'y', 620, .8, E.sin); at2(.8, () => { tw(bf, 'x', 340, 1.3, E.sin); tw(bf, 'y', -220, 1.3, E.in); }); });
  at(C.home, () => { pose('look', .12, E.back); s.qv += 4; s.mood = 'happy'; });
  at(C.again, () => { words('do not touch it.', 1); s.mood = 'half'; });
  at(C.again + .25, () => { s.mood = 'one'; });
  at(C.reach, () => { pose('touch', .45, E.io); s.mood = 'dot'; bf.on = 0; });
  ev.forEach((e, i) => e.i = i); ev.sort((a, z) => a.t - z.t || a.i - z.i);

  let n = 0, px = s.x, pu = LH, dt = 0;
  s.step = () => {
    s.fr++; if (s.fr) { dt = speed(C, s.t) / 60; s.t += dt; } else dt = 1e-4; const F = 1 / 60;
    const w = slowAt(C, s.t); s.slo += ((w ? 1 : 0) - s.slo) * (w ? .12 : .3); if (s.slo < .004) s.slo = 0;
    while (n < ev.length && ev[n].t <= s.t + 1e-6) ev[n++].f();
    for (let i = 0; i < later.length; i++) if (later[i].t <= s.t + 1e-6) { later.splice(i--, 1)[0].f(); }
    for (const [q, v] of s.tw) { const u = cl((s.t - v.t0) / v.d); v.o[v.k] = mix(v.a, v.b, v.e(u)); if (u >= 1) s.tw.delete(q); }
    for (const d of s.d) { d.yv += 3600 * dt; d.y += d.yv * dt; if (d.y > 0) { d.y = 0; d.yv = 0; } }
    for (const q of [k, b]) { q.sv += ((1 - q.sq) * 420 - q.sv * 14) * dt; q.sq += q.sv * dt; }
    // where he stands
    let vx;
    if (s.ra !== null) { s.x = RX + RR * Math.sin(s.ra); s.wy = -RR + RR * Math.cos(s.ra); s.rot = -s.ra; vx = (s.ra - (s.rp ?? s.ra)) * RR / dt; s.rp = s.ra; }
    else { if (!s.tab && s.x < RX - 1 && !s.fling) s.wy = gy(s.x); vx = (s.x - px) / dt; if (Math.abs(vx) > 4000) vx = 0; }
    if (s.ride) { s.x = bf.x; s.wy = bf.y - 92 + bfDip(s); }
    if (b.ra !== null) { b.x = RX + RR * Math.sin(b.ra); b.wy = -RR + RR * Math.cos(b.ra); b.pr = -b.ra; } else { b.pr = 0; if (b.on && s.chase) b.wy = gy(b.x); }
    if (s.chase) { b.mouth = .75 + .45 * Math.sin(s.t * 21); s.front = b.x + 40; if (s.t < C.ring - .3) for (const q of s.keys) if (q.set === 'C' && q.t0 > s.t && q.x < s.x + 560) q.t0 = s.t; }
    for (const q of s.keys) { if (q.te > 1e8 && s.front !== null && 'ABC'.includes(q.set) && q.x < s.front - (s.chase ? 0 : 80)) q.te = s.t; const on = s.ra === null && !s.j && Math.abs(q.x - s.x) < 42 && Math.abs(q.y - s.wy) < 30; q.dn += ((on ? 1 : 0) - q.dn) * .4; }
    // the cursor
    if (k.mode === 'type') { let l = null; for (const q of s.keys) if (q.set === k.set && q.t0 <= s.t && (!l || q.x > l.x)) l = q; if (l) { const e = 1 - Math.exp(-dt * 30); k.x += (l.x + 46 - k.x) * e; k.y += (l.y - 14 - 20 * Math.abs(Math.sin(s.t * 25)) - k.y) * e; k.gx = Math.sin(s.t * 3) > .3 ? -1 : 1; k.gy = .3; } }
    if (k.mode === 'orbit') { const u = E.io(cl((s.t - C.ring + .75) / .74)), a = -Math.PI * u, Q = RR + 88, X = RX + Q * Math.sin(a), Y = -RR + Q * Math.cos(a) - 10 * Math.abs(Math.sin(s.t * 9)), e = 1 - Math.exp(-dt * 20); k.x += (X - k.x) * e; k.y += (Y - k.y) * e; k.gx = s.ra !== null ? Math.sin(s.ra) : 0; k.gy = 1; }
    if (k.mode === 'follow') { const e = 1 - Math.exp(-dt * 9); k.x += (s.x - 150 * (s.f || 1) - k.x) * e; k.y += (s.wy - s.j - 40 - k.y) * e; k.gx = 1; }
    if (k.mode === 'hug') { k.x = s.x + 66; k.y = s.wy; k.gx = -.3; k.gy = -1; }
    if (k.mode === 'ride') { k.x = bf.x - 150; k.y = bf.y - 84; k.gx = 0; k.gy = -1; k.joy = 1; }
    s.up = FLOOR - s.wy + s.j; const vu = (s.up - pu) / dt; px = s.x; pu = s.up; s.vx = Math.abs(vx) < 1 ? s.f : vx; s.phase += Math.min(Math.abs(vx), 1500) * dt / (s.run === .5 ? 130 : 240);
    const goal = s.ra === null && Math.abs(vu) < 9000 ? -Math.min(.09, Math.abs(vu) / 9000) : 0;
    s.qv += ((goal - s.q) * 340 - s.qv * 17) * dt; s.q = cl(s.q + s.qv * dt, -.16, .2);
    const V = [cl(vx, -900, 900) * .5 + cl((s.p.lean - (s.pl ?? s.p.lean)) / dt * 2.2, -900, 900), cl(-vu, -900, 900) * .5]; s.pl = s.p.lean;
    for (const i of [0, 1]) { s.hv[i] += ((-V[i] * .02 - s.hl[i]) * 420 - s.hv[i] * 22) * dt; s.hl[i] = cl(s.hl[i] + s.hv[i] * dt, -13, 13); }
    // the camera is a person who runs along
    const e = 1 - Math.exp(-F * ct.k), tx = ct.lock ? ct.lock.x : s.x + ct.dx, ty = ct.lock ? ct.lock.y : s.wy - s.j * .45 + ct.dy; const fast = s.ride || s.fling && s.t < C.grey + .3 || s.chase ? 1 - Math.exp(-F * 11) : e;
    s.cam.x += (tx - s.cam.x) * fast; s.cam.y += (ty - s.cam.y) * fast; s.cam.z += (ct.z * (1 + .1 * s.slo) - s.cam.z) * e; s.cam.r += (ct.r - s.cam.r) * e;
    s.qkv += (-s.qk * 900 - s.qkv * 24) * dt; s.qk += s.qkv * dt;
    if (s.fr % 6 === 0) { s.hist.push({p: {...s.p}, x: s.x, up: s.up, f: s.f, hl: [...s.hl], rot: s.rot, wy: s.wy}); if (s.hist.length > 6) s.hist.shift(); }
    s.fx = s.fx.filter(f => s.t - f.t0 < f.d);
  };
  return s;
}
// ================================================================ drawing
let c, desk;
const line = (pts, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); };
const disc = (x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
function glyph(ch, w, h, col) { // baseline centre at 0,0
  c.save(); c.font = '400 400px Anton'; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  const m = c.measureText(ch), gw = m.actualBoundingBoxRight + m.actualBoundingBoxLeft, gh = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  const k = ch === '1' ? h / gh : w / gw; c.scale(k, h / gh); c.translate(-gw / 2 + m.actualBoundingBoxLeft, -m.actualBoundingBoxDescent);
  c.lineJoin = 'round'; c.strokeStyle = DARK; c.lineWidth = 14; c.strokeText(ch, 0, 0); c.fillStyle = col; c.fillText(ch, 0, 0); c.restore();
}

function ik(a, b, l1, l2, dir) {
  let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy); const m = l1 + l2 - 1;
  if (d > m) { b = [a[0] + dx / d * m, a[1] + dy / d * m]; dx = b[0] - a[0]; dy = b[1] - a[1]; d = m; } d = Math.max(d, 8);
  const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  return [[a[0] + dx / d * x - dy / d * h * dir, a[1] + dy / d * x + dx / d * h * dir], b];
}
const curve = (a, b, e) => { const h = [b[0] * 1.6 - (a[0] + e[0]) * .3, b[1] * 1.6 - (a[1] + e[1]) * .3]; return Array.from({length: 15}, (_, i) => { const u = i / 14; return [0, 1].map(k => a[k] * (1 - u) ** 2 + 2 * h[k] * u * (1 - u) + e[k] * u * u); }); };
function spark(s, ghost) {
  const p = {...s.p}, T = s.t; if (s.hide) return;
  const f = s.f || .01, sg = Math.sign(f);
  if (s.run) { // a real run: feet push the floor back under him
    const am = s.run, a = s.phase * Math.PI * 2, dir = s.tread ? 1 : Math.sign(s.vx || 1), st = 92 * am;
    const leg = q => [dir * Math.cos(q) * st, Math.max(0, Math.sin(q)) * 84 * am];
    const L = leg(a), R = leg(a + Math.PI); [p.lfx, p.lfh, p.rfx, p.rfh] = [L[0], L[1], R[0], R[1]];
    p.hy = 146 + 8 * Math.abs(Math.sin(a)); p.lean = dir * 20 * am; p.head = -dir * 6;
    if (s.zom) { p.lhx = -92; p.lhy = 92 + 24 * Math.sin(T * 40); p.rhx = 96; p.rhy = 88 - 24 * Math.sin(T * 40); }
    else { p.lhx = dir * 62 * Math.cos(a + Math.PI); p.lhy = -78; p.rhx = dir * 62 * Math.cos(a); p.rhy = -78; }
    if (s.zom) { p.lean = -9; p.lhx = -112; p.lhy = 14; p.rhx = -106; p.rhy = -12; p.head = 12; }
    if (am === .5) { p.lean = 13; p.head = 28; p.lhx = 6; p.lhy = -130; p.rhx = 24; p.rhy = -128; }
  }
  const lot = s.lotus, sit = p.hy < 60, br = Math.sin(T * 2 * Math.PI * 12 / END) * (sit ? 1 : .3);
  const sh = s.shake ? Math.sin(T * 78) * 3.5 : 0;
  const x = s.x + sh, y0 = FLOOR - s.up, hip = [x, y0 - p.hy], le = (p.lean + br * 1.5) * RAD;
  const ch = [hip[0] + Math.sin(le) * 132, hip[1] - Math.cos(le) * 132];
  const knee = sit ? (p.lfx < 0 ? -1 : 1) : sg;
  const foot = (fx, fh) => [x + fx, y0 - fh - 5];
  const L1 = ik(hip, foot(p.lfx, p.lfh), 84, 84, lot ? 1 : -knee), L2 = ik(hip, foot(p.rfx, p.rfh), 84, 84, lot ? -1 : -knee);
  const el = q => cl(q / 45, -1, 1); // elbows hang down, away from the face
  const A1 = ik(ch, [ch[0] + p.lhx, ch[1] - p.lhy], 72, 72, el(p.lhx)), A2 = ik(ch, [ch[0] + p.rhx, ch[1] - p.rhy], 72, 72, el(p.rhx));
  const ha = (p.lean * .5 + p.head) * RAD, hd = [ch[0] + Math.sin(ha) * 56 + s.hl[0], ch[1] - Math.cos(ha) * 56 + s.hl[1]];
  const sp = [(hip[0] + ch[0]) / 2 - Math.cos(le) * p.lean * .45, (hip[1] + ch[1]) / 2 - Math.sin(le) * p.lean * .45];
  const back = [curve(hip, L1[0], L1[1]), curve(hip, L2[0], L2[1]), [...curve(hip, sp, ch), hd]], arms = [curve(ch, A1[0], A1[1]), curve(ch, A2[0], A2[1])];
  if (ghost) { c.save(); c.globalAlpha = ghost[1]; [...back, ...arms].forEach(l => line(l, ghost[0], 13)); c.beginPath(); c.arc(hd[0], hd[1], 38, 0, 7); c.strokeStyle = ghost[0]; c.lineWidth = 11; c.stroke(); c.restore(); return; }
  c.save(); const py = Math.max(L1[1][1], L2[1][1], hip[1]) + 6; c.translate(x, py); c.scale((1 + .7 * s.q) * (1 + .5 * s.flat), (1 - s.q) * (1 - .86 * s.flat)); c.translate(-x, -py);
  c.save(); c.globalAlpha = .55 + .45 * s.glow; c.filter = `blur(${13 + 14 * s.glow}px)`; const gc = blend(TEAL, '#fff2a8', s.glow); [...back, ...arms].forEach(l => line(l, gc, 22 + 40 * s.glow)); disc(hd[0], hd[1], 48 + 26 * s.glow, gc); c.restore();
  back.forEach(l => line(l, DARK, 27)); back.forEach(l => line(l, TEAL, 16));
  // head
  c.save(); c.translate(hd[0], hd[1]); c.rotate(ha + s.hl[0] * .012); c.scale(f, 1);
  disc(0, 0, 50, DARK); c.beginPath(); c.arc(0, 0, 38, 0, 7); c.fillStyle = '#090e24'; c.fill(); c.strokeStyle = TEAL; c.lineWidth = 14; c.stroke();
  if (['wide', 'scream'].includes(s.mood)) { c.beginPath(); c.ellipse(10, 21, 10, 12 + 2 * Math.sin(T * 50), 0, 0, 7); c.fillStyle = '#ff5a5f'; c.fill(); }
  else line([[2, 12], [-6, 20], [6, 21], [-3, 31]], YEL, 5);
  line([[-46, 0], [6, -8]], '#1d5a50', 8);
  const blink = s.mood !== 'shut' && !['spiral', 'heart', 'happy'].includes(s.mood) && (T % 2.3) > 2.22;
  [[12, 0], [46, 1]].forEach(([ex, i]) => {
    const m = blink ? 'shut' : s.mood === 'one' ? (i ? 'dot' : 'shut') : s.mood, R = m === 'wide' ? 24 : 19;
    disc(ex, -11, R + 5, DARK); disc(ex, -11, R, '#12332f'); c.beginPath(); c.arc(ex, -11, R, 0, 7); c.strokeStyle = MINT; c.lineWidth = 5; c.stroke();
    if (m === 'shut') line([[ex - 9, -10], [ex, -6], [ex + 9, -10]], MINT, 5);
    else if (m === 'heart') { c.save(); c.translate(ex, -9); c.scale(.36, .36); c.beginPath(); c.moveTo(0, 30); c.bezierCurveTo(-56, -8, -28, -46, 0, -20); c.bezierCurveTo(28, -46, 56, -8, 0, 30); c.fillStyle = '#ff5fa2'; c.fill(); c.restore(); }
    else if (m === 'spiral') { c.beginPath(); for (let q = 0; q <= 40; q++) { const a = q * .34 + T * 2 * Math.PI * 12 / END, r = q * .42; c.lineTo(ex + Math.cos(a) * r, -11 + Math.sin(a) * r); } c.strokeStyle = '#ff8fc4'; c.lineWidth = 4.5; c.stroke(); }
    else if (m === 'happy') line([[ex - 9, -7], [ex, -16], [ex + 9, -7]], MINT, 5);
    else { disc(ex + 5, -11 - (m === 'wide' ? 4 : 0), m === 'wide' ? 5 : 7, '#fff'); if (m === 'half') { c.save(); c.beginPath(); c.arc(ex, -11, R - 2, 0, 7); c.clip(); c.fillStyle = TEAL; c.fillRect(ex - 30, -45, 60, 34); c.restore(); } if (m === 'mad') line([[ex - 16, -24 + 11 * i * 0 + (i ? 9 : 2)], [ex + 16, -24 + (i ? -2 : 9)]], MINT, 7); }
  });
  c.restore();
  arms.forEach(l => { line(l, DARK, 27); line(l, TEAL, 16); });
  c.restore(); s.hd = hd;
}


const rnd = (k, j) => { const v = Math.sin(k * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
const wob = (s, n, a = 0) => Math.sin(s.t * 2 * Math.PI * n / END + a); // fits the loop exactly
const heart = () => { c.beginPath(); c.moveTo(0, 30); c.bezierCurveTo(-56, -8, -28, -46, 0, -20); c.bezierCurveTo(28, -46, 56, -8, 0, 30); c.closePath(); };
const outl = (w, fill) => { c.strokeStyle = DARK; c.lineWidth = w; c.lineJoin = 'round'; c.stroke(); c.fillStyle = fill; c.fill(); };
function ibeam(s, col, face = 1) { // the letter I: a text cursor with a good heart. origin: bottom centre
  const k = s.k, w = 23, h = LH; c.beginPath();
  c.moveTo(-48, 0); c.lineTo(48, 0); c.lineTo(48, -28); c.lineTo(w, -34); c.lineTo(w, -h + 34); c.lineTo(48, -h + 28); c.lineTo(48, -h); c.lineTo(-48, -h); c.lineTo(-48, -h + 28); c.lineTo(-w, -h + 34); c.lineTo(-w, -34); c.lineTo(-48, -28); c.closePath(); outl(14, col);
  if (!face || k.ap < .03) return;
  for (const e of [-1, 1]) { c.save(); c.translate(e * 23, -152); c.scale(1, cl(k.ap, .05, 1.2)); disc(0, 0, 30, DARK); disc(0, 0, 24, '#fff');
    if (k.joy) { disc(0, 0, 24, col); c.beginPath(); c.arc(0, 6, 13, Math.PI, 0); c.strokeStyle = DARK; c.lineWidth = 7; c.lineCap = 'round'; c.stroke(); }
    else { const blink = (s.t % 1.9) > 1.82; if (blink) { disc(0, 0, 24, col); line([[-12, 0], [12, 0]], DARK, 6); } else { disc(k.gx * 9, k.gy * 9, 12, DARK); disc(k.gx * 9 + 4, k.gy * 9 - 4, 4, '#fff'); if (k.mad) { c.beginPath(); c.arc(0, 0, 25, 0, 7); c.clip(); c.rotate(-e * 20 * RAD); c.fillStyle = col; c.fillRect(-40, -50, 80, 42); line([[-40, -8], [40, -8]], DARK, 7); } } } c.restore(); }
  c.beginPath(); if (k.o) c.ellipse(0, -100, 9, 13, 0, 0, 7); else c.arc(0, -112, 13, .2, Math.PI - .2); c.strokeStyle = DARK; c.lineWidth = 7; c.lineCap = 'round'; c.stroke(); if (k.o) { c.fillStyle = DARK; c.fill(); }
}
function semicolon(z, col = LIME) { c.save(); c.scale(z, z); for (const [w, q] of [[16, DARK], [0, col]]) { if (w) { c.strokeStyle = q; c.lineWidth = w; c.lineJoin = 'round'; } c.fillStyle = q; c.beginPath(); c.arc(0, -13, 7.5, 0, 7); w ? c.stroke() : c.fill(); c.beginPath(); c.moveTo(-7.5, 5); c.lineTo(7.5, 5); c.lineTo(7, 14); c.lineTo(-2, 27); c.lineTo(-8, 24); c.lineTo(-3, 14); c.lineTo(-7.5, 14); c.closePath(); w ? c.stroke() : c.fill(); } c.restore(); }
function bug(s, b, small = 0) { // one missing semicolon with legs
  const r = b.r, T = s.t, q = cl(b.sq, .55, 1.6), g = cl((r - 60) / 80), wk = b.walk ? Math.sin(T * (b.walk > 1 ? 70 : 44) + (b.i || 0)) : 0;
  c.save(); c.translate(b.x, TOPY - b.y - (b.walk ? 3 * Math.abs(wk) : 0)); c.scale(1 / Math.sqrt(q), q); c.translate(0, -r * 1.12); c.rotate((b.rot || 0) * RAD); if (g > .5) c.translate(2 * Math.sin(T * 46), 0);
  for (const e of [-1, 1]) for (let n = 0; n < 3; n++) { const a = (.15 + n * .36), K = [e * r * (1.22 - n * .16), r * (-.1 + n * .42)], F = [e * r * (1.3 - n * .3) + wk * (n % 2 ? 1 : -1) * r * .14, r * 1.1]; const pts = [[e * r * .7, r * a], K, F]; line(pts, DARK, r * .2 + 9); line(pts, '#5b35b8', r * .2); }
  for (const e of [-1, 1]) { const w = Math.sin(T * 9 + e) * r * .05, pts = curve([e * r * .3, -r * .85], [e * r * .4, -r * 1.35], [e * r * .72 + w, -r * 1.5]); line(pts, DARK, r * .1 + 8); line(pts, '#5b35b8', r * .1); disc(pts[14][0], pts[14][1], r * .13 + 4, DARK); disc(pts[14][0], pts[14][1], r * .13, LIME); }
  const gr = c.createRadialGradient(-r * .3, -r * .4, r * .1, 0, 0, r * 1.05); gr.addColorStop(0, '#b591ff'); gr.addColorStop(.6, '#8352ee'); gr.addColorStop(1, '#5b2fc0'); disc(0, 0, r + 6, DARK); disc(0, 0, r, gr);
  if (!small) { c.save(); c.beginPath(); c.arc(0, 0, r, 0, 7); c.clip(); for (const [x, y, z] of [[-.78, .1, .17], [.78, .02, .2], [-.6, .62, .13], [.66, .6, .15], [0, -.9, .16]]) disc(x * r, y * r, z * r, 'rgba(60,20,140,.55)'); c.restore(); }
  if (b.bulge) { c.save(); c.translate(0, r * .45); c.scale(r / 330, r / 330); c.translate(0, 90); ibeam(s, LIME, 0); c.restore(); }
  if (b.xray) { const p = 1 + .12 * Math.sin(T * 16); c.save(); c.globalAlpha = .5; c.filter = 'blur(14px)'; disc(0, r * .38, r * .5 * p, LIME); c.restore(); disc(0, r * .38, r * .42, '#24104f'); c.save(); c.translate(0, r * .34); semicolon(r / 60 * p); c.restore(); }
  const my = r * mix(.42, .5, g), mh = r * .42 * cl(b.mouth || 0, 0, 1.3);
  if (b.mouth > .05) { c.save(); c.beginPath(); c.ellipse(0, my, r * .66, mh, 0, 0, 7); c.fillStyle = '#230339'; c.fill(); c.strokeStyle = DARK; c.lineWidth = 5 + 4 * g; c.stroke(); c.clip(); c.beginPath(); c.ellipse(0, my + mh * .75, r * .4, mh * .5, 0, 0, 7); c.fillStyle = '#ff8fd0'; c.fill(); for (let n = -3; n <= 3; n++) for (const e of [-1, 1]) { const x = n * r * .2, y = my + e * mh * Math.sqrt(Math.max(0, 1 - (x / (r * .66)) ** 2)); c.beginPath(); c.moveTo(x - r * .1, y + e * 6); c.lineTo(x, y - e * r * .17); c.lineTo(x + r * .1, y + e * 6); c.fillStyle = '#fff'; c.fill(); } c.restore(); }
  else if (!b.xray) { c.beginPath(); if (b.sad) c.arc(0, r * .62, r * .2, Math.PI + .3, -.3); else c.arc(0, r * .28, r * .26, .2, Math.PI - .2); c.strokeStyle = DARK; c.lineWidth = 5; c.lineCap = 'round'; c.stroke(); if (!b.sad) { c.beginPath(); c.moveTo(r * .06, r * .5); c.lineTo(r * .16, r * .72); c.lineTo(r * .24, r * .46); c.fillStyle = '#fff'; c.fill(); } }
  const er = r * mix(.36, .28, g), ex = r * mix(.4, .36, g), ey = -r * mix(.3, .36, g);
  for (const e of [-1, 1]) { c.save(); c.translate(e * ex, ey); disc(0, 0, er + 5, DARK);
    if (b.joy) { disc(0, 0, er, '#9b6bff'); c.beginPath(); c.arc(0, er * .3, er * .55, Math.PI, 0); c.strokeStyle = DARK; c.lineWidth = 5 + 3 * g; c.lineCap = 'round'; c.stroke(); }
    else { disc(0, 0, er, '#fff'); disc(-er * .3, b.sad ? -er * .1 : er * .1, er * (b.sad ? .62 : .46), DARK); disc(-er * .1, -er * .22, er * .2, '#fff'); if (b.mad) { c.beginPath(); c.arc(0, 0, er + 1, 0, 7); c.clip(); c.rotate(-e * 20 * RAD); c.fillStyle = '#5b2fc0'; c.fillRect(-90, -120, 180, 120 - er * .3); line([[-90, -er * .3], [90, -er * .3]], DARK, 8); } } c.restore(); }
  if (b.hat) { c.translate(0, -r * .95); c.rotate(.12); c.beginPath(); c.moveTo(-26, 0); c.lineTo(0, -62); c.lineTo(26, 0); c.closePath(); outl(11, '#ff5fa2'); line([[-14, -18], [13, -26]], YEL, 6); disc(0, -64, 13, DARK); disc(0, -64, 9, YEL); }
  c.restore();
}
function mono(ch, x, y, col, z = 52) { c.font = `700 ${z}px "Liberation Mono"`; c.fillStyle = col; c.fillText(ch, x, y); }
function effects(s) {
  for (const e of s.fx) {
    const u = (s.t - e.t0) / e.d, h = s.hd || [HOME, 500], hx = h[0], hy = h[1], pop = E.back(cl(u * e.d / .13)) * (1 - E.in(cl((u - .8) / .2)));
    c.save();
    if (e.kind === 'burst') { const R = e.r || 78; c.translate(e.x, e.y); for (let k = 0; k < 11; k++) { const a = (k * 360 / 11 + 11) * RAD, q = R * (.8 + .5 * ((k * 5 % 3) / 2)), a0 = q * (.5 + .8 * E.out(u)), l = q * .75 * (1 - u), w = q * .15 * (1 - u); c.beginPath(); c.moveTo(Math.cos(a) * a0 - Math.sin(a) * w, Math.sin(a) * a0 + Math.cos(a) * w); c.lineTo(Math.cos(a) * (a0 + l), Math.sin(a) * (a0 + l)); c.lineTo(Math.cos(a) * a0 + Math.sin(a) * w, Math.sin(a) * a0 - Math.cos(a) * w); c.fillStyle = '#fff'; c.fill(); } }
    if (e.kind === 'dust') for (let k = 0; k < 4; k++) { c.globalAlpha = .5 * (1 - u); disc(e.x + e.n * (20 + (40 + k * 34) * E.out(u)), (e.y || TOPY) - 8 - (k % 2) * 22 * u, 20 * (1 - u * .4), '#8b98d8'); }
    if (e.kind === 'mark') { c.translate(hx + 60, hy - 100); c.scale(pop, pop); c.rotate((8 + 7 * Math.sin(s.t * 18)) * RAD); c.font = '400 118px Anton'; c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = DARK; c.lineWidth = 16; c.strokeText(e.ch, 0, 20); c.fillStyle = YEL; c.fillText(e.ch, 0, 20); }
    if (e.kind === 'sweat') for (let k = 0; k < 4; k++) { const q = (s.t * 2.6 + k * .27) % 1, sd = k % 2 ? 1 : -1; c.save(); c.translate(hx + sd * (52 + 46 * q), hy - 34 - 44 * q + 60 * q * q); c.rotate(sd * .7); c.globalAlpha = 1 - q; c.beginPath(); c.moveTo(0, -17); c.quadraticCurveTo(13, 4, 0, 11); c.quadraticCurveTo(-13, 4, 0, -17); c.strokeStyle = DARK; c.lineWidth = 7; c.stroke(); c.fillStyle = '#e4f5ff'; c.fill(); c.restore(); }
    if (e.kind === 'confetti') for (let k = 0; k < e.n; k++) {
      const sd = k % 2 ? 1 : -1, q = u * e.d, vx = -sd * (120 + 620 * rnd(k, 1)), vy = -(900 + 900 * rnd(k, 2)), dr = 1.5, x = (sd > 0 ? SW + 10 : -10) + vx * (1 - Math.exp(-dr * q)) / dr * 1.35 + 24 * Math.sin(q * 6 + k), y = FLOOR - 120 + vy * (1 - Math.exp(-dr * q)) / dr + 324 * q * q;
      if (y > FLOOR + 10) continue; c.save(); c.globalAlpha = 1 - E.in(cl((u - .8) / .2)); c.translate(x, y); c.rotate(q * (4 + 8 * rnd(k, 3)) + k); c.scale(1, Math.cos(q * (9 + 6 * rnd(k, 4)) + k)); c.fillStyle = ['#ff5fa2', YEL, TEAL, '#7c6cf5', '#fff', '#ff8a2b'][k % 6]; c.fillRect(-13, -8, 26, 16); c.restore(); }
    if (e.kind === 'wind') for (let k = 0; k < 9; k++) { const x = mix(700, -200, cl(u * 1.4 - k * .04)), y = 330 + k * 44; c.globalAlpha = .7 * (1 - u); line([[x, y], [x + 130, y + 8 * Math.sin(k)]], '#ffd0e8', 8); }
    if (e.kind === 'glass') for (let k = 0; k < 26; k++) { const q = u * e.d, a = rnd(k, 1) * 6.283, v = 260 + 760 * rnd(k, 2), g = (1 - Math.exp(-3 * q)) / 3, x = e.x + Math.cos(a) * v * g, y = e.y + Math.sin(a) * v * g + 520 * q * q, z = 12 + 22 * rnd(k, 3); c.save(); c.globalAlpha = 1 - E.in(u); c.translate(x, y); c.rotate(a + q * (6 * rnd(k, 4) - 3) * 3); c.beginPath(); c.moveTo(-z, z * .6); c.lineTo(z * .2, -z); c.lineTo(z, z * .4); c.closePath(); c.strokeStyle = DARK; c.lineWidth = 6; c.lineJoin = 'round'; c.stroke(); c.fillStyle = k % 3 ? '#d8f3ff' : '#8fdcff'; c.fill(); c.restore(); }
    if (e.kind === 'shout') { const k = (e.s || 1) * pop; c.translate(e.x + 3 * Math.sin(s.t * 70), e.y); c.rotate(-.05); c.scale(k, k); c.font = '400 128px Anton'; c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = DARK; c.lineWidth = 24; c.strokeText(e.ch, 0, 0); c.fillStyle = e.c; c.fillText(e.ch, 0, 0); }
    if (e.kind === 'heart') { c.translate(e.x, e.y - 60 * u); c.scale(pop * 1.5, pop * 1.5); heart(); c.strokeStyle = DARK; c.lineWidth = 11; c.stroke(); c.fillStyle = '#ff5fa2'; c.fill(); }
    if (e.kind === 'bone') { const q = u * e.d; c.globalAlpha = 1 - E.in(u); c.translate(e.x - 330 * q, e.y - 700 * q + 1300 * q * q); c.rotate(-q * 9); for (const [w, col] of [[20, DARK], [9, '#fff']]) { line([[-60, 0], [60, 0]], col, w); for (const x of [-34, -10, 14]) line([[x, -22 + Math.abs(x) * .3], [x - 6, 22 - Math.abs(x) * .3]], col, w); line([[60, 0], [82, -20]], col, w); line([[60, 0], [82, 20]], col, w); } disc(-72, 0, 24, DARK); disc(-72, 0, 18, '#fff'); disc(-76, -4, 5, DARK); }
    if (e.kind === 'slash') for (let k = 0; k < 4; k++) { const q = cl(u * 2.2 - k * .16), a = [-.7, .5, -1.2, .1][k]; if (!q) continue; c.save(); c.translate(715, 580); c.rotate(a); c.globalAlpha = 1 - u; const L = 330 * E.out(q); c.beginPath(); c.moveTo(-L, 0); c.quadraticCurveTo(0, -26, L, 0); c.quadraticCurveTo(0, 26, -L, 0); c.shadowColor = LIME; c.shadowBlur = 26; c.fillStyle = '#fff'; c.fill(); c.restore(); }
    if (e.kind === 'ring') { c.globalAlpha = 1 - u; c.beginPath(); c.arc(e.x, e.y, 90 + 560 * E.out(u), 0, 7); c.strokeStyle = '#fff'; c.lineWidth = 34 * (1 - u); c.stroke(); }
    c.restore();
  }
}
function pencil(tx, ty, ang, sh = 1) { // tip at tx,ty; body goes along ang
  const L = 690, R = 19; c.save(); c.save(); c.translate(tx + 16 * sh, ty + 24 * sh); c.rotate(ang); c.filter = `blur(${9 + 5 * sh}px)`; c.fillStyle = 'rgba(20,14,8,.42)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(64, -R); c.lineTo(L, -R); c.lineTo(L, R); c.lineTo(64, R); c.fill(); c.restore();
  c.translate(tx, ty); c.rotate(ang); const g = c.createLinearGradient(0, -R, 0, R), flip = Math.cos(ang) < 0; [[0, '#fff'], [.35, '#f4f4f6'], [.75, '#c9c9cf'], [1, '#9c9ca4']].forEach(([o, k]) => g.addColorStop(flip ? 1 - o : o, k));
  c.fillStyle = '#55565c'; c.beginPath(); c.moveTo(0, 0); c.lineTo(27, -8); c.lineTo(27, 8); c.fill(); c.fillStyle = g; c.beginPath(); c.moveTo(25, -8); c.lineTo(62, -R); c.lineTo(L - 16, -R); c.quadraticCurveTo(L, -R, L, 0); c.quadraticCurveTo(L, R, L - 16, R); c.lineTo(62, R); c.lineTo(25, 8); c.closePath(); c.fill(); c.strokeStyle = 'rgba(90,90,100,.35)'; c.lineWidth = 1.5; for (const x of [62, L - 112]) { c.beginPath(); c.moveTo(x, -R); c.lineTo(x, R); c.stroke(); } c.restore();
}
const toPage = (x, y) => [51 + .9987 * x + .0252 * y, 335 - .0517 * x + .9997 * y];
// Rounded outline of the tablet, inset by m pixels (edges measured on the desk picture).
function glass(m, r) {
  const Lx = y => 29 + (y - 420) * .0271 + m, Rx = y => 1011 + (y - 420) * .0381 - m, Ty = x => 308 - (x - 150) * .0563 + m, By = x => 1738 - (x - 150) * .0588 - m;
  const q = [[Lx(313 + m), Ty(27 + m)], [Rx(262 + m), Ty(1007)], [Rx(1690), By(1058)], [Lx(1740), By(64)]];
  c.beginPath(); c.moveTo((q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2); for (const i of [1, 2, 3, 0]) c.arcTo(...q[i], ...q[(i + 1) % 4], r); c.closePath();
}const MINT0 = '#9ff0e6', VX = 540, VY = 1000;
const inkCol = ch => ch === ';' ? LIME : /[(){}.=+\/]/.test(ch) ? '#ffcf5c' : /[0-9]/.test(ch) ? '#ff9f6b' : '#eef2ff';
function keycap(s, q) { // one key of the road; its top is the ground
  const u = E.back(cl((s.t - q.t0) / .12)); if (s.t < q.t0) return; let y = q.y + 9 * q.dn, a = 1, z = u, x = q.x, r = q.r;
  if (q.te < 1e8) { const v = (s.t - q.te) / .3; if (v >= 1) return; z = 1 - v; x += 60 * v; y -= 130 * Math.sin(Math.PI * v); r += v * 5; }
  if (q.set === 'R' && s.ring) { const v = s.t - s.ring; if (v > 1.8) return; const n = q.i, A = q.a; x += Math.sin(A) * 700 * v * (.5 + rnd(n, 1)); y += Math.cos(A) * 500 * v * (.5 + rnd(n, 2)) + 900 * v * v; r += v * 9 * (rnd(n, 3) - .5); a = 1 - cl((v - 1) / .8); }
  if (q.ch === ' ' && q.set !== 'D' && 0) return;
  c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(r); c.scale(z, z); const g = q.set === 'D' ? s.grey : 0, bad = q.set === 'R';
  c.beginPath(); c.roundRect(-36, 2, 72, 84, 14); c.fillStyle = DARK; c.fill(); c.beginPath(); c.roundRect(-32, 6, 64, 76, 11); c.fillStyle = g ? '#30343f' : bad ? '#5a2450' : '#26326e'; c.fill(); c.beginPath(); c.roundRect(-32, 6, 64, 62, 11); c.fillStyle = g ? '#4a4f5c' : bad ? '#8a3a78' : q.dn > .3 ? '#5b74e8' : '#3b4b9e'; c.fill();
  if (q.ch !== ' ') { c.font = '700 48px "Liberation Mono"'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = g ? '#8c92a0' : q.set === 'D' && s.grey === 0 ? '#9ff0a8' : inkCol(q.ch); c.fillText(q.ch, 0, 53); } c.restore();
}
function city(s) { // towers of code, far away
  const L = s.lit; if (L < .01) return; for (const [p, h0, al] of [[.18, 520, .35], [.36, 380, .6]]) {
    const W0 = 230 / (p * 2.4), z = mix(1, s.cam.z, .5), ox = s.cam.x * p, base = VY + 330 - (s.cam.y + 250) * p * .8; c.save(); c.translate(VX, 0); c.scale(z, 1); c.translate(-VX, 0);
    for (let i = Math.floor((ox - 900) / W0); i < (ox + 2000) / W0; i++) { const x = i * W0 - ox, h = h0 * (.5 + rnd(i, p * 100)), w = W0 * .74; if (base - h > H + 50 || base < -2400) continue; c.globalAlpha = L * al; c.fillStyle = blend(blend('#2b3c94', '#5d3f9c', p * 2), '#3a3d47', s.grey); c.fillRect(x, base - h, w, 2600);
      for (let j = 0; j < Math.min(16, h / 38 + 8); j++) { const y = base - h + 24 + j * 38; if (y < -20 || y > H) continue; const n = rnd(i * 7 + j, p * 50); c.globalAlpha = L * al * (.35 + .35 * n); c.fillStyle = s.grey > .5 ? '#6a6f7c' : [LIME, '#ff7fb6', '#ffcf5c', '#6fb7ff'][Math.floor(n * 4)]; c.fillRect(x + 16 + (j % 3) * 14, y, (w - 60) * (.25 + .7 * rnd(j, i)), 11); } }
    c.restore(); }
  c.globalAlpha = 1;
}
function butterfly(s, x, y, z) { // the same animal, finished
  const T = s.t, fl = .35 + .65 * Math.abs(Math.cos(T * 7.5)), dip = bfDip(s); c.save(); c.translate(x, y + dip + 10 * Math.sin(T * 7.5)); c.scale(z, z);
  c.save(); c.globalAlpha *= .5; c.shadowColor = '#ffd9f0'; c.shadowBlur = 60; disc(0, 0, 90, 'rgba(255,190,240,.35)'); c.restore();
  for (const e of [-1, 1]) { c.save(); c.scale(e * fl, 1);
    const w2 = () => { c.beginPath(); c.moveTo(20, 20); c.bezierCurveTo(130, 10, 270, 70, 240, 170); c.bezierCurveTo(215, 260, 90, 230, 20, 60); c.closePath(); }, w1 = () => { c.beginPath(); c.moveTo(20, -10); c.bezierCurveTo(60, -190, 260, -300, 340, -210); c.bezierCurveTo(400, -120, 270, 30, 20, 30); c.closePath(); };
    for (const [w, a, b] of [[w2, '#ff8fd0', '#ffd23f'], [w1, '#a8f04c', '#38c8ff']]) { w(); const g = c.createLinearGradient(20, 0, 330, -60); g.addColorStop(0, '#8352ee'); g.addColorStop(.45, a); g.addColorStop(1, b); outl(16, g); }
    c.textAlign = 'center'; c.globalAlpha *= .85; for (const [ch, X, Y, S] of [['{', 210, -120, 110], [';', 290, -150, 90], ['}', 150, 150, 80]]) { c.save(); c.translate(X, Y); c.scale(e, 1); c.font = `700 ${S}px "Liberation Mono"`; c.fillStyle = 'rgba(255,255,255,.9)'; c.fillText(ch, 0, 30); c.restore(); } c.restore(); }
  c.beginPath(); c.ellipse(0, 40, 44, 104, 0, 0, 7); outl(14, '#7b48e0'); for (const q of [20, 60, 100]) line([[-30, q + 14], [30, q + 14]], '#5b2fc0', 9);
  c.restore(); bug(s, {x, y: TOPY - (y + dip + 10 * Math.sin(T * 7.5)) - 14 * z, r: 62 * z, sq: 1, joy: 1, mouth: 0}, 1);
}
const bfDip = s => s.bf.dip ? 46 * Math.exp(-(s.t - s.bf.dip) * 5) * Math.sin((s.t - s.bf.dip) * 14) : 0;
function eyesInDark(s) { const e = s.eyes; if (e < .02) return; const [x, y] = s.soft ? s.eye : [s.b.x, s.b.wy - 250]; for (const k of [-1, 1]) { c.save(); c.translate(x + k * 66, y); c.scale(1, e); disc(0, 0, 46, s.soft ? '#ffe9fb' : '#fff'); disc(s.soft ? -14 : 14, 4, s.soft ? 25 : 17, '#12061f'); disc(s.soft ? -6 : 18, -5, 8, '#fff'); if (!s.soft) { c.rotate(k * -20 * RAD * -1); c.rotate(-k * 40 * RAD); c.fillStyle = '#03040c'; c.fillRect(-70, -90, 140, 72); } c.restore(); } }
function cur(s) { const k = s.k; if (!k.on) return; const q = cl(k.sq, .55, 1.6), on = s.tab ? .72 + .28 * wob(s, 60) : 1; c.save(); c.translate(k.x, k.y); c.scale(k.z / Math.sqrt(q), k.z * q); c.translate(0, -115); c.rotate(k.r * RAD); c.translate(0, 115); c.save(); c.globalAlpha = (1 - k.dim) * .8 * on; c.shadowColor = LIME; c.shadowBlur = 70 * k.z; ibeam(s, LIME, 0); c.restore(); ibeam(s, blend(blend(LIME, '#26351a', k.dim), '#ffffff', s.tab ? .35 * (1 - on) * 3 : 0)); c.restore(); }
function hero(s, ghost) { const G = [TEAL, MINT, YEL], g = Math.max(s.grey, s.dimSpark ? .0 : 0); if (g > .01) { TEAL = blend(G[0], '#8b909c', g); MINT = blend(G[1], '#c9ccd4', g); YEL = blend(G[2], '#a9adb8', g); } c.save(); if (s.sh !== 1 || s.sr) { c.translate(LX[I], 713); c.rotate(s.sr * RAD); c.scale(s.sh, s.sh); c.translate(-LX[I], -713); } if (s.rot) { const px = s.x, py = s.wy - s.j - (s.ra === null ? 150 : 0); c.translate(px, py); c.rotate(s.rot); c.translate(-px, -py); } spark(s, ghost); c.restore(); [TEAL, MINT, YEL] = G; }
function world(s, C) {
  const {x: cx, y: cy, z, r} = s.cam, L = s.lit; c.setTransform(1, 0, 0, 1, 0, 0);
  const sk = c.createLinearGradient(0, 0, 0, H), up = cl((-cy - 900) / 2600); sk.addColorStop(0, blend(blend(blend('#04050d', '#101a4a', L), '#3b2a86', up * L), '#1a0b33', s.slo)); sk.addColorStop(1, blend(blend(blend('#04050d', '#3a2a7a', L), '#ff9fc8', up * L * .75), '#3a1650', s.slo)); if (s.grey > .01) { c.fillStyle = '#17191f'; c.fillRect(0, 0, W, H); c.globalAlpha = 1 - .85 * s.grey; } c.fillStyle = sk; c.fillRect(0, 0, W, H); c.globalAlpha = 1;
  for (let i = 0; i < 46; i++) { const p = .06 + .05 * (i % 3), X = (((i * 211 - cx * p) % 1160) + 1160) % 1160 - 40, Y = (((i * 137 - cy * p) % 2000) + 2000) % 2000 - 40; c.globalAlpha = (.12 + .5 * L) * (.5 + .5 * Math.sin(s.t * 2 + i)); disc(X, Y, 2.4 + (i % 3), '#c4ceff'); } c.globalAlpha = 1;
  city(s);
  c.save(); c.translate(VX, VY + cl(s.qk, -34, 34)); c.rotate(r * RAD); c.scale(z, z); c.translate(-cx, -cy);
  if (up > .2 || s.ride) for (let i = 0; i < 26; i++) { const X = RX - 900 + rnd(i, 3) * 1900, Y = -700 - rnd(i, 4) * 3000; c.globalAlpha = .5; c.save(); c.translate(X, Y); c.scale(1 + rnd(i, 6), 1); for (const [a, b, q] of [[-60, 0, 40], [0, -16, 56], [64, 0, 42]]) disc(a, b, q, '#e9dcff'); c.restore(); } c.globalAlpha = 1;
  if (s.ride || s.white > .01 && !s.tab) { const y = -4300; c.save(); c.translate(RX - 300, y); c.shadowColor = '#fff'; c.shadowBlur = 120; c.beginPath(); c.roundRect(-330, -480, 660, 960, 60); c.fillStyle = '#fff'; c.fill(); c.restore(); }
  const vw = 640 / z + 80, vh = 1100 / z + 100; for (const q of s.keys) if (Math.abs(q.x - cx) < vw + 400 && Math.abs(q.y - cy) < vh + 500) keycap(s, q);
  const beast = () => { if (!s.b.on || (s.t > C.dark - .2 && s.t < C.roar)) return; const b = s.b; c.save(); if (b.pr) { c.translate(b.x, b.wy); c.rotate(b.pr); c.translate(-b.x, -b.wy); } if (s.grey > .01) { bug(s, {...b, y: TOPY - b.wy}); } else bug(s, {...b, y: TOPY - b.wy}); c.restore(); };
  beast(); if (s.b.say && s.b.on) { const b = s.b, a = cl((s.t - C.mouth - .15) / .3); c.save(); c.globalAlpha = a; c.translate(b.x, b.wy - b.r * .64); c.scale(b.r / 235, b.r / 235); c.shadowColor = LIME; c.shadowBlur = 20; c.textAlign = 'left'; mono('let me fly', -134, 14, '#f3ffe0', 42); c.shadowBlur = 0; if ((s.t * 3) % 1 < .6) { c.strokeStyle = RED; c.lineWidth = 5; c.setLineDash([8, 6]); c.strokeRect(120, -24, 30, 52); } c.restore(); }
  for (const q of s.bits) { const v = s.t - q.t0; if (v > 9) continue; const a = rnd(q.n, 1) * 6.283, d = (420 + 900 * rnd(q.n, 2)) * (1 - Math.exp(-1.7 * v)), X = q.x + Math.cos(a) * d + 30 * Math.sin(v * 2 + q.n), Y = q.y + Math.sin(a) * d * .9 - 150 * v - (s.ride ? 0 : 0); c.save(); c.globalAlpha = .95 * (1 - cl((v - 6) / 3)); c.translate(X, Y); c.rotate(Math.sin(v * 2 + q.n) * .6); c.font = `400 ${60 + 50 * rnd(q.n, 4)}px Anton`; c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = DARK; c.lineWidth = 12; const ch = 'letthrligun();x+=1'[q.n % 18]; c.strokeText(ch, 0, 0); c.fillStyle = [LIME, '#ff8fd0', YEL, '#6fd0ff', '#fff'][q.n % 5]; c.fillText(ch, 0, 0); c.restore(); }
  if (s.bf.on && !s.bf.page) butterfly(s, s.bf.x, s.bf.y, s.bf.z);
  if (s.k.mode !== 'hug') cur(s);
  if (s.slo > .05 && !s.ra) s.hist.slice(0, -1).forEach((h, i) => { const o = {...s, ...h, shake: 0, j: 0}; hero(o, [i % 2 ? '#39d0ff' : '#ff4fa3', s.slo * (.1 + .07 * i)]); });
  // darkness, with one lamp
  const cover = a => { if (a < .01) return; const k = s.k, R = mix(60, 620, s.lamp * (1 - k.dim * .8)), X = k.on ? k.x : s.x, Y = (k.on ? k.y : s.wy) - 120, g = c.createRadialGradient(X, Y, R * .12, X, Y, R + 60); g.addColorStop(0, `rgba(3,4,12,${a * (1 - .95 * s.lamp)})`); g.addColorStop(1, `rgba(3,4,12,${a})`); c.fillStyle = g; c.fillRect(cx - 3000, cy - 3500, 6000, 7000); };
  if (s.dark > .01 && s.t < C.light + 1) { cover(s.dark * .97); hero(s); if (s.k.ap > .5 && s.k.dim > .3) cur({...s, k: {...s.k, dim: .6}}); } else { hero(s); if (s.k.mode === 'hug') cur(s); if (s.dark > .01) { const a = s.dark; if (a > .75) { cover(a * .97); hero(s); } else { const g = c.createRadialGradient(s.x + 60, s.wy - 200, 160, s.x + 60, s.wy - 200, 900); g.addColorStop(0, 'rgba(3,4,12,0)'); g.addColorStop(1, `rgba(3,4,12,${a})`); c.fillStyle = g; c.fillRect(cx - 3000, cy - 3500, 6000, 7000); } } }
  if (s.front !== null) { const x = s.front, g = c.createLinearGradient(x - (s.chase ? 700 : 260), 0, x + (s.chase ? -120 : 90), 0); g.addColorStop(0, 'rgba(3,4,12,.985)'); g.addColorStop(1, 'rgba(3,4,12,0)'); c.fillStyle = g; c.fillRect(cx - 3000, cy - 3500, x + 100 - cx + 3000, 7000); if (!s.chase && s.b.on && s.t > C.roar) beast(); if (s.chase) beast(); }
  eyesInDark(s); effects(s); for (const e of s.fx) if (e.kind === 'tear') { const u = (s.t - e.t0) / e.d, b = s.b; c.save(); c.translate(b.x - b.r * .4, b.wy - b.r * 1.3 + b.r * .9 * u * u); c.globalAlpha = 1 - cl((u - .8) / .2); c.scale(1.6, 1.6); c.beginPath(); c.moveTo(0, -20); c.quadraticCurveTo(15, 4, 0, 13); c.quadraticCurveTo(-15, 4, 0, -20); outl(7, '#aedcff'); c.restore(); }
  c.restore();
}
function tablet(s, C) {
  const p0 = toPage(LX[I], 713), Z = s.Z; c.setTransform(1, 0, 0, 1, 0, 0); c.save(); c.translate(...p0); c.scale(Z, Z); c.rotate((Z - 1) * .006); c.translate(-p0[0], -p0[1]);
  c.drawImage(desk, 0, 0, W, H); c.fillStyle = '#07080b'; glass(-2, 58); c.fill(); c.save(); glass(24, 36); c.clip(); c.save(); c.transform(.9987, -.0517, .0252, .9997, 51, 335);
  const sk = c.createLinearGradient(0, 0, 0, FLOOR); sk.addColorStop(0, '#0a0f26'); sk.addColorStop(1, '#121a40'); c.fillStyle = sk; c.fillRect(-20, -20, SW + 60, SH + 60); for (let i = 0; i < 16; i++) disc((i * 211 + 60) % SW, (i * 97 + 40) % 520 + 30, 2 + (i % 3) + wob(s, 12, i) * .8, '#8794d8');
  c.save(); c.translate(0, cl(s.qk, -28, 28)); c.fillStyle = '#161e46'; c.fillRect(-200, FLOOR, SW + 400, 900); c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(-200, FLOOR, SW + 400, 3);
  c.save(); c.setLineDash([14, 13]); c.strokeStyle = 'rgba(160,175,240,.5)'; c.lineWidth = 5; c.beginPath(); c.roundRect(LX[I] - 45, FLOOR - LH + 5, 90, LH - 10, 14); c.stroke(); c.restore(); for (const i of [0, 1, 2, 4, 5]) { c.save(); c.translate(LX[i], FLOOR); glyph(WORD[i], LW[i], LH, '#7f8cc8'); c.restore(); }
  hero(s); cur({...s, k: {...s.k, y: s.k.y + 9 * wob(s, 24)}}); effects(s);
  c.font = '700 60px "Liberation Sans"'; c.textBaseline = 'alphabetic'; c.textAlign = 'left'; const cap = [['SPARK ', '#fff'], ['vs. ', TEAL], ['CODING', LIME]]; let x = SW / 2 - cap.reduce((a, q) => a + c.measureText(q[0]).width, 0) / 2; for (const [t, col] of cap) { c.fillStyle = col; c.fillText(t, x, FLOOR + 116); x += c.measureText(t).width; }
  if (s.line) { const u = E.back(cl((s.t - s.lineAt) / .16)); c.save(); c.translate(SW / 2, FLOOR + 232); c.scale(mix(.6, 1, u), mix(.6, 1, u)); c.textAlign = 'center'; c.font = '400 88px Anton'; c.fillStyle = '#ff5a70'; c.fillText(s.line, 0, 0); c.restore(); }
  c.restore(); const gl = c.createLinearGradient(0, 0, SW * .75, SH * .55); gl.addColorStop(0, 'rgba(255,255,255,.17)'); gl.addColorStop(.55, 'rgba(255,255,255,.03)'); gl.addColorStop(.56, 'rgba(255,255,255,0)'); c.fillStyle = gl; c.fillRect(-20, -20, SW + 60, SH + 60); c.restore(); c.restore();
  pencil(262, 178, -5.6 * RAD, .45); if (s.bf.on && s.bf.page) { c.save(); c.globalAlpha = .3; c.filter = 'blur(10px)'; c.beginPath(); c.ellipse(s.bf.x + 40, s.bf.y + 70, 230 * s.bf.z, 130 * s.bf.z, 0, 0, 7); c.fillStyle = '#000'; c.fill(); c.restore(); butterfly(s, s.bf.x, s.bf.y, s.bf.z); }
  c.restore(); const into = s.t < C.inside + .1; const a = cl((Z - 5) / 40); if (a > 0) { c.fillStyle = into ? `rgba(4,5,13,${a})` : `rgba(255,255,255,${a})`; c.fillRect(0, 0, W, H); }
  if (into && Z > 1.2) { c.save(); for (let k = 0; k < 40; k++) { const q = (rnd(k, 1) + s.t * 2.4) % 1, A = rnd(k, 2) * 6.283, R = 80 + 1200 * q * q; c.globalAlpha = q * cl(Z / 6); line([[p0[0] + Math.cos(A) * R, p0[1] + Math.sin(A) * R], [p0[0] + Math.cos(A) * R * 1.25, p0[1] + Math.sin(A) * R * 1.25]], k % 3 ? LIME : '#fff', 3 + 9 * q); } c.restore(); }
}
function draw(s, C) {
  c.setTransform(1, 0, 0, 1, 0, 0); c.filter = 'none'; c.globalAlpha = 1; if (s.tab) tablet(s, C); else world(s, C); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = 'none';
  if (!s.tab) {
    if (s.slo > .02) { c.save(); for (let k = 0; k < 34; k++) { const a = k / 34 * 6.283 + rnd(k, 1) * .15, r0 = 620 + 150 * rnd(k, 2 + Math.floor(s.fr / 4) % 5), w = .012 + .02 * rnd(k, 3); c.globalAlpha = .4 * s.slo; c.beginPath(); c.moveTo(540 + Math.cos(a) * r0, 960 + Math.sin(a) * r0 * 1.4); c.lineTo(540 + Math.cos(a - w) * 1700, 960 + Math.sin(a - w) * 1700); c.lineTo(540 + Math.cos(a + w) * 1700, 960 + Math.sin(a + w) * 1700); c.fillStyle = '#fff'; c.fill(); } c.restore(); }
    const v = c.createRadialGradient(540, 960, 620, 540, 960, 1250); v.addColorStop(0, 'rgba(5,3,16,0)'); v.addColorStop(1, `rgba(5,3,16,${.55 + .3 * s.slo})`); c.fillStyle = v; c.fillRect(0, 0, W, H);
    c.fillStyle = '#05060a'; const bar = 130 * s.slo; if (bar > 1) { c.fillRect(0, 0, W, bar); c.fillRect(0, H - bar, W, bar); }
    if (s.black > .01) { c.fillStyle = `rgba(4,5,13,${s.black})`; c.fillRect(0, 0, W, H); }
    c.textAlign = 'center'; c.lineJoin = 'round'; const put = (t, y, f, col, u, w = 14) => { c.save(); c.globalAlpha = cl(u); c.translate(540, y); c.scale(mix(.7, 1, u), mix(.7, 1, u)); c.font = f; c.strokeStyle = DARK; c.lineWidth = w; c.strokeText(t, 0, 0); c.fillStyle = col; c.fillText(t, 0, 0); c.restore(); };
    const u = E.back(cl((s.t - s.lineAt) / .16));
    if (s.msg) { put('You are not broken.', 1390, '700 68px "Liberation Sans"', '#fff', u); const v = E.back(cl((s.t - s.lineAt - 1.1) / .2)); if (v > 0) { put("YOU'RE JUST NOT", 1504, '400 112px Anton', GOLD, v, 20); put('FINISHED YET.', 1622, '400 112px Anton', GOLD, v, 20); } }
    else if (s.line) put(s.line, 1500, s.big ? '400 104px Anton' : '700 60px "Liberation Sans"', '#fff', u, s.big ? 20 : 14);
  }
  for (const e of s.fx) if (e.kind === 'flash') { c.fillStyle = `rgba(255,255,255,${.85 * (1 - (s.t - e.t0) / e.d)})`; c.fillRect(0, 0, W, H); }
  if (s.white > .01) { c.fillStyle = `rgba(255,255,255,${s.white})`; c.fillRect(0, 0, W, H); }
}
