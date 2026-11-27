/* Overlays at a small phone size in joy mode. */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.woff': 'font/woff', '.png': 'image/png' };
const OUT = path.join(__dirname, process.env.OUT || 'out-small');
fs.mkdirSync(OUT, { recursive: true });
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
  await new Promise((r) => server.listen(8768, r));
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const sizes = (process.env.SIZES || '360x600,390x760,1280x800').split(',').map((s) => s.split('x').map(Number));
  for (const [w, h] of sizes) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: true });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => console.log('PAGEERR', e.message));
    await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
    await page.goto('http://localhost:8768/dist/index.html#dev');
    await page.addStyleTag({ content: fontCss() });
    await page.evaluate(() => Promise.all([document.fonts.load('400 20px "Bungee"', 'TỶ PHÚ MÀN'), document.fonts.load('800 16px "Baloo 2"', 'Màn số ộ'), document.fonts.load('600 16px "Baloo 2"', 'Màn số ộ')]));
    await page.waitForTimeout(900);
    const tag = w + 'x' + h;
    /* does anything inside an overlay stick out of the stage? */
    const fit = (id) => page.evaluate((id) => {
      const st = document.getElementById('stage').getBoundingClientRect(), ov = document.getElementById(id);
      let worst = 0;
      for (const el of ov.querySelectorAll('button, h1, h2, p, .panel, .cards, .chips')) {
        const r = el.getBoundingClientRect();
        if (!r.width || el.hidden) continue;
        worst = Math.max(worst, st.top - r.top, r.bottom - st.bottom, st.left - r.left, r.right - st.right);
      }
      return Math.round(worst);
    }, id);
    await page.screenshot({ path: path.join(OUT, tag + '-menu.png') });
    console.log(tag, 'menu overflow', await fit('ovMenu'));
    await page.evaluate(() => { if (location.hash) window.__ids = __pb.UPS.filter((u) => !u.ok || true).map((u) => u.id).filter((id) => ['fire','gold','zap','bomb','twin','mag','ghost','zapUp','maxb','cool','time','net','insure','revive','bonus','auto','buyUp','lowG'].indexOf(id) < 0); });
    await page.evaluate(() => { __pb.startGame('joy'); for (const id of (window.__ids || ['xadd', 'xmul', 'toy', 'clash', 'slot', 'hoop2', 'spin', 'mulUp', 'addUp', 'pegs'])) __pb.applyUp(__pb.UPS.find((u) => u.id === id)); });
    await page.waitForTimeout(2500);
    await page.evaluate(() => { __pb.setPaused(true); });
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(OUT, tag + '-pause.png') });
    console.log(tag, 'pause overflow', await fit('ovPause'));
    await page.evaluate(() => { __pb.setPaused(false); __pb.bank(__pb.run.target * 2, 200, 300); });
    await page.waitForTimeout(3600);
    await page.screenshot({ path: path.join(OUT, tag + '-upgrade.png') });
    console.log(tag, 'upgrade overflow', await fit('ovUp'), await page.evaluate(() => __pb.S.offer.map((u) => u.id).join(',')));
    await ctx.close();
  }
  await browser.close(); server.close();
})().catch((e) => { console.error('TEST FAILED', e); process.exit(1); });
