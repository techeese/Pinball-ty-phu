/* Does anything in the new overlays stick out of the stage, or get clipped, with a long profile? */
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 390, height: 760 } });
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.goto('file://' + path.resolve(__dirname, '../dist/index.html') + '#dev');
  await page.evaluate(() => localStorage.clear());
  await page.reload(); await page.waitForTimeout(400);
  const fit = (id) => page.evaluate((id) => {
    const st = document.getElementById('stage').getBoundingClientRect(), ov = document.getElementById(id);
    let worst = -999, who = '';
    for (const el of ov.children) {
      const r = el.getBoundingClientRect();
      if (!r.width || el.hidden) continue;
      const o = Math.max(st.top - r.top, r.bottom - st.bottom, st.left - r.left, r.right - st.right);
      if (o > worst) { worst = o; who = el.id || el.className; }
    }
    return Math.round(worst) + ' (' + who + ')';
  }, id);
  /* the menu of a first visit carries the five-line how-to: the tallest it gets */
  console.log('menu (first visit) overflow:', await fit('ovMenu'));
  await page.evaluate(() => { const P = __pb; P.S.prof.one = true; const st = P.S.prof.story; st.ch = 11; st.live = { level: 118, m: {}, tiles: [], story: {} }; P.renderMenu(); });
  console.log('menu (first visit, one hand, a story under way) overflow:', await fit('ovMenu'), await page.evaluate(() => [document.getElementById('taleSub').textContent, document.getElementById('howFlip').textContent, document.getElementById('bTale').getBoundingClientRect().height | 0]));
  await page.evaluate(() => { const P = __pb; P.S.prof.one = false; const st = P.S.prof.story; st.ch = 0; st.live = null; P.renderMenu(); });
  await page.click('#bPlay'); await page.waitForTimeout(300);
  await page.evaluate(() => {
    for (const a of __pb.ACH) __pb.award(a.id);
    const hs = __pb.S.prof.hs;
    for (let i = 0; i < 8; i++) { hs.normal.push({ id: 100 + i, l: 30 - i, t: 1e40 / (i + 1), n: 20, d: 20780 - i }); hs.joy.push({ id: 200 + i, l: 60 - i, t: 1e62 / (i + 1), n: 50, d: 20780 - i }); }
    __pb.S.prof.st.bounces = 1234567;
    const r = __pb.getRun(); r.total = 1.5e40; r.level = 31; r.bestDunk = 8.8e39; r.maxCombo = 412; r.dunks = 1234; r.clutches = 30; r.revives = 0;
    __pb.failLevel();
  });
  await page.waitForTimeout(600);
  console.log('end overlay overflow:', await fit('ovEnd'), '| new-achievements note lines:', await page.evaluate(() => Math.round(document.getElementById('eNew').getBoundingClientRect().height / 17.5)));
  await page.screenshot({ path: path.join(__dirname, 'out-feat', 'fit-end.png') });
  await page.waitForTimeout(500);
  await page.click('#eProf'); await page.waitForTimeout(500);
  console.log('profile overflow:', await fit('ovProf'));
  for (const t of ['tabHs', 'tabSt', 'tabSong', 'tabAch']) { await page.click('#' + t); await page.waitForTimeout(150); console.log(' ', t, await fit('ovProf'), 'scroll', await page.evaluate(() => { const b = document.getElementById('pfBody'); return b.scrollHeight + '/' + b.clientHeight; })); }
  await page.screenshot({ path: path.join(__dirname, 'out-feat', 'fit-prof.png') });
  await page.click('#bProfBack'); await page.waitForTimeout(450);
  await page.click('#eAlt'); await page.waitForTimeout(500);
  console.log('menu overflow:', await fit('ovMenu'), await page.evaluate(() => [document.getElementById('mTier').textContent, document.getElementById('mStars').textContent, document.getElementById('mBest').textContent]));
  await page.screenshot({ path: path.join(__dirname, 'out-feat', 'fit-menu.png') });
  await page.evaluate(() => { __pb.S.joyFree = true; __pb.renderMenu(); });
  await page.click('#bJoy'); await page.waitForTimeout(400);
  await page.evaluate(() => { __pb.setPaused(true); });
  await page.waitForTimeout(450);
  console.log('pause (joy) overflow:', await fit('ovPause'));
  await page.screenshot({ path: path.join(__dirname, 'out-feat', 'fit-pause-joy.png') });
  await page.click('#bSetP'); await page.waitForTimeout(500);
  console.log('settings (joy, from pause) overflow:', await fit('ovSet'), await page.evaluate(() => [...document.querySelectorAll('#ovSet > *')].filter((e) => !e.hidden).map((e) => e.id + ':' + Math.round(e.getBoundingClientRect().height))));
  await page.screenshot({ path: path.join(__dirname, 'out-feat', 'fit-set-joy.png') });
  await page.click('#bSong'); await page.waitForTimeout(200);
  console.log('settings, songs off:', await fit('ovSet'));
  await page.screenshot({ path: path.join(__dirname, 'out-feat', 'fit-set-joy-off.png') });
  await page.click('#bSong'); await page.waitForTimeout(200);
  await page.click('#bSetBack'); await page.waitForTimeout(450);
  /* every tune open: the list and its head with nothing left to unlock */
  await page.evaluate(() => { __pb.S.prof.st.bounces = 6e6; });
  await page.click('#bProfP'); await page.waitForTimeout(450);
  await page.click('#tabSong'); await page.waitForTimeout(200);
  console.log('all tunes open:', await page.evaluate(() => [__pb.songsOpen(), document.querySelectorAll('#pfBody .sg.off').length, document.getElementById('sgTally').textContent]), await fit('ovProf'));
  await page.screenshot({ path: path.join(__dirname, 'out-feat', 'fit-songs-all.png') });
  await page.click('#tabSt'); await page.waitForTimeout(200);
  await page.evaluate(() => { document.getElementById('pfBody').scrollTop = 99999; });
  await page.screenshot({ path: path.join(__dirname, 'out-feat', 'fit-stats-big.png') });
  console.log(errs.length ? 'ERRORS ' + errs.join(' | ') : 'no page errors');
  await browser.close();
})().catch((e) => { console.error('FAILED', String(e).slice(0, 600)); process.exit(1); });
