// SPARK vs. FOCUS. One deterministic simulation and one drawing function. Story time can run slower than film time: that is the slow motion.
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

const WORD = 'FOCUS', LW = [135, 230, 155, 155, 150], LH = 230, LX = [98.5, 293, 497.5, 664.5, 829], O = 1, HOME = 455, TOPY = FLOOR - LH;
const HAZE = '#8088b4', SKY = '#4cc9ff', GOLD = '#ffc93d', PINK = '#ff3b57';
let END = 23.6;
// ---------------------------------------------------------------- the clock: story seconds for every film frame
const slowAt = (C, t) => C.slow.find(w => t >= w.a - 1e-9 && t < w.b - 1e-9);
const speed = (C, t) => { const w = slowAt(C, t); return C.rate * (w ? mix(1, w.k, cl((t - w.a) / .03)) : 1); };
function clock(C) { const a = [0]; while (a[a.length - 1] < C.end) a.push(a[a.length - 1] + speed(C, a[a.length - 1]) / 60); a.pop(); return a; }
const frames = C => clock(C).length;

// ---------------------------------------------------------------- Spark's poses (y up; hands from the chest, feet from x on the floor)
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
};

function makeSim(C) {
  END = C.end;
  const s = {
    t: 0, col: HAZE, cA: HAZE, cB: HAZE, cT: -9, tool: 1, box: 1, blur: 9, pct: 0, line2: 'just one look', dayAt: -9, gold: 0, glow: 0, msg: 0,
    p: {...P.stare}, x: HOME - 5, j: 0, up: LH, off: 0, f: 1, mood: 'spiral', run: 0, tread: 0, phase: 0, vx: 0, shake: 0, hide: 0, lotus: 0,
    q: 0, qv: 0, hl: [0, 0], hv: [0, 0], d: [...WORD].map(() => ({sy: 1, sv: 0, r: 0, rv: 0, y: 0, yv: 0})), L: [...WORD].map(() => ({x: 0, y: 0, r: 0, lit: 1})),
    o: {x: LX[O], y: FLOOR - 115, r: 0, ap: .0, gx: .6, gy: -.5, mad: 0, crack: 0, tape: 0, sq: 1, sv: 0, out: 0, joy: 0},
    m: {on: 1, x: 672, y: 0, r: 44, big: 0, mouth: 0, mad: 0, sad: 0, gap: 0, wear: '', n: '1', sq: 1, sv: 0, back: 0, rot: 0, hum: 1}, g: {size: .1, wilt: 1, bloom: 0, joy: 0, sq: 1, sv: 0}, beard: 0, sky: 0, sun: -1, bul: [], beam: 0, suck: 0,
    fx: [], cam: 0, camv: 0, slo: 0, z: 1, zx: 470, zy: 560, hist: [], tw: new Map(), fr: -1,
  };
  const ev = [], later = [], ids = new Map(), o = s.o, m = s.m, g = s.g;
  const at = (t, f) => ev.push({t, f}), at2 = (dt, f) => later.push({t: s.t + dt, f});
  const id = q => { if (!ids.has(q)) ids.set(q, ids.size); return ids.get(q); };
  const tw = (q, k, to, d, e = E.io) => { s.tw.set(id(q) + k, {o: q, k, a: q[k], b: to, t0: s.t, d: Math.max(d, .001), e}); };
  const pose = (n, d, e = E.out, more = {}) => { s.lotus = n === 'lotus' ? 1 : 0; for (const [k, v] of Object.entries({...P[n], ...more})) tw(s.p, k, v, d, e); };
  const fx = (kind, q = {}) => s.fx.push({kind, t0: s.t, d: .5, ...q});
  const all = f => s.d.forEach((d, i) => { const q = typeof f === 'function' ? f(i) : f; for (const k in q) d[k] += q[k]; });
  const color = (to, d = .16) => { s.cA = s.col; s.cB = to; s.cT = s.t; s.cD = d; };
  const say = (ch, q = {}) => fx('shout', {ch, d: .6, x: 255, y: TOPY - 105, c: '#fff', s: .9, ...q});
  const shoutO = (ch, q = {}) => { say(ch, q); o.sv += 5; };
  const shoutM = (ch, q = {}) => { say(ch, {x: 690, y: 330, c: '#ffd0d6', ...q}); m.sv += 5; };
  const words = t => { s.line2 = t; s.dayAt = s.t; };
  const jump = (h, d, land = 1) => { tw(s, 'j', h, d * .5, E.out); at2(d * .5, () => tw(s, 'j', 0, d * .5, E.in)); at2(d, () => { s.qv += 3 * land; }); };
  const face = (f, d = .1) => tw(s, 'f', f, d);
  const boomAt = (x, y, r = 170) => { fx('flash', {d: .11}); fx('ring', {x, y, d: .5}); fx('burst', {x, y, r, d: .34}); s.camv = 1200; };
  const ping = (ch, q = {}) => { fx('ping', {d: .5}); say(ch, {x: m.x + 10, y: TOPY - m.y - 130, s: .55, c: '#ffd0d6', ...q}); m.sv += 6; };

  // ------------------------------------------------ the hook: turn the lens until the word is sharp
  at(C.turn, () => { tw(o, 'r', 62, C.snap - C.turn, E.io); tw(s, 'blur', 13, .22, E.out); at2(.24, () => tw(s, 'blur', 0, C.snap - C.turn - .24, E.in)); });
  at(C.snap, () => { s.box = 0; tw(s, 'tool', 0, .3); s.blur = 0; color(SKY); all(i => ({yv: -260 - 60 * (i % 2), sv: 4})); fx('burst', {x: LX[O], y: FLOOR - 115, r: 130, d: .3}); s.camv = 400; tw(o, 'r', 90, .2, E.back); words('caught you'); });
  at(C.open, () => { tw(o, 'ap', 1, .14, E.back); s.mood = 'dot'; m.hum = 0; m.sv -= 5; });
  at(C.open + .2, () => { fx('lock', {d: .5, x: HOME + 30, y: 590}); });
  at(C.bark, () => { shoutO('FOCUS!'); o.mad = 1; s.mood = 'wide'; face(-1, .08); pose('star', .1); jump(130, .34); s.camv = 500; tw(m, 'x', 829, .22, E.lin); m.back = 1; tw(m, 'y', 70, .1, E.out); at2(.12, () => tw(m, 'y', -190, .16, E.in)); all(i => ({yv: -300})); });
  at(C.bark + .34, () => { pose('salute', .12, E.back); s.mood = 'dot'; });

  // ------------------------------------------------ what this was all about: one small plant
  at(C.goal, () => { tw(o, 'mad', 0, .2); tw(o, 'gx', -1, .12); tw(o, 'gy', -.5, .12); face(-1); pose('bend', .22); s.mood = 'wide'; words('oh no. my plant.'); fx('mark', {ch: '!', d: .6}); g.sv -= 5; });
  at(C.goal + .45, () => { say('*cough*', {x: 150, y: TOPY - 190, s: .42, c: '#d9e6b0', d: .55}); g.sv += 6; });
  // ------------------------------------------------ concentration: he floats, as long as nothing pings
  at(C.lotus, () => { pose('lotus', .25, E.out); s.mood = 'shut'; tw(s, 'x', HOME, .2); face(1); tw(o, 'mad', 0, .3); tw(o, 'gx', .5, .2); s.pct = 1; });
  at(C.lotus + .3, () => { tw(s, 'off', 150, 1.5, E.io); tw(s, 'pct', 42, 1.5, E.lin); s.count = 1; o.joy = 1; tw(s, 'glow', .35, 1); tw(g, 'wilt', 0, 1.1); tw(g, 'size', .32, 1.5); g.joy = 1; words(''); });
  at(C.ping1, () => { m.y = -190; tw(m, 'y', 0, .16, E.back); ping('ping', {y: TOPY - 130}); s.mood = 'one'; s.qv += 2; o.joy = 0; tw(o, 'gx', 1, .1); g.joy = 0; });
  at(C.ping1 + .35, () => { s.mood = 'shut'; fx('sweat', {d: 1.1}); });
  at(C.ping2, () => { m.back = 0; tw(m, 'x', 700, .24, E.lin); tw(m, 'y', 60, .12, E.out); at2(.12, () => tw(m, 'y', 0, .12, E.in)); });
  at(C.ping2 + .24, () => { ping('ping?'); s.mood = 'one'; tw(s, 'off', 120, .3); s.shake = 1; });
  at(C.ping3, () => { ping('PING!', {s: .8}); m.sv += 5; s.mood = 'one'; tw(s, 'pct', 30, .4); });
  at(C.look, () => { s.shake = 0; s.mood = 'heart'; words('just one look'); s.count = 0; tw(s, 'glow', 0, .3); face(1); pose('reach', .6, E.io); tw(s, 'off', 60, .6); tw(o, 'gx', .9, .1); });
  at(C.look + .16, () => { shoutO('NOOOOO!', {d: .5, s: .72, x: 335, y: 335, c: '#8fe0ff'}); tw(m, 'y', 126, .4, E.out); tw(o, 'ap', 1.25, .1); });
  at(C.tap, () => { boomAt(640, 560, 150); s.pct = 0; words('focus 0%'); m.hum = 0; s.mood = 'spiral'; pose('stare', .25, E.io); tw(s, 'off', 0, .25, E.in); tw(m, 'x', 715, .2); tw(m, 'y', 0, .25, E.in); color(HAZE); tw(s, 'blur', 5, .3); tw(o, 'ap', .55, .4); });
  // ------------------------------------------------ five minutes
  at(C.later1, () => { words('5 minutes later'); s.sun = 0; tw(s, 'sun', 4, C.huh - C.later1, E.in); m.tick = [s.t, C.huh - C.later1, 1, 99]; tw(m, 'r', 150, C.huh - C.later1, E.io); tw(m, 'x', 762, C.huh - C.later1); tw(m, 'big', 1, 1.1); m.joy = 1; tw(s, 'beard', 1, C.huh - C.later1 - .1, E.lin); tw(g, 'wilt', 1, 1.8); tw(g, 'size', .1, 2.4); tw(o, 'gy', .4, 1); });
  at(C.later2, () => { words('5 HOURS later'); s.camv = 250; });
  at(C.later3, () => { words('5 DAYS later'); s.camv = 350; tw(o, 'ap', .15, .5); });
  for (let k = 0; k < 6; k++) at(C.later1 + .3 + k * .36, () => { m.sv += 3.5; fx('gulp', {d: .3}); });
  at(C.huh, () => { s.tw.delete(id(s) + 'sun'); s.sun = -1; s.sky = 0; m.tick = 0; m.n = '99+'; m.joy = 0; s.mood = 'dot'; say('huh?', {x: 455, y: 335, s: .62, c: MINT}); words('…'); pose('stare', .12, E.back, {lean: 2, head: -12, rhx: 34, rhy: 12}); tw(o, 'ap', .9, .1); });
  at(C.huh + .32, () => { fx('mark', {ch: '?', d: .4}); m.sv -= 7; tw(m, 'mouth', .1, .1); });
  at(C.burp, () => { m.sv += 9; tw(m, 'mouth', 1.2, .06, E.out); say('BUUURP', {x: 470, y: 300, s: .95, c: '#ffc3f0', d: .6}); words('thank you. more.'); s.beard = 0; fx('beard', {d: 1.1, x: s.x + 40, y: TOPY - 170}); pose('blown', .08); s.mood = 'wide'; jump(100, .35); s.camv = 900; s.shake = 1; all(i => ({yv: i > 1 ? -420 : -200})); m.mad = 1; fx('wind', {d: .5}); });

  at(C.fall - .12, () => pose('flop', .12, E.in)); at(C.fall, () => { s.qv += 3; });
  at(C.roar, () => { tw(m, 'mouth', 1, .1, E.back); shoutM('FEED ME!', {s: .95, x: 640, d: .6}); s.camv = 700; s.shake = 1; words('uh oh'); tw(o, 'ap', .8, .1); o.mad = 1; });
  at(C.roar + .2, () => { pose('guard', .15, E.back); s.mood = 'wide'; });

  // ------------------------------------------------ bullet time
  [[11.70, 300, '@'], [11.77, 214, 'h'], [11.84, 372, '!'], [11.91, 262, 'LOL'], [11.99, 330, 'h'], [12.07, 226, '?!'], [12.15, 290, 'h'], [12.23, 206, '@'], [12.31, 352, '!']].forEach(([t, h, k], i) => at(t, () => { s.bul.push({t0: s.t, d: .52, h, k, i}); m.sv += 3; }));
  at(C.fire, () => { words('new notification x99'); });
  at(C.lean, () => { s.shake = 0; pose('matrix', .16, E.out); s.mood = 'dot'; words('not today.'); });
  at(C.ha - .1, () => { pose('stand', .1, E.back); });
  at(C.ha, () => { pose('star', .12, E.back); s.mood = 'happy'; jump(70, .24); say('HA!', {x: 300, y: 420, s: 1, c: MINT}); tw(m, 'mouth', .3, .1); });
  at(C.bop - .3, () => { s.bul.push({t0: s.t, d: .3, h: 312, k: 'h', i: 0, to: HOME + 46}); });
  at(C.bop, () => { fx('burst', {x: HOME + 40, y: TOPY - 330, d: .28}); fx('heart', {x: HOME + 20, y: TOPY - 400, d: .7}); pose('groggy', .1, E.out, {lean: -14}); s.qv += 3; s.mood = 'spiral'; words('…today.'); s.camv = 400; });
  // ------------------------------------------------ the pull
  at(C.hyp, () => { tw(m, 'mouth', 1, .15); m.tick = [s.t, 1.3, 99, 999]; tw(m, 'r', 172, 1.4, E.lin); s.suck = 1; o.mad = 1; });
  at(C.suck, () => { pose('pulled', .2); tw(s, 'x', 505, 1.15, E.in); words("can't. look. away."); });
  at(C.suck + .45, () => { shoutO('HEY!', {s: .9}); });
  at(C.jump - .15, () => { tw(o, 'y', FLOOR - 100, .14); o.sv -= 6; });
  at(C.jump, () => { o.out = 1; m.tick = 0; m.n = '999+'; tw(o, 'x', 612, .5, E.lin); tw(o, 'y', 520, .5, E.out); tw(o, 'r', 450, .5, E.lin); fx('dust', {x: LX[O], y: 0, d: .5, n: 1}); fx('dust', {x: LX[O], y: 0, d: .5, n: -1}); s.L[O].lit = .25; });
  at(C.jump + .1, () => { tw(m, 'x', 772, .12, E.out); at2(.14, () => tw(m, 'x', 735, .24, E.in)); s.mood = 'wide'; words('NOT MY SPARK'); tw(m, 'mouth', 1.25, .3); });
  at(C.crunch, () => { boomAt(640, 520, 180); fx('glass', {d: 1.1, x: 630, y: 520}); o.crack = 1; s.suck = 0; tw(m, 'mouth', .35, .06); m.sv -= 7; tw(m, 'x', 770, .3, E.out); pose('blown', .08); tw(s, 'x', HOME + 5, .35, E.out); jump(110, .4); tw(o, 'x', LX[O], .5, E.lin); tw(o, 'y', 420, .2, E.out); at2(.2, () => tw(o, 'y', FLOOR - 115, .3, E.in)); tw(o, 'r', 78, .5, E.lin); o.mad = 0; words('CRACK'); m.gap = 1; fx('tooth', {d: .8, x: 690, y: 560}); });
  at(C.crunch + .4, () => { pose('stand', .15, E.back); face(-1); });
  at(C.clunk, () => { o.out = 0; s.L[O].lit = 1; o.sv -= 8; s.camv = 700; tw(o, 'ap', .28, .3); tw(o, 'gx', 0, .2); o.gy = .5; tw(s, 'blur', 8, .3); all(i => ({yv: i === 1 ? 0 : -240})); });

  at(C.ow, () => { shoutM('OW.', {s: .6, y: 345, x: 750, d: .35}); m.mad = 0; m.sad = 1; });
  // ------------------------------------------------ and then Spark looks at the right thing
  at(C.mourn, () => { pose('bend', .3); s.mood = 'half'; words('…O?'); s.qv += 1; });
  for (let k = 0; k < 4; k++) at(C.laugh + k * .16, () => { m.sad = 0; m.sv += 5; m.joy = 1; tw(m, 'mouth', k % 2 ? .4 : .9, .08); say('HA', {d: .42, x: [600, 780, 640, 800][k], y: [330, 300, 260, 360][k], s: .85, c: '#ffd0d6'}); });
  at(C.away, () => { m.joy = 0; words('you okay?'); tw(o, 'gx', .7, .2); tw(o, 'gy', -.6, .2); m.tick = [s.t, C.no - C.away, 999, 46]; tw(m, 'r', 80, C.no - C.away, E.lin); tw(g, 'wilt', .35, C.no - C.away); g.joy = 0; tw(m, 'mouth', 0, .2); tw(s, 'blur', 4, 1); tw(o, 'ap', .7, .5); });
  // it gets hungry. it gets creative
  at(C.hey, () => { shoutM('hey.', {s: .6, y: 325, x: 750, d: .5}); m.mad = 0; m.sad = 1; });
  at(C.pizza, () => { m.wear = 'pizza'; m.sv += 7; shoutM('FREE PIZZA!', {s: .62, y: 330, x: 690, d: .8}); m.sad = 0; });
  at(C.tempt, () => { s.mood = 'heart'; face(1, .1); pose('bend', .15, E.out, {lean: 8, head: 10}); m.sv += 3; words('…pizza?'); m.tick = [s.t, .35, 580, 760]; tw(m, 'r', 134, .3, E.back); });
  at(C.ahem, () => { say('AHEM.', {x: 262, y: TOPY - 95, s: .7, c: '#fff', d: .5}); o.sv += 5; tw(o, 'mad', 1, .08); s.mood = 'shut'; face(-1, .08); pose('bend', .15); words('right. sorry.'); m.tick = [s.t, C.no - C.ahem, 760, 46]; tw(m, 'r', 80, C.no - C.ahem, E.lin); });
  at(C.ahem + .4, () => { m.wear = ''; tw(o, 'mad', 0, .2); s.mood = 'half'; });
  at(C.work, () => { m.wear = 'tie'; m.sv += 7; shoutM("IT'S… WORK.", {s: .58, y: 380, x: 690, d: .8}); words('nice tie.'); });
  at(C.work + .3, () => { s.mood = 'one'; }); at(C.work + .6, () => { s.mood = 'half'; });
  at(C.tantrum, () => { m.wear = ''; m.sad = 1; shoutM('LOOK AT MEEE!', {s: .6, y: 400, x: 675, d: .7}); words('wait a second…'); [0, .15, .3, .45].forEach(q => at2(q, () => { tw(m, 'y', 46, .075, E.out); tw(m, 'rot', q % .3 ? 14 : -14, .07); at2(.08, () => tw(m, 'y', 0, .06, E.in)); })); at2(.62, () => tw(m, 'rot', 0, .08)); });
  at(C.aha, () => { fx('mark', {ch: '!', d: .7}); s.mood = 'dot'; words('it eats ATTENTION'); g.joy = 1; tw(g, 'wilt', .15, .2); pose('stand', .15, E.back); s.qv += 2; });
  at(C.no, () => { say('NO.', {x: 300, y: 330, s: 1.05, c: MINT}); s.mood = 'happy'; pose('shout', .12, E.back); s.camv = 300; tw(o, 'ap', 1, .2); o.mad = .6; m.tick = 0; });
  at(C.mad, () => { m.sad = 0; m.mad = 2; m.n = '999+'; tw(m, 'r', 146, .3, E.back); g.joy = 0; tw(m, 'mouth', 1, .2); s.camv = 400; words('uh oh. again.'); s.mood = 'wide'; pose('guard', .12); face(1); });
  // ------------------------------------------------ US
  at(C.us - .1, () => [3, 4].forEach(i => { s.d[i].sv -= 7; }));
  at(C.us, () => { s.L.forEach((l, i) => { tw(l, 'lit', i > 2 ? 1 : .2, .08); }); color(TEAL, .08); say('US!', {x: 330, y: 330, s: 1.3, c: '#7ff0e2'}); words('it takes US'); s.blur = 0; [3, 4].forEach(i => { tw(s.L[i], 'y', -170, .08, E.out); at2(.14, () => tw(s.L[i], 'y', 0, .26, E.io)); s.d[i].sv += 6; }); tw(m, 'y', 330, .3, E.out); tw(m, 'x', 800, .3); tw(m, 'rot', -24, .3); m.sv += 7; s.camv = -700; fx('burst', {x: 750, y: TOPY - 130, r: 120, d: .3}); });
  at(C.us + .05, () => { o.out = 1; o.mad = .7; tw(o, 'y', 470, .3, E.back); tw(o, 'x', 590, .3, E.io); tw(o, 'r', 360, .3, E.out); });
  at(C.catch - .1, () => { pose('aim', .1, E.back); s.mood = 'mad'; tw(s, 'x', 438, .1); });
  at(C.catch, () => { o.sv -= 5; o.gx = .8; o.gy = -.5; s.charge = s.t; tw(s, 'glow', 1, .45, E.in); tw(m, 'y', 250, .5, E.io); tw(m, 'x', 775, .5); tw(m, 'mouth', 1.25, .3); words('ready…'); });
  at(C.beam, () => { s.beam = 1; boomAt(590, 470, 170); color(GOLD, .3); s.L.forEach(l => tw(l, 'lit', 1, .2)); s.L[O].lit = .25; say('FOCUS!', {x: 330, y: 250, s: 1.25, c: '#ffe08a', d: .75}); words('focus 100%'); s.pct = 100; m.tick = [s.t, .8, 999, 0]; tw(m, 'r', 34, .85, E.in); tw(m, 'x', 835, .4, E.out); tw(m, 'y', 375, .85, E.out); m.mad = 0; m.sad = 1; tw(m, 'mouth', .5, .2); });
  for (let k = 0; k < 7; k++) at(C.beam + k * .11, () => { s.camv += k % 2 ? 420 : -420; });
  at(C.zero, () => { s.beam = 0; tw(s, 'glow', .2, .2); m.big = 0; m.mouth = 0; m.gap = 0; m.n = '0'; m.tick = 0; m.r = 44; tw(m, 'rot', 0, .2); tw(m, 'y', 0, .24, E.in); s.mood = 'dot'; });
  at(C.zero + .24, () => { m.sv -= 7; words('starved.'); say('aw.', {x: 815, y: TOPY - 130, s: .5, c: '#ffd0d6'}); });
  at(C.poof, () => { m.on = 0; fx('burst', {x: 815, y: TOPY - 44, r: 70, d: .3}); });
  at(C.home, () => { tw(o, 'x', LX[O], .32, E.lin); pose('stand', .2, E.back); tw(o, 'y', 260, .14, E.out); at2(.14, () => tw(o, 'y', FLOOR - 115, .18, E.in)); tw(o, 'r', 90, .32); o.mad = 0; });
  at(C.home + .32, () => { o.out = 0; s.L[O].lit = 1; o.sv -= 7; s.camv = 500; o.tape = 1; });
  at(C.grow - .1, () => { face(-1); pose('bend', .2); s.mood = 'dot'; o.gx = -1; o.gy = -.7; words('now. the plant.'); });
  at(C.grow + .1, () => { s.mood = 'happy'; tw(g, 'wilt', 0, .3); g.joy = 1; g.sv += 5; tw(s, 'glow', .35, .4); });
  [[.2, .3], [.5, .5], [.8, .72], [1.1, .92]].forEach(([q, z]) => at(C.grow + q, () => { tw(g, 'size', z, .2, E.back); g.sv += 6; }));
  at(C.grow + .55, () => { pose('stand', .3, E.out, {head: -12}); words('what you look at…'); });
  at(C.top - .1, () => { g.sv -= 8; });
  at(C.top, () => { tw(g, 'bloom', 1, .3, E.back); tw(g, 'size', 1, .2); g.sv += 8; s.gold = 1; o.joy = 1; s.mood = 'happy'; pose('star', .12); jump(100, .45); fx('flash', {d: .09}); fx('petals', {d: 2.6, x: 120, y: 400}); fx('confetti', {d: 2.3, n: 70}); fx('ring', {x: 100, y: 400, d: .5}); s.camv = 900; say('IT GREW!', {x: 690, y: 470, s: .85, c: '#ffe08a', d: .6}); all(i => ({yv: -480 - 50 * (i % 2), sv: 5})); words('…GROWS.'); });
  at(C.msg, () => { s.msg = 1; s.dayAt = s.t; pose('lotus', .3); s.mood = 'happy'; tw(s, 'off', 110, 1.4); tw(s, 'glow', .4, 1); face(1); });
  // ------------------------------------------------ human after all
  at(C.back, () => { s.msg = 0; words('…'); Object.assign(m, {on: 1, x: 990, y: 0, r: 44, n: '1', big: 0, mouth: 0, mad: 0, sad: 0, rot: 0, back: 0, sq: 1, sv: 0}); tw(m, 'x', 672, .5, E.lin); [0, .17, .34].forEach(q => at2(q, () => { tw(m, 'y', 50, .085, E.out); at2(.085, () => tw(m, 'y', 0, .08, E.in)); })); });
  at(C.peek, () => { ping('ping'); s.mood = 'one'; o.joy = 0; tw(o, 'gx', .9, .1); tw(o, 'gy', -.4, .1); });
  at(C.one + .22, () => { say('AGAIN?!', {x: 262, y: TOPY - 95, s: .66, d: .5}); o.sv += 5; tw(o, 'gx', .9, .05); g.joy = 0; });
  at(C.one, () => { words('just one look'); s.mood = 'spiral'; tw(s, 'off', 0, .4, E.io); tw(s, 'glow', 0, .3); pose('stare', .4, E.io); tw(s, 'x', HOME - 5, .3); m.hum = 1; s.gold = 0; s.pct = 0; });
  at(C.blur, () => { tw(o, 'ap', 0, .25, E.io); color(HAZE, .3); tw(s, 'blur', 9, .5); tw(o, 'r', 0, .5); tw(g, 'bloom', 0, .3); tw(g, 'size', .1, .6); tw(g, 'wilt', 1, .6); tw(s, 'tool', 1, .4); o.gx = .6; o.gy = -.5; });
  at(C.blur + .3, () => { o.crack = o.tape = 0; });
  ev.forEach((e, i) => e.i = i); ev.sort((a, b) => a.t - b.t || a.i - b.i);

  let n = 0, px = s.x, pu = LH, dt = 0;
  s.step = () => {
    s.fr++; if (s.fr) { dt = speed(C, s.t) / 60; s.t += dt; } else dt = 1e-4;
    const w = slowAt(C, s.t); // the picture reacts to slow motion in film time
    s.slo += ((w ? 1 : 0) - s.slo) * (w ? .12 : .3); if (w) { s.zx = w.x; s.zy = w.y; } s.z += ((w ? w.z : 1) - s.z) * (w ? .045 : .22); if (s.slo < .004) s.slo = 0; if (Math.abs(s.z - 1) < .001) s.z = 1;
    while (n < ev.length && ev[n].t <= s.t + 1e-6) ev[n++].f();
    for (let i = 0; i < later.length; i++) if (later[i].t <= s.t + 1e-6) { later.splice(i--, 1)[0].f(); }
    for (const [k, v] of s.tw) { const u = cl((s.t - v.t0) / v.d); v.o[v.k] = mix(v.a, v.b, v.e(u)); if (u >= 1) s.tw.delete(k); }
    if (m.tick) { const [a, d, p, q] = m.tick, v = Math.round(mix(p, q, cl((s.t - a) / d))); m.n = String(v); }
    if (s.count) s.line2 = 'focus ' + Math.round(s.pct) + '%';
    if (s.sun >= 0) s.sky = .5 - .5 * Math.cos(s.sun * 2 * Math.PI);
    s.col = blend(s.cA, s.cB, (s.t - s.cT) / (s.cD || .16));
    for (const d of s.d) {
      d.sv += ((1 - d.sy) * 420 - d.sv * 15) * dt; d.sy += d.sv * dt; d.rv += (-d.r * 330 - d.rv * 13) * dt; d.r += d.rv * dt;
      d.yv += 3600 * dt; d.y += d.yv * dt; if (d.y > 0) { if (d.yv > 220) d.sv -= d.yv * .008; d.y = 0; d.yv = 0; }
    }
    for (const q of [o, m, g]) { q.sv += ((1 - q.sq) * 420 - q.sv * 14) * dt; q.sq += q.sv * dt; }
    s.up = LH + s.j + s.off + (s.lotus && s.off > 20 ? 7 * Math.sin(s.t * 4) : 0);
    s.camv += (-s.cam * 900 - s.camv * 26) * dt; s.cam += s.camv * dt;
    const vx = (s.x - px) / dt, vu = (s.up - pu) / dt; px = s.x; pu = s.up; s.vx = vx; s.phase += Math.abs(vx) * dt / 118;
    const goal = -Math.min(.09, Math.abs(vu) / 9000);
    s.qv += ((goal - s.q) * 340 - s.qv * 17) * dt; s.q = cl(s.q + s.qv * dt, -.16, .2);
    const V = [vx + (s.p.lean - (s.pl ?? s.p.lean)) / dt * 2.2, -vu - (s.p.hy - (s.ph ?? s.p.hy)) / dt]; s.pl = s.p.lean; s.ph = s.p.hy;
    for (const i of [0, 1]) { s.hv[i] += ((-V[i] * .02 - s.hl[i]) * 420 - s.hv[i] * 22) * dt; s.hl[i] = cl(s.hl[i] + s.hv[i] * dt, -15, 15); }
    if (s.fr % 7 === 0) { s.hist.push({p: {...s.p}, x: s.x, up: s.up, f: s.f, hl: [...s.hl], lotus: s.lotus, ox: o.x, oy: o.y, mx: m.x, my: m.y, mr: m.r}); if (s.hist.length > 6) s.hist.shift(); }
    s.fx = s.fx.filter(f => s.t - f.t0 < f.d); s.bul = s.bul.filter(b => s.t - b.t0 < b.d);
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
  c.save(); const py = Math.max(L1[1][1], L2[1][1], hip[1]) + 6; c.translate(x, py); c.scale(1 + .7 * s.q, 1 - s.q); c.translate(-x, -py);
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
  if (s.beard > .02) { c.save(); c.translate(hd[0] + 10, hd[1] + 24); beardShape(s.beard, 5 * Math.sin(T * 9)); c.restore(); }
  arms.forEach(l => { line(l, DARK, 27); line(l, TEAL, 16); });
  c.restore(); s.hd = hd;
}


const rnd = (k, j) => { const v = Math.sin(k * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
const wob = (s, n, a = 0) => Math.sin(s.t * 2 * Math.PI * n / END + a); // fits the loop exactly
const pads = {};
function soft(w, h, px, fn) { // blur a small picture instead of the whole page
  if (px < .3) return fn(); const mk = k => pads[k] ||= Object.assign(document.createElement('canvas'), {width: 700, height: 460}).getContext('2d'), a = mk('a'), b = mk('b'), main = c;
  for (const q of [a, b]) { q.setTransform(1, 0, 0, 1, 0, 0); q.filter = 'none'; q.clearRect(0, 0, 700, 460); } a.translate(w / 2, h / 2); c = a; fn(); c = main; b.filter = `blur(${px}px)`; b.drawImage(a.canvas, 0, 0, w, h, 0, 0, w, h); c.drawImage(b.canvas, 0, 0, w, h, -w / 2, -h / 2, w, h);
}
const heart = () => { c.beginPath(); c.moveTo(0, 30); c.bezierCurveTo(-56, -8, -28, -46, 0, -20); c.bezierCurveTo(28, -46, 56, -8, 0, 30); c.closePath(); };

function lens(s) { // the O: a camera lens with opinions
  const o = s.o, R = 115, hex = R * .62 * cl(o.ap, 0, 1.3);
  c.save(); const lit = o.out ? 1 : s.L[O].lit;
  c.globalAlpha = lit; c.translate(o.x, o.y + (o.out ? 0 : s.d[O].y)); { const q = cl(o.sq, .6, 1.5); c.translate(0, R); c.scale(1 / Math.sqrt(q), q); c.translate(0, -R); }
  soft(340, 340, s.blur, () => {
  disc(0, 0, R + 6, DARK); disc(0, 0, R, s.col);
  c.save(); c.rotate(o.r * RAD); for (let k = 0; k < 28; k++) { c.rotate(Math.PI * 2 / 28); line([[0, -R + 5], [0, -R + (k % 7 ? 13 : 21)]], k % 7 ? 'rgba(8,12,31,.55)' : DARK, k % 7 ? 5 : 8); } c.restore();
  disc(0, 0, R * .74, DARK);
  c.save(); c.beginPath(); c.arc(0, 0, R * .68, 0, 7); c.clip();
  c.fillStyle = '#fff'; c.fillRect(-R, -R, 2 * R, 2 * R);
  const gx = o.gx * 26, gy = o.gy * 24; disc(gx, gy, 41, DARK); disc(gx, gy, 36, blend(s.col, '#1f5fd0', .25)); disc(gx, gy, 20, DARK); disc(gx + 13, gy - 14, 9, '#fff'); disc(gx - 10, gy + 12, 5, 'rgba(255,255,255,.8)');
  if (o.joy > .5) { c.fillStyle = blend(s.col, DARK, .18); c.fillRect(-R, -R, 2 * R, 2 * R); c.beginPath(); c.arc(0, -16, 42, Math.PI * .12, Math.PI * .88); c.strokeStyle = DARK; c.lineWidth = 13; c.lineCap = 'round'; c.stroke(); }
  else { // aperture blades
    const A = o.r * RAD * .5 + (1 - o.ap) * 1.6; c.beginPath(); c.rect(-R, -R, 2 * R, 2 * R); for (let k = 0; k <= 6; k++) { const a = A - k * Math.PI / 3; c[k ? 'lineTo' : 'moveTo'](Math.cos(a) * hex * 1.12, Math.sin(a) * hex * 1.12); } c.closePath(); c.fillStyle = '#27305e'; c.fill('evenodd');
    for (let k = 0; k < 6; k++) { const a = A + k * Math.PI / 3, x = Math.cos(a) * hex * 1.12, y = Math.sin(a) * hex * 1.12; line([[x, y], [x + Math.cos(a + 1.05) * 150, y + Math.sin(a + 1.05) * 150]], '#0d1433', 4); }
    if (o.mad > .05) { c.save(); c.rotate(o.mad * 15 * RAD); c.fillStyle = s.col; c.fillRect(-120, -160, 240, 160 - 30); line([[-110, -30], [110, -30]], DARK, 11); c.restore(); }
  }
  c.globalAlpha *= .35; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(-34, -44, 26, 12, -.7, 0, 7); c.fill(); c.globalAlpha = 1;
  c.restore();
  if (o.crack) { const cr = [[[-6, -8], [14, -30], [6, -52], [34, -78], [28, -104]], [[-6, -8], [-34, -4], [-52, -22], [-82, -14]], [[-6, -8], [10, 18], [-2, 42], [22, 74]], [[14, -30], [44, -26], [66, -42]]]; cr.forEach(l => line(l, DARK, 11)); cr.forEach(l => line(l, '#fff', 4.5)); }
  if (o.tape) { c.save(); c.translate(52, -62); c.rotate(-.7); for (const q of [0, 1]) { c.save(); c.rotate(q * 1.5); c.beginPath(); c.roundRect(-52, -16, 104, 32, 14); c.strokeStyle = DARK; c.lineWidth = 9; c.stroke(); c.fillStyle = '#ffd9b0'; c.fill(); c.restore(); } for (const [x, y] of [[-6, -6], [6, 6], [-6, 6], [6, -6]]) disc(x, y, 2.6, '#c98f5a'); c.restore(); }
  });
  c.restore();
}
function letter(s, i) {
  const l = s.L[i], d = s.d[i]; c.save(); c.globalAlpha = l.lit;
  c.translate(LX[i] + l.x, FLOOR + d.y + l.y); c.rotate((d.r + l.r) * RAD); const sy = cl(d.sy, .5, 1.6); c.scale(1 / Math.sqrt(sy), sy); if (s.blur >= .3) c.translate(0, -LH / 2); soft(260, 340, s.blur, () => { c.translate(0, LH / 2 - (s.blur < .3 ? LH / 2 : 0)); glyph(WORD[i], LW[i], LH, s.col); }); c.restore();
}
function word(s) {
  if (s.o.out) { c.save(); c.setLineDash([16, 14]); c.beginPath(); c.arc(LX[O], FLOOR - 115, 104, 0, 7); c.strokeStyle = 'rgba(150,165,230,.4)'; c.lineWidth = 5; c.stroke(); c.restore(); }
  for (const i of [0, 2, 3, 4]) letter(s, i); if (!s.o.out) lens(s);
}
function plant(s) { // it grows when somebody looks
  const g = s.g, z = g.size, w = g.wilt, H = 78 + 262 * z, green = blend('#4fd16b', '#8a9068', w), dk = blend('#2f9e55', '#6b7052', w), sw = .05 * wob(s, 14) * (1 - w), q = cl(g.sq, .6, 1.5);
  c.save(); c.translate(LX[0] + 2 - 18 * w, TOPY + 4 + s.d[0].y); c.scale(1 / Math.sqrt(q), q);
  const a = w * 1.2 + sw, pts = Array.from({length: 13}, (_, i) => { const u = i / 12, b = a * u * u; return [Math.sin(b) * H * u * .62, -Math.cos(b * .8) * H * u + w * 10 * u * u]; }), top = pts[12];
  line(pts, DARK, 20 + 8 * z); line(pts, green, 9 + 7 * z);
  for (const [u, sd] of z > .45 ? [[.3, 1], [.5, -1], [.68, 1]] : [[.45, 1], [.55, -1]]) { const P0 = pts[Math.round(u * 12)], l = 26 + 40 * z; c.save(); c.translate(...P0); c.rotate(sd * (.5 + w * 1.1) + sw * 2); c.scale(sd, 1); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * .4, -l * .62, l * 1.15, -l * .25); c.quadraticCurveTo(l * .7, l * .3, 0, 0); c.closePath(); c.strokeStyle = DARK; c.lineWidth = 9; c.lineJoin = 'round'; c.stroke(); c.fillStyle = dk; c.fill(); c.restore(); }
  c.translate(top[0], top[1]); c.rotate(a * .8); const r = 23 + 23 * z;
  if (g.bloom > .02) for (const [n, R0, col] of [[9, 1.38, '#ff8fc4'], [9, 1.12, '#ffd23f']]) for (let k = 0; k < n; k++) { c.save(); c.rotate(k * 2 * Math.PI / n + (R0 < 1.3 ? .35 : 0) + sw * 2); c.scale(g.bloom, g.bloom); c.beginPath(); c.ellipse(0, -r * R0, r * .42, r * .72, 0, 0, 7); c.strokeStyle = DARK; c.lineWidth = 8; c.stroke(); c.fillStyle = col; c.fill(); c.restore(); }
  else { c.beginPath(); c.moveTo(-5, -r + 4); c.quadraticCurveTo(-4, -r - 16, 12, -r - 20); c.strokeStyle = DARK; c.lineWidth = 15; c.lineCap = 'round'; c.stroke(); c.strokeStyle = green; c.lineWidth = 7; c.stroke(); }
  disc(0, 0, r + 6, DARK); disc(0, 0, r, g.bloom > .5 ? '#ffb347' : green);
  for (const k of [-1, 1]) { const x = k * r * .4, y = -r * .12; if (g.joy) { c.beginPath(); c.arc(x, y + 3, r * .2, Math.PI, 0); c.strokeStyle = DARK; c.lineWidth = 5; c.stroke(); } else if (w > .6) line([[x - r * .18, y - 2], [x + r * .18, y + 2]], DARK, 5); else { disc(x, y, r * .27, '#fff'); disc(x + 2, y, r * .14, DARK); } if (g.joy) { c.globalAlpha = .5; disc(k * r * .66, r * .28, r * .16, '#ff7a9c'); c.globalAlpha = 1; } }
  c.beginPath(); if (g.joy) c.arc(0, r * .2, r * .3, .15, Math.PI - .15); else c.arc(0, r * .58, r * .22, Math.PI + .3, -.3); c.strokeStyle = DARK; c.lineWidth = 5; c.lineCap = 'round'; c.stroke();
  c.restore();
}
function beardShape(u, seed = 0) { const l = 26 + 150 * u, w = 20 + 26 * u; c.beginPath(); c.moveTo(-w, 0); c.quadraticCurveTo(-w * 1.25, l * .6, -w * .55 + seed, l * .8); c.lineTo(-w * .3 + seed, l * .7); c.lineTo(seed * 1.4, l); c.lineTo(w * .35 + seed, l * .7); c.quadraticCurveTo(w * 1.3, l * .55, w, 0); c.quadraticCurveTo(0, 16, -w, 0); c.closePath(); c.strokeStyle = DARK; c.lineWidth = 10; c.lineJoin = 'round'; c.stroke(); c.fillStyle = '#e8ecff'; c.fill(); for (const k of [-.45, 0, .45]) line([[k * w, 16], [k * w * .8 + seed * .8, l * .62]], '#b9c3f2', 4); }
function monster(s) { // a notification. it eats attention
  const m = s.m; if (!m.on) return; const r = m.r, b = m.big, T = s.t, bob = m.hum ? 7 * Math.abs(wob(s, 20)) : 0, q = cl(m.sq, .55, 1.6);
  c.save(); c.translate(m.x, TOPY - m.y - bob); c.scale(1 / Math.sqrt(q), q); c.translate(0, -r - 14 * (1 - b)); c.rotate(m.rot * RAD); if (b > .5) c.translate(2.5 * Math.sin(T * 47), 0);
  // feet
  for (const k of [-1, 1]) { const w = (r > 60 ? 1.6 : 1), x = k * r * .4; line([[x, r * .7], [x + 2 * k, r + 10 * w]], DARK, 20 * w); line([[x, r * .7], [x + 2 * k, r + 8 * w]], '#b3203a', 10 * w); }
  if (b > .3) for (const k of [-1, 1]) { c.beginPath(); c.moveTo(k * r * .45, -r * .8); c.quadraticCurveTo(k * r * .62, -r * 1.2, k * r * .95, -r * 1.24); c.quadraticCurveTo(k * r * .98, -r * .9, k * r * .8, -r * .5); c.closePath(); c.strokeStyle = DARK; c.lineWidth = 12; c.lineJoin = 'round'; c.stroke(); c.fillStyle = '#ffd0d6'; c.fill(); }
  const g = c.createRadialGradient(-r * .3, -r * .4, r * .1, 0, 0, r * 1.05); g.addColorStop(0, '#ff6b7f'); g.addColorStop(.6, m.mad > 1 ? '#e0143a' : PINK); g.addColorStop(1, '#c3173a');
  disc(0, 0, r + 6, DARK); disc(0, 0, r, g);
  const ey = mix(-.95, -.72, b) * r, er = mix(.36, .25, b) * r, ex = mix(.42, .34, b) * r;
  // number
  const ch = m.n, fs = r * mix(1.15, ch.length > 3 ? .5 : .58, b); c.font = `400 ${fs}px Anton`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = '#fff'; c.fillText(ch, 0, mix(.46, m.mouth > .2 ? .06 : .3, b) * r);
  // mouth
  if (b > .5 && m.mouth > .05) {
    const mh = r * .42 * cl(m.mouth, 0, 1.3), my = r * .53; c.save(); c.beginPath(); c.ellipse(0, my, r * .7, mh, 0, 0, 7); c.fillStyle = '#3a0416'; c.fill(); c.strokeStyle = DARK; c.lineWidth = 9; c.stroke(); c.clip();
    c.beginPath(); c.ellipse(0, my + mh * .75, r * .4, mh * .5, 0, 0, 7); c.fillStyle = '#ff8fa3'; c.fill();
    for (let k = -4; k <= 4; k++) for (const sd of [-1, 1]) { if (m.gap && sd < 0 && k === -1) continue; const x = k * r * .17, y = my + sd * mh * Math.sqrt(Math.max(0, 1 - (x / (r * .7)) ** 2)); c.beginPath(); c.moveTo(x - r * .085, y + sd * 6); c.lineTo(x, y - sd * r * .15); c.lineTo(x + r * .085, y + sd * 6); c.fillStyle = '#fff'; c.fill(); } c.restore();
  }
  for (const k of [-1, 1]) { c.save(); c.translate(k * ex, ey); disc(0, 0, er + 6, DARK);
    if (m.joy) { disc(0, 0, er, PINK); c.beginPath(); c.arc(0, er * .3, er * .55, Math.PI, 0); c.strokeStyle = DARK; c.lineWidth = 8; c.lineCap = 'round'; c.stroke(); }
    else { disc(0, 0, er, '#fff'); disc(-er * .32, er * .1 - (m.sad ? er * .15 : 0), er * (m.sad ? .6 : .46), DARK); disc(-er * .12, -er * .2, er * .18, '#fff'); if (m.mad) { c.beginPath(); c.arc(0, 0, er + 1, 0, 7); c.clip(); c.rotate(k * -20 * RAD * -1); c.fillStyle = '#c3173a'; c.fillRect(-90, -120, 180, 120 - er * .3); line([[-90, -er * .3], [90, -er * .3]], DARK, 8); } }
    c.restore(); }
  if (m.wear === 'tie') { // very professional
    for (const k of [-1, 1]) { c.beginPath(); c.roundRect(k * ex - er * 1.05, ey - er * .8, er * 2.1, er * 1.7, 8); c.strokeStyle = DARK; c.lineWidth = 9; c.stroke(); } line([[-er * .35, ey], [er * .35, ey]], DARK, 8);
    c.translate(0, r * .42); c.beginPath(); c.moveTo(-r * .14, 0); c.lineTo(r * .14, 0); c.lineTo(r * .09, r * .16); c.lineTo(r * .2, r * .62); c.lineTo(0, r * .82); c.lineTo(-r * .2, r * .62); c.lineTo(-r * .09, r * .16); c.closePath(); c.strokeStyle = DARK; c.lineWidth = 9; c.lineJoin = 'round'; c.stroke(); c.fillStyle = '#3d6bff'; c.fill(); line([[-r * .12, r * .4], [r * .14, r * .3]], '#ffd23f', 7); line([[-r * .15, r * .56], [r * .17, r * .46]], '#ffd23f', 7); }
  if (m.wear === 'pizza') { // on a tray, on its head
    c.translate(0, -r * 1.12); c.rotate(.12 * Math.sin(T * 14)); c.beginPath(); c.moveTo(-62, -58); c.quadraticCurveTo(0, -88, 62, -58); c.lineTo(0, 44); c.closePath(); c.strokeStyle = DARK; c.lineWidth = 14; c.lineJoin = 'round'; c.stroke(); c.fillStyle = '#ffd65c'; c.fill(); c.beginPath(); c.moveTo(-62, -58); c.quadraticCurveTo(0, -88, 62, -58); c.strokeStyle = '#c9803a'; c.lineWidth = 19; c.lineCap = 'round'; c.stroke(); for (const [x, y] of [[-22, -38], [22, -36], [0, -4]]) disc(x, y, 12, '#d9382f'); }
  c.restore();
}
function bullets(s) {
  for (const b of s.bul) {
    const u = (s.t - b.t0) / b.d, x = mix(655, b.to || -110, u), y = TOPY - mix(120, b.h, cl(u * 5)) - 8 * Math.sin(u * 5 + b.i), k = .55 + .45 * cl(u * 8);
    c.save(); c.translate(x, y); const L = 210 * (b.to ? .4 : 1), g = c.createLinearGradient(20, 0, L, 0); g.addColorStop(0, 'rgba(255,90,120,.75)'); g.addColorStop(1, 'rgba(255,90,120,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(0, -30); c.lineTo(L, -5); c.lineTo(L, 5); c.lineTo(0, 30); c.fill();
    if (s.slo > .1) for (let j = 0; j < 3; j++) { c.globalAlpha = s.slo * (.5 - j * .14); c.beginPath(); c.ellipse(46 + j * 46, 0, 9 + j * 5, 34 + j * 11, 0, 0, 7); c.strokeStyle = '#dff4ff'; c.lineWidth = 4; c.stroke(); } c.globalAlpha = 1;
    c.scale(k, k); c.rotate(-.12 + .1 * Math.sin(u * 9 + b.i)); const w = b.k.length > 2 ? 62 : 44; c.beginPath(); c.roundRect(-w, -38, 2 * w, 76, 26); c.strokeStyle = DARK; c.lineWidth = 12; c.stroke(); c.fillStyle = b.k === 'h' ? '#fff' : PINK; c.fill();
    if (b.k === 'h') { c.translate(0, 6); c.scale(.85, .85); heart(); c.fillStyle = '#ff3b7a'; c.fill(); } else { c.font = '400 50px Anton'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText(b.k, 0, 19); }
    c.restore();
  }
}
function effects(s) {
  for (const e of s.fx) {
    const u = (s.t - e.t0) / e.d, h = s.hd || [HOME, 500], hx = h[0], hy = h[1], pop = E.back(cl(u * e.d / .13)) * (1 - E.in(cl((u - .8) / .2)));
    c.save();
    if (e.kind === 'burst') { const R = e.r || 78; c.translate(e.x, e.y); for (let k = 0; k < 11; k++) { const a = (k * 360 / 11 + 11) * RAD, q = R * (.8 + .5 * ((k * 5 % 3) / 2)), a0 = q * (.5 + .8 * E.out(u)), l = q * .75 * (1 - u), w = q * .15 * (1 - u); c.beginPath(); c.moveTo(Math.cos(a) * a0 - Math.sin(a) * w, Math.sin(a) * a0 + Math.cos(a) * w); c.lineTo(Math.cos(a) * (a0 + l), Math.sin(a) * (a0 + l)); c.lineTo(Math.cos(a) * a0 + Math.sin(a) * w, Math.sin(a) * a0 - Math.cos(a) * w); c.fillStyle = '#fff'; c.fill(); } }
    if (e.kind === 'dust') for (let k = 0; k < 4; k++) { c.globalAlpha = .5 * (1 - u); disc(e.x + e.n * (20 + (40 + k * 34) * E.out(u)), FLOOR - 8 - (k % 2) * 22 * u, 20 * (1 - u * .4), '#8b98d8'); }
    if (e.kind === 'mark') { c.translate(hx + 60, hy - 100); c.scale(pop, pop); c.rotate((8 + 7 * Math.sin(s.t * 18)) * RAD); c.font = '400 118px Anton'; c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = DARK; c.lineWidth = 16; c.strokeText(e.ch, 0, 20); c.fillStyle = YEL; c.fillText(e.ch, 0, 20); }
    if (e.kind === 'sweat') for (let k = 0; k < 4; k++) { const q = (s.t * 2.6 + k * .27) % 1, sd = k % 2 ? 1 : -1; c.save(); c.translate(hx + sd * (52 + 46 * q), hy - 34 - 44 * q + 60 * q * q); c.rotate(sd * .7); c.globalAlpha = 1 - q; c.beginPath(); c.moveTo(0, -17); c.quadraticCurveTo(13, 4, 0, 11); c.quadraticCurveTo(-13, 4, 0, -17); c.strokeStyle = DARK; c.lineWidth = 7; c.stroke(); c.fillStyle = '#e4f5ff'; c.fill(); c.restore(); }
    if (e.kind === 'confetti') for (let k = 0; k < e.n; k++) {
      const sd = k % 2 ? 1 : -1, q = u * e.d, vx = -sd * (120 + 620 * rnd(k, 1)), vy = -(900 + 900 * rnd(k, 2)), dr = 1.5, x = (sd > 0 ? SW + 10 : -10) + vx * (1 - Math.exp(-dr * q)) / dr * 1.35 + 24 * Math.sin(q * 6 + k), y = FLOOR - 120 + vy * (1 - Math.exp(-dr * q)) / dr + 324 * q * q;
      if (y > FLOOR + 10) continue; c.save(); c.globalAlpha = 1 - E.in(cl((u - .8) / .2)); c.translate(x, y); c.rotate(q * (4 + 8 * rnd(k, 3)) + k); c.scale(1, Math.cos(q * (9 + 6 * rnd(k, 4)) + k)); c.fillStyle = ['#ff5fa2', YEL, TEAL, '#7c6cf5', '#fff', '#ff8a2b'][k % 6]; c.fillRect(-13, -8, 26, 16); c.restore(); }
    if (e.kind === 'gulp') { const m = s.m, q = u; c.globalAlpha = 1 - q; const x = mix(hx + 40, m.x - m.r * .8, q), y = mix(hy, TOPY - m.r, q); c.translate(x, y); c.scale(.55, .55); heart(); c.fillStyle = '#ff8fc4'; c.fill(); }
    if (e.kind === 'beard') { const q = u * e.d; c.globalAlpha = 1 - E.in(u); c.translate(e.x - 620 * q, e.y - 330 * q + 330 * q * q); c.rotate(-q * 7); beardShape(1, 14); }
    if (e.kind === 'wind') for (let k = 0; k < 9; k++) { const x = mix(700, -200, cl(u * 1.4 - k * .04)), y = 330 + k * 44; c.globalAlpha = .7 * (1 - u); line([[x, y], [x + 130, y + 8 * Math.sin(k)]], '#ffd0e8', 8); }
    if (e.kind === 'tooth') { const q = u * e.d; c.globalAlpha = 1 - E.in(u); c.translate(e.x - 260 * q, e.y - 620 * q + 1300 * q * q); c.rotate(-q * 13); c.beginPath(); c.moveTo(-18, -14); c.lineTo(18, -14); c.lineTo(0, 30); c.closePath(); c.strokeStyle = DARK; c.lineWidth = 9; c.lineJoin = 'round'; c.stroke(); c.fillStyle = '#fff'; c.fill(); }
    if (e.kind === 'petals') for (let k = 0; k < 34; k++) { const q = u * e.d, a = rnd(k, 1) * 6.283, v = 260 + 720 * rnd(k, 2), g = (1 - Math.exp(-3 * q)) / 3, x = e.x + Math.cos(a) * v * g + (70 + 160 * rnd(k, 5)) * q + 26 * Math.sin(q * 3 + k), y = e.y + Math.sin(a) * v * g + 60 * q * q + 40 * q; c.save(); c.globalAlpha = 1 - E.in(cl((u - .6) / .4)); c.translate(x, y); c.rotate(a + q * 2.4 * (rnd(k, 3) - .5) * 3); c.scale(1, .55 + .45 * Math.sin(q * 5 + k)); c.beginPath(); c.ellipse(0, 0, 19, 11, 0, 0, 7); c.strokeStyle = DARK; c.lineWidth = 5; c.stroke(); c.fillStyle = k % 3 ? '#ff8fc4' : '#ffd23f'; c.fill(); c.restore(); }
    if (e.kind === 'glass') for (let k = 0; k < 26; k++) { const q = u * e.d, a = rnd(k, 1) * 6.283, v = 260 + 760 * rnd(k, 2), g = (1 - Math.exp(-3 * q)) / 3, x = e.x + Math.cos(a) * v * g, y = e.y + Math.sin(a) * v * g + 520 * q * q, z = 12 + 22 * rnd(k, 3); c.save(); c.globalAlpha = 1 - E.in(u); c.translate(x, y); c.rotate(a + q * (6 * rnd(k, 4) - 3) * 3); c.beginPath(); c.moveTo(-z, z * .6); c.lineTo(z * .2, -z); c.lineTo(z, z * .4); c.closePath(); c.strokeStyle = DARK; c.lineWidth = 6; c.lineJoin = 'round'; c.stroke(); c.fillStyle = k % 3 ? '#d8f3ff' : '#8fdcff'; c.fill(); c.restore(); }
    if (e.kind === 'shout') { const k = (e.s || 1) * pop; c.translate(e.x + 3 * Math.sin(s.t * 70), e.y); c.rotate(-.05); c.scale(k, k); c.font = '400 128px Anton'; c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = DARK; c.lineWidth = 24; c.strokeText(e.ch, 0, 0); c.fillStyle = e.c; c.fillText(e.ch, 0, 0); }
    if (e.kind === 'ping') { const m = s.m; c.translate(m.x, TOPY - m.y - m.r); for (const k of [0, .25]) { const q = cl((u - k) / .75); if (!q) continue; c.globalAlpha = .8 * (1 - q); c.beginPath(); c.arc(0, 0, m.r + 14 + 80 * q, 0, 7); c.strokeStyle = '#ff8a9b'; c.lineWidth = 9 * (1 - q) + 1; c.stroke(); } }
    if (e.kind === 'lock') { const q = E.out(cl(u * 3)), w = mix(230, 125, q), z = 34; c.globalAlpha = u > .75 ? (1 - u) * 4 : 1; c.translate(e.x, e.y); c.strokeStyle = q > .98 ? '#7dff9a' : '#fff'; c.lineWidth = 8; c.lineCap = 'round'; for (const a of [-1, 1]) for (const b of [-1, 1]) { c.beginPath(); c.moveTo(a * w, b * (w - z)); c.lineTo(a * w, b * w); c.lineTo(a * (w - z), b * w); c.stroke(); } }
    if (e.kind === 'heart') { c.translate(e.x, e.y - 60 * u); c.scale(pop * 1.5, pop * 1.5); heart(); c.strokeStyle = DARK; c.lineWidth = 11; c.stroke(); c.fillStyle = '#ff5fa2'; c.fill(); }
    if (e.kind === 'ring') { c.globalAlpha = 1 - u; c.beginPath(); c.arc(e.x, e.y, 90 + 560 * E.out(u), 0, 7); c.strokeStyle = '#fff'; c.lineWidth = 34 * (1 - u); c.stroke(); }
    c.restore();
  }
}
function pull(s) { // the stare, going into its mouth
  if (!s.suck) return; const m = s.m, X = m.x - 30, Y = TOPY - m.y - m.r * .52, h = [s.x + 30, TOPY - 330];
  c.save(); for (let k = 0; k < 9; k++) { const q = (s.t * 1.5 + k / 9) % 1, x = mix(h[0], X, q), y = mix(h[1], Y, q); c.globalAlpha = .75 * Math.sin(Math.PI * q); c.beginPath(); c.ellipse(x, y, 13 + 14 * q, 34 + 52 * q, .45, 0, 7); c.strokeStyle = k % 2 ? '#ff8fc4' : '#b48cff'; c.lineWidth = 8; c.stroke(); } c.restore();
}
function beam(s) {
  const o = s.o, m = s.m;
  if (s.charge && s.t - s.charge < .55 && !s.beam) { // light gathers in the lens
    const u = (s.t - s.charge) / .5; c.save(); for (let k = 0; k < 22; k++) { const a = rnd(k, 1) * 6.283, q = (rnd(k, 2) + u * 2.4) % 1, R = mix(360, 90, q); c.globalAlpha = .9 * q; line([[o.x + Math.cos(a) * R, o.y + Math.sin(a) * R], [o.x + Math.cos(a) * (R + 50 * (1 - q) + 12), o.y + Math.sin(a) * (R + 50 * (1 - q) + 12)]], k % 3 ? '#fff2a8' : '#7ff0e2', 6); } c.globalAlpha = cl(u); c.filter = 'blur(20px)'; disc(o.x + 14, o.y - 8, 46 + 34 * u, '#fff6c8'); c.restore();
  }
  if (!s.beam) return; const X = m.x, Y = TOPY - m.y - m.r, w = 1 + .16 * Math.sin(s.t * 90); c.save();
  for (const [z, col, b, a] of [[150, '#ffb01f', 26, .55], [92, '#ffd84a', 10, .9], [44, '#fffbe6', 2, 1]]) { c.globalAlpha = a; c.filter = `blur(${b}px)`; line([[o.x + 30, o.y - 10], [X, Y]], col, z * w); }
  c.filter = 'none'; for (let k = 0; k < 12; k++) { const q = (s.t * 5 + rnd(k, 1)) % 1, a = rnd(k, 2) * 6.283; c.globalAlpha = 1 - q; line([[X + Math.cos(a) * (50 + 130 * q), Y + Math.sin(a) * (50 + 130 * q)], [X + Math.cos(a) * (80 + 170 * q), Y + Math.sin(a) * (80 + 170 * q)]], '#fff2a8', 8); } c.restore();
}
function icon(s) { // how focused, right now
  const p = s.pct / 100, X = SW / 2, Y = 152, gold = s.pct >= 100; c.save(); c.translate(X, Y); disc(0, 0, 62, DARK); c.lineCap = 'round'; c.lineWidth = 15; c.beginPath(); c.arc(0, 0, 48, 0, 7); c.strokeStyle = '#2b3566'; c.stroke();
  if (p > .005) { c.beginPath(); c.arc(0, 0, 48, -Math.PI / 2, -Math.PI / 2 + p * 6.283); c.strokeStyle = gold ? GOLD : SKY; c.stroke(); } disc(0, 0, 26, gold ? GOLD : '#46508c'); disc(0, 0, 15, DARK); disc(0, 0, 7, gold ? '#fff' : '#8f9ad8'); c.restore();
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
}
function draw(s, C) {
  c.setTransform(1, 0, 0, 1, 0, 0); c.filter = 'none'; c.drawImage(desk, 0, 0, W, H);
  if (s.slo > .01) { c.fillStyle = `rgba(6,6,20,${.42 * s.slo})`; c.fillRect(0, 0, W, H); } // the room goes quiet
  const M = [.9987, -.0517, .0252, .9997, 51, 335];
  c.fillStyle = '#07080b'; glass(-2, 58); c.fill(); c.save(); glass(24, 36); c.clip(); c.save(); c.transform(...M);
  const sk = c.createLinearGradient(0, 0, 0, FLOOR); const day = s.sky, at3 = (a, b, d) => day < .5 ? blend(a, b, day * 2) : blend(b, d, day * 2 - 1); sk.addColorStop(0, day > .001 ? at3('#0a0f26', '#2a2354', '#2f5fae') : blend('#0a0f26', '#1a0b33', s.slo)); sk.addColorStop(1, day > .001 ? at3('#121a40', '#7a3f6e', '#8fb8ee') : blend('#121a40', '#3a1650', s.slo)); c.fillStyle = sk; c.fillRect(-20, -20, SW + 60, SH + 60);
  c.save(); c.translate(s.zx, s.zy); c.scale(s.z, s.z); c.translate(-s.zx, -s.zy);
  for (let i = 0; i < 16; i++) disc((i * 211 + 60) % SW, (i * 97 + 40) % 520 + 30, 2 + (i % 3) + wob(s, 12, i) * .8, '#8794d8');
  if (s.sun >= 0) { const q = s.sky > .5, w = ((s.sun * 2 + (q ? 1.5 : .5)) % 1 + 1) % 1, a = Math.PI * (1 - w), X = SW / 2 + Math.cos(a) * 470, Y = 620 - Math.sin(a) * 330; disc(X, Y, 58, q ? YEL : '#e8ecff'); if (!q) disc(X + 24, Y - 14, 48, '#0c1230'); }
  if (s.slo > .02) { // dust hanging in the air, and speed lines at the edges
    for (let k = 0; k < 26; k++) { c.globalAlpha = s.slo * (.25 + .5 * rnd(k, 5)); disc(rnd(k, 1) * SW + s.t * 26 * (rnd(k, 3) - .5), 120 + rnd(k, 2) * 780 - s.t * 9 % 40, 2.5 + 5 * rnd(k, 4), '#e9dcff'); } c.globalAlpha = 1;
  }
  c.save(); c.translate(0, cl(s.cam, -28, 28));
  c.fillStyle = blend('#161e46', '#1d1238', s.slo); c.fillRect(-200, FLOOR, SW + 400, 900); c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(-200, FLOOR, SW + 400, 3);
  icon(s); if (s.m.back) monster(s); plant(s); word(s); pull(s);
  if (s.slo > .05) s.hist.slice(0, -1).forEach((h, i) => { const col = i % 2 ? '#39d0ff' : '#ff4fa3', a = s.slo * (.1 + .07 * i); if (!s.hide) spark({...s, ...h, shake: 0}, [col, a]); if (s.o.out) { c.save(); c.globalAlpha = a; c.beginPath(); c.arc(h.ox, h.oy, 108, 0, 7); c.strokeStyle = col; c.lineWidth = 12; c.stroke(); c.restore(); } });
  if (s.beam) beam(s);
  if (!s.m.back) monster(s); spark(s); if (s.o.out) lens(s); if (!s.beam) beam(s); bullets(s); effects(s);
  // caption
  const cap = [['SPARK ', '#fff', 1], ['vs. ', TEAL, 1], ...[...WORD].map((ch, i) => [ch, s.col, s.L[i].lit])]; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.font = '700 60px "Liberation Sans"'; let x = SW / 2 - cap.reduce((a, q) => a + c.measureText(q[0]).width, 0) / 2;
  cap.forEach(([t, col, a], i) => { const tw = c.measureText(t).width, px = i > 1 ? s.blur * .4 : 0, X = x + tw / 2; c.save(); c.globalAlpha = a; c.translate(X, FLOOR + 96); soft(120, 110, px, () => { c.font = '700 60px "Liberation Sans"'; c.textAlign = 'center'; c.fillStyle = col; c.fillText(t, 0, 20); }); c.restore(); x += tw; }); c.globalAlpha = 1; c.filter = 'none';
  c.restore(); c.restore();
  if (s.slo > .02) { // vignette, streaks, film bars
    const X = s.zx, Y = s.zy; c.save(); for (let k = 0; k < 34; k++) { const a = k / 34 * 6.283 + rnd(k, 1) * .15, r0 = 560 + 130 * rnd(k, 2 + Math.floor(s.fr / 4) % 5), w = .012 + .02 * rnd(k, 3); c.globalAlpha = .45 * s.slo; c.beginPath(); c.moveTo(X + Math.cos(a) * r0, Y + Math.sin(a) * r0); c.lineTo(X + Math.cos(a - w) * 1500, Y + Math.sin(a - w) * 1500); c.lineTo(X + Math.cos(a + w) * 1500, Y + Math.sin(a + w) * 1500); c.fillStyle = '#fff'; c.fill(); } c.restore();
    const v = c.createRadialGradient(X, Y, 330, X, Y, 860); v.addColorStop(0, 'rgba(10,2,24,0)'); v.addColorStop(1, `rgba(10,2,24,${.75 * s.slo})`); c.fillStyle = v; c.fillRect(-20, -20, SW + 60, SH + 60);
    c.fillStyle = '#05060a'; c.fillRect(-30, -40, SW + 80, 40 + 104 * s.slo); c.fillRect(-30, SH + 40 - 300 * s.slo, SW + 80, 400);
  }
  { // the line under the word
    const big = /%$|GROWS|DAYS/.test(s.line2), u = s.count ? 1 : E.back(cl((s.t - s.dayAt) / .16)), y = mix(FLOOR + 214, SH - 118, s.slo); c.textAlign = 'center';
    if (s.msg) { const v = E.back(cl((s.t - s.dayAt - .65) / .18)); c.save(); c.globalAlpha = cl(u); c.font = '700 50px "Liberation Sans"'; c.fillStyle = '#fff'; c.fillText('What you look at, grows.', SW / 2, FLOOR + 206); c.globalAlpha = cl(v); c.translate(SW / 2, FLOOR + 316); c.scale(mix(.6, 1, v), mix(.6, 1, v)); c.font = '400 84px Anton'; c.fillStyle = GOLD; c.fillText('LOOK AT WHAT MATTERS.', 0, 0); c.restore(); }
    else { c.save(); c.translate(SW / 2, y); c.scale(mix(.6, 1, u), mix(.6, 1, u)); c.font = big ? '400 84px Anton' : `700 ${mix(48, 58, s.slo)}px "Liberation Sans"`; c.fillStyle = big ? (s.pct >= 100 && !/DAYS/.test(s.line2) ? GOLD : '#fff') : blend('#b9c3f2', '#ffffff', s.slo); c.fillText(s.line2, 0, big ? 12 : 0); c.restore(); }
  }
  if (s.tool > .01) {
    c.save(); c.globalAlpha = s.tool; c.translate(0, -60 * (1 - s.tool)); c.textAlign = 'left'; c.fillStyle = '#26262a'; c.fillRect(-20, -30, SW + 60, 88); c.fillStyle = '#f0f0f3'; c.font = '26px "Liberation Sans"'; c.fillText('‹', 18, 38); c.fillText('SPARK vs. FOCUS', 46, 38); c.fillStyle = '#8a8a92'; c.font = '17px "Liberation Mono"'; c.fillText('1080 × 1920', 300, 37);
    [0, 1, 2, 3].forEach(i => { const X = SW - 194 + i * 46; c.fillStyle = i === 1 ? '#ff453a' : '#3a3a40'; c.beginPath(); c.roundRect(X, 13, 33, 33, 8); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); if (i === 0) c.arc(X + 16, 30, 7, 3, 6.8); if (i === 1) { c.moveTo(X + 10, 36); c.lineTo(X + 23, 23); } if (i === 2) c.arc(X + 16, 30, 7, 0, 7); if (i === 3) c.rect(X + 10, 23, 13, 13); c.stroke(); }); c.restore();
  }
  const bx = 126, corner = r => { const a = r * RAD; return [LX[O] - bx * Math.cos(a) + bx * Math.sin(a), FLOOR - 115 - bx * Math.sin(a) - bx * Math.cos(a)]; };
  const edit = Math.max(s.box, s.t > C.blur ? cl((s.t - C.end + .3) / .2) : 0);
  if (edit > 0) { c.save(); c.globalAlpha = edit; c.translate(LX[O], FLOOR - 115); c.rotate(s.o.r * RAD); c.strokeStyle = '#fff'; c.lineWidth = 3.5; c.strokeRect(-bx, -bx, 2 * bx, 2 * bx); for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) { if (!i && !j) continue; const hot = i === -1 && j === -1; c.fillStyle = hot ? '#ff453a' : '#fff'; c.fillRect(i * bx - 9, j * bx - 9, 18, 18); c.strokeStyle = hot ? '#fff' : TEAL; c.lineWidth = 3; c.strokeRect(i * bx - 9, j * bx - 9, 18, 18); } c.restore(); }
  for (const e of s.fx) if (e.kind === 'flash') { c.fillStyle = `rgba(255,255,255,${.85 * (1 - (s.t - e.t0) / e.d)})`; c.fillRect(-20, -20, SW + 60, SH + 60); }
  const gl = c.createLinearGradient(0, 0, SW * .75, SH * .55); gl.addColorStop(0, 'rgba(255,255,255,.17)'); gl.addColorStop(.55, 'rgba(255,255,255,.03)'); gl.addColorStop(.56, 'rgba(255,255,255,0)'); c.fillStyle = gl; c.fillRect(-20, -20, SW + 60, SH + 60);
  c.restore(); c.restore();
  // the pencil: turns the lens, lies down, comes back at the very end
  const rest = [262, 178, -5.6 * RAD], hand = -84 * RAD;
  if (s.box) { const h = toPage(...corner(s.o.r)); pencil(h[0], h[1], hand); }
  else if (s.t > C.blur) { const u = E.io(cl((s.t - C.blur - .1) / (C.end - C.blur - .2))), h = toPage(...corner(0)); pencil(mix(rest[0], h[0], u), mix(rest[1], h[1], u) - 60 * Math.sin(Math.PI * u), mix(rest[2], hand, u), .45 + .55 * u); }
  else { const u = E.io(cl((s.t - C.snap - .1) / (C.lay - C.snap - .1))), h = toPage(...corner(62)); pencil(mix(h[0], rest[0], u), mix(h[1], rest[1], u) - 60 * Math.sin(Math.PI * u), mix(hand, rest[2], u), 1 + .8 * Math.sin(Math.PI * u) - .55 * u); }
}
