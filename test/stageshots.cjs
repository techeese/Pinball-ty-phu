/* Pictures of the two new kinds of stage: a bonus table and a boss level. node stageshots.cjs  env: TABLES='0,1,2,3' */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(__dirname, 'out-stage');
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.woff': 'font/woff' };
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
  const PORT = +(process.env.PORT || 8795);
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
  const shot = (name) => page.screenshot({ path: path.join(OUT, name + '.png') });
  const tables = (process.env.TABLES || '0,1,2,3').split(',').map(Number);
  /* a run of the timed mode set up at a level, with a tray and some cards */
  const setup = (L, cards) => page.evaluate(({ L, cards }) => {
    const P = __pb;
    P.S.prof.tut = { bonus: 1, bossLv: 1, lob: 1, buy: 9, merge: 9, sell: 9, clutch: 9, fold: 9, stack: 9 };
    P.startGame('normal');
    const run = P.run;
    for (const id in cards) for (let i = 0; i < cards[id]; i++) P.applyUp(P.UP_BY_ID[id]);
    run.level = L - 1; run.tiles.fill(null);
    [8, 4, 4, 2, 1].forEach((k) => P.addTile(k * P.unit(L - 1)));
    run.money = 1000 * P.unit(L);
    P.startLevel(L);
  }, { L, cards: cards || {} });
  if (!process.env.NOBONUS) for (const t of tables) {
    await setup(5, { gold: 1, twin: 1 });
    await page.evaluate((t) => { const P = __pb; P.S.bonusPick = t; P.bank(P.run.target, 200, 300); }, t);
    await page.waitForFunction(() => __pb.S.screen === 'upgrade', null, { timeout: 15000 });
    if (t === tables[0]) await shot('b0-cards');
    await page.waitForTimeout(450);
    await page.click('#card0');
    await page.waitForTimeout(1600);
    await shot('b' + t + '-1-start');
    await page.waitForTimeout(9000);
    await shot('b' + t + '-2-mid');
    await page.waitForTimeout(10500);
    await shot('b' + t + '-3-late');
    await page.waitForFunction(() => document.getElementById('ovStory').classList.contains('on'), null, { timeout: 15000 });
    await page.waitForTimeout(500);
    await shot('b' + t + '-4-result');
    console.log('bonus', t, JSON.stringify(await page.evaluate(() => ({ last: __pb.run.lastBonus, tray: __pb.run.tiles.filter(Boolean).map((x) => x.v), money: __pb.run.money, miss: __pb.lvl.miss }))));
    await page.click('#bStory');
    await page.waitForTimeout(700);
    if (t === tables[0]) await shot('b' + t + '-5-next');
  }
  if (!process.env.NOBOSS) {
    await setup(10, { hoop2: 1, cannon: 1, xadd: 2, pig: 1 });
    await page.waitForTimeout(1500);
    await shot('k1-start');
    /* play it a little: launch, then hold and release the flippers a few times */
    for (let i = 0; i < 3; i++) { await page.keyboard.press('' + (i + 1)); await page.waitForTimeout(250); }
    for (let i = 0; i < 14; i++) { await page.keyboard.down(' '); await page.waitForTimeout(120); await page.keyboard.up(' '); await page.waitForTimeout(380); if (i === 5) await shot('k2-fight'); }
    await shot('k3-fight');
    console.log('boss', JSON.stringify(await page.evaluate(() => ({ hp: __pb.lvl.boss.hp, max: __pb.lvl.boss.hpMax, target: __pb.targetFor(10), earned: __pb.run.earned, money: __pb.run.money, streak: __pb.lvl.streakBest, touches: __pb.lvl.touches, objs: __pb.lvl.objs.map((o) => o.kind + '@' + Math.round(o.x) + ',' + Math.round(o.y)).join(' '), miss: __pb.lvl.miss }))));
    await page.evaluate(() => { const o = __pb.lvl.boss; __pb.bossHurt(o, o.hp * 2, { nx: 0, ny: 1, last: true }); });
    await page.waitForTimeout(350);
    await shot('k4-ko');
    await page.waitForFunction(() => __pb.S.screen === 'upgrade', null, { timeout: 15000 });
    await page.waitForTimeout(500);
    await shot('k5-cards');
    console.log('after boss', JSON.stringify(await page.evaluate(() => ({ revives: __pb.run.revives, offer: __pb.S.offer.map((u) => u.id + ':' + u.rar), money: __pb.run.money }))));
  }
  console.log(errors.length ? 'ERRORS\n' + errors.join('\n') : 'no page errors');
  await browser.close(); server.close();
})();
