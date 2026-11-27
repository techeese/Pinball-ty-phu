/* One joy run, printing what the balls are worth every 5 seconds on a few levels. */
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message + '\n' + e.stack));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.goto('file://' + path.resolve(__dirname, '../dist/index.html') + '#dev');
  const econ = process.env.ECON ? JSON.parse(process.env.ECON) : null;
  const lv = (process.env.LV || '1,2,6,12').split(',').map(Number);
  const res = await page.evaluate(({ econ, lv }) => {
    const r = __pb.simRun({ mode: 'joy', maxLevel: Math.max.apply(null, lv), econ, maxTime: 1200, trace: lv });
    __pb.goMenu();
    return { trace: r.trace, ups: r.ups.join(' '), times: r.levels.map((l) => l.t).join(' ') };
  }, { econ, lv });
  for (const L of Object.keys(res.trace)) { console.log('--- level ' + L); for (const s of res.trace[L]) console.log(String(s.t).padStart(3) + 's  $' + s.$.padEnd(7) + ' buys ' + s.buys + (s.fv ? ' F ' : '   ') + s.b); }
  console.log('ups:', res.ups); console.log('times:', res.times);
  console.log(errs.length ? 'ERRORS\n' + errs.join('\n') : 'no page errors');
  await browser.close();
})().catch((e) => { console.error('FAILED', String(e).slice(0, 600)); process.exit(1); });
