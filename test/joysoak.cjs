/* One long joy run without rendering, then a stretch of the real page with rendering at a late level. */
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 390, height: 760 } });
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message + '\n' + e.stack));
  page.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED|Failed to load/.test(m.text())) errs.push(m.text()); });
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.goto('file://' + path.resolve(__dirname, '../dist/index.html') + '#dev');
  const maxL = +(process.env.L || 70);
  const res = await page.evaluate((maxL) => {
    const r = __pb.simRun({ mode: 'joy', maxLevel: maxL, maxTime: 900 });
    const run = __pb.getRun();
    const out = { level: r.level, minutes: (r.time / 60).toFixed(1), stall: r.stall ? JSON.stringify(r.stall).slice(0, 400) : false, total: __pb.fmt(r.total), finite: isFinite(r.total),
      times: [1, 10, 20, 30, 40, 50, 60, 70].filter((L) => r.levels[L - 1]).map((L) => 'L' + L + ':' + r.levels[L - 1].t.toFixed(0) + 's').join(' '),
      slowest: Math.max.apply(null, r.levels.map((l) => l.t)).toFixed(0), fastest: Math.min.apply(null, r.levels.map((l) => l.t)).toFixed(0),
      targets: [30, 45, 60, 70].map((L) => 'T' + L + '=' + __pb.fmt(__pb.targetFor(L))).join(' '), ups: Object.keys(run.up).length + ' kinds, ' + r.ups.length + ' cards', tiles: run.tiles.filter(Boolean).map((t) => __pb.fmtS(t.v)).join(' '), nudges: r.nudges };
    return out;
  }, maxL);
  for (const k of Object.keys(res)) console.log(k + ':', res[k]);
  /* now watch the real thing for a while from where that run stopped: level maxL+1 with its whole build */
  await page.evaluate(() => { const snap = { v: 1, run: JSON.parse(JSON.stringify(__pb.getRun())), screen: 'play' }; snap.run.earned = 0; __pb.restore(snap); __pb.S.fxOn = true; });
  let frames = 0;
  for (let i = 0; i < 12; i++) {
    await page.waitForTimeout(2500);
    const s = await page.evaluate(() => { if (__pb.S.screen === 'upgrade') __pb.chooseUpgrade(0); if (__pb.canBuy0()) __pb.doBuy0(); return [__pb.getRun().level, __pb.S.screen, __pb.balls.length, __pb.fmt(__pb.getRun().earned), __pb.fmt(__pb.getRun().target), __pb.balls.map((b) => __pb.fmtS(b.v)).slice(0, 3).join(' ')]; });
    if (i % 3 === 2) console.log('live', JSON.stringify(s));
  }
  await page.screenshot({ path: path.join(__dirname, 'out-joy', 'soak-late.png') });
  console.log(errs.length ? 'ERRORS\n' + errs.join('\n') : 'no page errors');
  await browser.close();
})().catch((e) => { console.error('FAILED', String(e).slice(0, 600)); process.exit(1); });
