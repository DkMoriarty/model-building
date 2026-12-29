// SPARK vs. 99%. One deterministic simulation (60 steps a second) and one drawing function.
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

const HOME = 735, B0 = 44, B1 = 898, RED = '#ff3b30', GREEN = '#3ddc84';
const colOf = p => p >= 100 ? GREEN : p < 50 ? blend(RED, '#ff8a2b', p / 50) : blend('#ff8a2b', '#ffc93d', (p - 50) / 45);
const HX = p => p <= 99 ? 74 + 776 * p / 99 : 850 + 24 * (p - 99); // the last 1% is a gap you can see

// ---------------------------------------------------------------- Spark's poses (y up; hands from the chest, feet from x on the floor)
const P = {
  slump: {hy: 26, lean: -9, head: -14, lhx: -30, lhy: -118, rhx: 40, rhy: -118, lfx: -104, lfh: 0, rfx: -122, rfh: 0},
  wait: {hy: 26, lean: 8, head: -10, lhx: -34, lhy: -10, rhx: 42, rhy: -118, lfx: -100, lfh: 0, rfx: -76, rfh: 0},
  stand: {hy: 160, lean: 0, head: 0, lhx: -26, lhy: -128, rhx: 28, rhy: -128, lfx: -20, lfh: 0, rfx: 22, rfh: 0},
  hype: {hy: 146, lean: -3, head: -8, lhx: -70, lhy: 108, rhx: 70, rhy: 108, lfx: -30, lfh: 0, rfx: 32, rfh: 0},
  star: {hy: 156, lean: 0, head: -8, lhx: -100, lhy: 92, rhx: 100, rhy: 92, lfx: -66, lfh: 26, rfx: 66, rfh: 26},
  tapA: {hy: 154, lean: -14, head: 4, lhx: -92, lhy: 46, rhx: 34, rhy: -120, lfx: -30, lfh: 0, rfx: 30, rfh: 0},
  tapB: {hy: 154, lean: -20, head: 2, lhx: -122, lhy: 12, rhx: 34, rhy: -120, lfx: -30, lfh: 0, rfx: 30, rfh: 0},
  rage: {hy: 160, lean: 0, head: -14, lhx: -104, lhy: 60, rhx: 104, rhy: 60, lfx: -46, lfh: 0, rfx: 46, rfh: 0},
  wind: {hy: 150, lean: 16, head: 0, lhx: -76, lhy: 40, rhx: 80, rhy: 20, lfx: -8, lfh: 0, rfx: -86, rfh: 56},
  kick: {hy: 146, lean: -26, head: 14, lhx: -96, lhy: 30, rhx: 70, rhy: 60, lfx: -14, lfh: 0, rfx: 98, rfh: 74},
  punch: {hy: 142, lean: 16, head: 2, lhx: -60, lhy: -50, rhx: 74, rhy: -78, lfx: -52, lfh: 0, rfx: 30, rfh: 0},
  pull: {hy: 148, lean: -4, head: 2, lhx: -70, lhy: -30, rhx: 6, rhy: 30, lfx: -46, lfh: 0, rfx: 34, rfh: 0},
  scream: {hy: 162, lean: 4, head: -10, lhx: -62, lhy: 48, rhx: 66, rhy: 48, lfx: -34, lfh: 0, rfx: 36, rfh: 0},
  brace: {hy: 128, lean: 26, head: -8, lhx: 58, lhy: -34, rhx: 60, rhy: -66, lfx: -88, lfh: 0, rfx: -10, rfh: 0},
  splat: {hy: 170, lean: 9, head: 0, lhx: 34, lhy: 110, rhx: 60, rhy: 92, lfx: 26, lfh: 60, rfx: 66, rfh: 16},
  flop: {hy: 24, lean: -34, head: -12, lhx: -92, lhy: -84, rhx: -40, rhy: -92, lfx: 100, lfh: 0, rfx: 126, rfh: 0},
  sad: {hy: 150, lean: 13, head: 30, lhx: 4, lhy: -132, rhx: 26, rhy: -128, lfx: -22, lfh: 0, rfx: 22, rfh: 0},
  shrug: {hy: 160, lean: -4, head: 12, lhx: -92, lhy: -6, rhx: 92, rhy: -6, lfx: -22, lfh: 0, rfx: 24, rfh: 0},
  wave: {hy: 160, lean: -5, head: -4, lhx: -80, lhy: 94, rhx: 60, rhy: -58, lfx: -22, lfh: 0, rfx: 24, rfh: 0},
  perch: {hy: 20, lean: 0, head: -6, lhx: -92, lhy: 86, rhx: 92, rhy: 86, lfx: -22, lfh: -138, rfx: 24, rfh: -132},
  perchLook: {hy: 20, lean: 6, head: -22, lhx: -52, lhy: -112, rhx: 52, rhy: -112, lfx: -22, lfh: -138, rfx: 24, rfh: -132},
};

function makeSim(C) {
  const s = {
    t: 0, pct: 1, text: '1%', sky: 0, tool: 1, box: 1, lid: 1, lid2: 1, mad: 0, joy: 0, gx: 0, gy: 0, gx2: 0, gy2: 0, nx: 0, nl: 0, shakeN: 0,
    p: {...P.slump}, x: HOME, up: 0, f: -1, mood: 'half', run: 0, phase: 0, vx: 0, shake: 0, push: 0, att: 0, beard: 0, hat: 0, tip: 0,
    q: 0, qv: 0, hl: [0, 0], hv: [0, 0], cap: [0, 0], capv: [0, 0], ho: 0, hov: 0, hold: 0, say: '5 minutes left', sayAt: -9, day: -1, card: 0, cardGo: 0,
    d: [0, 1, 2, 3].map(() => ({sy: 1, sv: 0, r: 0, rv: 0, y: 0, yv: 0, x: 0, xv: 0})), fx: [], cam: 0, camv: 0, tw: new Map(),
  };
  const ev = [];
  const at = (t, f) => ev.push({t, f});
  const tw = (o, k, to, d, e = E.io) => { s.tw.set((o === s ? '' : 'p.') + k, {o, k, a: o[k], b: to, t0: s.t, d: Math.max(d, .001), e}); };
  const pose = (n, d, e = E.out, more = {}) => { for (const [k, v] of Object.entries({...P[n], ...more})) tw(s.p, k, v, d, e); };
  const fx = (kind, o = {}) => s.fx.push({kind, t0: s.t, d: .5, ...o});
  const kick = (i, o) => { for (const k in o) s.d[i][k] += o[k]; };
  const all = o => s.d.forEach((_, i) => kick(i, typeof o === 'function' ? o(i) : o));
  const gaze = (x, y, d = .14, x2 = x, y2 = y) => { tw(s, 'gx', x, d, E.out); tw(s, 'gy', y, d, E.out); tw(s, 'gx2', x2, d, E.out); tw(s, 'gy2', y2, d, E.out); };
  const lids = (v, d = .12, v2 = v) => { tw(s, 'lid', v, d, E.out); tw(s, 'lid2', v2, d, E.out); };
  const say = t => { s.say = t; s.sayAt = s.t; };
  const hop = (h, d) => { tw(s, 'up', h, d * .45, E.out); at2(d * .45, () => tw(s, 'up', 0, d * .55, E.in)); at2(d, () => { s.qv += 2.6; }); };
  const head = () => [s.x + Math.sin(s.p.lean * RAD) * 188, FLOOR - s.up - s.p.hy - Math.cos(s.p.lean * RAD) * 188];
  const later = []; const at2 = (dt, f) => later.push({t: s.t + dt, f}); s.later = later;
  const face = (f, d = .1) => tw(s, 'f', f, d);

  // ------------------------------------------------ the hook: the pencil drags the bar, it flies
  at(C.wake, () => { tw(s, 'pct', 99, C.clunk - C.wake, u => u < .5 ? 2 * u * u : 1 - 2 * (1 - u) ** 2 * (1 - .35 * u) ); s.mood = 'wide'; pose('stand', .16, E.back); hop(70, .3); });
  at(C.wake + .3, () => { s.mood = 'happy'; pose('hype', .1); hop(60, .24); });
  at(C.wake + .56, () => hop(80, .24)); at(C.wake + .82, () => hop(100, .26));
  at(C.clunk, () => { s.camv = 800; all(i => ({sv: 5, rv: 60 - i * 30, xv: 500})); s.hov += 700; say('1 second left'); s.hat = .01; tw(s, 'hat', 1, .15, E.back); fx('confetti', {d: 2.3, n: 60}); pose('star', .1); tw(s, 'up', 150, .2, E.out); fx('burst', {x: 850, y: FLOOR - 60, d: .28}); });
  at(C.clunk + .3, () => { tw(s, 'up', 0, .24, E.in); pose('hype', .24); });
  at(C.clunk + .54, () => { s.qv += 4; });
  for (const t of [C.tug1, C.tug2]) at(t, () => { s.hov += 1000; all(i => ({xv: 120, rv: 25})); });
  at(C.tug2 + .02, () => { s.mood = 'dot'; pose('stand', .2); tw(s, 'tip', 1, .3, E.back); });
  at(C.slip, () => { s.box = 0; s.hov -= 900; tw(s, 'tool', 0, .35); });
  at(C.smug - .15, () => lids(.98, .01));
  at(C.smug, () => { s.lid = s.lid2 = .9; lids(.42, .22); gaze(1, .1, .1); all({sv: 2}); s.mood = 'dot'; });

  // ------------------------------------------------ hello? then a very long wait
  C.taps.forEach((t, i) => { at(t - .09, () => { pose('tapA', .07); s.mood = 'half'; }); at(t, () => { pose('tapB', .05, E.in); kick(1, {rv: -70, xv: -130}); kick(2, {rv: -30}); if (i === 2) gaze(1, -.3, .1); }); });
  at(C.taps[2] + .08, () => gaze(.9, .1, .15, -.9, .1));
  at(C.sit, () => { pose('wait', .24, E.in); s.mood = 'half'; gaze(1, .3, .2); });
  at(C.sit + .22, () => { s.qv += 3; });
  at(C.lapse, () => { s.day = 0; tw(s, 'day', 3, C.lapseEnd - C.lapse, E.lin); tw(s, 'beard', 1, C.lapseEnd - C.lapse - .1, E.lin); });
  ['2 hours left', '3 days left', '9 years left'].forEach((m, i) => at(C.labels[i], () => { say(m); kick(i % 2, {sv: -2}); }));
  at(C.lapse + .9, () => lids(.62, .4)); at(C.lapse + 1.5, () => { lids(1, .3); });
  at(C.lapseEnd, () => { s.tw.delete('day'); s.day = -1; s.sky = 0; });

  // ------------------------------------------------ enough
  at(C.snap, () => { s.beard = 0; s.tw.delete('beard'); fx('beardfly', {d: .7, x: head()[0], y: head()[1]}); s.mood = 'mad'; pose('rage', .12, E.back); hop(70, .22); fx('mark', {ch: '!', d: .45}); lids(.25, .1); gaze(1, .1, .1); face(1); s.hat = 0; fx('hatfly', {d: .9, x: head()[0], y: head()[1]}); });
  at(C.snap + .3, () => { pose('wind', .2); });
  at(C.kick - .07, () => pose('kick', .07, E.in));
  const drop = (p, k) => { tw(s, 'pct', p, .05, E.out); s.hov += 900; s.camv = 380; all(i => ({rv: -60 + 40 * i, sv: -3})); fx('burst', {x: 850, y: FLOOR - 70, d: .28}); };
  at(C.kick, () => { drop(98); lids(0, .06); gaze(0, .1, .08); });
  at(C.kick + .14, () => { pose('stand', .14); s.mood = 'dot'; });
  at(C.oops, () => { say('why would you do that?'); gaze(1, .1, .1); lids(.3, .1); face(-1); });
  at(C.oops + .25, () => { s.mood = 'wide'; pose('scream', .12); fx('sweat', {d: 1.6}); s.shake = 1; });
  C.hits.forEach(([t, p], i) => {
    at(t - .15 + i * .02, () => { s.shake = 0; face(1, .06); pose('pull', .06); }); at(t - .05, () => pose('punch', .05, E.in));
    at(t, () => { drop(p); lids(0, .05); tw(s, 'mad', -.5, .1); gaze(i % 2 ? 1 : -.4, .4, .06); if (i === 0) say('stop'); if (i === 2) say('STOP'); });
  });
  at(C.fall, () => { tw(s, 'pct', 18, C.catch - C.fall, E.in); say('400 years left'); face(-1, .06); s.mood = 'wide'; s.run = 1; tw(s, 'x', 74, C.catch - C.fall - .12, E.io); fx('puff', {x: HOME + 40, d: .4}); });
  at(C.catch - .12, () => { s.run = 0; face(1, .06); pose('brace', .1); });
  at(C.catch, () => { s.camv = 600; s.hov -= 500; s.qv += 3; fx('burst', {x: 215, y: FLOOR - 70, d: .28}); s.att = 1; s.mood = 'mad'; tw(s, 'pct', 14, .2, E.out); s.shake = 1; fx('sweat', {d: C.clunk2 - C.catch}); say('oh, NOW you care'); });
  at(C.push, () => { s.shake = 0; s.run = 1; s.push = 1; tw(s, 'pct', 99, C.clunk2 - C.push, u => .35 * u + .65 * u * u); tw(s, 'mad', 0, .2); gaze(0, .8, .3); });
  at(C.push + .7, () => gaze(1, .6, .4));
  at(C.clunk2, () => { s.run = s.push = s.att = 0; s.camv = 1100; s.hov += 900; fx('burst', {x: 850, y: FLOOR - 120, d: .3, r: 100}); all(i => ({sv: 6, xv: 400})); pose('splat', .05); tw(s, 'x', 752, .05); s.mood = 'shut'; say('1 second left'); lids(.42, .1); });
  at(C.flop, () => { pose('flop', .22, E.in); tw(s, 'x', 700, .22); });
  at(C.flop + .2, () => { s.qv += 4; s.mood = 'half'; fx('dust', {x: 700, d: .4, n: 1}); });
  at(C.laugh, () => { tw(s, 'joy', 1, .06); });
  for (let k = 0; k < 6; k++) at(C.laugh + k * .15, () => { all(i => ({yv: i === k % 3 ? -620 : -260, sv: -1.5})); if (k % 2 === 0) fx('ha', {x: 130 + k * 90, y: 520 - (k % 4) * 26, d: .5, r: k % 4 ? 9 : -9}); });
  at(C.laughEnd, () => { tw(s, 'joy', 0, .06); lids(.42, .1); gaze(1, .2, .1); });

  // ------------------------------------------------ fine. bye.
  at(C.up, () => { pose('shrug', .22, E.back); face(-1); s.mood = 'half'; });
  at(C.leave - .06, () => { pose('sad', .12); face(1, .12); tw(s, 'sky', .42, 1); });
  at(C.leave, () => { s.run = .5; tw(s, 'x', 1120, C.gone - C.leave, E.lin); });
  at(C.leave + .25, () => { gaze(1, .3, .3); });
  at(C.alone, () => { say('hello?'); lids(.1, .15); gaze(1, -.1, .1); });
  at(C.eachother, () => { gaze(1, 0, .12, -1, 0); lids(0, .1); });
  at(C.sad, () => { tw(s, 'mad', -1, .2); lids(.12, .2); gaze(1, .4, .2); say('come back'); fx('tear', {d: 1.5}); });
  C.hops.forEach((t, i) => at(t, () => { tw(s, 'nx', 45 * (i + 1), .2); all(j => ({yv: -560 - 50 * (2 - j), sv: -3})); tw(s, 'nl', 4, .2); }));
  at(C.back, () => { s.run = .7; s.x = 1080; face(-1, .01); tw(s, 'x', HOME + 45, C.arrive - C.back, E.out); s.mood = 'dot'; say('please'); });
  at(C.back + .2, () => { gaze(1, -.2, .1); });
  at(C.arrive, () => { s.run = 0; pose('wave', .14, E.back); s.mood = 'happy'; tw(s, 'mad', 0, .12); tw(s, 'joy', 1, .06); tw(s, 'nx', 0, .25); tw(s, 'nl', 0, .2); all(i => ({yv: -500 - i * 40})); fx('heart', {x: 700, y: 480, d: .9}); tw(s, 'sky', 0, .6); });

  // ------------------------------------------------ together
  at(C.grab - .06, () => { face(1, .08); tw(s, 'joy', 0, .06); lids(.12, .1); gaze(1, .6, .1); pose('brace', .12); s.mood = 'mad'; tw(s, 'x', HX(99) - 128, .12); say('1 second left'); });
  for (const [t, p, l] of [[C.heave1, 99.3, 7], [C.heave2, 99.65, 11]]) at(t, () => { s.att = 1; s.shake = s.shakeN = 1; tw(s, 'nl', l, .14, E.back); tw(s, 'nx', l * 5, .14, E.back); tw(s, 'pct', p, .3, E.out); s.camv = 260; fx('sweat', {d: .45}); all({sv: -3}); tw(s, 'mad', 1, .1); lids(.2, .1); });
  at(C.heave1 + .3, () => { tw(s, 'nl', 3, .12); tw(s, 'nx', 14, .12); });
  at(C.done, () => {
    s.pct = 100; s.tw.delete('pct'); s.att = s.shake = s.shakeN = 0; tw(s, 'nl', 0, .2); tw(s, 'nx', 0, .15); all(i => ({sv: 9, yv: -900 + i * 60, rv: (i - 1.5) * 40})); s.camv = 1200; tw(s, 'mad', 0, .05); s.joy = 1; s.tw.delete('joy'); lids(0, .05); gaze(0, 0, .05);
    say('Done!'); s.mood = 'happy'; s.hat = 1; s.tip = 0; pose('star', .1); tw(s, 'x', HOME + 60, .1); tw(s, 'up', 160, .15, E.out); fx('confetti', {d: 2.6, n: 90}); fx('ring', {d: .5});
  });
  at(C.done + .15, () => tw(s, 'up', 0, .15, E.in));
  at(C.leap, () => { s.qv += 3; pose('star', .1); face(-1, .1); tw(s, 'x', 341, C.perch - C.leap, E.lin); tw(s, 'up', 560, .27, E.out); });
  at(C.leap + .27, () => { tw(s, 'up', DH + 10, .18, E.in); pose('perch', .18); });
  at(C.perch, () => { s.qv += 4; kick(1, {sv: -6}); kick(2, {sv: -6}); face(1); });
  for (let k = 0; k < 3; k++) at(C.perch + .2 + k * .22, () => { kick(1, {sv: -3, rv: -40}); kick(2, {sv: -3, rv: 40}); tw(s.p, 'lean', k % 2 ? -9 : 9, .16); });

  // ------------------------------------------------ and then
  at(C.ding, () => { tw(s, 'card', 1, .28, E.back); });
  at(C.see, () => { tw(s, 'joy', 0, .06); lids(0, .06); gaze(.1, -1, .1, -.1, -1); s.mood = 'dot'; pose('perchLook', .16); });
  at(C.see + .3, () => { gaze(1, .1, .1, -1, .1); });
  at(C.install, () => { s.cardGo = 1; tw(s, 'cardGo', 2, .35, E.lin); gaze(0, -1, .08); s.mood = 'wide'; });
  at(C.crash, () => { tw(s, 'pct', 1, .22, E.in); say('5 minutes left'); lids(1, .1); s.camv = 700; s.hat = 0; fx('hatfly', {d: .8, x: head()[0], y: head()[1]}); pose('star', .1); tw(s, 'up', 0, C.slump - C.crash, E.in); tw(s, 'x', HOME, C.slump - C.crash, E.out); face(-1); });
  at(C.crash + .2, () => tw(s, 'card', 0, .25, E.in));
  at(C.slump - .08, () => { pose('slump', .1); });
  at(C.slump, () => { s.qv += 5; s.camv = 500; s.mood = 'half'; fx('dust', {x: HOME, d: .4, n: 1}); fx('dust', {x: HOME, d: .4, n: -1}); all({sv: -3}); });
  ev.forEach((e, i) => e.i = i); ev.sort((a, b) => a.t - b.t || a.i - b.i);

  let n = 0, px = s.x, pu = 0; const dt = 1 / 60;
  s.step = () => {
    s.t = (s.fr = (s.fr ?? -1) + 1) / 60;
    while (n < ev.length && ev[n].t <= s.t + 1e-6) ev[n++].f();
    for (let i = 0; i < later.length; i++) if (later[i].t <= s.t + 1e-6) { later.splice(i--, 1)[0].f(); }
    for (const [k, w] of s.tw) { const u = cl((s.t - w.t0) / w.d); w.o[w.k] = mix(w.a, w.b, w.e(u)); if (u >= 1) s.tw.delete(k); }
    if (s.day >= 0) s.sky = .5 - .5 * Math.cos(s.day * 2 * Math.PI);
    const txt = (s.pct >= 100 ? 100 : Math.floor(s.pct + 1e-6)) + '%'; if (txt !== s.text) { [...txt].forEach((ch, i) => { if (ch !== s.text[i]) kick(i, {sv: -1.1}); }); s.text = txt; }
    s.hov += (-s.ho * 1500 - s.hov * 24) * dt; s.ho += s.hov * dt;
    s.hx = HX(s.pct) + cl(s.ho, -26, 26); if (s.att && !s.tw.has('x')) s.x = Math.max(HX(s.pct) - 128, 40);
    for (const d of s.d) {
      d.sv += ((1 - d.sy) * 420 - d.sv * 15) * dt; d.sy += d.sv * dt; d.rv += (-d.r * 330 - d.rv * 13) * dt; d.r += d.rv * dt; d.xv += (-d.x * 380 - d.xv * 16) * dt; d.x += d.xv * dt;
      d.yv += 3600 * dt; d.y += d.yv * dt; if (d.y > 0) { if (d.yv > 220) d.sv -= d.yv * .008; d.y = 0; d.yv = 0; }
    }
    s.camv += (-s.cam * 900 - s.camv * 26) * dt; s.cam += s.camv * dt;
    // the body: squash on landings, head and cap trail behind
    const vx = (s.x - px) / dt, vu = (s.up - pu) / dt; px = s.x; pu = s.up; const jump = Math.abs(vx) > 5000; s.vx = jump ? 0 : vx;
    if (!jump) s.phase += Math.abs(vx) * dt / 118;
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

const DH = 356, GAP = 12, wOf = ch => ch === '1' ? 104 : ch === '%' ? 206 : 186;
function glyph(ch, w, h, col) { // baseline centre at 0,0
  c.save(); c.font = '400 400px Anton'; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  const m = c.measureText(ch), gw = m.actualBoundingBoxRight + m.actualBoundingBoxLeft, gh = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  const k = ch === '1' ? h / gh : w / gw; c.scale(k, h / gh); c.translate(-gw / 2 + m.actualBoundingBoxLeft, -m.actualBoundingBoxDescent);
  c.lineJoin = 'round'; c.strokeStyle = DARK; c.lineWidth = 14; c.strokeText(ch, 0, 0); c.fillStyle = col; c.fillText(ch, 0, 0); c.restore();
}
function zero(col, lid, mad, gx, gy, side, joy, h = DH, bare = 0) { // h: a 0 is tall, the head of a 9 is shorter
  c.save(); c.translate(0, -DH + h / 2);
  blob(186, h); c.strokeStyle = DARK; c.lineWidth = 12; if (!bare) c.stroke(); c.fillStyle = col; c.fill();
  if (joy > .5) line([[-46, 22], [-24, -12], [0, -24], [24, -12], [46, 22]], DARK, 15);
  else if (lid > .93) { c.beginPath(); c.moveTo(-50, 8); c.quadraticCurveTo(0, 44, 50, 8); c.strokeStyle = DARK; c.lineWidth = 10; c.lineCap = 'round'; c.stroke(); }
  else {
    blob(124, h - 66); c.save(); c.clip();
    const hh = h - 66, ly = -hh / 2 + hh * (lid * .96) + Math.max(mad, mad * -.5) * 34;
    c.save(); c.rotate(side * mad * 20 * RAD); c.fillStyle = '#fff'; c.fillRect(-160, lid + Math.abs(mad) > .02 ? ly : -300, 320, 700); c.restore();
    const x = cl(gx, -1, 1) * 30, y = cl(gy, -1, 1) * (h * .5 - 94) + 10 * (h / DH); disc(x, y, 30, DARK); disc(x + 10, y - 11, 9, '#fff');
    if (lid + Math.abs(mad) > .02) c.save(), c.rotate(side * mad * 20 * RAD), c.fillStyle = col, c.fillRect(-90, -420, 180, 420 + ly), line([[-160, ly], [160, ly]], DARK, 9), c.restore();
    c.restore();
  }
  c.restore();
}

function nine(col, ...eye) { // a round head with one eye, on a hooked tail
  const tail = () => { c.beginPath(); c.moveTo(62, -230); c.lineTo(62, -92); c.bezierCurveTo(62, -14, -62, -14, -62, -92); };
  c.lineCap = 'butt'; c.lineJoin = 'round'; tail(); c.strokeStyle = DARK; c.lineWidth = 74; c.stroke(); line([[-93, -92], [-31, -92]], DARK, 12);
  c.save(); c.translate(0, -DH + 125); blob(186, 250); c.strokeStyle = DARK; c.lineWidth = 12; c.stroke(); c.restore();
  c.lineCap = 'butt'; tail(); c.strokeStyle = col; c.lineWidth = 62; c.stroke(); zero(col, ...eye, 250, 1);
}
function digits(s) {
  const T = s.t, tx = s.text, col = colOf(s.pct), ws = [...tx].map(wOf), tot = ws.reduce((a, b) => a + b + GAP, -GAP); let x = Math.max(34, 335 - tot / 2);
  const eyes = tx === '100%' ? [1, 2] : [0, 1];
  c.save(); c.translate(x + tot + s.nx, FLOOR); c.rotate(s.nl * RAD * .6); c.translate(-x - tot, -FLOOR);
  [...tx].forEach((ch, i) => {
    const d = s.d[i], w = ws[i]; c.save();
    const j = s.shakeN ? Math.sin(T * 85 + i * 2) * 4 : 0, br = s.lid > .9 && !s.joy ? 1 + .012 * Math.sin(T * Math.PI + i * .5) : 1;
    c.translate(x + w / 2 + d.x + j, FLOOR - 3 + d.y); c.rotate(d.r * RAD); const sy = cl(d.sy, .55, 1.5) * br; c.scale(1 / Math.sqrt(sy), sy);
    const e = eyes.indexOf(i), ey = [e === 1 ? s.lid2 : s.lid, s.mad, e === 1 ? s.gx2 : s.gx, e === 1 ? s.gy2 : s.gy, e === 1 ? -1 : 1, s.joy];
    if (ch === '0' && (tx.length === 4 || i === 1)) zero(col, ...ey); else if (ch === '9') nine(col, ...ey); else glyph(ch, w, DH, col);
    c.restore(); x += w + GAP;
  });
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
  const p = {...s.p}, T = s.t; if (s.x < -160 || s.x > 1110) return;
  const f = s.f || .01, sg = Math.sign(f);
  if (s.run) { // a real run: feet push the floor back under him
    const am = s.run, a = s.phase * Math.PI * 2, dir = Math.sign(s.vx || 1), st = 92 * am;
    const leg = q => [dir * Math.cos(q) * st, Math.max(0, Math.sin(q)) * 84 * am];
    const L = leg(a), R = leg(a + Math.PI); [p.lfx, p.lfh, p.rfx, p.rfh] = [L[0], L[1], R[0], R[1]];
    p.hy = 146 + 8 * Math.abs(Math.sin(a)); p.lean = dir * 20 * am; p.head = -dir * 6;
    if (am === 1 && s.mood === 'wide') { p.lhx = -92; p.lhy = 92 + 24 * Math.sin(T * 40); p.rhx = 96; p.rhy = 88 - 24 * Math.sin(T * 40); }
    else { p.lhx = dir * 62 * Math.cos(a + Math.PI); p.lhy = -78; p.rhx = dir * 62 * Math.cos(a); p.rhy = -78; }
    if (s.push) { p.lean = 30; p.hy = 130 + 6 * Math.abs(Math.sin(a)); p.lhx = 50; p.lhy = -40; p.rhx = 54; p.rhy = -70; }
    if (am === .5) { p.lean = 13; p.head = 28; p.lhx = 6; p.lhy = -130; p.rhx = 24; p.rhy = -128; }
  }
  const sit = p.hy < 60 && s.x > 600, br = Math.sin(T * Math.PI) * (s.mood === 'shut' && sit ? 1 : .3);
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
    else if (m === 'happy') line([[ex - 9, -7], [ex, -16], [ex + 9, -7]], MINT, 5);
    else { disc(ex + 5, -11 - (m === 'wide' ? 4 : 0), m === 'wide' ? 5 : 7, '#fff'); if (m === 'half') { c.save(); c.beginPath(); c.arc(ex, -11, R - 2, 0, 7); c.clip(); c.fillStyle = TEAL; c.fillRect(ex - 30, -45, 60, 34); c.restore(); } if (m === 'mad') line([[ex - 16, -24 + 11 * i * 0 + (i ? 9 : 2)], [ex + 16, -24 + (i ? -2 : 9)]], MINT, 7); }
  });
  if (s.hat > .02) { c.save(); c.translate(-4, -38); c.rotate((-6 - 34 * s.tip) * RAD); c.scale(s.hat, s.hat); c.translate(-10 * s.tip, 0); partyHat(); c.restore(); }
  c.restore();
  if (s.beard > .01) beard(hd[0] + 16 * f, hd[1] + 26, s.beard, T, f);
  arms.forEach(l => { line(l, DARK, 27); line(l, TEAL, 16); });
  c.restore(); s.hd = hd;
}

function partyHat() { c.beginPath(); c.moveTo(-32, 6); c.lineTo(0, -78); c.lineTo(32, 6); c.closePath(); c.strokeStyle = DARK; c.lineWidth = 11; c.lineJoin = 'round'; c.stroke(); c.fillStyle = '#ff5fa2'; c.fill(); c.save(); c.clip(); line([[-34, -8], [34, -34]], YEL, 11); line([[-30, -36], [30, -62]], YEL, 9); c.restore(); disc(0, -80, 16, DARK); disc(0, -80, 11, YEL); }
function beard(x, y, k, T, f) {
  const l = 24 + 176 * k, w = 30 + 22 * k, sw = 9 * Math.sin(T * 5) * k, a = E.out(cl(k * 5)); c.save(); c.translate(x, y); c.scale(a, a); c.beginPath(); c.moveTo(-w * .8, -16); c.bezierCurveTo(-w * 1.5, l * .4, -w * .7 + sw, l * .75, -6 + sw, l); c.lineTo(4 + sw * .6, l * .86); c.lineTo(16 + sw, l * .96); c.bezierCurveTo(w * .8 + sw, l * .7, w * 1.4, l * .35, w * .8, -16); c.quadraticCurveTo(0, 14, -w * .8, -16); c.closePath();
  c.strokeStyle = DARK; c.lineWidth = 11; c.lineJoin = 'round'; c.stroke(); c.fillStyle = '#e8ecff'; c.fill(); for (const q of [-.4, .1, .5]) line([[q * w, 14], [q * w * .7 + sw * .5, l * .62]], '#b3bce6', 4); c.restore();
}
function effects(s, over) {
  for (const e of s.fx) {
    const u = (s.t - e.t0) / e.d, h = s.hd || [HOME, 600], hx = h[0], hy = h[1], pop = E.back(cl(u * e.d / .13)) * (1 - E.in(cl((u - .8) / .2)));
    c.save();
    if (e.kind === 'burst') { const R = e.r || 78; c.translate(e.x, e.y); for (let k = 0; k < 11; k++) { const a = (k * 360 / 11 + 11) * RAD, m = R * (.8 + .5 * ((k * 5 % 3) / 2)), a0 = m * (.5 + .8 * E.out(u)), l = m * .75 * (1 - u), w = m * .15 * (1 - u); c.beginPath(); c.moveTo(Math.cos(a) * a0 - Math.sin(a) * w, Math.sin(a) * a0 + Math.cos(a) * w); c.lineTo(Math.cos(a) * (a0 + l), Math.sin(a) * (a0 + l)); c.lineTo(Math.cos(a) * a0 + Math.sin(a) * w, Math.sin(a) * a0 - Math.cos(a) * w); c.fillStyle = '#fff'; c.fill(); } }
    if (e.kind === 'dust') for (let k = 0; k < 4; k++) { c.globalAlpha = .5 * (1 - u); disc(e.x + e.n * (20 + (40 + k * 34) * E.out(u)), FLOOR - 8 - (k % 2) * 22 * u, 20 * (1 - u * .4), '#8b98d8'); }
    if (e.kind === 'puff') for (let k = 0; k < 5; k++) { c.globalAlpha = .55 * (1 - u); disc(e.x - 60 + k * 26 - 30 * u, FLOOR - 12 - 26 * u * (k % 3), 22 * (1 - u * .3), '#9aa6e4'); }
    if (e.kind === 'mark') { c.translate(hx + 54, hy - 122); c.scale(pop, pop); c.rotate((8 + 7 * Math.sin(s.t * 18)) * RAD); c.font = '400 108px Anton'; c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = DARK; c.lineWidth = 14; c.strokeText(e.ch, 0, 20); c.fillStyle = e.ch === '!' ? YEL : '#fff'; c.fillText(e.ch, 0, 20); }
    if (e.kind === 'sweat') for (let k = 0; k < 4; k++) { const q = (s.t * 2.6 + k * .27) % 1, sd = k % 2 ? 1 : -1; c.save(); c.translate(hx + sd * (52 + 46 * q), hy - 34 - 44 * q + 60 * q * q); c.rotate(sd * .7); c.globalAlpha = 1 - q; c.beginPath(); c.moveTo(0, -17); c.quadraticCurveTo(13, 4, 0, 11); c.quadraticCurveTo(-13, 4, 0, -17); c.strokeStyle = DARK; c.lineWidth = 7; c.stroke(); c.fillStyle = '#e4f5ff'; c.fill(); c.restore(); }
    if (e.kind === 'confetti') for (let k = 0; k < e.n; k++) { // two cannons from the corners
      const r = j => { const v = Math.sin(k * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); }, sd = k % 2 ? 1 : -1, q = u * e.d, vx = -sd * (120 + 620 * r(1)), vy = -(900 + 900 * r(2)), dr = 1.5;
      const x = (sd > 0 ? SW + 10 : -10) + vx * (1 - Math.exp(-dr * q)) / dr * 1.35 + 24 * Math.sin(q * 6 + k), y = FLOOR - 120 + vy * (1 - Math.exp(-dr * q)) / dr + 360 * q * q * .9;
      if (y > FLOOR + 10) continue; c.save(); c.globalAlpha = 1 - E.in(cl((u - .8) / .2)); c.translate(x, y); c.rotate(q * (4 + 8 * r(3)) + k); c.scale(1, Math.cos(q * (9 + 6 * r(4)) + k)); c.fillStyle = ['#ff5fa2', YEL, TEAL, '#7c6cf5', '#fff', '#ff8a2b'][k % 6]; c.fillRect(-13, -8, 26, 16); c.restore(); }
    if (e.kind === 'beardfly') { c.translate(e.x - 240 * u, e.y - 260 * u + 900 * u * u); c.rotate(-u * 6); c.globalAlpha = 1 - E.in(cl((u - .7) / .3)); beard(0, 0, 1, s.t, 1); }
    if (e.kind === 'hatfly') { c.translate(e.x + 210 * u, e.y - 50 - 420 * u + 1250 * u * u); c.rotate(u * 9); c.globalAlpha = 1 - E.in(cl((u - .7) / .3)); partyHat(); }
    if (e.kind === 'ha') { c.translate(e.x, e.y - 70 * u); c.rotate(e.r * RAD); c.scale(pop, pop); c.font = '400 92px Anton'; c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = DARK; c.lineWidth = 16; c.strokeText('HA', 0, 0); c.fillStyle = '#fff'; c.fillText('HA', 0, 0); }
    if (e.kind === 'tear') { const q = (u * 2) % 1; for (const X of [95, 293]) { c.save(); c.translate(X + s.nx - 20, FLOOR - 190 + 170 * q * q); c.globalAlpha = q > .85 ? (1 - q) / .15 : 1; c.scale(1.6, 1.6); c.beginPath(); c.moveTo(0, -17); c.quadraticCurveTo(13, 4, 0, 11); c.quadraticCurveTo(-13, 4, 0, -17); c.strokeStyle = DARK; c.lineWidth = 6; c.stroke(); c.fillStyle = '#8fd0ff'; c.fill(); c.restore(); } }
    if (e.kind === 'heart') { c.translate(e.x, e.y - 60 * u); c.scale(pop * 1.5, pop * 1.5); c.beginPath(); c.moveTo(0, 30); c.bezierCurveTo(-56, -8, -28, -46, 0, -20); c.bezierCurveTo(28, -46, 56, -8, 0, 30); c.closePath(); c.strokeStyle = DARK; c.lineWidth = 11; c.stroke(); c.fillStyle = '#ff5fa2'; c.fill(); }
    if (e.kind === 'ring') { c.globalAlpha = 1 - u; c.beginPath(); c.arc(400, FLOOR - 180, 150 + 560 * E.out(u), 0, 7); c.strokeStyle = '#fff'; c.lineWidth = 34 * (1 - u); c.stroke(); }
    c.restore();
  }
}

function icon(s) { // the download, going round
  const T = s.t, col = colOf(s.pct), u = s.pct / 100; c.save(); c.translate(SW / 2, 178);
  c.beginPath(); c.arc(0, 0, 70, 0, 7); c.fillStyle = '#0d1430'; c.fill(); c.strokeStyle = 'rgba(242,244,255,.28)'; c.lineWidth = 13; c.stroke();
  c.beginPath(); c.arc(0, 0, 70, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * Math.min(u, u >= 1 ? 1 : .955)); c.strokeStyle = col; c.lineCap = 'round'; c.stroke();
  if (s.pct >= 100) line([[-27, 2], [-7, 22], [30, -20]], '#fff', 13);
  else { const y = 4 * Math.sin(T * 5 * 2 * Math.PI / 5.2 * 1.0); line([[0, -30 + y], [0, 12 + y]], '#fff', 12); line([[-18, -4 + y], [0, 15 + y], [18, -4 + y]], '#fff', 12); line([[-24, 32], [24, 32]], '#fff', 10); }
  c.restore();
}
function bar(s) {
  const col = colOf(s.pct), y = FLOOR + 1, h = 40; c.beginPath(); c.roundRect(B0, y, B1 - B0, h, 20); c.fillStyle = '#080c1f'; c.fill(); c.strokeStyle = 'rgba(242,244,255,.35)'; c.lineWidth = 4; c.stroke();
  c.save(); c.clip(); const e = s.pct >= 100 ? B1 : s.hx; c.fillStyle = col; c.fillRect(B0, y, e - B0, h); c.globalAlpha = .22; c.fillStyle = '#fff'; for (let k = -1; k < 22; k++) { const X = B0 + k * 44 + (s.t * 55) % 44; if (X > e) break; c.beginPath(); c.moveTo(X, y + h); c.lineTo(X + 18, y); c.lineTo(X + 36, y); c.lineTo(X + 18, y + h); c.fill(); } c.globalAlpha = 1; c.fillStyle = '#080c1f'; c.fillRect(e, y, B1 - e, h);
  if (s.pct >= 98.9 && s.pct < 100) { c.globalAlpha = .55 + .45 * Math.sin(s.t * 12); c.fillStyle = RED; c.fillRect(e, y, B1 - e, h); } c.restore();
}
function handle(s) {
  const x = s.hx, tilt = cl(s.ho * .5, -9, 9); c.save(); c.translate(x, FLOOR + 34); c.rotate(tilt * RAD); c.beginPath(); c.roundRect(-24, -152, 48, 158, 22); c.strokeStyle = DARK; c.lineWidth = 12; c.stroke(); c.fillStyle = '#f4f6ff'; c.fill(); for (const y of [-112, -94, -76]) line([[-9, y], [9, y]], '#9aa6d8', 6); c.restore();
}
function card(s) {
  if (s.card < .01) return; c.save(); c.translate(SW / 2, mix(-130, 158, s.card)); c.beginPath(); c.roundRect(-330, -72, 660, 144, 34); c.fillStyle = '#f4f6ff'; c.strokeStyle = DARK; c.lineWidth = 12; c.stroke(); c.fill();
  c.beginPath(); c.roundRect(-304, -46, 92, 92, 24); c.fillStyle = TEAL; c.fill(); c.save(); c.translate(-258, 0); c.rotate(s.cardGo * 6); c.beginPath(); c.arc(0, 0, 24, .5, 5.6); c.strokeStyle = '#fff'; c.lineWidth = 10; c.lineCap = 'round'; c.stroke(); line([[24, -28], [19, -13], [4, -18]], '#fff', 9); c.restore();
  c.textAlign = 'left'; c.fillStyle = '#10163a'; c.font = '700 46px "Liberation Sans"'; c.fillText(s.cardGo ? 'Updating…' : 'Update available', -188, -4); c.fillStyle = '#5b659c'; c.font = '34px "Liberation Sans"'; c.fillText(s.cardGo ? 'starting again from 1%' : 'version 1.0.1', -188, 42); c.restore();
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
  if (s.day >= 0) { const q = (s.day + .5) % 1, sun = k > .5, w = ((s.day * 2 + (sun ? 1.5 : .5)) % 1 + 1) % 1, a = Math.PI * (1 - w), X = SW / 2 + Math.cos(a) * 470, Y = 690 - Math.sin(a) * 330; disc(X, Y, 58, sun ? YEL : '#e8ecff'); if (!sun) disc(X + 24, Y - 14, 48, sk && '#0c1230'); }
  c.fillStyle = blend('#161e46', '#27407f', k); c.fillRect(-20, FLOOR + 20, SW + 60, 600);
  icon(s); bar(s); const front = ['dust', 'puff'], sub = f => ({...s, fx: s.fx.filter(f)}); digits(s); handle(s);
  effects(sub(e => front.includes(e.kind))); spark(s); card(s); effects(sub(e => !front.includes(e.kind)));
  // caption, and what the download has to say
  c.font = '700 60px "Liberation Sans"'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; const parts = [['SPARK ', '#fff'], ['vs. ', TEAL], [s.text, colOf(s.pct)]]; let x = SW / 2 - 200; for (const [t, col] of parts) { c.fillStyle = col; c.fillText(t, x, FLOOR + 136); x += c.measureText(t).width; }
  { const u = E.back(cl((s.t - s.sayAt) / .16)); c.save(); c.translate(SW / 2, FLOOR + 214); c.scale(mix(.7, 1, u), mix(.7, 1, u)); c.textAlign = 'center'; c.font = '700 46px "Liberation Sans"'; c.fillStyle = s.say === 'Done!' ? GREEN : '#b9c3f2'; c.fillText(s.say, 0, 0); c.restore(); }
  c.restore();
  // the editor
  if (s.tool > .01) {
    c.save(); c.globalAlpha = s.tool; c.translate(0, -60 * (1 - s.tool)); c.fillStyle = '#26262a'; c.fillRect(-20, -30, SW + 60, 88); c.fillStyle = '#f0f0f3'; c.font = '26px "Liberation Sans"'; c.fillText('‹', 18, 38); c.fillText('SPARK vs. 99%', 46, 38); c.fillStyle = '#8a8a92'; c.font = '17px "Liberation Mono"'; c.fillText('1080 × 1920', 262, 37);
    [0, 1, 2, 3].forEach(i => { const X = SW - 194 + i * 46; c.fillStyle = i === 1 ? '#ff453a' : '#3a3a40'; c.beginPath(); c.roundRect(X, 13, 33, 33, 8); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); if (i === 0) c.arc(X + 16, 30, 7, 3, 6.8); if (i === 1) { c.moveTo(X + 10, 36); c.lineTo(X + 23, 23); } if (i === 2) c.arc(X + 16, 30, 7, 0, 7); if (i === 3) c.rect(X + 10, 23, 13, 13); c.stroke(); }); c.restore();
  }
  const B = [s.hx - 40, FLOOR - 134, s.hx + 40, FLOOR + 56];
  if (s.box) { c.strokeStyle = '#fff'; c.lineWidth = 3.5; c.strokeRect(B[0], B[1], B[2] - B[0], B[3] - B[1]); for (const i of [0, 1]) for (const j of [0, .5, 1]) { const X = mix(B[0], B[2], i), Y = mix(B[1], B[3], j), hot = i === 1 && j === 0; c.fillStyle = hot ? '#ff453a' : '#fff'; c.fillRect(X - 9, Y - 9, 18, 18); c.strokeStyle = hot ? '#fff' : TEAL; c.lineWidth = 3; c.strokeRect(X - 9, Y - 9, 18, 18); } }
  // glass
  const gl = c.createLinearGradient(0, 0, SW * .75, SH * .55); gl.addColorStop(0, 'rgba(255,255,255,.17)'); gl.addColorStop(.55, 'rgba(255,255,255,.03)'); gl.addColorStop(.56, 'rgba(255,255,255,0)'); c.fillStyle = gl; c.fillRect(-20, -20, SW + 60, SH + 60);
  c.restore(); c.restore();
  // the pencil: on the handle, lets go, lies down
  const hold = toPage(B[2], B[1]), rest = [262, 178, -5.6 * RAD];
  if (s.box) { pencil(hold[0], hold[1], -36 * RAD); }
  else { const u = E.io(cl((s.t - C.slip - .12) / (C.lay - C.slip - .12))), v = E.out(cl((s.t - C.slip) / .12)), h = toPage(HX(99) + 40, FLOOR - 134); pencil(mix(h[0] + 40 * v, rest[0], u), mix(h[1] - 40 * v, rest[1], u) - 60 * Math.sin(Math.PI * u), mix(-36 * RAD, rest[2], u), 1 + .8 * Math.sin(Math.PI * u) - .55 * u); }
}
