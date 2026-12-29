// node render.cjs out.mp4            the whole film (needs master.wav)
// node render.cjs --sheet out.png t1,t2,...    stills
const {chromium} = require('playwright'), fs = require('fs'), path = require('path'), {spawn} = require('child_process'), http = require('http');
const D = __dirname, cues = JSON.parse(fs.readFileSync(D + '/cues.json')), FF = require.resolve('@ffmpeg-installer/linux-x64/ffmpeg');
const srv = http.createServer((q, r) => { const f = path.join(D, path.basename(q.url) || 'index.html'); fs.existsSync(f) ? r.end(fs.readFileSync(f)) : (r.statusCode = 404, r.end()); }).listen(0);
const buf = u => Buffer.from(u.slice(u.indexOf(',') + 1), 'base64');
(async () => {
  const b = await chromium.launch(), url = `http://127.0.0.1:${srv.address().port}/index.html`;
  const page = async () => { const p = await b.newPage(); p.on('pageerror', e => { console.error('PAGE', e.message); process.exitCode = 1; }); await p.goto(url); await p.evaluate(c => boot(c), cues); return p; };
  if (process.argv[2] === '--sheet') {
    const ts = process.argv[4].split(',').map(Number).sort((a, b) => a - b), p = await page(); const dir = process.argv[3] + '.d'; fs.rmSync(dir, {recursive: true, force: true}); fs.mkdirSync(dir);
    for (const [i, t] of ts.entries()) fs.writeFileSync(`${dir}/${String(i).padStart(3, '0')}_${t.toFixed(2)}.jpg`, buf(await p.evaluate(f => frame(f), Math.round(t * 60))));
  } else {
    const N = Math.round(cues.T * 60), K = 4, tmp = process.argv[2] + '.frames'; fs.rmSync(tmp, {recursive: true, force: true}); fs.mkdirSync(tmp);
    await Promise.all(Array.from({length: K}, async (_, k) => { const p = await page(); for (let f = Math.floor(N * k / K); f < Math.floor(N * (k + 1) / K); f++) fs.writeFileSync(`${tmp}/${String(f).padStart(5, '0')}.jpg`, buf(await p.evaluate(f => frame(f, .97), f))); }));
    await new Promise((ok, no) => spawn(FF, ['-y', '-loglevel', 'error', '-framerate', '60', '-i', `${tmp}/%05d.jpg`, '-i', D + '/master.wav', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'medium', '-crf', '17', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '256k', '-t', String(cues.T), '-movflags', '+faststart', process.argv[2]], {stdio: 'inherit'}).on('exit', c => c ? no(c) : ok()));
    fs.rmSync(tmp, {recursive: true}); console.log('frames', N);
  }
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
