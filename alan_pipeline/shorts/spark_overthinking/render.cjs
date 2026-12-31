// node render.cjs out.mp4            the whole film (needs master.wav); --resume keeps the frames already drawn
// node render.cjs --sheet out.png t1,t2,...    stills (film seconds; s1.5 means story time)
const {chromium} = require('playwright'), fs = require('fs'), path = require('path'), {spawn} = require('child_process'), http = require('http');
// add --wide for the 1920x1080 version
const WIDE = process.argv.includes('--wide'), D = __dirname, cues = JSON.parse(fs.readFileSync(D + '/cues.json')), FF = require.resolve('@ffmpeg-installer/linux-x64/ffmpeg');
const srv = http.createServer((q, r) => { const f = path.join(D, path.basename(q.url.split('?')[0]) || 'index.html'); fs.existsSync(f) ? r.end(fs.readFileSync(f)) : (r.statusCode = 404, r.end()); }).listen(0);
const buf = u => Buffer.from(u.slice(u.indexOf(',') + 1), 'base64');
(async () => {
  const b = await chromium.launch(), url = `http://127.0.0.1:${srv.address().port}/index.html${WIDE ? '?wide' : ''}`;
  const page = async () => { const p = await b.newPage(); p.on('pageerror', e => { console.error('PAGE', e.message); process.exitCode = 1; }); await p.goto(url); await p.evaluate(c => boot(c), cues); cues.N = await p.evaluate(c => frames(c), cues); return p; };
  if (process.argv[2] === '--sheet') {
    const p = await page(), all = await p.evaluate(c => clock(c), cues), ts = process.argv[4].split(',').map(v => v[0] === 's' ? all.findIndex(q => q >= +v.slice(1) - 1e-6) / 60 : +v).sort((a, b) => a - b); const dir = process.argv[3] + '.d'; fs.rmSync(dir, {recursive: true, force: true}); fs.mkdirSync(dir);
    for (const [i, t] of ts.entries()) fs.writeFileSync(`${dir}/${String(i).padStart(3, '0')}_${t.toFixed(2)}.jpg`, buf(await p.evaluate(f => frame(f), Math.round(t * 60))));
  } else {
    await (await page()).close(); const N = cues.N, K = 4, tmp = process.argv[2] + '.frames'; if (!process.argv.includes('--resume')) fs.rmSync(tmp, {recursive: true, force: true}); fs.mkdirSync(tmp, {recursive: true});
    const todo = Array.from({length: N}, (_, f) => f).filter(f => !fs.existsSync(`${tmp}/${String(f).padStart(5, '0')}.jpg`)), M = todo.length;
    await Promise.all(Array.from({length: K}, async (_, k) => { const p = await page(); for (const f of todo.slice(Math.floor(M * k / K), Math.floor(M * (k + 1) / K))) fs.writeFileSync(`${tmp}/${String(f).padStart(5, '0')}.jpg`, buf(await p.evaluate(f => frame(f, .97), f))); }));
    await new Promise((ok, no) => spawn(FF, ['-y', '-loglevel', 'error', '-framerate', '60', '-i', `${tmp}/%05d.jpg`, '-i', D + '/master.wav', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'medium', '-crf', '17', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '256k', '-t', String(N / 60), '-movflags', '+faststart', process.argv[2]], {stdio: 'inherit'}).on('exit', c => c ? no(c) : ok()));
    fs.rmSync(tmp, {recursive: true}); console.log('frames', N);
  }
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
