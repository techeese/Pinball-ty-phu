const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.goto('file://' + path.resolve(__dirname, '../dist/index.html') + '#dev');
  const res = await page.evaluate(() => {
    const out = { layouts: __pb.layoutReport(), full: [] };
    __pb.startGame('normal');
    const r = __pb.run;
    const give = { xadd: 3, xmul: 2, spin: 1, dup: 1, pig: 2, cannon: 1, pegs: 2, hoopW: 3, hoop2: 1 };
    for (const id of Object.keys(give)) for (let i = 0; i < give[id]; i++) __pb.applyUp(__pb.UPS.find((u) => u.id === id));
    for (let L = 17; L <= 24; L++) {
      __pb.startLevel(L);
      const c = {};
      for (const o of __pb.lvl.objs) c[o.kind] = (c[o.kind] || 0) + 1;
      out.full.push(L + ' ' + __pb.lvl.name + ': ' + JSON.stringify(c));
    }
    __pb.goMenu();
    return out;
  });
  console.log(JSON.stringify(res.layouts));
  console.log(res.full.join('\n'));
  console.log(errs.length ? errs.join('\n') : 'no errors');
  await browser.close();
})();
