// SPARK vs. DISCIPLINE. One deterministic simulation (60 steps a second) and one drawing function.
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

const WORD = 'DISCIPLINE', LW = [102, 48, 96, 98, 62, 94, 74, 48, 106, 78], LH = 236, SG = 4;
const LX = LW.map((w, i) => 31 + LW.slice(0, i).reduce((a, b) => a + b + 8, 0) + w / 2), HOME = 690;
const RED = '#ff3b30', GOLD = '#ffc93d', SLEEP = '#7c86d8';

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
};

function makeSim(C) {
  const s = {
    t: 0, col: SLEEP, cA: SLEEP, cB: SLEEP, cT: -9, sky: 0, sun: -1, tool: 1, box: 1, grow: 1, slp: 1, mad: 0, joy: 0, gx: 0, gy: 0, day: 0, dayAt: -9, line2: 'rest day', cap2: 1, capX: 0, capAt: -9,
    p: {...P.lie}, x: 610, j: 0, up: LH, off: 0, f: -1, mood: 'shut', run: 0, tread: 0, phase: 0, vx: 0, shake: 0, zz: 1, hide: 0, legs: 0,
    q: 0, qv: 0, hl: [0, 0], hv: [0, 0], cap: [0, 0], capv: [0, 0],
    d: [...WORD].map(() => ({sy: 1, sv: 0, r: 0, rv: 0, y: 0, yv: 0})), L: [...WORD].map(() => ({x: 0, y: 0, r: 0, lit: 1})),
    sofa: {on: 0, s: 1, x: 205, y: 0, mouth: 0, mad: 0, r: 0, sq: 1, sv: 0}, spin: 0, spinX: 215, spinY: 0, waves: [], fx: [], cam: 0, camv: 0, tw: new Map(),
  };
  const ev = [], later = [], ids = new Map();
  const at = (t, f) => ev.push({t, f}), at2 = (dt, f) => later.push({t: s.t + dt, f});
  const id = o => { if (!ids.has(o)) ids.set(o, ids.size); return ids.get(o); };
  const tw = (o, k, to, d, e = E.io) => { s.tw.set(id(o) + k, {o, k, a: o[k], b: to, t0: s.t, d: Math.max(d, .001), e}); };
  const pose = (n, d, e = E.out, more = {}) => { for (const [k, v] of Object.entries({...P[n], ...more})) tw(s.p, k, v, d, e); };
  const fx = (kind, o = {}) => s.fx.push({kind, t0: s.t, d: .5, ...o});
  const all = f => s.d.forEach((d, i) => { const o = typeof f === 'function' ? f(i) : f; for (const k in o) d[k] += o[k]; });
  const color = to => { s.cA = s.col; s.cB = to; s.cT = s.t; };
  const shout = (ch, o = {}) => { fx('shout', {ch, d: .55, x: LX[SG], y: FLOOR - LH - 150, c: '#fff', ...o}); s.d[SG].sv += 5; };
  const day = n => { s.day = n; s.line2 = 'DAY ' + n; s.dayAt = s.t; };
  const words = t => { s.line2 = t; s.dayAt = s.t; };
  const jump = (h, d, land = 1) => { tw(s, 'j', h, d * .5, E.out); at2(d * .5, () => tw(s, 'j', 0, d * .5, E.in)); at2(d, () => { s.qv += 3 * land; }); };
  const wave = (cross, h, dur = .95) => { s.waves.push({t0: cross - dur * (980 - HOME) / 1080, d: dur, h}); };
  const face = (f, d = .1) => tw(s, 'f', f, d);
  const light = set => s.L.forEach((l, i) => tw(l, 'lit', set.includes(i) ? 1 : .22, .12));
  const ALL = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], LINE = [6, 7, 8, 9], DISC = [0, 1, 2, 3];

  // ------------------------------------------------ the hook: the pencil pulls the sergeant out of bed
  at(C.grow, () => { tw(s, 'grow', 2.5, C.drop - C.grow - .04, E.io); tw(s, 'j', 235, C.drop - C.grow - .04, E.io); tw(s, 'x', 545, C.drop - C.grow, E.io); pose('hang', C.drop - C.grow - .1, E.io); });
  at(C.drop, () => { s.box = 0; tw(s, 'grow', 1, .16, E.in); tw(s, 'j', 330, .1, E.out); pose('air', .1); s.zz = 0; tw(s, 'tool', 0, .35); });
  at(C.drop + .1, () => { tw(s, 'j', 0, C.land - C.drop - .1, E.in); tw(s, 'x', HOME, C.land - C.drop, E.out); });
  at(C.drop + .16, () => { s.camv = 700; s.d[SG].sv -= 9; all(i => ({yv: -300 - 60 * Math.abs(i - SG), rv: (i - SG) * 12})); fx('dust', {x: LX[SG], d: .4, n: -1}); fx('dust', {x: LX[SG], d: .4, n: 1}); });
  at(C.land - .08, () => pose('lie', .08, E.in));
  at(C.land, () => { s.qv += 5; s.camv += 500; });
  at(C.cap, () => { s.capAt = s.t; tw(s, 'capX', 1, .28, E.io); });
  at(C.cap + .24, () => { s.wake = 1; s.mad = 1; s.d[SG].sv -= 4; });
  at(C.up1, () => { shout('UP!'); color(RED); tw(s, 'slp', 0, .12, E.back); all(i => ({yv: -420, sv: 6})); s.mood = 'wide'; pose('star', .1); jump(120, .36); s.camv = 500; tw(s, 'gx', 1, .1); });
  at(C.up1 + .3, () => { pose('groggy', .16); s.mood = 'half'; day(1); });

  // ------------------------------------------------ day one: he goes straight back to bed
  const punch = (h, side) => { LINE.concat(5).forEach(i => { tw(s.L[i], 'y', -150, .07, E.out); at2(.09, () => tw(s.L[i], 'y', 0, .2, E.io)); s.d[i].sv += 5; }); jump(h, side); s.camv = -500; pose('air', .12); s.mood = 'shut'; fx('burst', {x: HOME - 40, y: FLOOR - LH - 90, d: .28}); };
  at(C.lie1, () => { pose('lie', .22, E.in); s.mood = 'shut'; }); at(C.lie1 + .22, () => { s.qv += 3; s.zz = 1; });
  at(C.hey, () => { shout('HEY!'); s.d[SG].rv += 60; });
  at(C.snooze - .2, () => pose('lie', .12, E.out, {lhx: -118, lhy: 78, head: 6}));
  at(C.snooze - .06, () => pose('lie', .06, E.in, {lhx: -122, lhy: -46}));
  at(C.snooze, () => { tw(s, 'grow', .5, .07, E.out); tw(s, 'mad', 0, .06); fx('burst', {x: LX[SG], y: FLOOR - LH + 40, d: .28}); s.camv = 400; words('5 more minutes'); s.fx = s.fx.filter(e => e.kind !== 'shout'); });
  at(C.snooze + .25, () => tw(s, 'gx', -1, .15)); at(C.snooze + .48, () => tw(s, 'gx', 1, .12));
  at(C.rise, () => { tw(s, 'grow', 1.12, .16, E.back); tw(s, 'mad', 1, .1); all(i => ({yv: i === SG ? 0 : -240})); pose('lie', .14); });
  at(C.punch2, () => { s.zz = 0; day(1); tw(s, 'grow', 1, .2); punch(360, C.land2 - C.punch2); shout('UP!!', {s: 1.25}); });
  at(C.punch2 + .2, () => { s.mood = 'wide'; pose('star', .15); face(1); });
  at(C.land2 - .08, () => pose('stand', .1));

  // ------------------------------------------------ running. well, falling.
  const go = () => { s.run = 1; s.tread = 1; face(1, .06); s.mood = 'dot'; };
  const trip = () => { s.run = s.tread = 0; s.mood = 'shut'; pose('bonk', .08); jump(190, .42); s.camv = 400; tw(s, 'x', HOME - 70, .42, E.out); fx('burst', {x: HOME + 20, y: FLOOR - LH - 80, d: .28}); at2(.32, () => pose('flop', .1, E.in)); at2(.42, () => { fx('stars', {d: .6}); s.camv += 350; }); };
  at(C.run, go);
  wave(C.hit1, 110); wave(C.jump2 + .06, 110); wave(C.hit2, 130);
  at(C.hit1, trip);
  at(C.again1, () => { shout('AGAIN.'); day(2); tw(s, 'x', HOME, .16); go(); jump(50, .16); });
  at(C.jump2 - .1, () => { s.run = 0; pose('hurdle', .1); jump(190, .34); s.mood = 'happy'; }); at(C.jump2 + .24, go);
  at(C.hit2, trip);
  at(C.hope - .16, () => { pose('stand', .16, E.back); s.mood = 'happy'; face(-1); tw(s, 'x', HOME, .16); });
  at(C.hope, () => { fx('shout', {ch: 'DAY 100?', d: .75, x: 650, y: 262, s: .9, c: MINT}); pose('star', .12, E.back, {lfh: 0, rfh: 0}); words('day 100?'); });
  at(C.hope + .3, () => { tw(s, 'mad', .9, .1); });
  at(C.nope, () => { shout('DAY 2.', {d: .6}); day(2); pose('stand', .2); s.mood = 'dot'; });
  at(C.laugh, () => { s.joy = 1; s.mood = 'half'; pose('pant', .3); });
  for (let k = 0; k < 5; k++) at(C.laugh + k * .14, () => { all(i => ({yv: (i + k) % 3 ? -230 : -560, sv: -1.4})); if (k < 4) fx('shout', {ch: 'HA', d: .42, x: [110, 270, 430, 180][k], y: [600, 470, 560, 520][k], s: 1, c: '#fff'}); });
  at(C.laughEnd, () => { s.joy = 0; });
  at(C.again2, () => { shout('AGAIN!', {s: 1.2}); day(3); pose('pant', .2, E.back); tw(s, 'x', HOME, .2); s.mood = 'half'; fx('sweat', {d: 1.1}); });

  // ------------------------------------------------ the sofa
  const so = s.sofa;
  at(C.sofa - .3, () => { so.on = 1; so.y = -900; tw(so, 'y', 0, .3, E.in); });
  at(C.sofa, () => { so.sv -= 9; s.camv = 900; DISC.forEach(i => { s.d[i].sv -= 7; tw(s.L[i], 'y', 0, .1); }); fx('dust', {x: 205, y: LH, d: .5, n: 1}); fx('dust', {x: 205, y: LH, d: .5, n: -1}); all(i => ({yv: i > 3 ? -380 : 0})); words('skip today?'); tw(s, 'gx', -1, .1); });
  at(C.see, () => { face(-1); pose('stand', .16, E.back); s.mood = 'heart'; fx('heart', {x: HOME - 40, y: 330, d: .7}); });
  at(C.walk, () => { s.run = .6; s.zom = 1; tw(s, 'x', 330, C.sit - C.walk - .1, E.lin); });
  at(C.no, () => { shout('NO!', {s: 1.2}); s.d[SG].rv += 90; }); at(C.no + .28, () => { s.d[SG].rv -= 120; });
  at(C.sit - .12, () => { s.run = 0; s.zom = 0; jump(150, .26); tw(s, 'x', 215, .26, E.out); tw(s, 'off', 96, .26); pose('bliss', .24); });
  at(C.sit + .14, () => { so.sv -= 6; s.mood = 'happy'; s.camv = 300; });
  at(C.slack, () => { color(SLEEP); tw(s, 'slp', .8, .5, E.io); day(0); s.wake = 1; tw(s, 'mad', -1, .3); });
  at(C.grin, () => { tw(so, 'mad', 1, .12); tw(so, 'mouth', .35, .12, E.back); s.mood = 'dot'; });
  at(C.gulp - .12, () => { s.mood = 'wide'; tw(so, 'mouth', 1, .1, E.out); so.sv += 7; });
  at(C.gulp, () => { s.hide = 1; s.legs = 1; tw(so, 'mouth', .3, .07, E.in); so.sv -= 9; s.camv = 600; words('GULP'); fx('burst', {x: 205, y: FLOOR - LH - 110, d: .28}); });
  at(C.gulp + .25, () => { tw(s, 'mad', 0, .1); });

  at(C.burp - .12, () => { so.sv -= 6; });
  at(C.burp, () => { so.sv += 9; tw(so, 'mouth', .75, .07, E.out); at2(.3, () => tw(so, 'mouth', .3, .12)); fx('shout', {ch: 'BURP', d: .55, x: 455, y: 500, s: .95, c: '#ffc3f0'}); words('excuse me'); s.camv = 260; });
  // ------------------------------------------------ LINE
  at(C.line, () => { light(LINE); color(TEAL); tw(s, 'slp', 0, .12); words('throw a LINE!'); LINE.forEach((i, k) => { s.d[i].sv += 7; }); shout('LINE!', {s: 1.1, c: '#7ff0e2'}); });
  LINE.forEach((i, k) => at(C.chain + k * .045, () => { const l = s.L[i]; tw(l, 'x', 352 + k * 92 - LX[i], .28, E.io); tw(l, 'y', -LH - 118 - 8 * k, .28, E.back); tw(l, 'r', -8 + k * 5, .28); }));
  at(C.hook, () => { fx('burst', {x: 320, y: FLOOR - LH - 130, d: .25, r: 50}); s.grip = 1; tw(so, 'mouth', .6, .1); });
  for (const [t, a] of [[C.tug1, 26], [C.tug2, 52]]) at(t, () => { LINE.forEach((i, k) => { tw(s.L[i], 'x', 352 + k * 92 - LX[i] + a, .1, E.back); s.d[i].rv += 90; }); tw(so, 'x', 205 + a * .6, .1, E.back); tw(so, 'r', a * .2, .1, E.back); so.sv += 4; s.camv = 200; at2(.16, () => { LINE.forEach((i, k) => tw(s.L[i], 'x', 352 + k * 92 - LX[i] + a * .4, .1)); tw(so, 'r', 0, .1); }); });
  at(C.pop, () => { s.grip = 0; s.hide = 0; s.legs = 0; s.off = 0; s.x = 330; s.j = 90; s.mood = 'wide'; pose('dive', .06); tw(s, 'x', HOME + 40, C.safe - C.pop, E.lin); jump(300, C.safe - C.pop); face(1, .01); tw(so, 'mouth', 1, .06); tw(so, 'x', 205, .15); so.sv += 9; s.camv = 500; fx('burst', {x: 330, y: FLOOR - LH - 130, d: .3, r: 100}); LINE.forEach(i => { tw(s.L[i], 'x', 0, .3); tw(s.L[i], 'y', 0, .34, E.in); tw(s.L[i], 'r', 0, .3); }); });
  at(C.pop + .34, () => LINE.forEach(i => { s.d[i].sv -= 6; }));
  at(C.safe - .12, () => { pose('flop', .12, E.in); });
  at(C.safe + .08, () => { face(-1); pose('guard', .16, E.back); s.mood = 'wide'; s.shake = 1; fx('sweat', {d: .8}); });

  // ------------------------------------------------ DISC
  at(C.mad, () => { tw(so, 'mad', 2, .1); so.sv += 5; words('now the DISC'); });
  at(C.disc, () => { light(DISC); color('#ff8a2b'); tw(s, 'spin', 1, .2, E.out); tw(s, 'spinY', -210, .2, E.out); shout('DISC!', {s: 1.1, c: '#ffc08a'}); });
  at(C.pounce - .12, () => { so.sv -= 8; });
  at(C.pounce, () => { tw(so, 'x', 500, .4, E.lin); tw(so, 'y', -300, .3, E.out); tw(so, 'r', 16, .3); tw(so, 'mouth', 1, .1); tw(s, 'spinX', 150, .16, E.out); });
  at(C.pounce + .16, () => { tw(s, 'spinX', 470, C.smash - C.pounce - .16, E.in); tw(s, 'spinY', -450, C.smash - C.pounce - .16, E.in); });
  at(C.smash, () => { so.on = 0; s.camv = 1200; fx('burst', {x: 490, y: FLOOR - LH - 380, d: .35, r: 190}); fx('feathers', {d: 1.7, x: 490, y: FLOOR - LH - 380}); fx('ring', {d: .45, x: 490, y: FLOOR - LH - 380}); s.shake = 0; s.mood = 'wide'; pose('stand', .15); tw(s, 'spinX', 620, .2, E.out); tw(s, 'spinY', -520, .2, E.out); });
  at(C.home - .1, () => { tw(s, 'spinX', 215, .3, E.io); tw(s, 'spinY', 0, .34, E.in); tw(s, 'spin', 0, .34, E.in); });
  at(C.home + .24, () => { light(ALL); color(RED); tw(s, 'mad', 0, .1); DISC.forEach(i => { s.d[i].sv -= 6; }); s.camv = 400; all(i => ({yv: i > 3 ? -260 : 0})); words('…'); tw(s, 'gx', 1, .1); });

  at(C.sad, () => { pose('flop', .26, E.in, {head: 34, lean: -22}); s.mood = 'half'; day(0); });
  at(C.sad + .26, () => { s.qv += 2.5; });
  at(C.ask - .1, () => { tw(s, 'gx', 1, .1); });
  at(C.ask, () => { fx('shout', {ch: 'again?', d: .8, x: LX[SG], y: FLOOR - LH - 130, s: .72, c: '#ffd9d0'}); s.d[SG].sv += 2; words('you fell. so what?'); });
  at(C.ask + .3, () => { pose('flop', .2, E.out, {head: -16, lean: -18}); s.mood = 'dot'; });
  // ------------------------------------------------ his turn to say it
  at(C.again3 - .1, () => { pose('shout', .1); s.mood = 'mad'; });
  at(C.again3, () => { fx('shout', {ch: 'AGAIN!', d: .6, x: 590, y: 250, s: 1.35, c: MINT}); s.camv = 500; s.d[SG].yv -= 520; words("that's the spirit"); });
  at(C.again3 + .25, () => { tw(s, 'mad', .6, .1); });
  at(C.run2, () => { go(); s.mood = 'mad'; s.sun = 0; tw(s, 'sun', 2, C.leap - C.run2, E.lin); s.cA = s.col; s.cB = GOLD; s.cT = s.t; s.cD = C.leap - C.run2; });
  C.jumps.forEach((t, i) => { wave(t + .1, 120 + i * 16, .8 - i * .07); at(t - .06, () => { s.run = 0; pose('hurdle', .08); jump(200 + i * 20, .32); s.mood = i > 1 ? 'happy' : 'mad'; day(C.days[i]); }); at(t + .26, () => { if (i < C.jumps.length - 1 || true) { s.run = 1; s.tread = 1; } }); });
  at(C.leap, () => { s.run = s.tread = 0; s.tw.delete(id(s) + 'sun'); s.sun = -1; s.sky = 0; pose('star', .15); s.mood = 'happy'; tw(s, 'x', 600, C.top - C.leap, E.lin); jump(330, C.top - C.leap); ALL.forEach(i => { tw(s.L[i], 'y', -70, .1, E.out); at2(.12, () => tw(s.L[i], 'y', 0, .2)); }); });
  at(C.top, () => { s.cD = 0; color(GOLD); day(100); s.camv = 1100; fx('confetti', {d: 2.4, n: 90}); fx('ring', {d: .5, x: 600, y: FLOOR - LH - 40}); all(i => ({yv: -500 - 60 * (i % 3), sv: 5})); s.joy = 1; jump(120, .4); shout('YES!', {s: 1.35, c: '#ffe08a', d: .6}); });
  at(C.salute, () => { s.joy = 0; tw(s, 'mad', 0, .1); pose('salute', .12, E.back); s.mood = 'dot'; face(-1); words("I'm NOT crying"); [1, 7].forEach(i => s.d[i].yv -= 420); s.d[SG].sv += 6; fx('tear', {d: 1.3}); });
  at(C.give, () => { s.capAt = s.t; tw(s, 'capX', 0, .32, E.io); });
  at(C.give + .32, () => { s.qv += 3; s.mood = 'happy'; s.joy = 1; pose('star', .12); jump(90, .3); all(i => ({yv: -340 - 40 * (i % 2)})); });
  at(C.give + .66, () => pose('stand', .15));
  at(C.msg, () => { s.msg = 1; s.dayAt = s.t; });
  at(C.rest, () => { s.msg = 0; s.joy = 0; shout('REST DAY.', {s: .95, d: .62, x: 285}); words('rest day'); s.mood = 'dot'; });
  at(C.slump, () => { s.wake = 0; tw(s, 'gx', 0, .1); tw(s, 'slp', 1, .22, E.in); color(SLEEP); s.mood = 'half'; pose('groggy', .15); });
  at(C.slump + .22, () => { all(i => ({sv: -4, rv: (i % 2 ? 30 : -30)})); s.camv = 420; });
  at(C.flop - .16, () => { pose('lie', .26, E.in); s.mood = 'shut'; tw(s, 'x', 610, .26); }); at(C.flop + .1, () => { s.qv += 4; s.zz = 1; s.camv += 260; });
  // one last visitor. he says no in his sleep
  at(C.mini, () => { Object.assign(so, {on: 1, s: .46, x: -90, y: 0, r: 0, mouth: 0, mad: 0, sq: 1, sv: 0}); tw(so, 'x', 128, .34, E.lin); tw(so, 'y', -90, .11, E.out); at2(.11, () => tw(so, 'y', 0, .1, E.in)); at2(.22, () => tw(so, 'y', -70, .07, E.out)); at2(.3, () => tw(so, 'y', 0, .06, E.in)); at2(.36, () => { so.sv -= 4; words('skip tomorrow?'); }); });
  at(C.no2, () => { shout('NO.', {s: .95, d: .5}); [0, 1].forEach(i => { tw(s.L[i], 'y', -130, .07, E.out); at2(.1, () => tw(s.L[i], 'y', 0, .24, E.io)); }); tw(so, 'x', -260, .38, E.lin); tw(so, 'y', -560, .38, E.out); tw(so, 'r', -260, .38, E.lin); fx('burst', {x: 120, y: FLOOR - LH - 70, d: .28}); s.camv = -400; });
  at(C.no2 + .4, () => { so.on = 0; }); at(C.shut, () => words('rest day'));
  ev.forEach((e, i) => e.i = i); ev.sort((a, b) => a.t - b.t || a.i - b.i);

  let n = 0, px = s.x, pu = LH; const dt = C.rate / 60;
  s.waveAt = x => { let y = 0; for (const w of s.waves) { const u = (s.t - w.t0) / w.d; if (u > -.1 && u < 1.1) y += w.h * Math.exp(-(((x - (980 - 1080 * u)) / 62) ** 2)); } return y; };
  s.step = () => {
    s.t = (s.fr = (s.fr ?? -1) + 1) / 60 * C.rate;
    while (n < ev.length && ev[n].t <= s.t + 1e-6) ev[n++].f();
    for (let i = 0; i < later.length; i++) if (later[i].t <= s.t + 1e-6) { later.splice(i--, 1)[0].f(); }
    for (const [k, w] of s.tw) { const u = cl((s.t - w.t0) / w.d); w.o[w.k] = mix(w.a, w.b, w.e(u)); if (u >= 1) s.tw.delete(k); }
    if (s.sun >= 0) s.sky = .5 - .5 * Math.cos(s.sun * 2 * Math.PI);
    s.col = blend(s.cA, s.cB, (s.t - s.cT) / (s.cD || .16));
    for (const d of s.d) {
      d.sv += ((1 - d.sy) * 420 - d.sv * 15) * dt; d.sy += d.sv * dt; d.rv += (-d.r * 330 - d.rv * 13) * dt; d.r += d.rv * dt;
      d.yv += 3600 * dt; d.y += d.yv * dt; if (d.y > 0) { if (d.yv > 220) d.sv -= d.yv * .008; d.y = 0; d.yv = 0; }
    }
    so.sv += ((1 - so.sq) * 420 - so.sv * 14) * dt; so.sq += so.sv * dt;
    s.up = LH + s.j + s.off + s.waveAt(s.x) * (s.j > 20 ? .3 : 1) * (s.hide ? 0 : 1) - 6 * s.slp;
    s.camv += (-s.cam * 900 - s.camv * 26) * dt; s.cam += s.camv * dt;
    // the body: squash on landings, head and cap trail behind
    const vx = (s.x - px) / dt, vu = (s.up - pu) / dt; px = s.x; pu = s.up; const jump = Math.abs(vx) > 5000; s.vx = jump ? 0 : vx;
    if (!jump) s.phase += (s.tread ? 640 : Math.abs(vx)) * dt / 118;
    const goal = -Math.min(.09, Math.abs(vu) / 9000);
    s.qv += ((goal - s.q) * 340 - s.qv * 17) * dt; s.q = cl(s.q + s.qv * dt, -.16, .2);
    const V = [s.vx + (s.pl ?? s.p.lean) * 0 + (s.p.lean - (s.pl ?? s.p.lean)) / dt * 2.2, -vu + -(s.p.hy - (s.ph ?? s.p.hy)) / dt]; s.pl = s.p.lean; s.ph = s.p.hy;
    for (const [q, v, k, c, m, lim] of [[s.hl, s.hv, 420, 22, .02, 15], [s.cap, s.capv, 150, 9, .045, 60]]) for (const i of [0, 1]) { v[i] += ((-V[i] * m - q[i]) * k - v[i] * c) * dt; q[i] = cl(q[i] + v[i] * dt, -lim, lim); }
    if (jump) { s.hl = [0, 0]; s.hv = [0, 0]; }
    s.fx = s.fx.filter(f => s.t - f.t0 < f.d);
  };
  return s;
}

// ================================================================ drawing
let c, desk;
const line = (pts, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); };
const disc = (x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const blob = (w, h, k = .62) => { // a soft slab, as in the first film's circles
  const a = w / 2, b = h / 2, r = a * k; c.beginPath(); c.moveTo(-a, -b + a); c.bezierCurveTo(-a, -b + a - r * 1.2, -a + a * .36, -b, 0, -b); c.bezierCurveTo(a - a * .36, -b, a, -b + a - r * 1.2, a, -b + a); c.lineTo(a, b - a); c.bezierCurveTo(a, b - a + r * 1.2, a - a * .36, b, 0, b); c.bezierCurveTo(-a + a * .36, b, -a, b - a + r * 1.2, -a, b - a); c.closePath();
};

function glyph(ch, w, h, col) { // baseline centre at 0,0
  c.save(); c.font = '400 400px Anton'; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  const m = c.measureText(ch), gw = m.actualBoundingBoxRight + m.actualBoundingBoxLeft, gh = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  const k = ch === '1' ? h / gh : w / gw; c.scale(k, h / gh); c.translate(-gw / 2 + m.actualBoundingBoxLeft, -m.actualBoundingBoxDescent);
  c.lineJoin = 'round'; c.strokeStyle = DARK; c.lineWidth = 14; c.strokeText(ch, 0, 0); c.fillStyle = col; c.fillText(ch, 0, 0); c.restore();
}

const TILT = [-5, 6, -4, 5, -3, 4, -7, 5, -4, 6];
function eyes(s, i, w) { // the I's are the ones who can see
  const boss = i === SG, r = boss ? 23 : 17, y = -LH + (boss ? 54 : 17), dx = r * .92, shut = !s.wake || (!boss && s.slp > .5), T = s.t, joy = s.joy > .5;
  for (const k of [-1, 1]) {
    c.save(); c.translate(k * dx, y); disc(0, 0, r + 6, DARK);
    if (shut || joy) { disc(0, 0, r, s.col); c.beginPath(); joy && !shut ? c.arc(0, 6, r * .55, Math.PI, 0) : c.arc(0, -4, r * .55, 0, Math.PI); c.strokeStyle = DARK; c.lineWidth = 6; c.lineCap = 'round'; c.stroke(); }
    else {
      disc(0, 0, r, '#fff'); const gx = boss ? s.gx : s.gx * .8; disc(gx * r * .38, 2 - r * .1, r * .44, DARK); disc(gx * r * .38 + r * .15, -r * .28, r * .14, '#fff');
      const m = boss ? s.mad : 0; if (m) { c.beginPath(); c.arc(0, 0, r + 1, 0, 7); c.clip(); c.rotate(k * m * 22 * RAD); c.fillStyle = s.col; c.fillRect(-40, -60, 80, 60 - r * (m > 0 ? .28 : .45)); line([[-40, -r * (m > 0 ? .28 : .45)], [40, -r * (m > 0 ? .28 : .45)]], DARK, 7); }
    }
    c.restore();
  }
  if (boss && s.wake) { const sh = s.fx.some(e => e.kind === 'shout' && s.t - e.t0 < .4 && e.x < 500), yy = y + 52; c.beginPath(); if (sh) c.ellipse(0, yy + 6, 17, 21, 0, 0, 7); else if (joy) c.arc(0, yy - 8, 16, .2, Math.PI - .2); else c.arc(0, yy + 16, 15, Math.PI + .35, -.35); if (sh) { c.fillStyle = DARK; c.fill(); } else { c.strokeStyle = DARK; c.lineWidth = 7; c.lineCap = 'round'; c.stroke(); } }
}
function cap() { // peaked cap, sits with its band on 0,0
  c.lineJoin = 'round'; const top = () => { c.beginPath(); c.moveTo(-40, -8); c.quadraticCurveTo(-66, -44, -46, -54); c.quadraticCurveTo(0, -78, 46, -54); c.quadraticCurveTo(66, -44, 40, -8); c.closePath(); }, peak = () => { c.beginPath(); c.moveTo(-44, 2); c.quadraticCurveTo(-30, 26, 0, 24); c.quadraticCurveTo(30, 26, 44, 2); c.closePath(); };
  c.strokeStyle = DARK; c.lineWidth = 12; top(); c.stroke(); peak(); c.stroke(); line([[-40, -4], [40, -4]], DARK, 28); top(); c.fillStyle = '#3f8f5c'; c.fill(); line([[-40, -4], [40, -4]], '#1f3d2c', 17); peak(); c.fillStyle = '#10182c'; c.fill();
  c.beginPath(); for (let j = 0; j < 10; j++) { const a = -Math.PI / 2 + j * Math.PI / 5, r = j % 2 ? 6 : 14; c.lineTo(Math.cos(a) * r, -32 + Math.sin(a) * r); } c.closePath(); c.fillStyle = GOLD; c.fill();
}
const bossTop = s => { const l = s.L[SG], d = s.d[SG]; return [LX[SG] + l.x, FLOOR - LH * d.sy * s.grow + d.y + l.y - s.waveAt(LX[SG]) + 6]; };
function letter(s, i) {
  const l = s.L[i], d = s.d[i], T = s.t, spinning = s.spin > .001 && i < 4, z = s.slp, br = 1 - .06 * z + z * .014 * Math.sin(T * Math.PI * 30 / 29.34 + i * .7);
  c.save(); c.globalAlpha = l.lit;
  if (spinning) { // the four letters of DISC, going round
    const a = -T * 21 + i * Math.PI / 2, R = 74, u = s.spin, cx = s.spinX, cy = FLOOR + s.spinY - LH / 2; c.translate(mix(LX[i], cx + Math.cos(a) * R, u), mix(FLOOR - LH / 2, cy + Math.sin(a) * R, u)); c.rotate((a + Math.PI / 2) * u); c.scale(mix(1, .72, u), mix(1, .6, u)); c.translate(0, LH / 2);
  } else {
    c.translate(LX[i] + l.x, FLOOR + d.y + l.y - s.waveAt(LX[i])); c.rotate((d.r + l.r + TILT[i] * z) * RAD); const sy = cl(d.sy, .5, 1.6) * br * (i === SG ? s.grow : 1); c.scale(i === SG && s.grow > 1 ? 1 / Math.pow(sy, .15) : 1 / Math.sqrt(sy), sy);
  }
  glyph(WORD[i], LW[i], LH, s.col);
  c.restore();
  if (WORD[i] === 'I' && !spinning) { c.save(); c.globalAlpha = Math.max(l.lit, i === SG ? 1 : .22); const g = i === SG ? s.grow : 1; c.translate(LX[i] + l.x, FLOOR + d.y + l.y - s.waveAt(LX[i]) - LH * (g * cl(d.sy, .5, 1.6) * br - 1)); c.rotate((d.r + l.r + TILT[i] * z) * RAD); eyes(s, i, LW[i]); c.restore(); }
}
function word(s, front) {
  const chain = i => i > 5 && s.L[i].y < -60;
  if (s.spin > .02 && !front) { const cx = s.spinX, cy = FLOOR + s.spinY - LH / 2; c.save(); c.globalAlpha = s.spin; disc(cx, cy, 152, DARK); disc(cx, cy, 142, '#2a1a2e'); c.beginPath(); c.arc(cx, cy, 142, 0, 7); c.strokeStyle = s.col; c.lineWidth = 9; c.stroke(); for (let k = 0; k < 14; k++) { const a = -s.t * 21 + k * Math.PI / 7; c.beginPath(); c.moveTo(cx + Math.cos(a) * 144, cy + Math.sin(a) * 144); c.lineTo(cx + Math.cos(a - .12) * 174, cy + Math.sin(a - .12) * 174); c.lineTo(cx + Math.cos(a + .3) * 144, cy + Math.sin(a + .3) * 144); c.closePath(); c.fillStyle = '#fff'; c.fill(); } c.restore(); }
  for (let i = 0; i < 10; i++) if ((chain(i) || (s.spin > .02 && i < 4)) === !!front) letter(s, i);
}
function sofa(s) {
  const o = s.sofa; if (!o.on) return; const T = s.t, m = o.mouth, col = o.mad > 1.5 ? '#c0439b' : '#a56be8', lt = o.mad > 1.5 ? '#e06cc0' : '#c08cff';
  c.save(); c.translate(o.x, FLOOR - LH + o.y); c.rotate(o.r * RAD); c.scale(o.s, o.s); c.scale(1 / Math.sqrt(cl(o.sq, .5, 1.6)), cl(o.sq, .5, 1.6));
  const box = (x, y, w, h, r, f) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.strokeStyle = DARK; c.lineWidth = 12; c.stroke(); c.fillStyle = f; c.fill(); };
  for (const x of [-120, 104]) box(x, -20, 18, 20, 5, '#5a3410');
  const L = 96 * m; // the back lifts like a jaw
  c.save(); c.translate(0, -L); box(-140, -236, 280, 170, 48, col); c.restore();
  if (m > .03) { c.beginPath(); c.roundRect(-126, -98 - L, 252, L + 34, 20); c.fillStyle = '#2a0b26'; c.fill(); c.save(); c.clip(); c.beginPath(); c.ellipse(0, -52, 74, 34, 0, 0, 7); c.fillStyle = '#ff5f86'; c.fill(); for (let k = -4; k <= 4; k++) { c.beginPath(); c.moveTo(k * 28 - 13, -100 - L); c.lineTo(k * 28, -76 - L + 10 * m); c.lineTo(k * 28 + 13, -100 - L); c.fillStyle = '#fff'; c.fill(); } c.restore(); }
  if (s.legs) { const k = a => 34 * Math.sin(T * 22 + a); for (const q of [0, 2]) { const h = [40 + q * 22, -88], f = [118 + q * 20 + k(q), -168 + k(q + 1.6)], g = ik(h, f, 62, 62, -1); const cv = curve(h, g[0], g[1]); line(cv, DARK, 27); line(cv, TEAL, 16); } }
  box(-150, -84, 300, 66, 26, lt); line([[0, -78], [0, -26]], DARK, 6); box(-172, -140, 52, 122, 24, col); box(120, -140, 52, 122, 24, col);
  for (const k of [-1, 1]) { c.save(); c.translate(k * 50, -160 - L); disc(0, 0, 33, DARK); disc(0, 0, 27, '#fff'); disc(o.mad ? 8 : 5, o.mad ? 2 : 8, 12, DARK); disc(o.mad ? 12 : 9, o.mad ? -3 : 3, 4, '#fff'); c.beginPath(); c.arc(0, 0, 28, 0, 7); c.clip(); const a = o.mad ? k * 20 * RAD : 0, y = o.mad ? -10 : -2; c.rotate(a); c.fillStyle = col; c.fillRect(-50, -60, 100, 60 + y); line([[-50, y], [50, y]], DARK, 7); c.restore(); }
  c.restore();
}
function ik(a, b, l1, l2, dir) {
  let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy); const m = l1 + l2 - 1;
  if (d > m) { b = [a[0] + dx / d * m, a[1] + dy / d * m]; dx = b[0] - a[0]; dy = b[1] - a[1]; d = m; } d = Math.max(d, 8);
  const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  return [[a[0] + dx / d * x - dy / d * h * dir, a[1] + dy / d * x + dx / d * h * dir], b];
}
const curve = (a, b, e) => { const h = [b[0] * 1.6 - (a[0] + e[0]) * .3, b[1] * 1.6 - (a[1] + e[1]) * .3]; return Array.from({length: 15}, (_, i) => { const u = i / 14; return [0, 1].map(k => a[k] * (1 - u) ** 2 + 2 * h[k] * u * (1 - u) + e[k] * u * u); }); };
function spark(s) {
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
  const sit = p.hy < 60, br = Math.sin(T * Math.PI) * (s.mood === 'shut' && sit ? 1 : .3);
  const sh = s.shake ? Math.sin(T * 78) * 3.5 : 0;
  const x = s.x + sh, y0 = FLOOR - s.up, hip = [x, y0 - p.hy], le = (p.lean + br * 1.5) * RAD;
  const ch = [hip[0] + Math.sin(le) * 132, hip[1] - Math.cos(le) * 132];
  const knee = sit ? (p.lfx < 0 ? -1 : 1) : sg;
  const foot = (fx, fh) => [x + fx, y0 - fh - 5];
  const L1 = ik(hip, foot(p.lfx, p.lfh), 84, 84, -knee), L2 = ik(hip, foot(p.rfx, p.rfh), 84, 84, -knee);
  const el = q => cl(q / 45, -1, 1); // elbows hang down, away from the face
  const A1 = ik(ch, [ch[0] + p.lhx, ch[1] - p.lhy], 72, 72, el(p.lhx)), A2 = ik(ch, [ch[0] + p.rhx, ch[1] - p.rhy], 72, 72, el(p.rhx));
  const ha = (p.lean * .5 + p.head) * RAD, hd = [ch[0] + Math.sin(ha) * 56 + s.hl[0], ch[1] - Math.cos(ha) * 56 + s.hl[1]];
  const sp = [(hip[0] + ch[0]) / 2 - Math.cos(le) * p.lean * .45, (hip[1] + ch[1]) / 2 - Math.sin(le) * p.lean * .45];
  const back = [curve(hip, L1[0], L1[1]), curve(hip, L2[0], L2[1]), [...curve(hip, sp, ch), hd]], arms = [curve(ch, A1[0], A1[1]), curve(ch, A2[0], A2[1])];
  c.save(); const py = Math.max(L1[1][1], L2[1][1], hip[1]) + 6; c.translate(x, py); c.scale(1 + .7 * s.q, 1 - s.q); c.translate(-x, -py);
  c.save(); c.globalAlpha = .55; c.filter = 'blur(13px)'; [...back, ...arms].forEach(l => line(l, TEAL, 22)); disc(hd[0], hd[1], 48, TEAL); c.restore();
  back.forEach(l => line(l, DARK, 27)); back.forEach(l => line(l, TEAL, 16));
  // head
  c.save(); c.translate(hd[0], hd[1]); c.rotate(ha + s.hl[0] * .012); c.scale(f, 1);
  disc(0, 0, 50, DARK); c.beginPath(); c.arc(0, 0, 38, 0, 7); c.fillStyle = '#090e24'; c.fill(); c.strokeStyle = TEAL; c.lineWidth = 14; c.stroke();
  if (['wide', 'scream'].includes(s.mood)) { c.beginPath(); c.ellipse(10, 21, 10, 12 + 2 * Math.sin(T * 50), 0, 0, 7); c.fillStyle = '#ff5a5f'; c.fill(); }
  else line([[2, 12], [-6, 20], [6, 21], [-3, 31]], YEL, 5);
  line([[-46, 0], [6, -8]], '#1d5a50', 8);
  const blink = s.mood !== 'shut' && (T % 2.3) > 2.22;
  [[12, 0], [46, 1]].forEach(([ex, i]) => {
    const m = blink ? 'shut' : s.mood === 'one' ? (i ? 'dot' : 'shut') : s.mood, R = m === 'wide' ? 24 : 19;
    disc(ex, -11, R + 5, DARK); disc(ex, -11, R, '#12332f'); c.beginPath(); c.arc(ex, -11, R, 0, 7); c.strokeStyle = MINT; c.lineWidth = 5; c.stroke();
    if (m === 'shut') line([[ex - 9, -10], [ex, -6], [ex + 9, -10]], MINT, 5);
    else if (m === 'heart') { c.save(); c.translate(ex, -9); c.scale(.36, .36); c.beginPath(); c.moveTo(0, 30); c.bezierCurveTo(-56, -8, -28, -46, 0, -20); c.bezierCurveTo(28, -46, 56, -8, 0, 30); c.fillStyle = '#ff5fa2'; c.fill(); c.restore(); }
    else if (m === 'happy') line([[ex - 9, -7], [ex, -16], [ex + 9, -7]], MINT, 5);
    else { disc(ex + 5, -11 - (m === 'wide' ? 4 : 0), m === 'wide' ? 5 : 7, '#fff'); if (m === 'half') { c.save(); c.beginPath(); c.arc(ex, -11, R - 2, 0, 7); c.clip(); c.fillStyle = TEAL; c.fillRect(ex - 30, -45, 60, 34); c.restore(); } if (m === 'mad') line([[ex - 16, -24 + 11 * i * 0 + (i ? 9 : 2)], [ex + 16, -24 + (i ? -2 : 9)]], MINT, 7); }
  });
  if (s.capX < .01) { c.save(); c.translate(0, -34); c.scale(.92, .92); c.rotate(-.1); cap(); c.restore(); }
  c.restore();
  arms.forEach(l => { line(l, DARK, 27); line(l, TEAL, 16); });
  c.restore(); s.hd = hd;
}

function effects(s, over) {
  for (const e of s.fx) {
    const u = (s.t - e.t0) / e.d, h = s.hd || [HOME, 600], hx = h[0], hy = h[1], pop = E.back(cl(u * e.d / .13)) * (1 - E.in(cl((u - .8) / .2)));
    c.save();
    if (e.kind === 'burst') { const R = e.r || 78; c.translate(e.x, e.y); for (let k = 0; k < 11; k++) { const a = (k * 360 / 11 + 11) * RAD, m = R * (.8 + .5 * ((k * 5 % 3) / 2)), a0 = m * (.5 + .8 * E.out(u)), l = m * .75 * (1 - u), w = m * .15 * (1 - u); c.beginPath(); c.moveTo(Math.cos(a) * a0 - Math.sin(a) * w, Math.sin(a) * a0 + Math.cos(a) * w); c.lineTo(Math.cos(a) * (a0 + l), Math.sin(a) * (a0 + l)); c.lineTo(Math.cos(a) * a0 + Math.sin(a) * w, Math.sin(a) * a0 - Math.cos(a) * w); c.fillStyle = '#fff'; c.fill(); } }
    if (e.kind === 'dust') for (let k = 0; k < 4; k++) { c.globalAlpha = .5 * (1 - u); disc(e.x + e.n * (20 + (40 + k * 34) * E.out(u)), FLOOR - (e.y || 0) - 8 - (k % 2) * 22 * u, 20 * (1 - u * .4), '#8b98d8'); }
    if (e.kind === 'puff') for (let k = 0; k < 5; k++) { c.globalAlpha = .55 * (1 - u); disc(e.x - 60 + k * 26 - 30 * u, FLOOR - 12 - 26 * u * (k % 3), 22 * (1 - u * .3), '#9aa6e4'); }
    if (e.kind === 'mark') { c.translate(hx + 54, hy - 122); c.scale(pop, pop); c.rotate((8 + 7 * Math.sin(s.t * 18)) * RAD); c.font = '400 108px Anton'; c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = DARK; c.lineWidth = 14; c.strokeText(e.ch, 0, 20); c.fillStyle = e.ch === '!' ? YEL : '#fff'; c.fillText(e.ch, 0, 20); }
    if (e.kind === 'sweat') for (let k = 0; k < 4; k++) { const q = (s.t * 2.6 + k * .27) % 1, sd = k % 2 ? 1 : -1; c.save(); c.translate(hx + sd * (52 + 46 * q), hy - 34 - 44 * q + 60 * q * q); c.rotate(sd * .7); c.globalAlpha = 1 - q; c.beginPath(); c.moveTo(0, -17); c.quadraticCurveTo(13, 4, 0, 11); c.quadraticCurveTo(-13, 4, 0, -17); c.strokeStyle = DARK; c.lineWidth = 7; c.stroke(); c.fillStyle = '#e4f5ff'; c.fill(); c.restore(); }
    if (e.kind === 'confetti') for (let k = 0; k < e.n; k++) { // two cannons from the corners
      const r = j => { const v = Math.sin(k * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); }, sd = k % 2 ? 1 : -1, q = u * e.d, vx = -sd * (120 + 620 * r(1)), vy = -(900 + 900 * r(2)), dr = 1.5;
      const x = (sd > 0 ? SW + 10 : -10) + vx * (1 - Math.exp(-dr * q)) / dr * 1.35 + 24 * Math.sin(q * 6 + k), y = FLOOR - 120 + vy * (1 - Math.exp(-dr * q)) / dr + 360 * q * q * .9;
      if (y > FLOOR + 10) continue; c.save(); c.globalAlpha = 1 - E.in(cl((u - .8) / .2)); c.translate(x, y); c.rotate(q * (4 + 8 * r(3)) + k); c.scale(1, Math.cos(q * (9 + 6 * r(4)) + k)); c.fillStyle = ['#ff5fa2', YEL, TEAL, '#7c6cf5', '#fff', '#ff8a2b'][k % 6]; c.fillRect(-13, -8, 26, 16); c.restore(); }
    if (e.kind === 'shout') { const k = (e.s || 1) * pop; c.translate(e.x + 3 * Math.sin(s.t * 70), e.y); c.rotate(-.05); c.scale(k, k); c.font = '400 128px Anton'; c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = DARK; c.lineWidth = 24; c.strokeText(e.ch, 0, 0); c.fillStyle = e.c; c.fillText(e.ch, 0, 0); }
    if (e.kind === 'stars') for (let k = 0; k < 4; k++) { const a = s.t * 8 + k * Math.PI / 2; c.save(); c.translate(hx + Math.cos(a) * 66, hy - 58 + Math.sin(a) * 18); c.beginPath(); for (let j = 0; j < 10; j++) { const q = j * Math.PI / 5, r = j % 2 ? 7 : 16; c.lineTo(Math.cos(q) * r, Math.sin(q) * r); } c.closePath(); c.strokeStyle = DARK; c.lineWidth = 6; c.stroke(); c.fillStyle = YEL; c.fill(); c.restore(); }
    if (e.kind === 'tear') { const q = (u * 1.6) % 1, b = bossTop(s); c.translate(b[0] - 34, b[1] + 80 + 130 * q * q); c.globalAlpha = q > .85 ? (1 - q) / .15 : 1; c.scale(1.5, 1.5); c.beginPath(); c.moveTo(0, -17); c.quadraticCurveTo(13, 4, 0, 11); c.quadraticCurveTo(-13, 4, 0, -17); c.strokeStyle = DARK; c.lineWidth = 6; c.stroke(); c.fillStyle = '#8fd0ff'; c.fill(); }
    if (e.kind === 'feathers') for (let k = 0; k < 46; k++) { const r = j => { const v = Math.sin(k * 91.7 + j * 47.3) * 43758.5453; return v - Math.floor(v); }, q = u * e.d, a = r(1) * 6.283, v = 300 + 900 * r(2), g = (1 - Math.exp(-4 * q)) / 4; const x = e.x + Math.cos(a) * v * g + 30 * Math.sin(q * 3 + k), y = e.y + Math.sin(a) * v * g + 95 * q * q + 40 * q; c.save(); c.globalAlpha = 1 - E.in(cl((u - .7) / .3)); c.translate(x, y); c.rotate(Math.sin(q * 3 + k) * 1.1 + a); if (k < 6) { c.beginPath(); c.roundRect(-30, -20, 60, 40, 12); c.strokeStyle = DARK; c.lineWidth = 9; c.stroke(); c.fillStyle = k % 2 ? '#a56be8' : '#c08cff'; c.fill(); } else { c.beginPath(); c.ellipse(0, 0, 21, 8, 0, 0, 7); c.fillStyle = '#fff'; c.fill(); line([[-26, 0], [14, 0]], '#c9d2ff', 3); } c.restore(); }
    if (e.kind === 'heart') { c.translate(e.x, e.y - 60 * u); c.scale(pop * 1.5, pop * 1.5); c.beginPath(); c.moveTo(0, 30); c.bezierCurveTo(-56, -8, -28, -46, 0, -20); c.bezierCurveTo(28, -46, 56, -8, 0, 30); c.closePath(); c.strokeStyle = DARK; c.lineWidth = 11; c.stroke(); c.fillStyle = '#ff5fa2'; c.fill(); }
    if (e.kind === 'ring') { c.globalAlpha = 1 - u; c.beginPath(); c.arc(e.x, e.y, 90 + 560 * E.out(u), 0, 7); c.strokeStyle = '#fff'; c.lineWidth = 34 * (1 - u); c.stroke(); }
    c.restore();
  }
}


function zs(s) { if (!s.zz) return; const h = s.hd; for (let k = 0; k < 3; k++) { const q = (s.t * 14 / 29.34 + k / 3) % 1; c.save(); c.globalAlpha = Math.sin(Math.PI * q) * .95; c.translate(h[0] - 10 + 60 * q + 12 * Math.sin(q * 7), h[1] - 88 - 190 * q); c.rotate(-.12); c.font = `900 ${28 + 44 * q}px "Liberation Sans"`; c.fillStyle = '#c9d2ff'; c.fillText('z', 0, 0); c.restore(); } }
function icon(s) { // the streak: a flame that grows with the days
  const T = s.t, on = s.day > 0 && s.slp < .5, k = on ? .8 + .32 * Math.min(1, s.day / 100) + .25 * Math.max(0, 1 - (T - s.dayAt) / .2) : .72; c.save(); c.translate(SW / 2, 214); c.scale(k, k);
  const fl = (w, h, sw) => { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-w * 1.25, 0, -w * 1.15, -h * .5, -w * .42, -h * .66); c.bezierCurveTo(-w * .4, -h * .45, -w * .1, -h * .5, sw, -h); c.bezierCurveTo(w * .35, -h * .7, w * 1.4, -h * .4, 0, 0); c.closePath(); }, sw = 8 * Math.sin(T * 9);
  fl(66, 150, sw); c.strokeStyle = DARK; c.lineWidth = 12; c.stroke(); c.fillStyle = on ? (s.day >= 100 ? '#ffb01f' : '#ff7a2b') : '#46508c'; c.fill(); fl(34, 82, sw * .6); c.fillStyle = on ? '#ffe28a' : '#6a76b8'; c.fill(); c.restore();
}
function flyingCap(s) { // between Spark's head and the sergeant's
  if (s.capX < .01) return; const b = bossTop(s), h = s.hd || [HOME, 500], u = s.capX, tilt = s.slp > .5 ? .16 : 0; c.save(); c.translate(mix(h[0], b[0], u), mix(h[1] - 34, b[1] - 4, u) - 230 * Math.sin(Math.PI * u)); c.rotate(u < .99 ? u * 6.283 : (s.d[SG].r + TILT[SG] * s.slp) * RAD + tilt); cap(); c.restore();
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
  c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(desk, 0, 0, W, H);
  c.save(); c.transform(.9987, -.0517, .0252, .9997, 51, 335);
  // the tablet: its metal edge is in the desk picture; the glass follows the same slight perspective
  c.restore(); c.fillStyle = '#07080b'; glass(-2, 58); c.fill(); c.save(); glass(24, 36); c.clip(); c.save(); c.transform(.9987, -.0517, .0252, .9997, 51, 335);
  // the sky knows what time it is
  const k = s.sky, sk = c.createLinearGradient(0, 0, 0, FLOOR), at3 = (a, b, d) => k < .5 ? blend(a, b, k * 2) : blend(b, d, k * 2 - 1);
  sk.addColorStop(0, at3('#0a0f26', '#2a2354', '#2f5fae')); sk.addColorStop(1, at3('#121a40', '#7a3f6e', '#8fb8ee')); c.fillStyle = sk; c.fillRect(-20, -20, SW + 60, FLOOR + 60);
  c.globalAlpha = cl(1 - k * 2.2); for (let i = 0; i < 16; i++) disc((i * 211 + 60) % SW, (i * 97 + 40) % 520 + 30, 2 + (i % 3) + Math.sin(s.t * Math.PI + i) * .8, '#8794d8'); c.globalAlpha = 1;
  c.save(); c.translate(0, cl(s.cam, -26, 26));
  if (s.sun >= 0) { const q = (s.sun + .5) % 1, sun = k > .5, w = ((s.sun * 2 + (sun ? 1.5 : .5)) % 1 + 1) % 1, a = Math.PI * (1 - w), X = SW / 2 + Math.cos(a) * 470, Y = 690 - Math.sin(a) * 330; disc(X, Y, 58, sun ? YEL : '#e8ecff'); if (!sun) disc(X + 24, Y - 14, 48, sk && '#0c1230'); }
  c.fillStyle = blend('#161e46', '#27407f', k); c.fillRect(-20, FLOOR, SW + 60, 600);
  c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(-20, FLOOR, SW + 60, 3);
  const front = ['dust', 'puff'], sub = f => ({...s, fx: s.fx.filter(f)});
  icon(s); word(s, 0); sofa(s); effects(sub(e => front.includes(e.kind))); spark(s); word(s, 1); if (s.capX >= .01) flyingCap(s); zs(s); effects(sub(e => !front.includes(e.kind)));
  // caption, and the count
  c.font = '700 56px "Liberation Sans"'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; let x = SW / 2 - 342; for (const [t, col, a] of [['SPARK ', '#fff', 1], ['vs. ', TEAL, 1], ...[...WORD].map((ch, i) => [ch, s.col, s.L[i].lit])]) { c.globalAlpha = a; c.fillStyle = col; c.fillText(t, x, FLOOR + 116); x += c.measureText(t).width; } c.globalAlpha = 1;
  { const u = E.back(cl((s.t - s.dayAt) / .16)), big = /^DAY/.test(s.line2); c.save(); if (s.msg) { const v = E.back(cl((s.t - s.dayAt - .7) / .18)); c.textAlign = 'center'; c.font = '700 50px "Liberation Sans"'; c.fillStyle = '#fff'; c.globalAlpha = cl(u); c.fillText("You don't have to be perfect.", SW / 2, FLOOR + 206); c.globalAlpha = cl(v); c.translate(SW / 2, FLOOR + 316); c.scale(mix(.6, 1, v), mix(.6, 1, v)); c.font = '400 84px Anton'; c.fillStyle = GOLD; c.fillText('JUST GET UP AGAIN.', 0, 0); c.restore(); c.save(); c.globalAlpha = 0; } c.translate(SW / 2, FLOOR + 214); c.scale(mix(.6, 1, u), mix(.6, 1, u)); c.textAlign = 'center'; c.font = big ? '400 84px Anton' : '700 48px "Liberation Sans"'; c.fillStyle = s.day >= 100 && big ? GOLD : big ? '#fff' : '#b9c3f2'; c.fillText(s.line2, 0, big ? 12 : 0); c.restore(); }
  c.restore();
  // the editor
  if (s.tool > .01) {
    c.save(); c.globalAlpha = s.tool; c.translate(0, -60 * (1 - s.tool)); c.fillStyle = '#26262a'; c.fillRect(-20, -30, SW + 60, 88); c.fillStyle = '#f0f0f3'; c.font = '26px "Liberation Sans"'; c.fillText('‹', 18, 38); c.fillText('SPARK vs. DISCIPLINE', 46, 38); c.fillStyle = '#8a8a92'; c.font = '17px "Liberation Mono"'; c.fillText('1080 × 1920', 352, 37);
    [0, 1, 2, 3].forEach(i => { const X = SW - 194 + i * 46; c.fillStyle = i === 1 ? '#ff453a' : '#3a3a40'; c.beginPath(); c.roundRect(X, 13, 33, 33, 8); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); if (i === 0) c.arc(X + 16, 30, 7, 3, 6.8); if (i === 1) { c.moveTo(X + 10, 36); c.lineTo(X + 23, 23); } if (i === 2) c.arc(X + 16, 30, 7, 0, 7); if (i === 3) c.rect(X + 10, 23, 13, 13); c.stroke(); }); c.restore();
  }
  const B = [LX[SG] - 56, FLOOR - LH * s.grow - 12, LX[SG] + 56, FLOOR + 10];
  if (s.box) { c.strokeStyle = '#fff'; c.lineWidth = 3.5; c.strokeRect(B[0], B[1], B[2] - B[0], B[3] - B[1]); for (const i of [0, 1]) for (const j of [0, .5, 1]) { const X = mix(B[0], B[2], i), Y = mix(B[1], B[3], j), hot = i === 1 && j === 0; c.fillStyle = hot ? '#ff453a' : '#fff'; c.fillRect(X - 9, Y - 9, 18, 18); c.strokeStyle = hot ? '#fff' : TEAL; c.lineWidth = 3; c.strokeRect(X - 9, Y - 9, 18, 18); } }
  // glass
  const gl = c.createLinearGradient(0, 0, SW * .75, SH * .55); gl.addColorStop(0, 'rgba(255,255,255,.17)'); gl.addColorStop(.55, 'rgba(255,255,255,.03)'); gl.addColorStop(.56, 'rgba(255,255,255,0)'); c.fillStyle = gl; c.fillRect(-20, -20, SW + 60, SH + 60);
  c.restore(); c.restore();
  // the pencil: on the handle, lets go, lies down
  const hold = toPage(B[2], B[1]), rest = [262, 178, -5.6 * RAD];
  if (s.box) { pencil(hold[0], hold[1], -36 * RAD); }
  else { const u = E.io(cl((s.t - C.drop - .12) / (C.lay - C.drop - .12))), v = E.out(cl((s.t - C.drop) / .12)), h = toPage(LX[SG] + 56, FLOOR - LH * 2.5 - 12); pencil(mix(h[0] + 40 * v, rest[0], u), mix(h[1] - 40 * v, rest[1], u) - 60 * Math.sin(Math.PI * u), mix(-36 * RAD, rest[2], u), 1 + .8 * Math.sin(Math.PI * u) - .55 * u); }
}
