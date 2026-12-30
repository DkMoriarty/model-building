// SPARK vs. CODING, the ball and the hill. One world, one take. The only words are code, and every line makes a real thing.
'use strict';
const W = 1080, H = 1920, SW = 935, SH = 1378, FLOOR = 978;
// Flat inks only: one solid colour per feeling, black shapes, white eyes, one red.
const DARK = '#141414', SUN = '#ffb91a', HOT = '#f23a2b', STONE = '#cbc5b9', CREAM = '#ffeccb', BLOOD = '#b0141c'; let TEAL = '#2ec4b6', MINT = '#ffffff', YEL = '#ffb91a', HIT = '#ffffff';
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, u) => a + (b - a) * u, RAD = Math.PI / 180;
const E = {
  io: u => u < .5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2, out: u => 1 - (1 - u) ** 3, in: u => u ** 3, lin: u => u, sin: u => .5 - .5 * Math.cos(Math.PI * u),
  back: u => 1 + 2.70158 * (u - 1) ** 3 + 1.70158 * (u - 1) ** 2,
};
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const blend = (a, b, u) => { const p = hex(a), q = hex(b); return '#' + p.map((v, i) => Math.round(mix(v, q[i], cl(u))).toString(16).padStart(2, '0')).join(''); };
const WORD = 'CODING', LW = [135, 135, 135, 90, 145, 135], LH = 230, LX = [110, 260, 410, 537, 669, 823], I = 3, HOME = 300, TOPY = FLOOR - LH;
const DIM = '#59638f', LIME = '#fffaf0', RED = '#f23a2b', CX = 146, CW = 31.2, CY = 152;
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

// ================================================================ the story
Object.assign(P, {
  type: {hy: 62, lean: 26, head: 12, lhx: 74, lhy: -122, rhx: 100, rhy: -118, lfx: -64, lfh: 0, rfx: 40, rfh: 0},
  think: {hy: 158, lean: -6, head: 14, lhx: -30, lhy: -120, rhx: 34, rhy: 26, lfx: -22, lfh: 0, rfx: 24, rfh: 0},
  sulk: {hy: 20, lean: 24, head: 34, lhx: 50, lhy: -76, rhx: 66, rhy: -70, lfx: 74, lfh: 0, rfx: 92, rfh: 0},
  kick0: {hy: 150, lean: -14, head: 4, lhx: 60, lhy: 20, rhx: -70, rhy: 20, lfx: -10, lfh: 0, rfx: -110, rfh: 60},
  kick1: {hy: 152, lean: -26, head: 10, lhx: -80, lhy: 30, rhx: 70, rhy: 20, lfx: -14, lfh: 0, rfx: 128, rfh: 110},
  push: {hy: 128, lean: 44, head: -10, lhx: 92, lhy: 20, rhx: 100, rhy: -14, lfx: -96, lfh: 0, rfx: -20, rfh: 0},
  tip: {hy: 158, lean: 12, head: 8, lhx: -60, lhy: 40, rhx: 60, rhy: 40, lfx: -30, lfh: 0, rfx: 34, rfh: 22},
  flex: {hy: 156, lean: -4, head: -4, lhx: -96, lhy: 50, rhx: 96, rhy: 50, lfx: -50, lfh: 0, rfx: 50, rfh: 0},
  under: {hy: 120, lean: 0, head: -20, lhx: -40, lhy: 134, rhx: 44, rhy: 134, lfx: -46, lfh: 0, rfx: 50, rfh: 0},
  grab: {hy: 138, lean: 16, head: 0, lhx: 116, lhy: 10, rhx: 126, rhy: -10, lfx: -60, lfh: 0, rfx: 30, rfh: 0},
});
const HX = 1200, CX0 = 650, RP = 3e6, HOMEX = 190, KX = 300, BR = 52, STX = i => -450 + (i - 1) * 117, STH = i => 126 * i;
const TITLE = 'spark vs. coding';
const dome = (dx, k) => { const u = Math.abs(dx) / (540 * k); return u >= 1 ? 0 : 1500 * k * (1 - u ** 3) ** (1 / 3); };
function makeSim(C) {
  END = C.end;
  const s = {
    t: 0, col: '#fff', glow: 0, flat: 0, p: {...P.type}, x: HOMEX, h: 0, m: 1, rot: 0, on: 1, up: 0, f: 1, mood: 'dot', run: 0, tread: 0, phase: 0, vx: 0, shake: 0, hide: 0, lotus: 0, q: 0, qv: 0, hl: [0, 0], hv: [0, 0], stairs: 0, hold: 0,
    code: {txt: TITLE, run: -9, err: -9, sel: 0, on: 1}, ty: [], kp: 0,
    b: {on: 0, x: 0, h: 0, r: BR, rot: 0, sq: 0}, kb: {on: 1, x: KX, h: 0, r: 0, z: 1, dn: Array(8).fill(0)}, up1: {h: 0, x: HOMEX, r: 0, on: 1},
    it: {x: HX, h: 0, s: 5, ink: 0, legs: 0, lid: [0, 0], gx: 0, gy: 0, mouth: 0, mad: 0, joy: 0, arms: 0, l: [-560, 700], r: [560, 700], fx: 0, fh: 0, sq: 1, sv: 0, lean: 0, br: 1, walk: 0},
    st: Array.from({length: 10}, (_, i) => ({i: i + 1, t0: 1e9, t1: 1e9})), bg: SUN, bg0: SUN, bgT: -9, bgX: 0, bgH: 0, msg: ['', ''], msgT: [-9, -9], fx: [], slo: 0, zz: 0, qk: 0, qkv: 0, stars: 0,
    cam: {x: 430, g: 1420, z: Math.log(.86)}, ct: {x: 430, g: 1420, z: Math.log(.86), fol: 0, k: 5}, arcs: [], tw: new Map(), fr: -1, log: [],
  };
  const ev = [], later = [], ids = new Map(), {b, kb, it, ct, code} = s, pl = s.up1;
  const at = (t, f) => ev.push({t, f}), at2 = (dt, f) => later.push({t: s.t + dt, f});
  const id = q => { if (!ids.has(q)) ids.set(q, ids.size); return ids.get(q); };
  const tw = (q, n, to, d, e = E.io) => { s.tw.set(id(q) + ':' + n, {o: q, k: n, a: q[n], b: to, t0: s.t, d: Math.max(d, .001), e}); };
  const stop = (q, n) => s.tw.delete(id(q) + ':' + n);
  const pose = (n, d = .2, e = E.out, more = {}) => { for (const [q, v] of Object.entries({...P[n], ...more})) tw(s.p, q, v, d, e); };
  const snd = (...a) => s.log.push([+s.t.toFixed(4), ...a]);
  const fx = (kind, q = {}) => s.fx.push({kind, t0: s.t, d: .5, ...q});
  const say = (ch, x, h, z = 1, d = .6) => fx('say', {ch, x, h, z, d});
  const arc = (o, x, h, peak, d, done) => { s.arcs = s.arcs.filter(a => a.o !== o); s.arcs.push({o, x0: o.x, h0: o.h, x1: x, h1: h, pk: peak, t0: s.t, d, done}); };
  const quake = v => { s.qkv += v; };
  const paint = (col, x, h) => { s.bg0 = s.bg; s.bg = col; s.bgT = s.t; s.bgX = x; s.bgH = h; };
  const cam = (o, d = .8, e = E.io) => { for (const [k, v] of Object.entries(o)) tw(ct, k, k === 'z' ? Math.log(v) : v, d, e); };
  const type = (txt, per = .07) => { let a = code.txt, i = 0; while (i < a.length && i < txt.length && a[i] === txt[i]) i++; let t = s.t; s.ty = []; while (a.length > i) { a = a.slice(0, -1); s.ty.push({t, a}); t += Math.min(per * .5, .04); } for (; i < txt.length; i++) { a += txt[i]; s.ty.push({t, a, k: 1}); t += per * (txt[i] === '\n' ? 2.2 : 1); } };
  const run = () => { code.run = s.t; code.sel = 0; kb.dn[7] = 1; snd('run'); quake(80); };
  const err = () => { code.err = s.t; code.run = -9; snd('err'); };
  const dust = (x, h = 0, z = 1) => fx('dust', {x, h, z});
  const hop = (h, d) => arc(s, s.x, s.h, h, d);
  const T = (t, txt, per) => at(t, () => type(txt, per)), Rn = (t, f) => at(t, () => { run(); at2(.12, f); });
  const face = f => tw(s, 'f', f, .1);

  // ------------------------------------------------ an empty page, and somebody curious
  at(.55, () => { code.sel = 1; snd('key'); s.kp++; }); at(.85, () => { code.sel = 0; type('', .001); s.mood = 'wide'; });
  at(1.15, () => { s.mood = 'dot'; }); T(1.4, 'o', .1);
  Rn(1.8, () => { type('', .01); Object.assign(b, {on: 1, x: 40, h: 1130, r: BR}); arc(b, 330, BR, 60, .55, () => { snd('ball', .9); b.sq = 1; dust(330); s.mood = 'wide'; pose('blown', .08); s.qv += 3; arc(b, 520, BR, 210, .5, () => { snd('ball', .6); b.sq = .7; arc(b, 600, BR, 80, .3, () => { snd('ball', .4); arc(b, 625, BR, 24, .2); }); }); }); });
  at(2.95, () => { pose('look', .25, E.back); }); at(3.25, () => { s.mood = 'happy'; s.run = .5; tw(s, 'x', 500, .5, E.sin); snd('steps', .5, .17); });
  at(3.75, () => { s.run = 0; pose('kick0', .1, E.out, {rfx: -60}); }); at(3.86, () => { pose('kick1', .08, E.out, {rfh: 60}); snd('ball', .7); b.sq = .7; arc(b, 560, 440, 0, .3, () => { snd('ball', .6); b.sq = .7; arc(b, 600, 150, 190, .5, () => {}); }); });
  at(4.15, () => { pose('star', .1); hop(50, .3); }); at(4.45, () => { pose('kick0', .16); s.mood = 'mad'; });
  at(4.72, () => { pose('kick1', .07); snd('kick'); fx('hit', {x: 600, h: 150, r: 110}); quake(500); b.sq = 1; arc(b, HX, 1500 + BR, 620, .95, () => { snd('ball', .5); b.sq = .6; arc(b, HX, 1500 + BR, 70, .3, () => snd('ball', .25)); }); snd('slide', 400, 1500, .8); s.mood = 'happy'; cam({x: 620, g: 1640, z: .62}, .8); });
  at(5.75, () => { pose('look', .3); s.mood = 'wide'; }); at(6.2, () => { s.mood = 'half'; snd('sigh'); });
  for (const t of [6.5, 6.95]) at(t, () => { pose('star', .08); hop(95, .34); snd('hop'); at2(.36, () => { pose('look', .1); dust(s.x); }); });
  // ------------------------------------------------ try. try bigger. try too big.
  at(7.45, () => { pose('think', .2); s.mood = 'dot'; }); at(7.85, () => { fx('mark', {ch: '!', d: .5}); snd('idea'); face(-1); s.run = .7; tw(s, 'x', HOMEX, .5, E.sin); snd('steps', .5, .12); cam({x: 430, g: 1420, z: .8}, .7); });
  at(8.36, () => { s.run = 0; face(1); pose('type', .14); });
  T(8.45, 'up = 1', .09); Rn(9.1, () => { tw(pl, 'h', 34, .2, E.back); snd('rise', 200, 260, .16); }); at(9.45, () => { s.mood = 'half'; });
  T(9.7, 'up = 2', .1); Rn(9.95, () => { tw(pl, 'h', 68, .2, E.back); snd('rise', 230, 300, .16); });
  T(10.3, 'up = 9', .1); Rn(10.55, () => { tw(pl, 'h', 300, .3, E.back); s.mood = 'happy'; snd('rise', 260, 560, .3); cam({g: 1500, z: .72}, .4); });
  T(11.05, 'up = 99', .1); at(11.2, () => { s.mood = 'one'; });
  Rn(11.45, () => { s.mood = 'scream'; tw(pl, 'h', 3400, .75, E.in); snd('rocket'); ct.fol = 1; cam({g: 1150, z: .72, x: 420}, .5); at2(.2, () => pose('flop', .15)); });
  at(12.32, () => { pose('star', .1); arc(s, s.x, 3400, 420, .8); s.mood = 'wide'; snd('voiceup'); });
  at(12.7, () => { pl.on = 0; for (let n = 0; n < 12; n++) fx('chunk', {n, x: HOMEX, h: 250 + n * 270, d: 1.2}); snd('crumble'); say('…', HOMEX + 170, 3900, 1.1, .5); });
  at(13.0, () => { s.mood = 'scream'; arc(s, s.x, 0, 0, .95); pose('bonk', .3); snd('fall', .95); });
  at(13.95, () => { ct.fol = 0; s.mood = 'shut'; pose('flop', .04); s.qv += 7; quake(1500); dust(s.x); fx('hit', {x: s.x, h: 40, r: 190}); snd('splat'); cam({x: 430, g: 1420, z: .86}, .35, E.out); kb.x = KX + 40; });
  at(14.6, () => { s.mood = 'mad'; tw(s, 'x', KX - 60, .2); pose('type', .15); });
  T(14.75, 'up = "ball"', .05);
  at(15.45, () => { kb.dn[7] = 1; run(); at2(.1, err); }); at(15.56, () => { paint(HOT, kb.x, 20); s.mood = 'scream'; pose('blown', .05); fx('hit', {x: kb.x, h: 60, r: 260}); fx('zap', {x: kb.x, h: 50, d: .55}); arc(s, 30, 0, 170, .5, () => { pose('flop', .05); s.qv += 5; dust(30); snd('thud'); quake(500); s.mood = 'spiral'; }); arc(kb, kb.x + 20, 0, 90, .5); tw(kb, 'r', 6.283, .5); at2(.52, () => { kb.r = 0; }); quake(1400); });
  at(16.25, () => { paint(SUN, 30, 0); });
  at(16.5, () => { pose('sulk', .35); s.mood = 'half'; snd('sulk'); face(-1); cam({x: 330, z: .95, g: 1380}, 1.4); }); at(16.9, () => { snd('snore'); s.zz = s.t; });
  at(17.6, () => { s.mood = 'dot'; face(1); }); at(18.0, () => { s.mood = 'wide'; fx('mark', {ch: '!', d: .5}); snd('idea'); pose('stand', .14, E.back); });
  // ------------------------------------------------ one small step, many times
  at(18.35, () => { type('', .02); s.run = 1; tw(s, 'x', KX - 90, .25); cam({x: 80, g: 1420, z: .8}, .5); }); at(18.62, () => { s.run = 0; pose('type', .12); s.mood = 'dot'; });
  T(18.7, 'step(1)', .06); Rn(19.25, () => { s.st[0].t0 = s.t; snd('note', 57); }); at(19.55, () => { s.mood = 'happy'; pose('type', .1, E.out, {head: -10}); });
  T(19.85, 'for i in 1..10:\n  step(i)', .034);
  Rn(20.85, () => { cam({x: 330, g: 1690, z: .6}, 1.1); s.st.forEach((q, i) => { if (i) at2(.09 * i, () => { q.t0 = s.t; snd('note', [57, 59, 61, 64, 66, 69, 71, 73, 76, 81][i]); quake(60); }); }); });
  at(21.95, () => { s.hold = 1; face(-1); s.run = 1; tw(s, 'x', -520, .5, E.sin); snd('steps', .5, .1); type('', .012); });
  at(22.45, () => { face(1); s.stairs = 1; tw(s, 'x', 690, 1.9, E.lin); snd('climb', 1.9); });
  at(24.35, () => { s.stairs = 2; tw(s, 'x', 1010, .4, E.out); cam({x: 1030, g: 2260, z: .92}, .8); });
  // ------------------------------------------------ this is not a hill
  at(24.75, () => { s.run = 0; pose('tip', .15); snd('hush'); s.mood = 'happy'; });
  at(25.05, () => { tw(s, 'x', 1105, .4, E.sin); snd('tiptoe'); });
  at(25.4, () => { s.hold = 0; kb.x = 985; kb.h = dome(985 - HX, 1); kb.r = -.12; snd('tick'); }); at(25.5, () => { pose('reach', .2, E.out, {hy: 110, rhx: 120, rhy: -70, lfx: -40, lfh: 0, rfx: 40, rfh: 0}); snd('squeak'); });
  at(25.85, () => { tw(it, 'br', 1.02, .5); snd('inhale'); s.mood = 'dot'; b.carry = 1; pose('hold', .25, E.back, {hy: 150, lean: 0, lfx: -26, rfx: 28, rfh: 0, lhx: 0, lhy: 134, rhx: 64, rhy: 128}); });
  at(26.45, () => { it.gy = -1; tw(it.lid, 0, 1, .5, E.io); snd('creak'); cam({z: .74, g: 1930}, 1.2); });
  at(27.05, () => { it.gx = -.5; s.mood = 'wide'; pose('stand', .1); snd('gulp'); });
  at(27.4, () => { tw(it.lid, 1, 1, .3); snd('creak'); s.shake = 1; });
  at(27.95, () => { b.carry = 0; arc(b, HX, 1500 + BR, 10, .35); pose('offer', .25, E.out, {hy: 120}); s.mood = 'happy'; snd('sorry'); });
  at(28.5, () => { tw(it.lid, 0, .3, .6); tw(it.lid, 1, .3, .6); snd('snore'); pose('tip', .3); face(1); tw(s, 'x', 1035, .5); s.mood = 'shut'; });
  at(29.05, () => { s.mood = 'wide'; type('', .01); snd('slip'); arc(kb, STX(10), STH(10), 60, .3); cam({x: 560, g: 1830, z: .6}, .5); for (let i = 10; i >= 1; i--) at2(.3 + (10 - i) * .115, () => { const c0 = 'asdfghjkl;'[10 - i]; code.txt += c0; snd('clat', i); kb.dn[(i * 3) % 8] = 1; quake(130); arc(kb, i > 1 ? STX(i - 1) : -420, i > 1 ? STH(i - 1) : 0, 42, .115); tw(kb, 'r', kb.r - .9, .11, E.lin); }); at2(1.5, () => { stop(kb, 'r'); kb.r = 0; arc(kb, -330, 0, 20, .2); snd('clat', 0); }); });
  at(30.75, () => { code.txt += '!'; snd('tick'); s.mood = 'dot'; }); at(31.0, () => { it.lid = [1, 1]; it.mad = 1; });
  at(31.2, () => { paint(HOT, HX, 1200); tw(it, 'ink', 1, .12); tw(it, 'legs', 190, .3, E.back); it.arms = 1; tw(it, 'mouth', 1.25, .12); it.sv += 5; snd('ROAR'); quake(2200); say('RAAAH!', 210, 1700, 2.5, .6); s.mood = 'scream'; s.zz = 0; arc(b, 330, BR, 500, .9, () => { snd('ball', .6); arc(b, 90, BR, 120, .5); }); pose('star', .06); it.gx = -1; it.gy = 0; stop(s, 'x'); s.stairs = 0; arc(s, 690, 1260, 120, .3); });
  at(31.5, () => { type('', .008); s.stairs = 1; s.run = 1; s.zom = 1; s.fall = 1; face(-1); tw(s, 'x', -500, 1.15, E.lin); snd('chase', 1.5); cam({x: 330, z: .62, g: 1560}, .8); it.walk = 1; tw(it, 'x', 900, 1.4, E.lin); tw(it, 'mouth', .5, .5); });
  at(32.65, () => { s.stairs = 0; s.run = 0; s.zom = 0; s.fall = 0; s.x = -430; s.h = 0; face(1); pose('type', .1); s.mood = 'scream'; snd('thud'); it.walk = 0; });
  at(32.72, () => { type('me = ', .05); tw(it, 'fx', -1110, .4, E.io); tw(it, 'fh', 760, .4, E.out); tw(it, 'lean', 10, .4); snd('whoosh'); cam({x: 0, z: .78, g: 1500}, .5); });
  at(33.1, () => { tw(it, 'fh', 250, .75, E.in); }); T(33.42, 'me = 5', .1); at(33.8, () => { run(); });
  at(33.9, () => { kb.on = 1; s.hold = 1; pose('under', .08); s.mood = 'mad'; snd('GROW'); quake(1500); fx('hit', {x: s.x, h: 300, r: 420}); tw(s, 'm', 4.5, .6, E.back); tw(s, 'x', 0, .3, E.out); tw(it, 'fh', 1500, .35, E.out); at2(.35, () => { tw(it, 'fh', 0, .4, E.in); tw(it, 'fx', 0, .4); tw(it, 'x', 1330, .5, E.out); tw(it, 'lean', 0, .4); it.mad = 0; it.mouth = .3; }); cam({x: 590, z: .47, g: 1480}, .4, E.out); });
  at(34.75, () => { snd('thud'); quake(900); it.sv -= 5; it.mouth = 0; tw(it, 'x', HX, .3); pose('flex', .2, E.back); s.mood = 'happy'; snd('tada'); it.gx = -1; });
  // ------------------------------------------------ whoever has the keyboard is bigger
  at(35.5, () => { pose('push', .12); snd('boop'); it.sv += 4; tw(it, 'x', HX + 70, .12); at2(.14, () => tw(it, 'x', HX, .4, E.back)); it.mad = 1; });
  at(35.95, () => { pose('flex', .2, E.back); it.mad = 0; it.gx = -.8; it.gy = .7; });
  at(36.35, () => { tw(it, 'l', 0, .01); it.lt = 1; snd('whoosh'); at2(.16, () => { s.hold = 0; s.steal = 1; snd('snatch'); s.mood = 'wide'; pose('stand', .1); it.gy = 0; it.mad = 1; }); });
  const war = (t, who, n, per = .055) => { at(t, () => type((who ? 'it' : 'me') + ' = ' + n, per)); };
  const grow = (t, who, S, z, d = .45) => at(t, () => { run(); snd('grow', Math.log10(S)); quake(1100); if (who) { tw(it, 's', S, d, E.back); tw(it, 'x', CX0 + 110 * S, d, E.back); it.sv += 3; } else { tw(s, 'm', S * .9, d, E.back); tw(s, 'x', CX0 - 120 * S, d, E.back); } cam(z, d * .75, E.out); });
  const w0 = S => ({z: 2.2 / S, x: CX0 + 22 * S, g: 1500});
  war(36.75, 1, 50); grow(37.35, 1, 50, {z: .064, x: 5200, g: 1500}, .6); at(37.5, () => { it.mouth = .7; }); at(37.95, () => { s.mood = 'dot'; pose('look', .3); snd('gulp'); });
  const steal = (t, me) => at(t, () => { s.hold = me; s.steal = 1 - me; snd('snatch'); if (me) { pose('type', .08, E.out, {hy: 120}); s.mood = 'mad'; it.mad = 0; it.mouth = .1; } else { it.mad = 1; s.mood = 'wide'; pose('stand', .08); } });
  at(38.35, () => { hop(1500, .3); }); steal(38.55, 1); war(38.65, 0, 500, .05); grow(39.15, 0, 500, {...w0(500), z: .0056, x: -12000});
  at(39.45, () => { pose('flex', .12); s.mood = 'happy'; it.gy = -1; }); steal(39.8, 0); war(39.86, 1, 5000, .045); grow(40.32, 1, 5000, {...w0(5000), z: .00062, x: 480000});
  steal(40.75, 1); war(40.8, 0, 5000, .045); grow(41.25, 0, 5000, w0(5000)); at(41.3, () => { s.stars = 1; });
  steal(41.6, 0); war(41.65, 1, 9000, .04); grow(42.0, 1, 9000, w0(9000), .3); steal(42.25, 1); war(42.3, 0, 9900, .04); grow(42.65, 0, 9900, w0(9500), .3);
  at(42.95, () => { s.tug = 1; s.hold = 1; pose('grab', .1); s.mood = 'mad'; it.mad = 1; it.mouth = .5; tw(it, 's', 10500, 2.4, E.lin); tw(it, 'x', CX0 + 110 * 10500, 2.4, E.lin); tw(s, 'm', 10500 * .9, 2.4, E.lin); tw(s, 'x', CX0 - 125 * 10500, 2.4, E.lin); cam(w0(12500), 2.6, E.lin); snd('tug', 2.9); s.shake = 1; });
  at(43.0, () => { s.big9 = 1; type('size = ' + '9'.repeat(15) + '\n' + ('9'.repeat(22) + '\n').repeat(9) + '9'.repeat(22), .011); });
  at(45.95, () => { s.shake = 0; s.mood = 'wide'; it.mad = 0; it.mouth = 0; it.gx = -1; snd('stopall'); });
  // ------------------------------------------------ and then the numbers ran out
  at(46.2, () => { s.bg = s.bg0 = DARK; s.bgT = -9; s.on = 0; it.on = 0; it.off = 1; b.on = 0; kb.on = 0; s.tug = 0; s.steal = 0; s.stars = 0; code.txt = ''; s.ty = []; s.dark = 1; s.big9 = 0; snd('POP'); quake(1500); s.tw.clear(); });
  at(46.75, () => { type('too big.', .06); }); at(47.35, () => err());
  at(48.15, () => {
    type('', .001); code.txt = ''; s.ty = []; code.err = -9; s.dark = 0; s.on = 1; it.off = 0; b.on = 1; kb.on = 1; Object.assign(kb, {x: 420, h: 0, r: 0, z: 1}); s.hold = 0; s.arcs = []; Object.assign(b, {x: 150, h: BR, rot: 0, carry: 0, r: BR});
    s.m = .11; s.x = 40; s.h = 0; s.f = 1; Object.assign(it, {s: .15, x: 72, ink: 1, legs: 190, mad: 0, mouth: 0, gx: -.6, gy: .1, lid: [1, 1], arms: 1, sq: 1, sv: 0, fx: 0, fh: 0, l: [-560, 700]}); s.tiny = 1;
    Object.assign(s.cam, {x: 92, g: 1250, z: Math.log(5.6)}); Object.assign(ct, {x: 92, g: 1250, z: Math.log(5.6), fol: 0}); paint(CREAM, 60, 20); pose('stand', .01); s.mood = 'dot'; snd('plip'); s.st.forEach(q => { q.t0 = 1e9; q.t1 = 1e9; });
  });
  at(48.75, () => { s.mood = 'wide'; it.gx = -1; snd('plip2'); }); at(49.15, () => { it.mad = 1; tw(it, 'mouth', 1, .1); snd('eep'); say('eep', 92, 66, .16, .5); });
  at(49.6, () => { it.mad = 0; it.mouth = 0; it.gx = 0; }); at(49.75, () => { s.mood = 'happy'; pose('pant', .1); snd('laugh', 0); s.gig = 1; }); at(50.15, () => { it.joy = 1; snd('laugh', 1); it.gig = 1; });
  // ------------------------------------------------ too big for one
  at(50.95, () => { s.gig = 0; it.gig = 0; it.joy = 0; it.gx = 1; it.gy = -.4; tw(it, 'x', 22, .35); face(1); s.run = .7; tw(s, 'x', 82, .35); snd('steps', .35, .1); });
  at(51.3, () => { s.run = 0; pose('push', .1); s.shake = 1; s.mood = 'shut'; snd('strain'); s.msg = ['Too big for one.', '']; s.msgT[0] = s.t; });
  at(52.05, () => { s.shake = 0; s.mood = 'half'; pose('pant', .15); it.gx = 1; }); at(52.35, () => { tw(it, 'x', 54, .3); it.walk = 1; snd('steps', .3, .1); pose('push', .15); s.mood = 'mad'; });
  at(52.7, () => { it.joy = 1; it.push = 1; s.run = 1; s.zom = 1; s.mood = 'happy'; snd('roll', 1.35); tw(b, 'x', 278, 1.35, E.sin); tw(s, 'x', 210, 1.35, E.sin); tw(it, 'x', 180, 1.35, E.sin); cam({x: 235, z: 5.0}, 1.3); s.msg[1] = 'Perfect for two.'; s.msgT[1] = s.t + .25; });
  at(54.05, () => { s.run = 0; s.zom = 0; it.walk = 0; it.push = 0; b.sq = .6; snd('ball', .5); quake(200); cam({x: 402, z: 3.85, g: 1330}, .6); });
  // they jump on the keys together
  const tkey = i => 434 + (i - 3.5) * 28;
  at(54.25, () => { pose('star', .06); arc(s, tkey(1), 46, 62, .34, () => { type('u', .001); kb.dn[1] = 1; snd('hopkey', 0); }); tw(b, 'x', 262, .4); });
  at(54.65, () => { arc(it, tkey(3), 46, 70, .34, () => { kb.dn[3] = 1; type('us', .001); snd('hopkey', 1); }); });
  at(55.05, () => { arc(it, tkey(5), 46, 40, .25); arc(s, tkey(4), 46, 40, .25); snd('hop'); });
  at(55.35, () => { s.msg = ['', '']; pose('star', .1); s.mood = 'happy'; it.joy = 1; arc(s, 484, 46, 78, .52, () => {}); arc(it, 522, 46, 78, .52, () => { run(); kb.dn[6] = kb.dn[7] = 1; }); snd('hop'); });
  at(55.95, () => {
    paint(SUN, 500, 30); snd('GROW2'); quake(1700); fx('hit', {x: 500, h: 60, r: 500}); s.tiny = 0; s.h = 0; arc(s, 240, 0, 260, .6); tw(s, 'm', 1, .5, E.back); pose('star', .1); tw(it, 's', 5, .55, E.back); arc(it, HX, 0, 0, .5); arc(kb, KX, 0, 120, .5); arc(b, 470, BR, 500, .75, () => { snd('ball', .6); }); cam({x: 560, g: 1560, z: .62}, .6, E.out); for (let n = 0; n < 26; n++) fx('bit', {n, d: 2.6});
  });
  at(56.6, () => { type('', .02); pose('kick0', .12); s.mood = 'happy'; tw(s, 'x', 390, .15); it.gx = -1; it.gy = .8; });
  at(56.85, () => { pose('kick1', .07); snd('kick'); fx('hit', {x: 490, h: 90, r: 90}); arc(b, 760, 640, 250, .5); tw(it, 'gy', 0, .4); });
  at(57.2, () => { it.lt = 2; }); at(57.36, () => { snd('KICK2'); it.sv += 4; it.mouth = .5; fx('hit', {x: 760, h: 640, r: 260}); quake(1200); arc(b, -2600, 5200, 300, .9, () => { b.on = 0; }); snd('slide', 700, 2600, .8); s.mood = 'wide'; it.gx = -1; it.gy = -1; tw(s, 'f', -1, .3); });
  at(58.25, () => { fx('star', {d: .6}); snd('ding'); it.mouth = 0; it.lt = 0; }); at(58.6, () => { face(1); it.gx = -.8; it.gy = .6; it.joy = 0; s.mood = 'half'; pose('look', .2); }); at(58.85, () => { it.joy = 1; snd('sorry2'); }); at(59.15, () => { s.mood = 'happy'; snd('laugh', 0); });
  at(59.5, () => { it.joy = 0; it.lid = [1, 1]; tw(it, 'legs', 0, .6, E.io); it.arms = 0; tw(it.lid, 0, 0, .9); tw(it.lid, 1, 0, .9); snd('yawn'); cam({x: 430, g: 1420, z: .86}, 1.6); });
  at(59.7, () => { s.run = .6; face(-1); tw(s, 'x', HOMEX, .5, E.sin); snd('steps', .5, .15); }); at(60.2, () => { s.run = 0; face(1); pose('type', .25); s.mood = 'dot'; });
  at(60.0, () => { tw(it, 'ink', 0, .8); }); T(60.5, TITLE, .05); at(61.4, () => { snd('snore'); });
  ev.forEach((e, i) => e.i = i); ev.sort((a, z) => a.t - z.t || a.i - z.i);

  let n = 0, px = s.x, ph = 0, dt = 0;
  s.step = () => {
    s.fr++; if (s.fr) { dt = speed(C, s.t) / 60; s.t += dt; } else dt = 1e-4; const F = 1 / 60;
    const w = slowAt(C, s.t); s.slo += ((w ? 1 : 0) - s.slo) * (w ? .12 : .3); if (s.slo < .004) s.slo = 0;
    while (n < ev.length && ev[n].t <= s.t + 1e-6) ev[n++].f();
    for (let i = 0; i < later.length; i++) if (later[i].t <= s.t + 1e-6) later.splice(i--, 1)[0].f();
    while (s.ty.length && s.ty[0].t <= s.t) { const q = s.ty.shift(); code.txt = q.a; if (q.k) { s.kp++; kb.dn[(s.kp * 5) % 7] = 1; if (!s.big9 || s.kp % 3 === 0) snd('key'); } }
    for (const [q, v] of s.tw) { const u = cl((s.t - v.t0) / v.d); v.o[v.k] = mix(v.a, v.b, v.e(u)); if (u >= 1) s.tw.delete(q); }
    for (const a of [...s.arcs]) { const u = cl((s.t - a.t0) / a.d); a.o.x = mix(a.x0, a.x1, u); a.o.h = mix(a.h0, a.h1, u) + 4 * a.pk * u * (1 - u); if (u >= 1) { s.arcs = s.arcs.filter(q => q !== a); if (a.done) a.done(); } }
    it.sv += ((1 - it.sq) * 420 - it.sv * 14) * dt; it.sq += it.sv * dt; b.sq *= Math.exp(-dt * 12); for (let i = 0; i < 8; i++) kb.dn[i] *= Math.exp(-dt * 16);
    if (pl.on && pl.h > 1 && !s.arcs.some(a => a.o === s)) s.h = pl.h;
    if (s.stairs === 1) { const i = Math.max(0, Math.min(10, Math.floor((s.x + 508) / 117) + 1)); s.h += (STH(i) - s.h) * (1 - Math.exp(-dt * 32)); if (s.fall) for (const q of s.st) if (STX(q.i) > s.x + 70 && q.t1 > 1e8) { q.t1 = s.t; snd('crack'); } }
    if (s.stairs === 2 && !s.arcs.some(a => a.o === s)) s.h = dome(s.x - HX, 1) * it.br;
    if (b.carry) { b.x = s.x + 34; b.h = s.h + 440; }
    const vx = (s.x - px) / dt / s.m; px = s.x; const vu = (s.h - ph) / dt / s.m; ph = s.h; const vX = Math.abs(vx) > 5000 ? 0 : vx; s.vx = Math.abs(vX) < 1 ? s.f : vX; s.phase += Math.min(Math.abs(vX), 1500) * dt / (s.run === .5 ? 130 : 240); b.rot += ((b.x - (b.px ?? b.x)) / b.r); b.px = b.x;
    const goal = Math.abs(vu) < 9000 ? -Math.min(.09, Math.abs(vu) / 9000) : 0; s.qv += ((goal - s.q) * 340 - s.qv * 17) * dt; s.q = cl(s.q + s.qv * dt, -.16, .2);
    const V = [cl(vX, -900, 900) * .5 + cl((s.p.lean - (s.pl ?? s.p.lean)) / dt * 2.2, -900, 900), cl(-vu, -900, 900) * .5]; s.pl = s.p.lean;
    for (const i of [0, 1]) { s.hv[i] += ((-V[i] * .02 - s.hl[i]) * 420 - s.hv[i] * 22) * dt; s.hl[i] = cl(s.hl[i] + s.hv[i] * dt, -13, 13); }
    const e = 1 - Math.exp(-F * 14); s.cam.x += (ct.x - s.cam.x) * e; s.cam.z += (ct.z - s.cam.z) * e; s.cam.g += (ct.g + ct.fol * s.h * Math.exp(s.cam.z) - s.cam.g) * (ct.fol ? 1 - Math.exp(-F * 20) : e);
    s.qkv += (-s.qk * 900 - s.qkv * 24) * dt; s.qk += s.qkv * dt; s.fx = s.fx.filter(f => s.t - f.t0 < f.d);
  };
  return s;
}
// ================================================================ drawing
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
  back.forEach(l => line(l, DARK, 27)); back.forEach(l => line(l, TEAL, 16));
  // head
  c.save(); c.translate(hd[0], hd[1]); c.rotate(ha + s.hl[0] * .012); c.scale(f, 1);
  disc(0, 0, 50, DARK); c.beginPath(); c.arc(0, 0, 38, 0, 7); c.fillStyle = DARK; c.fill(); c.strokeStyle = TEAL; c.lineWidth = 14; c.stroke();
  if (['wide', 'scream'].includes(s.mood)) { c.beginPath(); c.ellipse(10, 21, 10, 12 + 2 * Math.sin(T * 50), 0, 0, 7); c.fillStyle = '#ff5a5f'; c.fill(); }
  else line([[2, 12], [-6, 20], [6, 21], [-3, 31]], YEL, 5);
  line([[-46, 0], [6, -8]], blend(TEAL, DARK, .4), 8);
  const blink = s.mood !== 'shut' && !['spiral', 'heart', 'happy'].includes(s.mood) && (T % 2.3) > 2.22;
  [[12, 0], [46, 1]].forEach(([ex, i]) => {
    const m = blink ? 'shut' : s.mood === 'one' ? (i ? 'dot' : 'shut') : s.mood, R = m === 'wide' ? 24 : 19;
    disc(ex, -11, R + 5, DARK); disc(ex, -11, R, DARK); c.beginPath(); c.arc(ex, -11, R, 0, 7); c.strokeStyle = MINT; c.lineWidth = 5; c.stroke();
    if (m === 'shut') line([[ex - 9, -10], [ex, -6], [ex + 9, -10]], MINT, 5);
    else if (m === 'heart') { c.save(); c.translate(ex, -9); c.scale(.36, .36); c.beginPath(); c.moveTo(0, 30); c.bezierCurveTo(-56, -8, -28, -46, 0, -20); c.bezierCurveTo(28, -46, 56, -8, 0, 30); c.fillStyle = RED; c.fill(); c.restore(); }
    else if (m === 'spiral') { c.beginPath(); for (let q = 0; q <= 40; q++) { const a = q * .34 + T * 2 * Math.PI * 12 / END, r = q * .42; c.lineTo(ex + Math.cos(a) * r, -11 + Math.sin(a) * r); } c.strokeStyle = '#ffffff'; c.lineWidth = 4.5; c.stroke(); }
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
// ---------------------------------------------------------------- the world. h is height above the ground
const polar = (x, f) => { const a = (x - CX0) / RP; c.save(); if (Math.abs(a) > .002) { c.translate(CX0, RP); c.rotate(a); c.translate(0, -RP); } else c.translate(x, 0); f(); c.restore(); };
const hillPath = (k, legs = 0, w = 540, h = 1500) => { c.beginPath(); c.moveTo(-w * k, -legs * k); for (let i = 0; i <= 60; i++) { const a = Math.PI * (1 - i / 60), x = Math.cos(a), y = Math.sin(a), p = 2 / 3; c.lineTo(Math.sign(x) * Math.abs(x) ** p * w * k, -legs * k - y ** p * h * k); } c.closePath(); };
function beast(s, front) {
  const it = s.it; if (it.off) return; const k = it.s / 5, tone = blend(s.bg === DARK ? SUN : s.bg, DARK, .13), col = blend(tone, DARK, it.ink), T = s.t, ol = 14, wk = it.walk ? Math.sin(T * 22) : 0;
  polar(it.x, () => {
    c.translate(0, -it.h); c.scale(k, k); const g = it.gig ? 26 * Math.abs(Math.sin(T * 24)) : 0; c.translate(0, -g); c.scale(1 / Math.sqrt(it.sq), it.sq * it.br * (1 + (it.ink < .5 ? .007 * Math.sin(T * 2 * Math.PI * 16 / END) : 0))); c.rotate(it.lean * RAD);
    if (it.legs > 2) for (const e of [-1, 1]) { const fx = e < 0 ? it.fx : 0, fh = (e < 0 ? it.fh : 0) + Math.max(0, e * wk) * 90, a = [e * 230, -it.legs - 60], z = [e * 230 + fx, -fh - 40]; line([a, [mix(a[0], z[0], .5) + (fh > 200 ? -60 : 0), mix(a[1], z[1], .5) - (fh > 200 ? 260 : 0)], z], DARK, 130); c.beginPath(); c.ellipse(z[0] - 40, z[1] - 10, 170, 62, 0, 0, 7); c.fillStyle = DARK; c.fill(); }
    if (it.arms) for (const e of [-1, 1]) { let q = e < 0 ? [-700, -560] : [690, -520]; if (it.push) q = [e < 0 ? 760 : 800, -700 - 60 * e]; if (e < 0 && s.steal) q = [-560, -900]; if (e < 0 && s.tug) q = [-790, -985]; if (e < 0 && it.lt === 1 && !s.tug && !s.steal) q = [-900, -760]; if (e < 0 && it.lt === 2) q = [-640, -900]; line(curve([e * 440, -900], [e * 640, -780], q), DARK, 84); disc(q[0], q[1], 74, DARK); }
    hillPath(1, it.legs); c.fillStyle = col; c.fill();
    const ey = -1230 - it.legs, er = 104;
    [-1, 1].forEach((e, i) => { const L = it.lid[i], x = e * 165; c.save(); c.translate(x, ey);
      if (it.joy) { c.beginPath(); c.arc(0, 30, 66, Math.PI + .2, -.2); c.strokeStyle = '#fff'; c.lineWidth = 26; c.lineCap = 'round'; c.stroke(); }
      else if (L < .04) line([[-60, 0], [0, 14], [60, 0]], blend(col, DARK, .22), 13);
      else { c.scale(1, L); disc(0, 0, er + ol, DARK); disc(0, 0, er, '#fff'); disc(it.gx * 42, it.gy * 42, it.mad ? 34 : 46, DARK); disc(it.gx * 42 - 12, it.gy * 42 - 14, 12, '#fff'); if (it.mad) { c.beginPath(); c.arc(0, 0, er + 3, 0, 7); c.clip(); c.rotate(-e * 22 * RAD); c.fillStyle = col; c.fillRect(-220, -260, 440, 222); } } c.restore(); });
    if (it.mouth > .04) { const my = -850 - it.legs, mh = 210 * it.mouth; c.save(); c.beginPath(); c.ellipse(0, my, 300, mh, 0, 0, 7); c.fillStyle = BLOOD; c.fill(); c.clip(); c.beginPath(); c.ellipse(0, my + mh * .75, 190, mh * .5, 0, 0, 7); c.fillStyle = RED; c.fill(); for (let n = -3; n <= 3; n++) for (const e of [-1, 1]) { const x = n * 92, y = my + e * mh * Math.sqrt(Math.max(0, 1 - (x / 300) ** 2)); c.beginPath(); c.moveTo(x - 46, y + e * 8); c.lineTo(x, y - e * 78); c.lineTo(x + 46, y + e * 8); c.fillStyle = '#fff'; c.fill(); } c.restore(); }
    else if (it.ink > .5 && (it.lid[0] > .3 || it.joy)) { c.beginPath(); if (it.joy) c.arc(0, -960 - it.legs, 150, .25, Math.PI - .25); else c.arc(0, -760 - it.legs, 90, Math.PI + .4, -.4); c.strokeStyle = '#fff'; c.lineWidth = 22; c.lineCap = 'round'; c.stroke(); }
  });
}
function keyboard(s, k) { // side view: a slab with eight keys, the last two are ENTER. origin: bottom centre
  c.save(); c.scale(k, k); c.beginPath(); c.roundRect(-122, -24, 244, 24, 8); c.fillStyle = DARK; c.fill();
  for (let i = 0; i < 7; i++) { const w = i === 6 ? 54 : 26, x = (i - 3.5) * 28 + 14, d = 9 * (i === 6 ? s.kb.dn[7] : s.kb.dn[i]); c.beginPath(); c.roundRect(x - 13, -48 + d, w, 27, 6); c.fillStyle = i === 6 ? RED : '#fffaf0'; c.strokeStyle = DARK; c.lineWidth = 5; c.stroke(); c.fill(); if (s.tiny) { c.fillStyle = i === 6 ? '#fff' : DARK; c.font = `700 ${i === 6 ? 12 : 17}px "Liberation Mono"`; c.textAlign = 'center'; c.fillText(i === 6 ? 'ENTER' : 'quwszcv'[i], x - 13 + w / 2, -29 + d); } } c.restore();
}
function ballDraw(b) { c.save(); c.translate(b.x, -b.h); c.scale(1 + .3 * b.sq, 1 - .3 * b.sq); c.rotate(b.rot); disc(0, 0, b.r, DARK); disc(0, 0, b.r - 6, RED); disc(0, 0, b.r * .46, DARK); disc(0, 0, b.r * .46 - 5, '#fffaf0'); c.beginPath(); c.arc(0, 0, b.r * .7, -1.2, -.5); c.strokeStyle = '#fffaf0'; c.lineWidth = 7; c.lineCap = 'round'; c.stroke(); c.restore(); }
function hero(s) {
  if (!s.on) return; const p = {...s.p}; if (s.ty.length || s.t - s.lastk < .1) { p.lhy += 16 * (s.kp % 2); p.rhy += 16 * ((s.kp + 1) % 2); } const gig = s.gig ? 9 * Math.abs(Math.sin(s.t * 26)) : 0;
  polar(s.x, () => { c.translate(0, -s.h - gig * s.m); c.scale(s.m, s.m); const o = {...s, p, x: 0, up: 0, hide: 0}; c.save(); c.translate(0, -FLOOR); spark(o); c.restore();
    if (s.hold && !s.tug) { c.save(); c.translate(86 * s.f, -178); c.scale(Math.sign(s.f) || 1, 1); c.rotate(s.run ? -.5 : -.12); keyboard(s, .8); c.restore(); } });
}
function world(s) {
  const z = Math.exp(s.cam.z), cx = s.cam.x, gy = s.cam.g + cl(s.qk, -40, 40), dark = s.bg === DARK;
  const back = col => { c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = col; c.fillRect(0, 0, W, H); if (col === DARK) return;
    if (s.stars) for (let i = 0; i < 40; i++) disc(rnd(i, 1) * W, rnd(i, 2) * 1300, 3 + 3 * rnd(i, 3), blend(col, '#ffffff', .75));
    c.translate(540, gy); c.scale(z, z); c.translate(-cx, 0);
    const cloud = col === SUN || col === CREAM ? '#fff6df' : blend(col, '#ffffff', .22); if (z < 1.4 && z > .004) for (let i = 0; i < 26; i++) { const big = i > 15 ? 9 : 1, X = i > 15 ? -30000 + rnd(i, 5) * 60000 : -1500 + rnd(i, 5) * 3600, Y = i > 15 ? 7000 + rnd(i, 6) * 16000 : 1800 + rnd(i, 6) * 3200; c.save(); c.translate(X, -Y); c.scale(big, big); for (const [a, b, q] of [[-90, 0, 56], [0, -26, 80], [92, 0, 58]]) disc(a, b, q, cloud); c.restore(); }
    c.fillStyle = blend(col, DARK, .055); if (!s.tiny) for (const [x, w, h] of [[-420, 330, 620], [260, 260, 430], [1980, 420, 900], [-1300, 420, 800]]) { c.save(); c.translate(x, 0); hillPath(1, 0, w, h); c.fill(); c.restore(); } };
  const floor = col => { if (col === DARK) return; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = blend(col, DARK, .2); if (z < .01) { c.beginPath(); c.arc(540 + (CX0 - cx) * z, gy + RP * z, RP * z, 0, 7); c.fill(); } else c.fillRect(0, gy, W, H * 3); };
  const u = cl((s.t - s.bgT) / .3), all = col => { back(col); if (s.it.ink < .5) { const o = s.bg; s.bg = col; beast(s); s.bg = o; } floor(col); };
  if (u < 1) { all(s.bg0); c.setTransform(1, 0, 0, 1, 0, 0); c.save(); c.beginPath(); c.arc(540 + (s.bgX - cx) * z, gy - s.bgH * z, 2700 * E.in(.2 + .8 * u), 0, 7); c.clip(); all(s.bg); c.restore(); } else all(s.bg);
  HIT = s.bg === CREAM ? RED : '#ffffff'; c.setTransform(1, 0, 0, 1, 0, 0); c.translate(540, gy); c.scale(z, z); c.translate(-cx, 0);
  if (dark) return;
  if (s.it.ink >= .5) beast(s);
  const pl = s.up1; if (pl.on && pl.h > 1) { const n = Math.ceil(pl.h / 126); c.beginPath(); c.roundRect(HOMEX - 74, -pl.h, 148, pl.h + 10, 14); c.fillStyle = '#fffaf0'; c.strokeStyle = DARK; c.lineWidth = 12; c.save(); c.beginPath(); c.rect(HOMEX - 200, -pl.h - 20, 400, pl.h + 20); c.clip(); c.beginPath(); c.roundRect(HOMEX - 74, -pl.h, 148, pl.h + 30, 14); c.stroke(); c.fill(); for (let i = 1; i < n; i++) line([[HOMEX - 74, -pl.h + i * 126], [HOMEX - 40, -pl.h + i * 126]], DARK, 6); c.restore(); }
  for (const q of s.st) { if (s.t < q.t0) continue; const a = E.back(cl((s.t - q.t0) / .16)), v = Math.max(0, s.t - q.t1); if (v > .9) continue; c.save(); c.translate(STX(q.i), -STH(q.i) + 1700 * v * v); c.rotate(v * 3 * (q.i % 2 ? 1 : -1)); c.scale(a, a); c.beginPath(); c.roundRect(-62, 0, 124, 54, 12); c.strokeStyle = DARK; c.lineWidth = 12; c.stroke(); c.fillStyle = '#fffaf0'; c.fill(); c.font = '700 42px "Liberation Mono"'; c.textAlign = 'center'; c.fillStyle = DARK; c.fillText(q.i, 0, 41); c.restore(); }
  if (s.kb.on && !s.hold && !s.steal && !s.tug) { c.save(); c.translate(s.kb.x, -s.kb.h - (s.kb.r ? 24 : 0)); c.rotate(s.kb.r); c.translate(0, s.kb.r ? 24 : 0); keyboard(s, s.kb.z); c.restore(); }
  if (s.b.on && !s.tiny) ballDraw(s.b); hero(s); if (s.b.on && s.tiny) ballDraw(s.b); if (s.tiny && s.it.push) beast(s);
  if (s.steal || s.tug) { const k = s.it.s / 5; if (s.tug) { const X = mix(s.x, s.it.x, .44) + 20 * k * Math.sin(s.t * 40), top = 1190 * k; polar(X, () => { c.translate(0, -top); c.rotate(.12 * Math.sin(s.t * 33)); keyboard(s, 3.4 * k); }); } else polar(s.it.x, () => { c.translate(-600 * k, -940 * k); c.rotate(-.15); keyboard(s, 2.4 * k); }); }
  if (s.zz && s.it.ink < .5) for (let i = 0; i < 3; i++) { const q = ((s.t - s.zz) * .45 + i / 3) % 1; if (s.t - s.zz < i * .7) continue; c.save(); c.globalAlpha = 1 - q; c.font = `400 ${70 + 70 * q}px Anton`; c.textAlign = 'center'; c.fillStyle = blend(s.bg, DARK, .55); c.fillText('z', HX - 330 - 190 * q, -1350 - 330 * q); c.restore(); }
  for (const e of s.fx) { const u = (s.t - e.t0) / e.d, v = s.t - e.t0, pop = E.back(cl(v / .13)) * (1 - E.in(cl((u - .8) / .2))); c.save();
    if (e.kind === 'hit') { c.translate(e.x, -e.h); for (let k = 0; k < 11; k++) { const a = (k * 360 / 11 + 11) * RAD, q = e.r * (.8 + .5 * ((k * 5 % 3) / 2)), a0 = q * (.5 + .8 * E.out(u)), l = q * .75 * (1 - u), w = q * .15 * (1 - u); c.beginPath(); c.moveTo(Math.cos(a) * a0 - Math.sin(a) * w, Math.sin(a) * a0 + Math.cos(a) * w); c.lineTo(Math.cos(a) * (a0 + l), Math.sin(a) * (a0 + l)); c.lineTo(Math.cos(a) * a0 + Math.sin(a) * w, Math.sin(a) * a0 - Math.cos(a) * w); c.fillStyle = '#fff'; c.fill(); } }
    if (e.kind === 'dust') for (const d of [-1, 1]) for (let k = 0; k < 4; k++) { c.globalAlpha = .8 * (1 - u); disc(e.x + d * (30 + (40 + k * 34) * E.out(u)), -e.h - 10 - (k % 2) * 22 * u, 20 * (1 - u * .5), '#fff'); }
    if (e.kind === 'zap') { c.translate(e.x, -e.h); for (let k = 0; k < 7; k++) { const a = -Math.PI * (k + .5) / 7, j = Math.floor(s.fr / 3); let pts = [[0, 0]]; for (let q = 1; q < 6; q++) pts.push([Math.cos(a) * q * 62 + 40 * (rnd(k * 9 + q, j) - .5), Math.sin(a) * q * 62 + 40 * (rnd(k * 7 + q, j + 3) - .5)]); c.globalAlpha = u < .7 ? 1 : 0; line(pts, DARK, 20); line(pts, '#fff', 9); } }
    if (e.kind === 'chunk') { c.translate(e.x + (rnd(e.n, 1) - .5) * 900 * v, -e.h + 1500 * v * v); c.rotate(v * 8 * (rnd(e.n, 2) - .5)); c.beginPath(); c.roundRect(-70, -60, 140, 110, 14); outl(12, '#fffaf0'); }
    if (e.kind === 'bit') { const a = rnd(e.n, 1) * 6.283, d = (300 + 1100 * rnd(e.n, 2)) * (1 - Math.exp(-2 * v)); c.globalAlpha = 1 - E.in(u); c.translate(500 + Math.cos(a) * d, -600 - Math.sin(a) * d * 1.2 + 260 * v * v); c.rotate(v * 3 + e.n); c.font = `400 ${70 + 50 * rnd(e.n, 3)}px Anton`; c.fillStyle = [DARK, RED, '#fffaf0'][e.n % 3]; c.fillText('us=9;()o'[e.n % 8], 0, 0); }
    if (e.kind === 'mark') { c.translate(s.x + 70, -s.h - 400); c.scale(pop, pop); c.rotate(.14 + .1 * Math.sin(s.t * 18)); c.font = '400 130px Anton'; c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = DARK; c.lineWidth = 18; c.strokeText(e.ch, 0, 20); c.fillStyle = '#fff'; c.fillText(e.ch, 0, 20); }
    if (e.kind === 'say') { const k = e.z * pop; c.translate(e.x, -e.h); c.rotate(-.05); c.scale(k, k); c.font = '400 128px Anton'; c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = DARK; c.lineWidth = 24; c.strokeText(e.ch, 0, 0); c.fillStyle = '#fff'; c.fillText(e.ch, 0, 0); }
    if (e.kind === 'star') { c.setTransform(1, 0, 0, 1, 0, 0); c.translate(150, 520); const q = Math.sin(Math.PI * u); c.rotate(u * 1.5); c.scale(q, q); c.beginPath(); for (let k = 0; k < 8; k++) { const R = k % 2 ? 18 : 90; c.lineTo(Math.cos(k * Math.PI / 4) * R, Math.sin(k * Math.PI / 4) * R); } c.closePath(); outl(12, '#fff'); }
    c.restore(); }
}
function codeDraw(s) { // the only words in the film are the ones somebody typed
  c.setTransform(1, 0, 0, 1, 0, 0); const k = s.code, dark = s.bg === DARK || s.bg === HOT, ink = dark ? '#ffffff' : DARK, L = k.txt.split('\n'), many = L.length > 3, z = 72, cw = 43.2, lh = 98, x0 = 84, y0 = 330, er = s.t - k.err, rn = s.t - k.run, bad = er < .75 && er >= 0; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.save(); if (bad) c.translate(16 * Math.sin(s.t * 90) * Math.exp(-5 * er), 0);
  L.forEach((t, i) => { const y = y0 + i * lh, w = Math.max(t.length * cw, 10); if (bad || k.sel || rn >= 0 && rn < .26) { c.fillStyle = bad ? (s.bg === HOT ? BLOOD : RED) : dark ? BLOOD : '#fffaf0'; const q = bad || k.sel ? 1 : E.out(cl(rn / .1)); if (t.length) c.fillRect(x0 - 14, y - 66, (w + 28) * q, 90); } c.font = `700 ${z}px "Liberation Mono"`; [...t].forEach((ch, j) => { c.fillStyle = bad ? '#fff' : !dark && /[0-9"]/.test(ch) ? BLOOD : dark && /[0-9"]/.test(ch) && !many ? '#ffd66b' : ink; c.fillText(ch, x0 + j * cw, y); }); });
  const busy = s.ty.length, on = busy || (s.t * 1.7741935) % 1 < .55; if (on && !many) { const i = L.length - 1; c.fillStyle = ink; c.fillRect(x0 + L[i].length * cw + 4, y0 + i * lh + 8, 38, 12); } c.restore();
  s.msg.forEach((m, i) => { if (!m || s.t < s.msgT[i]) return; const u = E.back(cl((s.t - s.msgT[i]) / .18)); c.save(); c.translate(540, i ? 640 : 510); c.scale(mix(.7, 1, u), mix(.7, 1, u)); c.globalAlpha = cl(u); c.textAlign = 'center'; c.font = '400 124px Anton'; c.fillStyle = i ? RED : DARK; c.fillText(m, 0, 0); c.restore(); });
}
function draw(s, C) {
  c.setTransform(1, 0, 0, 1, 0, 0); c.filter = 'none'; c.globalAlpha = 1; world(s); codeDraw(s); c.setTransform(1, 0, 0, 1, 0, 0);
  const bar = 120 * s.slo; if (bar > 1) { c.fillStyle = DARK; c.fillRect(0, 0, W, bar); c.fillRect(0, H - bar, W, bar); }
}
