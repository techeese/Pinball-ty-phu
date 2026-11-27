/* Screenshots of joy mode: node joyshots.cjs   (env VW, VH, OUT) */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.woff': 'font/woff', '.png': 'image/png' };
const OUT = path.join(__dirname, process.env.OUT || 'out-joy');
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
  await new Promise((r) => server.listen(8766, r));
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const vp = { width: +(process.env.VW || 390), height: +(process.env.VH || 760) };
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED|Failed to load resource/.test(m.text())) errors.push('console: ' + m.text()); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message + '\n' + (e.stack || '')));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.goto('http://localhost:8766/dist/index.html#dev');
  await page.addStyleTag({ content: fontCss() });
  await page.evaluate(() => Promise.all([
    document.fonts.load('400 20px "Bungee"', 'TỶ PHÚ MÀN'), document.fonts.load('800 16px "Baloo 2"', 'Màn số ộ'), document.fonts.load('600 16px "Baloo 2"', 'Màn số ộ'),
  ]));
  await page.waitForTimeout(1500);
  const shot = (name) => page.screenshot({ path: path.join(OUT, name + '.png') });
  const state = () => page.evaluate(() => ({ L: __pb.run.level, t: +(__pb.run.time).toFixed(1), money: __pb.fmt(__pb.run.money), earned: __pb.fmt(__pb.run.earned), target: __pb.fmt(__pb.run.target), buys: __pb.run.buys,
    balls: __pb.balls.map((b) => __pb.fmtS(b.v) + '/t' + b.tier).join(' '), objs: __pb.lvl.objs.filter((o) => o.kind !== 'peg').map((o) => o.kind).join(','), screen: __pb.S.screen }));
  await shot('01-menu');
  await page.evaluate(() => { __pb.startGame('joy'); });
  await page.waitForTimeout(2500);
  await shot('02-l1-start'); console.log(JSON.stringify(await state()));
  /* buy like a player would: whenever the button is lit */
  await page.evaluate(() => { window.__buy = setInterval(() => { if (__pb.S.screen === 'play' && !__pb.S.paused) __pb.doBuy0(); }, 700); });
  await page.waitForTimeout(9000);
  await shot('03-l1-10s'); console.log(JSON.stringify(await state()));
  await page.waitForTimeout(9000);
  await shot('04-l1-20s'); console.log(JSON.stringify(await state()));
  /* a later table with the joy toys on it */
  await page.evaluate(() => {
    for (const id of ['xadd', 'xmul', 'toy', 'clash', 'slot', 'hoop2', 'spin']) __pb.applyUp(__pb.UPS.find((u) => u.id === id));
    const r = __pb.run, types = ['fire', 'gold', 'zap', 'bomb', 'mag', 'norm', 'norm'];
    for (let i = 0; i < 7; i++) r.tiles[i] = { id: r.nid++, v: Math.pow(2, 6 - i), type: types[i], st: 'ready', cool: 0, coolMax: 1, pop: 0, shk: 0 };
    __pb.startLevel(5);
  });
  await page.waitForTimeout(14000);
  await page.evaluate(() => { __pb.S.banner = null; });
  await shot('05-l5-14s'); console.log(JSON.stringify(await state()));
  await page.waitForTimeout(12000);
  await shot('06-l5-26s'); console.log(JSON.stringify(await state()));
  await page.evaluate(() => { __pb.setPaused(true); });
  await page.waitForTimeout(300);
  await shot('07-pause');
  await page.evaluate(() => { __pb.S.helpFrom = 'pause'; __pb.uiShow('help'); });
  await page.waitForTimeout(300);
  await shot('08-help');
  await page.evaluate(() => { __pb.setPaused(false); __pb.bank(__pb.run.target * 2, 200, 300); });
  await page.waitForTimeout(900);
  await shot('09-clear');
  await page.waitForTimeout(3200);
  await shot('10-upgrade'); console.log(JSON.stringify(await state()));
  await page.evaluate(() => { clearInterval(window.__buy); __pb.chooseUpgrade(0); });
  await page.waitForTimeout(3000);
  await shot('11-next'); console.log(JSON.stringify(await state()));
  console.log(errors.length ? 'ERRORS:\n' + errors.join('\n') : 'no page errors');
  await browser.close(); server.close();
})().catch((e) => { console.error('TEST FAILED', e); process.exit(1); });
