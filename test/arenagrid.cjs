/* Try several sets of numbers for Đấu Trùm and print the median seconds per boss on the first COURTS courts. */
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.log('PAGEERR', e.message));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.goto('file://' + path.resolve(__dirname, '../dist/index.html') + '#dev');
  await page.waitForTimeout(300);
  const sets = JSON.parse(process.env.SETS), N = +(process.env.N || 5), courts = +(process.env.COURTS || 1), active = process.env.ACTIVE !== '0', T = +(process.env.T || 2400);
  const base = await page.evaluate(() => JSON.parse(JSON.stringify(__pb.AE)));
  const ups0 = await page.evaluate(() => { const o = {}; for (const u of __pb.AUPS) o[u.id] = { c0: u.c0, r: u.r }; return o; });
  for (const ae of sets) {
    const by = {}, tc = {}, tot = [];
    for (let i = 0; i < N; i++) {
      const ups = ae.ups || null, ae2 = Object.assign({}, ae); delete ae2.ups;
      const r = await page.evaluate((o) => { Object.assign(__pb.AE, o.base); for (const u of __pb.AUPS) if (o.ups0[u.id]) Object.assign(u, o.ups0[u.id]); return __pb.arenaSim(o); }, { maxTime: T, active, ae: ae2, ups, ups0, courts, base, taps: +(process.env.TAPS || 0), tree: process.env.TREE ? JSON.parse(process.env.TREE) : null });
      for (const b of r.bosses) { (by[b.court + '-' + b.boss] = by[b.court + '-' + b.boss] || []).push(b.t); (tc[b.court + '-' + b.boss] = tc[b.court + '-' + b.boss] || []).push(b.touches); }
      tot.push(r.court >= courts ? r.time : 9e9);
    }
    const med = (a) => a.slice().sort((p, q) => p - q)[Math.floor(a.length / 2)];
    console.log(JSON.stringify(ae) + '\n   ' + (process.env.BRIEF ? [] : Object.keys(by)).map((k) => k + ':' + Math.round(med(by[k])) + 's/' + med(tc[k]) + 't' + (by[k].length < N ? '(' + by[k].length + '/' + N + ')' : '')).join('  ') + '   per court ' + (() => { const cs = {}; for (const k of Object.keys(by)) { const c = k.split('-')[0]; cs[c] = (cs[c] || 0) + med(by[k]); } return Object.keys(cs).map((c) => (+c + 1) + ':' + Math.round(cs[c] / 60 * 10) / 10 + 'm').join(' '); })() + '   total ' + (med(tot) > 1e9 ? 'not finished in ' + T : Math.round(med(tot)) + 's'));
  }
  await browser.close();
})().catch((e) => { console.error('FAILED', String(e).slice(0, 600)); process.exit(1); });
