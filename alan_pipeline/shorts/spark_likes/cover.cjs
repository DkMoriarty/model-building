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
      const G = wide ? 1000 : 1600, Z = wide ? 3.1 : 3.55, X = wide ? 1330 : 700, B = Z * .47, M = X - Z * 44;
      poly([[-60, G + 8], [w + 60, G + 8]], 10, '#3a3e45');
      // the crowd only watches
      const row = wide ? [130, 270, 410, 550, 1590, 1720, 1850] : [40, 150, 1000]; row.forEach((x, i) => put({...s.F[i], tail: 0}, 'watch', x, G, wide ? 1.15 : 1.3, x < X ? 1 : -1));
      put(s.lk, 'stomp0', X, G, Z, -1, {red: 1, v: {...s.lk.v, lk: 1, rk: 1, ...POSE.stomp0, rfh: 165}}); put(s.me, 'heave', M - 24 * B, G, B, 1);
      for (const [x, y, r] of wide ? [[760, 420, 34], [1000, 330, 24], [880, 620, 22], [1700, 420, 36], [1810, 545, 24], [1640, 250, 20]] : [[120, 800, 40], [260, 640, 26], [180, 1020, 24], [990, 860, 38], [1000, 620, 24]]) hrt(x, y, r);
      const txt = (t, x, y, z, col) => { c.font = `400 ${z}px Anton`; c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = '#000'; c.lineWidth = z * .16; c.strokeText(t, x, y); c.fillStyle = col; c.fillText(t, x, y); };
if (wide) { txt('ME', 200, 250, 220, '#24d3bf'); txt('VS', 440, 244, 120, '#fff'); txt('LIKES', 790, 250, 220, RED); } else { txt('ME', 185, 440, 230, '#24d3bf'); txt('VS', 420, 432, 120, '#fff'); txt('LIKES', 780, 440, 230, RED); }
      return k.toDataURL('image/jpeg', .94); }, [w, h]);
    fs.writeFileSync(path.join(process.argv[2], name + '.jpg'), Buffer.from(u.split(',')[1], 'base64')); }
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
