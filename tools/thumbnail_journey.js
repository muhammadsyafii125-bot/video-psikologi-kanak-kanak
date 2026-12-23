// usage: node tools/thumbnail_journey.js <project> <time> <out.png> "<TOP WORD>" "<BOTTOM WORD>"   (title only, taken from a close-up)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), [project, time, out, a, b] = process.argv.slice(2);
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url)); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': { '.html': 'text/html', '.js': 'text/javascript' }[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
srv.listen(0, async () => {
  const br = await chromium.launch(), p = await br.newPage({ viewport: { width: 720, height: 1280 }, deviceScaleFactor: 1.5 });
  await p.goto(`http://localhost:${srv.address().port}/${project}/index.html`); await p.waitForFunction(() => window.READY === true);
  await p.evaluate(([t, a, b]) => {
    bubbles.length = 0; TXT.handle = TXT.follow = ''; render(t);
    const word = (s, y, col) => { let z = 118; g.font = `800 ${z}px Poppins`; const w = g.measureText(s).width; if (w > 620) g.font = `800 ${z *= 620 / w}px Poppins`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 20; g.strokeStyle = '#0a0d1e'; g.strokeText(s, 360, y); g.fillStyle = col; g.fillText(s, 360, y); };
    word(a, 130, '#d5dae6'); word(b, 1050, '#ffc94d');
    g.fillStyle = '#e2453c'; g.strokeStyle = '#0a0d1e'; g.lineWidth = 8; g.beginPath(); g.arc(360, 600, 52, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.font = '800 44px Poppins'; g.fillText('VS', 360, 603);
  }, [+time, a, b]);
  await (await p.$('#stage')).screenshot({ path: out }); await br.close(); srv.close();
});
