/* A real, rendered game played by a bot with the whole profile live: coach, achievements, records, songs. Looks for page errors. */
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
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.waitForTimeout(400);
  const secs = +(process.env.SECS || 45);
  for (const mode of ['normal', 'joy']) {
    const m0 = await page.evaluate(() => [__pb.bounces(), __pb.S.prof.st.time || 0]);
    if (mode === 'joy') console.log('Sảng khoái opened by the bot\'s own run of the timed mode:', await page.evaluate(() => { const o = __pb.joyOpen(); __pb.S.joyFree = true; __pb.renderMenu(); return o; }));
    await page.click(mode === 'joy' ? '#bJoy' : '#bPlay');
    await page.evaluate((mode) => {
      __pb.S.bot = { react: 0.97, delay: 0.03 };
      window.__drive = setInterval(() => {
        const S = __pb.S, r = __pb.getRun();
        if (S.screen === 'upgrade') { __pb.chooseUpgrade(Math.floor(Math.random() * 3)); return; }
        if (S.screen === 'revive') { document.getElementById('eMain').click(); return; }
        if (S.screen === 'over') { document.getElementById('eMain').click(); __pb.S.bot = { react: 0.97, delay: 0.03 }; return; }
        if (S.screen !== 'play' || S.paused) return;
        if (__pb.canBuy0()) __pb.doBuy();
        if (mode === 'normal') {
          const pr = (() => { for (let i = 0; i < r.slots; i++) for (let j = i + 1; j < r.slots; j++) { const a = r.tiles[i], b = r.tiles[j]; if (a && b && a.v === b.v && a.st === 'ready' && b.st === 'ready' && r.tiles.filter(Boolean).length > 4) return [i, j]; } return null; })();
          if (pr) __pb.doMerge(pr[0], pr[1]);
          for (let i = 0; i < r.slots; i++) if (r.tiles[i] && r.tiles[i].st === 'ready') { __pb.launchTile(i); break; }
        }
      }, 350);
    }, mode);
    for (let t = 0; t < secs; t += 5) {
      await page.waitForTimeout(5000);
      if (t % 15 === 10) console.log(mode, t + 5 + 's', JSON.stringify(await page.evaluate(() => { const r = __pb.getRun(), l = __pb.getLvl(); return { L: r.level, scr: __pb.S.screen, balls: __pb.balls.length, lead: l.lead, clutch: +l.clutchT.toFixed(1), coach: __pb.S.coach && __pb.S.coach.kind, hint: __pb.S.hint && __pb.S.hint.text.slice(0, 40), toasts: document.querySelectorAll('#toasts .toast').length, song: __pb.songCur() && __pb.songCur().id, bounces: __pb.bounces() }; })));
    }
    await page.screenshot({ path: path.join(__dirname, 'out-feat', 'live-' + mode + '.png') });
    const m1 = await page.evaluate(() => [__pb.bounces(), __pb.S.prof.st.time || 0, __pb.getRun().level]);
    console.log(mode, 'counted bounces', m1[0] - m0[0], 'in', (m1[1] - m0[1]).toFixed(1), 's of play =', ((m1[0] - m0[0]) / Math.max(1, m1[1] - m0[1])).toFixed(2), 'per second; level reached', m1[2]);
    await page.evaluate(() => { clearInterval(window.__drive); __pb.setPaused(true); });
    await page.waitForTimeout(450);
    await page.click('#bQuit'); await page.waitForTimeout(400);
  }
  const prof = await page.evaluate(() => ({ ach: Object.keys(__pb.S.prof.ach), stars: __pb.stars(), tier: __pb.TIERS[__pb.tierIx(__pb.stars())].n, st: __pb.S.prof.st, hs: __pb.S.prof.hs, tut: __pb.S.prof.tut, song: __pb.S.prof.song, open: __pb.songsOpen() }));
  console.log(JSON.stringify(prof).slice(0, 1500));
  console.log(errs.length ? 'ERRORS\n' + errs.join('\n') : 'no page errors');
  await browser.close();
})().catch((e) => { console.error('FAILED', String(e).slice(0, 600)); process.exit(1); });
