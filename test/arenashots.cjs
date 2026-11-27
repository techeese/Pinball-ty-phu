/* A handful of pictures of Đấu Trùm as a new player meets it. */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.woff2': 'font/woff2', '.woff': 'font/woff' };
const OUT = path.join(__dirname, 'out-arena');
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
  await new Promise((r) => server.listen(8775, r));
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 420, height: 790 } });
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  const open = async () => { await page.goto('http://localhost:8775/dist/index.html#dev'); await page.addStyleTag({ content: fontCss() }); await page.evaluate(() => Promise.all([document.fonts.load('400 20px "Bungee"', 'TỶ PHÚ MÀN'), document.fonts.load('800 16px "Baloo 2"', 'Màn số ộ'), document.fonts.load('600 16px "Baloo 2"', 'Màn số ộ')])); await page.waitForTimeout(500); };
  const shot = (n) => page.screenshot({ path: path.join(OUT, n + '.png') });
  await open(); await page.evaluate(() => localStorage.clear()); await open();
  await shot('s0-menu');
  await page.click('#bBoss'); await page.waitForTimeout(600); await shot('s1-intro');
  await page.click('#bStory'); await page.waitForTimeout(3200); await shot('s2-first-seconds');
  const g = await page.evaluate(() => __pb.arenaTrayGeom());
  await page.mouse.click(g.buy.x + 40, g.buy.y + 30); await page.waitForTimeout(500);
  await page.mouse.click(g.buy.x + 40, g.buy.y + 30); await page.waitForTimeout(1200); await shot('s3-two-pieces');
  /* carry a piece: where it can go lights up, the button turns into SELL */
  const sl = await page.evaluate(() => { const A = __pb.AR(); const i = A.c.gear.findIndex(Boolean); return [__pb.lvl.slots[i], __pb.lvl.slots[A.c.gear.findIndex((q) => !q)]]; });
  await page.mouse.move(sl[0][0], sl[0][1] + 58); await page.mouse.down(); await page.mouse.move(sl[0][0] + 20, sl[0][1] + 58 + 20, { steps: 4 }); await page.mouse.move(sl[1][0], sl[1][1] + 58 + 30, { steps: 6 });
  await page.waitForTimeout(200); await shot('s4-carrying'); await page.mouse.up();
  /* later on: second court, a busy table */
  await page.evaluate(() => { const P = __pb, A = P.AR(); A.court = 1; A.kills = 9; A.cups = 6; A.c = P.blankArena().c; A.c.boss = 3; A.c.up = { slot: 5, ball: 2, base: 3, net: 1, luck: 1 }; const ks = P.courtDef(1).pool; for (let i = 0; i < 8; i++) A.c.gear[i] = [ks[i % ks.length], 1 + ((i * 2) % 4)]; A.flags.in1 = 1; A.c.money = 5200; P.startGame('boss'); });
  await page.waitForTimeout(6000); await shot('s5-court2');
  await page.evaluate(() => { __pb.bossMove(__pb.lvl.boss, 'block'); });
  await page.waitForTimeout(700); await shot('s6-court2-block');
  await page.evaluate(() => { __pb.goMenu(); });
  await page.waitForTimeout(500); await shot('s7-menu-back');
  console.log(errs.length ? 'ERRORS ' + errs.join(' | ') : 'no page errors');
  await browser.close(); server.close();
})().catch((e) => { console.error('FAILED', String(e).slice(0, 600)); process.exit(1); });
