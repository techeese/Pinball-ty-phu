/* Screenshots of the coach, the ball to watch, achievements, records. node feat.cjs  (env OUT) */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.woff': 'font/woff', '.png': 'image/png' };
const OUT = path.join(__dirname, process.env.OUT || 'out-feat');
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
  await new Promise((r) => server.listen(8769, r));
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 760 }, deviceScaleFactor: 1.5, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED|Failed to load resource/.test(m.text())) errors.push('console: ' + m.text()); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message + '\n' + (e.stack || '')));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  const open = async () => {
    await page.goto('http://localhost:8769/dist/index.html#dev');
    await page.addStyleTag({ content: fontCss() });
    await page.evaluate(() => Promise.all([document.fonts.load('400 20px "Bungee"', 'TỶ PHÚ MÀN'), document.fonts.load('800 16px "Baloo 2"', 'Màn số ộ'), document.fonts.load('600 16px "Baloo 2"', 'Màn số ộ')]));
    await page.waitForTimeout(700);
  };
  const shot = (name) => page.screenshot({ path: path.join(OUT, name + '.png') });
  const st = (f, a) => page.evaluate(f, a);
  await open();
  await st(() => { localStorage.clear(); });
  await open();
  await shot('01-menu-new');
  { const b = await page.locator('#bJoy').boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); }
  await page.waitForTimeout(700);
  await shot('01b-menu-locked-tap');
  console.log('locked tap:', JSON.stringify(await st(() => [__pb.joyOpen(), __pb.S.demo, document.getElementById('jSub').textContent, document.querySelector('#toasts .toast') && document.querySelector('#toasts .toast').textContent])));
  await page.waitForTimeout(3000);

  /* ---- the coach in the normal mode ---- */
  await st(() => { __pb.startGame('normal'); });
  await page.waitForTimeout(900);
  await st(() => { __pb.S.banner = null; });
  await page.waitForTimeout(300);
  await shot('02-coach-tap');
  await st(() => { __pb.launchTile(0); __pb.S.bot = { react: 1, delay: 0.02 }; __pb.getRun().tut.flipped = true; __pb.getRun().money = 50; });
  await page.waitForTimeout(1300);
  await shot('03-coach-buy');
  console.log('coach while a ball is up:', JSON.stringify(await st(() => [__pb.S.coach, __pb.S.hint && __pb.S.hint.text])));
  await st(() => { __pb.doBuy(); });
  await page.waitForTimeout(700);
  await shot('04-after-buy');
  console.log('after buy:', JSON.stringify(await st(() => [__pb.S.hint && __pb.S.hint.text, __pb.S.prof.tut, __pb.S.prof.ach])));
  /* tray full with a pair: the merge lesson */
  await st(() => { const r = __pb.getRun(); __pb.S.hintLock = 0; r.money = 0; for (let i = 0; i < 6; i++) if (!r.tiles[i]) r.tiles[i] = { id: r.nid++, v: i < 4 ? 1 : 2, type: 'norm', st: 'ready', cool: 0, coolMax: 1, pop: 0, shk: 0 }; __pb.S.prof.tut.buy = 2; });
  await page.waitForTimeout(900);
  await shot('05-coach-merge-a');
  await page.waitForTimeout(600);
  await shot('05-coach-merge-b');
  console.log('merge coach:', JSON.stringify(await st(() => [__pb.S.coach, __pb.S.hint && __pb.S.hint.text])));
  /* tray full, nothing to merge, money in hand: the sell lesson */
  await st(() => { const r = __pb.getRun(); let v = 2; for (let i = 0; i < 6; i++) { const t = r.tiles[i]; if (t && t.st === 'ready') { t.v = v; v *= 2; } else if (t) { t.v = 512; } } r.money = 1e6; r.tut.multi = true; __pb.S.prof.tut.merge = 2; __pb.S.hintLock = 0; });
  await page.waitForTimeout(1100);
  await shot('06-coach-sell');
  console.log('sell coach:', JSON.stringify(await st(() => [__pb.S.coach, __pb.S.hint && __pb.S.hint.text, __pb.getRun().tiles.map((t) => t && t.v + t.st[0])])));

  /* ---- the ball to watch: preview on the bar, then the match point ---- */
  await st(() => { __pb.startGame('normal'); __pb.S.banner = null; const r = __pb.getRun(); r.tut.flipped = true; __pb.S.prof.tut = { buy: 2, merge: 2, sell: 1 }; __pb.startLevel(4); __pb.S.bot = { react: 1, delay: 0.02 }; __pb.launchTile(0); __pb.launchTile(1); });
  await page.waitForTimeout(2600);
  await st(() => { __pb.S.banner = null; const r = __pb.getRun(); r.earned = r.target * 0.35; const b = __pb.balls[0]; if (b) b.v = Math.round(r.target * 0.3); });
  await page.waitForTimeout(500);
  await shot('07-preview');
  await st(() => { const r = __pb.getRun(); const b = __pb.balls[0]; if (b) { b.v = Math.round(r.target * 0.8); b.x = 150; b.y = 260; b.vx = 0; b.vy = -80; } });
  await page.waitForTimeout(450);
  await shot('08-clutch');
  console.log('clutch:', JSON.stringify(await st(() => { const l = __pb.getLvl(); return [l.lead, l.leadPay, +l.clutchT.toFixed(2), l.clutchSaid, __pb.S.hint && __pb.S.hint.text]; })));

  /* ---- toast, profile, records ---- */
  await st(() => { __pb.award('n5'); });
  await page.waitForTimeout(700);
  await shot('09-toast');
  await st(() => { for (const id of ['n10', 'combo30', 'm1e6', 'fever1', 'card1', 'clutch1']) __pb.award(id); __pb.bump('dunks', 437); __pb.bump('pigs', 4); const hs = __pb.S.prof.hs; hs.normal.push({ id: 5, l: 14, t: 3.4e7, n: 13, d: Date.now() - 4 * 864e5 }, { id: 6, l: 9, t: 5.1e4, n: 8, d: Date.now() - 6 * 864e5 }, { id: 7, l: 21, t: 8.8e9, n: 20, d: 0, old: 1 }); hs.joy.push({ id: 8, l: 17, t: 4.2e12, n: 16, d: Date.now() - 3 * 864e5 }); __pb.hsUpsert(); __pb.setPaused(true); });
  await page.waitForTimeout(4200);
  await shot('10-pause');
  await page.click('#bProfP'); await page.waitForTimeout(500);
  await shot('11-prof-ach');
  await st(() => { document.getElementById('pfBody').scrollTop = 520; });
  await page.waitForTimeout(200);
  await shot('12-prof-ach-scrolled');
  await page.click('#tabHs'); await page.waitForTimeout(300);
  await shot('13-prof-hs');
  await page.click('#tabSt'); await page.waitForTimeout(300);
  await shot('14-prof-stats');
  await st(() => { __pb.S.prof.st.bounces = __pb.songNeed(6) + 37; __pb.songState().cur = 3; });
  await page.click('#tabSong'); await page.waitForTimeout(300);
  await shot('14b-prof-songs');
  await st(() => { document.getElementById('pfBody').scrollTop = 99999; });
  await page.waitForTimeout(200);
  await shot('14c-prof-songs-end');
  await st(() => { __pb.songState().on = false; });
  await page.click('#tabSt'); await page.waitForTimeout(150);
  await page.click('#tabSong'); await page.waitForTimeout(300);
  await shot('14d-prof-songs-off');
  await st(() => { __pb.songState().on = true; });
  await page.click('#bProfBack'); await page.waitForTimeout(300);
  await page.click('#bSetP'); await page.waitForTimeout(500);
  await shot('14e-settings-pause');
  await page.click('#bSong'); await page.waitForTimeout(200);
  await shot('14f-settings-song-off');
  await page.click('#bSong'); await page.waitForTimeout(200);
  await page.click('#bSetBack'); await page.waitForTimeout(500);
  await st(() => { __pb.setPaused(false); __pb.getRun().revives = 0; __pb.failLevel(); });
  await page.waitForTimeout(800);
  await shot('15-over');
  await page.click('#eAlt', { delay: 20 }).catch(() => {});
  await page.waitForTimeout(700);
  await st(() => { if (!__pb.S.demo) __pb.goMenu(); });
  await page.waitForTimeout(500);
  await shot('16-menu-back');
  await page.click('#bSetM'); await page.waitForTimeout(500);
  await shot('17-settings-menu');
  await page.click('#bSetBack'); await page.waitForTimeout(400);
  await page.click('#bRules'); await page.waitForTimeout(400);
  await shot('17-help');
  await page.click('#bHelpBack'); await page.waitForTimeout(300);
  await page.click('#bJoy'); await page.waitForTimeout(1500);
  await st(() => { __pb.S.banner = null; });
  await page.waitForTimeout(200);
  await shot('18-joy-nowplaying');
  await st(() => { const r = __pb.getRun(); r.money = 1e5; });
  await page.waitForTimeout(6000);
  await shot('19-joy-6s');
  console.log('joy song state:', JSON.stringify(await st(() => [__pb.songState(), __pb.S.melPos, __pb.Sfx.stats().played])));
  console.log('saved:', JSON.stringify(await st(() => { const d = JSON.parse(localStorage.getItem('pinball-ty-phu-v1')); return [Object.keys(d.prof.ach).length, d.prof.hs.normal.length, d.prof.hs.joy.length, d.prof.st.dunks, d.prof.tut]; })));
  console.log(errors.length ? 'ERRORS:\n' + errors.join('\n') : 'no page errors');
  await browser.close(); server.close();
})().catch((e) => { console.error('TEST FAILED', e); process.exit(1); });
