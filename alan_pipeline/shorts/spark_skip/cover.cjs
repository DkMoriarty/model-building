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
      const A = s.A, X = wide ? 720 : 400, G = wide ? 960 : 1400, B = wide ? 2.2 : 1.6, a = wide ? 415 : 285, cy = G - B * 206;
      // the bar, taken over by the advert
      c.fillStyle = '#3a3e45'; rr(-60, G, w + 120, 34, 17); c.fill(); c.fillStyle = RED; rr(-60, G, X + 60, 34, 17); c.fill(); dot(X, G + 17, 56, '#000'); dot(X, G + 17, 46, RED);
      const ad = (f, pose, x, z, col, m) => { put({...f, col, pix: 0, under: 0}, pose, x, G, z, -1); };
      // the little ads queueing up behind the big one, the nearest the brightest
      (wide ? [[1862, .95, '#8a6d28'], [1745, 1.08, '#a5832b'], [1612, 1.22, '#c0992f'], [1462, 1.36, '#dcb038']] : [[1040, .74, '#a5832b'], [952, .86, '#c0992f'], [850, 1.0, '#dcb038']]).forEach(([x, z, col], i) => ad(A[i + 1], 'guard', x, z, col));
      for (let n = 0; n < 18; n++) { const q = (n % 2 ? 1 : -1) * Math.PI / 2 + (Math.floor(n / 2) - 4) * .2, r0 = 130 + 40 * rnd(n, 3), r1 = r0 + 45 + 60 * rnd(n, 4); poly([[X + r0 * Math.cos(q), cy + r0 * Math.sin(q)], [X + r1 * Math.cos(q), cy + r1 * Math.sin(q)]], n % 3 ? 7 : 12, '#fff'); }
      ad(A[0], 'punch', X + a * (wide ? 1.13 : 1.08), B * 1.04, '#ffc93c'); put(s.me, 'punch', X - a, G, B, 1);
      c.save(); c.translate(X, cy + 6); c.rotate(-.1); const Q = wide ? 1.95 : 1.36; c.scale(Q, Q); rr(-116, -44, 232, 88, 44); c.strokeStyle = '#000'; c.lineWidth = 13; c.stroke(); c.fillStyle = '#f4f4f4'; c.fill(); c.fillStyle = '#0f0f0f'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 56px RB'; c.fillText('Skip', -28, 4); playIcon(62, 0, 40, '#0f0f0f'); c.restore(); c.textBaseline = 'alphabetic';
      const txt = (t, x, y, z, col) => { c.font = `400 ${z}px Anton`; c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = '#000'; c.lineWidth = z * .16; c.strokeText(t, x, y); c.fillStyle = col; c.fillText(t, x, y); };
      if (wide) { txt('SPARK', 635, 236, 230, '#24d3bf'); txt('VS', 1015, 230, 130, '#fff'); txt('ADS', 1285, 236, 230, '#ffc93c'); } else { txt('SPARK', 285, 520, 210, '#24d3bf'); txt('VS', 603, 512, 105, '#fff'); txt('ADS', 838, 520, 215, '#ffc93c'); }
      return k.toDataURL('image/jpeg', .94); }, [w, h]);
    fs.writeFileSync(path.join(process.argv[2], name + '.jpg'), Buffer.from(u.split(',')[1], 'base64')); }
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
