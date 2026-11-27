/* Every boss of the written story, and a few made-up ones, side by side on one sheet: to look at the cast. */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.woff2': 'font/woff2', '.woff': 'font/woff' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  fs.readFile(p, (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); });
});
function fontCss() {
  let css = '';
  for (const f of ['bungee/index.css', 'baloo-2/600.css', 'baloo-2/800.css']) {
    const fam = f.split('/')[0];
    css += fs.readFileSync(path.join(__dirname, 'node_modules/@fontsource', f), 'utf8').replace(/url\(\.\/files\//g, 'url(/test/node_modules/@fontsource/' + fam + '/files/');
  }
  return css;
}
(async () => {
  await new Promise((r) => server.listen(8773, r));
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 900 } });
  page.on('pageerror', (e) => console.log('PAGEERR', e.message));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.goto('http://localhost:8773/dist/index.html#dev');
  await page.addStyleTag({ content: fontCss() });
  await page.evaluate(() => Promise.all([document.fonts.load('400 20px "Bungee"', 'TỶ PHÚ MÀN'), document.fonts.load('800 16px "Baloo 2"', 'Màn số ộ')]));
  await page.waitForTimeout(400);
  await page.evaluate(() => {
    const P = __pb;
    document.body.innerHTML = '<canvas id="g" width="1080" height="900" style="position:fixed;left:0;top:0;background:#2b44e0"></canvas>';
    const c = document.getElementById('g').getContext('2d');
    const defs = [];
    for (let ci = 0; ci < 5; ci++) { const cd = P.courtDef(ci); cd.bosses.forEach((d, i) => defs.push([ci, i, d])); }
    defs.forEach((q, k) => {
      const col = k % 6, row = Math.floor(k / 6), x = 90 + col * 180, y = 95 + row * 178;
      const st = ['idle', 'idle', 'block', 'idle', 'tele', 'idle'][col], hpf = [1, 0.55, 1, 0.25, 1, 1][col];
      const o = { x, y, r: 46, def: q[2], hp: hpf, hpMax: 1, st, stT: 1, hurt: col === 5 ? 0.9 : 0, stun: 0, arm: st === 'block' || st === 'tele' ? 1 : 0, talk: null };
      P.drawBoss(c, o);
      c.font = '800 12px "Baloo 2"'; c.textAlign = 'center'; c.fillStyle = '#fff8ea';
      c.fillText(q[2].name, x, y + 74);
      c.font = '600 10.5px "Baloo 2"'; c.fillStyle = 'rgba(255,248,234,.75)';
      c.fillText('sân ' + (q[0] + 1) + ' · ' + (q[2].moves.join(', ') || 'không ra đòn'), x, y + 88);
    });
  });
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(__dirname, 'out-arena', 'gallery.png') });
  await browser.close(); server.close();
})().catch((e) => { console.error('FAILED', String(e).slice(0, 600)); process.exit(1); });
