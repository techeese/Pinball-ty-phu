/* Pictures for looking at: every page of the story's comic as the player sees it, and every look of the court.
   node comicshots.cjs  -> test/out-comic/<key>-<n>.png and court<k>.png   (env KEYS="c1,b1" for some pages only) */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), OUT = path.join(__dirname, 'out-comic');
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
  const PORT = +(process.env.PORT || 8801);
  await new Promise((r) => server.listen(PORT, r));
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 760 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message + ' | ' + (e.stack || '').split('\n').slice(1, 3).join(' | ')));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.goto('http://localhost:' + PORT + '/dist/index.html#dev');
  await page.addStyleTag({ content: fontCss() + '.cmp.in{animation:none!important}' });
  await page.evaluate(() => Promise.all([document.fonts.load('400 20px "Bungee"', 'TỶ PHÚ MÀN'), document.fonts.load('800 16px "Baloo 2"', 'Màn số ộ'), document.fonts.load('600 16px "Baloo 2"', 'Màn số ộ')]));
  await page.waitForTimeout(400);
  const keys = process.env.KEYS ? process.env.KEYS.split(',') : await page.evaluate(() => Object.keys(__pb.STORY_PAGES));
  const made = [];
  for (const key of keys) {
    const n = await page.evaluate((key) => { const P = __pb; P.comic(P.STORY_PAGES[key]); return P.STORY_PAGES[key].length; }, key);
    let pageNo = 0;
    for (let i = 1; i <= n; i++) {
      if (i > 1) await page.evaluate(() => { __pb.S.uiLock = 0; __pb.comicNext(); });
      if (i % 3 === 0 || i === n) { await page.waitForTimeout(120); pageNo++; const name = key + '-' + pageNo; await page.screenshot({ path: path.join(OUT, name + '.png') }); made.push(name); }
    }
    await page.evaluate(() => { __pb.S.uiLock = 0; __pb.comicNext(); });
  }
  /* every look of the court, on one crowded table of the endless mode */
  await page.evaluate(() => {
    const P = __pb; P.startGame('normal'); P.S.paused = true;
    for (const id of ['xadd', 'xadd', 'xmul', 'pig', 'spin', 'pegs']) P.applyUp(P.UP_BY_ID[id]);
    P.run.level = 11; P.run.tiles.fill(null); [8, 4, 4, 2, 1].forEach((k) => P.addTile(k * P.unit(11))); P.startLevel(12); P.S.paused = true;
    for (let i = 0; i < 3; i++) P.launchTile(i);
    for (let t = 0; t < 4; t += 4 * P.STEP) { for (let k = 0; k < 4; k++) P.tick(P.STEP); P.updateGame(4 * P.STEP, 4 * P.STEP); }
  });
  const nT = await page.evaluate(() => __pb.THEMES.length);
  for (let i = 0; i < nT; i++) { await page.evaluate((i) => { __pb.S.themePick = i; __pb.render(); }, i); await page.waitForTimeout(120); await page.screenshot({ path: path.join(OUT, 'court' + (i + 1) + '.png') }); made.push('court' + (i + 1)); }
  console.log(made.join(' '));
  console.log(errors.length ? 'PAGE ERRORS ' + JSON.stringify(errors) : 'no page errors');
  await browser.close(); server.close();
})().catch((e) => { console.error('FAILED', String(e).slice(0, 900)); process.exit(1); });
