// Capture text-free frames (UI layer cleared) for thumbnails.
// usage: node tools/grab_frames.js <project> <outdir> <t1,t2,...> [dolly] [dy]
// dolly/dy need the project's main.js to define window.__dolly (chibi does).
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const [project, OUT, list, dolly, dy] = process.argv.slice(2); const TS = list.split(',').map(Number);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
srv.listen(0, async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 720, height: 1280 } });
  await p.goto(`http://localhost:${srv.address().port}/${project}/index.html`); await p.waitForFunction(() => window.READY === true, null, { timeout: 60000 });
  await p.evaluate(([d, y]) => { window.NOTEXT = true; window.DOLLY = d; window.DY = y; }, [Number(dolly || 0), Number(dy || 0)]);
  for (const t of TS) { await p.evaluate(t => { render(t); if (window.DOLLY && window.__dolly) window.__dolly(window.DOLLY, window.DY || 0); const ui = document.getElementById('ui'); if (ui) ui.getContext('2d').clearRect(0, 0, 720, 1280); }, t); await (await p.$('#stage')).screenshot({ path: `${OUT}/raw_${t}.png` }); }
  await b.close(); srv.close();
});
