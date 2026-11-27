const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const server = http.createServer((req, res) => { const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': p.endsWith('.html') ? 'text/html; charset=utf-8' : p.endsWith('.woff2') ? 'font/woff2' : 'application/octet-stream' }); res.end(d); }); });
(async () => {
  await new Promise((r) => server.listen(8766, r));
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 900, height: 820 }, deviceScaleFactor: 2 })).newPage();
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.goto('http://localhost:8766/dist/index.html#dev');
  let css = '';
  for (const f of ['bungee/index.css', 'baloo-2/600.css', 'baloo-2/800.css']) css += fs.readFileSync(path.join(__dirname, 'node_modules/@fontsource', f), 'utf8').replace(/url\(\.\/files\//g, 'url(/test/node_modules/@fontsource/' + f.split('/')[0] + '/files/');
  await page.addStyleTag({ content: css });
  await page.evaluate(() => Promise.all([document.fonts.load('400 20px "Bungee"', 'TỶ'), document.fonts.load('800 16px "Baloo 2"', 'ộ')]));
  await page.evaluate(() => {
    __pb.startGame('normal');
    const g = document.createElement('div');
    g.style.cssText = 'position:fixed;inset:0;z-index:99;background:#fff8ea;display:grid;grid-template-columns:repeat(8,1fr);gap:6px;padding:10px;font:600 11px "Baloo 2";color:#10154a;text-align:center;align-content:start';
    for (const u of __pb.UPS) { const d = document.createElement('div'); d.append(__pb.iconCanvas(u.ic, 60)); const t = document.createElement('div'); t.textContent = u.name; d.append(t); g.append(d); }
    document.body.append(g);
  });
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(__dirname, 'out', 'icons.png') });
  await browser.close(); server.close();
})();
