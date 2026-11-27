/* How fast does the bounce counter move in the timed mode? A bot plays a real rendered game; bounces and play time are sampled per level. */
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
  const secs = +(process.env.SECS || 300), react = +(process.env.REACT || 0.97);
  await page.click('#bPlay');
  await page.evaluate((react) => {
    __pb.S.bot = { react, delay: 0.03 };
    window.__lv = {};
    window.__last = [__pb.bounces(), __pb.S.prof.st.time || 0];
    window.__drive = setInterval(() => {
      const S = __pb.S, r = __pb.getRun();
      const now = [__pb.bounces(), S.prof.st.time || 0], L = r.level, row = window.__lv[L] || (window.__lv[L] = [0, 0]);
      row[0] += now[0] - window.__last[0]; row[1] += now[1] - window.__last[1]; window.__last = now;
      if (S.screen === 'upgrade') { __pb.chooseUpgrade(Math.floor(Math.random() * 3)); return; }
      if (S.screen === 'revive') { document.getElementById('eMain').click(); return; }
      if (S.screen === 'over') { document.getElementById('eMain').click(); __pb.S.bot = { react, delay: 0.03 }; return; }
      if (S.screen !== 'play' || S.paused) return;
      if (__pb.canBuy0()) __pb.doBuy();
      const pr = (() => { for (let i = 0; i < r.slots; i++) for (let j = i + 1; j < r.slots; j++) { const a = r.tiles[i], b = r.tiles[j]; if (a && b && a.v === b.v && a.st === 'ready' && b.st === 'ready' && r.tiles.filter(Boolean).length > 4) return [i, j]; } return null; })();
      if (pr) __pb.doMerge(pr[0], pr[1]);
      for (let i = 0; i < r.slots; i++) if (r.tiles[i] && r.tiles[i].st === 'ready') { __pb.launchTile(i); break; }
    }, 250);
  }, react);
  await page.waitForTimeout(secs * 1000);
  const out = await page.evaluate(() => ({ lv: window.__lv, total: [__pb.bounces(), __pb.S.prof.st.time], runs: __pb.S.prof.st.runs, best: __pb.hsList('normal').map((h) => h.l) }));
  const rows = Object.keys(out.lv).map(Number).sort((a, b) => a - b);
  for (const L of rows) console.log('level', String(L).padStart(2), 'bounces', String(out.lv[L][0]).padStart(5), 'in', out.lv[L][1].toFixed(0).padStart(4), 's =', (out.lv[L][0] / Math.max(1, out.lv[L][1])).toFixed(2), '/s');
  console.log('TOTAL', out.total[0], 'bounces in', out.total[1].toFixed(0), 's of play =', (out.total[0] / out.total[1]).toFixed(2), '/s; wall', secs, 's =', (out.total[0] / secs).toFixed(2), '/s of real time; runs', out.runs, 'levels', JSON.stringify(out.best));
  console.log(errs.length ? 'ERRORS ' + errs.join(' | ') : 'no page errors');
  await browser.close();
})().catch((e) => { console.error('FAILED', String(e).slice(0, 600)); process.exit(1); });
