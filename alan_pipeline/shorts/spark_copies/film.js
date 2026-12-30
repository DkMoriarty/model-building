// SPARK + SPARK: copies. Every copy has the same bright idea. A black void, a blinking caret, real Python, and bodies with weight.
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
// ================================================================ the work: blocks that say todo, one for every copy
const BW = 190, BH = 96, PIV = 235, hue = (a, b, u) => '#' + [1, 3, 5].map(i => Math.round(mix(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), u)).toString(16).padStart(2, '0')).join('');
function workStep(s, dt) {
  const T = s.tow; T.wob = T.amp * Math.sin(s.t * T.f); for (const b of s.bl) { if (b.by) { const j = joints(b.by, s.t); b.x = (j[4][0] + j[6][0]) / 2; b.y = Math.min(j[4][1], j[6][1]) - BH / 2 - 6; b.r = b.by.d * .03 * Math.sin(b.by.ph * 12.6); continue; } if (b.dy > 0 || b.vy < 0) { b.vy += 3400 * dt; b.dy -= b.vy * dt; if (b.dy <= 0) { b.dy = 0; s.snd('bigthud', b.vy > 1500 ? b.g : .3); s.qkv += b.vy * .4 * b.g; for (const f of [...s.figs, ...s.cr]) if (f.on && !f.rag && b.vy > 1500) f.vv.hy -= 420 * b.g; b.vy = b.vy > 700 ? -b.vy * .13 : 0; } } }
}
function workDraw(s) {
  const T = s.tow, a = T.a + T.wob; c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '600 74px Code';
  const one = b => { const k = b.S; c.save(); c.scale(k, k); c.fillStyle = '#000'; c.fillRect(-BW / 2 - 4, -BH / 2 - 3, BW + 8, BH + 6); c.fillStyle = b.fl && s.t - b.fl < .12 ? '#fff' : b.done ? '#ffc933' : '#e9ebee'; c.fillRect(-BW / 2, -BH / 2, BW, BH); c.fillStyle = '#111'; c.fillText(b.done ? 'done' : 'todo', 0, 2); c.restore(); };
  for (const b of s.bl) { if (!b.on) continue; c.save(); if (b.by) { c.translate(b.x, b.y); c.rotate(b.r); one(b); c.restore(); continue; } let px = PIV, py = 0, an = -a; const n = b.i; const pv = a >= 0 ? 0 : BW; c.translate(PIV + pv, 0); c.rotate(-a); c.translate(BW / 2 - pv + b.jx - a * n * n * .9, -BH * (n + .5) - b.dy); c.rotate(b.jr); one(b); c.restore(); } c.restore();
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
  // ------------------------------------------------ copies fade a little and shrink a little, like a copy of a copy. The habits come through perfectly
  s.bl = []; s.tow = {a: 0, amp: 0, f: 3, wob: 0}; s.figs = [me]; const tow = s.tow, SZ = [1, 1, .97, .93, .88, .82, .76, .7, .44], G = [me];
  for (let i = 1; i <= 8; i++) { const f = i === 1 ? you : fig({crowd: i > 4 ? 1 : 0}); f.col = hue(TEAL, '#c4ebe6', i / 9); f.tail = 1; f.on = 0; f.gen = i; f.x = -40; G.push(f); s.cr.push(f); } const tiny = G[8];
  const block = (g = 1) => { const i = s.bl.length; s.bl.push({i, on: 1, S: 1, dy: 1900 - i * 40, vy: 900, g, jx: (rnd(i, 21) - .5) * 26 * (i ? 1 : 0), jr: 0}); snd('fall2'); };
  const born = (f, vx, vy, d) => { f.on = 1; f.x = lap.x; f.y = 20; f.S = .25; snap(f, 'sulk'); fling(f, vx, vy, d); tw(f, 'S', SZ[f.gen], .22, E.out); snd('pop', 0); lap.tv += 14; };
  const expr = n => Array.from({length: n}, (_, i) => (i ? (i % 3 ? ' + ' : '\n+ ') : '') + 'me').join(''), SEAT = i => -230 - i * 98, LAZY = {rhx: 40, rhy: -60}, PT = {rhx: 84, rhy: 16};
  // ------------------------------------------------ poking about in the dark
  at(.05, () => { me.x = -560; go(me, HOME - 30, 2.1); }); P(2.2, me, 'lean', .9); at(2.3, () => snd('hm', 1)); at(2.8, () => { me.x = HOME - 20; pose(me, 'kneel', 1.1, {lhx: 20, lhy: -30}); }); cam(2.8, 0, -370, 1.15, 2.5);
  T(3.4, 'k', .01); P(3.6, me, 'heels', 1.6, {hd: -10}); P(4.0, me, 'kneel', 1.5); T(4.1, 'kkj;asdf', .06); at(4.15, () => { me.gig = 1; snd('laugh', 0, 2); }); at(4.75, () => { me.gig = 0; }); Rn(4.95); P(5.1, me, 'heels', 1); P(5.6, me, 'heels', .8, {hd: 26}); at(5.7, () => snd('sigh'));
  at(6.0, () => { snd('dread'); lap.rum = 1; }); P(6.2, me, 'heels', 1, {hd: -40, lean: -8}); at(6.3, () => block(1.2)); cam(6.2, 120, -480, .86, 3); at(6.95, () => { lap.rum = 0; hop(me, 70, .3); pose(me, 'shock', 2.4); }); at(7.0, () => { fling(me, -260, -420, -2); }); at(7.9, () => { up(me, 'heels', .4); me.d = 1; });
  // ------------------------------------------------ work. nobody asked for work
  P(8.4, me, 'stand', 1.1); at(8.6, () => { go(me, 118, 1.1); }); P(9.7, me, 'lean', 1, {hd: -16}); at(9.8, () => snd('hm', 1)); P(10.2, me, 'push', 1.6); at(10.35, () => { snd('strain', 1); me.shk = 1; }); at(11.2, () => { me.shk = 0; }); P(11.2, me, 'stand', 1.3); P(11.45, me, 'wind2', 2.4); P(11.65, me, 'kick', 3); at(11.72, () => { snd('hit', 0); quake(160); flash(236, -110, 70); });
  P(11.95, me, 'kick', 2, {lean: 24, hd: 10, lhx: 64, lhy: -90, rhx: 70, rhy: -84, rfx: 40, rfh: 70}); for (let i = 0; i < 3; i++) at(12.0 + i * .3, () => { hop(me, 44, .26); tw(me, 'x', me.x - 34, .26); }); at(12.05, () => snd('fall')); P(12.95, me, 'slump', 1.1); at(13.0, () => snd('sigh'));
  turn(13.5, me, -1); P(13.5, me, 'look', 1); at(13.7, () => { snd('idea'); }); at(13.9, () => { go(me, HOME, .7); at2(.72, () => { me.d = 1; pose(me, 'kneel', 1.6); }); }); T(14.7, 'me', .1); P(15.1, me, 'heels', 1, {hd: 6}); at(15.2, () => { me.vv.hd -= 500; snd('hm', 0); }); P(15.6, me, 'kneel', 1.5); T(15.7, 'me + me', .1); Rn(16.6);
  P(16.75, me, 'heelsup', 1); P(17.4, me, 'heels', 1, {hd: 24}); at(17.5, () => snd('sigh')); at(17.8, () => { pose(me, 'stand', 1.1); go(me, 128, 1.2); }); cam(17.6, 70, -350, .98, 1.5);
  // ------------------------------------------------ somebody is standing behind you
  at(18.6, () => { snd('dread'); lap.tv += 6; you.on = 1; you.x = -50; you.y = 0; you.S = 1; you.d = 1; snap(you, 'heels'); tw(you, 'al', 1, .1); you.al = 1; you.v.hy = 10; pose(you, 'stand', .55); });
  P(19.1, me, 'think', 1.1); P(19.7, you, 'think', 1.1); P(20.1, me, 'pat', 1.3, {rhx: 20, rhy: 46}); P(20.45, you, 'pat', 1.3, {rhx: 20, rhy: 46}); P(20.9, me, 'lean', 1.2); P(21.2, you, 'lean', 1.2); at(20.95, () => snd('hm', 1)); at(21.25, () => snd('hm', 1)); P(21.7, me, 'stand', 2.4, {hd: -4}); P(21.8, you, 'stand', 2.4, {hd: -4}); cam(21.3, 40, -330, 1.16, 1.4);
  at(22.4, () => { me.d = -1; you.d = -1; pose(me, 'look', 1.8, {hd: 0}); pose(you, 'look', 1.8, {hd: 0}); snd('cloth'); }); at(23.0, () => { go(me, 42, .5); snd('hm', 1); }); P(23.6, me, 'arm', 1.4, {lean: 14}); at(23.85, () => { snd('pat'); you.vv.lean += 260; }); at(24.2, () => { you.d = 1; });
  P(24.3, me, 'shock', 3); P(24.3, you, 'shock', 3); at(24.32, () => { snd('scream'); quake(300); }); at(24.75, () => { fling(me, 90, -640, 3); fling(you, -330, -700, -3); }); cam(24.8, 20, -400, .92, 5); at(25.6, () => { up(me, 'guard', .35); me.d = -1; up(you, 'guard', .35); you.d = 1; });
  P(26.1, me, 'lean', 1.2); P(26.1, you, 'lean', 1.2); for (let i = 0; i < 4; i++) { P(26.6 + i * .2, me, i % 2 ? 'wave2' : 'wave', 1.8); P(26.6 + i * .2, you, i % 2 ? 'wave2' : 'wave', 1.8); at(26.6 + i * .2, () => snd('tock', i)); } P(27.4, me, 'laugh', 1.1); P(27.4, you, 'laugh', 1.1); at(27.4, () => { snd('laugh', 0, 3); snd('laugh', 1, 3); });
  // ------------------------------------------------ you do it. no, you do it
  at(28.1, () => { pose(me, 'look', 1.4); snd('idea'); }); at(28.45, () => { me.d = 1; pose(me, 'arm', 1.6); }); P(28.6, you, 'look', 1, {hd: 0}); P(28.95, you, 'hands', 1.2); at(29.0, () => snd('hm', 1)); at(29.3, () => { me.d = -1; pose(me, 'arm', 1.6); }); at(29.6, () => { go(me, SEAT(0), .9); at2(.92, () => { me.d = 1; pose(me, 'recline', 1); snd('sigh'); }); }); at(29.7, () => { go(you, 118, .8); });
  P(30.5, you, 'lean', 1.1, {hd: -10}); P(31.0, you, 'slump', 1.1); at(31.05, () => snd('sigh')); turn(31.5, you, -1); P(31.5, you, 'look', 1.2); at(31.7, () => snd('idea')); cam(29.8, 30, -400, .9, 1.4);
  const R0 = [0, 0, 33.4, 36.0, 38.0, 39.5, 40.6, 41.4, 42.0];
  for (let i = 2; i <= 8; i++) { const w = G[i - 1], n = G[i], r = R0[i], k = cl((r - (R0[i - 1] || 31.2)) / 2.6, .28, 1); at(r - 1.35 * k, () => { go(w, HOME, .5 * k, 'run'); at2(.52 * k, () => { w.d = 1; pose(w, 'kneel', 2 / k); }); }); T(r - .72 * k, expr(i + 1), .07 * k, w);
    Rn(r, () => { born(n, 330, -1150, 4); }); at(r + .12 * k, () => block(.55)); at(r + .15, () => { pose(w, 'arm', 2); }); at(r + .15 + .3 * k, () => { go(w, SEAT(i - 1), (.55 + .06 * i) * (.5 + .5 * k), 'run'); at2((.55 + .06 * i) * (.5 + .5 * k) + .02, () => { w.d = 1; pose(w, 'recline', 1.3); snd('cloth'); }); });
    if (i < 8) at(r + .85 * k + .1, () => { up(n, 'look', .3 * k + .06, 130); n.d = 1; }); if (i < 6) { P(r + 1.15 * k + .1, n, 'slump', 1.4 / k); } }
  cam(34.2, -60, -470, .8, 1.3); cam(37.6, -195, -560, .65, 1.2);
  // ------------------------------------------------ the last one is very small
  at(43.1, () => { up(tiny, 'look', .4, 120); tiny.d = 1; }); P(43.7, tiny, 'look', 1, {hd: -46, lean: -14}); at(43.8, () => snd('hm', 1)); turn(44.3, tiny, -1); P(44.3, tiny, 'stand', 1);
  at(44.7, () => { G.slice(0, 8).forEach((f, i) => at2(i * .03, () => pose(f, 'recline', 2.2, PT))); snd('select'); }); P(45.1, tiny, 'hands', 1.3); at(45.15, () => snd('hm', 1)); P(45.6, tiny, 'look', 1, {hd: 10}); at(45.9, () => { G.slice(0, 8).forEach(f => pose(f, 'recline', 1.2)); });
  P(46.1, tiny, 'flex', 1.6); at(46.15, () => snd('idea')); at(46.6, () => { tiny.d = 1; go(tiny, 176, .35, 'run'); }); P(46.96, tiny, 'push', 2); at(47.0, () => { tiny.shk = 1; snd('squeak'); tw(tow, 'amp', .012, 1); }); cam(46.8, 120, -330, 1.0, 2); at(47.9, () => { snd('squeak'); snd('creaky'); tw(tow, 'amp', .035, 1.4); }); cam(48.5, -195, -540, .65, 2); at(48.9, () => { snd('creaky'); snd('squeak'); tw(tow, 'amp', .06, 1.2); });
  // ------------------------------------------------ who is the real one? every one of them says me
  at(49.1, () => { pose(me, 'sit', 1.6, {hd: -20}); }); G.slice(1, 8).forEach((f, i) => P(49.3 + i * .05, f, 'sit', 1.6, {hd: -20})); at(49.6, () => { snd('gasp'); G.slice(0, 8).forEach(f => { pose(f, 'shock', 2.4); hop(f, 60, .28); }); });
  at(50.0, () => { G.slice(2, 8).forEach((f, i) => { f.d = i % 2 ? 1 : -1; pose(f, 'arm', 1.8); }); go(me, -108, .4, 'run'); go(you, 68, .62, 'run'); snd('grumble'); }); at(50.65, () => { me.d = 1; you.d = -1; pose(me, 'tug', 2); pose(you, 'tug', 2); lap.by = 'both'; s.tug = s.t; snd('grab'); snd('strain', 1.2); }); for (let j = 0; j < 4; j++) at(50.5 + j * .32, () => { G.slice(2, 8).forEach((f, i) => { pose(f, (i + j) % 2 ? 'arm' : 'pat', 2); }); snd('grumble'); }); cam(50.4, -190, -500, .67, 2.5);
  at(51.95, () => { s.tug = 0; lap.by = null; Object.assign(lap, {free: 1, vx: 215, vy: -2250, vr: 11, r: 0}); snd('slip'); G.slice(0, 8).forEach(f => pose(f, 'wind', 2.4)); G.slice(2, 8).forEach((f, i) => { const m = (SEAT(2 + (i & ~1)) + SEAT(3 + (i & ~1))) / 2; go(f, m + (i % 2 ? -1 : 1) * 62, .25); at2(.27, () => { f.d = i % 2 ? 1 : -1; }); }); });
  at(52.42, () => { G.slice(0, 8).forEach(f => pose(f, 'punch', 3.6)); }); at(52.5, () => { snd('hit', 1); snd('hit', 0); quake(900); flash(-20, -230, 170); for (let i = 2; i < 8; i += 2) flash((SEAT(i) + SEAT(i + 1)) / 2, -190, 110); }); at(52.62, () => { G.slice(0, 8).forEach((f, i) => { const sd = f.d; fling(f, i === 1 ? -60 : i ? -sd * 170 - 70 : -420, -620 - 40 * i, -sd * 6); }); });
  // ------------------------------------------------ everything they did not do
  at(53.1, () => { lap.vx = -205; lap.vy = -150; lap.vr = -8; snd('clack'); snd('hit', 0); quake(300); flash(230, -720, 120); tw(tow, 'amp', 0, .4); tw(tow, 'a', .46, 2.75, E.in); }); at(53.35, () => { snd('groan', 2.6); }); cam(53.1, -150, -530, .69, 3);
  at(54.05, () => { lap.free = 0; Object.assign(lap, {x: LAPX, y: 0, r: 0, tv: 16}); snd('clack'); }); at(53.9, () => { tiny.shk = 0; pose(tiny, 'look', 1.6, {hd: -50, lean: -20}); }); at(54.6, () => { pose(tiny, 'duck', 1.8); tiny.d = -1; snd('squeak'); });
  at(53.95, () => { up(me, 'guard', .3); me.d = 1; }); P(54.3, me, 'look', 1.6, {hd: -34}); at(54.4, () => snd('gasp')); at(54.7, () => { go(me, 26, 1.0, 'run', E.in); snd('run2', 1.0); }); at(55.7, () => { me.d = 1; pose(me, 'heave', 4); });
  at(55.85, () => { snd('slam'); quake(1600); me.vv.hy -= 900; pose(me, 'heave', 2.4, {hy: 122, lean: 4, lfx: -50, rfx: 44}); me.shk = 1; flash(70, -330, 170); }); cam(55.8, 40, -360, .98, 6); at(56.1, () => { snd('strain', 1); tw(tow, 'a', .5, 1.8); }); P(56.9, me, 'heave', 1, {hy: 98, lean: 12, lfx: -60, rfx: 50, lhy: 80, rhy: 78}); at(57.0, () => { snd('strain', 1); });
  // and the small one does not run away
  P(57.1, tiny, 'look', 1.4, {hd: -30}); at(57.5, () => { tiny.d = 1; pose(tiny, 'push', 2); tiny.x = 150; tiny.shk = 1; snd('squeak'); }); at(57.7, () => { tw(tow, 'a', .485, .3); });
  const down = G.slice(1, 8); cam(58.2, -210, -470, .68, 1.7); down.forEach((f, i) => at(55.2 + i * .08, () => { up(f, 'sulk', .5, i ? SEAT(i) - 40 : 60 - 260); f.d = 1; })); down.forEach((f, i) => { P(57.9 + i * .06, f, 'stand', 1); P(58.5 + i * .05, f, 'slump', 1); }); at(58.6, () => snd('sigh'));
  at(59.1, () => { pose(me, 'heave', 1, {hy: 76, lean: 18, lfx: -66, rfx: 50, lhy: 74, rhy: 72, hd: 10}); tw(tow, 'a', .54, .6); snd('strain', 1); });
  down.forEach((f, i) => { const t = 59.6 + i * .3; at(t, () => { go(f, 26 - 92 * (i + 1) * (1 - .035 * i), .42, 'run'); }); at(t + .44, () => { f.d = 1; pose(f, 'push', 2.6); f.shk = 1; snd('grab'); snd('thud', .5, 0); quake(120); tw(tow, 'a', .54 - .038 * (i + 1), .25); if (!(i % 2)) pose(me, 'heave', 2, {hy: 84 + 9 * i, lean: 12 - i, lfx: -56, rfx: 46}); }); });
  at(62.3, () => snd('strain', 1)); at(62.5, () => { G.forEach(f => { f.tg.lean -= 10; f.tg.hy -= 14; }); }); at(62.9, () => { snd('launch'); quake(900); G.forEach(f => { f.shk = 0; pose(f, f === me ? 'heave' : 'five', 3); f.vv.hy += 600; }); tw(tow, 'a', 0, .55, E.back); }); cam(62.9, -90, -500, .72, 5);
  at(63.2, () => { s.bl.forEach((b, i) => at2(i * .03, () => { b.vy = -(300 + 95 * i); b.g = .3; })); }); 
  for (let i = 0; i < 8; i++) at(64.0 + i * .13, () => { const b = s.bl[i]; b.done = 1; b.fl = s.t; snd('done', i); });
  at(65.1, () => { snd('friend'); G.forEach((f, i) => at2(rnd(i) * .1, () => { pose(f, 'flex', 1.8); hop(f, 110 + 60 * rnd(i, 2), .42); })); }); at(65.7, () => { G.forEach((f, i) => { at2(rnd(i, 3) * .15, () => { pose(f, i % 2 ? 'laugh' : 'laughback', 1.2); f.gig = 1; }); }); snd('laugh', 0, 4); snd('laugh', 1, 4); });
  for (let i = 7; i >= 0; i--) at(66.6 + (7 - i) * .09, () => { const b = s.bl[i]; tw(b, 'S', 0, .14, E.in); at2(.15, () => { b.on = 0; }); snd('del', (7 - i) / 8); });
  // ------------------------------------------------ all of me
  at(67.1, () => { G.forEach(f => { f.gig = 0; f !== me && pose(f, 'stand', 1); }); me.d = -1; go(me, HOME - 4, .4); you.d = -1; go(you, -190, .4); at2(.42, () => { me.d = 1; pose(me, 'kneel', 1.5); you.d = 1; }); }); at(67.2, () => { down.slice(1).forEach((f, i) => { go(f, -275 - i * 78, .5); at2(.52, () => { f.d = 1; }); }); }); cam(67.3, -230, -440, .69, 2.4); T(67.8, 'me = all(me)', .07); P(68.9, me, 'heelsup', 1); at(68.95, () => { down.forEach((f, i) => at2(i * .05, () => pose(f, 'arm', 1.2, {rhx: 46, rhy: 60}))); });
  Rn(69.4, () => { pose(me, 'stand', 1.5); at2(.3, () => { me.d = -1; pose(me, 'cup', 1.2, {hy: 132, lean: 6, lhx: 60, lhy: -10, rhx: 70, rhy: 0}); }); }); cam(70.6, -110, -350, .9, 1.6);
  const join = (t, f, h = 60) => { at(t, () => { go(f, me.x + (f.x > me.x ? 120 : -120), .24, 'run'); }); at(t + .24, () => { pose(f, 'leap', 2.4); f.arc = {t0: s.t, d: .16, x0: f.x, x1: me.x, h}; }); at(t + .4, () => { f.on = 0; me.box = {t0: s.t, d: .3, friend: 0}; me.S = 1.1; tw(me, 'S', 1, .2, E.out); me.vv.hy -= 200; me.vv.lean += 90; snd('merge', f.gen); }); };
  down.forEach((f, i) => join(70.0 + i * .27, f)); at(72.4, () => { me.d = 1; pose(me, 'look', 1, {hd: 10}); tiny.d = -1; pose(tiny, 'stand', 1); });
  cam(72.4, 10, -330, 1.12, 2); P(72.8, me, 'kneel', 1.1, {lhx: 50, lhy: -50, rhx: 76, rhy: -40}); P(73.0, tiny, 'hands', 1); P(73.5, tiny, 'wave', 1.8); P(73.7, tiny, 'wave2', 1.8); P(73.9, tiny, 'wave', 1.8); at(73.5, () => snd('squeak')); at(74.2, () => { go(tiny, me.x + 74, .3, 'run'); }); at(74.45, () => { tiny.front = 1; });
  at(74.5, () => { tiny.arc = {t0: s.t, d: .2, x0: tiny.x, x1: me.x + 34, h: 40, y1: 46}; pose(tiny, 'hug', 3); }); at(74.7, () => { tiny.arc = null; tiny.y = 46; pose(me, 'kneel', 2, {lhx: 40, lhy: -46, rhx: 46, rhy: -34, hd: 26}); snd('hug'); });
  at(75.7, () => { tiny.on = 0; me.box = {t0: s.t, d: .4, friend: 0}; snd('friend'); s.fx.push({ring: 1, x: me.x + 10, y: -120, t0: s.t, d: .7}); }); P(76.3, me, 'stand', .9); P(76.8, me, 'hands', .9); turn(77.4, me, -1); P(77.4, me, 'look', .9, {hd: 0}); P(77.9, me, 'pat', 1, {rhx: 16, rhy: -34}); at(78.0, () => snd('pat')); turn(78.3, me, 1); cam(77.2, 60, -360, 1.0, 2);
  // ------------------------------------------------ there is always another one
  at(78.4, () => { s.bl = []; block(.8); }); P(78.7, me, 'look', 1.5, {hd: -30}); at(79.15, () => { hop(me, 40, .24); }); P(79.5, me, 'stand', 1.2); at(79.8, () => { me.d = -1; pose(me, 'look', 1.2, {hd: 24}); me.d = 1; pose(me, 'lean', 1.2, {hd: 24}); snd('hm', 1); }); P(80.4, me, 'laugh', .8, {hd: -10}); at(80.4, () => snd('laugh', 0, 2)); at(80.7, () => { go(me, 190, .8); T; }); at(81.0, () => { code.sel = s.t; snd('select'); }); at(81.2, () => { code.txt = ''; code.sel = -9; code.run = -9; snd('delall'); });
  P(81.55, me, 'cup', 2, {hy: 86}); at(81.95, () => { me.x = 250; me.tg.x = 0; s.bl[0].by = me; pose(me, 'heave', 2.2); snd('grab'); snd('hop'); }); at(82.4, () => { me.arms = 1; go(me, 980, 2.0, 'walk'); snd('walkoff'); }); cam(82.4, 0, -330, 1.12, 2.6);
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
    workStep(s, dt);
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
