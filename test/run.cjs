/* Headless checks: node run.cjs [sim|shots|all] */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.woff': 'font/woff', '.png': 'image/png' };
const mode = process.argv[2] || 'all';
const OUT = path.join(__dirname, process.env.OUT || 'out');
fs.mkdirSync(OUT, { recursive: true });

const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  fs.readFile(p, (e, d) => {
    if (e) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' });
    res.end(d);
  });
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
  await new Promise((r) => server.listen(8765, r));
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const vp = { width: +(process.env.VW || 390), height: +(process.env.VH || 760) };
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED|Failed to load resource/.test(m.text())) errors.push('console: ' + m.text()); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message + '\n' + (e.stack || '')));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.goto('http://localhost:8765/dist/index.html#dev');
  await page.addStyleTag({ content: fontCss() });
  await page.evaluate(() => Promise.all([
    document.fonts.load('400 20px "Bungee"', 'TỶ PHÚ MÀN'), document.fonts.load('800 16px "Baloo 2"', 'Màn số ộ'), document.fonts.load('600 16px "Baloo 2"', 'Màn số ộ'),
  ]));
  await page.waitForTimeout(600);
  const shot = (name) => page.screenshot({ path: path.join(OUT, name + '.png') });

  if (mode === 'sim' || mode === 'all') {
    const econ = process.env.ECON ? JSON.parse(process.env.ECON) : null;
    const N = +(process.env.N || 10);
    const sim = await page.evaluate(({ econ, N }) => {
      const out = { layouts: __pb.layoutReport() };
      const skills = { low: { react: 0.7, delay: 0.09 }, mid: { react: 0.85, delay: 0.06 }, high: { react: 0.97, delay: 0.03 } };
      for (const name of Object.keys(skills)) {
        const runs = [];
        for (let i = 0; i < N; i++) runs.push(__pb.simRun({ skill: skills[name], maxLevel: 30, maxTime: 600, econ }));
        out[name] = runs;
      }
      __pb.goMenu();
      return out;
    }, { econ, N });
    console.log('LAYOUTS', JSON.stringify(sim.layouts));

    for (const name of ['low', 'mid', 'high']) {
      const runs = sim[name];
      const lv = runs.map((r) => r.level).sort((a, b) => a - b);
      const per = [];
      for (let L = 1; L <= 26; L += (L < 10 ? 1 : 2)) {
        const ts = runs.map((r) => r.levels[L - 1]).filter(Boolean);
        if (!ts.length) break;
        per.push('L' + L + ':' + (ts.reduce((s, x) => s + x.t, 0) / ts.length).toFixed(0) + 's/' + (ts.reduce((s, x) => s + x.n, 0) / ts.length).toFixed(1) + 'b(' + ts.length + ')');
      }
      const med = lv[Math.floor(lv.length / 2)];
      console.log(name.toUpperCase(), 'median', med, 'p10', lv[Math.floor(lv.length * 0.1)], 'p90', lv[Math.floor(lv.length * 0.9)], '| died<L5', runs.filter((r) => r.over && r.level < 5).length + '/' + runs.length, '| stalls', runs.filter((r) => r.stall).length, '| avg run min', (runs.reduce((s, r) => s + r.time, 0) / runs.length / 60).toFixed(1), '| max level s', Math.max(...runs.map((r) => Math.max(0, ...r.levels.map((l) => l.t)))).toFixed(0));
      console.log('   ', per.join(' '));
      const sum = (k) => runs.reduce((s, r) => s + r[k], 0);
      console.log('    per ball: life', (sum('age') / sum('drains')).toFixed(1) + 's', 'hits', (sum('hits') / sum('drains')).toFixed(1), 'dunks', (sum('dunks') / sum('drains')).toFixed(2), '| seconds per dunk', (sum('age') / sum('dunks')).toFixed(1), '| hits per second', (sum('hits') / sum('age')).toFixed(2), '| fevers per min', (sum('fevers') / (sum('time') / 60)).toFixed(2), '| nudges per min', (sum('nudges') / (sum('time') / 60)).toFixed(2), '| total $ median', runs.map((r) => r.total).sort((a, b) => a - b)[Math.floor(runs.length / 2)].toExponential(1));
    }
  }

  if (mode === 'shots' || mode === 'all') {
    await shot('01-menu');
    /* level 1, a ball in play with the bot flipping */
    await page.evaluate(() => { __pb.startGame('normal'); __pb.S.bot = { react: 1, delay: 0.02 }; });
    await page.waitForTimeout(400);
    await shot('02-level1-idle');
    await page.evaluate(() => { __pb.launchTile(0); });
    await page.waitForTimeout(2600);
    await shot('03-level1-play');
    await page.waitForTimeout(5000);
    await shot('04-level1-later');
    /* a late table with every special object and special balls */
    await page.evaluate(() => {
      const r = __pb.run;
      for (const id of ['xadd', 'xmul', 'spin', 'dup', 'pig', 'cannon', 'pegs', 'net', 'hoopW', 'hoop2', 'slot']) __pb.applyUp(__pb.UPS.find((u) => u.id === id));
      const types = ['fire', 'gold', 'ghost', 'zap', 'bomb', 'twin', 'mag'];
      r.tiles.length = 8;
      for (let i = 0; i < 7; i++) r.tiles[i] = { id: r.nid++, v: Math.pow(2, i), type: types[i], st: 'ready', cool: 0, coolMax: 1, pop: 0, shk: 0 };
      r.money = 123456;
      __pb.startLevel(7);
      __pb.S.bot = { react: 1, delay: 0.02 };
      r.m.maxBalls = 5; r.fever = -9999;
      __pb.launchTile(0); __pb.launchTile(3); __pb.launchTile(4);
    });
    await page.waitForTimeout(2600);
    await page.evaluate(() => { __pb.S.banner = null; });
    await page.waitForTimeout(600);
    await shot('05-specials');
    await page.evaluate(() => { __pb.run.fever = 0; });
    await page.evaluate(() => { __pb.run.fever = __pb.run.feverNeed - 1; __pb.launchTile(1); __pb.launchTile(5); });
    await page.waitForTimeout(3500);
    await shot('06-fever');
    await page.evaluate(() => { __pb.startLevel(6); __pb.launchTile(2); __pb.launchTile(6); });
    await page.waitForTimeout(3000);
    await shot('07-centre-hoop');
    await page.evaluate(() => { __pb.bank(__pb.run.target * 2, 200, 300); });
    await page.waitForTimeout(700);
    await shot('08-clear');
    await page.waitForTimeout(3200);
    await shot('09-upgrade');
    await page.evaluate(() => { __pb.chooseUpgrade(0); });
    await page.waitForTimeout(500);
    await page.evaluate(() => { __pb.setPaused(true); });
    await page.waitForTimeout(200);
    await shot('10-pause');
    await page.evaluate(() => { __pb.S.helpFrom = 'pause'; __pb.uiShow('help'); });
    await page.waitForTimeout(200);
    await shot('11-help');
    await page.evaluate(() => { __pb.setPaused(false); __pb.failLevel(); });
    await page.waitForTimeout(200);
    await shot('12-revive');
    await page.evaluate(() => { __pb.gameOver(); });
    await page.waitForTimeout(200);
    await shot('13-over');
  }

  console.log(errors.length ? 'ERRORS:\n' + errors.join('\n') : 'no page errors');
  await browser.close();
  server.close();
})().catch((e) => { console.error('TEST FAILED', e); process.exit(1); });
