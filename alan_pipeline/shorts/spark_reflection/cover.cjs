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
      const X = wide ? 960 : 540, G = wide ? 1045 : 1500, B = wide ? 2.55 : 2.35, a = wide ? 371 : 342;
      // the others wait behind it
      const row = wide ? [[1530, 1.95], [1670, 2.15], [1810, 1.95], [1450, 1.6], [1600, 1.55], [1740, 1.55]] : [[770, 1.75], [890, 1.95], [1010, 1.75], [700, 1.45], [830, 1.4], [950, 1.4]];
      row.sort((p, q) => p[1] - q[1]).forEach(([x, z], i) => { put(s.army[i], 'guard', x, G - (2.3 - z) * 190, z, -1); c.fillStyle = `rgba(0,0,0,${i < 3 ? .4 : .28})`; c.fillRect(X + 30, 0, w, h); });
      // the mirror and its crack
      const cy = G - B * 206; poly([[X, wide ? 300 : 560], [X, G + 40]], 12); for (let n = 0; n < 8; n++) { const q = n * Math.PI / 4 + .3, o = [[X, cy]]; for (let i = 1; i < 4; i++) o.push([X + i * 62 * Math.cos(q + (rnd(n, i) - .5) * .9), cy + i * 74 * Math.sin(q + (rnd(n, i + 5) - .5) * .9)]); poly(o, 9 - n % 3 * 2); }
      put(s.shade, 'punch', X + a, G, B, -1, {hol: 1}); put(s.me, 'punch', X - a, G, B, 1); put(s.you, 'duck', X - (wide ? 130 : 95), G, B * .42, 1);
      for (let n = 0; n < 16; n++) { const q = (n % 2 ? -1 : 1) * (.85 + 1.44 * rnd(n, 2)), r = 90 + (n % 2 ? 130 : 210) * rnd(n, 4), z = 12 + 20 * rnd(n, 7); poly([0, 2.1, 4.2].map(o => [X + r * Math.cos(q) + z * Math.cos(q * 3 + o), cy + r * Math.sin(q) * .8 + z * Math.sin(q * 3 + o)]), 5, '#fff', 1, n % 2 ? '#3a3f46' : '#000'); }
      const txt = (t, x, y, z, col) => { c.font = `400 ${z}px Anton`; c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = '#000'; c.lineWidth = z * .16; c.strokeText(t, x, y); c.fillStyle = col; c.fillText(t, x, y); };
      if (wide) { txt('ME', 640, 222, 215, '#24d3bf'); txt('ME', 1280, 222, 215, '#fff'); txt('VS', 960, 216, 130, '#fff'); } else { txt('ME', 250, 500, 270, '#24d3bf'); txt('ME', 830, 500, 270, '#fff'); txt('VS', 540, 480, 150, '#fff'); }
      return k.toDataURL('image/jpeg', .94); }, [w, h]);
    fs.writeFileSync(path.join(process.argv[2], name + '.jpg'), Buffer.from(u.split(',')[1], 'base64')); }
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
