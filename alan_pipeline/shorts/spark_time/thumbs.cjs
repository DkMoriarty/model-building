// node thumbs.cjs outdir    two 1920x1080 thumbnails with one big idea each, for testing against each other
const {chromium} = require('playwright'), fs = require('fs'), path = require('path'), http = require('http');
const D = __dirname, srv = http.createServer((q, r) => { const f = path.join(D, path.basename(q.url)); fs.existsSync(f) ? r.end(fs.readFileSync(f)) : (r.statusCode = 404, r.end()); }).listen(0);
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.error(e.message)); await p.goto(`http://127.0.0.1:${srv.address().port}/index.html`);
  await p.evaluate(c => boot(c), JSON.parse(fs.readFileSync(D + '/cues.json')));
  for (const name of ['thumbnail_A', 'thumbnail_B']) {
    const u = await p.evaluate(async name => {
      const F = new FontFace('Anton', 'url(anton.woff2)'); await F.load(); document.fonts.add(F);
      const k = document.getElementById('k'), s = sim, w = 1920, h = 1080, T = '#24d3bf'; k.width = w; k.height = h; c.fillStyle = '#000'; c.fillRect(0, 0, w, h);
      const put = (f, pose, x, y, S, d, more = {}, v = {}) => figure({...f, on: 1, al: 1, rag: null, rw: null, M: null, hang: null, arc: null, hist: null, ghost: 0, box: null, gw: 0, rot: 0, x, y: -y, S, S0: S, d, v: {...f.v, lk: 1, rk: 1, ...POSE[pose], ...v}, tuft: 0, ...more}, s);
      const txt = (t, x, y, z, col, al = 'left') => { c.font = `400 ${z}px Anton`; c.textAlign = al; c.lineJoin = 'round'; c.strokeStyle = '#000'; c.lineWidth = z * .14; c.strokeText(t, x, y); c.fillStyle = col; c.fillText(t, x, y); };
      const lines = (x, y, r, a0, a1, n) => { for (let i = 0; i < n; i++) { const q = a0 + (a1 - a0) * i / (n - 1), r0 = r + 30 * rnd(i, 3), r1 = r0 + 70 + 90 * rnd(i, 4); poly([[x + r0 * Math.cos(q), y + r0 * Math.sin(q)], [x + r1 * Math.cos(q), y + r1 * Math.sin(q)]], i % 2 ? 9 : 16, '#fff'); } };
      const G = 900;
      if (name === 'thumbnail_A') {
        const R = 395, X = 400; c.fillStyle = '#3a3e45'; rr(-60, G, 1900, 46, 23); c.fill(); c.fillStyle = RED; rr(-60, G, X + 60, 46, 0); c.fill();
        dot(X, G - R + 12, R + 16, '#000'); dot(X, G - R + 12, R, RED);
        put(s.me, 'punch', 1135, G, 2.75, -1, {}, {lean: 34, lhx: 84, lhy: 24, rhx: 88, rhy: -14, hd: 16});
        txt('SPARK', 1850, 330, 310, T, 'right'); txt('VS', 1355, 625, 130, '#fff', 'right'); txt('TIME', 1850, 625, 275, RED, 'right');
      } else {
        c.fillStyle = '#3a3e45'; rr(-60, G, w + 120, 46, 23); c.fill(); c.fillStyle = RED; rr(-60, G, 1020, 46, 0); c.fill();
        put(s.tm, 'punch', 1575, G, 2.95, -1, {}, {rhy: -34}); put(s.me, 'punch', 752, G, 1.8, 1, {}, {rhy: 40});
        const px = 1085, py = 480, Q = 125; lines(px, py, 205, .65, 2.5, 9);
        c.save(); c.translate(px, py); c.rotate(-.12); rr(-Q, -Q, 2 * Q, 2 * Q, 46); c.strokeStyle = '#000'; c.lineWidth = 30; c.stroke(); c.fillStyle = '#fff'; c.fill(); c.fillStyle = '#0b0b0c'; c.fillRect(-Q * .5, -Q * .54, Q * .36, Q * 1.08); c.fillRect(Q * .14, -Q * .54, Q * .36, Q * 1.08); c.restore();
        txt('SPARK', 50, 275, 250, T); txt('VS', 667, 275, 115, '#fff'); txt('TIME', 826, 275, 250, RED);
      }
      return k.toDataURL('image/jpeg', .94); }, name);
    fs.writeFileSync(path.join(process.argv[2], name + '_spark_vs_time.jpg'), Buffer.from(u.split(',')[1], 'base64')); }
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
