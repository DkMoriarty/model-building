// node cover.cjs outdir    the 16:9 thumbnail (1920x1080) and the vertical cover (1080x1920), drawn with the film's own figures
const {chromium} = require('playwright'), fs = require('fs'), path = require('path'), http = require('http');
const D = __dirname, srv = http.createServer((q, r) => { const f = path.join(D, path.basename(q.url)); fs.existsSync(f) ? r.end(fs.readFileSync(f)) : (r.statusCode = 404, r.end()); }).listen(0);
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.error(e.message)); await p.goto(`http://127.0.0.1:${srv.address().port}/index.html`);
  await p.evaluate(c => boot(c), JSON.parse(fs.readFileSync(D + '/cues.json')));
  for (const [name, w, h] of [['thumbnail_16x9', 1920, 1080], ['cover_9x16', 1080, 1920]]) {
    const u = await p.evaluate(async ([w, h]) => {
      const F = new FontFace('Anton', 'url(anton.woff2)'); await F.load(); document.fonts.add(F);
      const k = document.getElementById('k'), s = sim, wide = w > h, G = wide ? 985 : 1560, X = w / 2; k.width = w; k.height = h;
      c.fillStyle = '#373b42'; c.fillRect(0, 0, w, h); const g = c.createRadialGradient(X, G - 300, 60, X, G - 300, wide ? 1000 : 1050); g.addColorStop(0, 'rgba(120,255,235,.30)'); g.addColorStop(.35, 'rgba(0,0,0,.05)'); g.addColorStop(1, 'rgba(0,0,0,.72)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.fillStyle = '#1b1d21'; c.fillRect(0, G, w, h - G);
      const put = (f, pose, x, S, d, more = {}) => { const o = {...f, on: 1, al: 1, rag: null, rw: null, M: null, hang: null, arc: null, hist: null, ghost: 0, box: null, gw: 0, rot: 0, x, y: -G, S, S0: S, d, prop: 0, stk: 0, v: {...f.v, ...POSE.stand, lk: 1, rk: 1, ...POSE[pose], ...(more.v || {})}, tuft: 0}; for (const q in more) if (q !== 'v') o[q] = more[q]; o.lj = joints(o, s.t); figure(o, s); if (o.prop) prop(o); return o; };
      const C2 = '#f4f6f8';
      const back = wide ? [[-880, 1.5, 'guard'], [-690, 1.5, 'wind2'], [-500, 1.45, 'guard'], [880, 1.5, 'guard'], [690, 1.5, 'wind2'], [500, 1.45, 'guard']] : [[-500, 1.25, 'guard'], [-345, 1.2, 'guard'], [500, 1.25, 'guard'], [345, 1.2, 'guard']];
      back.forEach(([x, z, q], i) => put(s.FO[i], q, X + x, z, x < 0 ? 1 : -1, {col: '#8d949e'}));
      const front = wide ? [[-770, 1.95, 'punch', 'pan'], [-500, 2.0, 'punch', 'fish'], [770, 1.95, 'punch', 'umb'], [500, 2.0, 'punch', 'plg']] : [[-400, 1.75, 'punch', 'fish'], [400, 1.75, 'punch', 'plg']];
      front.forEach(([x, z, q, pr], i) => put(s.FO[i + 8], q, X + x, z, x < 0 ? 1 : -1, {col: C2, prop: pr, v: {rhx: 52, rhy: 34 + 16 * (i % 2)}}));
      // the calm one
      const B = wide ? 2.55 : 2.6; c.save(); c.translate(X, G); c.scale(B, B); chair({on: 1, x: 0, y: 0, d: 1, r: 0}); c.restore();
      const me = {lhx: 14, lhy: -104, rhx: 14, rhy: -104, lean: -10, hd: -2}, j = joints({...s.me, rag: null, rw: null, M: null, hang: null, arc: null, rot: 0, x: X, y: -G, S: B, S0: B, d: 1, v: {...s.me.v, ...POSE.seat, lk: 1, rk: 1, ...me}}, s.t), [nx, ny] = j[1], [hx, hy] = j[2];
      for (const [q, col] of [[9, '#202327'], [0, s.me.col]]) for (const e of [-1, 1]) { c.lineCap = c.lineJoin = 'round'; c.strokeStyle = col; c.lineWidth = (LEN.w * .92 + q) * B; c.beginPath(); c.moveTo(nx, ny + 10 * B); c.lineTo(hx + e * 66 * B, hy + 14 * B); c.lineTo(hx + e * 22 * B, hy - 6 * B); c.stroke(); }
      put(s.me, 'seat', X, B, 1, {v: me});
      const txt = (t, x, y, z, col) => { c.font = `400 ${z}px Anton`; c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = '#000'; c.lineWidth = z * .16; c.strokeText(t, x, y); c.fillStyle = col; c.fillText(t, x, y); };
      if (wide) { txt('SPARK', 430, 262, 235, '#2ee0c5'); txt('VS', 805, 256, 125, '#fff'); txt('EVERYONE', 1330, 262, 235, '#ff4a4a'); } else { txt('SPARK', 400, 450, 260, '#2ee0c5'); txt('VS', 850, 444, 150, '#fff'); txt('EVERYONE', 540, 740, 260, '#ff4a4a'); }
      return k.toDataURL('image/jpeg', .94); }, [w, h]);
    fs.writeFileSync(path.join(process.argv[2], name + '.jpg'), Buffer.from(u.split(',')[1], 'base64')); }
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
