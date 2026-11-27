const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.goto('file://' + path.resolve(__dirname, '../dist/index.html') + '#dev');
  const t0 = Date.now();
  const res = await page.evaluate(() => {
    const out = [];
    for (let i = 0; i < 24 && out.length < 4; i++) {
      const r = __pb.simRun({ skill: { react: 0.97, delay: 0.03 }, maxLevel: 30, maxTime: 300 });
      if (r.stall) out.push(r.stall);
    }
    return out;
  });
  console.log('ms', Date.now() - t0);
  for (const s of res) console.log(JSON.stringify(s));
  await browser.close();
})();
