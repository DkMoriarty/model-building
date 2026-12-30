// SPARK vs. CODING: me and you. A black void, a blinking caret, real Python, and bodies with weight.
let c; const W = 1080, H = 1920, RAD = Math.PI / 180, mix = (a, b, u) => a + (b - a) * u, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const E = {lin: u => u, io: u => u < .5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2, out: u => 1 - (1 - u) ** 3, in: u => u ** 3, sin: u => .5 - .5 * Math.cos(Math.PI * u), back: u => 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2};
const rnd = (a, b = 0) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
const speed = (C, t) => { const w = C.slow.find(w => t >= w.a - 1e-9 && t < w.b - 1e-9); return C.rate * (w ? mix(1, w.k, Math.min(1, Math.max(0, (t - w.a) / .03))) : 1); };
const clock = C => { const q = [0]; while (q[q.length - 1] < C.end) q.push(q[q.length - 1] + speed(C, q[q.length - 1]) / 60); q.pop(); return q; };
const frames = C => clock(C).length;
const TEAL = '#25d0bd', CORAL = '#ff7657', PALE = '#c9ced6';
// ---------------------------------------------------------------- a body. Hands are measured from the neck, feet from the spot it stands on, y is up
const LEN = {th: 74, sh: 74, to: 88, ua: 50, fa: 50, hd: 38, hr: 31, w: 17};
const POSE = {
  stand: {hy: 145, lean: 2, cv: 5, hd: 0, lhx: -12, lhy: -92, rhx: 16, rhy: -92, lfx: -16, lfh: 0, rfx: 20, rfh: 0},
  slump: {hy: 141, lean: 14, cv: 20, hd: 34, lhx: 6, lhy: -96, rhx: 22, rhy: -94, lfx: -18, lfh: 0, rfx: 18, rfh: 0},
  look: {hy: 146, lean: -5, cv: -4, hd: -20, lhx: -14, lhy: -92, rhx: 12, rhy: -92, lfx: -20, lfh: 0, rfx: 20, rfh: 0},
  think: {hy: 143, lean: 6, cv: 12, hd: 14, lhx: 40, lhy: -44, rhx: 36, rhy: 10, lfx: -20, lfh: 0, rfx: 22, rfh: 0},
  lean: {hy: 128, lean: 44, cv: 14, hd: -6, lhx: -4, lhy: -84, rhx: 24, rhy: -84, lfx: -34, lfh: 0, rfx: 20, rfh: 0},
  kneel: {hy: 76, lean: 26, cv: 16, hd: 14, lhx: 60, lhy: -80, rhx: 80, rhy: -78, lfx: -76, lfh: 6, rfx: 34, rfh: 0},
  heels: {hy: 46, lean: 6, cv: 12, hd: 4, lhx: 34, lhy: -82, rhx: 46, rhy: -78, lfx: -14, lfh: 6, rfx: -5, rfh: 6},
  heelsup: {hy: 48, lean: -10, cv: -4, hd: -18, lhx: 30, lhy: -78, rhx: 40, rhy: -74, lfx: -14, lfh: 6, rfx: -5, rfh: 6},
  sit: {hy: 12, lean: -8, cv: 16, hd: 12, lhx: 62, lhy: -46, rhx: 72, rhy: -44, lfx: 84, lfh: 0, rfx: 104, rfh: 0},
  sulk: {hy: 12, lean: 18, cv: 26, hd: 34, lhx: 60, lhy: -52, rhx: 70, rhy: -50, lfx: 72, lfh: 0, rfx: 92, rfh: 0},
  recline: {hy: 12, lean: -42, cv: 6, hd: 6, lhx: -44, lhy: -72, rhx: -30, rhy: -76, lfx: 92, lfh: 0, rfx: 124, rfh: 0},
  carry: {hy: 144, lean: 4, cv: 9, hd: 18, lhx: 48, lhy: -56, rhx: 62, rhy: -54, lfx: -18, lfh: 0, rfx: 22, rfh: 0},
  carrywide: {hy: 132, lean: 10, cv: 12, hd: 16, lhx: 52, lhy: -56, rhx: 66, rhy: -54, lfx: -46, lfh: 0, rfx: 44, rfh: 0},
  hide: {hy: 142, lean: 0, cv: 0, hd: -6, lhx: -48, lhy: -56, rhx: -36, rhy: -58, lfx: -14, lfh: 0, rfx: 30, rfh: 0},
  hands: {hy: 143, lean: 8, cv: 10, hd: 26, lhx: 48, lhy: -34, rhx: 58, rhy: -26, lfx: -20, lfh: 0, rfx: 20, rfh: 0},
  pat: {hy: 143, lean: 4, cv: 8, hd: 20, lhx: 10, lhy: -40, rhx: 18, rhy: -66, lfx: -20, lfh: 0, rfx: 20, rfh: 0},
  shock: {hy: 126, lean: -20, cv: -10, hd: -10, lhx: -70, lhy: 38, rhx: 78, rhy: 34, lfx: -46, lfh: 0, rfx: 42, rfh: 0},
  wave: {hy: 146, lean: -3, cv: 0, hd: -4, lhx: -14, lhy: -92, rhx: 48, rhy: 72, lfx: -18, lfh: 0, rfx: 20, rfh: 0},
  wave2: {hy: 146, lean: -3, cv: 0, hd: -4, lhx: -14, lhy: -92, rhx: 82, rhy: 46, lfx: -18, lfh: 0, rfx: 20, rfh: 0},
  reach: {hy: 144, lean: 9, cv: 4, hd: 2, lhx: -22, lhy: -88, rhx: 96, rhy: 12, lfx: -26, lfh: 0, rfx: 24, rfh: 0},
  five0: {hy: 130, lean: -14, cv: -6, hd: -4, lhx: -20, lhy: -86, rhx: -40, rhy: 74, lfx: -34, lfh: 0, rfx: 26, rfh: 0},
  five: {hy: 148, lean: 12, cv: 2, hd: 0, lhx: -46, lhy: -66, rhx: 78, rhy: 58, lfx: -40, lfh: 6, rfx: 26, rfh: 0},
  laugh: {hy: 124, lean: 40, cv: 20, hd: 18, lhx: 4, lhy: -72, rhx: 16, rhy: -66, lfx: -26, lfh: 0, rfx: 24, rfh: 0},
  laughback: {hy: 136, lean: -22, cv: -12, hd: -20, lhx: 34, lhy: -66, rhx: 30, rhy: -72, lfx: -30, lfh: 0, rfx: 28, rfh: 0},
  flex: {hy: 142, lean: -8, cv: -8, hd: -10, lhx: -60, lhy: 46, rhx: 62, rhy: 46, lfx: -40, lfh: 0, rfx: 40, rfh: 0},
  finger: {hy: 92, lean: 62, cv: 18, hd: 10, lhx: -10, lhy: -66, rhx: 40, rhy: -90, lfx: -40, lfh: 0, rfx: 34, rfh: 0},
  tug: {hy: 112, lean: -36, cv: -6, hd: 12, lhx: 84, lhy: -44, rhx: 92, rhy: -36, lfx: -20, lfh: 0, rfx: 66, rfh: 0},
  wind: {hy: 124, lean: -14, cv: -4, hd: 6, lhx: 44, lhy: -6, rhx: -48, rhy: -20, lfx: -44, lfh: 0, rfx: 34, rfh: 0},
  punch: {hy: 122, lean: 26, cv: 0, hd: -6, lhx: -24, lhy: -26, rhx: 99, rhy: 4, lfx: -70, lfh: 0, rfx: 52, rfh: 0},
  wind2: {hy: 132, lean: 8, cv: 4, hd: 6, lhx: 38, lhy: 4, rhx: -20, rhy: 6, lfx: -34, lfh: 0, rfx: 24, rfh: 30},
  kick: {hy: 140, lean: -38, cv: -4, hd: 18, lhx: -52, lhy: -20, rhx: 44, rhy: 16, lfx: -8, lfh: 0, rfx: 136, rfh: 120},
  upper: {hy: 150, lean: -8, cv: -8, hd: -14, lhx: -40, lhy: -40, rhx: 52, rhy: 78, lfx: -30, lfh: 8, rfx: 24, rfh: 0},
  duck: {hy: 62, lean: 40, cv: 18, hd: 10, lhx: 28, lhy: 34, rhx: 40, rhy: 30, lfx: -30, lfh: 0, rfx: 36, rfh: 0},
  guard: {hy: 132, lean: 8, cv: 8, hd: 4, lhx: 46, lhy: -4, rhx: 36, rhy: -14, lfx: -38, lfh: 0, rfx: 36, rfh: 0},
  cup: {hy: 100, lean: 30, cv: 14, hd: -4, lhx: 44, lhy: -70, rhx: 54, rhy: -72, lfx: -36, lfh: 0, rfx: 40, rfh: 0},
  heave: {hy: 150, lean: -12, cv: -8, hd: -26, lhx: 34, lhy: 88, rhx: 46, rhy: 84, lfx: -28, lfh: 0, rfx: 26, rfh: 0},
  leap: {hy: 120, lean: 36, cv: -6, hd: -20, lhx: 70, lhy: 62, rhx: 88, rhy: 34, lfx: -110, lfh: 50, rfx: 60, rfh: 100},
  dive: {hy: 90, lean: 84, cv: -10, hd: -20, lhx: 94, lhy: 10, rhx: 96, rhy: -8, lfx: -138, lfh: 96, rfx: -128, rfh: 60},
  prone: {hy: 20, lean: 74, cv: -16, hd: -40, lhx: 56, lhy: -24, rhx: 74, rhy: -24, lfx: -132, lfh: 6, rfx: -120, rfh: 6, },
  bye: {hy: 143, lean: 2, cv: 8, hd: 14, lhx: -10, lhy: -92, rhx: 52, rhy: -4, lfx: -14, lfh: 0, rfx: 18, rfh: 0},
  hug: {hy: 142, lean: 14, cv: 10, hd: 20, lhx: 66, lhy: -8, rhx: 62, rhy: -34, lfx: -26, lfh: 0, rfx: 18, rfh: 0},
  bench: {hy: 8, lean: -4, cv: 8, hd: 4, lhx: -34, lhy: -82, rhx: 32, rhy: -82, lfx: 72, lfh: -66, rfx: 84, rfh: -70},
  arm: {hy: 146, lean: 2, cv: 4, hd: 4, lhx: -14, lhy: -90, rhx: 74, rhy: -2, lfx: -16, lfh: 0, rfx: 20, rfh: 0},
};
const KEYS = ['hy', 'lean', 'cv', 'hd', 'lhx', 'lhy', 'rhx', 'rhy', 'lfx', 'lfh', 'rfx', 'rfh', 'lk', 'rk'], FREQ = {hy: 3.4, lean: 3.0, cv: 2.4, hd: 2.5, lhx: 3.1, lhy: 2.8, rhx: 3.3, rhy: 3.0, lfx: 4.4, lfh: 5, rfx: 4.0, rfh: 4.6, lk: 4, rk: 4};
const ik = (a, b, l1, l2, s) => { let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1e-3; const m = l1 + l2 - .5; if (d > m) { b[0] = a[0] + dx * m / d; b[1] = a[1] + dy * m / d; dx = b[0] - a[0]; dy = b[1] - a[1]; d = m; } const q = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - q * q)) * s; return [a[0] + dx * q / d - dy * h / d, a[1] + dy * q / d + dx * h / d]; };
const BONES = [[0, 1, 'to'], [1, 2, 'hd'], [1, 3, 'ua'], [3, 4, 'fa'], [1, 5, 'ua'], [5, 6, 'fa'], [0, 7, 'th'], [7, 8, 'sh'], [0, 9, 'th'], [9, 10, 'sh']], SOFT = [[0, 2, 100, 126, .5], [1, 7, 58, 170, .3], [1, 9, 58, 170, .3], [1, 4, 34, 101, .3], [1, 6, 34, 101, .3], [0, 8, 56, 149, .3], [0, 10, 56, 149, .3], [7, 9, 16, 150, .2]];
// points: 0 hip 1 neck 2 head 3 elbow 4 hand 5 elbow 6 hand 7 knee 8 foot 9 knee 10 foot, in the world, y down
function posed(f, t) {
  const v = f.v, S = f.S, d = f.d, g = f.gw, ph = f.ph, run = f.kind === 'run', q = {...v};
  if (g > .001) {
    const A = run ? 84 : 46, Hh = run ? 74 : 24, st = run ? .42 : .56, leg = p => { p = ((p % 1) + 1) % 1; if (p < st) return [A * (1 - 2 * p / st), 0]; const u = (p - st) / (1 - st); return [-A + 2 * A * E.sin(u), Hh * Math.sin(Math.PI * u ** .72)]; };
    const a = leg(ph), b = leg(ph + .5), sw = Math.cos(ph * 2 * Math.PI), off = run ? 6 : 0; q.lfx = mix(v.lfx, a[0] + off, g); q.lfh = mix(v.lfh, a[1], g); q.rfx = mix(v.rfx, b[0] + off, g); q.rfh = mix(v.rfh, b[1], g);
    q.hy = mix(v.hy, (run ? 134 : 142) + (run ? 11 : 5) * Math.sin(ph * 4 * Math.PI + (run ? 2.4 : 2)), g); q.lk = mix(v.lk, 1, g); q.rk = mix(v.rk, 1, g);
    if (!f.arms) { const k = run ? 62 : 34; q.lhx = mix(v.lhx, 6 - k * sw, g); q.lhy = mix(v.lhy, run ? -46 - 20 * sw : -88 + 6 * Math.abs(sw), g); q.rhx = mix(v.rhx, 6 + k * sw, g); q.rhy = mix(v.rhy, run ? -46 + 20 * sw : -88 + 6 * Math.abs(sw), g); q.lean = mix(v.lean, run ? 24 : 7, g); q.cv = mix(v.cv, run ? 2 : 5, g); q.hd = mix(v.hd, run ? -8 : 2, g); }
  }
  const br = Math.sin(t * 2 * Math.PI * .36 + f.id * 2) * (1 - g), hip = [f.hx, q.hy + 1.2 * br], a = q.lean * RAD, neck = [hip[0] + LEN.to * Math.sin(a), hip[1] + LEN.to * Math.cos(a) + br], ha = (q.lean * .55 + q.hd) * RAD, head = [neck[0] + LEN.hd * Math.sin(ha), neck[1] + LEN.hd * Math.cos(ha)];
  const lh = [neck[0] + q.lhx, neck[1] + q.lhy], rh = [neck[0] + q.rhx, neck[1] + q.rhy + 1.5 * br], lf = [q.lfx, q.lfh], rf = [q.rfx, q.rfh], le = ik(neck, lh, LEN.ua, LEN.fa, mix(-1, 1, cl(q.lhy / 30) * cl(-q.lhx / 30))), re = ik(neck, rh, LEN.ua, LEN.fa, -1), lk = ik(hip, lf, LEN.th, LEN.sh, cl(q.lk, -1, 1)), rk = ik(hip, rf, LEN.th, LEN.sh, cl(q.rk, -1, 1));
  const rot = f.rot * RAD, cs = Math.cos(rot), sn = Math.sin(rot);
  const out = [hip, neck, head, le, lh, re, rh, lk, lf, rk, rf].map(p => { let x = p[0], y = p[1]; if (rot) { const dx = x - hip[0], dy = y - hip[1]; x = hip[0] + dx * cs + dy * sn; y = hip[1] - dx * sn + dy * cs; } return [f.x + x * d * S, -(f.y + y * S)]; }); out.cv = q.cv * d; return out;
}
const joints = (f, t) => { if (!f.rag) return posed(f, t); if (f.mixD) { const u = E.sin(cl((t - f.mixT) / f.mixD)), b = posed(f, t), a = f.rag, S = f.S, m = i => [mix(a[i].x, b[i][0], u), mix(a[i].y, b[i][1], u)], fit = (p, q, l) => { const dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || 1; return [p[0] + dx * l / d, p[1] + dy * l / d]; }, o = []; o[0] = m(0); o[1] = fit(o[0], m(1), LEN.to * S); o[2] = fit(o[1], m(2), LEN.hd * S); for (const [r, k, e, l1, l2] of [[1, 3, 4, 'ua', 'fa'], [1, 5, 6, 'ua', 'fa'], [0, 7, 8, 'th', 'sh'], [0, 9, 10, 'th', 'sh']]) { o[k] = fit(o[r], m(k), LEN[l1] * S); o[e] = fit(o[k], m(e), LEN[l2] * S); } o.cv = mix(0, b.cv, u); return o; } const o = f.rag.map(p => [p.x, p.y]); o.cv = 0; return o; };
function limp(f, vx, vy, spin = 0, t = 0) { const j = joints(f, t); f.rag = j.map((p, i) => { const dx = p[0] - j[0][0], dy = p[1] - j[0][1]; return {x: p[0], y: p[1], vx: vx - spin * dy + (rnd(f.id * 13 + i, 3) - .5) * 160, vy: vy + spin * dx + (rnd(f.id * 17 + i, 5) - .5) * 160}; }); f.mixD = 0; f.gw = 0; f.going = null; f.air = 1; }
function ragStep(f, dt, s) {
  const N = 4, h = dt / N, P = f.rag, S = f.S, G = f.g ?? 3000; let hit = 0; if (!dt) return;
  for (let n = 0; n < N; n++) { const o = P.map(p => [p.x, p.y]); for (const p of P) { p.vy += G * h; p.vx *= 1 - .25 * h; p.x += p.vx * h; p.y += p.vy * h; }
    for (let k = 0; k < 5; k++) { for (const [a, b, l] of BONES) { const A = P[a], B = P[b], dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 1, e = (d - LEN[l] * S) / d / 2; A.x += dx * e; A.y += dy * e; B.x -= dx * e; B.y -= dy * e; }
      for (const [a, b, lo, hi, q] of SOFT) { const A = P[a], B = P[b], dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 1, L = cl(d, lo * S, hi * S), e = (d - L) / d / 2 * q; A.x += dx * e; A.y += dy * e; B.x -= dx * e; B.y -= dy * e; }
      P.forEach((p, i) => { const r = (i === 2 ? LEN.hr : i ? 7 : 10) * S; if (p.y > -r) { if (o[i][1] < -r - .5 && p.vy > hit) hit = p.vy; p.y = -r; const fr = i === 8 || i === 10 ? .1 : .05; p.x = mix(p.x, o[i][0], fr); } }); }
    P.forEach((p, i) => { p.vx = (p.x - o[i][0]) / h; p.vy = (p.y - o[i][1]) / h; const r = (i === 2 ? LEN.hr : i ? 7 : 10) * S; if (p.y > -r - .5) { if (p.vy > -60) p.vy = -hit * .1; p.vx *= .97; } p.vx = cl(p.vx, -5000, 5000); p.vy = cl(p.vy, -6000, 6000); }); }
  if (hit > 500 && s.t - (f.lastHit ?? -9) > .16) { f.lastHit = s.t; s.snd('thud', +cl(hit / 2200, .12, 1).toFixed(2), f.crowd ? 1 : 0); if (hit > 900) s.puff(P[0].x, hit * .02 * S); }
}
// ================================================================ the story
const CX = -330, CY = -640, FS = 64, CH = 32, LH = 80, LAPX = 40, HOME = -72, BLINK = .9;
const words = 'while True del import for in'.split(' ');
function makeSim(C) {
  const s = {t: 0, fr: -1, log: [], cr: [], figs: [], code: {txt: '', run: -9, err: -1e9, name: '', sel: -9, lines: null, at: -9, cx: CX}, ty: [], kp: 0, cam: {x: 0, y: -330, z: 1.12 * 1.27}, ct: {x: 0, y: -330, z: 1.12, k: 6}, qk: 0, qkv: 0, fx: [], frozen: 0, tw: new Map(), word: null, shut: 0, mob: 1500, brains: 0,
    lap: {x: LAPX, y: 0, r: 0, vx: 0, vy: 0, vr: 0, d: 1, by: null, on: 1, tilt: 0, tv: 0, free: 0}};
  const ev = [], later = [], ids = new Map(), {code, lap} = s; let N = 0;
  const at = (t, f) => ev.push({t, f}), at2 = (dt, f) => later.push({t: s.t + dt, f}), id = q => { if (!ids.has(q)) ids.set(q, ids.size); return ids.get(q); };
  const tw = (q, n, to, d, e = E.io) => s.tw.set(id(q) + ':' + n, {o: q, k: n, a: q[n], b: to, t0: s.t, d: Math.max(d, .001), e});
  s.snd = (...a) => s.log.push([+s.t.toFixed(4), ...a]); const snd = s.snd; s.puff = (x, m) => { s.qkv += Math.min(26, m) * 18; };
  const fig = (o = {}) => { const v = {...POSE.stand, lk: 1, rk: 1}, f = {id: N++, x: 0, y: 0, d: 1, S: 1, rot: 0, hx: 0, col: TEAL, on: 1, al: 1, v, vv: Object.fromEntries(KEYS.map(k => [k, 0])), tg: {...v}, q: 1, ph: 0, gw: 0, kind: 'walk', rag: null, tuft: 0, tuftv: 0, ...o}; return f; };
  const me = s.me = fig({x: -780, tail: 1}), you = s.you = fig({col: CORAL, on: 0, tail: 2}); s.figs = [me, you];
  const pose = (f, n, q = 1, more = {}) => { f.q = q; f.pn = n; f.tg = {lk: 1, rk: 1, ...POSE[n], ...more}; };
  const snap = (f, n) => { pose(f, n); Object.assign(f.v, f.tg); KEYS.forEach(k => f.vv[k] = 0); };
  const go = (f, x, d, kind = 'walk', e = E.lin) => { f.kind = kind; f.going = {a: f.x, b: x, t0: s.t, d, e}; f.d = x > f.x ? 1 : -1; };
  const hop = (f, h, d) => { f.hop = {t0: s.t, h, d}; snd('hop'); at2(d, () => { snd('step', .7); f.vv.hy -= 260; }); };
  const fling = (f, vx, vy, spin = 0) => { limp(f, vx, vy, spin, s.t); f.rot = 0; };
  const up = (f, n, d = .45, x) => { if (!f.rag) return; const dx = x ?? f.rag[0].x; f.x = dx; f.y = 0; f.hop = null; snap(f, n); f.mixT = s.t; f.mixD = d; f.rag.forEach(p => p.vx = p.vy = 0); snd('cloth'); };
  const T = (t, txt, per = .065, who = null) => at(t, () => { const a0 = code.txt; let a = a0, i = 0, q = s.t; while (i < a.length && i < txt.length && a[i] === txt[i]) i++; s.ty = []; s.typist = who || me; code.err = -1e9; while (a.length > i) { a = a.slice(0, -1); s.ty.push({t: q, a}); q += .018; } for (; i < txt.length; i++) { a += txt[i]; s.ty.push({t: q, a, k: 1}); q += per * (.7 + .7 * rnd(i, txt.length)) * (txt[i] === '\n' ? 2 : 1); } });
  const run = f => { code.run = s.t; snd('run'); lap.tv += 9; s.qkv += 60; if (f) f(); }, Rn = (t, f) => at(t, () => run(f));
  const box = (f, d, o = {}) => { f.box = {t0: s.t, d, ...o}; };
  const cam = (t, x, y, z, k = 6) => at(t, () => { s.ct = {x, y, z, k, fol: null}; }), follow = (t, f, z, k = 9, ox = 0) => at(t, () => { s.ct = {...s.ct, fol: f, z, k, ox}; });
  const quake = v => { s.qkv += v; }, flash = (x, y, r = 90) => s.fx.push({x, y, r, t0: s.t, d: .22});
  const P = (t, f, n, q, more) => at(t, () => pose(f, n, q, more)), turn = (t, f, d) => at(t, () => { f.d = d; });
  // ------------------------------------------------ somebody walks in
  at(.35, () => { go(me, HOME - 40, 2.0); }); P(2.35, me, 'lean', .8); at(2.4, () => snd('hm', 0)); P(3.0, me, 'look', .8); P(3.55, me, 'think', .8); at(3.6, () => snd('hm', 1));
  at(4.15, () => { me.x = HOME; pose(me, 'kneel', 1); snd('cloth'); }); cam(4.2, -10, -360, 1.2, 3);
  T(4.6, 'me', .16); Rn(5.25, () => { box(me, 1.0); snd('select'); }); P(5.3, me, 'shock', 1.5); cam(5.3, -40, -330, 1.35, 4);
  P(5.85, me, 'hands', .9); P(6.3, me, 'hands', 1, {hd: 34, lhx: 60, lhy: -14, rhx: 40, rhy: -46}); P(6.7, me, 'pat', 1.2); at(6.75, () => snd('pat')); P(6.95, me, 'pat', 1.2, {rhx: 26, rhy: -30}); at(7.0, () => snd('pat'));
  P(7.3, me, 'look', 1.1); at(7.4, () => { snd('idea'); hop(me, 34, .26); }); P(7.7, me, 'kneel', 1.2); cam(7.7, 0, -360, 1.12, 4);
  // ------------------------------------------------ me is a variable
  T(7.95, 'me.x = 300', .06); P(8.75, me, 'heelsup', 1.2);
  Rn(9.0, () => { box(me, .35); fling(me, 1250, -420, 3); snd('yank'); }); follow(9.05, me, .95, 5, -60);
  at(9.95, () => { up(me, 'heels', .5); me.d = -1; }); at(10.4, () => { s.ct = {x: me.x - 160, y: -300, z: .95, k: 3}; }); P(10.55, me, 'stand', 1); P(10.95, me, 'laughback', 1); at(11.05, () => snd('laugh', 0, 3));
  at(11.5, () => { go(me, HOME, .95, 'run'); snd('run2', .95); }); cam(11.6, -10, -360, 1.12, 4); at(12.45, () => { me.d = 1; pose(me, 'kneel', 1.3); });
  T(12.6, 'me.y = 900', .055); P(13.35, me, 'heelsup', 1); at(13.4, () => snd('hm', 1));
  Rn(13.75, () => { box(me, .3); fling(me, -50, -2450, 1.6); snd('launch'); }); follow(13.8, me, .92, 10); at(14.55, () => snd('fall'));
  at(15.38, () => { s.ct.fol = null; s.ct = {x: 0, y: -330, z: 1.15, k: 9}; });
  at(16.2, () => { up(me, 'heels', .55, HOME); me.d = 1; }); P(16.8, me, 'heels', .8, {hd: 30, rhx: 20, rhy: 20}); at(16.9, () => snd('laugh', 0, 3)); P(17.2, me, 'kneel', 1.1);
  T(17.35, 'me.size = 3', .05);
  Rn(18.15, () => { pose(me, 'flex', 1.1); tw(me, 'S', 3, .7, E.back); tw(me, 'x', -440, .5); me.rag = null; snd('grow'); quake(500); }); cam(18.15, -140, -560, .62, 7);
  P(18.95, me, 'look', .9, {hd: 24}); P(19.35, me, 'finger', .8, {rhx: 76, rhy: -60}); at(19.75, () => { quake(260); snd('thud', .8, 0); }); T(19.78, 'me.size = 3jk#;p', .02);
  at(20.1, () => { run(); code.run = -9; code.err = s.t; code.name = 'SyntaxError'; snd('err'); quake(900); me.zap = s.t; pose(me, 'shock', 2.2); lap.tv += 22; });
  at(20.45, () => { tw(me, 'S', 1, .3, E.out); fling(me, 120, -700, -4); snd('shrink'); }); cam(20.5, -200, -330, 1.0, 4);
  // ------------------------------------------------ alone
  at(21.7, () => { up(me, 'sulk', .8, -330); me.d = 1; snd('sigh'); }); cam(21.7, -110, -290, 1.12, 1.6);
  P(23.0, me, 'sulk', .6, {hd: -14, lean: 4}); turn(23.6, me, -1); P(23.6, me, 'sulk', .6, {hd: 0, lean: 2}); P(24.3, me, 'sulk', .6); turn(24.3, me, 1); at(24.4, () => snd('sigh'));
  T(24.9, '', .02); P(25.2, me, 'sulk', 1.2, {hd: -22, lean: -4}); at(25.25, () => snd('idea')); at(25.5, () => { pose(me, 'stand', 1.3); go(me, HOME, .5, 'run'); snd('run2', .5); }); P(26.0, me, 'kneel', 1.3); cam(25.6, 0, -360, 1.12, 4);
  T(26.15, 'you = copy(me)', .075); P(27.3, me, 'heelsup', .8); at(27.35, () => snd('hush'));
  Rn(27.75, () => { lap.rum = 1; snd('rumble', .6); }); P(27.85, me, 'lean', 1.6, {hy: 90});
  const born = (f, vx, vy, d) => { f.on = 1; f.x = lap.x; f.y = 20; f.S = .25; snap(f, 'sulk'); fling(f, vx, vy, d); tw(f, 'S', 1, .22, E.out); snd('pop', f.crowd ? 1 : 0); lap.tv += 14; };
  at(28.35, () => { lap.rum = 0; born(you, 330, -1350, 5); quake(300); pose(me, 'shock', 1.8); fling(me, -330, -300, -2); }); cam(28.4, 90, -400, .85, 5);
  at(29.4, () => { up(me, 'heels', .4, -190); me.d = 1; }); P(29.8, me, 'stand', 1);
  at(30.0, () => { up(you, 'heels', .6); you.d = 1; }); P(30.55, you, 'stand', .8); P(30.9, you, 'hands', .9); turn(31.35, you, -1); P(31.35, you, 'stand', 1.4); at(31.4, () => snd('hm', 1)); P(31.4, me, 'lean', 1); at(31.45, () => { s.ct = {x: (me.x + you.x) / 2, y: -290, z: .92, k: 3}; });
  // ------------------------------------------------ the mirror
  P(31.9, me, 'wave', 1.3); P(32.05, you, 'wave', 1.3); for (let i = 0; i < 3; i++) { P(32.2 + i * .2, me, i % 2 ? 'wave' : 'wave2', 1.8); P(32.32 + i * .2, you, i % 2 ? 'wave' : 'wave2', 1.8); at(32.2 + i * .2, () => snd('tock', i)); }
  P(32.95, me, 'lean', 1.4); P(33.07, you, 'lean', 1.4); at(33.4, () => { pose(me, 'flex', 1.6); hop(me, 90, .4); }); at(33.52, () => { pose(you, 'flex', 1.6); hop(you, 90, .4); });
  at(34.05, () => { const m = (me.x + you.x) / 2; go(me, m - 88, .45, 'run'); go(you, m + 88, .45, 'run'); s.ct = {x: m, y: -310, z: 1.02, k: 5}; snd('run2', .45); });
  P(34.5, me, 'five0', 1.7); P(34.5, you, 'five0', 1.7); P(34.68, me, 'five', 2.6); P(34.68, you, 'five', 2.6); at(34.76, () => { flash((me.x + you.x) / 2, -300, 120); snd('five'); quake(260); });
  P(35.05, me, 'laugh', 1.1); P(35.1, you, 'laughback', 1.1); at(35.05, () => { snd('laugh', 0, 4); snd('laugh', 1, 4); me.gig = you.gig = 1; });
  // ------------------------------------------------ whoever holds the laptop
  at(35.7, () => { me.gig = 0; go(me, -100, .4); at2(.42, () => { me.d = 1; }); }); at(35.8, () => { you.gig = 0; go(you, 158, .3, 'run'); at2(.32, () => { you.d = -1; pose(you, 'kneel', 1.5); tw(lap, 'd', -1, .2); snd('cloth'); }); }); T(36.12, 'me.x = -400', .036, you); at(36.3, () => { me.gig = 0; pose(me, 'look', 1); me.d = 1; }); cam(36.1, 20, -350, 1.06, 5);
  Rn(36.8, () => { box(me, .3); fling(me, -1150, -480, -4); snd('yank'); }); P(36.95, you, 'laughback', 1.2, {hy: 60, lfx: -50, rfx: 40}); at(37.0, () => { snd('laugh', 1, 4); you.gig = 1; }); cam(36.85, -210, -320, .82, 5);
  at(37.75, () => { up(me, 'guard', .25); me.d = 1; }); at(38.0, () => { go(me, -40, .5, 'run'); snd('run2', .5); }); at(38.5, () => { pose(me, 'carry', 1.6); lap.by = me; lap.d = 1; snd('grab'); you.gig = 0; pose(you, 'stand', 1.5); you.d = -1; });
  T(38.62, 'you.y = 900', .035); cam(38.4, 60, -350, 1.06, 5); Rn(39.1, () => { box(you, .3); fling(you, 0, -2350, 1.5); snd('launch'); }); P(39.2, me, 'carry', 1, {hd: -44, lean: -12}); cam(39.2, 60, -640, .8, 4); at(39.5, () => snd('laugh', 0, 4)); at(39.95, () => snd('fall'));
  cam(40.5, 60, -300, 1.1, 8); at(41.15, () => { up(you, 'guard', .3, 180); you.d = -1; });
  at(41.55, () => { const m = 62; go(you, m + 88, .2, 'run'); go(me, m - 88, .2, 'run'); me.d = 1; you.d = -1; }); at(41.78, () => { me.d = 1; you.d = -1; pose(me, 'tug', 1.5); pose(you, 'tug', 1.5); lap.by = 'both'; snd('grab'); s.tug = s.t; snd('strain', 1.2); }); cam(41.7, 62, -330, 1.34, 4);
  T(41.95, 'while True:\n    copy(you)', .032); 
  at(43.05, () => { s.tug = 0; lap.by = null; Object.assign(lap, {free: 1, vx: -30, vy: -1500, vr: 9, r: 0, d: 1}); fling(me, -430, -330, -3); fling(you, 430, -330, 3); snd('slip'); }); cam(43.1, 40, -400, .8, 6);
  at(44.0, () => { lap.free = 0; Object.assign(lap, {x: LAPX, y: 0, r: 0, tv: 16}); snd('clack'); }); at(43.85, () => { up(me, 'heels', .35); me.d = 1; up(you, 'heels', .35); you.d = -1; });
  Rn(44.05); at(44.2, () => { lap.rum = 1; snd('rumble', 1); }); P(44.35, me, 'heels', 1, {lean: 20}); P(44.35, you, 'heels', 1, {lean: 20});
  // ------------------------------------------------ while True
  const X = 1500, T0 = 44.75, F = 78; for (let i = 0; i < F; i++) at(T0 + 7.0 * (i / F) ** .56, () => { const f = fig({col: PALE, crowd: 1, k: i}); s.cr.push(f); const wild = Math.min(1, i / 12); born(f, (rnd(i, 1) - (i < 3 ? i === 1 ? 0 : 1 : .34)) * (500 + 900 * wild), -900 - 1300 * wild * (.4 + .6 * rnd(i, 2)), (rnd(i, 3) - .5) * 14); f.wake = s.t + 1.0 + .5 * rnd(i, 4) + .5 * wild; });
  P(44.95, me, 'shock', 1.6, {hy: 70}); P(45.0, you, 'shock', 1.6, {hy: 70}); at(45.35, () => { pose(me, 'stand', 1.4); pose(you, 'stand', 1.4); }); cam(44.9, 50, -440, .72, 4); P(45.8, me, 'lean', 1.2); P(45.85, you, 'look', 1.2, {hd: -30}); cam(45.9, 120, -720, .56, 2.4);
  at(46.55, () => { s.brains = 1; me.d = 1; go(me, X - 62, 2.0, 'run'); go(you, X + 62, 1.75, 'run'); snd('run2', 1.9); snd('chase'); }); at(46.6, () => { s.ct = {fol: me, z: .62, k: 4, ox: -40, oy: -330}; }); at(48.35, () => { you.d = 1; });
  at(48.6, () => { me.d = -1; you.d = 1; pose(me, 'guard', 1.6); pose(you, 'guard', 1.6); }); cam(48.55, X, -300, .84, 5);
  // back to back
  const foe = (t, h, sd, mv, vx, vy) => { const f = fig({col: PALE, crowd: 1, foe: 1, k: Math.round(t * 100)}); at(t - .55, () => { s.cr.push(f); f.x = h.x + sd * 620; pose(f, 'guard'); go(f, h.x + sd * 100, .5, 'run'); }); at(t - .13, () => { h.d = sd; pose(h, mv === 'kick' ? 'wind2' : 'wind', 2.2); }); at(t - .04, () => pose(h, mv, 3.4)); at(t, () => { f.d = -sd; fling(f, sd * vx, -vy, sd * (6 + 6 * rnd(t))); flash(h.x + sd * 100, -(mv === 'kick' ? 250 : mv === 'upper' ? 290 : 210), 110); snd('hit', mv === 'kick' ? 1 : 0); quake(340); f.wake = 1e9; }); };
  foe(49.15, me, -1, 'punch', 1500, 500); foe(49.4, you, 1, 'kick', 1700, 700); foe(49.72, me, -1, 'kick', 1700, 800); foe(49.92, you, 1, 'punch', 1500, 500); foe(50.2, me, -1, 'upper', 500, 2000); foe(50.36, you, 1, 'upper', 500, 2000);
  at(50.5, () => { me.d = 1; you.d = -1; }); foe(50.78, me, 1, 'kick', 1600, 900); foe(50.96, you, -1, 'kick', 1600, 900);
  // the way back
  at(51.15, () => { me.d = -1; you.d = -1; pose(me, 'guard', 1.4); pose(you, 'lean', 1.4); }); at(51.25, () => { you.d = 1; pose(you, 'cup', 1.6); go(me, X + 190, .3, 'run'); }); at(51.58, () => { me.d = -1; go(me, X + 105, .22, 'run'); }); cam(51.3, X - 120, -380, .74, 4);
  at(51.78, () => { pose(me, 'duck', 2.4, {hy: 80}); me.y = 40; }); at(51.92, () => { pose(you, 'heave', 2.6); pose(me, 'leap', 1.6); me.going = null; me.arc = {t0: s.t, d: 1.35, x0: me.x, x1: LAPX + 190, h: 1150}; snd('launch'); quake(300); }); at(51.95, () => { s.ct = {fol: me, z: .56, k: 5, ox: 0, oy: 120}; });
  P(52.75, me, 'dive', 1); at(53.27, () => { snap(me, 'prone'); me.y = 0; snd('thud', 1, 0); quake(700); s.ct = {x: 60, y: -400, z: .72, k: 8}; });
  at(53.42, () => { s.frozen = 1; lap.rum = 0; code.err = s.t; code.name = 'KeyboardInterrupt'; snd('stop'); quake(900); lap.tv += 16; s.brains = 0; });
  at(54.15, () => { pose(me, 'prone', .8, {hd: -60}); }); cam(54.1, 60, -640, .5, 2);
  at(54.5, () => { me.x = LAPX + 122; me.d = -1; pose(me, 'kneel', 1.2); tw(lap, 'd', -1, .2); snd('cloth'); go(you, 330, 1.15, 'run'); snd('run2', 1.1); }); at(55.7, () => { you.d = -1; pose(you, 'pat', 1); snd('sigh'); }); cam(55.0, 60, -420, .92, 3);
  // ------------------------------------------------ del
  T(55.0, 'del copies', .07); P(55.95, me, 'heelsup', 1.2);
  Rn(56.25, () => { const q = s.cr.filter(f => f.on).map(f => ({f, x: Math.abs(joints(f, s.t)[0][0] - LAPX) - joints(f, s.t)[0][1] * .4})).sort((a, b) => b.x - a.x); q.forEach(({f}, i) => at2(.15 + 1.6 * (i / q.length) ** .9, () => { f.box = {t0: s.t, d: .3, white: 1}; at2(.24, () => { f.on = 0; snd('del', i / q.length); }); })); }); cam(56.3, 160, -620, .5, 3); cam(57.7, 190, -330, 1.0, 3);
  P(57.0, me, 'heels', 1.2, {rhx: 60, rhy: 70}); P(57.1, you, 'flex', 1.3); at(57.2, () => snd('laugh', 0, 3));
  at(58.25, () => { you.box = {t0: s.t, d: 60, white: 1, slow: 1}; snd('dread'); }); P(58.4, you, 'hands', .8); P(58.7, me, 'heels', 1.4, {hd: -10}); at(58.7, () => { me.d = 1; }); cam(58.5, 60, -330, 1.0, 2.2); at(58.9, () => { tw(you, 'al', .2, 2.2, E.lin); });
  P(59.0, me, 'reach', 1.5, {hy: 100}); P(59.35, you, 'look', .7, {hd: 10}); P(59.8, you, 'bye', .8); P(60.0, you, 'bye', .9, {rhx: 66, rhy: 10}); P(60.25, you, 'bye', .9); P(60.45, you, 'bye', .9, {rhx: 66, rhy: 10});
  at(60.0, () => { me.d = -1; pose(me, 'kneel', 2.2); }); T(60.15, 'friend = you', .04); cam(60.1, 50, -350, 1.0, 4);
  at(61.1, () => { run(); s.tw.delete(id(you) + ':al'); you.al = 1; you.box = {t0: s.t, d: .55, friend: 1}; snd('friend'); s.fx.push({ring: 1, x: you.x, y: -170, t0: s.t, d: .7}); });
  P(61.2, you, 'shock', 1.4, {lhx: -40, lhy: -10, rhx: 48, rhy: -10}); P(61.65, you, 'pat', 1.3); at(61.7, () => { me.d = 1; pose(me, 'stand', 1.6); }); at(61.95, () => { go(me, you.x - 78, .22, 'run'); }); P(62.17, me, 'hug', 1.8); P(62.2, you, 'hug', 1.8); at(62.24, () => { snd('hug'); you.d = -1; }); cam(62.1, 110, -320, 1.02, 3);
  // ------------------------------------------------ is it true
  at(63.35, () => { me.d = -1; go(me, LAPX + 122, .5); pose(you, 'stand', 1); }); at(63.88, () => { me.d = -1; pose(me, 'kneel', 1.4); pose(you, 'lean', 1); you.d = -1; }); cam(63.5, 60, -370, .98, 3);
  T(64.0, 'me + friend > me', .055); P(65.1, me, 'heelsup', 1.4);
  Rn(65.25, () => { s.word = {txt: 'True', x: 275, y: -1500, vy: 200, on: 1, r: .5}; snd('fall2'); }); at(65.3, () => { me.d = -1; pose(me, 'heels', 1, {hd: -40}); });
  at(65.45, () => { you.d = 1; go(you, 500, .3, 'run'); at2(.31, () => { you.d = -1; pose(you, 'look', 1.4); }); }); at(65.5, () => { pose(me, 'stand', 2); go(me, 10, .28, 'run'); at2(.29, () => { me.d = 1; pose(me, 'look', 1.4); }); });
  at(66.35, () => { me.on2 = 1; go(me, 190, .3, 'run'); go(you, 370, .3, 'run'); at2(.2, () => { me.arc = {t0: s.t, d: .3, x0: me.x, x1: 210, h: 90, y1: 104}; you.arc = {t0: s.t, d: .3, x0: you.x, x1: 344, h: 90, y1: 104}; }); at2(.5, () => { me.d = 1; you.d = -1; for (const f of [me, you]) { f.y = 104; pose(f, 'bench', 1.5); } snd('step', 1); }); });
  cam(66.4, 150, -330, 1.0, 3); at(67.05, () => { pose(me, 'bench', 2.4, {rhx: 58, rhy: 50}); pose(you, 'bench', 2.4, {rhx: 58, rhy: 50}); }); at(67.13, () => { snd('five'); flash(277, -330, 90); }); at(67.4, () => { pose(me, 'bench', 1, {lean: 16, hd: 20}); pose(you, 'bench', 1, {lean: -18, hd: -16}); me.gig = you.gig = 1; snd('laugh', 0, 4); snd('laugh', 1, 4); });
  // everything selected, everything gone, bench included
  at(68.0, () => { code.sel = s.t; s.word.sel = 1; snd('select'); }); at(68.22, () => { code.txt = ''; code.sel = -9; code.run = -9; s.word.on = 0; me.gig = you.gig = 0; snd('delall'); me.y = you.y = 0; for (const [f, k] of [[me, -1], [you, 1]]) { f.y = 104; fling(f, k * 60, 0, k * 1.2); } });
  at(68.7, () => { up(me, 'laugh', .4); up(you, 'laughback', .4); me.d = 1; you.d = -1; snd('laugh', 0, 3); snd('laugh', 1, 3); }); cam(68.6, 190, -320, .98, 2.4); cam(70.35, 0, -330, 1.12, 8);
  at(69.2, () => { you.d = 1; pose(me, 'arm', 1.2); pose(you, 'arm', 1.2, {rhx: 16, rhy: -92}); me.arms = 0; go(me, 820, 1.75, 'walk', E.lin); go(you, 960, 1.75, 'walk', E.lin); snd('walkoff'); });
  at(69.45, () => { tw(lap, 'd', 1, .3); lap.tv += 10; snd('cloth'); });
  ev.forEach((e, i) => e.i = i); ev.sort((a, b) => a.t - b.t || a.i - b.i);
  // ------------------------------------------------ time moves
  let n = 0;
  s.step = () => {
    s.fr++; let dt = 0; if (s.fr) { dt = speed(C, s.t) / 60; s.t += dt; }
    while (n < ev.length && ev[n].t <= s.t + 1e-6) ev[n++].f();
    for (let i = 0; i < later.length; i++) if (later[i].t <= s.t + 1e-6) later.splice(i--, 1)[0].f();
    while (s.ty.length && s.ty[0].t <= s.t) { const q = s.ty.shift(); code.txt = q.a; if (q.k) { s.kp++; code.at = s.t; snd('key'); } }
    for (const [k, v] of s.tw) { const u = cl((s.t - v.t0) / v.d); v.o[v.k] = mix(v.a, v.b, v.e(u)); if (u >= 1) s.tw.delete(k); }
    for (const f of [...s.figs, ...s.cr]) { if (!f.on) continue; const D = f.crowd && s.frozen ? 0 : dt; if (!D) continue;
      if (f.crowd && !f.foe && f.wake && s.t > f.wake && f.rag && !f.mixD) { up(f, 'guard', .4); f.d = rnd(f.k, 8) < .5 ? 1 : -1; }
      if (f.crowd && !f.foe && !f.rag && s.brains) { const sd = f.k % 3 ? -1 : 1, to = s.mob + sd * (330 + 520 * rnd(f.k, 6)); if (Math.abs(to - f.x) > 30) { f.kind = 'run'; f.d = to > f.x ? 1 : -1; f.x += f.d * (640 + 320 * rnd(f.k, 7)) * D; f.mv = 1; } else { f.mv = 0; f.d = -sd; if (s.t > (f.nx ?? 0)) { f.nx = s.t + .3 + .5 * rnd(f.k, s.fr); pose(f, ['guard', 'wind', 'flex', 'punch'][Math.floor(rnd(f.k, s.fr + 1) * 4)], 1.4); if (rnd(f.k, s.fr + 2) < .4) f.hop = {t0: s.t, h: 60, d: .3}; } } }
      if (f.rag) { if (f.mixD) { if (s.t - f.mixT >= f.mixD) { f.rag = null; f.mixD = 0; } } else ragStep(f, D, s); }
      if (f.going) { const g = f.going, u = cl((s.t - g.t0) / g.d); f.x = mix(g.a, g.b, g.e(u)); if (u >= 1) f.going = null; }
      const mv = f.going || f.mv && s.brains; f.gw += ((mv ? 1 : 0) - f.gw) * (1 - Math.exp(-D * (mv ? 20 : 16))); const px = f.px ?? f.x, st = f.kind === 'run' ? 400 : 164, p0 = f.ph; f.ph += Math.min(Math.abs(f.x - px), 60) / st / f.S; f.px = f.x; if (mv && !f.crowd && Math.floor(f.ph * 2) !== Math.floor(p0 * 2)) snd('step', f.kind === 'run' ? .8 : .5);
      if (f.hop) { const u = (s.t - f.hop.t0) / f.hop.d; f.y = u >= 1 ? 0 : 4 * f.hop.h * u * (1 - u); if (u >= 1) f.hop = null; }
      if (f.arc) { const a = f.arc, u = cl((s.t - a.t0) / a.d); f.x = mix(a.x0, a.x1, u); f.y = (a.y1 || 0) * u + 4 * a.h * u * (1 - u); if (u >= 1) f.arc = null; }
      const typing = s.typist === f && (s.ty.length || s.t - code.at < .08); for (const k of KEYS) { let to = f.tg[k]; if (typing && k === 'lhy') to += 11 * (s.kp % 2); if (typing && k === 'rhy') to += 11 * ((s.kp + 1) % 2); if (f.gig && k === 'hy') to += 9 * Math.sin(s.t * 34); if (f.gig && k === 'hd') to += 7 * Math.sin(s.t * 34 + 1); if (s.tug && (f === me || f === you) && k === 'lean') to += 14 * Math.sin((s.t - s.tug) * 13) * (f === me ? 1 : -1); const w = 2 * Math.PI * FREQ[k] * f.q * (f.crowd ? 1.1 : 1), m = 2; for (let i = 0; i < m; i++) { f.vv[k] += ((to - f.v[k]) * w * w - f.vv[k] * 2 * .66 * w) * D / m; f.v[k] += f.vv[k] * D / m; } }
      const j = joints(f, s.t), hv = f.jx === undefined ? 0 : (j[2][0] - f.jx) / D; f.jx = j[2][0]; f.tuftv += ((-cl(hv, -1400, 1400) * .03 - f.tuft) * 300 - f.tuftv * 13) * D; f.tuft += f.tuftv * D; }
    s.cr = s.cr.filter(f => f.on);
    if (lap.free) { lap.vy += 3000 * dt; lap.x += lap.vx * dt; lap.y -= lap.vy * dt; lap.r += lap.vr * dt; } else if (lap.by) { const f = lap.by === 'both' ? me : lap.by, j = joints(f, s.t), h = [(j[4][0] + j[6][0]) / 2, (j[4][1] + j[6][1]) / 2]; if (lap.by === 'both') { const k = joints(you, s.t); lap.x = (h[0] + (k[4][0] + k[6][0]) / 2) / 2; lap.y = -(h[1] + (k[4][1] + k[6][1]) / 2) / 2 - 6; lap.r = .1 * Math.sin(s.t * 31); } else { lap.x = h[0] + 30 * f.d; lap.y = -h[1] - 8; lap.r = 0; } }
    lap.tv += (-lap.tilt * 700 - lap.tv * 16) * dt; lap.tilt += lap.tv * dt;
    if (s.word) { const w = s.word; if (!w.rest) { w.vy += 3000 * dt; w.y += w.vy * dt; if (w.y > 0) { w.y = 0; if (w.vy > 500) { snd('bigthud', w.vy > 1500 ? 1 : .4); quake(w.vy * .5); w.vy *= -.22; w.r *= -.3; } else { w.rest = 1; w.r = 0; } } } }
    const ct = s.ct, e = 1 - Math.exp(-dt * ct.k); let tx = ct.x, ty = ct.y; const tz = ct.z * (ct.z >= .9 ? 1.27 : ct.z >= .7 ? 1.18 : 1.08); if (ct.fol) { const j = joints(ct.fol, s.t); tx = j[0][0] + (ct.ox || 0); ty = Math.min(-330, j[0][1] + (ct.oy || 0)); } s.cam.x += (tx - s.cam.x) * e; s.cam.y += (ty - s.cam.y) * (ct.fol ? 1 - Math.exp(-dt * 14) : e); s.cam.z *= Math.exp(Math.log(tz / s.cam.z) * e);
    s.qkv += (-s.qk * 900 - s.qkv * 26) * dt; s.qk += s.qkv * dt; s.fx = s.fx.filter(f => s.t - f.t0 < f.d);
  };
  return s;
}
// ================================================================ drawing
const limb = (a, b, d, w) => { c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(mix(a[0], b[0], .5), mix(a[1], b[1], .5)); c.quadraticCurveTo(b[0], b[1], mix(b[0], d[0], .5), mix(b[1], d[1], .5)); c.lineTo(d[0], d[1]); c.lineWidth = w; c.stroke(); };
function selbox(f, s, j) { const S = f.S, b = f.box, v = s.t - b.t0; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; j.forEach((p, i) => { const r = i === 2 ? 38 * S : 14 * S; x0 = Math.min(x0, p[0] - r); y0 = Math.min(y0, p[1] - r); x1 = Math.max(x1, p[0] + r); y1 = Math.max(y1, p[1] + r); }); c.save(); c.globalAlpha = b.slow ? cl(v / .1) * (.9 + .1 * Math.sin(v * 9)) * Math.max(.35, f.al) : 1; c.fillStyle = '#fff'; c.fillRect(x0 - 12, y0 - 12, x1 - x0 + 24, y1 - y0 + 24); c.restore(); }
function figure(f, s) {
  if (!f.on) return; const j = joints(f, s.t), S = f.S, w = LEN.w * S, d = f.d; c.save(); c.globalAlpha = f.al * (f.al < 1 ? .75 + .25 * Math.sin(s.t * 40) : 1); c.lineCap = c.lineJoin = 'round';
  const foot = (k, a) => { const dx = a[0] - k[0], dy = a[1] - k[1], l = Math.hypot(dx, dy) || 1; let nx = -dy / l, ny = dx / l; if (nx * d < 0) { nx = -nx; ny = -ny; } const flat = a[1] > -14 * S; return [a[0] + (flat ? d * 15 : nx * 13 + dx / l * 4) * S, a[1] + (flat ? 0 : ny * 13 + dy / l * 4) * S]; };
  const SEL = f.box?.white && s.t - f.box.t0 < f.box.d; if (SEL) selbox(f, s, j); const body = (col, ex) => { c.strokeStyle = c.fillStyle = col; const W2 = w + ex; limb(j[1], j[3], j[4], W2 * .92); limb(j[0], j[7], j[8], W2); limb(j[0], j[9], j[10], W2); for (const [k, a] of [[7, 8], [9, 10]]) { const t = foot(j[k], j[a]); c.beginPath(); c.moveTo(...j[a]); c.lineTo(...t); c.lineWidth = W2 * .9; c.stroke(); }
    const mx = (j[0][0] + j[1][0]) / 2, my = (j[0][1] + j[1][1]) / 2, tx = j[1][0] - j[0][0], ty = j[1][1] - j[0][1], l = Math.hypot(tx, ty) || 1, b = (j.cv || 0) * S; c.beginPath(); c.moveTo(...j[0]); c.quadraticCurveTo(mx + ty / l * b, my - tx / l * b, ...j[1]); c.lineTo(mix(j[1][0], j[2][0], .5), mix(j[1][1], j[2][1], .5)); c.lineWidth = W2 * 1.05; c.stroke(); limb(j[1], j[5], j[6], W2 * .92); c.beginPath(); c.arc(...j[2], LEN.hr * S + ex / 2, 0, 7); c.fill();
    if (f.tail) { const hx = j[2][0] - j[1][0], hy = j[2][1] - j[1][1], hl = Math.hypot(hx, hy) || 1, ux = hx / hl, uy = hy / hl, bx = -uy * -d, by = ux * -d, p = (a, b) => [j[2][0] + (ux * a + bx * b + f.tuft * (a - 24) / 22) * S, j[2][1] + (uy * a + by * b) * S]; c.beginPath(); if (f.tail === 1) { c.moveTo(...p(26, 2)); c.lineTo(...p(45, 12)); c.lineTo(...p(42, 0)); c.lineTo(...p(60, 14)); } else { c.moveTo(...p(27, -4)); c.quadraticCurveTo(...p(54, -10), ...p(48, 12)); } c.lineWidth = 7 * S + ex; c.stroke(); } };
  if (SEL && !f.box.slow) body('#111', 0); else { if (!SEL) body('#000', 7 * S); body(f.col, 0); }
  if (f.zap && s.t - f.zap < .4) { c.strokeStyle = '#ff2a1c'; c.lineWidth = 5; for (let k = 0; k < 9; k++) { const p = j[k + 1], q = Math.floor(s.fr / 3); c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 1; i < 5; i++) c.lineTo(p[0] + (rnd(k * 7 + i, q) - .5) * 110 * i * .6, p[1] + (rnd(k * 5 + i, q + 9) - .5) * 110 * i * .6); c.stroke(); } }
  c.restore();
  if (f.box) { const b = f.box, v = s.t - b.t0; if (v < b.d && !b.white) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; j.forEach((p, i) => { const r = i === 2 ? 38 * S : 14 * S; x0 = Math.min(x0, p[0] - r); y0 = Math.min(y0, p[1] - r); x1 = Math.max(x1, p[0] + r); y1 = Math.max(y1, p[1] + r); }); const m = 12; c.save(); { c.globalCompositeOperation = 'destination-over'; c.globalCompositeOperation = 'lighter'; c.globalAlpha = (b.friend ? .55 : .42) * (1 - v / b.d) ** 1.4; c.fillStyle = b.friend ? CORAL : '#cfd3da'; } c.fillRect(x0 - m, y0 - m, x1 - x0 + 2 * m, y1 - y0 + 2 * m); c.restore(); } }
}
function laptop(s) {
  const l = s.lap, d = l.d, rm = l.rum ? 3 * Math.sin(s.t * 90) : 0; c.save(); c.translate(l.x + rm, -l.y - (l.rum ? 4 * Math.abs(Math.sin(s.t * 57)) : 0)); c.rotate(l.r); c.scale(d, 1); c.lineJoin = 'round'; const a = cl(l.tilt, -.5, .5) * 26, q = pts => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); };
  q([[-14, -14], [56, -14], [18, 0], [-56, 0]]); c.fillStyle = '#8f8b84'; c.strokeStyle = '#000'; c.lineWidth = 8; c.stroke(); c.fill(); q([[-56, 0], [18, 0], [18, 4], [-56, 4]]); c.fillStyle = '#5f5c57'; c.fill(); c.strokeStyle = '#3f3c39'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-42 + i * 10, -3 - i * 3); c.lineTo(20 + i * 10, -3 - i * 3); c.stroke(); }
  q([[-14, -14], [56, -14], [74 + a, -72], [4 + a, -72]]); c.fillStyle = '#e6e1d6'; c.strokeStyle = '#000'; c.lineWidth = 8; c.stroke(); c.fill(); const m = [30 + a / 2, -43]; c.beginPath(); for (const [i, p] of [[8, -15], [-9, 3], [1, 3], [-6, 16], [11, -3], [1, -3]].entries()) i ? c.lineTo(m[0] + p[0], m[1] + p[1]) : c.moveTo(m[0] + p[0], m[1] + p[1]); c.closePath(); c.fillStyle = '#1c1c1c'; c.fill(); c.restore();
}
const colours = t => { const out = Array(t.length).fill('#d4d4d4'); for (const m of t.matchAll(/[A-Za-z_]+|\d+|[()]/g)) { const w = m[0], k = words.includes(w) ? '#c586c0' : /^\d/.test(w) ? '#b5cea8' : /[()]/.test(w) ? '#ffd700' : t[m.index + w.length] === '(' ? '#dcdcaa' : '#9cdcfe'; for (let i = 0; i < w.length; i++) out[m.index + i] = k; } return out; };
function codeDraw(s) {
  const k = s.code, L = k.txt.split('\n'), rn = s.t - k.run, er = s.t - k.err, bad = er >= 0 && er < 60, w = Math.max(...L.map(t => t.length)) * CH, sel = s.t - k.sel < 1; c.save(); c.translate(CX, CY); c.font = `500 ${FS}px Code`; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  if (bad && er < .9) c.translate(12 * Math.sin(s.t * 85) * Math.exp(-6 * er), 0); if (w && (bad || sel || rn >= 0 && rn < .5)) { c.fillStyle = sel ? '#fff' : bad ? `rgb(${Math.round(mix(74, 190, Math.exp(-5 * er)))},0,0)` : `rgba(215,218,224,${.8 * (1 - rn / .5) ** 1.6})`; c.fillRect(-14, -58, w + 28, L.length * LH - 2); }
  if (/while/.test(k.txt) && k.run > 0 && !bad && rn > .5 && !s.ty.length) { c.fillStyle = 'rgba(200,204,212,.2)'; const y = Math.floor(s.t * 9) % 2; c.fillRect(-8, -56 + y * LH, L[y].length * CH + 16, 74); }
  L.forEach((t, i) => { const q = colours(t); [...t].forEach((ch, j) => { const last = i === L.length - 1 && j === t.length - 1, age = s.t - k.at; if (last && age < .13) { c.fillStyle = `rgba(150,154,162,${.6 * (1 - age / .13)})`; c.fillRect(j * CH, i * LH - 54, CH, 72); } c.fillStyle = sel ? '#111' : bad ? '#f0e4e2' : q[j]; c.fillText(ch, j * CH, i * LH); }); });
  if (bad && k.name) { c.font = `500 38px Code`; c.fillStyle = '#ff3b2e'; c.fillText(k.name, -10, L.length * LH + 6); }
  const on = s.ty.length || s.t - k.at < .3 || (s.t / BLINK) % 1 < .56; if (on && !sel) { c.fillStyle = '#fff'; c.fillRect(L[L.length - 1].length * CH + 3, (L.length - 1) * LH + 8, 28, 6); } c.restore();
}
function draw(s) {
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.fillStyle = '#000'; c.fillRect(0, 0, W, H); const z = s.cam.z; c.translate(W / 2, H / 2 + cl(s.qk, -36, 36)); c.scale(z, z); c.translate(-s.cam.x, -s.cam.y);
  codeDraw(s); for (const f of s.cr) figure(f, s);
  if (s.word?.on) { const w = s.word; c.save(); c.translate(w.x, w.y); c.rotate(w.r); c.font = '600 190px Code'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; if (w.sel) { c.fillStyle = '#fff'; c.fillRect(-210, -140, 420, 150); } c.fillStyle = w.sel ? '#111' : '#569cd6'; c.fillText('True', 0, -3); c.restore(); }
  const low = f => f.pn === 'kneel' || f.pn === 'carry' || f.pn === 'prone' || f.pn === 'heels' || f.pn === 'heelsup'; if (s.lap.by) { figure(s.you, s); laptop(s); figure(s.me, s); if (s.lap.by === 'both') { laptop(s); } } else { figure(s.you, s); figure(s.me, s); laptop(s); }
  for (const e of s.fx) { const u = (s.t - e.t0) / e.d; c.save(); c.translate(e.x, e.y); if (e.ring) { c.strokeStyle = CORAL; c.globalAlpha = 1 - u; c.lineWidth = 14 * (1 - u); c.beginPath(); c.arc(0, 0, 60 + 420 * E.out(u), 0, 7); c.stroke(); } else { c.strokeStyle = '#fff'; c.lineCap = 'round'; for (let k = 0; k < 7; k++) { const a = k * 2 * Math.PI / 7 + e.t0 * 9, r0 = e.r * (.25 + .7 * E.out(u)), r1 = r0 + e.r * .5 * (1 - u); c.lineWidth = 7 * (1 - u); c.beginPath(); c.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); c.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); c.stroke(); } } c.restore(); }
}
