// SPARK vs. 6:00. One deterministic simulation (60 steps a second) and one drawing function.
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
const COLS = {6: '#a08cff', 65: '#ff8fc7', 7: '#ffc53d', 8: '#ff8a2b', 9: '#ff3b30'};
const colOf = s => { const [h, m] = s.split(':').map(Number); return h === 6 ? (m === 0 ? COLS[6] : blend(COLS[6], COLS[65], m / 50)) : h === 7 ? blend(COLS[65], COLS[7], .5 + m / 60) : h === 8 ? blend(COLS[7], COLS[8], .4 + m / 59 * .9) : COLS[9]; };

// ---------------------------------------------------------------- Spark's poses (y up; hands from the chest, feet from x on the floor)
const P = {
  sleep: {hy: 26, lean: -13, head: 24, lhx: 62, lhy: -112, rhx: 74, rhy: -104, lfx: 112, lfh: 0, rfx: 134, rfh: 0},
  stand: {hy: 160, lean: 0, head: 0, lhx: -26, lhy: -128, rhx: 28, rhy: -128, lfx: -20, lfh: 0, rfx: 22, rfh: 0},
  jolt: {hy: 150, lean: 3, head: -14, lhx: -96, lhy: 84, rhx: 100, rhy: 78, lfx: -62, lfh: 34, rfx: 62, rfh: 10},
  groggy: {hy: 148, lean: 12, head: 24, lhx: 6, lhy: -132, rhx: 30, rhy: -126, lfx: -26, lfh: 0, rfx: 26, rfh: 0},
  wind: {hy: 150, lean: 16, head: 10, lhx: 118, lhy: 62, rhx: 30, rhy: -100, lfx: -46, lfh: 0, rfx: 36, rfh: 0},
  slap: {hy: 140, lean: -20, head: -6, lhx: -132, lhy: -28, rhx: 56, rhy: -60, lfx: -52, lfh: 0, rfx: 46, rfh: 0},
  lift: {hy: 26, lean: -10, head: 20, lhx: -84, lhy: 108, rhx: 74, rhy: -104, lfx: 112, lfh: 0, rfx: 134, rfh: 0},
  smack: {hy: 28, lean: -17, head: 26, lhx: -72, lhy: 52, rhx: 74, rhy: -104, lfx: 112, lfh: 0, rfx: 134, rfh: 0},
  peek: {hy: 26, lean: -6, head: -8, lhx: 30, lhy: -122, rhx: 74, rhy: -104, lfx: 112, lfh: 0, rfx: 134, rfh: 0},
  scream: {hy: 164, lean: 7, head: -10, lhx: -62, lhy: 48, rhx: 66, rhy: 48, lfx: -34, lfh: 0, rfx: 36, rfh: 0},
  think: {hy: 158, lean: 5, head: 10, lhx: -14, lhy: 4, rhx: 34, rhy: -126, lfx: -22, lfh: 0, rfx: 26, rfh: 0},
  idea: {hy: 166, lean: -3, head: -8, lhx: -92, lhy: 104, rhx: 40, rhy: -120, lfx: -22, lfh: 0, rfx: 26, rfh: 0},
  grab: {hy: 138, lean: -14, head: -6, lhx: -92, lhy: 62, rhx: -96, rhy: -56, lfx: -22, lfh: 0, rfx: 78, rfh: 0},
  heave: {hy: 122, lean: 26, head: 20, lhx: -124, lhy: 44, rhx: -122, rhy: -50, lfx: -52, lfh: 0, rfx: 74, rfh: 0},
  thrown: {hy: 150, lean: 12, head: -10, lhx: -112, lhy: 78, rhx: 116, rhy: 74, lfx: -30, lfh: 0, rfx: 52, rfh: 0},
  dustA: {hy: 160, lean: 2, head: 4, lhx: -66, lhy: -20, rhx: -58, rhy: -66, lfx: -20, lfh: 0, rfx: 22, rfh: 0},
  dustB: {hy: 160, lean: 2, head: 0, lhx: -58, lhy: -66, rhx: -66, rhy: -20, lfx: -20, lfh: 0, rfx: 22, rfh: 0},
};
const HOME = 766;

function makeSim(C) {
  const s = {
    t: 0, text: '6:00', col: COLS[6], sky: 0, ring: 0, ringAt: -9, tool: 1, box: 1, grow: 1, dropY: 0, spin: 0, nineRot: 0,
    look: [0, .5], lookV: [0, 0], look2: [0, .5], lid: 1, lid2: 1, mad: 0, squint: 0,
    p: {...P.sleep}, x: HOME, up: 0, f: 1, mood: 'shut', tie: 0, bag: 0, run: 0, phase: 0, vx: 0, hidden: 0, shake: 0,
    q: 0, qv: 0, hl: [0, 0], hv: [0, 0], cap: [0, 0], capv: [0, 0], capHop: 0,
    d: [0, 1, 2, 3].map(() => ({sy: 1, sv: 0, r: 0, rv: 0, y: 0, yv: 0, x: 0, xv: 0})),
    fx: [], zz: 1, cam: 0, camv: 0, hand: 0, tw: new Map(), pen: 0, gx: 0, gy: 0, bulb: 0,
  };
  const ev = [];
  const at = (t, f) => ev.push({t, f});
  const tw = (o, k, to, d, e = E.io) => { if (d <= 0) { o[k] = to; s.tw.delete(o === s ? k : k + '.p'); return; } s.tw.set((o === s ? '' : o === s.p ? 'p.' : 'o.') + k, {o, k, a: o[k], b: to, t0: s.t, d, e}); };
  const pose = (n, d, e = E.out, more = {}) => { for (const [k, v] of Object.entries({...P[n], ...more})) tw(s.p, k, v, d, e); };
  const fx = (kind, o = {}) => s.fx.push({kind, t0: s.t, d: .5, ...o});
  const kick = (i, o) => { for (const k in o) s.d[i][k] += o[k]; };
  const set = txt => { const a = s.text; s.text = txt; [0, 1, 2, 3].forEach(i => { if (a[i] !== txt[i]) kick(i, {sv: -5.5, yv: -260}); }); };
  const gaze = (x, y, d = .16, x2 = x, y2 = y) => { tw(s, 'gx', x, d, E.out); tw(s, 'gy', y, d, E.out); tw(s, 'gx2', x2, d, E.out); tw(s, 'gy2', y2, d, E.out); };
  s.gx2 = 0; s.gy2 = 0;
  const lids = (v, d = .14) => { tw(s, 'lid', v, d, E.out); tw(s, 'lid2', v, d, E.out); };

  // ------------------------------------------------ the hook: the pencil pulls it up, lets go
  at(C.grow, () => { tw(s, 'grow', 1.6, C.wake0 - C.grow - .05, E.io); });
  at(C.wake0, () => { lids(0, .07); gaze(.9, -.1, .05); s.d.forEach((_, i) => kick(i, {rv: (i % 2 ? 1 : -1) * 70})); });
  at(C.drop, () => { s.box = 0; tw(s, 'grow', 1, C.land - C.drop, E.in); gaze(.1, 1, .1); });
  at(C.land, () => {
    s.d.forEach((_, i) => kick(i, {sv: -7.5, rv: (i - 1.5) * 60})); s.camv = 900; fx('dust', {x: 60, d: .5, n: -1}); fx('dust', {x: 670, d: .5, n: 1});
    tw(s, 'up', 205, .3, E.out); pose('jolt', .22, E.out, {head: 30, lean: -20}); s.zz = 0;
  });
  at(C.land + .3, () => { tw(s, 'up', 0, .3, E.in); pose('sleep', .3, E.in); gaze(1, .1, .12); });
  at(C.land + .6, () => { s.qv += 3; s.zz = 1; fx('dust', {x: HOME, d: .4, n: 1}); });
  at(C.down0, () => { gaze(1, .4, .1); lids(.45, .1); });
  at(C.down0 + .22, () => lids(1, .2));
  at(C.down0, () => tw(s, 'tool', 0, .35));

  // ------------------------------------------------ snooze, snooze, snooze
  C.snooze.forEach((n, k) => {
    at(n.ring, () => {
      s.ring = 1; s.ringAt = s.t; lids(0, .06); gaze(1, .25, .06); s.zz = 0;
      s.d.forEach((_, i) => kick(i, {yv: -420}));
      if (k === 0) { s.mood = 'wide'; pose('jolt', .16, E.out); tw(s, 'up', 150, .22, E.out); fx('mark', {ch: '!', d: .75}); }
      if (k === 1) { s.mood = 'wide'; tw(s, 'up', 46, .1, E.out); pose('peek', .1); }
    });
    if (k === 0) {
      at(n.ring + .22, () => { tw(s, 'up', 0, .2, E.in); pose('stand', .2, E.in); });
      at(n.ring + .42, () => { s.qv += 4; pose('groggy', .16); s.mood = 'half'; s.f = 1; });
      at(n.slap - .3, () => { pose('wind', .2); s.mood = 'mad'; tw(s, 'f', -1, .12); });
      at(n.slap - .07, () => pose('slap', .07, E.in));
    } else {
      if (k === 1) { at(n.ring + .1, () => { tw(s, 'up', 0, .12, E.in); }); at(n.ring + .3, () => { s.mood = 'half'; pose('peek', .1); }); }
      at(Math.max(n.ring, n.slap - .17), () => { if (k > 1) s.mood = 'shut'; pose('lift', Math.min(.1, (n.slap - n.ring) * .5)); });
      at(n.slap - .06, () => pose('smack', .06, E.in));
    }
    at(n.slap, () => {
      s.ring = 0; set(n.to); tw(s, 'col', 0, 0); s.colA = s.colNow; s.colB = colOf(n.to); s.colT = s.t;
      const hy = k === 0 ? 235 : 215;
      fx('burst', {x: 676, y: FLOOR - hy, d: .3}); s.camv = 330;
      [3, 2, 1, 0].forEach((i, j) => kick(i, {rv: -(170 - 34 * j), xv: -(300 - 60 * j)}));
      lids(k < 3 ? .5 : .28 - .02 * Math.min(k, 8), .08); tw(s, 'mad', Math.min(1, k / 5), .1); gaze(1, .45, .08);
      tw(s, 'sky', k === 10 ? .8 : k / 13, .3);
    });
    if (k === 0) {
      at(n.slap + .2, () => { pose('groggy', .15); tw(s, 'f', 1, .12); s.mood = 'shut'; });
      at(n.slap + .36, () => { pose('sleep', .24, E.in); });
      at(n.slap + .6, () => { s.qv += 3.2; s.zz = 1; });
      at(n.slap + .55, () => lids(1, .2));
    } else at(n.slap + .1, () => { pose('sleep', k > 3 ? .08 : .16); s.mood = 'shut'; s.zz = k < 3 ? 1 : 0; });
    if (k === 1 || k === 2) at(n.slap + .3, () => lids(1, .1));
  });
  const last = C.snooze.at(-1).slap;
  at(last + .2, () => { s.zz = 1; lids(0, .2); tw(s, 'mad', 0, .1); });
  C.ticks.forEach((t, i) => at(t, () => { kick(3, {sv: -2.2}); kick(1, {sv: -3}); }));

  // ------------------------------------------------ nine o'clock
  at(C.nine, () => { set('9:00'); s.colA = s.colNow; s.colB = COLS[9]; s.colT = s.t; s.camv = 1100; s.d.forEach((_, i) => kick(i, {sv: 7})); tw(s, 'grow', 1.1, .25, E.back); lids(.4, .1); tw(s, 'mad', 1, .1); gaze(.95, .75, .1); tw(s, 'sky', 1, .25); });
  at(C.peek, () => { s.mood = 'one'; s.zz = 0; pose('peek', .2); tw(s, 'p_', 0, 0); });
  at(C.look, () => { s.mood = 'dot'; tw(s, 'f', -1, .16); pose('peek', .25, E.io, {head: 26, lean: 6}); });
  at(C.shock, () => { s.mood = 'wide'; pose('scream', .13); tw(s, 'up', 120, .16, E.out); s.capHop = 1; s.capv[1] -= 900; fx('mark', {ch: '!', d: .5}); fx('sweat', {d: 1.6}); });
  at(C.shock + .17, () => tw(s, 'up', 0, .15, E.in));
  at(C.shock + .32, () => { s.qv += 4.5; s.shake = 1; });
  at(C.run1 - .1, () => { s.shake = 0; tw(s, 'f', 1, .08); });
  at(C.run1, () => { s.run = 1; tw(s, 'x', 1120, .3, E.in); gaze(1, .4, .1); fx('puff', {x: HOME, d: .45}); });
  at(C.cross - .06, () => { s.x = -170; s.tie = 1; s.bag = 1; gaze(-1, .5, .07); lids(.2, .1); });
  at(C.cross, () => { tw(s, 'x', HOME + 20, C.skid - C.cross, u => u < .8 ? u * 1.12 : .896 + .104 * E.out((u - .8) / .2)); });
  at(C.cross + .12, () => gaze(1, .5, .42));
  at(C.skid - .12, () => { s.run = 0; pose('stand', .1, E.out, {lean: -26, lfx: 40, rfx: 78, hy: 140}); fx('puff', {x: HOME + 60, d: .45}); });
  at(C.skid + .1, () => { pose('stand', .16, E.back); s.mood = 'dot'; s.qv += 1.5; });
  at(C.huh - .12, () => { tw(s, 'f', -1, .12); });
  at(C.huh, () => { pose('think', .18); fx('mark', {ch: '?', d: .42}); gaze(1, .3, .15); });
  at(C.idea, () => { pose('idea', .12, E.back); s.mood = 'happy'; tw(s, 'up', 30, .1, E.out); fx('bulb', {d: .45}); gaze(1, 0, .1); lids(.1, .1); });
  at(C.idea + .1, () => tw(s, 'up', 0, .1, E.in));
  at(C.idea + .16, () => { s.run = 1; s.bag = 0; tw(s, 'x', 322, C.grab - C.idea - .18, E.sin); fx('bagdrop', {x: HOME + 10, d: 2.4}); });
  at(C.idea + .22, () => gaze(-1, .55, .2));
  at(C.grab - .02, () => { s.run = 0; pose('grab', .1); s.mood = 'mad'; tw(s, 'grow', 1, .2); });
  at(C.heave1, () => { pose('heave', .14, E.back); tw(s, 'nineRot', -14, .14, E.back); s.shake = 1; fx('sweat', {d: .9}); gaze(-1, .4, .1, -1, .4); lids(0, .1); tw(s, 'mad', 0, .1); });
  at(C.heave1 + .22, () => { pose('grab', .12); tw(s, 'nineRot', 4, .12, E.io); });
  at(C.heave2, () => { pose('heave', .14, E.back, {lean: 34, hy: 112}); tw(s, 'nineRot', -30, .16, E.back); });
  at(C.flip, () => { s.shake = 0; pose('thrown', .16, E.out); tw(s, 'nineRot', -180, C.clunk - C.flip, u => u * u * (1.0)); fx('swirl', {d: .4}); });
  at(C.clunk, () => {
    s.nineRot = 0; s.tw.delete('nineRot'); s.text = '6:00'; kick(0, {sv: -8, rv: -90}); [1, 2, 3].forEach(i => kick(i, {yv: -240 + i * 40})); s.camv = 700; fx('burst', {x: 125, y: FLOOR - 20, d: .32, r: 95}); fx('dust', {x: 40, d: .4, n: -1});
    s.colA = s.colNow; s.colB = COLS[6]; s.colT = s.t; tw(s, 'sky', 0, .35); s.mood = 'happy'; fx('sparkle', {d: .7}); gaze(-1, -.1, .08);
  });
  at(C.dust1 - .08, () => { pose('dustA', .1); gaze(-.7, .7, .15); });
  at(C.dust1 + .04, () => pose('dustB', .09)); at(C.dust2, () => pose('dustA', .09)); at(C.dust2 + .12, () => pose('stand', .1));
  at(C.back, () => { tw(s, 'f', 1, .1); s.run = .55; tw(s, 'x', HOME, C.sit - C.back - .05, E.sin); gaze(1, .5, .6); });
  at(C.sit - .05, () => { s.run = 0; s.tie = 0; pose('sleep', .26, E.in); s.mood = 'shut'; });
  at(C.sit + .2, () => { s.qv += 3.4; });
  at(C.zz, () => { s.zz = 1; });
  at(C.glance, () => { gaze(1, .1, .12, -1, .1); });
  at(C.glance + .4, () => { lids(.5, .12); });
  at(C.glance + .6, () => gaze(0, .4, .15));
  at(C.shut, () => { lids(1, .28); });
  ev.forEach((e, i) => e.i = i); ev.sort((a, b) => a.t - b.t || a.i - b.i);
  s.colA = s.colB = s.colNow = COLS[6]; s.colT = -1; s.zzT = 5;

  let n = 0, px = s.x, pu = 0;
  const dt = 1 / 60;
  s.step = () => {
    s.t = (s.fr = (s.fr ?? -1) + 1) / 60;
    while (n < ev.length && ev[n].t <= s.t + 1e-6) ev[n++].f();
    for (const [k, w] of s.tw) { const u = cl((s.t - w.t0) / w.d); w.o[w.k] = mix(w.a, w.b, w.e(u)); if (u >= 1) s.tw.delete(k); }
    s.colNow = blend(s.colA, s.colB, (s.t - s.colT) / .18);
    for (const d of s.d) {
      d.sv += ((1 - d.sy) * 420 - d.sv * 15) * dt; d.sy += d.sv * dt;
      d.rv += (-d.r * 330 - d.rv * 13) * dt; d.r += d.rv * dt;
      d.xv += (-d.x * 380 - d.xv * 16) * dt; d.x += d.xv * dt;
      d.yv += 3600 * dt; d.y += d.yv * dt; if (d.y > 0) { if (d.yv > 220) d.sv -= d.yv * .008; d.y = 0; d.yv = 0; }
    }
    { const [h, m] = s.text.split(':').map(Number), tm = h * 60 + m; s.hm = s.hm === undefined ? tm : mix(s.hm, tm, .3); }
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
const DH = 356, DW = [186, 74, 186, 186], GAP = 12, LEFT = 36;
const slotX = i => LEFT + DW.slice(0, i).reduce((a, b) => a + b + GAP, 0) + DW[i] / 2;
function glyph(ch, w, h, col) { // baseline centre at 0,0
  c.save(); c.font = '400 400px Anton'; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  const m = c.measureText(ch), gw = m.actualBoundingBoxRight + m.actualBoundingBoxLeft, gh = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  const k = ch === '1' ? h / gh : w / gw; c.scale(k, h / gh); c.translate(-gw / 2 + m.actualBoundingBoxLeft, -m.actualBoundingBoxDescent);
  c.lineJoin = 'round'; c.strokeStyle = DARK; c.lineWidth = 14; c.strokeText(ch, 0, 0); c.fillStyle = col; c.fillText(ch, 0, 0); c.restore();
}
function zero(col, lid, mad, gx, gy, side) {
  c.save(); c.translate(0, -DH / 2);
  blob(186, DH); c.strokeStyle = DARK; c.lineWidth = 12; c.stroke(); c.fillStyle = col; c.fill();
  if (lid > .93) { c.beginPath(); c.moveTo(-50, 8); c.quadraticCurveTo(0, 44, 50, 8); c.strokeStyle = DARK; c.lineWidth = 10; c.lineCap = 'round'; c.stroke(); }
  else {
    blob(124, DH - 66); c.save(); c.clip();
    const hh = DH - 66, ly = -hh / 2 + hh * (lid * .96) + mad * 34;
    c.save(); c.rotate(side * mad * 20 * RAD); c.fillStyle = '#fff'; c.fillRect(-160, lid + mad > .02 ? ly : -300, 320, 700); c.restore();
    const x = cl(gx, -1, 1) * 30, y = cl(gy, -1, 1) * 84 + 10; disc(x, y, 30, DARK); disc(x + 10, y - 11, 9, '#fff');
    if (lid + mad > .02) c.save(), c.rotate(side * mad * 20 * RAD), c.fillStyle = col, c.fillRect(-90, -420, 180, 420 + ly), line([[-160, ly], [160, ly]], DARK, 9), c.restore();
    c.restore();
  }
  c.restore();
}
function digits(s) {
  const T = s.t, r = s.ring, g = s.grow, buzz = r ? 1 : 0, big = g > 1.2 ? 1 : 0;
  c.save();
  // it grows from its lower left corner, so it leans over him
  const ox = 361, by = FLOOR - 6; c.translate(ox, by); c.scale(g, g); c.translate(-ox, -by);
  [...'0123'].forEach((_, i) => {
    const ch = s.text[i], d = s.d[i]; if (ch === undefined) return;
    c.save();
    const jx = buzz * Math.sin(T * 95 + i * 1.7) * 7, jy = buzz * -Math.abs(Math.sin(T * 60 + i)) * 12;
    const breathe = s.lid > .9 ? 1 + .012 * Math.sin(T * Math.PI + i * .5) : 1;
    c.translate(slotX(i) + d.x + jx + (i === 0 && s.shake && s.nineRot ? Math.sin(T * 80) * 2 : 0), FLOOR + d.y + jy); c.rotate((d.r + buzz * Math.sin(T * 82 + i * 2) * 3.2) * RAD);
    const sy = cl(d.sy, .55, 1.5) * breathe; c.scale(1 / Math.sqrt(sy), sy);
    if (i === 0 && s.nineRot) { c.translate(0, -DH / 2); const lift = Math.sin(cl(-s.nineRot / 180) * Math.PI) * 34; c.translate(62 * Math.sin(cl(-s.nineRot / 180) * Math.PI), -lift); c.rotate(s.nineRot * RAD); c.translate(0, DH / 2); }
    if (ch === ':') { for (const y of [-96, -250]) { c.beginPath(); c.roundRect(-33, y - 33, 66, 66, 24); c.strokeStyle = DARK; c.lineWidth = 12; c.stroke(); c.fillStyle = s.colNow; c.fill(); } }
    else if (ch === '0') { const b = i === 3 && s.text[2] === '0'; zero(s.colNow, i === 3 ? s.lid2 : s.lid, s.mad, b ? s.gx2 : s.gx, b ? s.gy2 : s.gy, i === 3 ? -1 : 1); }
    else glyph(ch, i === 0 || ch !== '1' ? 186 : 100, DH, s.colNow);
    c.restore();
  });
  if (r) { // the noise it makes
    const u = ((T - s.ringAt) * 5) % 1;
    for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) { const a = (-90 + sd * (18 + k * 20)) * RAD, r0 = 250 + 34 * u + k * 16, x = 340 + Math.cos(a) * r0 * 1.25, y = FLOOR - 235 + Math.sin(a) * r0; line([[x, y], [x + Math.cos(a) * 52 * (1 - u * .5), y + Math.sin(a) * 52 * (1 - u * .5)]], '#fff', 11); }
  }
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
    if (s.bag) { p.rhx = dir * 70; p.rhy = -66 + 10 * Math.sin(a * 2); }
  }
  const sit = p.hy < 60, br = Math.sin(T * Math.PI) * (s.mood === 'shut' && sit ? 1 : .3);
  const sh = s.shake ? Math.sin(T * 78) * 3.5 : 0;
  const x = s.x + sh, y0 = FLOOR - s.up, hip = [x, y0 - p.hy], le = (p.lean + br * 1.5) * RAD;
  const ch = [hip[0] + Math.sin(le) * 132, hip[1] - Math.cos(le) * 132];
  const knee = sit ? 1 : sg;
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
  if (s.bag) { const h = A2[1]; c.save(); c.translate(h[0], h[1]); c.rotate(cl(-s.vx / 4000, -.4, .4)); c.strokeStyle = '#fff'; c.lineWidth = 7; c.beginPath(); c.roundRect(-18, -2, 36, 24, 8); c.stroke(); bag(0, 18); c.restore(); }
  if (s.tie) { c.save(); c.translate(ch[0], ch[1] + 8); c.rotate(cl(-s.vx / 1500, -1.3, 1.3) + .1 * Math.sin(T * 14)); c.beginPath(); c.moveTo(-9, -4); c.lineTo(9, -4); c.lineTo(5, 10); c.lineTo(15, 62); c.lineTo(0, 80); c.lineTo(-15, 62); c.lineTo(-5, 10); c.closePath(); c.strokeStyle = DARK; c.lineWidth = 8; c.lineJoin = 'round'; c.stroke(); c.fillStyle = '#ff3b30'; c.fill(); c.restore(); }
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
  // the night cap, always half a beat late
  c.save(); const hop = s.capHop ? Math.max(0, -s.cap[1]) : 0; c.translate(-6, -30 - hop); c.rotate(-.16);
  const tx = -58 + s.cap[0] * sg * .9, ty = 6 + s.cap[1] * .9 - (s.up > 5 ? 10 : 0); c.beginPath(); c.moveTo(-38, 4); c.quadraticCurveTo(-26, -52, 6, -52); c.quadraticCurveTo(-34 + tx * .3, -50, tx - 4, ty - 6); c.lineTo(tx + 12, ty + 4); c.quadraticCurveTo(-14, -14, 36, 2); c.closePath();
  c.strokeStyle = DARK; c.lineWidth = 11; c.lineJoin = 'round'; c.stroke(); c.fillStyle = '#7c6cf5'; c.fill();
  line([[-38, 2], [36, 0]], DARK, 23); line([[-38, 2], [36, 0]], '#fff', 14); disc(tx + 3, ty + 1, 17, DARK); disc(tx + 3, ty + 1, 12, '#fff'); c.restore();
  c.restore();
  arms.forEach(l => { line(l, DARK, 27); line(l, TEAL, 16); });
  c.restore(); s.hd = hd;
}
function bag(x, y) { c.beginPath(); c.roundRect(x - 42, y, 84, 58, 10); c.strokeStyle = DARK; c.lineWidth = 10; c.stroke(); c.fillStyle = '#ffb347'; c.fill(); c.fillStyle = '#8a4f14'; c.fillRect(x - 42, y + 22, 84, 7); c.fillStyle = '#fff'; c.fillRect(x - 8, y + 17, 16, 17); }
function effects(s, over) {
  for (const e of s.fx) {
    const u = (s.t - e.t0) / e.d, h = s.hd || [HOME, 600], hx = h[0], hy = h[1], pop = E.back(cl(u * e.d / .13)) * (1 - E.in(cl((u - .8) / .2)));
    c.save();
    if (e.kind === 'burst') { const R = e.r || 78; c.translate(e.x, e.y); for (let k = 0; k < 11; k++) { const a = (k * 360 / 11 + 11) * RAD, m = R * (.8 + .5 * ((k * 5 % 3) / 2)), a0 = m * (.5 + .8 * E.out(u)), l = m * .75 * (1 - u), w = m * .15 * (1 - u); c.beginPath(); c.moveTo(Math.cos(a) * a0 - Math.sin(a) * w, Math.sin(a) * a0 + Math.cos(a) * w); c.lineTo(Math.cos(a) * (a0 + l), Math.sin(a) * (a0 + l)); c.lineTo(Math.cos(a) * a0 + Math.sin(a) * w, Math.sin(a) * a0 - Math.cos(a) * w); c.fillStyle = '#fff'; c.fill(); } }
    if (e.kind === 'dust') for (let k = 0; k < 4; k++) { c.globalAlpha = .5 * (1 - u); disc(e.x + e.n * (20 + (40 + k * 34) * E.out(u)), FLOOR - 8 - (k % 2) * 22 * u, 20 * (1 - u * .4), '#8b98d8'); }
    if (e.kind === 'puff') for (let k = 0; k < 5; k++) { c.globalAlpha = .55 * (1 - u); disc(e.x - 60 + k * 26 - 30 * u, FLOOR - 12 - 26 * u * (k % 3), 22 * (1 - u * .3), '#9aa6e4'); }
    if (e.kind === 'mark') { c.translate(hx + 54, hy - 122); c.scale(pop, pop); c.rotate((8 + 7 * Math.sin(s.t * 18)) * RAD); c.font = '400 108px Anton'; c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = DARK; c.lineWidth = 14; c.strokeText(e.ch, 0, 20); c.fillStyle = e.ch === '!' ? YEL : '#fff'; c.fillText(e.ch, 0, 20); }
    if (e.kind === 'sweat') for (let k = 0; k < 4; k++) { const q = (s.t * 2.6 + k * .27) % 1, sd = k % 2 ? 1 : -1; c.save(); c.translate(hx + sd * (52 + 46 * q), hy - 34 - 44 * q + 60 * q * q); c.rotate(sd * .7); c.globalAlpha = 1 - q; c.beginPath(); c.moveTo(0, -17); c.quadraticCurveTo(13, 4, 0, 11); c.quadraticCurveTo(-13, 4, 0, -17); c.strokeStyle = DARK; c.lineWidth = 7; c.stroke(); c.fillStyle = '#e4f5ff'; c.fill(); c.restore(); }
    if (e.kind === 'bulb') { c.translate(hx + 44, hy - 128); c.scale(pop, pop); for (let k = 0; k < 7; k++) { const a = (-90 + (k - 3) * 38) * RAD; line([[Math.cos(a) * 50, Math.sin(a) * 50], [Math.cos(a) * 70, Math.sin(a) * 70]], YEL, 8); } disc(0, 0, 40, DARK); disc(0, 0, 33, YEL); c.fillStyle = DARK; c.fillRect(-19, 27, 38, 30); c.fillStyle = '#fff'; c.fillRect(-13, 31, 26, 20); line([[-10, 4], [0, -8], [10, 4]], '#fff', 6); }
    if (e.kind === 'swirl') { c.translate(slotX(0), FLOOR - DH / 2); for (const o of [0, Math.PI]) { c.beginPath(); c.arc(0, 0, 212, o - 1 - u * 5, o + .3 - u * 5); c.strokeStyle = '#fff'; c.globalAlpha = 1 - u; c.lineWidth = 12; c.lineCap = 'round'; c.stroke(); } }
    if (e.kind === 'sparkle') for (let k = 0; k < 7; k++) { const a = (k * 51 - 160) * RAD, r = 150 + 130 * E.out(u), z = 17 * Math.sin(Math.PI * cl(u * 1.1)); c.save(); c.translate(slotX(0) + Math.cos(a) * r * .8, FLOOR - 200 + Math.sin(a) * r); c.beginPath(); for (let j = 0; j < 8; j++) { const q = j * Math.PI / 4, R = j % 2 ? z * .35 : z; c.lineTo(Math.cos(q) * R, Math.sin(q) * R); } c.closePath(); c.fillStyle = k % 2 ? YEL : '#fff'; c.fill(); c.restore(); }
    if (e.kind === 'bagdrop') { const y = Math.min(0, -90 + 1600 * (u * e.d) ** 2); c.globalAlpha = 1 - E.in(cl((u - .75) / .25)); bag(e.x, FLOOR - 62 + y); }
    c.restore();
  }
}
function zs(s) {
  s.zz ? s.zzT += 1 / 60 : 0; if (!s.zz) { s.zzT = 0; return; }
  const h = s.hd || [HOME, 700];
  for (let k = 0; k < 3; k++) { const q = ((s.t * .5 + k / 3) % 1); if (s.t > 1 && s.zzT < q * 2) continue; c.save(); c.globalAlpha = Math.sin(Math.PI * q) * .95; c.translate(h[0] + 46 + 46 * q + 12 * Math.sin(q * 7), h[1] - 78 - 190 * q); c.rotate(-.12); c.font = `900 ${28 + 44 * q}px "Liberation Sans"`; c.fillStyle = '#c9d2ff'; c.fillText('z', 0, 0); c.restore(); }
}
function clockIcon(s) {
  const T = s.t, r = s.ring; c.save(); c.translate(SW / 2, 172); if (r) { c.rotate(Math.sin(T * 90) * .13); c.translate(0, -8 * Math.abs(Math.sin(T * 60))); }
  const st = '#f2f4ff'; c.strokeStyle = st; c.lineCap = 'round';
  for (const k of [-1, 1]) { c.save(); c.rotate(k * .62); c.beginPath(); c.arc(0, -78, 24, Math.PI, 0); c.closePath(); c.fillStyle = r ? s.colNow : st; c.fill(); c.restore(); line([[k * 40, 52], [k * 54, 72]], st, 10); }
  c.beginPath(); c.arc(0, 0, 66, 0, 7); c.fillStyle = '#0d1430'; c.fill(); c.strokeStyle = st; c.lineWidth = 10; c.stroke();
  
  const a = s.hm / 60 * 2 * Math.PI, b = s.hm / 720 * 2 * Math.PI; line([[0, 0], [Math.sin(b) * 26, -Math.cos(b) * 26]], st, 10); line([[0, 0], [Math.sin(a) * 42, -Math.cos(a) * 42]], s.colNow, 8); c.restore();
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
  c.save(); c.translate(0, cl(s.cam, -26, 26)); if (s.ring) c.translate(Math.sin(s.t * 88) * 2.5, 0);
  c.fillStyle = blend('#161e46', '#27407f', k); c.fillRect(-20, FLOOR, SW + 60, 600); c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(-20, FLOOR, SW + 60, 3);
  clockIcon(s); const front = s.x < 660; if (front) digits(s); else if (s.grow <= 1.02) digits(s);
  if (!front && s.grow > 1.02) digits(s);
  effects({...s, fx: s.fx.filter(e => ['dust', 'puff', 'bagdrop'].includes(e.kind)), hd: s.hd, t: s.t}); spark(s); zs(s);
  effects({...s, fx: s.fx.filter(e => !['dust', 'puff', 'bagdrop'].includes(e.kind)), hd: s.hd, t: s.t});
  // caption
  c.font = '700 60px "Liberation Sans"'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; const parts = [['SPARK ', '#fff'], ['vs. ', TEAL], [s.text, s.colNow]]; let x = SW / 2 - 214; for (const [t, col] of parts) { c.fillStyle = col; c.fillText(t, x, FLOOR + 118); x += c.measureText(t).width; }
  c.restore();
  // the editor
  if (s.tool > .01) {
    c.save(); c.globalAlpha = s.tool; c.translate(0, -60 * (1 - s.tool)); c.fillStyle = '#26262a'; c.fillRect(-20, -30, SW + 60, 88); c.fillStyle = '#f0f0f3'; c.font = '26px "Liberation Sans"'; c.fillText('‹', 18, 38); c.fillText('SPARK vs. 6:00', 46, 38); c.fillStyle = '#8a8a92'; c.font = '17px "Liberation Mono"'; c.fillText('1080 × 1920', 262, 37);
    [0, 1, 2, 3].forEach(i => { const X = SW - 194 + i * 46; c.fillStyle = i === 1 ? '#ff453a' : '#3a3a40'; c.beginPath(); c.roundRect(X, 13, 33, 33, 8); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); if (i === 0) c.arc(X + 16, 30, 7, 3, 6.8); if (i === 1) { c.moveTo(X + 10, 36); c.lineTo(X + 23, 23); } if (i === 2) c.arc(X + 16, 30, 7, 0, 7); if (i === 3) c.rect(X + 10, 23, 13, 13); c.stroke(); }); c.restore();
  }
  const G = s.grow, bx = v => 361 + (v - 361) * G, by = v => FLOOR - 6 + (v - FLOOR + 6) * G;
  const B = [bx(20), by(FLOOR - DH - 14), bx(698), by(FLOOR + 6)];
  if (s.box) { c.strokeStyle = '#fff'; c.lineWidth = 3.5; c.strokeRect(B[0], B[1], B[2] - B[0], B[3] - B[1]); for (const i of [0, .5, 1]) for (const j of [0, .5, 1]) if (i !== .5 || j !== .5) { const X = mix(B[0], B[2], i), Y = mix(B[1], B[3], j), hot = i === 1 && j === 0; c.fillStyle = hot ? '#ff453a' : '#fff'; c.fillRect(X - 9, Y - 9, 18, 18); c.strokeStyle = hot ? '#fff' : TEAL; c.lineWidth = 3; c.strokeRect(X - 9, Y - 9, 18, 18); } }
  // glass
  const gl = c.createLinearGradient(0, 0, SW * .75, SH * .55); gl.addColorStop(0, 'rgba(255,255,255,.17)'); gl.addColorStop(.55, 'rgba(255,255,255,.03)'); gl.addColorStop(.56, 'rgba(255,255,255,0)'); c.fillStyle = gl; c.fillRect(-20, -20, SW + 60, SH + 60);
  c.restore(); c.restore();
  // the pencil: on the handle, lets go, lies down
  const hold = toPage(Math.min(B[2], SW - 12), B[1]), rest = [262, 178, -5.6 * RAD];
  if (s.box) { s.hold = hold; pencil(hold[0], hold[1], -36 * RAD); }
  else { const u = E.io(cl((s.t - C.drop - .12) / (C.lay - C.drop - .12))), v = E.out(cl((s.t - C.drop) / .12)); const h = s.hold || hold; pencil(mix(h[0] + 26 * v, rest[0], u), mix(h[1] - 30 * v, rest[1], u) - 60 * Math.sin(Math.PI * u), mix(-36 * RAD, rest[2], u), 1 + .8 * Math.sin(Math.PI * u) * 1 - .55 * u); }
}
