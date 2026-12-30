// SPARK vs. THE BUG. A black void, real Python, and something small that eats characters.
let c; const W = 1080, H = 1920, RAD = Math.PI / 180, mix = (a, b, u) => a + (b - a) * u, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const E = {lin: u => u, io: u => u < .5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2, out: u => 1 - (1 - u) ** 3, in: u => u ** 3, sin: u => .5 - .5 * Math.cos(Math.PI * u), back: u => 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2};
const rnd = (a, b = 0) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
const speed = (C, t) => { const w = C.slow.find(w => t >= w.a - 1e-9 && t < w.b - 1e-9); return C.rate * (w ? mix(1, w.k, Math.min(1, Math.max(0, (t - w.a) / .03))) : 1); };
const clock = C => { const q = [0]; while (q[q.length - 1] < C.end) q.push(q[q.length - 1] + speed(C, q[q.length - 1]) / 60); q.pop(); return q; };
const frames = C => clock(C).length;
const TEAL = '#25d0bd', CORAL = '#ff7657', PALE = '#c9ced6', LIME = '#a5dc3c', GOLD = '#ffc933';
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
// ================================================================ the bug. One flat shape, six legs, one mouth. Local units: feet at 0, back at 50, y up
const bugPt = (b, x, y) => { const S = b.S, a = b.rot * b.d, dx = x * b.d * S, dy = (y - 30) * S * (1 + b.sq), cx = b.x, cy = -(b.y + 30 * S); return [cx + dx * Math.cos(a) + dy * Math.sin(a), cy + dx * Math.sin(a) - dy * Math.cos(a)]; };
const mouth = b => bugPt(b, 24 + 22 * Math.cos(b.hp), 27 - 22 * Math.sin(b.hp));
function bugStep(s, b, dt) {
  if (!b.on || !dt) return; const x0 = b.x, y0 = b.y, t = s.t, me = s.me;
  if (b.going) { const g = b.going, u = cl((t - g.t0) / g.d); b.x = mix(g.a, g.b, g.e(u)); if (u >= 1) b.going = null; }
  if (b.arc) { const a = b.arc, u = cl((t - a.t0) / a.d); b.x = mix(a.x0, a.x1, u); b.y = mix(a.y0, a.y1, u) + 4 * a.h * u * (1 - u); if (u >= 1) b.arc = null; }
  if (b.hop) { const u = (t - b.hop.t0) / b.hop.d; b.y = u >= 1 ? 0 : 4 * b.hop.h * u * (1 - u); if (u >= 1) b.hop = null; }
  if (b.buck) { const q = (t - b.buck) * 12.1; b.y = 150 * Math.abs(Math.sin(q / 2)); b.rot = .3 * Math.sin(q); } else if (b.buck === 0) { b.buck = null; b.y = 0; b.rot = 0; }
  if (b.shake) b.ht = -.3 + .32 * Math.sin((t - b.shake) * 17);
  if (b.fly) { const q = t - b.fly.t0, u = cl(q / b.fly.d), h = joints(me, t)[2], A = (1 - u) ** .7 * Math.min(1, q * 4), e = E.io(u), tx = mix(b.fly.x0, h[0], e), ty = mix(b.fly.y0, -h[1] + 30, e); const nx = tx + A * 420 * Math.sin(q * 9.5), ny = Math.max(0, ty + A * 520 * (1 - Math.cos(q * 7.3)) * .8); b.d = 1; b.rot = q * 11; b.x = nx; b.y = ny; }
  if (b.hat) { const h = joints(b.hat, t)[2]; b.x = h[0]; b.y = -h[1] + 27; b.d = b.hat.d; }
  const vx = (b.x - x0) / dt; b.ph += b.flip ? dt * 2.2 : Math.abs(b.x - x0) * (b.hat || b.arc || b.fly ? 0 : 1) / (62 * b.S); if (b.S > 3 && b.going && Math.floor(b.ph * 2) !== b.stp) { b.stp = Math.floor(b.ph * 2); s.snd('stamp'); s.qkv += 130; }
  let jt = b.jt; if (b.gulp) jt = .5 + .5 * Math.sin(t * 22); b.jv += ((jt - b.jaw) * 1400 - b.jv * 46) * dt; b.jaw += b.jv * dt; b.hv += ((b.ht + (b.gulp ? -.25 : 0) - b.hp) * 420 - b.hv * 26) * dt; b.hp += b.hv * dt;
  b.sqv += (-b.sq * 420 - b.sqv * 14) * dt; b.sq = cl(b.sq + b.sqv * dt, -.4, .4); b.av += ((-cl(vx * b.d / b.S, -400, 400) * .0022 - (b.roar && t - b.roar < 1 ? .9 : 0) - b.an) * 240 - b.av * 11) * dt; b.an += b.av * dt;
  // things that fall: a spat out dot, ninety nine semicolons
  const m = mouth(b); for (const p of s.bits) { if (p.eat && t > p.eat && b.gulp) { const dx = m[0] - p.x, dy = m[1] - p.y, d = Math.hypot(dx, dy) || 1, k = Math.min(1, dt * (5 + 30 * (t - p.eat))); p.x += dx * k; p.y += dy * k; p.r += p.w * dt * 2; if (d < 70 || t - p.eat > .8) { p.off = 1; if (p.i % 3 === 0) s.snd('munch'); } continue; } if (p.rest) continue; p.vy += 2600 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.w * dt;
    if (p.spit && p.y > -40) { p.off = 1; s.clack(); } else if (p.y > -12) { p.y = -12; if (p.vy > 500) { p.vy *= -.3; p.vx = (rnd(p.i, 8) - .5) * 260; if (p.i % 4 === 0) s.snd('plink'); } else { p.rest = 1; } } }
  s.bits = s.bits.filter(p => !p.off); for (const p of s.crumb) { p.vy += 1800 * dt; p.x += p.vx * dt; p.y += p.vy * dt; } s.crumb = s.crumb.filter(p => t - p.t0 < .45);
}
function bugDraw(b, s) {
  if (!b.on) return; const t = s.t, S = b.S; c.save(); c.translate(b.x + (b.cry ? 5 * Math.sin(t * 50) : 0), -(b.y + 30 * S)); c.scale(b.d * S, S); c.rotate(b.rot); c.scale(1 - b.sq * .5, 1 + b.sq); c.translate(0, 30); c.lineCap = c.lineJoin = 'round'; const air = b.arc || b.fly || b.flip || b.hat || b.buck, tuck = b.cry ? .55 : 1;
  const leg = (i, near, ex) => { const p = ((b.ph + (i + near) * .5) % 1 + 1) % 1, st = p < .55, sw = st ? 1 - 2 * p / .55 : -1 + 2 * (p - .55) / .45, x = -20 + i * 17; let fx = x + (i - 1) * 9 + sw * 9 + near * 3, fy = st ? 0 : -9 * Math.sin(Math.PI * (p - .55) / .45); if (air && !b.hat) { fx += 7 * Math.sin(t * 19 + i * 2 + near); fy = -4 + 7 * Math.sin(t * 23 + i * 1.7 + near * 2); } if (b.hat) { fx = x + (i - 1) * 7; fy = 0; } fy = mix(-14, fy, tuck); c.beginPath(); c.moveTo(x, -17); c.lineTo(mix(x, fx, .5) + (i - 1) * 6, -17 + mix(-6, 0, tuck)); c.lineTo(fx, fy); c.lineWidth = 5 + ex; c.stroke(); };
  const rm = b.rum && t - b.rum < .7 ? 2.2 * Math.sin((t - b.rum) * 45) : 0, shape = (col, ex) => { c.strokeStyle = c.fillStyle = col; for (let i = 0; i < 3; i++) { leg(i, 1, ex); leg(i, 0, ex); }
    const g = b.gulp || S > 9 ? 1.06 : 1; c.beginPath(); c.moveTo(-36 - rm, -20); c.bezierCurveTo(-40, -52 * g, 18, -58 * g - rm, 22, -20); c.quadraticCurveTo(-6, -9 - rm * 1.5, -36 - rm, -20); c.closePath(); c.fill(); if (ex) { c.lineWidth = ex; c.stroke(); }
    c.save(); c.translate(24, -27); c.rotate(b.hp); const j = cl(b.jaw, 0, 1.15) * .62, a0 = b.an; for (const k of [0, 1]) { c.beginPath(); c.moveTo(4 + k * 5, -13); c.quadraticCurveTo(14 + k * 6 + a0 * 14, -30, 26 + k * 7 + a0 * 34, -34 + k * 6 + Math.abs(a0) * 6); c.lineWidth = 3.2 + ex; c.stroke(); c.beginPath(); c.arc(26 + k * 7 + a0 * 34, -34 + k * 6 + Math.abs(a0) * 6, 2.8 + ex / 2, 0, 7); c.fill(); }
    c.beginPath(); c.moveTo(-3, 0); c.arc(0, 0, 16.5, j, 2 * Math.PI - j); c.closePath(); c.fill(); if (ex) { c.lineWidth = ex; c.stroke(); } c.restore(); };
  shape('#000', Math.max(3, 8 / S)); const gl = b.glow && t - b.glow < .35; shape(gl ? '#fff' : b.col, 0);
  c.strokeStyle = '#000'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-6, -50); c.quadraticCurveTo(-13, -34, -9, -16); c.stroke(); for (const [x, y, r] of [[-22, -32, 4], [6, -34, 4.4]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = '#000'; c.fill(); } c.restore();
  if (b.roar && t - b.roar < .9) { const m = mouth(b), u = t - b.roar; c.save(); c.translate(m[0], m[1]); c.strokeStyle = '#fff'; c.lineCap = 'round'; for (let k = 0; k < 3; k++) { const q = (u * 2.6 + k / 3) % 1; c.globalAlpha = (1 - q) * (1 - u / .9); c.lineWidth = 12 * (1 - q); c.beginPath(); const a = b.d > 0 ? 0 : Math.PI; c.arc(0, 0, 60 + 360 * q, a - .6, a + .6); c.stroke(); } c.restore(); }
}
function bitsDraw(s) { c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; for (const p of s.bits) { c.save(); c.translate(p.x, p.y - (p.rest ? 14 : 0)); c.rotate(p.r); c.font = '700 140px Code'; c.fillStyle = p.spit ? '#d4d4d4' : '#ce9178'; c.fillText(p.ch, 0, 0); c.restore(); } c.fillStyle = '#c9ced6'; for (const p of s.crumb) c.fillRect(p.x - 4, p.y - 4, 8, 8); c.restore(); }
// ================================================================ the story
const CX = -330, CY = -640, FS = 64, CH = 32, LH = 80, LAPX = 40, HOME = -72, BLINK = .9;
const words = 'while True del import for in'.split(' ');
function makeSim(C) {
  const s = {t: 0, fr: -1, log: [], cr: [], figs: [], code: {txt: '', run: -9, err: -1e9, name: '', sel: -9, lines: null, at: -9, cx: CX}, ty: [], kp: 0, cam: {x: 0, y: -330, z: 1.12 * 1.27}, ct: {x: 0, y: -330, z: 1.12, k: 6}, qk: 0, qkv: 0, fx: [], bits: [], crumb: [], frozen: 0, tw: new Map(), word: null, shut: 0, mob: 1500, brains: 0,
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
  // ================================================ two friends, one laptop, one ruler
  const BL = 32, b = s.b = {on: 0, x: 0, y: 0, S: .9, d: -1, rot: 0, ph: 0, jaw: 0, jv: 0, jt: 0, hp: 0, hv: 0, ht: 0, an: 0, av: 0, sq: 0, sqv: 0, col: LIME, k: 0}, TOP = 690;
  const bgo = (x, d, e = E.lin) => { b.going = {a: b.x, b: x, t0: s.t, d, e}; }, barc = (x, y, h, d) => { b.arc = {x0: b.x, y0: b.y, x1: x, y1: y, h, t0: s.t, d}; }, onto = (i, d) => CX + i * CH + 16 - d * 34 * b.S;
  const bite = (i, n = 1) => { b.jt = 1; b.ht = .75; at2(.07, () => { code.txt = code.txt.slice(0, i) + code.txt.slice(i + n); b.jt = 0; b.jv = -20; snd('crunch', b.S > 3 ? 1 : 0); for (let q = 0; q < 5; q++) s.crumb.push({x: CX + i * CH + 16, y: CY - 20, vx: (rnd(i + q, s.t) - .5) * 420, vy: -260 * rnd(q, s.t), t0: s.t}); }); at2(.16, () => { b.ht = 0; }); };
  you.x = -900; you.on = 1; me.x = -640; me.kind = you.kind = 'run';
  at(.02, () => { go(me, HOME, .85, 'run'); snd('run2', .8); }); at(.12, () => { go(you, 170, 1.1, 'run'); }); at(1.24, () => { you.d = -1; }); P(.95, me, 'look', 1); cam(.9, 10, -340, 1.12, 4);
  // same height. that will not do
  P(1.45, me, 'arm', 1.2, {rhy: 66, rhx: 74}); P(1.6, you, 'arm', 1.2, {rhy: 66, rhx: 74}); at(1.7, () => snd('hm', 0)); at(1.85, () => snd('hm', 1)); P(2.1, me, 'think', 1.2); at(2.3, () => snd('idea')); P(2.4, me, 'kneel', 1.5); P(2.5, you, 'stand', 1);
  T(2.6, 'me.size = 1.2', .04); Rn(3.35, () => { box(me, .4); tw(me, 'S', 1.2, .25, E.back); pose(me, 'stand', 1.6); snd('grow1', 0); }); at(3.65, () => { go(me, 52, .28); }); P(3.95, me, 'arm', 1.6, {rhy: 8, rhx: 92}); at(4.1, () => snd('pat')); P(4.12, you, 'slump', 1.8, {hy: 130}); P(4.24, me, 'arm', 1.8, {rhy: 30, rhx: 92}); P(4.36, me, 'arm', 1.8, {rhy: 6, rhx: 92}); at(4.42, () => snd('pat')); at(4.55, () => { snd('laugh', 0, 2); });
  P(4.75, you, 'look', 1.4); at(4.85, () => { go(me, HOME, .3); at2(.31, () => { me.d = 1; pose(me, 'flex', 1.3); }); you.d = -1; pose(you, 'kneel', 1.7); tw(lap, 'd', -1, .15); }); T(5.0, 'you.size = 1.6', .035, you);
  Rn(5.75, () => { box(you, .4); tw(you, 'S', 1.6, .3, E.back); pose(you, 'stand', 1.6); snd('grow1', 1); }); P(5.95, me, 'look', 1.4, {hd: -34}); at(6.05, () => { go(you, 86, .25); }); P(6.35, you, 'arm', 1.7, {rhy: -62, rhx: 78, lean: 14, hd: 30}); at(6.5, () => snd('pat')); P(6.5, me, 'slump', 2, {hy: 118}); P(6.64, you, 'arm', 1.8, {rhy: -36, rhx: 80, lean: 14, hd: 30}); P(6.78, you, 'arm', 1.8, {rhy: -64, rhx: 78, lean: 14, hd: 30}); at(6.82, () => snd('pat')); at(6.95, () => snd('laugh', 1, 3)); cam(5.8, 20, -390, 1.02, 4);
  at(7.2, () => { you.d = 1; go(you, 210, .3); at2(.31, () => { you.d = -1; pose(you, 'flex', 1.2); }); }); at(7.25, () => { tw(lap, 'd', 1, .15); me.d = 1; pose(me, 'kneel', 1.7, {hd: 20}); snd('hm', 0); }); T(7.45, 'me.size = 1.9', .05);
  // ------------------------------------------------ something small, on the line above
  P(8.35, me, 'heels', 1.2, {lhx: 30, lhy: 10, rhx: 22, rhy: -10, hd: -14}); at(8.3, () => { Object.assign(b, {on: 1, x: 470, y: TOP, d: -1}); bgo(onto(12.6, -1), 1.0); snd('scuttle', 1.0); }); cam(8.4, -10, -470, 1.2, 3); at(9.35, () => { b.ht = -.35; }); at(9.5, () => { b.ht = .5; snd('sniff'); }); at(9.62, () => { b.ht = .2; }); at(9.72, () => { b.ht = .5; snd('sniff'); });
  at(9.95, () => { bgo(onto(11, -1), .12); }); at(10.1, () => bite(11)); P(10.35, me, 'kneel', 2.2, {rhy: -40});
  Rn(10.6, () => { box(me, .3); me.rag = null; tw(me, 'S', 19, .55, E.out); tw(me, 'x', -1330, .45, E.out); tw(me, 'y', 0, .1); pose(me, 'shock', 1.2); snd('grow'); quake(900); at2(.1, () => { fling(you, 420, -760, 6); }); }); cam(10.62, -160, -520, .5, 9); at(11.05, () => { quake(1100); snd('slam', 1); });
  P(11.4, me, 'look', .7, {hd: 10}); cam(11.45, -1150, -3050, .24, 3.2); P(12.1, me, 'pat', .7); at(12.2, () => snd('huge')); P(12.7, me, 'think', .8, {hd: 40}); at(12.0, () => { up(you, 'look', .4); you.d = -1; go(you, -60, .7); at2(.71, () => { you.d = -1; pose(you, 'look', 1, {hd: -46, lean: -14}); }); });
  at(12.95, () => { s.cam.x = -60; s.cam.y = -600; s.cam.z = 1.55; s.ct = {x: -20, y: -610, z: 1.28, k: 3}; b.ht = -.3; }); at(13.15, () => { b.ht = .5; snd('sniff'); }); at(13.5, () => bite(11));
  Rn(13.85, () => { tw(me, 'S', 1, .22, E.in); tw(me, 'y', 3600, .22); tw(me, 'x', -80, .22); snd('shrink'); }); at(14.09, () => { s.tw.clear(); me.S = 1; me.y = 3600; me.x = -80; fling(me, 10, 100, 2.4); snd('fall'); snd('fall2'); s.cam.y = -3500; s.cam.x = -80; s.cam.z = 1; s.ct = {fol: me, z: .84, k: 9, ox: 40}; });
  s.trap = {f: me, y: -400, go() { s.ct = {x: -20, y: -330, z: 1.12, k: 10}; quake(1300); snd('slam', 1); snd('squish'); me.rag.forEach(p => { p.vy *= .2; }); you.rag = null; tw(you, 'S', 1, .1); you.x = -80; fling(you, 260, -240, 3); fling(me, -240, -560, -4); }};
  at(16.6, () => { up(you, 'heels', .4); you.d = -1; }); at(16.75, () => { up(me, 'heels', .4); me.d = 1; }); at(16.9, () => snd('laugh', 1, 4)); P(17.0, you, 'laugh', 1.2); P(17.15, me, 'pat', 1.2); cam(16.3, -20, -430, 1.08, 3);
  at(17.4, () => { b.ht = -.4; b.jt = .5; snd('chirp'); }); at(17.6, () => { b.jt = 0; b.ht = 0; }); P(17.65, me, 'arm', 1.8, {rhx: 60, rhy: 70, hd: -30}); P(17.7, you, 'look', 1.5, {hd: -34}); at(17.7, () => { snd('hm', 0); snd('hm', 1); });
  // ------------------------------------------------ squash it
  at(18.1, () => { b.d = 1; barc(230, 0, 60, .4); snd('hop'); at2(.4, () => { b.d = -1; snd('tock', 0); }); }); at(18.25, () => { me.d = 1; you.d = 1; }); cam(18.2, 0, -260, 1.2, 5);
  at(18.55, () => { bgo(-620, 2.0); snd('scuttle', 2); }); const stomp = (t, f) => { P(t - .2, f, 'stand', 2.6, {rfh: 120, rfx: 50, lean: -12, lhx: -60, lhy: 20, rhx: 60, rhy: 20}); P(t, f, 'stand', 4, {rfh: 0, rfx: 50, lean: 18, hd: 24}); at(t + .05, () => { snd('thud', .5, 0); quake(200); }); };
  at(18.4, () => { go(you, 90, .25, 'run'); go(me, -190, .25, 'run'); at2(.26, () => { you.d = me.d = 1; }); }); stomp(18.98, you); stomp(19.3, you); at(19.2, () => { you.d = -1; }); stomp(19.62, me);
  at(19.72, () => { you.d = -1; go(you, -92, .16, 'run'); }); P(19.7, you, 'wind', 3); at(19.76, () => { b.jumped = 1; b.hop = {t0: s.t, h: 170, d: .4}; snd('hop'); }); P(19.9, you, 'punch', 4); at(19.96, () => { fling(me, -640, -520, -7); flash(-190, -240, 110); snd('hit', 1); quake(320); }); P(20.25, you, 'hands', 1.4); P(20.45, you, 'shock', 1.2, {hy: 138}); cam(20.0, -330, -320, .84, 4);
  at(20.75, () => { up(me, 'heels', .4); me.d = 1; }); at(20.6, () => { snd('laugh', 1, 2); }); P(20.7, you, 'laughback', 1.2);
  at(21.05, () => { go(me, HOME, .35, 'run'); snd('run2', .3); go(you, 190, .4, 'run'); at2(.41, () => { you.d = -1; pose(you, 'laugh', 1); }); }); at(21.42, () => { me.d = 1; pose(me, 'kneel', 1.8); }); cam(21.0, 0, -440, 1.14, 4);
  T(21.5, 'bug.size = 0.09', .042); at(21.6, () => { b.going = null; Object.assign(b, {x: -470, y: 0, d: 1}); barc(onto(2, 1), TOP, 120, .5); snd('hop'); }); P(22.35, me, 'heels', 1.2, {rhx: 70, rhy: 66, hd: -20}); P(22.4, you, 'laughback', 1.2); at(22.4, () => { snd('laugh', 0, 4); snd('laugh', 1, 4); me.gig = you.gig = 1; });
  at(22.55, () => { bgo(onto(11, 1), .5); snd('scuttle', .5); }); cam(22.7, -20, -540, 1.22, 3); at(23.15, () => bite(11)); at(23.2, () => { me.gig = 0; pose(me, 'heels', 1.4, {hd: -40}); }); at(23.5, () => bite(11)); at(23.55, () => { you.gig = 0; pose(you, 'look', 1.4, {hd: -36}); }); at(23.85, () => bite(11));
  at(24.35, () => { b.ht = -.5; }); at(24.6, () => { b.ht = .3; b.jt = 1; snd('spit'); s.bits.push({ch: '.', x: LAPX - 150, y: CY - 40, vx: 178, vy: -260, r: 0, w: 5, spit: 1}); at2(.15, () => { b.jt = 0; b.ht = 0; }); }); P(24.75, me, 'reach', 2, {hy: 70, lfx: -14, rfx: -5, rhx: 80, rhy: -40}); P(24.75, you, 'reach', 2, {lean: 30, rhy: -60}); cam(24.62, 10, -380, 1.14, 6);
  // ================================================ nine
  const F = 25.5, bs = 8.5;
  s.clack = () => { lap.tv += 14; snd('clack'); }; Rn(F, () => { snd('grow'); b.d = -1; b.going = null; tw(b, 'S', bs, .75, E.out); barc(640, 0, 300, .8); s.big = 1; }); P(F + .1, me, 'shock', 1.6, {hy: 60}); P(F + .1, you, 'shock', 1.6); cam(F + .05, 210, -470, .6, 6);
  at(F + .8, () => { b.sqv = -9; quake(1500); snd('slam', 1); fling(you, -560, -760, -5); fling(me, -420, -560, -4); lap.tv += 20; });
  at(F + 1.6, () => { up(me, 'heels', .3); up(you, 'heels', .3); me.d = you.d = 1; }); at(F + 1.95, () => { b.ht = -.35; b.jt = 1; b.roar = s.t; snd('roar', 1.1); quake(500); pose(me, 'shock', 1.5, {lean: -34}); pose(you, 'shock', 1.5, {lean: -34}); }); cam(F + 1.95, 130, -400, .58, 5);
  at(F + 2.3, () => { const m = (me.x + you.x) / 2, k = me.x < you.x ? 1 : -1; s.mid = m; go(me, m - k * 38, .2, 'run'); go(you, m + k * 38, .2, 'run'); at2(.21, () => { me.d = k; you.d = -k; pose(me, 'hug', 2.4, {hy: 120}); pose(you, 'hug', 2.4, {hy: 120}); me.gig = you.gig = 1; snd('hug'); }); }); at(F + 3.05, () => { b.jt = 0; b.ht = .1; me.gig = you.gig = 0; });
  at(F + 3.15, () => { bgo(-1000, 1.0, E.in); snd('gallop', .95); snd('chase'); }); cam(F + 3.1, -120, -470, .56, 5);
  at(F + 3.5, () => { me.d = 1; pose(me, 'leap', 2); me.arc = {t0: s.t, d: .85, x0: me.x, x1: 130, h: 720}; snd('hop'); pose(you, 'shock', 2); you.d = 1; }); at(F + 3.72, () => { fling(you, 260, -2100, 8); snd('hit', 1); quake(500); flash(you.x, -230, 150); }); at(F + 4.35, () => { snap(me, 'duck'); me.y = 0; snd('thud', .5, 0); b.d = 1; pose(me, 'guard', 1.4); me.d = -1; });
  // knuckles
  at(F + 4.6, () => { go(me, -1000 + 400 + 60, .6, 'run'); snd('run2', .6); }); cam(F + 4.6, -790, -390, .66, 4); const tonk = (t, a) => { P(t - .13, me, 'wind', 3); P(t - .04, me, 'punch', 4); at(t, () => { snd('tonk', a); b.sqv += 2; flash(-640, -225, 70); }); }; tonk(F + 5.4, 0); tonk(F + 5.72, 1); tonk(F + 5.95, 2);
  P(F + 6.1, me, 'hands', 2); at(F + 6.1, () => { me.gig = 1; snd('hm', 0); }); at(F + 6.3, () => { b.ht = .32; }); at(F + 6.55, () => { me.gig = 0; pose(me, 'wave', 1.6); snd('hm', 1); }); P(F + 6.72, me, 'wave2', 2); P(F + 6.86, me, 'wave', 2); at(F + 6.95, () => { b.ht = -.45; bgo(-1060, .16); });
  at(F + 7.14, () => { b.ht = .35; bgo(-930, .1); }); at(F + 7.22, () => { fling(me, 1350, -900, 9); snd('hit', 1); quake(700); flash(-560, -230, 170); }); at(F + 5.6, () => { up(you, 'heels', .4); you.d = -1; }); at(F + 6.1, () => { pose(you, 'stand', 1.2); go(you, 170, .8); at2(.85, () => { you.d = -1; pose(you, 'guard', 1); }); }); at(F + 7.2, () => { s.ct = {fol: me, z: .66, k: 6}; });
  at(F + 8.35, () => { up(me, 'heels', .3); me.d = -1; s.ct = {x: me.x - 75, y: -330, z: .92, k: 6}; go(you, me.x - 150, .3, 'run'); at2(.31, () => { you.d = 1; pose(you, 'arm', 1.8, {rhy: -40, lean: 16}); snd('grab'); }); }); at(F + 8.75, () => { pose(me, 'stand', 2); }); at(F + 9.0, () => { pose(me, 'five', 3); pose(you, 'five', 3); }); at(F + 9.08, () => { snd('five'); flash((me.x + you.x) / 2, -300, 110); });
  // rodeo
  at(F + 9.35, () => { go(you, -430, .75, 'run'); go(me, -300, .75, 'run'); snd('run2', .75); bgo(-900, .4); }); cam(F + 9.35, -560, -470, .6, 5); at(F + 10.05, () => { me.going = null; pose(me, 'leap', 2); me.arc = {t0: s.t, d: .5, x0: me.x, x1: -900 - 40, h: 260, y1: 330}; snd('hop'); });
  at(F + 10.55, () => { s.ride = 1; me.d = 1; pose(me, 'bench', 2, {lhx: 46, lhy: -50, rhx: 30, rhy: 86, lfx: 50, lfh: -40, rfx: 60, rfh: -44}); b.buck = s.t; b.jt = .6; snd('buck', 1.7); }); for (let i = 0; i < 6; i++) at(F + 10.7 + i * .26, () => { pose(me, 'bench', 2, {lean: i % 2 ? 26 : -30, lhx: 46, lhy: -50, rhx: i % 2 ? -40 : 40, rhy: 86, lfx: 50, lfh: -40, rfx: 60, rfh: -44}); if (i % 2) snd('thud', .7, 0); });
  at(F + 10.4, () => { you.d = -1; }); for (const q of [10.95, 11.45]) { P(F + q - .15, you, 'wind2', 2.6); P(F + q - .04, you, 'kick', 3.4); at(F + q, () => { snd('tonk', q > 11 ? 1 : 0); flash(-560, -170, 70); }); P(F + q + .2, you, 'guard', 2); }
  at(F + 12.25, () => { s.ride = 0; b.buck = 0; fling(me, 720, -2150, 7); snd('launch'); }); cam(F + 12.3, -500, -560, .56, 5);
  // friend in trouble
  at(F + 12.5, () => { b.ht = .25; b.jt = 1; bgo(-820, .14); }); at(F + 12.64, () => { b.jt = .22; s.held = 1; b.ht = -.3; you.rot = 0; pose(you, 'shock', 2); snd('snatch'); b.shake = s.t; }); for (let i = 0; i < 10; i++) at(F + 12.75 + i * .2, () => { if (s.held) pose(you, i % 2 ? 'leap' : 'shock', 2.4); });
  at(F + 13.75, () => { up(me, 'heels', .3); me.d = -1; }); at(F + 14.05, () => { pose(me, 'lean', 2); snd('gasp'); }); at(F + 14.0, () => { s.ct = {x: me.x - 60, y: -300, z: 1.0, k: 7}; }); at(F + 14.35, () => { pose(me, 'guard', 2); go(me, -210, .55, 'run'); snd('run2', .5); s.ct = {x: -470, y: -430, z: .62, k: 6}; });
  at(F + 14.9, () => { me.going = null; pose(me, 'leap', 2.4); me.arc = {t0: s.t, d: .55, x0: me.x, x1: -400, h: 230}; snd('launch'); }); P(F + 15.0, me, 'kick', 2.8, {lean: -50}); cam(F + 14.95, -480, -330, .92, 9);
  at(F + 15.24, () => { s.held = 0; b.shake = 0; b.jt = 1; b.ht = -.7; b.hv = -14; bgo(-1080, .4, E.out); flash(-470, -330, 210); snd('hit', 1); snd('slam', .7); quake(1200); you.rot = 0; fling(you, 900, -1000, 5); s.ct = {x: -330, y: -430, z: .62, k: 6}; });
  at(F + 15.5, () => { snap(me, 'duck'); me.y = 0; snd('thud', .5, 0); pose(me, 'stand', 1.4); }); at(F + 15.6, () => { me.d = 1; go(me, 120, .6, 'run'); snd('run2', .6); }); at(F + 16.25, () => { up(you, 'heels', .35, 240); you.d = -1; me.d = 1; pose(me, 'arm', 1.8, {rhy: -50, lean: 18}); snd('grab'); }); at(F + 16.6, () => { pose(you, 'stand', 2); go(you, 215, .1); me.d = -1; pose(me, 'guard', 1.5); at2(.12, () => { you.d = -1; pose(you, 'guard', 1.5); }); }); cam(F + 16.0, 0, -360, .74, 4);
  // over they go
  at(F + 16.45, () => { b.jt = 1; b.ht = -.3; b.roar = s.t; snd('roar', .7); }); at(F + 17.05, () => { b.jt = .4; b.ht = .1; bgo(-250, .62, E.in); snd('gallop', .6); }); cam(F + 17.0, -40, -430, .6, 4); P(F + 17.25, me, 'cup', 2, {rhx: 76, lhx: 66}); P(F + 17.25, you, 'cup', 2, {rhx: 76, lhx: 66});
  at(F + 17.67, () => { snd('strain', .5); snd('grab'); quake(500); pose(me, 'heave', 2.4); pose(you, 'heave', 2.4); b.going = null; barc(900, -10 * bs, 520, .95); tw(b, 'rot', Math.PI, .95, E.lin); b.jt = .8; s.ct = {x: 480, y: -520, z: .56, k: 5}; snd('launch'); }); at(F + 18.62, () => { b.sqv = -8; b.jt = 0; b.ht = 0; b.flip = 1; quake(1700); snd('slam', 1.2); snd('drop'); lap.tv += 18; for (const f of [me, you]) { pose(f, 'shock', 1.5); hop(f, 60, .25); f.d = 1; } });
  // ================================================ quiet
  const G = 44.7; P(G - .1, me, 'laugh', 1); P(G, you, 'laugh', 1, {hy: 118}); at(G, () => { snd('sigh'); }); cam(G, 600, -370, .62, 2.5); at(G + .6, () => { go(me, HOME, .5, 'run'); at2(.51, () => { me.d = 1; pose(me, 'kneel', 1.6); }); });
  T(G + 1.15, 'del bug', .06); at(G + 1.0, () => { s.ct = {x: 30, y: -380, z: 1.0, k: 4}; go(you, 330, .5); }); P(G + 1.65, me, 'heels', 1.4, {rhx: 60, rhy: 40, hd: 4});
  at(G + 1.95, () => { b.cry = s.t; snd('whimper'); s.ct = {x: 700, y: -260, z: .8, k: 5}; }); at(G + 2.55, () => { snd('belly'); b.rum = s.t; }); P(G + 2.4, you, 'look', 1, {hd: 14}); P(G + 2.8, you, 'lean', 1); at(G + 3.2, () => { you.d = -1; pose(you, 'stand', 1.2, {hd: 14}); s.ct = {x: 130, y: -340, z: .92, k: 5}; }); for (let i = 0; i < 4; i++) P(G + 3.4 + i * .16, you, 'arm', 2.4, {rhx: 70, rhy: i % 2 ? 6 : 26, hd: i % 2 ? 26 : -14}); at(G + 3.45, () => snd('hm', 1)); P(G + 3.6, me, 'heels', 1.4, {hd: 22}); P(G + 3.95, me, 'kneel', 1.4);
  cam(G + 3.95, 20, -390, 1.08, 4); T(G + 4.05, 'print(bug.why)', .05); P(G + 4.95, you, 'stand', 1); at(G + 5.05, () => { you.d = 1; }); Rn(G + 5.1, () => { s.word = {txt: 'hungry', size: 120, col: '#c9ced6', x: 300, y: -900, vy: 0, on: 1, r: -.25, soft: 1}; snd('fall2'); go(you, 560, .25, 'run'); at2(.3, () => { you.d = -1; pose(you, 'lean', 1.4); }); }); cam(G + 5.2, 215, -370, .8, 5);
  at(G + 6.0, () => { snd('aww'); pose(you, 'pat', 1); }); P(G + 6.0, me, 'heels', 1, {hd: 24, lhx: 40, lhy: -30, rhx: 30, rhy: -20}); at(G + 6.2, () => { snd('belly'); b.rum = s.t; you.d = 1; pose(you, 'arm', 1.2, {rhy: -26, lean: 10}); }); at(G + 6.4, () => { snd('pat'); }); at(G + 6.7, () => { pose(me, 'kneel', 1.6); snd('idea'); }); cam(G + 6.7, 60, -390, 1.0, 4);
  T(G + 6.85, "food = ';' * 99", .04); at(G + 7.75, () => { s.word.on = 0; }); Rn(G + 7.7, () => { snd('rain', 2.2); for (let i = 0; i < 99; i++) at2(.05 + 1.9 * i / 99, () => s.bits.push({ch: ';', i, x: 440 + 900 * rnd(i, 4) - (i % 9 === 0 ? 480 : 0), y: -1900, vx: 0, vy: 500, r: rnd(i, 1) * 3, w: (rnd(i, 2) - .5) * 9, eat: s.t + 1.0})); }); cam(G + 7.75, 520, -450, .56, 5);
  at(G + 8.3, () => { b.flip = 0; b.cry = 0; tw(b, 'rot', Math.PI * 2, .4, E.io); barc(900, 0, 260, .45); b.d = -1; snd('chirp'); at2(.46, () => { b.rot = 0; b.sqv = -5; snd('slam', .5); quake(400); b.gulp = 1; }); }); P(G + 8.2, you, 'hide', 1.4, {lhx: 20, lhy: 50, rhx: 30, rhy: 52}); at(G + 8.5, () => { you.d = -1; go(you, 330, .4, 'run'); at2(.41, () => { you.d = 1; pose(you, 'laughback', 1); snd('laugh', 1, 4); }); }); at(G + 9.0, () => { pose(me, 'stand', 1.4); at2(.2, () => { go(me, 170, .4); at2(.42, () => { pose(me, 'flex', 1.4); hop(me, 60, .3); snd('laugh', 0, 3); }); }); }); at(G + 9.2, () => { tw(b, 'S', 9.6, 2, E.lin); });
  // full
  at(G + 11.2, () => { b.gulp = 0; b.jt = 0; b.ht = -.2; }); cam(G + 11.1, 560, -400, .66, 3); P(G + 11.2, me, 'stand', 1); P(G + 11.3, you, 'stand', 1); at(G + 11.45, () => { snd('belly'); b.rum = s.t; }); P(G + 11.6, me, 'lean', 1.4); P(G + 11.65, you, 'lean', 1.4);
  at(G + 12.0, () => { b.jt = 1; b.ht = .1; b.roar = s.t; snd('burp'); quake(700); for (const f of [me, you]) { pose(f, 'shock', 2.4, {lean: -48}); go(f, f.x - 170, .8, 'walk', E.out); f.d = 1; f.arms = 1; f.gust = 1; } });
  at(G + 12.85, () => { b.jt = .8; b.fly = {t0: s.t, d: 1.75, x0: b.x, y0: b.y}; tw(b, 'S', 1.15, 1.7, E.io); snd('deflate', 1.75); for (const f of [me, you]) { f.arms = 0; pose(f, 'look', 1.6, {hd: -20}); } }); for (let i = 0; i < 6; i++) { P(G + 13.05 + i * .27, me, 'look', 2, {hd: i % 2 ? 22 : -36, lean: i % 2 ? 10 : -10}); P(G + 13.1 + i * .27, you, 'look', 2, {hd: i % 2 ? -36 : 22, lean: i % 2 ? -10 : 10}); } cam(G + 12.9, 150, -520, .62, 4); cam(G + 13.9, 60, -330, 1.0, 3);
  at(G + 14.6, () => { b.fly = null; b.jt = 0; b.rot = 0; b.hat = me; b.d = 1; b.sqv = -6; snd('plop'); me.vv.hy -= 500; pose(me, 'stand', 1.4); }); at(G + 14.95, () => { you.d = you.x > me.x ? -1 : 1; pose(you, 'laugh', 1.2); snd('laugh', 1, 4); snd('chirp'); }); P(G + 15.05, me, 'arm', 1.4, {rhx: 30, rhy: 66, hd: -10}); at(G + 15.3, () => snd('pat'));
  at(G + 15.5, () => { go(me, HOME, .45); at2(.46, () => { me.d = 1; pose(me, 'kneel', 1.5); }); go(you, 200, .5); at2(.51, () => { you.d = -1; pose(you, 'stand', 1); }); }); cam(G + 15.4, 10, -390, 1.12, 3);
  T(G + 15.95, 'feature = bug', .05); Rn(G + 16.8, () => { b.col = GOLD; b.glow = s.t; b.sqv = 7; snd('gold'); s.fx.push({ring: 1, col: GOLD, x: b.x, y: -b.y - 30, t0: s.t, d: .8}); }); P(G + 16.9, me, 'heels', 1.4, {hd: -20}); P(G + 17.0, you, 'flex', 1.6); at(G + 17.0, () => { hop(you, 80, .35); snd('chirp'); });
  P(G + 17.35, me, 'kneel', 1.6); T(G + 17.45, 'we = me + yoou', .05); P(G + 18.25, me, 'heels', 1.4, {hd: -10}); at(G + 18.25, () => snd('hm', 0)); at(G + 18.4, () => { b.hat = null; b.d = 1; barc(onto(12, 1), TOP, 90, .4); snd('hop'); }); cam(G + 18.3, 0, -450, 1.12, 4); at(G + 18.95, () => bite(12));
  Rn(G + 19.3, () => { box(me, .5); box(you, .5); snd('friend'); }); at(G + 19.4, () => { pose(me, 'stand', 2); go(me, 0, .25, 'run'); go(you, 150, .2, 'run'); at2(.26, () => { me.d = 1; you.d = -1; pose(me, 'five', 3); pose(you, 'five', 3); snd('five'); flash(78, -310, 110); }); });
  // and then it is still hungry
  for (let i = 0; i < 13; i++) at(G + 20.05 + i * .085, () => { const n = code.txt.length - 1; b.x = onto(n, 1); bite(n); }); at(G + 20.3, () => { pose(me, 'look', 2, {hd: -34}); }); at(G + 20.45, () => { pose(you, 'look', 2, {hd: -34}); }); at(G + 20.8, () => { pose(me, 'shock', 2, {hy: 138}); pose(you, 'shock', 2, {hy: 138}); snd('gasp'); });
  at(G + 21.2, () => { code.txt = ''; code.run = -9; b.ht = 0; barc(240, 0, 30, .35); snd('chirp'); s.ct = {x: 60, y: -340, z: 1.05, k: 5}; at2(.36, () => { bgo(1250, 1.0); snd('scuttle', .9); }); }); at(G + 21.62, () => { me.d = you.d = 1; go(you, 980, .95, 'run'); go(me, 900, 1.05, 'run'); snd('run2', 1); snd('laugh', 0, 3); snd('laugh', 1, 3); }); cam(G + 22.0, 0, -330, 1.12, 6);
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
      const mv = f.going && !f.gust || f.mv && s.brains; if (f.gust && !f.going) f.gust = 0; f.gw += ((mv ? 1 : 0) - f.gw) * (1 - Math.exp(-D * (mv ? 20 : 16))); const px = f.px ?? f.x, st = f.kind === 'run' ? 400 : 164, p0 = f.ph; f.ph += Math.min(Math.abs(f.x - px), 60) / st / f.S; f.px = f.x; if (mv && !f.crowd && Math.floor(f.ph * 2) !== Math.floor(p0 * 2)) snd('step', f.kind === 'run' ? .8 : .5);
      if (f.hop) { const u = (s.t - f.hop.t0) / f.hop.d; f.y = u >= 1 ? 0 : 4 * f.hop.h * u * (1 - u); if (u >= 1) f.hop = null; }
      if (f.arc) { const a = f.arc, u = cl((s.t - a.t0) / a.d); f.x = mix(a.x0, a.x1, u); f.y = (a.y1 || 0) * u + 4 * a.h * u * (1 - u); if (u >= 1) f.arc = null; }
      const typing = s.typist === f && (s.ty.length || s.t - code.at < .08); for (const k of KEYS) { let to = f.tg[k]; if (typing && k === 'lhy') to += 11 * (s.kp % 2); if (typing && k === 'rhy') to += 11 * ((s.kp + 1) % 2); if (f.gig && k === 'hy') to += 9 * Math.sin(s.t * 34); if (f.gig && k === 'hd') to += 7 * Math.sin(s.t * 34 + 1); if (s.tug && (f === me || f === you) && k === 'lean') to += 14 * Math.sin((s.t - s.tug) * 13) * (f === me ? 1 : -1); const w = 2 * Math.PI * FREQ[k] * f.q * (f.crowd ? 1.1 : 1), m = 2; for (let i = 0; i < m; i++) { f.vv[k] += ((to - f.v[k]) * w * w - f.vv[k] * 2 * .66 * w) * D / m; f.v[k] += f.vv[k] * D / m; } }
      if (f === me && s.ride) { const p = bugPt(b, -6, 50); f.x = p[0]; f.y = -p[1] - 10; } if (f === you && s.held) { const p = mouth(b); f.x = p[0]; f.y = -p[1] - f.v.hy; f.rot = 78; } const j = joints(f, s.t), hv = f.jx === undefined ? 0 : (j[2][0] - f.jx) / D; f.jx = j[2][0]; f.tuftv += ((-cl(hv / f.S, -1400, 1400) * .03 - f.tuft) * 300 - f.tuftv * 13) * D; f.tuft += f.tuftv * D; }
    s.cr = s.cr.filter(f => f.on);
    bugStep(s, b, dt); if (s.trap && s.t > 14.3 && me.rag && me.rag[0].y > s.trap.y) { const q = s.trap; s.trap = null; q.go(); }
    if (lap.free) { lap.vy += 3000 * dt; lap.x += lap.vx * dt; lap.y -= lap.vy * dt; lap.r += lap.vr * dt; } else if (lap.by) { const f = lap.by === 'both' ? me : lap.by, j = joints(f, s.t), h = [(j[4][0] + j[6][0]) / 2, (j[4][1] + j[6][1]) / 2]; if (lap.by === 'both') { const k = joints(you, s.t); lap.x = (h[0] + (k[4][0] + k[6][0]) / 2) / 2; lap.y = -(h[1] + (k[4][1] + k[6][1]) / 2) / 2 - 6; lap.r = .1 * Math.sin(s.t * 31); } else { lap.x = h[0] + 30 * f.d; lap.y = -h[1] - 8; lap.r = 0; } }
    lap.tv += (-lap.tilt * 700 - lap.tv * 16) * dt; lap.tilt += lap.tv * dt;
    if (s.word) { const w = s.word; if (!w.rest) { w.vy += 3000 * dt; w.y += w.vy * dt; if (w.y > 0) { w.y = 0; if (w.vy > 500) { snd('bigthud', w.soft ? .3 : w.vy > 1500 ? 1 : .4); quake(w.vy * (w.soft ? .15 : .5)); w.vy *= -.22; w.r *= -.3; } else { w.rest = 1; w.r = 0; } } } }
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
const colours = t => { const out = Array(t.length).fill('#d4d4d4'), str = [...t.matchAll(/'[^']*'?/g)]; for (const m of t.matchAll(/[A-Za-z_]+|\d+|[()]/g)) { const w = m[0], k = words.includes(w) ? '#c586c0' : /^\d/.test(w) ? '#b5cea8' : /[()]/.test(w) ? '#ffd700' : t[m.index + w.length] === '(' ? '#dcdcaa' : '#9cdcfe'; for (let i = 0; i < w.length; i++) out[m.index + i] = k; } for (const m of str) for (let i = 0; i < m[0].length; i++) out[m.index + i] = '#ce9178'; return out; };
function codeDraw(s) {
  const k = s.code, L = k.txt.split('\n'), rn = s.t - k.run, er = s.t - k.err, bad = er >= 0 && er < 60, w = Math.max(...L.map(t => t.length)) * CH, sel = s.t - k.sel < 1; c.save(); c.translate(CX, CY); c.font = `500 ${FS}px Code`; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  if (bad && er < .9) c.translate(12 * Math.sin(s.t * 85) * Math.exp(-6 * er), 0); if (w && (bad || sel || rn >= 0 && rn < .5)) { c.fillStyle = sel ? '#fff' : bad ? `rgb(${Math.round(mix(74, 190, Math.exp(-5 * er)))},0,0)` : `rgba(215,218,224,${.8 * (1 - rn / .5) ** 1.6})`; c.fillRect(-14, -58, w + 28, L.length * LH - 2); }
  
  L.forEach((t, i) => { const q = colours(t); [...t].forEach((ch, j) => { const last = i === L.length - 1 && j === t.length - 1, age = s.t - k.at; if (last && age < .13) { c.fillStyle = `rgba(150,154,162,${.6 * (1 - age / .13)})`; c.fillRect(j * CH, i * LH - 54, CH, 72); } c.fillStyle = sel ? '#111' : bad ? '#f0e4e2' : q[j]; c.fillText(ch, j * CH, i * LH); }); });
  if (bad && k.name) { c.font = `500 38px Code`; c.fillStyle = '#ff3b2e'; c.fillText(k.name, -10, L.length * LH + 6); }
  const on = s.ty.length || s.t - k.at < .3 || (s.t / BLINK) % 1 < .56; if (on && !sel) { c.fillStyle = '#fff'; c.fillRect(L[L.length - 1].length * CH + 3, (L.length - 1) * LH + 8, 28, 6); } c.restore();
}
function draw(s) {
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.fillStyle = '#000'; c.fillRect(0, 0, W, H); const z = s.cam.z; c.translate(W / 2, H / 2 + cl(s.qk, -36, 36)); c.scale(z, z); c.translate(-s.cam.x, -s.cam.y);
  if (s.me.S > 3) figure(s.me, s); codeDraw(s); if (s.big && !s.b.hat && s.b.S > 3) bugDraw(s.b, s);
  if (s.word?.on) { const w = s.word; c.save(); c.translate(w.x, w.y); c.rotate(w.r); c.font = `600 ${w.size || 190}px Code`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; if (w.sel) { c.fillStyle = '#fff'; c.fillRect(-210, -140, 420, 150); } c.fillStyle = w.sel ? '#111' : w.col || '#569cd6'; c.fillText(w.txt, 0, -3); c.restore(); }
  const low = f => f.pn === 'kneel' || f.pn === 'carry' || f.pn === 'prone' || f.pn === 'heels' || f.pn === 'heelsup'; if (s.lap.by) { figure(s.you, s); laptop(s); figure(s.me, s); if (s.lap.by === 'both') { laptop(s); } } else { figure(s.you, s); if (s.me.S <= 3) figure(s.me, s); laptop(s); } if (s.b.S <= 3) bugDraw(s.b, s); bitsDraw(s);
  for (const e of s.fx) { const u = (s.t - e.t0) / e.d; c.save(); c.translate(e.x, e.y); if (e.ring) { c.strokeStyle = e.col || CORAL; c.globalAlpha = 1 - u; c.lineWidth = 14 * (1 - u); c.beginPath(); c.arc(0, 0, 60 + 420 * E.out(u), 0, 7); c.stroke(); } else { c.strokeStyle = '#fff'; c.lineCap = 'round'; for (let k = 0; k < 7; k++) { const a = k * 2 * Math.PI / 7 + e.t0 * 9, r0 = e.r * (.25 + .7 * E.out(u)), r1 = r0 + e.r * .5 * (1 - u); c.lineWidth = 7 * (1 - u); c.beginPath(); c.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); c.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); c.stroke(); } } c.restore(); }
}
