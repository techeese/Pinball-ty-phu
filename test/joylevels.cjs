/* One screenshot per joy table: node joylevels.cjs  (env LV="2,3,4", UPS="xadd,hoop2", OUT, WAIT) */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.woff': 'font/woff', '.png': 'image/png' };
const OUT = path.join(__dirname, process.env.OUT || 'out-joylv');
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
  await new Promise((r) => server.listen(8767, r));
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 760 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message + '\n' + (e.stack || '')));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.goto('http://localhost:8767/dist/index.html#dev');
  await page.addStyleTag({ content: fontCss() });
  await page.evaluate(() => Promise.all([document.fonts.load('400 20px "Bungee"', 'TỶ PHÚ MÀN'), document.fonts.load('800 16px "Baloo 2"', 'Màn số ộ'), document.fonts.load('600 16px "Baloo 2"', 'Màn số ộ')]));
  await page.waitForTimeout(800);
  const lv = (process.env.LV || '1,2,3,4,5,6,7,8').split(',').map(Number), ups = (process.env.UPS || '').split(',').filter(Boolean);
  await page.evaluate((ups) => { __pb.startGame(location.search.indexOf('normal') >= 0 ? 'normal' : 'joy'); for (const id of ups) __pb.applyUp(__pb.UPS.find((u) => u.id === id)); }, ups);
  for (const L of lv) {
    await page.evaluate((L) => { __pb.startLevel(L); __pb.S.banner = null; __pb.S.hint = null; }, L);
    await page.waitForTimeout(+(process.env.WAIT || 4500));
    await page.evaluate(() => { __pb.S.banner = null; });
    await page.waitForTimeout(120);
    await page.screenshot({ path: path.join(OUT, 'L' + String(L).padStart(2, '0') + '.png') });
    console.log('L' + L, await page.evaluate(() => { const l = __pb.getLvl(); return l.name + ' miss=' + l.miss.join(',') + ' pads=' + l.wpads.map((p) => (p.side < 0 ? 'L' : 'R') + Math.round(p.y1) + '-' + Math.round(p.y2) + (p.aim ? '*' : '')).join(' '); }));
  }
  console.log(errors.length ? 'ERRORS:\n' + errors.join('\n') : 'no page errors');
  await browser.close(); server.close();
})().catch((e) => { console.error('TEST FAILED', e); process.exit(1); });
