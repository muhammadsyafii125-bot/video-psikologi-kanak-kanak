// usage: node render.js <project> preview <outdir> [t1,t2,...]
//        node render.js <project> full <out.mp4> [part/of]   (e.g. 1/3 renders the first third, to run parts in parallel)
// <project> is a folder in this repo with index.html + main.js (e.g. stickman, chibi)
const { chromium } = require('playwright'); const { spawn } = require('child_process');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = __dirname;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2', '.css': 'text/css', '.png': 'image/png' };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
const [project, mode, out, list] = process.argv.slice(2);
if (!project || !mode || !out) { console.log('usage: node render.js <project> preview|full <out> [times]'); process.exit(1); }
srv.listen(0, async () => {
  const port = srv.address().port;
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 720, height: 1280 }, deviceScaleFactor: /^(stickman|chibi)$/.test(project) ? 1 : 1.5 }) /* 2D styles render at native 1080x1920 */;
  p.on('console', m => { if (m.type() === 'error') console.log('PAGE', m.text()); });
  p.on('pageerror', e => console.log('PAGEERR', e.message));
  await p.goto(`http://localhost:${port}/${project}/index.html`); await p.waitForFunction(() => window.READY === true, null, { timeout: 60000 });
  const el = await p.$('#stage');
  if (mode === 'preview') {
    fs.mkdirSync(out, { recursive: true });
    const ts = (list || '2,6,10,14,18,22,26,30,34,38').split(',').map(Number);
    for (const t of ts) { await p.evaluate(t => render(t), t); await el.screenshot({ path: `${out}/p_${t}.png` }); }
  } else {
    const fps = 30, T = await p.evaluate(() => TOTAL);
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '' + fps, '-c:v', 'mjpeg', '-i', '-', '-vf', 'scale=1080:1920:flags=lanczos', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '19', '-preset', 'medium', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    const t0 = Date.now();
    const n = Math.round(T * fps), [part, of] = (list || '1/1').split('/').map(Number);
    for (let i = Math.round(n * (part - 1) / of); i < Math.round(n * part / of); i++) {
      await p.evaluate(t => render(t), i / fps); const buf = await el.screenshot({ type: 'jpeg', quality: 93 });
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if (i % 150 === 0) console.log('frame', i, ((Date.now() - t0) / 1000).toFixed(0) + 's');
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }
  await b.close(); srv.close();
});
