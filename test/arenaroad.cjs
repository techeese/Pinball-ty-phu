/* How long each court takes for one bot that walks the road court by court (trophies carried over), printed as it goes.
   env: COURTS (default 10), N lanes run one after another, T cap in game seconds per court, AE='{"uC":1.3}', ACTIVE=0, TAPS=5 */
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.log('PAGEERR', e.message));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.goto('file://' + path.resolve(__dirname, '../dist/index.html') + '#dev');
  await page.waitForTimeout(300);
  const courts = +(process.env.COURTS || 10), N = +(process.env.N || 1), T = +(process.env.T || 20000);
  const ae = process.env.AE ? JSON.parse(process.env.AE) : null, active = process.env.ACTIVE !== '0', taps = +(process.env.TAPS || 0);
  for (let lane = 0; lane < N; lane++) {
    let state = null, total = 0;
    const line = [];
    for (let c = 0; c < courts; c++) {
      const r = await page.evaluate((o) => __pb.arenaSim(o), { maxTime: T, active, ae, courts: 1, state, taps });
      const done = r.court > c;
      total += r.time;
      const first = r.bosses.find((b) => b.boss === 0), last = r.bosses.find((b) => b.boss === 5);
      line.push((c + 1) + ':' + (r.time / 60).toFixed(1) + 'm' + (done ? '' : '!') + ' (trùm 1 ' + (first ? Math.round(first.t) + 's' : '-') + ', trùm sân ' + (last ? Math.round(last.t) + 's' : '-') + ', cúp ' + r.cups + ', uy tín ' + (r.state.tree.power || 0) + ')');
      console.log('lane ' + (lane + 1) + ' court ' + line[line.length - 1]);
      if (!done) break;
      state = r.state;
    }
    console.log('lane ' + (lane + 1) + ' total ' + (total / 60).toFixed(0) + ' min');
  }
  await browser.close();
})().catch((e) => { console.error('FAILED', String(e).slice(0, 600)); process.exit(1); });
