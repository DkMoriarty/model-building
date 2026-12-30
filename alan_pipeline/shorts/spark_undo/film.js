// SPARK: undo. A mistake can be taken back. So can everything that came with it. A black void, a blinking caret, real Python, and bodies with weight.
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
  push: {hy: 116, lean: 46, cv: 4, hd: -14, lhx: 74, lhy: 4, rhx: 84, rhy: -14, lfx: -112, lfh: 0, rfx: -20, rfh: 0},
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
const joints = (f, t) => { if (f.rw) return f.rw; if (!f.rag) return posed(f, t); if (f.mixD) { const u = E.sin(cl((t - f.mixT) / f.mixD)), b = posed(f, t), a = f.rag, S = f.S, m = i => [mix(a[i].x, b[i][0], u), mix(a[i].y, b[i][1], u)], fit = (p, q, l) => { const dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || 1; return [p[0] + dx * l / d, p[1] + dy * l / d]; }, o = []; o[0] = m(0); o[1] = fit(o[0], m(1), LEN.to * S); o[2] = fit(o[1], m(2), LEN.hd * S); for (const [r, k, e, l1, l2] of [[1, 3, 4, 'ua', 'fa'], [1, 5, 6, 'ua', 'fa'], [0, 7, 8, 'th', 'sh'], [0, 9, 10, 'th', 'sh']]) { o[k] = fit(o[r], m(k), LEN[l1] * S); o[e] = fit(o[k], m(e), LEN[l2] * S); } o.cv = mix(0, b.cv, u); return o; } const o = f.rag.map(p => [p.x, p.y]); o.cv = 0; return o; };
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
// ================================================================ one block of work, and a memory of every moment so it can run backwards
const BW = 190, BH = 96;
function workStep(s, dt) {
  const b = s.b; if (s.rw || !dt) return; if (b.by) { const j = joints(b.by, s.t); b.x = (j[4][0] + j[6][0]) / 2; b.y = -Math.min(j[4][1], j[6][1]) + 6; b.r = b.by.d * .03 * Math.sin(b.by.ph * 12.6); return; }
  if (b.y > 0 || b.vy > 0) { b.vy -= 3400 * dt; b.y += b.vy * dt; b.x += b.vx * dt; b.r += b.vr * dt; if (b.y <= 0) { b.y = 0; if (b.vy < -250) { s.snd('bigthud', +cl(-b.vy / 1900, .15, .8).toFixed(2)); s.qkv -= b.vy * .25; } b.vy = b.vy < -500 ? -b.vy * .2 : 0; b.vx *= .3; b.vr = 0; b.r = 0; } } else b.vx = 0;
}
function remember(s) { const g = f => { const j = joints(f, s.t), k = j.map(p => [p[0], p[1]]); k.cv = j.cv; return {j: k, S: f.S, on: f.on, d: f.d}; }, b = s.b; s.hist.push({t: s.t, me: g(s.me), you: g(s.you), b: {x: b.x, y: b.y, r: b.r, done: b.done}}); }
const recall = (s, t) => { const H = s.hist; let a = 0, b = H.length - 1; while (a < b) { const m = (a + b) >> 1; H[m].t < t ? a = m + 1 : b = m; } return H[a]; };
function rewind(s) { const q = s.rw; if (!q) return; const u = cl((s.t - q.t0) / q.d); q.at = mix(q.from, q.to, E.io(u) * .4 + u * .6); const h = recall(s, q.at); for (const [f, k] of [[s.me, 'me'], [s.you, 'you']]) { if (k === 'you' && !q.both) continue; f.rw = h[k].j; f.d = h[k].d; f.S = h[k].S; } Object.assign(s.b, h.b); if (u >= 1) { s.me.rw = s.you.rw = null; s.rw = null; q.end(); } }
function workDraw(s) {
  const b = s.b, q = s.rw; if (q) for (let i = 5; i >= 1; i--) { const h = recall(s, Math.min(q.from, q.at + i * .11 * (q.from - q.to) / q.d / 2)); for (const [f, k] of [[s.me, 'me'], [s.you, 'you']]) { if (k === 'you' && !q.both) continue; const o = {...f, rw: h[k].j, d: h[k].d, S: h[k].S, col: hue('#000000', f.col, .42 - .065 * i), box: null, al: 1}; figure(o, s); } }
  c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '600 74px Code'; c.translate(b.x, -b.y - BH / 2); c.rotate(b.r); c.fillStyle = '#000'; c.fillRect(-BW / 2 - 4, -BH / 2 - 3, BW + 8, BH + 6); c.fillStyle = s.t - b.fl < .12 ? '#fff' : b.done ? '#ffc933' : '#e9ebee'; c.fillRect(-BW / 2, -BH / 2, BW, BH); c.fillStyle = '#111'; c.fillText(b.done ? 'done' : 'todo', 0, 2); c.restore();
}
const hue = (a, b, u) => '#' + [1, 3, 5].map(i => Math.round(mix(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), u)).toString(16).padStart(2, '0')).join('');
// ================================================================ the story
const CX = -330, CY = -640, FS = 64, CH = 32, LH = 80, LAPX = 40, HOME = -72, BLINK = .9;
const words = 'while True del import for in'.split(' ');
function makeSim(C) {
  const s = {t: 0, fr: -1, log: [], cr: [], figs: [], rw: null, code: {txt: '', run: -9, err: -1e9, name: '', sel: -9, lines: null, at: -9, cx: CX}, ty: [], kp: 0, cam: {x: 0, y: -330, z: 1.12 * 1.27}, ct: {x: 0, y: -330, z: 1.12, k: 6}, qk: 0, qkv: 0, fx: [], frozen: 0, tw: new Map(), word: null, shut: 0, mob: 1500, brains: 0,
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
  // ------------------------------------------------ the block from last time walks back in
  const b = s.b = {x: -760, y: 0, r: 0, vx: 0, vy: 0, vr: 0, done: 0, fl: -9, by: me}, tiny = you; s.hist = []; s.figs = [me]; Object.assign(tiny, {gen: 8, tail: 1, col: hue(TEAL, '#c4ebe6', .85), S: .44, x: 130, front: 1}); s.cr.push(tiny); snap(me, 'heave'); me.x = -760; me.arms = 1;
  const back = (t, to, d, both, end) => at(t, () => { for (const f of both ? [me, tiny] : [me]) Object.assign(f, {rag: null, mixD: 0, going: null, hop: null, arc: null, gig: 0, rot: 0, y: 0}); s.rw = {t0: s.t, d, from: s.t - .03, to, both, end, at: s.t}; snd('rewind', d); lap.rum = 1; at2(d, () => { lap.rum = 0; }); });
  const press = t => { P(t - .16, me, 'kneel', 3, {lhy: -40, rhy: -50}); Rn(t); P(t, me, 'kneel', 3); }, shove = (f, vx, vy, spin) => { if (!f.rag) fling(f, 0, 0, 0); f.mixD = 0; const n = f.rag.length, x0 = f.rag.reduce((q, p) => q + p.x, 0) / n, y0 = f.rag.reduce((q, p) => q + p.y, 0) / n; f.rag.forEach(p => { p.vx = vx - spin * (p.y - y0); p.vy = vy + spin * (p.x - x0); }); };
  const LOW = {rhx: 84, rhy: 24, lhx: 20, lhy: -70, hd: 4};
  at(.05, () => { go(me, 232, 3.0); }); cam(2.2, 50, -350, 1.0, 1.6); at(3.1, () => { me.arms = 0; pose(me, 'cup', 1.6); }); at(3.42, () => { b.by = null; Object.assign(b, {x: 330, vx: 0, vy: 0}); snd('sigh'); }); P(3.8, me, 'pat', 1.3); P(4.0, me, 'pat', 1.4, {rhx: 26, rhy: -30}); at(4.05, () => snd('pat')); at(4.35, () => { me.vv.rhx += 500; b.done = 1; b.fl = s.t; snd('done', 5); });
  P(4.7, me, 'flex', 1.3); at(4.75, () => { hop(me, 60, .34); }); P(5.4, me, 'laughback', 1); at(5.45, () => snd('laugh', 0, 3)); at(6.2, () => { go(me, 92, 1.15); me.d = 1; }); P(6.3, me, 'arm', 1);
  at(7.36, () => { snd('slip'); lap.tv += 20; fling(me, -240, -560, -7); quake(200); }); cam(7.4, 50, -350, 1.0, 4);
  at(8.6, () => { up(me, 'sit', .6, -120); me.d = 1; }); turn(9.3, me, -1); P(9.3, me, 'sit', 1.4, {hd: -6}); turn(9.8, me, 1); P(9.8, me, 'sulk', 1.2); at(9.9, () => snd('sigh'));
  // ------------------------------------------------ a slap on the keys
  P(10.4, me, 'sit', 2, {rhx: 60, rhy: 60, lean: -14}); at(10.62, () => { pose(me, 'sit', 4, {rhx: 88, rhy: -44, lean: 26}); }); at(10.72, () => { snd('clack'); lap.tv += 18; quake(200); }); T(10.72, 'undo(1)', .02, {}); P(11.3, me, 'sit', 1, {hd: 26}); at(11.5, () => snd('hm', 1)); Rn(11.9);
  back(12.05, 5.7, 1.9, 0, () => { me.x = 232; me.d = 1; snap(me, 'laughback'); snd('pop', 0); }); cam(12.1, 50, -350, 1.0, 3);
  P(14.3, me, 'stand', 2.4, {hd: -6}); at(14.35, () => snd('gasp')); P(14.9, me, 'hands', 1.2); P(15.4, me, 'pat', 1.3, {rhx: -34, rhy: -84}); at(15.45, () => snd('pat')); turn(15.9, me, -1); P(15.9, me, 'lean', 1.2); at(16.0, () => snd('hm', 1)); P(16.6, me, 'look', 1.4); at(16.65, () => snd('idea'));
  // a mistake on purpose, just to see
  at(17.0, () => { go(me, 128, .4); at2(.42, () => { me.d = 1; pose(me, 'wind2', 2.6); }); }); P(17.65, me, 'kick', 3.4); at(17.73, () => { snd('hit', 0); quake(200); flash(236, -110, 80); }); P(17.95, me, 'kick', 2, {lean: 24, hd: 10, lhx: 64, lhy: -90, rhx: 70, rhy: -84, rfx: 40, rfh: 70}); at(17.95, () => snd('fall')); for (let i = 0; i < 4; i++) at(18.0 + i * .28, () => { hop(me, 44, .24); tw(me, 'x', me.x - 50, .24); });
  at(19.15, () => { me.x = HOME; me.d = 1; pose(me, 'kneel', 2); }); press(19.75); back(19.9, 16.95, .95, 0, () => { me.x = 176; me.d = 1; snap(me, 'stand'); snd('pop', 0); });
  P(21.0, me, 'wind2', 1.6, {rfx: 40, rfh: 40}); P(21.4, me, 'stand', 1.6); at(21.5, () => { pose(me, 'laugh', 1.2); me.gig = 1; snd('laugh', 0, 4); }); at(22.3, () => { me.gig = 0; go(me, HOME, .5, 'run'); at2(.52, () => { me.d = 1; pose(me, 'kneel', 2); }); });
  // ------------------------------------------------ if one is good
  cam(22.4, 50, -350, 1.0, 3); T(23.0, 'undo(9)', .16); P(23.7, me, 'heels', 1.4, {rhx: 50, rhy: 60}); press(24.2); at(24.35, () => { lap.rum = 1; snd('rumble', .9); }); P(24.4, me, 'heels', 1); at(25.0, () => { b.done = 0; b.fl = s.t; snd('undone'); }); P(25.1, me, 'heels', 1.6, {hd: -14}); at(25.3, () => { lap.rum = 0; snd('hm', 0); }); at(25.8, () => pose(me, 'stand', 1.4)); cam(25.8, -96, -320, 1.29, 1.4);
  for (const [t, k] of [[26.4, 1], [27.0, 1.5], [27.4, 2]]) at(t, () => { snd('thump', k); me.vv.lean -= 260 * k; me.vv.hy += 160 * k; quake(90 * k); pose(me, 'hands', 1.6, {lhx: 20, lhy: -34, rhx: 24, rhy: -22, hd: 30}); });
  at(27.75, () => { pose(me, 'shock', 3); snd('pop', 0); snd('squeak'); fling(me, -300, -260, -2); tiny.on = 1; tiny.x = me.x + 20; tiny.d = -1; snap(tiny, 'leap'); tiny.arc = {t0: s.t, d: .6, x0: -60, x1: 150, h: 220}; quake(500); }); at(28.36, () => { pose(tiny, 'shock', 2); snd('step', 1); });
  at(28.8, () => { up(me, 'heels', .4, -230); me.d = 1; }); cam(28.4, 30, -350, .97, 4); at(29.2, () => snd('gasp')); P(29.4, tiny, 'wave', 1.8); P(29.6, tiny, 'wave2', 1.8); P(29.8, tiny, 'wave', 1.8); at(29.45, () => snd('squeak')); P(29.7, me, 'kneel', 1.4, {lhx: 60, lhy: -30, rhx: 80, rhy: -20});
  at(30.2, () => { go(tiny, -150, .5, 'run'); }); at(30.66, () => { tiny.arc = {t0: s.t, d: .2, x0: -150, x1: -190, h: 40, y1: 46}; pose(tiny, 'hug', 3); }); at(30.88, () => { tiny.arc = null; tiny.y = 46; pose(me, 'kneel', 2, {lhx: 44, lhy: -44, rhx: 48, rhy: -34, hd: 26}); snd('hug'); }); at(31.9, () => { tiny.arc = {t0: s.t, d: .4, x0: tiny.x, x1: -330, h: 90}; tiny.arc.y0 = 46; pose(tiny, 'leap', 2); }); at(32.32, () => { tiny.y = 0; tiny.d = 1; pose(tiny, 'stand', 2); snd('step', .6); });
  // ------------------------------------------------ one high five. it only has to be perfect
  at(32.3, () => { go(me, -96, .5); at2(.52, () => { me.d = -1; pose(me, 'kneel', 1.5); }); }); cam(32.4, -152, -330, 1.1, 2.4); P(32.9, tiny, 'wave', 1.6); at(33.0, () => snd('squeak')); P(33.3, me, 'kneel', 1.5, LOW);
  const jump = (t, x1, h, d = .42) => { at(t, () => { tiny.d = 1; go(tiny, -262, .28, 'run'); }); at(t + .28, () => { pose(tiny, 'five', 2.6); tiny.arc = {t0: s.t, d, x0: -262, x1, h}; snd('hop'); }); };
  at(33.85, () => { me.d = -1; tiny.x = -400; go(tiny, -330, .2); }); jump(34.2, -128, 110); P(34.5, me, 'kneel', 3.4, {...LOW, rhx: 60, rhy: -70}); at(34.86, () => { snd('hit', 0); flash(-140, -170, 90); quake(260); fling(tiny, -260, -260, -6); tiny.arc = null; pose(me, 'kneel', 3, {lean: -14, hd: -40, lhx: 10, lhy: 20, rhx: 14, rhy: 30}); }); at(35.7, () => { up(tiny, 'sit', .4); tiny.d = 1; }); P(36.1, tiny, 'laugh', 1.4, {hy: 40, lfx: -20, rfx: 20}); at(36.1, () => snd('squeak')); P(35.9, me, 'kneel', 1.3, {hd: 24}); at(36.0, () => snd('hm', 0));
  const redoType = (t, n) => { at(t, () => { me.x = -80; me.d = 1; pose(me, 'kneel', 2.2); snd('cloth'); }); T(t + .25, 'undo(' + n + ')', .07); press(t + .95); };
  const fade = (S, al) => { me.x = -96; me.d = -1; snap(me, 'kneel'); pose(me, 'kneel', 1.6, LOW); tiny.x = -330; tiny.d = 1; snap(tiny, 'stand'); tw(tiny, 'S', S, .35, E.back); tiny.al = al; snd('fizz'); };
  redoType(36.5, 1); back(37.6, 33.95, 1.1, 1, () => fade(.36, .8));
  // the second one: much too hard
  P(39.0, tiny, 'hands', 1.2); at(39.05, () => snd('squeak')); P(39.5, tiny, 'stand', 1.5); at(39.4, () => { me.vv.rhy += 300; pose(me, 'kneel', 1.8, {...LOW, rhx: 20, rhy: 60, lean: 10}); }); jump(39.9, -190, 90, .34); P(40.3, me, 'kneel', 4.2, {...LOW, rhx: 98, rhy: 8, lean: 46}); at(40.46, () => { tiny.arc = null; snd('five'); snd('hit', 1); flash(-196, -170, 150); quake(700); fling(tiny, -620, -760, -14); snd('squeal'); }); at(41.5, () => { pose(me, 'kneel', 2.4, {lean: -6, hd: -12, lhx: 40, lhy: 20, rhx: 46, rhy: 26}); snd('gasp'); }); cam(40.5, -200, -360, 1.0, 5);
  redoType(42.0, 2); back(43.1, 39.55, .95, 1, () => fade(.3, .68)); cam(43.2, -150, -330, 1.12, 3);
  P(44.4, tiny, 'look', 1.3, {hd: 24}); P(44.9, tiny, 'hands', 1.3); P(45.4, tiny, 'hands', 1.5, {lhx: 60, lhy: -10, rhx: 40, rhy: -46}); at(44.9, () => snd('squeak')); P(45.2, me, 'kneel', 2, {...LOW, rhy: 44}); P(45.5, me, 'kneel', 2, LOW); at(45.3, () => snd('hm', 1)); P(46.0, tiny, 'stand', 1.4);
  // the third one is perfect
  jump(46.5, -40, 120, .7); P(46.95, me, 'kneel', 2.4, {...LOW, rhx: 92, rhy: 26, lean: 32}); at(47.1, () => { snd('through'); tiny.al = .55; }); at(47.5, () => { tiny.arc = null; fling(tiny, 60, 60, 2); }); cam(47.0, -110, -300, 1.24, 3);
  P(47.9, me, 'kneel', 1.6, {...LOW, rhy: 6}); P(48.4, me, 'kneel', 1, {lhx: 30, lhy: -50, rhx: 50, rhy: -30, hd: 22}); at(48.5, () => snd('hm', 1)); at(48.6, () => { up(tiny, 'sit', .6, -10); tiny.d = -1; }); at(49.2, () => { me.d = 1; pose(me, 'lean', 1.3, {hy: 100}); me.x = -150; }); P(49.5, tiny, 'sit', 1.2, {lhx: 50, lhy: -10, rhx: 60, rhy: 0, hd: 24}); at(49.9, () => { pose(me, 'shock', 2.6, {hy: 110}); snd('gasp'); }); at(50.0, () => { snd('dread'); tw(tiny, 'al', .5, 3, E.lin); });
  // ------------------------------------------------ undo cannot fix what undo did
  at(50.7, () => { go(me, HOME, .25, 'run'); at2(.27, () => pose(me, 'kneel', 3)); }); T(51.05, 'undo(99', .035); at(51.35, () => { tiny.d = -1; pose(tiny, 'stand', 2, {rhx: 78, rhy: 20}); snd('squeak'); go(tiny, 158, .3); tiny.d = -1; at2(.32, () => { tiny.d = -1; pose(tiny, 'reach', 2); }); }); P(51.75, me, 'heels', 2.4, {rhx: 60, rhy: 40, hd: 6}); cam(51.4, 20, -340, 1.0, 1.8); P(52.5, tiny, 'hands', 1.2); P(53.6, tiny, 'slump', .8); P(55.6, tiny, 'look', 1);  P(53.0, me, 'heels', .9, {hd: 34, lean: 18}); at(53.05, () => snd('sigh')); T(53.5, '', .05);
  P(54.3, me, 'heels', 1, {hd: 8}); at(54.4, () => { me.vv.hd += 200; snd('hm', 1); }); P(54.8, me, 'kneel', 1); T(55.0, 'redo', .2); P(55.95, me, 'heels', 1, {hd: -18}); at(56.0, () => snd('gulp')); P(56.4, me, 'heels', 1, {hd: 20}); press(57.0); cam(57.0, 50, -430, .86, 3);
  // ------------------------------------------------ every mistake, please. all of them
  const give = (S, al, k) => { tw(tiny, 'S', S, .3, E.back); tiny.al = al; tiny.vv.hy += 300; snd('done', k); };
  at(57.4, () => { snd('rewind', .5); pose(tiny, 'look', 1.5, {hd: -20});  }); at(57.95, () => { snd('slip'); snd('yank'); shove(me, -60, -1250, -8); give(.32, .6, 1); });
  at(58.35, () => { Object.assign(b, {vx: -760, vy: 1150, vr: -7}); snd('launch2'); }); at(58.8, () => { snd('hit', 0); flash(me.rag ? me.rag[0].x : 0, me.rag ? me.rag[0].y : -300, 150); quake(700); shove(me, -260, -760, 9); Object.assign(b, {vx: 690, vy: 700, vr: 7}); give(.35, .7, 3); });
  at(59.42, () => { snd('five'); snd('hit', 1); flash(me.rag ? me.rag[2].x : 0, me.rag ? me.rag[2].y : -300, 170); quake(700); shove(me, 330, -900, -12); give(.39, .85, 5); }); at(60.05, () => { snd('hit', 1); flash(me.rag ? me.rag[0].x : 0, me.rag ? me.rag[0].y : -300, 150); quake(500); shove(me, -330, -520, 10); give(.44, 1, 7); }); at(59.35, () => { b.done = 1; b.fl = s.t; });
  at(60.6, () => { b.x = 330; }); at(61.0, () => { pose(tiny, 'flex', 1.8); snd('friend'); }); cam(60.9, 20, -340, .96, 2);
  // ------------------------------------------------ this one counts
  at(61.6, () => { const x = me.rag ? me.rag[0].x : me.x; go(tiny, x + 118, .5, 'run'); at2(.52, () => { tiny.d = -1; pose(tiny, 'lean', 1.4); }); }); at(62.3, () => { me.vv.hd += 1; snd('pat'); pose(tiny, 'arm', 2); }); at(62.7, () => { up(me, 'recline', .6); me.d = 1; snd('sigh'); }); P(63.5, me, 'recline', 1.2, {rhx: 88, rhy: 20, lean: -20}); P(63.7, tiny, 'five0', 2); at(64.0, () => { pose(tiny, 'five', 3); tiny.arc = {t0: s.t, d: .32, x0: tiny.x, x1: tiny.x - 62, h: 60}; pose(me, 'recline', 3, {rhx: 70, rhy: 80, lean: -26}); snd('hop'); }); at(64.32, () => { snd('thud', .5, 0); fling(tiny, -60, 100, -5); }); at(64.9, () => { pose(me, 'recline', 1.2, {hd: 20}); });
  at(65.3, () => { up(tiny, 'laugh', .3); pose(me, 'recline', 1.4, {hd: -20, lean: -30}); me.gig = tiny.gig = 1; snd('laugh', 0, 4); snd('squeak'); }); at(65.9, () => { snd('laugh', 0, 4); snd('squeak'); });
  // ------------------------------------------------ off they go
  at(66.8, () => { me.gig = tiny.gig = 0; pose(me, 'stand', 1.2); pose(tiny, 'stand', 1.4); }); at(67.2, () => { go(me, 236, .95); go(tiny, 150, .8, 'run'); }); cam(67.2, 60, -380, 1.0, 2); at(67.7, () => { code.sel = s.t; snd('select'); }); at(67.95, () => { code.txt = ''; code.sel = -9; code.run = -9; snd('delall'); }); P(68.2, me, 'cup', 2); at(68.55, () => { b.by = me; pose(me, 'heave', 2); snd('grab'); }); at(69.05, () => { tiny.arc = {t0: s.t, d: .5, x0: tiny.x, x1: b.x, h: 260, y1: 400}; pose(tiny, 'leap', 2); snd('hop'); }); at(69.56, () => { tiny.arc = null; tiny.ride = 1; tiny.d = 1; pose(tiny, 'bench', 2); snd('step', 1); });
  P(69.9, tiny, 'bench', 2, {rhx: 80, rhy: 40}); at(69.9, () => snd('squeak')); at(70.1, () => { me.arms = 1; go(me, 960, 2.3); }); cam(70.6, 0, -330, 1.12, 2.6);
  // ------------------------------------------------ and nobody is at the keyboard
  T(72.9, 'hello?', .16, {}); T(74.9, '', .02, {});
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
      const typing = s.typist === f && (s.ty.length || s.t - code.at < .08); for (const k of KEYS) { let to = f.tg[k]; if (typing && k === 'lhy') to += 11 * (s.kp % 2); if (typing && k === 'rhy') to += 11 * ((s.kp + 1) % 2); if (f.gig && k === 'hy') to += 9 * Math.sin(s.t * 34); if (f.shk && (k === 'hy' || k === 'lean')) to += (k === 'hy' ? 5 : 3) * Math.sin(s.t * 47 + f.id); if (f.gig && k === 'hd') to += 7 * Math.sin(s.t * 34 + 1); if (s.tug && (f === me || f === you) && k === 'lean') to += 14 * Math.sin((s.t - s.tug) * 13) * (f === me ? 1 : -1); const w = 2 * Math.PI * FREQ[k] * f.q * (f.crowd ? 1.1 : 1), m = 2; for (let i = 0; i < m; i++) { f.vv[k] += ((to - f.v[k]) * w * w - f.vv[k] * 2 * .66 * w) * D / m; f.v[k] += f.vv[k] * D / m; } }
      const j = joints(f, s.t), hv = f.jx === undefined ? 0 : (j[2][0] - f.jx) / D; f.jx = j[2][0]; f.tuftv += ((-cl(hv, -1400, 1400) * .03 - f.tuft) * 300 - f.tuftv * 13) * D; f.tuft += f.tuftv * D; }
    s.cr = s.cr.filter(f => f.on || f.gen);
    if (lap.free) { lap.vy += 3000 * dt; lap.x += lap.vx * dt; lap.y -= lap.vy * dt; lap.r += lap.vr * dt; } else if (lap.by) { const f = lap.by === 'both' ? me : lap.by, j = joints(f, s.t), h = [(j[4][0] + j[6][0]) / 2, (j[4][1] + j[6][1]) / 2]; if (lap.by === 'both') { const k = joints(you, s.t); lap.x = (h[0] + (k[4][0] + k[6][0]) / 2) / 2; lap.y = -(h[1] + (k[4][1] + k[6][1]) / 2) / 2 - 6; lap.r = .1 * Math.sin(s.t * 31); } else { lap.x = h[0] + 30 * f.d; lap.y = -h[1] - 8; lap.r = 0; } }
    lap.tv += (-lap.tilt * 700 - lap.tv * 16) * dt; lap.tilt += lap.tv * dt;
    if (s.word) { const w = s.word; if (!w.rest) { w.vy += 3000 * dt; w.y += w.vy * dt; if (w.y > 0) { w.y = 0; if (w.vy > 500) { snd('bigthud', w.vy > 1500 ? 1 : .4); quake(w.vy * .5); w.vy *= -.22; w.r *= -.3; } else { w.rest = 1; w.r = 0; } } } }
    workStep(s, dt); if (tiny.ride) { tiny.x = b.x; tiny.y = b.y + BH; } rewind(s); if (!s.rw) remember(s);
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
  codeDraw(s);
  workDraw(s); for (const f of s.cr) if (!f.front && (f !== s.you || !s.lap.by)) figure(f, s);
  if (s.word?.on) { const w = s.word; c.save(); c.translate(w.x, w.y); c.rotate(w.r); c.font = '600 190px Code'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; if (w.sel) { c.fillStyle = '#fff'; c.fillRect(-210, -140, 420, 150); } c.fillStyle = w.sel ? '#111' : '#569cd6'; c.fillText('True', 0, -3); c.restore(); }
  const low = f => f.pn === 'kneel' || f.pn === 'carry' || f.pn === 'prone' || f.pn === 'heels' || f.pn === 'heelsup'; if (s.lap.by) { figure(s.you, s); laptop(s); figure(s.me, s); if (s.lap.by === 'both') { laptop(s); } } else { figure(s.me, s); laptop(s); for (const f of s.cr) if (f.front) figure(f, s); }
  for (const e of s.fx) { const u = (s.t - e.t0) / e.d; c.save(); c.translate(e.x, e.y); if (e.ring) { c.strokeStyle = TEAL; c.globalAlpha = 1 - u; c.lineWidth = 14 * (1 - u); c.beginPath(); c.arc(0, 0, 60 + 420 * E.out(u), 0, 7); c.stroke(); } else { c.strokeStyle = '#fff'; c.lineCap = 'round'; for (let k = 0; k < 7; k++) { const a = k * 2 * Math.PI / 7 + e.t0 * 9, r0 = e.r * (.25 + .7 * E.out(u)), r1 = r0 + e.r * .5 * (1 - u); c.lineWidth = 7 * (1 - u); c.beginPath(); c.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); c.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); c.stroke(); } } c.restore(); }
}
