// SPARK vs. CODING. One deterministic simulation and one drawing function. Whatever stands in the code bar really happens.
'use strict';
const W = 1080, H = 1920, SW = 935, SH = 1378, FLOOR = 978;
const DARK = '#080c1f', TEAL = '#2ec4b6', MINT = '#9ff0e6', YEL = '#ffd23f';
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, u) => a + (b - a) * u, RAD = Math.PI / 180;
const E = {
  io: u => u < .5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2, out: u => 1 - (1 - u) ** 3, in: u => u ** 3, lin: u => u, sin: u => .5 - .5 * Math.cos(Math.PI * u),
  back: u => 1 + 2.70158 * (u - 1) ** 3 + 1.70158 * (u - 1) ** 2,
};
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const blend = (a, b, u) => { const p = hex(a), q = hex(b); return '#' + p.map((v, i) => Math.round(mix(v, q[i], cl(u))).toString(16).padStart(2, '0')).join(''); };
const WORD = 'CODING', LW = [135, 135, 135, 90, 145, 135], LH = 230, LX = [110, 260, 410, 537, 669, 823], I = 3, HOME = 300, TOPY = FLOOR - LH;
const DIM = '#59638f', LIME = '#a8f04c', GOLD = '#ffc93d', RED = '#ff3b57', CX = 146, CW = 31.2, CY = 152;
let END = 37;
// ---------------------------------------------------------------- the clock: story seconds for every film frame
const slowAt = (C, t) => C.slow.find(w => t >= w.a - 1e-9 && t < w.b - 1e-9);
const speed = (C, t) => { const w = slowAt(C, t); return C.rate * (w ? mix(1, w.k, cl((t - w.a) / .03)) : 1); };
function clock(C) { const a = [0]; while (a[a.length - 1] < C.end) a.push(a[a.length - 1] + speed(C, a[a.length - 1]) / 60); a.pop(); return a; }
const frames = C => clock(C).length;

// Spark's poses (y up; hands from the chest, feet from x on the floor)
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
};

function makeSim(C) {
  END = C.end;
  const s = {
    t: 0, col: DIM, cA: DIM, cB: DIM, cT: -9, tool: 1, box: 1, line2: 'one letter is missing', dayAt: -9, big2: 0, glow: 0, msg: 0, flat: 0, held: '', ang: 0, clones: [], cloneA: 0,
    p: {...P.look}, x: HOME, j: 0, up: LH, off: 0, f: 1, mood: 'dot', run: 0, tread: 0, phase: 0, vx: 0, shake: 0, hide: 0, lotus: 0,
    q: 0, qv: 0, hl: [0, 0], hv: [0, 0], d: [...WORD].map(() => ({sy: 1, sv: 0, r: 0, rv: 0, y: 0, yv: 0})),
    k: {on: 0, y: 0, r: 0, ap: 0, gx: -1, gy: -.6, mad: 0, joy: 0, o: 0, sq: 1, sv: 0, out: 0},
    b: {on: 0, x: 960, y: 664, r: 30, mouth: 0, mad: 0, sad: 0, joy: 0, sq: 1, sv: 0, rot: 0, walk: 0, hat: 0, xray: 0, bulge: 0},
    swarm: [], swA: 1, code: '', cAt: -9, cd: .01, bad: 0, hint: 0, auto: 0, cakes: [], burst: 0, count: null, hand: {on: 0, y: -500, x: HOME, th: 0}, dlg: 0, ptr: {x: 700, y: 640}, semi: {on: 0, x: 0, y: 0, r: 0, z: 1}, cake: {on: 0, x: 640, y: 0},
    fx: [], cam: 0, camv: 0, slo: 0, nb: 0, z: 1, zx: 470, zy: 560, hist: [], tw: new Map(), fr: -1,
  };
  const ev = [], later = [], ids = new Map(), k = s.k, b = s.b;
  const at = (t, f) => ev.push({t, f}), at2 = (dt, f) => later.push({t: s.t + dt, f});
  const id = q => { if (!ids.has(q)) ids.set(q, ids.size); return ids.get(q); };
  const tw = (q, n, to, d, e = E.io) => { s.tw.set(id(q) + n, {o: q, k: n, a: q[n], b: to, t0: s.t, d: Math.max(d, .001), e}); };
  const pose = (n, d, e = E.out, more = {}) => { s.lotus = n === 'lotus' ? 1 : 0; for (const [q, v] of Object.entries({...P[n], ...more})) tw(s.p, q, v, d, e); };
  const fx = (kind, q = {}) => s.fx.push({kind, t0: s.t, d: .5, ...q});
  const all = f => s.d.forEach((d, i) => { const q = typeof f === 'function' ? f(i) : f; for (const n in q) d[n] += q[n]; });
  const color = (to, d = .16) => { s.cA = s.col; s.cB = to; s.cT = s.t; s.cD = d; };
  const say = (ch, q = {}) => fx('shout', {ch, d: .6, x: 330, y: 330, c: MINT, s: .9, ...q});
  const sayK = (ch, q = {}) => { say(ch, {x: 560, y: TOPY - 60, c: '#fff', s: .55, ...q}); k.sv += 6; };
  const sayB = (ch, q = {}) => { say(ch, {x: 690, y: 385, c: '#e3cfff', ...q}); b.sv += 5; };
  const words = (t, big = 0) => { s.line2 = t; s.dayAt = s.t; s.big2 = big; };
  const jump = (h, d, land = 1) => { tw(s, 'j', h, d * .5, E.out); at2(d * .5, () => tw(s, 'j', 0, d * .5, E.in)); at2(d, () => { s.qv += 3 * land; }); };
  const face = (f, d = .1) => tw(s, 'f', f, d);
  const boomAt = (x, y, r = 170) => { fx('flash', {d: .11}); fx('ring', {x, y, d: .5}); fx('burst', {x, y, r, d: .34}); s.camv = 1200; };
  const type = (t, d) => { s.code = t; s.cAt = s.t; s.cd = d; s.bad = 0; k.joy = 0; tw(k, 'gy', -1.1, .1); at2(d + .1, () => tw(k, 'gy', -.4, .15)); for (let q = 0; q < t.length; q += 2) at2(q / t.length * d, () => { k.sv += 1.6; }); };

  // ------------------------------------------------ the missing letter drops in, and it is alive
  at(C.drop, () => { s.box = 0; tw(s, 'tool', 0, .3); k.on = 1; k.sv -= 8; color(LIME); all(i => ({yv: -240 - 70 * (i % 2), sv: 4})); fx('burst', {x: LX[I], y: FLOOR - 115, r: 130, d: .3}); s.camv = 500; words(''); });
  at(C.wake, () => { tw(k, 'ap', 1, .12, E.back); s.mood = 'wide'; pose('look', .15, E.out, {lean: 10, head: 14}); });
  at(C.hello, () => { sayK('HELLO!', {s: .8}); k.joy = 1; pose('star', .1); jump(90, .3); face(1); words('hello, world.'); s.camv = 300; });
  at(C.hello + .4, () => { pose('stand', .15, E.back); s.mood = 'dot'; });
  // ------------------------------------------------ it does what you type
  at(C.c1, () => { type('spark.jump();', .42); s.mood = 'dot'; pose('look', .2); words(''); });
  at(C.jump, () => { pose('star', .1); s.mood = 'wide'; jump(170, .65, 2); say('WHOA!', {x: 560, y: 330, s: .8}); all(i => i < 3 ? {yv: -120} : {}); words('it does what you type'); });
  at(C.land, () => { pose('stand', .12, E.back); s.mood = 'happy'; fx('dust', {x: HOME, n: 1}); fx('dust', {x: HOME, n: -1}); k.joy = 1; });
  at(C.c2, () => { type('cake = 1;', .4); s.mood = 'dot'; pose('look', .2); });
  at(C.cake, () => { Object.assign(s.cake, {on: 1, x: 425, y: 700}); tw(s.cake, 'y', 0, .24, E.in); words('cake = 1'); });
  at(C.cake + .24, () => { s.camv = 500; s.mood = 'heart'; fx('dust', {x: 425, n: 1, y: TOPY}); fx('dust', {x: 425, n: -1, y: TOPY}); pose('ready', .1, E.back); jump(50, .24); });
  at(C.more, () => { say('MORE!', {s: 1.1, x: 610, y: 350}); pose('star', .1); jump(80, .3); words('uh oh'); });
  at(C.c3, () => { type('while(true) cake++;', .6); s.mood = 'heart'; k.joy = 1; at2(.2, () => pose('ready', .2)); });
  at(C.rain, () => { words('forever'); s.count = [s.t, C.error - C.rain - .4, 2, 9999]; for (let n = 0; n < 78; n++) { const col = (n * 7) % 10, row = Math.floor(n / 10); s.cakes.push({t0: s.t + .05 + 2.1 * Math.pow(n / 78, .62), x: 46 + col * 94 + 10 * Math.sin(n * 3), y: TOPY - row * 60, r: 9 * Math.sin(n * 5.1), n}); } });
  at(C.panic, () => { s.mood = 'wide'; pose('zombie', .1, E.back); s.shake = 1; say('uh…', {s: .6, y: 300}); });
  at(C.panic + .35, () => { say('STOP!', {s: .8, y: 290, d: .45}); pose('guard', .1); });
  at(C.panic + .75, () => { pose('star', .1, E.out, {hy: 150}); });
  at(C.stop, () => { s.shake = 0; tw(s, 'off', 152, .16, E.back); s.mood = 'spiral'; fx('burst', {x: HOME, y: 330, r: 90, d: .3}); say('STOOOP!', {x: 600, y: 285, s: .95, d: .5}); s.camv = 400; });
  at(C.said, () => { sayK('YOU SAID FOREVER.', {x: 520, y: TOPY - 24, s: .66, d: .75}); s.mood = 'half'; k.joy = 1; });
  // ------------------------------------------------ one bug, one semicolon
  at(C.crawl, () => { Object.assign(b, {on: 1, x: 960, y: 664, r: 30, walk: 1}); tw(b, 'x', 738, C.nom - C.crawl - .1, E.lin); words('…what is that?'); s.count = null; s.mood = 'dot'; });
  at(C.nom - .1, () => { b.walk = 0; b.mouth = 1; });
  at(C.nom, () => { say('nom.', {x: 800, y: 300, s: .5, c: '#e3cfff', d: .25}); s.code = 'while(true) cake++'; s.cAt = -9; b.sv += 6; fx('burst', {x: 712, y: CY - 14, r: 50, d: .25}); at2(.08, () => { b.mouth = 0; b.joy = 1; }); });
  at(C.error, () => { s.bad = 1; s.badAt = s.t; color(RED, .05); say('ERROR', {x: 467, y: 520, s: 2, c: RED, d: .75}); fx('flash', {d: .1}); s.camv = 1400; s.burst = s.t; all(i => ({yv: -420, rv: i % 2 ? 160 : -160})); k.joy = 0; k.o = 1; words(''); s.mood = 'wide'; tw(s, 'off', 0, .35, E.in); pose('air', .1); s.cake.on = 0; });
  at(C.error + .35, () => { pose('flop', .08); s.qv += 4; s.camv = 500; });
  at(C.tiny, () => { b.joy = 0; tw(b, 'y', 0, .3, E.in); tw(b, 'x', 690, .3, E.lin); tw(b, 'r', 44, .3); });
  at(C.abug, () => { sayB('hi.', {x: 700, y: 610, s: .5}); b.joy = 1; pose('stand', .2, E.back); s.mood = 'dot'; words('a bug? so small.'); k.o = 0; });
  at(C.c4, () => { type('fix(bug);', .4); s.mood = 'happy'; pose('ready', .2); b.joy = 0; });
  const spawn = (n, i0, d) => { for (let i = i0; i < i0 + n; i++) s.swarm.push({t0: s.t + d * (i - i0) / n, x0: b.x, x: i < 2 ? [600, 790][i] : 60 + (i * 197) % 830, y: i < 9 ? 0 : 66 * Math.floor((i - 2) / 8), r: i < 2 ? 44 : 34 + 8 * rnd(i, 1), i}); };
  at(C.three, () => { fx('burst', {x: 690, y: TOPY - 44, r: 90, d: .3}); spawn(2, 0, .05); words('1 fixed. 2 new.'); s.mood = 'dot'; b.sv += 6; });
  at(C.three + .3, () => { fx('mark', {ch: '?', d: .4}); });
  at(C.c5, () => { type('fix(bug); fix(bug);', .35); s.mood = 'mad'; });
  at(C.many, () => { spawn(30, 2, .4); words('1 fixed. 99 new.'); s.mood = 'wide'; pose('guard', .1); s.shake = 1; s.camv = 500; say('NO NO NO', {s: .8, y: 300}); k.o = 1; color(RED, .3); s.bad = 1; s.badAt = s.t; });
  at(C.fuse, () => { s.fuse = s.t; tw(b, 'r', 150, .5, E.back); tw(b, 'x', 735, .4); b.mad = 1; words(''); });
  at(C.fuse + .5, () => { s.swarm = []; s.camv = 800; });
  at(C.roar, () => { tw(b, 'mouth', 1.15, .1, E.back); sayB('RAAAH!', {x: 330, y: 285, s: 1.1, d: .65}); s.camv = 900; pose('bonk', .1, E.out, {lfh: 0, rfh: 0, lfx: 60, rfx: 90, hy: 140, lean: -34}); tw(s, 'x', 235, .3, E.out); words('99 bugs in the code'); fx('wind', {d: .5}); });
  at(C.roar + .5, () => { tw(b, 'mouth', .35, .2); pose('guard', .15); });
  // ------------------------------------------------ help, literally
  at(C.help, () => { s.shake = 0; say('GIVE ME A HAND!', {x: 350, y: 300, s: .72, d: .6}); face(1); pose('shout', .1); k.sv += 3; });
  at(C.c6, () => { k.o = 0; type('hand = 1;', .35); words('okay!'); s.mood = 'happy'; });
  at(C.hand - .2, () => { s.hand.on = 1; s.hand.x = 235; s.hand.y = 900; tw(s.hand, 'y', 0, .2, E.in); });
  at(C.hand, () => { s.flat = 1; s.camv = 1500; pose('flop', .01); fx('dust', {x: 235, n: 1, y: TOPY}); fx('dust', {x: 235, n: -1, y: TOPY}); fx('burst', {x: 235, y: TOPY - 40, r: 200, d: .3}); say('SPLAT', {x: 440, y: 330, s: 1, c: '#fff'}); all(i => ({yv: i < 3 ? -380 : -160})); b.sv -= 6; });
  at(C.hand + .4, () => { words('that is a hand.'); k.joy = 1; b.joy = 1; tw(s.hand, 'th', 1, .2, E.back); });
  for (let n = 0; n < 3; n++) at(C.hand + .5 + n * .17, () => { b.sv += 5; tw(b, 'mouth', n % 2 ? .4 : .9, .08); say('HA', {d: .4, x: [640, 800, 700][n], y: [370, 330, 290][n], s: .75, c: '#e3cfff'}); });
  at(C.lift, () => { tw(s.hand, 'y', 1000, .3, E.in); b.joy = 0; tw(b, 'mouth', .35, .1); tw(s.hand, 'th', 0, .1); });
  at(C.pop, () => { tw(s, 'flat', 0, .14, E.back); s.qv -= 4; pose('groggy', .12, E.back); s.mood = 'half'; jump(60, .26); s.hand.on = 0; k.joy = 0; });
  at(C.c7, () => { type('sword', .22); s.mood = 'mad'; pose('ready', .15); words(''); s.auto = 1; });
  at(C.auto, () => { s.auto = 2; type('swordfish;', .16); s.cAt -= .09; });
  at(C.auto + .25, () => { s.auto = 0; });
  at(C.fish, () => { s.held = 'fish'; tw(s, 'ang', 44, .1); fx('burst', {x: 300, y: 400, r: 80, d: .28}); words('close enough.'); s.mood = 'dot'; s.qv += 3; });
  at(C.fish + .3, () => { s.mood = 'half'; fx('mark', {ch: '…', d: .4}); });
  at(C.swing - .1, () => { s.mood = 'mad'; tw(s, 'ang', -50, .12); tw(s, 'x', 420, .22, E.in); });
  at(C.swing + .04, () => { pose('chop', .1, E.in); tw(s, 'ang', 80, .11, E.in); });
  at(C.slap, () => { say('SLAP', {x: 430, y: 300, s: .95, c: '#9fe0ff', d: .4}); b.sv -= 9; tw(b, 'rot', 14, .06); fx('burst', {x: 610, y: 560, r: 130, d: .28}); s.camv = 600; b.mad = 0; at2(.2, () => tw(b, 'rot', 0, .12)); });
  at(C.eat - .08, () => { tw(b, 'mouth', 1.3, .07); });
  at(C.eat, () => { s.held = ''; b.sv += 9; b.joy = 1; tw(b, 'mouth', 0, .08); say('GULP', {x: 690, y: 385, s: .75, c: '#e3cfff', d: .4}); s.mood = 'wide'; pose('stand', .1); tw(s, 'x', 300, .25); });
  at(C.burp, () => { tw(b, 'mouth', .9, .06); say('BURP', {x: 700, y: 385, s: .7, c: '#ffc3f0', d: .4}); fx('bone', {d: .9, x: 640, y: 560}); words('thank you.'); b.sv += 6; at2(.3, () => { tw(b, 'mouth', .35, .1); b.joy = 0; b.mad = 1; }); });
  // ------------------------------------------------ try, try, try
  const hit = (t, n, h, big = 0) => {
    at(t, () => { words('try ' + n, 1); s.mood = 'mad'; pose('dive', .07); tw(s, 'x', 545, .13, E.in); tw(s, 'j', h, .13, E.out); });
    at(t + .14, () => { fx('burst', {x: 590, y: 470, r: big ? 190 : 120, d: .3}); b.sv += 7; tw(b, 'rot', -16, .05); at2(.1, () => tw(b, 'rot', 0, .1)); s.camv = big ? 1400 : 600; s.mood = 'spiral'; pose(big ? 'blown' : 'bonk', .07); say(['BONK', 'POW', 'BAM', 'NOPE'][+(n > 3) + (n > 12) + (n > 28)], {x: 600, y: 330, s: .8, c: '#fff', d: big ? .5 : .28}); if (!big) { tw(s, 'x', 300, .16, E.out); tw(s, 'j', 0, .18, E.in); } });
  };
  hit(C.try1, 3, 40); hit(C.try2, 12, 90); hit(C.try3, 28, 30); hit(C.try4 - .06, 46, 80, 1);
  at(C.slow[0].a, () => { tw(s, 'x', 190, .55, E.out); tw(s, 'j', 150, .24, E.out); at2(.25, () => tw(s, 'j', 0, .34, E.in)); k.o = 1; k.mad = 0; tw(b, 'mouth', 1.1, .2); });
  at(C.ground - .02, () => { s.camv = 700; s.qv += 5; pose('flop', .06); fx('dust', {x: 190, n: 1, y: TOPY}); fx('dust', {x: 190, n: -1, y: TOPY}); s.mood = 'shut'; words(''); color('#8b3550', .4); tw(b, 'mouth', .2, .2); });
  // ------------------------------------------------ the only question that matters
  at(C.quit, () => { tw(s, 'dlg', 1, .16, E.back); Object.assign(s.ptr, {x: 800, y: 760}); tw(s.ptr, 'x', 372, C.no - C.quit - .3, E.io); tw(s.ptr, 'y', 446, C.no - C.quit - .3, E.io); });
  at(C.quit + .35, () => { s.mood = 'half'; pose('flop', .3, E.io, {lean: -20, head: 4}); tw(k, 'gx', -1, .2); });
  at(C.onemore, () => { sayK('one more?', {x: 560, y: TOPY - 40, s: .5, d: .6}); k.o = 0; tw(k, 'gy', -.8, .1); });
  at(C.onemore + .35, () => { s.mood = 'dot'; });
  at(C.no - .16, () => { s.mood = 'mad'; pose('fly', .1, E.out, {rhx: 110, rhy: 90}); tw(s, 'x', 470, .16, E.in); tw(s, 'j', 60, .16, E.out); });
  at(C.no, () => { s.dlg = 0; boomAt(560, 420, 170); fx('glass', {d: 1, x: 500, y: 400}); say('NO.', {x: 300, y: 330, s: 1.5, c: '#fff', d: .55}); color(RED, .2); words('try 47', 1); tw(s, 'x', 300, .35, E.out); at2(.1, () => tw(s, 'j', 0, .22, E.in)); });
  at(C.no + .33, () => { pose('ready', .12, E.back); s.qv += 3; });
  // ------------------------------------------------ this time he reads
  at(C.read, () => { s.code = 'cake = 1'; s.cAt = -9; s.bad = 1; s.badAt = s.t; tw(s, 'hint', 1, .16, E.back); s.mood = 'dot'; pose('look', .2); words('…wait. read it.'); });
  at(C.aha, () => { tw(s, 'hint', 0, .1); at2(.32, () => tw(s, 'hint', 1, .12, E.back)); s.mood = 'wide'; b.xray = 1; b.mad = 0; b.sad = 1; tw(b, 'mouth', 0, .1); say('THERE!', {x: 420, y: 285, s: 1.1, d: .32}); pose('ready', .1, E.back, {rhx: 128, rhy: 16}); words('the error says WHERE'); s.camv = 300; tw(k, 'gx', 1, .1); });
  at(C.i - .1, () => { k.sv -= 7; });
  at(C.i, () => { sayK('I CAN HELP!', {x: 610, y: 275, s: .8}); k.mad = 1; k.joy = 0; k.out = 1; k.x = LX[I]; tw(k, 'x', 372, .32, E.lin); tw(k, 'y', 470, .18, E.out); at2(.18, () => tw(k, 'y', 330, .16, E.in)); tw(k, 'r', -330, .32, E.lin); tw(s, 'hint', 0, .15); });
  at(C.grab, () => { k.r = 0; s.held = 'I'; s.ang = 30; tw(s, 'ang', 8, .15, E.back); s.mood = 'mad'; pose('ready', .08, E.back); s.qv += 3; fx('burst', {x: 380, y: 400, r: 110, d: .28}); s.camv = 400; words(''); });
  at(C.copy, () => { type('Ctrl+C  Ctrl+V', .28); });
  [[-128, .3], [128, .42], [-236, .54]].forEach(([dx, q], i) => at(C.copy + q, () => { s.clones.push({dx, t0: s.t, i}); fx('burst', {x: s.x + dx, y: 480, r: 90, d: .25}); words(['me.', 'me. me.', 'me. me. me.', 'me. me. me. me.'][i + 1]); s.cloneA = 1; b.sv -= 3; }));
  at(C.copy + .6, () => { b.sad = 1; say('…mommy.', {x: 735, y: 385, s: .5, c: '#e3cfff', d: .4}); });
  at(C.charge, () => { type('ATTACK;', .1); pose('fly', .14, E.out); tw(s, 'x', 480, .85, E.lin); tw(s, 'j', 84, .4, E.out); tw(s, 'ang', -20, .2); words('try 47', 1); all(i => i < 3 ? {yv: -260} : {}); tw(b, 'mouth', .8, .2); });
  at(C.slash - .12, () => { pose('chop', .12, E.in); tw(s, 'ang', 100, .12, E.in); });
  at(C.slash, () => { boomAt(720, 580, 210); fx('slash', {d: .4}); say('DEBUG!', {x: 400, y: 330, s: 1.3, c: '#fff', d: .3}); b.xray = 0; tw(b, 'mouth', 1.2, .05); b.sv -= 9; Object.assign(s.semi, {on: 1, x: 720, y: 560, r: 0, z: 2}); tw(s.semi, 'x', 610, .3, E.out); tw(s.semi, 'y', 330, .3, E.out); tw(s.semi, 'r', 400, .85, E.lin); tw(b, 'r', 42, .5, E.in); tw(b, 'x', 760, .5); tw(b, 'mouth', 0, .5); tw(s, 'j', 0, .22, E.in); s.code = 'cake = 1'; s.cAt = -9; s.bad = 1; s.badAt = s.t; });
  at(C.slash + .24, () => { pose('ready', .1, E.out, {head: -16}); s.mood = 'wide'; k.mad = 0; tw(s, 'ang', 14, .2); words('please please please'); });
  at(C.slow[2].a, () => { tw(s.semi, 'x', CX + 8 * CW + CW / 2, C.click - s.t, E.io); tw(s.semi, 'y', 250, .3, E.io); at2(.3, () => tw(s.semi, 'y', CY - 16, .24, E.back)); tw(s.semi, 'z', 1, .5); });
  at(C.click, () => { s.semi.on = 0; s.code = 'cake = 1;'; s.bad = 0; s.okAt = s.t; fx('ring', {x: 410, y: CY - 16, d: .5}); fx('burst', {x: 410, y: CY - 16, r: 80, d: .3}); s.camv = 600; color(LIME, .08); });
  at(C.works, () => { say('IT WORKS!', {x: 467, y: 690, s: 1.35, c: '#d8ff9a', d: .75}); fx('flash', {d: .09}); fx('confetti', {d: 2.4, n: 74}); s.mood = 'happy'; pose('star', .1); jump(100, .42); all(i => ({yv: -460 - 50 * (i % 2), sv: 5})); words('try 47: it works.'); k.joy = 1; b.sad = 0; });
  at(C.home - .05, () => { s.held = ''; k.y = 420; k.x = s.x + 60; tw(k, 'x', LX[I], .3, E.lin); tw(k, 'y', 520, .12, E.out); at2(.12, () => tw(k, 'y', 0, .18, E.in)); tw(k, 'r', 360, .3, E.lin); tw(s, 'cloneA', 0, .3); at2(.31, () => { k.out = 0; k.r = 0; k.sv -= 7; s.clones = []; s.camv = 400; }); tw(s, 'x', 300, .4); at2(.1, () => pose('stand', .2, E.back)); });
  // ------------------------------------------------ a piece of cake
  at(C.cake2, () => { Object.assign(s.cake, {on: 1, x: 425, y: 700}); tw(s.cake, 'y', 0, .22, E.in); at2(.22, () => { s.mood = 'heart'; s.camv = 350; }); words('one is enough.'); });
  at(C.sad, () => { b.sad = 1; sayB('…hungry.', {x: 760, y: 610, s: .5, d: .5}); });
  at(C.sad + .25, () => { s.mood = 'half'; pose('bend', .15, E.out, {lean: 14, head: 10}); });
  at(C.give, () => { pose('offer', .15); s.mood = 'happy'; tw(s, 'x', 370, .15); tw(s.cake, 'x', 655, .35, E.out); b.sad = 0; });
  at(C.hat - .1, () => { b.joy = 1; b.sv += 6; fx('heart', {x: 760, y: 590, d: .8}); pose('stand', .2, E.back); tw(s, 'x', 300, .3); });
  at(C.hat, () => { b.hat = 1; fx('burst', {x: 760, y: TOPY - 90, r: 70, d: .3}); });
  at(C.feat, () => { words("not a bug. a FEATURE."); s.mood = 'happy'; for (const q of [.1, .4]) at2(q, () => { b.sv += 5; tw(b, 'y', 50, .1, E.out); at2(.1, () => tw(b, 'y', 0, .1, E.in)); }); });
  at(C.msg, () => { s.msg = 1; s.dayAt = s.t; tw(s, 'glow', .4, .6); color(GOLD, .5); });
  // ------------------------------------------------ some appetites never change
  at(C.look, () => { s.msg = 0; tw(s, 'glow', 0, .3); words('…'); b.joy = 0; b.walk = 1; tw(b, 'x', 602, .35, E.lin); s.cake.on = 0; k.joy = 0; tw(k, 'gx', 1, .1); s.mood = 'dot'; fx('burst', {x: 655, y: TOPY - 40, r: 60, d: .25}); });
  at(C.bite - .06, () => { b.walk = 0; b.mouth = 1; b.sv += 5; });
  at(C.bite, () => { sayB('CHOMP', {x: 600, y: 540, s: .85, d: .4}); k.on = 0; k.ap = 0; k.gx = -1; k.gy = -.6; k.y = k.r = 0; color(DIM, .25); s.camv = 600; s.code = ''; all(i => ({yv: -200})); s.mood = 'wide'; at2(.1, () => { b.mouth = 0; b.joy = 1; b.bulge = 1; }); });
  at(C.run, () => { say('HEY!', {x: 330, y: 330, s: 1, d: .5}); pose('shout', .1, E.out, {lhx: -40, rhx: 100, rhy: 30}); b.walk = 2; tw(b, 'x', 1060, .55, E.in); words('one letter is missing'); });
  at(C.back, () => { tw(s, 'tool', 1, .4); });
  at(C.run + .6, () => { b.on = 0; b.hat = 0; b.bulge = 0; pose('look', .3); s.mood = 'dot'; });
  ev.forEach((e, i) => e.i = i); ev.sort((a, z) => a.t - z.t || a.i - z.i);

  let n = 0, px = s.x, pu = LH, dt = 0;
  s.step = () => {
    s.fr++; if (s.fr) { dt = speed(C, s.t) / 60; s.t += dt; } else dt = 1e-4;
    const w = slowAt(C, s.t);
    s.slo += ((w ? 1 : 0) - s.slo) * (w ? .12 : .3); if (w) { s.zx = w.x; s.zy = w.y; s.nb = w.nb || 0; } s.z += ((w ? w.z : 1) - s.z) * (w ? .045 : .22); if (s.slo < .004) s.slo = 0; if (Math.abs(s.z - 1) < .001) s.z = 1;
    while (n < ev.length && ev[n].t <= s.t + 1e-6) ev[n++].f();
    for (let i = 0; i < later.length; i++) if (later[i].t <= s.t + 1e-6) { later.splice(i--, 1)[0].f(); }
    for (const [q, v] of s.tw) { const u = cl((s.t - v.t0) / v.d); v.o[v.k] = mix(v.a, v.b, v.e(u)); if (u >= 1) s.tw.delete(q); }
    s.col = blend(s.cA, s.cB, (s.t - s.cT) / (s.cD || .16));
    { const h = hex(s.col); s.redA = cl(1 - Math.abs(h[0] - 255) / 90) * cl(1 - (h[1] - 59) / 60); }
    for (const d of s.d) {
      d.sv += ((1 - d.sy) * 420 - d.sv * 15) * dt; d.sy += d.sv * dt; d.rv += (-d.r * 330 - d.rv * 13) * dt; d.r += d.rv * dt;
      d.yv += 3600 * dt; d.y += d.yv * dt; if (d.y > 0) { if (d.yv > 220) d.sv -= d.yv * .008; d.y = 0; d.yv = 0; }
    }
    for (const q of [k, b]) { q.sv += ((1 - q.sq) * 420 - q.sv * 14) * dt; q.sq += q.sv * dt; }
    s.up = LH + s.j + s.off;
    s.camv += (-s.cam * 900 - s.camv * 26) * dt; s.cam += s.camv * dt;
    const vx = (s.x - px) / dt, vu = (s.up - pu) / dt; px = s.x; pu = s.up; s.vx = vx;
    const goal = -Math.min(.09, Math.abs(vu) / 9000);
    s.qv += ((goal - s.q) * 340 - s.qv * 17) * dt; s.q = cl(s.q + s.qv * dt, -.16, .2);
    const V = [vx + (s.p.lean - (s.pl ?? s.p.lean)) / dt * 2.2, -vu - (s.p.hy - (s.ph ?? s.p.hy)) / dt]; s.pl = s.p.lean; s.ph = s.p.hy;
    for (const i of [0, 1]) { s.hv[i] += ((-V[i] * .02 - s.hl[i]) * 420 - s.hv[i] * 22) * dt; s.hl[i] = cl(s.hl[i] + s.hv[i] * dt, -15, 15); }
    if (s.fr % 7 === 0) { s.hist.push({p: {...s.p}, x: s.x, up: s.up, f: s.f, hl: [...s.hl]}); if (s.hist.length > 6) s.hist.shift(); }
    s.fx = s.fx.filter(f => s.t - f.t0 < f.d); if (s.burst && s.t - s.burst > 1.4) { s.cakes = []; s.burst = 0; }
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
  if (s.held) held(s, A2[1]);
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
function held(s, h) { c.save(); c.translate(...h); c.rotate(s.ang * RAD); if (s.held === 'I') { c.scale(.82, .82); c.translate(0, 34); ibeam(s, '#fff'); } else fish(s); c.restore(); }
function fish(s) { // it is technically a sword. origin: the tail in his hand, nose up
  const w = 5 * Math.sin(s.t * 22); c.beginPath(); c.moveTo(0, -26); c.quadraticCurveTo(-46, 6, -52, 30); c.quadraticCurveTo(0, 12, 52, 30); c.quadraticCurveTo(46, 6, 0, -26); c.closePath(); outl(14, '#3f7fe0');
  c.beginPath(); c.moveTo(-8, -300 + w); c.lineTo(8, -300 + w); c.lineTo(14, -178); c.lineTo(-14, -178); c.closePath(); outl(14, '#cfe6ff');
  c.beginPath(); c.moveTo(34, -110); c.lineTo(78, -86); c.lineTo(30, -66); c.closePath(); outl(12, '#3f7fe0');
  c.beginPath(); c.moveTo(0, -196); c.bezierCurveTo(58, -170, 50, -70, 0, -14); c.bezierCurveTo(-50, -70, -58, -170, 0, -196); c.closePath(); outl(14, '#5fa8ff');
  c.beginPath(); c.moveTo(0, -190); c.bezierCurveTo(-52, -168, -46, -70, 0, -20); c.bezierCurveTo(-14, -80, -14, -130, 0, -190); c.fillStyle = '#d9efff'; c.fill();
  disc(17, -148, 16, DARK); disc(17, -148, 12, '#fff'); disc(19, -150, 6, DARK); line([[4, -118], [18, -114], [28, -120]], DARK, 6);
}
function letter(s, i) { const d = s.d[i]; c.save(); c.translate(LX[i], FLOOR + d.y); c.rotate(d.r * RAD); const sy = cl(d.sy, .5, 1.6); c.scale(1 / Math.sqrt(sy), sy); glyph(WORD[i], LW[i], LH, s.col); c.restore(); }
function cursorI(s) { const k = s.k, q = cl(k.sq, .55, 1.6), d = s.d[I]; c.save(); if (k.out) { c.translate(k.x, FLOOR - k.y); c.translate(0, -115); c.rotate(k.r * RAD); c.translate(0, 115); } else { c.translate(LX[I], FLOOR + d.y); c.rotate(d.r * RAD); } c.scale(1 / Math.sqrt(q), q); ibeam(s, k.out ? '#fff' : s.col); c.restore(); }
function word(s) {
  if (!s.k.on || s.k.out) { c.save(); c.setLineDash([14, 13]); c.strokeStyle = 'rgba(160,175,240,.5)'; c.lineWidth = 5; c.beginPath(); c.roundRect(LX[I] - 45, FLOOR - LH + 5, 90, LH - 10, 14); c.stroke(); c.restore(); }
  for (const i of [0, 1, 2, 4, 5]) letter(s, i); if (s.k.on && !s.k.out) cursorI(s);
}
function semicolon(z, col = LIME) { c.save(); c.scale(z, z); for (const [w, q] of [[16, DARK], [0, col]]) { if (w) { c.strokeStyle = q; c.lineWidth = w; c.lineJoin = 'round'; } c.fillStyle = q; c.beginPath(); c.arc(0, -13, 7.5, 0, 7); w ? c.stroke() : c.fill(); c.beginPath(); c.moveTo(-7.5, 5); c.lineTo(7.5, 5); c.lineTo(7, 14); c.lineTo(-2, 27); c.lineTo(-8, 24); c.lineTo(-3, 14); c.lineTo(-7.5, 14); c.closePath(); w ? c.stroke() : c.fill(); } c.restore(); }
function cake(x, y, r = 0, sq = 1, z = 1) { // origin: bottom centre
  c.save(); c.translate(x, y); c.rotate(r * RAD); c.scale(z / Math.sqrt(sq), z * sq);
  line([[0, -62], [0, -84]], DARK, 16); line([[0, -62], [0, -82]], '#9ff0e6', 8); c.beginPath(); c.moveTo(0, -112); c.quadraticCurveTo(12, -94, 0, -86); c.quadraticCurveTo(-12, -94, 0, -112); outl(7, YEL);
  c.beginPath(); c.roundRect(-46, -56, 92, 54, 10); outl(12, '#f2b56b'); c.fillStyle = '#fff3dd'; c.fillRect(-46, -30, 92, 10);
  c.beginPath(); c.moveTo(-46, -34); c.lineTo(-46, -52); c.quadraticCurveTo(-46, -66, -32, -66); c.lineTo(32, -66); c.quadraticCurveTo(46, -66, 46, -52); c.lineTo(46, -34); c.quadraticCurveTo(38, -20, 30, -36); c.quadraticCurveTo(18, -14, 8, -36); c.quadraticCurveTo(-6, -22, -16, -36); c.quadraticCurveTo(-28, -16, -36, -36); c.quadraticCurveTo(-42, -26, -46, -34); c.closePath(); c.fillStyle = '#ff7fb6'; c.fill(); c.restore();
}
function cakes(s) {
  for (const k of s.cakes) { const u = (s.t - k.t0) / .34; if (u < 0) continue;
    if (s.burst) { const q = s.t - s.burst, a = rnd(k.n, 1) * 6.283, v = 500 + 900 * rnd(k.n, 2); const y = k.y - (300 + v * .6) * q + 1900 * q * q; if (y > SH + 100) continue; c.save(); c.globalAlpha = 1 - cl((q - .5) / .5); cake(k.x + Math.cos(a) * v * q, y, k.r + 500 * (rnd(k.n, 3) - .5) * q); c.restore(); continue; }
    const w = s.t - k.t0 - .34, sq = w > 0 ? 1 - .3 * Math.exp(-12 * w) * Math.cos(26 * w) : 1.1; cake(k.x, u < 1 ? mix(-60, k.y, u * u) : k.y, k.r, sq); }
}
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
function swarm(s) { for (const w of s.swarm) { let u = cl((s.t - w.t0) / .3); if (s.t < w.t0) continue; let x = mix(w.x0, w.x, u), y = w.y * u + 190 * Math.sin(Math.PI * u) + 14 * Math.abs(Math.sin(s.t * 9 + w.i * 1.7)), r = w.r * E.back(u); if (s.fuse) { const v = E.in(cl((s.t - s.fuse - .15 * rnd(w.i, 4)) / .34)); x = mix(x, 735, v); y = mix(y, 130, v); r *= 1 - .6 * v; } bug(s, {x, y, r, sq: 1, i: w.i, mouth: w.i % 3 ? 0 : .7, joy: w.i % 4 === 1, mad: w.i % 2}, 1); } }
function glove(s) { // exactly one hand
  const h = s.hand; if (!h.on) return; c.save(); c.translate(h.x, TOPY - h.y); if (h.th > .5) c.scale(1 + .04 * Math.sin(s.t * 20), 1); const F = '#fff8ec', S = '#d9cdb8';
  c.beginPath(); c.roundRect(-82, -1100, 164, 960, 20); outl(16, '#3d6bff'); c.beginPath(); c.roundRect(-112, -196, 224, 60, 22); outl(16, '#ffd23f');
  c.save(); c.translate(116, -96); c.rotate(mix(.9, -.15, h.th)); c.beginPath(); c.roundRect(-26, -84, 54, 110, 27); outl(16, F); c.restore();
  c.beginPath(); c.roundRect(-126, -150, 252, 104, 44); outl(16, F); for (let n = 0; n < 4; n++) { c.beginPath(); c.roundRect(-146 + n * 74, -78, 68, 78, 32); outl(14, F); } c.fillStyle = F; c.fillRect(-112, -110, 224, 50); for (const x of [-46, 0, 46]) line([[x, -128], [x, -100]], S, 7); c.restore();
}
function mono(ch, x, y, col, z = 52) { c.font = `700 ${z}px "Liberation Mono"`; c.fillStyle = col; c.fillText(ch, x, y); }
function codebar(s) { // line 1
  const bad = s.bad, sh = bad && s.t - s.badAt < .45 ? 9 * Math.sin(s.t * 90) * (1 - (s.t - s.badAt) / .45) : 0, ok = s.okAt && s.t - s.okAt < 1.2;
  c.save(); c.translate(sh, 0); c.beginPath(); c.roundRect(46, 84, SW - 92, 102, 22); c.fillStyle = '#070b1c'; c.fill(); c.strokeStyle = bad ? RED : ok ? LIME : '#33407c'; c.lineWidth = bad || ok ? 8 : 5; c.stroke();
  c.beginPath(); c.roundRect(46, 84, 78, 102, [22, 0, 0, 22]); c.fillStyle = bad ? '#4a0f24' : '#111a3d'; c.fill(); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; mono('1', 85, CY, bad ? '#ff9aa9' : '#6b78b8', 44); c.textAlign = 'left';
  const n = Math.min(s.code.length, Math.floor((s.t - s.cAt) / s.cd * s.code.length)), done = n >= s.code.length;
  for (let i = 0; i < n; i++) { const ch = s.code[i], a = s.code.slice(0, 5) === 'while' && i < 5, kw = a || (s.code.startsWith('while') && i > 5 && i < 10); mono(ch, CX + i * CW, CY, ch === ';' ? LIME : /[(){}.=+]/.test(ch) ? '#ffcf5c' : /[0-9]/.test(ch) ? '#ff9f6b' : kw ? '#ff7fb6' : '#e6ecff'); }
  if (bad && done && s.code.slice(-1) !== ';') { const x = CX + n * CW, a = .5 + .5 * Math.sin(s.t * 14); c.globalAlpha = .4 + .6 * a; c.strokeStyle = RED; c.lineWidth = 5; c.setLineDash([9, 7]); c.strokeRect(x + 1, CY - 42, CW - 2, 58); c.setLineDash([]); c.globalAlpha = 1; c.beginPath(); for (let q = 0; q <= n * CW; q += 6) c.lineTo(CX + q, CY + 16 + (q / 6 % 2 ? 4 : -4)); c.lineWidth = 4; c.stroke(); }
  else if (!done || (s.t * 82 / END) % 1 < .55) { c.fillStyle = LIME; c.fillRect(CX + n * CW + 3, CY - 40, 6, 52); }
  if (s.auto) { c.beginPath(); c.roundRect(CX - 14, 198, 372, 118, 14); c.fillStyle = '#1a2450'; c.fill(); c.strokeStyle = '#4a5aa8'; c.lineWidth = 4; c.stroke(); c.fillStyle = '#3d6bff'; c.beginPath(); c.roundRect(CX - 8, 204, 360, 54, 10); c.fill(); mono('swordfish', CX + 4, 245, '#fff', 42); mono('swordsman', CX + 4, 302, '#7f8cc8', 42); }
  if (s.hint > .02) { c.save(); c.translate(CX + 8 * CW + 14, 204); c.scale(s.hint, s.hint); c.beginPath(); c.moveTo(0, -12); c.lineTo(22, 14); c.lineTo(-22, 14); c.closePath(); c.fillStyle = RED; c.fill(); c.beginPath(); c.roundRect(-240, 10, 500, 78, 16); c.fill(); c.textAlign = 'center'; c.font = '700 44px "Liberation Sans"'; c.fillStyle = '#fff'; c.fillText('line 1: missing  ;', 10, 64); c.restore(); }
  c.restore();
}
function dialog(s) {
  if (s.dlg < .02) return; const v = s.dlg; c.save(); c.globalAlpha = .45 * cl(v); c.fillStyle = '#04060f'; c.fillRect(-60, -60, SW + 140, FLOOR + 60); c.globalAlpha = 1;
  c.translate(467, 390); c.scale(v, v); c.beginPath(); c.roundRect(-250, -130, 500, 260, 28); outl(16, '#eef1fb'); c.fillStyle = '#c9d0ea'; c.beginPath(); c.roundRect(-250, -130, 500, 50, [28, 28, 0, 0]); c.fill(); for (const [i, q] of ['#ff5f57', '#febc2e', '#28c840'].entries()) disc(-218 + i * 34, -105, 11, q);
  c.textAlign = 'center'; c.font = '700 62px "Liberation Sans"'; c.fillStyle = '#141a33'; c.fillText('Give up?', 0, -8);
  const hot = Math.hypot(s.ptr.x - 367, s.ptr.y - 450) < 60; for (const [x, t, h] of [[-110, 'YES', hot], [110, 'NO', 0]]) { c.beginPath(); c.roundRect(x - 88, 28, 176, 72, 20); c.fillStyle = h ? '#ff3b57' : '#c3cbe8'; c.fill(); c.font = '700 44px "Liberation Sans"'; c.fillStyle = h ? '#fff' : '#39436e'; c.fillText(t, x, 80); }
  c.restore(); c.save(); c.translate(s.ptr.x + 4 * Math.sin(s.t * 7), s.ptr.y); c.scale(1.5, 1.5); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 46); c.lineTo(11, 36); c.lineTo(19, 54); c.lineTo(28, 50); c.lineTo(20, 32); c.lineTo(34, 32); c.closePath(); c.strokeStyle = '#111'; c.lineWidth = 7; c.lineJoin = 'round'; c.stroke(); c.fillStyle = '#fff'; c.fill(); c.restore();
}
function clones(s) { // Ctrl+V
  if (!s.clones.length || s.cloneA < .02) return;
  for (const q of s.clones) { const u = E.back(cl((s.t - q.t0) / .14)); c.save(); c.globalAlpha = s.cloneA; const X = s.x + q.dx, Y = FLOOR - LH; c.translate(X, Y); c.scale(u, u); c.translate(-X, -Y); spark({...s, x: X, up: s.up + (s.j > 5 ? [28, -30, 52][q.i] * cl(s.j / 60) : 0), q: s.q, ang: s.ang + [-14, 10, -24][q.i]}); c.restore(); }
}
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
}function draw(s, C) {
  c.setTransform(1, 0, 0, 1, 0, 0); c.filter = 'none'; c.drawImage(desk, 0, 0, W, H);
  if (s.slo > .01) { c.fillStyle = `rgba(6,6,20,${.42 * s.slo})`; c.fillRect(0, 0, W, H); } // the room goes quiet
  const M = [.9987, -.0517, .0252, .9997, 51, 335];
  c.fillStyle = '#07080b'; glass(-2, 58); c.fill(); c.save(); glass(24, 36); c.clip(); c.save(); c.transform(...M);
  const sk = c.createLinearGradient(0, 0, 0, FLOOR); sk.addColorStop(0, blend(blend('#0a0f26', '#1f0718', s.redA || 0), '#1a0b33', s.slo)); sk.addColorStop(1, blend(blend('#121a40', '#3a1030', s.redA || 0), '#3a1650', s.slo)); c.fillStyle = sk; c.fillRect(-20, -20, SW + 60, SH + 60);
  c.save(); c.translate(s.zx, s.zy); c.scale(s.z, s.z); c.translate(-s.zx, -s.zy);
  for (let i = 0; i < 16; i++) disc((i * 211 + 60) % SW, (i * 97 + 40) % 520 + 30, 2 + (i % 3) + wob(s, 12, i) * .8, '#8794d8');
  { const g = '01{};'; c.textAlign = 'center'; for (let i = 0; i < 26; i++) { const x = 30 + (i * 137) % (SW - 40), y = ((i * 211) % 760 + 760 * (s.t / END) * (1 + i % 3)) % 760 + 200; c.globalAlpha = .1 + .08 * (i % 3); mono(g[i % 5], x, y, blend(LIME, RED, s.redA || 0), 30); } c.globalAlpha = 1; }
  if (s.slo > .02) { // dust hanging in the air, and speed lines at the edges
    for (let k = 0; k < 26; k++) { c.globalAlpha = s.slo * (.25 + .5 * rnd(k, 5)); disc(rnd(k, 1) * SW + s.t * 26 * (rnd(k, 3) - .5), 120 + rnd(k, 2) * 780 - s.t * 9 % 40, 2.5 + 5 * rnd(k, 4), '#e9dcff'); } c.globalAlpha = 1;
  }
  c.save(); c.translate(0, cl(s.cam, -28, 28));
  c.fillStyle = blend('#161e46', '#1d1238', s.slo); c.fillRect(-200, FLOOR, SW + 400, 900); c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(-200, FLOOR, SW + 400, 3);
  codebar(s); word(s); if (s.cake.on) cake(s.cake.x, TOPY - s.cake.y, 0, 1);
  if (s.b.on && s.b.y < 600) bug(s, s.b);
  swarm(s); clones(s);
  if (s.slo > .05) s.hist.slice(0, -1).forEach((h, i) => spark({...s, ...h, held: '', shake: 0}, [i % 2 ? '#39d0ff' : '#ff4fa3', s.slo * (.1 + .07 * i)]));
  spark(s); glove(s); if (s.hand.on) codebar(s); cakes(s); if (s.b.on && s.b.y >= 600) bug(s, s.b); if (s.k.out && !s.held) cursorI(s);
  if (s.semi.on) { c.save(); c.translate(s.semi.x, s.semi.y); c.rotate(s.semi.r * RAD); c.globalAlpha = .6; c.filter = 'blur(12px)'; disc(0, 0, 40 * s.semi.z, LIME); c.filter = 'none'; c.globalAlpha = 1; semicolon(1.6 * s.semi.z); c.restore(); }
  dialog(s); if (s.dlg > .02) spark(s); effects(s);
  // caption
  const cap = [['SPARK ', '#fff', 1], ['vs. ', TEAL, 1], ...[...WORD].map((ch, i) => [ch, s.col, i === I && !s.k.on ? .15 : 1])]; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.font = '700 60px "Liberation Sans"'; let x = SW / 2 - cap.reduce((a, q) => a + c.measureText(q[0]).width, 0) / 2;
  cap.forEach(([t, col, a]) => { c.globalAlpha = a; c.fillStyle = col; c.fillText(t, x, FLOOR + 116); x += c.measureText(t).width; }); c.globalAlpha = 1;
  c.restore(); c.restore();
  if (s.slo > .02) { // vignette, streaks, film bars
    const X = s.zx, Y = s.zy; c.save(); for (let k = 0; k < 34; k++) { const a = k / 34 * 6.283 + rnd(k, 1) * .15, r0 = 560 + 130 * rnd(k, 2 + Math.floor(s.fr / 4) % 5), w = .012 + .02 * rnd(k, 3); c.globalAlpha = .45 * s.slo; c.beginPath(); c.moveTo(X + Math.cos(a) * r0, Y + Math.sin(a) * r0); c.lineTo(X + Math.cos(a - w) * 1500, Y + Math.sin(a - w) * 1500); c.lineTo(X + Math.cos(a + w) * 1500, Y + Math.sin(a + w) * 1500); c.fillStyle = '#fff'; c.fill(); } c.restore();
    const v = c.createRadialGradient(X, Y, 330, X, Y, 860); v.addColorStop(0, 'rgba(10,2,24,0)'); v.addColorStop(1, `rgba(10,2,24,${.75 * s.slo})`); c.fillStyle = v; c.fillRect(-20, -20, SW + 60, SH + 60);
    c.fillStyle = '#05060a'; c.fillRect(-30, -40, SW + 80, 40 + (s.nb ? 0 : 104) * s.slo); c.fillRect(-30, SH + 40 - 300 * s.slo, SW + 80, 400);
  }
  { // the line under the word
    const big = s.big2, u = E.back(cl((s.t - s.dayAt) / .16)), y = mix(FLOOR + 214, SH - 118, s.slo), txt = s.count ? 'cake = ' + Math.round(mix(s.count[2], s.count[3], E.in(cl((s.t - s.count[0]) / s.count[1])))).toLocaleString('en') : s.line2; c.textAlign = 'center';
    if (s.msg) { const v = E.back(cl((s.t - s.dayAt - .65) / .18)); c.save(); c.globalAlpha = cl(u); c.font = '700 50px "Liberation Sans"'; c.fillStyle = '#fff'; c.fillText('An error is not the end.', SW / 2, FLOOR + 206); c.globalAlpha = cl(v); c.translate(SW / 2, FLOOR + 316); c.scale(mix(.6, 1, v), mix(.6, 1, v)); c.font = '400 84px Anton'; c.fillStyle = GOLD; c.fillText('TRY ONE MORE TIME.', 0, 0); c.restore(); }
    else { c.save(); c.translate(SW / 2, y); c.scale(mix(.6, 1, u), mix(.6, 1, u)); c.font = big ? '400 84px Anton' : `700 ${mix(48, 58, s.slo)}px "Liberation Sans"`; c.fillStyle = big ? '#fff' : blend('#b9c3f2', '#ffffff', s.slo); c.fillText(txt, 0, big ? 12 : 0); c.restore(); }
  }
  if (s.tool > .01) {
    c.save(); c.globalAlpha = s.tool; c.translate(0, -60 * (1 - s.tool)); c.textAlign = 'left'; c.fillStyle = '#26262a'; c.fillRect(-20, -30, SW + 60, 88); c.fillStyle = '#f0f0f3'; c.font = '26px "Liberation Sans"'; c.fillText('‹', 18, 38); c.fillText('SPARK vs. CODING', 46, 38); c.fillStyle = '#8a8a92'; c.font = '17px "Liberation Mono"'; c.fillText('1080 × 1920', 312, 37);
    [0, 1, 2, 3].forEach(i => { const X = SW - 194 + i * 46; c.fillStyle = i === 1 ? '#ff453a' : '#3a3a40'; c.beginPath(); c.roundRect(X, 13, 33, 33, 8); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); if (i === 0) c.arc(X + 16, 30, 7, 3, 6.8); if (i === 1) { c.moveTo(X + 10, 36); c.lineTo(X + 23, 23); } if (i === 2) c.arc(X + 16, 30, 7, 0, 7); if (i === 3) c.rect(X + 10, 23, 13, 13); c.stroke(); }); c.restore();
  }
  { // the new letter hangs from the pencil
    const u = s.box ? 0 : s.t > C.back ? E.io(cl((s.t - C.back) / (C.end - C.back - .15))) : -1; s.pen = null;
    if (s.box) { const v = E.in(cl((s.t - C.drop + .22) / .22)); s.pen = [LX[I], mix(FLOOR - 300, FLOOR, v)]; }
    else if (u >= 0) s.pen = [mix(1100, LX[I], u), FLOOR - 300 - 160 * Math.sin(Math.PI * u)];
    if (s.pen) { c.save(); c.translate(s.pen[0], s.pen[1]); ibeam(s, LIME); c.strokeStyle = '#fff'; c.lineWidth = 3.5; c.strokeRect(-60, -LH - 12, 120, LH + 24); for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) { if (!i && !j) continue; const hot = i === 1 && j === -1; c.fillStyle = hot ? '#ff453a' : '#fff'; c.fillRect(i * 60 - 9, -LH / 2 + j * (LH / 2 + 12) - 9, 18, 18); c.strokeStyle = hot ? '#fff' : TEAL; c.lineWidth = 3; c.strokeRect(i * 60 - 9, -LH / 2 + j * (LH / 2 + 12) - 9, 18, 18); } c.restore(); }
  }
  for (const e of s.fx) if (e.kind === 'flash') { c.fillStyle = `rgba(255,255,255,${.85 * (1 - (s.t - e.t0) / e.d)})`; c.fillRect(-20, -20, SW + 60, SH + 60); }
  const gl = c.createLinearGradient(0, 0, SW * .75, SH * .55); gl.addColorStop(0, 'rgba(255,255,255,.17)'); gl.addColorStop(.55, 'rgba(255,255,255,.03)'); gl.addColorStop(.56, 'rgba(255,255,255,0)'); c.fillStyle = gl; c.fillRect(-20, -20, SW + 60, SH + 60);
  c.restore(); c.restore();
  // the pencil brings the letter, lies down, and comes back at the very end
  const rest = [262, 178, -5.6 * RAD], hand = -58 * RAD, tip = p => toPage(p[0] + 60, p[1] - LH - 12);
  if (s.box) { const h = tip(s.pen); pencil(h[0], h[1], hand); }
  else if (s.t > C.back) { const u = E.io(cl((s.t - C.back) / .3)), h = tip(s.pen); pencil(mix(rest[0], h[0], u), mix(rest[1], h[1], u), mix(rest[2], hand, u), .45 + .55 * u); }
  else { const u = E.io(cl((s.t - C.drop - .08) / .8)), h = tip([LX[I], FLOOR]); pencil(mix(h[0], rest[0], u), mix(h[1], rest[1], u) - 60 * Math.sin(Math.PI * u), mix(hand, rest[2], u), 1 + .8 * Math.sin(Math.PI * u) - .55 * u); }
}
