/* Pictures of the biggest-ball gauge, the end screen and the profile with the long rank ladder, for looking at.
   node chipshots.cjs  -> test/out-chip/*.png */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), OUT = path.join(__dirname, 'out-chip');
fs.mkdirSync(OUT, { recursive: true });
const server = http.createServer((req, res) => {
  fs.readFile(path.join(ROOT, decodeURIComponent(req.url.split('?')[0])), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': /\.css$/.test(req.url) ? 'text/css' : /\.woff2?$/.test(req.url) ? 'font/woff2' : 'text/html; charset=utf-8' }); res.end(d); });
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
  const PORT = +(process.env.PORT || 8796);
  await new Promise((r) => server.listen(PORT, r));
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 760 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message + ' | ' + (e.stack || '').split('\n').slice(1, 3).join(' | ')));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.goto('http://localhost:' + PORT + '/dist/index.html#dev');
  await page.addStyleTag({ content: fontCss() });
  await page.evaluate(() => Promise.all([document.fonts.load('400 20px "Bungee"', 'TỶ PHÚ MÀN'), document.fonts.load('800 16px "Baloo 2"', 'Màn số ộ'), document.fonts.load('600 16px "Baloo 2"', 'Màn số ộ')]));
  await page.waitForTimeout(500);
  const shot = (name, clip) => page.screenshot({ path: path.join(OUT, name + '.png'), clip });
  const hud = { x: 0, y: 0, width: 390, height: 120 };
  const setup = (mode, L, rec, cards) => page.evaluate(({ mode, L, rec, cards }) => {
    const P = __pb;
    P.S.prof.tut = { bonus: 1, bossLv: 1, bossLv2: 1, lob: 1, buy: 9, merge: 9, sell: 9, clutch: 9, fold: 9, stack: 9, chip: 1 };
    for (const k in rec) P.S.prof.st[k] = rec[k];
    P.startGame(mode);
    if (mode === 'boss') return;
    const run = P.run;
    for (const id in cards) for (let i = 0; i < cards[id]; i++) P.applyUp(P.UP_BY_ID[id]);
    run.level = L - 1; run.tiles.fill(null);
    [8, 4, 4, 2, 1].forEach((k) => P.addTile(k * P.unit(L - 1)));
    run.money = 1000 * P.unit(L);
    P.startLevel(L);
  }, { mode, L, rec: rec || {}, cards: cards || {} });
  const launch = () => page.evaluate(() => { const P = __pb; for (let i = 0; i < 3; i++) if (P.run.tiles[i]) P.launchTile(i); });

  /* the timed mode, a record far away, then near, then beaten */
  await setup('normal', 12, { maxBall_normal: 3e12 }); await launch(); await page.waitForTimeout(3500); await shot('n1-far', hud);
  await setup('normal', 12, { maxBall_normal: 2e5 }); await launch(); await page.waitForTimeout(3500); await shot('n2-near', hud);
  await page.evaluate(() => { for (const b of __pb.balls) b.v *= 400; }); await page.waitForTimeout(900); await shot('n3-beaten');
  await page.waitForTimeout(3000); await shot('n3b-beaten-hud', hud);
  await page.evaluate(() => { delete __pb.S.prof.st.maxBall_normal; });
  await setup('normal', 12, {}); await page.evaluate(() => { __pb.run.ballPb = 0; }); await launch(); await page.waitForTimeout(2500); await shot('n4-no-record', hud);
  /* a boss level */
  await setup('normal', 10, { maxBall_normal: 3e7 }); await launch(); await page.waitForTimeout(3000); await shot('b1-boss-level', hud);
  /* the end screen */
  await page.evaluate(() => { const P = __pb; P.run.revives = 0; P.run.timeLeft = 0.05; });
  await page.waitForFunction(() => __pb.S.screen === 'over' || __pb.S.screen === 'clear' || __pb.S.screen === 'upgrade', null, { timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(1500); await shot('e1-end');
  /* joy */
  await setup('joy', 8, { maxBall_joy: 4e15 }); await page.waitForTimeout(5000); await shot('j1-joy', hud);
  /* Đấu Trùm */
  await page.evaluate(() => { __pb.goMenu(); });
  await setup('boss', 0, { maxBall_boss: 8e4 }); await page.waitForTimeout(600);
  await page.evaluate(() => { const o = document.querySelector('.ov.on .btn'); if (o) o.click(); });
  await page.waitForTimeout(6000); await shot('a1-arena', hud); await shot('a1-arena-full');
  /* the profile */
  await page.evaluate(() => { const P = __pb; P.goMenu(); });
  await page.waitForTimeout(400);
  await page.click('#bProf'); await page.waitForTimeout(500); await shot('p1-ach-top');
  await page.click('#tiersAll'); await page.waitForTimeout(300); await shot('p2-ranks-all');
  await page.evaluate(() => { const b = document.getElementById('pfBody'); b.scrollTop = 330; }); await page.waitForTimeout(200); await shot('p2b-ranks-all-2');
  await page.evaluate(() => { const b = document.getElementById('pfBody'); const h = [...b.querySelectorAll('h3')].find((x) => x.textContent.indexOf('Bóng to') === 0); b.scrollTop = h.offsetTop - 8; }); await page.waitForTimeout(200); await shot('p3-ball-group');
  await page.evaluate(() => { const b = document.getElementById('pfBody'); const h = [...b.querySelectorAll('h3')].find((x) => x.textContent.indexOf('Đấu Trùm') === 0); b.scrollTop = h.offsetTop - 8; }); await page.waitForTimeout(200); await shot('p4-arena-group');
  await page.click('#tabHs'); await page.waitForTimeout(300); await shot('p5-records');
  await page.click('#tabSt'); await page.waitForTimeout(300); await shot('p6-stats');
  /* a high rank, to see the emblem and the ladder near the top */
  await page.evaluate(() => { const P = __pb; let n = 0; for (const a of P.ACH) { if (n > 262) break; P.S.prof.ach[a.id] = 1; n += a.pts; } P.renderProf('ach'); });
  await page.waitForTimeout(300); await shot('p7-high-rank');
  console.log(errors.length ? 'PAGE ERRORS ' + JSON.stringify(errors) : 'no page errors', '->', OUT);
  await browser.close(); server.close();
})();
