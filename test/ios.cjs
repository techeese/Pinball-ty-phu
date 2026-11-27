/* Same page with an iPhone user agent: exercises the iOS-only audio path (silent <audio> element, session type). */
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 760 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true,
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148' });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message + '\n' + e.stack));
  page.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED|Failed to load/.test(m.text())) errs.push(m.text()); });
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.goto('file://' + path.resolve(__dirname, '../dist/index.html') + '#dev');
  await page.waitForTimeout(400);
  const before = await page.evaluate(() => __pb.Sfx.stats());
  await page.tap('#bPlay');
  await page.waitForTimeout(500);
  const afterPlay = await page.evaluate(() => __pb.Sfx.stats());
  await page.evaluate(() => { __pb.launchTile(0); __pb.S.bot = { react: 1, delay: 0.02 }; });
  await page.waitForTimeout(2500);
  const playing = await page.evaluate(() => __pb.Sfx.stats());
  await page.evaluate(() => { __pb.setPaused(true); });
  await page.tap('#bSetP'); await page.waitForTimeout(500);
  await page.tap('#bSound'); await page.waitForTimeout(200);
  const muted = await page.evaluate(() => __pb.Sfx.stats());
  await page.tap('#bSndTest'); await page.waitForTimeout(500);
  const back = await page.evaluate(() => __pb.Sfx.stats());
  console.log('before tap  ', JSON.stringify(before));
  console.log('after Play  ', JSON.stringify(afterPlay));
  console.log('while playing', JSON.stringify(playing));
  console.log('muted       ', JSON.stringify(muted));
  console.log('unmuted     ', JSON.stringify(back));
  console.log(errs.length ? 'ERRORS\n' + errs.join('\n') : 'no page errors');
  await browser.close();
})().catch((e) => { console.error('FAILED', String(e).slice(0, 400)); process.exit(1); });
