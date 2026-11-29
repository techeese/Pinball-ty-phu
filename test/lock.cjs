/* Smoke test of the lock on Sảng khoái with real taps: locked on a new profile and still locked at level 5 of the timed
   mode (where it used to open); it opens with the stars of the rank that carries it, and then starts. */
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 760 }, hasTouch: true });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.goto('file://' + path.resolve(__dirname, '../dist/index.html') + '#dev');
  await page.evaluate(() => localStorage.clear());
  await page.reload(); await page.waitForTimeout(500);
  const tap = async (sel) => { const b = await page.locator(sel).boundingBox(); await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); };
  const say = async (label) => console.log(label, JSON.stringify(await page.evaluate(() => ({ open: __pb.joyOpen(), demo: __pb.S.demo, mode: __pb.getRun().mode, locked: document.getElementById('bJoy').classList.contains('locked'), sub: document.getElementById('jSub').textContent, toast: (document.querySelector('#toasts .toast') || {}).textContent || '', best: __pb.S.best }))));
  await say('new profile      ');
  await tap('#bJoy'); await page.waitForTimeout(500);
  await say('after locked tap ');
  await page.screenshot({ path: path.join(__dirname, 'out-feat', 'lock-tap.png') });
  await page.waitForTimeout(3200);
  await tap('#bPlay'); await page.waitForTimeout(400);
  await page.evaluate(() => { __pb.startLevel(5); });
  await page.waitForTimeout(600);
  await say('level 5 of Chơi  ');
  /* stars up to one short of the rank, then the one that reaches it */
  const need = await page.evaluate(() => {
    const P = __pb, at = P.joyTier().at;
    for (const a of P.ACH) { if (P.S.prof.ach[a.id]) continue; if (P.stars() + a.pts >= at) continue; P.award(a.id); }
    return [P.stars(), at, P.joyOpen()];
  });
  console.log('short of the rank ', JSON.stringify(need));
  await page.evaluate(() => { const P = __pb, at = P.joyTier().at; for (const a of P.ACH) { if (P.stars() >= at) break; if (!P.S.prof.ach[a.id]) P.award(a.id); } });
  await page.waitForTimeout(600);
  await say('at the rank       ');
  await page.screenshot({ path: path.join(__dirname, 'out-feat', 'lock-open.png') });
  await page.evaluate(() => { __pb.goMenu(); });
  await page.waitForTimeout(600);
  await say('menu again       ');
  await tap('#bJoy'); await page.waitForTimeout(600);
  await say('after tap        ');
  console.log(errs.length ? 'ERRORS ' + errs.join(' | ') : 'no page errors');
  await browser.close();
})().catch((e) => { console.error('FAILED', String(e).slice(0, 600)); process.exit(1); });
