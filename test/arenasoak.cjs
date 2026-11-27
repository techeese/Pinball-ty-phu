/* Long unattended stretches of Đấu Trùm with no rendering: nobody buys anything, then a full player for hours. Looks for errors, stuck balls and dead ends. */
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message + ' @ ' + (e.stack || '').split('\n').slice(1, 3).join(' | ')));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.goto('file://' + path.resolve(__dirname, '../dist/index.html') + '#dev');
  await page.waitForTimeout(300);
  /* 1: a court left alone from its very first second, for an hour */
  let r = await page.evaluate(() => { const x = __pb.arenaSim({ maxTime: 3600, nobuy: true, active: false, notree: true }); return { kills: x.kills, court: x.court, boss: x.boss, hp: +(x.hpLeft * 100).toFixed(0), nudges: x.bosses.reduce((s, b) => Math.max(s, b.nudges || 0), 0), money: x.state.c.money, rate: +x.state.rate.toFixed(2) }; });
  console.log('untouched court, 1 hour:', JSON.stringify(r));
  /* 2: a built-up court (third court, gear on every slot) left alone for two hours */
  r = await page.evaluate(() => {
    const st = __pb.blankArena(); st.court = 2; st.kills = 12; st.c.boss = 3; st.c.up = { slot: 5, ball: 2, base: 4, net: 1, luck: 0 };
    const ks = Object.keys(__pb.GEAR); for (let i = 0; i < 9; i++) st.c.gear[i] = [ks[i % ks.length], 1 + (i % 3)];
    const x = __pb.arenaSim({ maxTime: 7200, nobuy: true, active: false, notree: true, state: st });
    return { kills: x.kills - 12, court: x.court, boss: x.boss, hp: +(x.hpLeft * 100).toFixed(0), perBoss: x.bosses.map((b) => Math.round(b.t)), nudgesMax: x.bosses.reduce((s, b) => Math.max(s, b.nudges || 0), 0), money: Math.round(x.state.c.money), rate: +x.state.rate.toFixed(1) };
  });
  console.log('built court left alone, 2 hours:', JSON.stringify(r));
  /* 3: a full player for four hours */
  r = await page.evaluate(() => { const x = __pb.arenaSim({ maxTime: 14400 }); return { kills: x.kills, court: x.court + 1, cups: x.cups, tree: x.state.tree, slowest: Math.round(Math.max.apply(null, x.bosses.map((b) => b.t))), nudgesMax: x.bosses.reduce((s, b) => Math.max(s, b.nudges || 0), 0), courts: (() => { const m = {}; for (const b of x.bosses) m[b.court + 1] = Math.round(((m[b.court + 1] || 0) * 60 + b.t) / 6) / 10; return m; })() }; });
  console.log('a player for 4 hours:', JSON.stringify(r));
  console.log(errs.length ? 'ERRORS\n' + errs.join('\n') : 'no page errors');
  await browser.close();
})().catch((e) => { console.error('FAILED', String(e).slice(0, 600)); process.exit(1); });
