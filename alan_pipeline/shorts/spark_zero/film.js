// SPARK vs. ZERO. One question from the first second to the last: what happens when n gets there?
let c; const W = 1080, H = 1920, RAD = Math.PI / 180, mix = (a, b, u) => a + (b - a) * u, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const E = {lin: u => u, io: u => u < .5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2, out: u => 1 - (1 - u) ** 3, in: u => u ** 3, sin: u => .5 - .5 * Math.cos(Math.PI * u), back: u => 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2};
const rnd = (a, b = 0) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
const speed = (C, t) => { const w = C.slow.find(w => t >= w.a - 1e-9 && t < w.b - 1e-9); return C.rate * (w ? mix(1, w.k, Math.min(1, Math.max(0, (t - w.a) / .03))) : 1); };
const clock = C => { const q = [0]; while (q[q.length - 1] < C.end) q.push(q[q.length - 1] + speed(C, q[q.length - 1]) / 60); q.pop(); return q; };
const frames = C => clock(C).length;
const TEAL = '#25d0bd', CORAL = '#ff7657', PALE = '#c9ced6', GOLD = '#ffc933', NUM = '#b5cea8';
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
// ================================================================ numbers that fall and stay, a selection that sweeps the floor, sparks made of *
function worldStep(s, dt) {
  const t = s.t, code = s.code; if (!dt) return; const want = -430 - (code.txt.split('\n').length - 1) * LH + (code.txt.endsWith('\n') ? 0 : 0); code.top += (want - code.top) * (1 - Math.exp(-dt * 12)); s.litT += (s.lit - s.litT) * (1 - Math.exp(-dt * 6));
  for (const p of s.bits) { if (p.rest) continue; p.vy += 2600 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.w * dt; if (p.y > -34) { p.y = -34; if (p.vy > 420) { p.vy *= -.35; p.vx *= .55; p.w *= .5; s.snd('plink', +p.ch); } else { p.rest = 1; p.r = Math.round(p.r / Math.PI) * Math.PI * (Math.abs(p.r) > 2 ? 1 : 0) + p.w * .02; } } }
  for (const n of s.nums) { if (n.caught) { const j = joints(s.me, t); n.y = Math.max(j[4][1], j[6][1]) - 6; n.x = s.me.x + 10 + 3 * Math.sin(t * 60); n.r = .03 * Math.sin(t * 23) + (118 - s.me.v.hy) * .0016; continue; } if (n.drop) { const u = t - n.drop; if (n.d0 === undefined) n.d0 = n.y; n.y = Math.min(0, n.d0 + 5000 * u * u); n.r *= .8; continue; }
    const u = Math.max(0, n.tl - t), v = t - n.tl; if (n.slow) { n.y = -(1250 * u + 900 * u * u); if (v >= 0) n.y = 0; } else n.y = v < 0 ? -n.y0 - (n.hold ? 240 : 0) - 700 * u - 4500 * u * u : -n.y0 - Math.max(0, (n.soft === 1 ? 60 : 26) * Math.abs(Math.sin(v * 13)) * Math.exp(-v * 7)); n.rr = v < 0 ? n.r * 2 : n.r * Math.exp(-v * 5) + (n.soft === 1 ? 0 : n.r * .4); }
  for (const e of s.fw) if (!e.boom && t >= e.t0 + e.rise) { e.boom = 1; s.snd('burst'); s.qkv += 90; } s.fw = s.fw.filter(e => t - e.t0 - e.rise < 1.5);
}
const glyph = (n, white) => { c.save(); c.translate(n.x, n.y); c.rotate(n.rr ?? n.r ?? 0); if (n.ch === '0' && n.slow) { c.strokeStyle = white ? '#fff' : NUM; c.lineWidth = 78; c.beginPath(); c.ellipse(0, -350, 215, 311, 0, 0, 7); c.stroke(); } else { const w = n.ch.length * n.size * .5, h = n.size * .635; c.font = `600 ${n.size}px Code`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; if (white) { c.fillStyle = '#fff'; c.fillRect(-w / 2 - 14, -h - 14, w + 28, h + 24); } c.lineJoin = 'round'; if (!white) { c.strokeStyle = '#000'; c.lineWidth = 16; c.strokeText(n.ch, 0, 0); } c.fillStyle = white ? '#111' : NUM; c.fillText(n.ch, 0, 0); } c.restore(); };
function worldDraw(s) {
  const w = s.white || 0; for (const n of s.nums) glyph(n, w || s.sweep && n.x < sweepX(s) + 60);
  if (s.sweep) { const x = sweepX(s), h = s.sweep.h || 74; c.fillStyle = '#fff'; if (!s.sweep.h) c.fillRect(s.sweep.x0, -h, x - s.sweep.x0, h + 6); }
  c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '600 92px Code'; for (const p of s.bits) { const on = s.sweep && p.x < sweepX(s); c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.fillStyle = on ? '#111' : NUM; c.fillText(p.ch, 0, 4); c.restore(); } c.restore();
}
const sweepX = s => mix(s.sweep.x0, s.sweep.x1, cl((s.t - s.sweep.t0) / s.sweep.d));
function sky(s) { c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; for (const e of s.fw) { const u = (s.t - e.t0) / e.rise; if (u < 1) { const y = mix(-60, e.y, E.out(u)); c.fillStyle = '#fff'; c.font = '600 54px Code'; c.fillText('*', e.x + 6 * Math.sin(u * 30), y); c.fillStyle = e.col; c.font = '500 40px Code'; c.fillText(':', e.x, y + 46); c.fillText('.', e.x, y + 84); continue; } const v = s.t - e.t0 - e.rise; for (let k = 0; k < e.n; k++) { const ring = k % 3, a = k * 2.39996, R = (150 + 105 * ring) * (1 - Math.exp(-v * 5)) * (.9 + .2 * rnd(k, e.x)), al = cl(1.45 - v * 1.05 - ring * .1); if (al <= 0) continue; c.globalAlpha = al * (v > .7 ? .55 + .45 * Math.sin(s.t * 40 + k * 2) : 1); c.fillStyle = ring === 1 ? '#fff' : e.col; c.font = `600 ${70 - 10 * ring}px Code`; c.save(); c.translate(e.x + R * Math.cos(a), e.y + R * Math.sin(a) + 150 * v * v); c.rotate(a + v * 2); c.fillText('*', 0, 8); c.restore(); } c.globalAlpha = 1; } c.restore(); }
// ================================================================ the story
const CX = -330, CY = -640, FS = 64, CH = 32, LH = 80, LAPX = 40, HOME = -72, BLINK = .9;
const words = 'while True del import for in'.split(' ');
function makeSim(C) {
  const s = {t: 0, fr: -1, log: [], cr: [], figs: [], bits: [], nums: [], fw: [], lit: 1, litT: 1, sweep: null, white: 0, dark: 0, code: {al: 1, top: -510, cp: 0, cc: '#fff', hl: '', tick: -9, txt: '', run: -9, err: -1e9, name: '', sel: -9, lines: null, at: -9, cx: CX}, ty: [], kp: 0, cam: {x: 0, y: -400, z: 1.12 * 1.27}, ct: {x: 0, y: -400, z: 1.12, k: 6}, qk: 0, qkv: 0, fx: [], frozen: 0, tw: new Map(), word: null, shut: 0, mob: 1500, brains: 0,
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
  s.shell = (x, y, col, n) => { s.fw.push({x, y, col, n, t0: s.t, rise: .8}); snd('rocket'); }; const quake = v => { s.qkv += v; }, flash = (x, y, r = 90) => s.fx.push({x, y, r, t0: s.t, d: .22});
  const P = (t, f, n, q, more) => at(t, () => pose(f, n, q, more)), turn = (t, f, d) => at(t, () => { f.d = d; });
  // ================================================ the tools of this story: edit any line, drop any number
  const GHOST = {};
  const ed = (t, old, neu, per = .05, who = me) => at(t, () => { const x = code.txt, i0 = old ? x.lastIndexOf(old) : x.length; let a = 0; while (a < old.length && a < neu.length && old[a] === neu[a]) a++; let z = 0; while (z < old.length - a && z < neu.length - a && old[old.length - 1 - z] === neu[neu.length - 1 - z]) z++; const gone = old.slice(a, old.length - z), add = neu.slice(a, neu.length - z), i = i0 + a, cc = who === GHOST ? CORAL : '#fff'; let cur = x, p = i + gone.length, q = s.t; s.ty = [{t: q, a: cur, cp: p, cc}]; s.typist = who; q += .06;
    for (let k = 0; k < gone.length; k++) { cur = cur.slice(0, p - 1) + cur.slice(p); p--; s.ty.push({t: q, a: cur, cp: p, cc, d: 1}); q += per * .7; } for (const ch of add) { cur = cur.slice(0, p) + ch + cur.slice(p); p++; s.ty.push({t: q, a: cur, cp: p, cc, k: 1, g: who === GHOST ? 1 : 0}); q += per * (.7 + .7 * rnd(p, add.length)) * (ch === '\n' ? 2.2 : ch === ' ' ? .5 : 1); } });
  const out = (ch, vx, vy) => { s.bits.push({ch: String(ch), x: lap.x + 34, y: -70, vx, vy: -vy, r: 0, w: (rnd(+ch, s.t) - .5) * 9, i: s.bits.length}); lap.tv += 12; snd('out', +ch); };
  const drop = (tl, ch, x, y0, size, soft = 0) => { at(Math.max(0, tl - .62), () => { const n = {ch, x, y0, size, tl, soft, y: -3000, r: soft === 1 ? .5 : soft ? 0 : (rnd(tl) - .5) * .1, k: 0}; s.nums.push(n); if (!soft) snd('incoming'); }); at(tl, () => { snd('count', soft ? 1 : 0, +ch); quake(soft ? 120 : 500 + size * .9); code.tick = s.t; lap.tv += soft ? 0 : 8; }); };
  code.txt = 'year = 2026\n'; code.cp = code.txt.length;
  // ------------------------------------------------ one line leads to the next
  at(.1, () => { go(me, HOME - 30, 1.35); }); P(1.5, me, 'lean', .9); at(1.55, () => snd('hm', 0)); at(2.0, () => { me.x = HOME; pose(me, 'kneel', 1.1); snd('cloth'); }); cam(.6, 0, -400, 1.12, 2);
  ed(2.35, '', 'n = 3', .08); Rn(3.05); P(3.2, me, 'heels', 1); P(3.5, me, 'heels', 1.2, {hd: -22}); at(3.6, () => snd('hm', 1)); P(3.95, me, 'kneel', 1.3);
  ed(4.1, '', '\nprint(n)', .06); Rn(4.85, () => out(3, 210, 620)); P(4.92, me, 'heels', 1.8, {lean: -20, lhx: -30, lhy: -50}); P(5.4, me, 'reach', 1.2, {hy: 60, lfx: -14, rfx: -5, lean: 30, rhx: 96, rhy: -60}); at(5.75, () => { snd('tock', 0); const p = s.bits[0]; p.vy = -300; p.vx = 60; p.rest = 0; }); P(6.0, me, 'kneel', 1.3); at(6.0, () => snd('idea'));
  ed(6.1, 'n = 3', 'n = 9', .1); Rn(6.6, () => out(9, 300, 760)); P(6.65, me, 'heels', 1.5, {hd: -16, rhx: 40, rhy: 40}); at(6.85, () => snd('laugh', 0, 1)); P(7.1, me, 'kneel', 1.4); cam(6.6, 40, -430, 1.08, 2);
  ed(7.25, 'print(n)', 'while n:\n    print(n)\n    n = n - 1', .042); P(8.75, me, 'heels', 1.2);
  Rn(9.0, () => { for (let i = 0; i < 9; i++) at2(.05 + i * .17, () => { out(9 - i, 120 + 420 * rnd(i, 5), 700 + 420 * rnd(i, 6)); code.tick = s.t; }); }); P(9.1, me, 'heelsup', 1.8, {lhx: -34, lhy: -40}); at(9.45, () => { pose(me, 'stand', 1.5); }); at(9.7, () => { pose(me, 'flex', 1.6); hop(me, 50, .3); }); at(10.15, () => { hop(me, 70, .34); snd('laugh', 0, 3); });
  // tidy up: this is the line that matters
  at(10.8, () => { pose(me, 'look', 1.1, {hd: 24}); }); P(11.1, me, 'think', 1.2); at(11.3, () => snd('idea')); P(11.45, me, 'kneel', 1.5); ed(11.6, '', '\nclear()', .07); cam(11.4, 30, -450, 1.05, 3);
  Rn(12.45, () => { for (let i = 0; i < 9; i++) at2(.05 + i * .12, () => { out(9 - i, 120 + 420 * rnd(i, 8), 700 + 420 * rnd(i, 9)); code.tick = s.t; }); }); at(12.6, () => { pose(me, 'stand', 1.6); go(me, 190, .5); }); at(13.15, () => { pose(me, 'flex', 1.6); }); at(13.42, () => { pose(me, 'leap', 2, {lean: 6, lfx: -50, lfh: 60, rfx: 50, rfh: 80, lhx: -60, lhy: 60, rhx: 60, rhy: 66}); me.hop = {t0: s.t, h: 210, d: .62}; snd('hop'); });
  at(13.5, () => { s.sweep = {t0: s.t, d: .3, x0: -420, x1: 900}; snd('sweep'); }); at(13.86, () => { s.sweep = null; s.bits = []; snd('gone'); }); at(14.05, () => { snap(me, 'cup'); pose(me, 'stand', 1.4); snd('thud', .4, 0); }); P(14.4, me, 'look', 1.1, {hd: 30}); turn(14.75, me, -1); P(14.75, me, 'look', 1.1, {hd: 26}); at(14.6, () => snd('hm', 0)); at(15.15, () => { pose(me, 'flex', 1.2); snd('laugh', 0, 2); });
  at(15.8, () => { me.d = 1; go(me, 330, .55); }); at(16.4, () => { me.d = 1; pose(me, 'recline', 1.1); me.back = 1; snd('sigh'); }); cam(15.8, 70, -430, 1.0, 2);
  // ------------------------------------------------ nobody is touching the keys
  cam(17.0, 40, -470, 1.1, 1.1); at(17.2, () => { code.cc = CORAL; code.cp = code.txt.indexOf('9') + 1; snd('ghost'); }); ed(17.9, 'n = 9', 'n = 20', .3, GHOST); P(18.35, me, 'recline', .8, {hd: -34}); ed(19.2, 'clear()', 'clear(all)', .3, GHOST); at(19.0, () => { me.d = -1; pose(me, 'sulk', 1.4, {lean: 0, hd: -14}); }); cam(19.1, 60, -470, 1.02, 2.2);
  at(20.1, () => { pose(me, 'stand', .9); }); P(20.6, me, 'hands', 1); turn(21.0, me, 1); P(21.0, me, 'look', 1.1); turn(21.4, me, -1); P(21.4, me, 'look', 1.1); at(20.7, () => snd('hm', 1));
  Rn(22.0, () => { snd('dread'); }); P(22.1, me, 'shock', .8, {hy: 140});
  // ------------------------------------------------ twenty
  drop(22.75, '20', -330, 0, 300); at(22.76, () => { pose(me, 'shock', 2.2); hop(me, 40, .25); }); cam(22.5, 55, -470, .8, 4);
  at(23.2, () => { code.hl = 'all'; me.mark = s.t; snd('mark'); }); P(23.2, me, 'hands', 1.6); P(23.45, me, 'pat', 1.8); at(23.5, () => snd('pat')); drop(23.75, '19', 460, 0, 300);
  at(23.8, () => { go(me, 160, .3, 'run'); snd('run2', .3); }); at(24.12, () => { me.d = -1; pose(me, 'kneel', 2); tw(lap, 'd', -1, .12); }); ed(24.25, 'clear(all)', 'clear()', .07); drop(24.75, '18', -330, 192, 300); at(24.6, () => { me.mark = 0; code.hl = ''; pose(me, 'heels', 1.4); snd('sigh'); });
  ed(25.15, 'clear()', 'clear(all)', .07, GHOST); at(25.5, () => { me.mark = s.t; code.hl = 'all'; snd('mark'); }); P(25.4, me, 'heels', 1.8, {hd: -40, lean: -14}); drop(25.75, '17', 460, 192, 300); P(25.7, me, 'kneel', 2); ed(25.85, 'clear(all)', 'clear()', .035); at(26.1, () => { me.mark = 0; code.hl = ''; }); ed(26.15, 'clear()', 'clear(all)', .02, GHOST); at(26.35, () => { me.mark = s.t; code.hl = 'all'; snd('mark'); pose(me, 'heels', 2, {hd: -40, lean: -14}); });
  drop(26.75, '16', 460, 384, 300); P(26.7, me, 'kneel', 2); ed(26.85, 'n - 1', 'n - 0', .08); at(27.2, () => { pose(me, 'heels', 1.6, {rhx: 60, rhy: 70}); snd('laugh', 0, 1); }); ed(27.55, 'n - 0', 'n - 4', .1, GHOST); P(27.8, me, 'heels', 2, {hd: -40, lean: -18}); cam(26.6, 60, -580, .74, 3);
  drop(28.1, '12', 460, 576, 340); drop(28.8, '8', 470, 794, 480); at(28.15, () => { pose(me, 'shock', 2.2, {hy: 60}); }); P(28.45, me, 'kneel', 2.2); ed(28.5, 'n - 4', 'n - 1', .05);
  at(29.0, () => { pose(me, 'carry', 2.2); lap.by = me; snd('grab'); }); at(29.3, () => { pose(me, 'wind', 2.4); }); at(29.5, () => { pose(me, 'punch', 3); lap.by = null; Object.assign(lap, {free: 1, vx: -1500, vy: -1500, vr: -12, r: 0}); snd('launch2'); }); at(30.4, () => { lap.free = 0; Object.assign(lap, {y: 0, r: 0, shut: 1}); snd('clack'); tw(code, 'al', 0, .12); snd('off'); });
  // ------------------------------------------------ and then nothing
  P(30.0, me, 'stand', 1); at(30.8, () => { pose(me, 'laugh', .8); snd('sigh'); }); cam(30.3, 190, -420, .92, 1.0); P(31.5, me, 'stand', .8); P(31.9, me, 'look', .7, {hd: -30});
  drop(32.5, '7', -40, 0, 640); at(32.52, () => { fling(me, 330, -420, 3); snd('sting'); }); cam(32.45, 160, -440, .74, 9); at(33.1, () => { up(me, 'guard', .22); me.d = 1; }); const X = 3000;
  at(33.4, () => { go(me, X, 2.5, 'run'); snd('run2', 2.5); snd('chase'); }); at(33.45, () => { s.ct = {fol: me, z: .74, k: 5, ox: 90, oy: -260}; }); drop(34.95, '6', 1450, 0, 640);
  at(35.95, () => { pose(me, 'laugh', .9); snd('pant'); s.ct = {x: X, y: -380, z: .98, k: 3}; }); turn(36.6, me, -1); P(36.6, me, 'look', 1); drop(37.1, '5', X - 440, 0, 640); at(37.12, () => { pose(me, 'shock', 2.4); hop(me, 40, .25); }); at(37.4, () => { me.d = 1; go(me, X + 120, .3, 'run'); }); drop(37.85, '4', X + 470, 0, 640); at(37.87, () => { pose(me, 'shock', 2.4); go(me, X + 40, .2, 'walk', E.out); me.d = 1; }); cam(37.3, X + 10, -470, .72, 4);
  // hold it up. if it never lands, it never counts
  at(38.45, () => { pose(me, 'look', 1.6, {hd: -50, lean: -12}); snd('gasp'); }); at(38.75, () => { pose(me, 'heave', 2.4); s.nums.push(s.held = {ch: '3', x: X + 60, y0: 0, size: 640, tl: 39.15, y: -3000, r: 0, hold: 1}); snd('incoming'); }); at(39.15, () => { s.held.caught = 1; me.vv.hy -= 900; pose(me, 'heave', 1.6, {hy: 118, lfx: -46, rfx: 44, lean: 0, hd: 0}); snd('catch'); quake(500); }); cam(39.3, X + 20, -400, .84, 1.6);
  at(39.9, () => { snd('strain1'); }); P(40.1, me, 'heave', .8, {hy: 130, lfx: -46, rfx: 44, lean: 0, hd: 0}); P(40.9, me, 'heave', .6, {hy: 104, lfx: -52, rfx: 50, lean: 4, hd: 10}); at(41.3, () => snd('creak')); P(41.9, me, 'heave', .6, {hy: 84, lfx: -58, rfx: 56, lean: 8, hd: 20}); at(42.2, () => { snd('creak'); }); P(42.55, me, 'heave', 1.6, {hy: 66, lfx: -64, rfx: 30, lean: -8, hd: 20});
  at(42.85, () => { me.tremble = 0; fling(me, -760, -160, -3); s.held.caught = 0; s.held.y0 = 0; s.held.drop = s.t; }); at(43.05, () => { snd('count', 0, 3); quake(1100); s.held.rest = 1; });
  // ------------------------------------------------ let go
  at(43.8, () => { up(me, 'sulk', .6, X - 215); me.d = 1; }); cam(43.5, X - 40, -400, .84, 2); P(44.5, me, 'sulk', .7, {hd: -30, lean: 0}); at(44.6, () => snd('heart')); drop(45.1, '2', X - 450, 410, 640); at(45.12, () => { pose(me, 'sulk', 2.4, {lhx: 14, lhy: 48, rhx: 30, rhy: 50, lean: 26, hd: 30}); });
  cam(45.6, X - 170, -190, 1.35, 1.4); drop(46.9, '1', X - 105, 0, 170, 1); P(47.3, me, 'sulk', 1, {lhx: 14, lhy: 40, rhx: 40, rhy: 30, lean: 16, hd: 6}); P(47.8, me, 'sulk', 1, {rhx: 88, rhy: -44, lean: 12, hd: 16}); at(48.05, () => snd('pat')); P(48.7, me, 'sulk', .8, {rhx: 88, rhy: -44, lean: -6, hd: -44});
  at(48.95, () => { s.nums.push(s.zero = {ch: '0', x: X - 200, y0: 0, tl: 50.0, size: 1000, y: -3000, r: 0, slow: 1}); snd('incoming2'); }); cam(48.8, X - 190, -460, .86, 3); P(49.45, me, 'sulk', 2, {lhx: 14, lhy: 48, rhx: 30, rhy: 50, lean: 30, hd: 34});
  at(50.0, () => { snd('zero'); quake(1500); s.white = s.t; }); at(50.32, () => { s.white = 0; s.nums = []; s.bits = []; s.dark = 1; s.lit = 0; s.litT = 0; me.mark = 0; code.al = 0; code.hl = ''; });
  // ================================================ dark
  at(50.6, () => { me.rag = null; me.going = null; me.x = -110; me.y = 0; me.d = 1; snap(me, 'sulk'); pose(me, 'sulk', 1, {lhx: 14, lhy: 48, rhx: 30, rhy: 50, lean: 30, hd: 34}); Object.assign(me.v, me.tg); Object.assign(lap, {x: LAPX, y: 0, r: 0, shut: 0, free: 0, by: null, d: -1}); you.on = 1; you.x = 158; you.d = -1; snap(you, 'kneel'); s.cam.x = 0; s.cam.y = -400; s.cam.z = 1.12 * 1.27; s.ct = {x: 0, y: -400, z: 1.12, k: 4}; s.lit = 0; s.litT = 0; code.txt = 'year = 2026'; code.cp = 11; code.cc = CORAL; code.top = -430; code.run = -9; });
  at(52.0, () => { code.al = 1; snd('ghost'); }); ed(52.9, 'year = 2026', 'year = 2027', .55, GHOST); at(54.1, () => { run(); s.shell(120, -1080, GOLD, 26); }); at(54.95, () => { s.lit = 1; });
  // somebody was sitting there all along
  cam(54.2, 10, -480, 1.0, 2); P(55.35, me, 'sulk', 1, {lhx: 14, lhy: 40, rhx: 46, rhy: 26, lean: 10, hd: -6}); at(55.5, () => s.shell(-250, -1000, TEAL, 22)); P(55.8, me, 'sulk', 1.2, {hd: -34, lean: -6}); P(56.4, me, 'sulk', 1.6, {rhx: 30, rhy: -60, lhx: 24, lhy: -50, lean: 14, hd: 20}); at(56.45, () => { snd('pat'); snd('hm', 0); }); at(56.7, () => s.shell(280, -1120, CORAL, 24));
  at(56.9, () => { pose(you, 'heels', 1.4, {rhx: 60, rhy: 72}); snd('hey'); }); for (let i = 0; i < 4; i++) P(57.1 + i * .17, you, 'heels', 2, {rhx: i % 2 ? 60 : 84, rhy: i % 2 ? 72 : 50}); at(57.35, () => { snd('gasp'); fling(me, -300, -460, -3); }); cam(57.3, -20, -400, 1.02, 4); at(58.0, () => { up(me, 'heels', .3); me.d = 1; }); at(58.35, () => { pose(me, 'arm', 2, {rhy: 20, lean: 12}); snd('hm', 1); }); at(58.5, () => { pose(you, 'stand', 1.4); });
  P(58.75, me, 'arm', 2, {rhy: -50, lean: 20}); P(59.0, me, 'arm', 2, {rhy: 26, lean: 12}); P(59.0, you, 'hands', 1.4, {lhx: 60, lhy: -10, rhx: 70, rhy: 0}); at(59.2, () => { pose(you, 'laugh', 1.2); you.gig = 1; snd('laugh', 1, 4); }); at(59.55, () => { pose(me, 'slump', 1.5); snd('sigh'); s.shell(-60, -1120, GOLD, 24); }); at(60.1, () => { pose(me, 'laughback', 1.2); me.gig = 1; snd('laugh', 0, 4); });
  at(60.9, () => { me.gig = you.gig = 0; go(me, 60, .28, 'run'); go(you, 138, .2); at2(.29, () => { me.d = 1; you.d = -1; pose(me, 'hug', 1.8); pose(you, 'hug', 1.8); snd('hug'); }); }); at(61.0, () => s.shell(240, -1050, TEAL, 24));
  // numbers from the sky, one more time
  at(62.1, () => { pose(me, 'look', 1.8, {hd: -46}); pose(you, 'look', 1.4, {hd: -40}); you.d = 1; snd('gasp'); }); at(62.25, () => { go(me, 20, .2); at2(.21, () => { me.d = 1; pose(me, 'duck', 2.2); }); }); [['2', 300], ['0', 450], ['2', 600], ['7', 750]].forEach(([ch, x], i) => { drop(62.75 + i * .22, ch, x, 0, 320, 2); }); cam(62.3, 340, -430, .84, 4); at(62.2, () => tw(code, 'al', 0, .25)); at(67.45, () => tw(code, 'al', 1, .3)); at(63.7, () => { pose(me, 'stand', 1.2); snd('hm', 0); }); at(63.8, () => { you.d = -1; pose(you, 'pat', 1); }); at(63.75, () => { s.shell(520, -1100, CORAL, 28); s.shell(150, -1200, GOLD, 24); });
  const HI = 200; at(64.3, () => { you.d = 1; go(you, 420, .4, 'run'); go(me, 180, .35, 'run'); at2(.41, () => { you.arc = {t0: s.t, d: .35, x0: you.x, x1: 600, h: 110, y1: HI + 8}; snd('hop'); }); at2(.5, () => { me.arc = {t0: s.t, d: .35, x0: me.x, x1: 420, h: 150, y1: HI + 8}; snd('hop'); }); at2(.86, () => { for (const f of [me, you]) { f.y = HI + 8; pose(f, 'bench', 1.6); } me.d = 1; you.d = -1; snd('step', 1); }); });
  for (const [t, x, y, k] of [[65.4, 300, -1150, TEAL], [65.8, 760, -1050, GOLD], [66.2, 480, -1300, CORAL], [66.7, 150, -1050, GOLD]]) at(t, () => s.shell(x, y, k, 28)); P(65.4, me, 'bench', 1, {hd: -28, lean: -14}); P(65.45, you, 'bench', 1, {hd: -28, lean: -14}); cam(65.3, 450, -620, .74, 2);
  // one small revenge
  at(67.0, () => { pose(me, 'bench', 1.4, {hd: 16, lean: 10}); snd('idea'); }); at(67.3, () => { me.arc = {t0: s.t, d: .4, x0: me.x, x1: 190, h: 60, y1: 0}; me.arc.y0 = HI; me.d = -1; pose(me, 'stand', 1.6); snd('hop'); at2(.42, () => { me.y = 0; snd('step', 1); go(me, 158, .15); at2(.16, () => { me.d = -1; pose(me, 'kneel', 2); }); }); }); cam(67.4, 230, -430, .75, 4); at(67.6, () => { code.cc = '#fff'; });
  ed(67.95, '', '\nclear()', .06); at(68.3, () => { pose(you, 'bench', 1.8, {lean: 20, hd: 10}); snd('hm', 1); }); P(68.55, me, 'heels', 1.6, {hd: 0}); at(68.55, () => { me.d = 1; }); at(68.65, () => { pose(you, 'bench', 2.2, {lhx: -60, lhy: 30, rhx: 70, rhy: 34, lean: -12}); snd('gasp'); });
  Rn(68.95, () => { s.sweep = {t0: s.t, d: .22, x0: 215, x1: 850, h: 205}; snd('sweep'); at2(.26, () => { s.sweep = null; s.nums = []; snd('gone'); fling(you, 0, 0, -1); at2(.02, () => { code.txt = 'year = 2027\n'; code.cp = 12; }); }); }); at(69.5, () => { me.gig = 1; pose(me, 'laughback', 1.3, {hy: 60, lfx: -30, rfx: 40}); snd('laugh', 0, 4); });
  at(69.95, () => { up(you, 'guard', .35); you.d = -1; }); at(70.2, () => { me.gig = 0; pose(me, 'stand', 2); me.d = -1; go(me, -900, 1.15, 'run'); snd('run2', 1.1); }); at(70.4, () => { go(you, -820, 1.2, 'run'); snd('laugh', 1, 3); }); at(70.8, () => { tw(lap, 'd', 1, .2); snd('cloth'); }); cam(69.9, 0, -400, 1.12, 5);
  ev.forEach((e, i) => e.i = i); ev.sort((a, b) => a.t - b.t || a.i - b.i);
  // ------------------------------------------------ time moves
  let n = 0;
  s.step = () => {
    s.fr++; let dt = 0; if (s.fr) { dt = speed(C, s.t) / 60; s.t += dt; }
    while (n < ev.length && ev[n].t <= s.t + 1e-6) ev[n++].f();
    for (let i = 0; i < later.length; i++) if (later[i].t <= s.t + 1e-6) later.splice(i--, 1)[0].f();
    while (s.ty.length && s.ty[0].t <= s.t) { const q = s.ty.shift(); code.txt = q.a; if (q.cp !== undefined) { code.cp = q.cp; code.cc = q.cc; } if (q.d) { s.kp++; snd('back'); } if (q.k) { s.kp++; code.at = s.t; snd(q.g ? 'gkey' : 'key'); } }
    for (const [k, v] of s.tw) { const u = cl((s.t - v.t0) / v.d); v.o[v.k] = mix(v.a, v.b, v.e(u)); if (u >= 1) s.tw.delete(k); }
    for (const f of [...s.figs, ...s.cr]) { if (!f.on) continue; const D = f.crowd && s.frozen ? 0 : dt; if (!D) continue;
      if (f.crowd && !f.foe && f.wake && s.t > f.wake && f.rag && !f.mixD) { up(f, 'guard', .4); f.d = rnd(f.k, 8) < .5 ? 1 : -1; }
      if (f.crowd && !f.foe && !f.rag && s.brains) { const sd = f.k % 3 ? -1 : 1, to = s.mob + sd * (330 + 520 * rnd(f.k, 6)); if (Math.abs(to - f.x) > 30) { f.kind = 'run'; f.d = to > f.x ? 1 : -1; f.x += f.d * (640 + 320 * rnd(f.k, 7)) * D; f.mv = 1; } else { f.mv = 0; f.d = -sd; if (s.t > (f.nx ?? 0)) { f.nx = s.t + .3 + .5 * rnd(f.k, s.fr); pose(f, ['guard', 'wind', 'flex', 'punch'][Math.floor(rnd(f.k, s.fr + 1) * 4)], 1.4); if (rnd(f.k, s.fr + 2) < .4) f.hop = {t0: s.t, h: 60, d: .3}; } } }
      if (f.rag) { if (f.mixD) { if (s.t - f.mixT >= f.mixD) { f.rag = null; f.mixD = 0; } } else ragStep(f, D, s); }
      if (f.going) { const g = f.going, u = cl((s.t - g.t0) / g.d); f.x = mix(g.a, g.b, g.e(u)); if (u >= 1) f.going = null; }
      const mv = f.going || f.mv && s.brains; f.gw += ((mv ? 1 : 0) - f.gw) * (1 - Math.exp(-D * (mv ? 20 : 16))); const px = f.px ?? f.x, st = f.kind === 'run' ? 400 : 164, p0 = f.ph; f.ph += Math.min(Math.abs(f.x - px), 60) / st / f.S; f.px = f.x; if (mv && !f.crowd && Math.floor(f.ph * 2) !== Math.floor(p0 * 2)) snd('step', f.kind === 'run' ? .8 : .5);
      if (f.hop) { const u = (s.t - f.hop.t0) / f.hop.d; f.y = u >= 1 ? 0 : 4 * f.hop.h * u * (1 - u); if (u >= 1) f.hop = null; }
      if (f.arc) { const a = f.arc, u = cl((s.t - a.t0) / a.d); f.x = mix(a.x0, a.x1, u); f.y = mix(a.y0 || 0, a.y1 || 0, u) + 4 * a.h * u * (1 - u); if (u >= 1) f.arc = null; }
      const typing = s.typist === f && (s.ty.length || s.t - code.at < .08); for (const k of KEYS) { let to = f.tg[k]; if (typing && k === 'lhy') to += 11 * (s.kp % 2); if (typing && k === 'rhy') to += 11 * ((s.kp + 1) % 2); if (f.gig && k === 'hy') to += 9 * Math.sin(s.t * 34); if (f.gig && k === 'hd') to += 7 * Math.sin(s.t * 34 + 1); if (s.tug && (f === me || f === you) && k === 'lean') to += 14 * Math.sin((s.t - s.tug) * 13) * (f === me ? 1 : -1); const w = 2 * Math.PI * FREQ[k] * f.q * (f.crowd ? 1.1 : 1), m = 2; for (let i = 0; i < m; i++) { f.vv[k] += ((to - f.v[k]) * w * w - f.vv[k] * 2 * .66 * w) * D / m; f.v[k] += f.vv[k] * D / m; } }
      const j = joints(f, s.t), hv = f.jx === undefined ? 0 : (j[2][0] - f.jx) / D; f.jx = j[2][0]; f.tuftv += ((-cl(hv, -1400, 1400) * .03 - f.tuft) * 300 - f.tuftv * 13) * D; f.tuft += f.tuftv * D; }
    s.cr = s.cr.filter(f => f.on); worldStep(s, dt);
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
  if (!f.on) return; const j = joints(f, s.t), S = f.S, w = LEN.w * S, d = f.d; if (f.mark) { const S0 = f.S; let x0 = 1e9, y0 = 1e9, x1 = -1e9; j.forEach((p, i) => { const r = i === 2 ? 40 : 16; x0 = Math.min(x0, p[0] - r); y0 = Math.min(y0, p[1] - r); x1 = Math.max(x1, p[0] + r); }); const v = s.t - f.mark; c.save(); c.globalAlpha = v < .2 ? .75 : .2 + .1 * Math.sin(s.t * 5); c.fillStyle = '#fff'; c.fillRect(x0 - 12, y0 - 12, x1 - x0 + 24, 12 - y0 + 6); c.restore(); } c.save(); c.globalAlpha = s.litT; c.lineCap = c.lineJoin = 'round';
  const foot = (k, a) => { const dx = a[0] - k[0], dy = a[1] - k[1], l = Math.hypot(dx, dy) || 1; let nx = -dy / l, ny = dx / l; if (nx * d < 0) { nx = -nx; ny = -ny; } const flat = a[1] > -14 * S; return [a[0] + (flat ? d * 15 : nx * 13 + dx / l * 4) * S, a[1] + (flat ? 0 : ny * 13 + dy / l * 4) * S]; };
  const SEL = f.box?.white && s.t - f.box.t0 < f.box.d; if (SEL) selbox(f, s, j); const body = (col, ex) => { c.strokeStyle = c.fillStyle = col; const W2 = w + ex; limb(j[1], j[3], j[4], W2 * .92); limb(j[0], j[7], j[8], W2); limb(j[0], j[9], j[10], W2); for (const [k, a] of [[7, 8], [9, 10]]) { const t = foot(j[k], j[a]); c.beginPath(); c.moveTo(...j[a]); c.lineTo(...t); c.lineWidth = W2 * .9; c.stroke(); }
    const mx = (j[0][0] + j[1][0]) / 2, my = (j[0][1] + j[1][1]) / 2, tx = j[1][0] - j[0][0], ty = j[1][1] - j[0][1], l = Math.hypot(tx, ty) || 1, b = (j.cv || 0) * S; c.beginPath(); c.moveTo(...j[0]); c.quadraticCurveTo(mx + ty / l * b, my - tx / l * b, ...j[1]); c.lineTo(mix(j[1][0], j[2][0], .5), mix(j[1][1], j[2][1], .5)); c.lineWidth = W2 * 1.05; c.stroke(); limb(j[1], j[5], j[6], W2 * .92); c.beginPath(); c.arc(...j[2], LEN.hr * S + ex / 2, 0, 7); c.fill();
    if (f.tail) { const hx = j[2][0] - j[1][0], hy = j[2][1] - j[1][1], hl = Math.hypot(hx, hy) || 1, ux = hx / hl, uy = hy / hl, bx = -uy * -d, by = ux * -d, p = (a, b) => [j[2][0] + (ux * a + bx * b + f.tuft * (a - 24) / 22) * S, j[2][1] + (uy * a + by * b) * S]; c.beginPath(); if (f.tail === 1) { c.moveTo(...p(26, 2)); c.lineTo(...p(45, 12)); c.lineTo(...p(42, 0)); c.lineTo(...p(60, 14)); } else { c.moveTo(...p(27, -4)); c.quadraticCurveTo(...p(54, -10), ...p(48, 12)); } c.lineWidth = 7 * S + ex; c.stroke(); } };
  if (s.white) body('#111', 0); else if (SEL && !f.box.slow) body('#111', 0); else { if (!SEL) body('#000', 7 * S); body(f.col, 0); }
  if (f.zap && s.t - f.zap < .4) { c.strokeStyle = '#ff2a1c'; c.lineWidth = 5; for (let k = 0; k < 9; k++) { const p = j[k + 1], q = Math.floor(s.fr / 3); c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 1; i < 5; i++) c.lineTo(p[0] + (rnd(k * 7 + i, q) - .5) * 110 * i * .6, p[1] + (rnd(k * 5 + i, q + 9) - .5) * 110 * i * .6); c.stroke(); } }
  c.restore();
  if (f.box) { const b = f.box, v = s.t - b.t0; if (v < b.d && !b.white) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; j.forEach((p, i) => { const r = i === 2 ? 38 * S : 14 * S; x0 = Math.min(x0, p[0] - r); y0 = Math.min(y0, p[1] - r); x1 = Math.max(x1, p[0] + r); y1 = Math.max(y1, p[1] + r); }); const m = 12; c.save(); { c.globalCompositeOperation = 'destination-over'; c.globalCompositeOperation = 'lighter'; c.globalAlpha = (b.friend ? .55 : .42) * (1 - v / b.d) ** 1.4; c.fillStyle = b.friend ? CORAL : '#cfd3da'; } c.fillRect(x0 - m, y0 - m, x1 - x0 + 2 * m, y1 - y0 + 2 * m); c.restore(); } }
}
function laptop(s) {
  const l = s.lap, d = l.d, rm = l.rum ? 3 * Math.sin(s.t * 90) : 0; c.save(); c.globalAlpha = s.litT; c.translate(l.x + rm, -l.y - (l.rum ? 4 * Math.abs(Math.sin(s.t * 57)) : 0)); c.rotate(l.r); c.scale(d, 1); c.lineJoin = 'round'; const a = cl(l.tilt, -.5, .5) * 26, q = pts => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); };
  if (l.shut) { q([[-14, -16], [56, -16], [18, -6], [-56, -6]]); c.fillStyle = '#e6e1d6'; c.strokeStyle = '#000'; c.lineWidth = 8; c.stroke(); c.fill(); q([[-56, -6], [18, -6], [18, 3], [-56, 3]]); c.fillStyle = '#5f5c57'; c.fill(); c.restore(); return; }
  q([[-14, -14], [56, -14], [18, 0], [-56, 0]]); c.fillStyle = '#8f8b84'; c.strokeStyle = '#000'; c.lineWidth = 8; c.stroke(); c.fill(); q([[-56, 0], [18, 0], [18, 4], [-56, 4]]); c.fillStyle = '#5f5c57'; c.fill(); c.strokeStyle = '#3f3c39'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-42 + i * 10, -3 - i * 3); c.lineTo(20 + i * 10, -3 - i * 3); c.stroke(); }
  q([[-14, -14], [56, -14], [74 + a, -72], [4 + a, -72]]); c.fillStyle = '#e6e1d6'; c.strokeStyle = '#000'; c.lineWidth = 8; c.stroke(); c.fill(); const m = [30 + a / 2, -43]; c.beginPath(); for (const [i, p] of [[8, -15], [-9, 3], [1, 3], [-6, 16], [11, -3], [1, -3]].entries()) i ? c.lineTo(m[0] + p[0], m[1] + p[1]) : c.moveTo(m[0] + p[0], m[1] + p[1]); c.closePath(); c.fillStyle = '#1c1c1c'; c.fill(); c.restore();
}
const colours = t => { const out = Array(t.length).fill('#d4d4d4'); for (const m of t.matchAll(/[A-Za-z_]+|\d+|[()]/g)) { const w = m[0], k = words.includes(w) ? '#c586c0' : /^\d/.test(w) ? '#b5cea8' : /[()]/.test(w) ? '#ffd700' : t[m.index + w.length] === '(' ? '#dcdcaa' : '#9cdcfe'; for (let i = 0; i < w.length; i++) out[m.index + i] = k; } return out; };
function codeDraw(s) {
  const k = s.code; if (k.al <= .01) return; const L = k.txt.split('\n'), rn = s.t - k.run; c.save(); c.globalAlpha = k.al; c.translate(CX, k.top); c.font = `500 ${FS}px Code`; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  if (rn >= 0 && rn < .5) { c.fillStyle = `rgba(215,218,224,${.8 * (1 - rn / .5) ** 1.6})`; const n = L[L.length - 1] ? L.length : L.length - 1; c.fillRect(-14, -58, Math.max(...L.map(t => t.length)) * CH + 28, n * LH - 2); }
  let p = 0; L.forEach((t, i) => { const q = colours(t), age = s.t - k.at, tick = s.t - k.tick; if (/print/.test(t) && tick >= 0 && tick < .3) { c.fillStyle = `rgba(200,204,212,${.45 * (1 - tick / .3)})`; c.fillRect(-8, i * LH - 56, t.length * CH + 16, 74); }
    if (k.hl && t.includes(k.hl)) { c.fillStyle = `rgba(255,255,255,${.8 + .2 * Math.sin(s.t * 12)})`; c.fillRect(t.indexOf(k.hl) * CH - 3, i * LH - 54, k.hl.length * CH + 6, 72); }
    [...t].forEach((ch, j) => { if (p + j === k.cp - 1 && age < .13) { c.fillStyle = `rgba(150,154,162,${.6 * (1 - age / .13)})`; c.fillRect(j * CH, i * LH - 54, CH, 72); } const h = k.hl && t.includes(k.hl) && j >= t.indexOf(k.hl) && j < t.indexOf(k.hl) + k.hl.length; c.fillStyle = h ? '#111' : q[j]; c.fillText(ch, j * CH, i * LH); });
    const g = k.cc === CORAL; if (k.cp >= p && k.cp <= p + t.length) { if (s.ty.length || s.t - k.at < .3 || (s.t / BLINK) % 1 < .56) { c.fillStyle = k.cc; c.fillRect((k.cp - p) * CH + 3, i * LH + (g ? 6 : 8), 28, g ? 10 : 6); } } p += t.length + 1; }); c.restore();
}
function draw(s) {
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.fillStyle = '#000'; c.fillRect(0, 0, W, H); const z = s.cam.z; c.translate(W / 2, H / 2 + cl(s.qk, -36, 36)); c.scale(z, z); c.translate(-s.cam.x, -s.cam.y);
  if (s.dark && s.litT < .02) { codeDraw(s); sky(s); return; } sky(s); codeDraw(s); worldDraw(s); if (s.white) { const j = joints(s.me, s.t); c.fillStyle = '#fff'; c.fillRect(s.me.x - 90, -230, 220, 240); } if (s.dark && s.litT < 1) c.globalAlpha = s.litT;
  if (s.word?.on) { const w = s.word; c.save(); c.translate(w.x, w.y); c.rotate(w.r); c.font = '600 190px Code'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; if (w.sel) { c.fillStyle = '#fff'; c.fillRect(-210, -140, 420, 150); } c.fillStyle = w.sel ? '#111' : '#569cd6'; c.fillText('True', 0, -3); c.restore(); }
  const low = f => f.pn === 'kneel' || f.pn === 'carry' || f.pn === 'prone' || f.pn === 'heels' || f.pn === 'heelsup'; if (s.lap.by) { figure(s.you, s); laptop(s); figure(s.me, s); if (s.lap.by === 'both') { laptop(s); } } else { figure(s.you, s); figure(s.me, s); laptop(s); }
  for (const e of s.fx) { const u = (s.t - e.t0) / e.d; c.save(); c.translate(e.x, e.y); if (e.ring) { c.strokeStyle = CORAL; c.globalAlpha = 1 - u; c.lineWidth = 14 * (1 - u); c.beginPath(); c.arc(0, 0, 60 + 420 * E.out(u), 0, 7); c.stroke(); } else { c.strokeStyle = '#fff'; c.lineCap = 'round'; for (let k = 0; k < 7; k++) { const a = k * 2 * Math.PI / 7 + e.t0 * 9, r0 = e.r * (.25 + .7 * E.out(u)), r1 = r0 + e.r * .5 * (1 - u); c.lineWidth = 7 * (1 - u); c.beginPath(); c.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); c.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); c.stroke(); } } c.restore(); }
}
