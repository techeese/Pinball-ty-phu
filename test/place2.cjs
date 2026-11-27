/* Which joy toys and upgrade pieces fail to find a place, table by table. */
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message + '\n' + e.stack));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.goto('file://' + path.resolve(__dirname, '../dist/index.html') + '#dev');
  const res = await page.evaluate((MODE) => {
    const out = [];
    const builds = { plain: [], mid: ['xadd', 'xmul', 'pegs', 'hoop2'], heavy: ['xadd', 'xadd', 'xadd', 'xmul', 'xmul', 'spin', 'dup', 'pig', 'pig', 'cannon', 'pegs', 'pegs', 'hoop2', 'hoopW', 'hoopW', 'hoopW'] };
    for (const name of Object.keys(builds)) {
      __pb.startGame(MODE);
      for (const id of builds[name]) __pb.applyUp(__pb.UPS.find((u) => u.id === id));
      const rows = [];
      let miss = 0, want = 0;
      for (let L = 1; L <= 32; L++) {
        __pb.startLevel(L);
        const lv = __pb.getLvl();
        const cnt = {};
        for (const o of lv.objs) cnt[o.kind] = (cnt[o.kind] || 0) + 1;
        miss += lv.miss.length; want += lv.miss.length + (cnt.bar || 0) + (cnt.rotor || 0) + (cnt.portal || 0) / 2;
        rows.push('L' + L + ' ' + lv.name + ': ' + Object.keys(cnt).map((k) => k + cnt[k]).join(' ') + (lv.miss.length ? '   MISSING ' + lv.miss.join(',') : ''));
      }
      out.push('== ' + name + ': ' + miss + ' missing'); out.push(rows.join('\n'));
    }
    __pb.goMenu();
    return out.join('\n');
  }, process.env.MODE || 'joy');
  console.log(res);
  console.log(errs.length ? 'ERRORS\n' + errs.join('\n') : 'no page errors');
  await browser.close();
})().catch((e) => { console.error('FAILED', String(e).slice(0, 600)); process.exit(1); });
