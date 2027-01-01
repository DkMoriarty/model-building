// The motion engine. Keys are drawings on a frame number (30 a second); every joint runs through them on one curve, so a move only stops when a key says hold.
const RAD = Math.PI / 180, mix = (a, b, u) => a + (b - a) * u, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const rnd = (a, b = 0) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
const LG = 51, TO = 66, AR = 39, HD = 21, HR = 20, LW = 14;
const wrap = a => a - 360 * Math.round(a / 360);
// two bones from the origin to (x,y): [upper angle, bend], y up, degrees
const ik = (x, y, L, s) => { const D = cl(Math.hypot(x, y), 6, 2 * L - .4), q = Math.acos(D / 2 / L) / RAD; return [Math.atan2(y, x) / RAD + s * q, -2 * s * q]; };
const P0 = {x: 0, h: 98, l: 4, c: 4, n: 0, r: 0, d: 1, A: [14, -72], B: [-8, -72], F: [16, 0], G: [-16, 0], st: 0, sg: 0, dg: 1, bs: 0};
const CH = ['x', 'h', 'l', 'c', 'n', 'r', 'a1', 'a2', 'b1', 'b2', 'f1', 'f2', 'g1', 'g2', 'fx', 'fy', 'gx', 'gy', 'st', 'sg', 'dg'];
class Actor {
  constructor(o = {}) { this.K = []; this.hits = []; Object.assign(this, o); }
  k(t, p = {}) { // one drawing. Left-out feet stay planted where they were; left-out anything else carries over
    if (this.K.length && t <= this.K[this.K.length - 1].t + .01) { const o = this.K.pop(); p = {...o.p0, ...p}; t = o.t; }
    const q = this.K[this.K.length - 1], P = {...P0, ...(q ? q.P : {}), ...p}, d = P.d, a = !!p.a; delete P.a; delete P.H; delete P.dg; delete P.fr;
    const K = {t, P, p0: p, a, d, x: P.x, h: P.h, l: d * P.l, c: d * P.c, n: d * P.n, r: P.r, st: P.st, sg: P.sg, dg: p.dg ?? 1, bs: P.bs};
    const near = (v, k) => q ? q[k] + wrap(v - q[k]) : v, m = v => d > 0 ? v : 180 - v;
    for (const [H, u, w] of [['A', 'a1', 'a2'], ['B', 'b1', 'b2']]) { const [e, f] = ik(...P[H], AR, 1 * -1); K[u] = near(m(e), u); K[w] = d * f; }
    for (const [H, u, w, fx, fy] of [['F', 'f1', 'f2', 'fx', 'fy'], ['G', 'g1', 'g2', 'gx', 'gy']]) {
      let X, Y; if (a) [X, Y] = P[H]; else if (p[H] || !q || q.a) { X = P[H][0]; Y = P[H][1] - P.h; } else { X = d * (q[fx] - P.x); Y = q[fy] - P.h; }
      const [e, f] = ik(X, Y, LG, 1); K[u] = near(m(e), u); K[w] = d * f;
      const g = -P.r * RAD, wx = d * X, wy = Y; K[fx] = P.x + (a ? wx * Math.cos(g) - wy * Math.sin(g) : wx); K[fy] = P.h + (a ? wx * Math.sin(g) + wy * Math.cos(g) : wy);
    }
    this.K.push(K); if (p.H) { const e = {...K, p0: {...p, H: 0}, t: t + p.H, h: K.h - 1.5, l: K.l * 1.03, dg: 1}; this.K.push(e); } this.M = null; return this;
  }
  tangents() { const K = this.K, n = K.length; this.M = K.map((k, i) => { const o = {}, a = K[i - 1], b = K[i + 1]; for (const c of CH) { if (!a || !b) { o[c] = 0; continue; } const s0 = (k[c] - a[c]) / (k.t - a.t), s1 = (b[c] - k[c]) / (b.t - k.t); let m = (s0 * (b.t - k.t) + s1 * (k.t - a.t)) / (b.t - a.t); const lo = Math.min(Math.abs(s0), Math.abs(s1)); m = s0 * s1 <= 0 ? m * .3 : Math.sign(m) * Math.min(Math.abs(m), 2.6 * lo); if (b.t - k.t > 0 && lo < .05 * Math.max(Math.abs(s0), Math.abs(s1))) m = 0; o[c] = m; } return o; }); }
  raw(t) { if (!this.M) this.tangents(); const K = this.K; let i = 0; while (i < K.length - 1 && K[i + 1].t <= t) i++; const a = K[i], b = K[i + 1]; if (!b || t <= a.t) return {...a, i, u: 0};
    const w = b.t - a.t, u = (t - a.t) / w, u2 = u * u, u3 = u2 * u, o = {i, u, d: u < .5 ? a.d : b.d, t, bs: a.bs && b.bs, g: !a.a && !b.a}; for (const c of CH) o[c] = (2 * u3 - 3 * u2 + 1) * a[c] + (u3 - 2 * u2 + u) * w * this.M[i][c] + (3 * u2 - 2 * u3) * b[c] + (u3 - u2) * w * this.M[i + 1][c];
    if (o.g) for (const [x, y] of [['fx', 'fy'], ['gx', 'gy']]) { const D = Math.abs(b[x] - a[x]); if (D < 1) o[x] = a[x]; else if (a[y] < 4 && b[y] < 4) o[y] += Math.min(20, D * .22) * Math.sin(Math.PI * u); o[y] = Math.max(0, o[y]); } return o; }
  pts(t) { // joints in world units, y up
    const q = this.raw(t), p = this.raw(t - 1), g = q.dg, rr = -q.r * RAD, C = Math.cos(rr), S = Math.sin(rr), hx = q.x, hy = q.h, R = (x, y) => [hx + x * C - y * S, hy + x * S + y * C];
    const dir = (a, L) => [L * Math.cos(a * RAD), L * Math.sin(a * RAD)], drag = (k, lim) => cl((q[k] - p[k]) * .55, -lim, lim) * g, turn = q.r - p.r;
    const T = dir(90 - q.l, TO), nb = 90 - q.l - q.c, bend = q.c * .45, mid = [T[0] / 2 - T[1] / TO * bend * .9, T[1] / 2 + T[0] / TO * bend * .9];
    const hd = dir(nb - q.n + cl((q.l - p.l) * .8, -22, 22) * g, HD), nk = [T[0], T[1]], o = {hip: [hx, hy], mid: R(...mid), neck: R(...nk), head: R(T[0] + hd[0], T[1] + hd[1]), q};
    const arm = (u, w, e, h) => { const a = q[u], b = a + q[w] - drag(u, 46) , E = dir(a, AR), H = dir(b, AR); o[e] = R(nk[0] + E[0], nk[1] + E[1]); o[h] = R(nk[0] + E[0] + H[0], nk[1] + E[1] + H[1]); }; arm('a1', 'a2', 'ea', 'ha'); arm('b1', 'b2', 'eb', 'hb');
    const leg = (u, w, fx, fy, e, h) => { let a = q[u], b; if (q.g) { const [m, n] = ik(q.d * (q[fx] - hx), q[fy] - hy, LG, 1); a = q.d > 0 ? m : 180 - m; b = a + q.d * n; const E = dir(a, LG), H = dir(b, LG); o[e] = [hx + E[0], hy + E[1]]; o[h] = [o[e][0] + H[0], o[e][1] + H[1]]; } else { b = a + q[w] - drag(u, 40); const E = dir(a, LG), H = dir(b, LG); o[e] = R(...E); o[h] = R(E[0] + H[0], E[1] + H[1]); } }; leg('f1', 'f2', 'fx', 'fy', 'kf', 'ff'); leg('g1', 'g2', 'gx', 'gy', 'kg', 'fg');
    if (this.staffAt && this.staffAt(t)) { const a = q.st * RAD, v = [Math.cos(a), Math.sin(a)], m = [o.ha[0] + v[0] * q.sg, o.ha[1] + v[1] * q.sg]; o.st = [[m[0] - v[0] * SL, m[1] - v[1] * SL], [m[0] + v[0] * SL, m[1] + v[1] * SL]]; if (q.bs) { const w = [o.ha[0] + v[0] * q.bs, o.ha[1] + v[1] * q.bs], n = o.neck, [e, f] = ik(q.d * (w[0] - n[0]), w[1] - n[1], AR, -1), A = q.d > 0 ? e : 180 - e, B = A + q.d * f, E = dir(A, AR), H = dir(B, AR); o.eb = [n[0] + E[0], n[1] + E[1]]; o.hb = [o.eb[0] + H[0], o.eb[1] + H[1]]; } }
    return o; }
}
const SL = 104, J = ['head', 'neck', 'mid', 'hip', 'ea', 'ha', 'eb', 'hb', 'kf', 'ff', 'kg', 'fg'];
const ST = [[0, 1, HD], [1, 2, TO / 2 - 1], [2, 3, TO / 2 - 1], [1, 4, AR], [4, 5, AR], [1, 6, AR], [6, 7, AR], [3, 8, LG], [8, 9, LG], [3, 10, LG], [10, 11, LG]], MN = [[0, 2, 44], [1, 3, 48], [0, 3, 66], [5, 1, 34], [7, 1, 34], [9, 3, 46], [11, 3, 46], [8, 1, 52], [10, 1, 52], [9, 11, 18], [5, 7, 16]];
const GR = 1.42, QS = 4; // limp bodies: quarter-frame steps, kept, so any frame can be asked for in any order
function limp(A) { const g = 2.5 / QS / QS; let P, V, st = 0; A.R = []; const T0 = A.hits[0].t, end = T0 + 420; let hi = 0;
  const o = A.pts(T0), o1 = A.pts(T0 - 1); P = J.map(j => [...o[j]]); V = J.map((j, i) => [(o[j][0] - o1[j][0]) * .25 / QS, (o[j][1] - o1[j][1]) * .25 / QS]);
  for (let s = 0; s < 420 * QS; s++) { const t = T0 + s / QS;
    while (hi < A.hits.length && A.hits[hi].t <= t + 1e-6) { const H = A.hits[hi++], c = [P[2][0], P[2][1]]; st = 0; P.forEach((p, i) => { const w = -H.w * RAD, lag = [1, 1, 1, 1, .75, .45, .7, .4, .8, .5, .75, .45][i], dx = p[0] - c[0], dy = p[1] - c[1]; V[i] = [(H.v[0] * (.6 + .4 * lag) - dy * w * 1.5) / QS, (H.v[1] * (.6 + .4 * lag) + dx * w * 1.5) / QS]; }); }
    A.R.push(P.map(p => [...p])); if (st > 14 || (A.th && t > A.th + 34)) { continue; }
    if (!A.th && P.filter(p => p[1] < -A.lane + 20).length > 3) A.th = t; const old = A.th ? cl((t - A.th) / 34) : 0;
    const fl = -A.lane + 4, Q = P.map(p => [...p]); P.forEach((p, i) => { V[i][1] -= g; V[i][0] *= 1 - .0015 - old * .12; V[i][1] *= 1 - old * .1; if (A.th && (i === 3 || i === 0 || i === 8 || i === 10 || i === 2)) V[i][1] -= g * .8; p[0] += V[i][0]; p[1] += V[i][1]; });
    for (let n = 0; n < 7; n++) { for (const [a, b, L] of ST) { const dx = P[b][0] - P[a][0], dy = P[b][1] - P[a][1], D = Math.hypot(dx, dy) || 1, k = (D - L) / D / 2; P[a][0] += dx * k; P[a][1] += dy * k; P[b][0] -= dx * k; P[b][1] -= dy * k; } for (const [a, b, L0] of MN) { const L = A.th && P[3][1] < fl + 40 ? L0 * mix(1, GR, cl((t - A.th) / 14)) : L0; const dx = P[b][0] - P[a][0], dy = P[b][1] - P[a][1], D = Math.hypot(dx, dy) || 1; if (D < L) { const k = (D - L) / D / 2 * .6; P[a][0] += dx * k; P[a][1] += dy * k; P[b][0] -= dx * k; P[b][1] -= dy * k; } } P.forEach((p, i) => { const f = fl + (i ? 0 : 12); if (p[1] < f) { p[1] = f; p[0] = Q[i][0] + (p[0] - Q[i][0]) * (A.th ? .93 : .8); } if (A.box) { const [x0, x1, y1] = A.box; if (p[0] < x0) p[0] = x0 + (x0 - p[0]) * .3; if (p[0] > x1) p[0] = x1 - (p[0] - x1) * .3; if (p[1] > y1) p[1] = y1; } }); }
    if (!A.th) for (const [a, b, L, j] of [[5, 1, 50, 0], [7, 1, 56, 1], [9, 3, 72, 2], [11, 3, 82, 3], [9, 11, 88, 4], [5, 7, 92, 5], [0, 3, 78, 6]]) { const want = L * (1 + .3 * Math.sin(t * .23 + j * 2.1 + T0)), dx = P[b][0] - P[a][0], dy = P[b][1] - P[a][1], D = Math.hypot(dx, dy) || 1, k = (D - want) / D / 2 * .14; P[a][0] += dx * k; P[a][1] += dy * k; P[b][0] -= dx * k; P[b][1] -= dy * k; }
    let e = 0; P.forEach((p, i) => { V[i] = [p[0] - Q[i][0], p[1] - Q[i][1]]; if (p[1] < fl + 14) { V[i][0] *= .93; if (V[i][1] > 0) V[i][1] *= .8; if (!A.th && V[i][1] <= 0 && i === 3) A.th = t; } e = Math.max(e, Math.hypot(...V[i]) * QS); }); if (e < 1.1 && P[3][1] < fl + 16) st++; else st = 0; } }
const body = (A, t) => { const o = body0(A, t); if (A.sc) { for (const j of J) o[j] = [A.ax + (o[j][0] - A.ax) * A.sc, o[j][1] * A.sc]; o.sc = A.sc; } return o; }; // a giant is scaled about one spot, so his feet still hold the floor
const body0 = (A, t) => { const h = A.hits[0]; if (!h || t < h.t) return A.pts(t); if (!A.R) limp(A); const s = cl((t - h.t) * QS, 0, A.R.length - 1.001), i = Math.floor(s), u = s - i, o = {rag: 1}; J.forEach((j, n) => o[j] = [mix(A.R[i][n][0], A.R[i + 1][n][0], u), mix(A.R[i][n][1], A.R[i + 1][n][1], u)]); return o; };
// a run on foot contacts: from (t0,x0) to (t1,x1), one drawing every two frames
function run(A, t0, x0, t1, x1, ph = 0, o = {}) { const n = Math.max(2, Math.round((t1 - t0) / 2)), d = Math.sign(x1 - x0) || 1, v = Math.abs(x1 - x0) / n;
  const S = [{h: 84, l: 24, F: [50, 0], G: [-62, 30], A: [-34, -36], B: [40, -14]}, {h: 80, l: 28, F: [50 - v, 0], G: [-46, 46], A: [-18, -44], B: [30, -34]}, {h: 90, l: 22, F: [50 - 2 * v, 0], G: [14, 40], A: [14, -44], B: [2, -46]}, {h: 97, l: 20, F: [-62, 16], G: [52, 24], A: [40, -10], B: [-34, -34]}];
  for (let i = 0; i < n; i++) { const j = (i + ph) % 8, s = S[j % 4], w = j > 3; A.k(mix(t0, t1, i / n), {...o, d, x: mix(x0, x1, i / n), h: s.h, l: s.l, c: 6, n: -14, F: w ? s.G : s.F, G: w ? s.F : s.G, A: w ? s.B : s.A, B: w ? s.A : s.B}); } return A; }
const inHand = (A, h, a = 0) => t => { const o = body(A, t); return [o[h][0], o[h][1] + 12, typeof a === 'function' ? a(t) : a]; };
