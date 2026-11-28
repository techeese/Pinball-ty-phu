/* Pictures of a boss fight in Đấu Trùm: blows, streak, guard, reeling, fire, the knock-out. */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.woff2': 'font/woff2', '.woff': 'font/woff' };
const OUT = path.join(__dirname, 'out-feel');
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
  await new Promise((r) => server.listen(8776, r));
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 420, height: 790 } });
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' | ')));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  const open = async () => { await page.goto('http://localhost:8776/dist/index.html#dev'); await page.addStyleTag({ content: fontCss() }); await page.evaluate(() => Promise.all([document.fonts.load('400 20px "Bungee"', 'TỶ PHÚ MÀN'), document.fonts.load('800 14px "Baloo 2"', 'ạ'), document.fonts.load('600 14px "Baloo 2"', 'ạ')])); };
  const shot = (n) => page.screenshot({ path: path.join(OUT, n + '.png') });
  const bossXY = () => page.evaluate(() => [__pb.lvl.boss.x, __pb.lvl.boss.y + 58]);
  await open(); await page.evaluate(() => localStorage.clear()); await open();
  await page.click('#bBoss'); await page.waitForTimeout(500);
  await page.click('#bStory'); await page.waitForTimeout(2600); await shot('f1-first-seconds');
  /* the finger joins in */
  let p = await bossXY();
  for (let i = 0; i < 9; i++) { await page.mouse.click(p[0] + (i % 3) * 8 - 8, p[1] + (i % 2) * 10); await page.waitForTimeout(90); }
  await shot('f2-tapping');
  /* a busier court a little later */
  await page.evaluate(() => { const P = __pb, A = P.AR(); A.kills = 4; A.c.boss = 2; A.c.hp = -1; A.c.money = 5000; A.c.up = { slot: 3, ball: 2, base: 2 }; A.c.gear = [['cone', 2], ['board', 1], ['shoe', 1], ['cone', 1], ['board', 2], null, ['cone', 1]]; A.flags.tapped = 1; A.flags.drew = 3; A.flags.merged = 1; P.startGame('boss'); });
  await page.waitForTimeout(5200); await shot('f3-busy');
  p = await bossXY();
  for (let i = 0; i < 14; i++) { await page.mouse.click(p[0] + (i % 3) * 8 - 8, p[1] + (i % 2) * 10); await page.waitForTimeout(80); }
  await shot('f4-streak');
  await page.evaluate(() => { __pb.bossMove(__pb.lvl.boss, 'block'); });
  await page.waitForTimeout(500); await shot('f5-guard');
  for (let i = 0; i < 3; i++) { await page.mouse.click(p[0], p[1]); await page.waitForTimeout(110); }
  await shot('f5b-guard-chipped');
  await page.evaluate(() => { const o = __pb.lvl.boss; if (o.st === 'block') __pb.guardBreak(o); });
  await page.waitForTimeout(260); await shot('f6-guard-broken');
  await page.waitForTimeout(1300); await shot('f6b-reeling');
  await page.evaluate(() => { __pb.arenaFever(); });
  await page.waitForTimeout(900); await shot('f7-fire');
  await page.evaluate(() => { const o = __pb.lvl.boss; o.st = 'tele'; o.stT = 5; o.cut = 2; o.next = 'heal'; });
  await page.waitForTimeout(300); await shot('f8-windup');
  await page.evaluate(() => { const o = __pb.lvl.boss; o.st = 'idle'; __pb.bossHurt(o, o.hp * 3, { nx: 0, ny: 1 }); });
  await page.waitForTimeout(140); await shot('f9-ko-1');
  await page.waitForTimeout(450); await shot('f9-ko-2');
  await page.waitForTimeout(900); await shot('f9-ko-3');
  await page.waitForTimeout(1600); await shot('f10-next-boss');
  console.log(errs.length ? 'ERRORS ' + errs.join(' | ') : 'no page errors');
  await browser.close(); server.close();
})().catch((e) => { console.error('FAILED', String(e).slice(0, 600)); process.exit(1); });
