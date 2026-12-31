// node cover.cjs outdir    the 16:9 thumbnail (1920x1080) and the vertical cover (1080x1920), drawn with the film's own figures
const {chromium} = require('playwright'), fs = require('fs'), path = require('path'), http = require('http');
const D = __dirname, srv = http.createServer((q, r) => { const f = path.join(D, path.basename(q.url)); fs.existsSync(f) ? r.end(fs.readFileSync(f)) : (r.statusCode = 404, r.end()); }).listen(0);
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.error(e.message)); await p.goto(`http://127.0.0.1:${srv.address().port}/index.html`);
  await p.evaluate(c => boot(c), JSON.parse(fs.readFileSync(D + '/cues.json')));
  for (const [name, w, h] of [['thumbnail_16x9', 1920, 1080], ['cover_9x16', 1080, 1920]]) {
    const u = await p.evaluate(async ([w, h]) => {
      const F = new FontFace('Anton', 'url(anton.woff2)'); await F.load(); document.fonts.add(F);
      const k = document.getElementById('k'), s = sim, wide = w > h; k.width = w; k.height = h; c.fillStyle = '#000'; c.fillRect(0, 0, w, h);
      const put = (f, pose, x, y, S, d, more = {}) => figure({...f, on: 1, al: 1, rag: null, rw: null, M: null, hang: null, arc: null, hist: null, ghost: 0, box: null, gw: 0, rot: 0, x, y: -y, S, S0: S, d, v: {...f.v, lk: 1, rk: 1, ...POSE[pose]}, tuft: 0, ...more}, s);
      const X = wide ? 1130 : 540, G = wide ? 960 : 1480, B = wide ? 2.2 : 2.05, a = wide ? 350 : 318, cy = G - B * 206;
      // the bar, stopped halfway
      c.fillStyle = '#3a3e45'; rr(-60, G, w + 120, 34, 17); c.fill(); c.fillStyle = RED; rr(-60, G, X + 60, 34, 17); c.fill(); dot(X, G + 17, 56, '#000'); dot(X, G + 17, 46, RED);
      // everybody Spark has been
      const row = wide ? [[90, 1.35], [250, 1.5], [420, 1.65]] : [[25, 1.25], [100, 1.45]]; row.forEach(([x, z], i) => { put({...s.figs[i], col: ['#1d5a53', '#2b7a71', '#3d9d92'][i + (wide ? 0 : 1)]}, 'guard', x, G, z, 1); });
      put(s.tm, 'punch', X + a * 1.06, G, B * 1.08, -1); put(s.me, 'punch', X - a, G, B, 1);
      for (let n = 0; n < 18; n++) { const q = (n % 2 ? 1 : -1) * Math.PI / 2 + (Math.floor(n / 2) - 4) * .17, r0 = 120 + 40 * rnd(n, 3), r1 = r0 + 60 + 90 * rnd(n, 4); poly([[X + r0 * Math.cos(q), cy + r0 * Math.sin(q)], [X + r1 * Math.cos(q), cy + r1 * Math.sin(q)]], n % 3 ? 7 : 12, '#fff'); }
      c.save(); c.translate(X, cy + 6); c.rotate(-.16); const Q = wide ? 78 : 74; rr(-Q, -Q, 2 * Q, 2 * Q, 32); c.strokeStyle = '#000'; c.lineWidth = 22; c.stroke(); c.fillStyle = '#f2f3f5'; c.fill(); c.fillStyle = '#0b0b0c'; c.fillRect(-Q * .48, -Q * .52, Q * .34, Q * 1.04); c.fillRect(Q * .14, -Q * .52, Q * .34, Q * 1.04); c.restore();
      const txt = (t, x, y, z, col) => { c.font = `400 ${z}px Anton`; c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = '#000'; c.lineWidth = z * .16; c.strokeText(t, x, y); c.fillStyle = col; c.fillText(t, x, y); };
      if (wide) { txt('SPARK', 550, 232, 220, '#24d3bf'); txt('VS', 924, 226, 130, '#fff'); txt('TIME', 1235, 232, 220, RED); } else { txt('ME', 185, 520, 250, '#24d3bf'); txt('VS', 440, 512, 130, '#fff'); txt('TIME', 780, 520, 250, RED); }
      return k.toDataURL('image/jpeg', .94); }, [w, h]);
    fs.writeFileSync(path.join(process.argv[2], name + '.jpg'), Buffer.from(u.split(',')[1], 'base64')); }
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
