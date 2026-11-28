/* Balance of Đấu Trùm: a bot buys, merges and (when ACTIVE) uses skills, with no rendering.
   env: N runs, T seconds of play each, ACTIVE=0 for a player who never touches a skill, AE='{"hp0":50}' to try numbers, TREE='{"power":3}' */
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.log('PAGEERR', e.message, (e.stack || '').split('\n').slice(0, 3).join(' | ')));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.goto('file://' + path.resolve(__dirname, '../dist/index.html') + '#dev');
  await page.waitForTimeout(300);
  const N = +(process.env.N || 3), T = +(process.env.T || 1500), active = process.env.ACTIVE !== '0';
  const ae = process.env.AE ? JSON.parse(process.env.AE) : null, tree = process.env.TREE ? JSON.parse(process.env.TREE) : null, courts = +(process.env.COURTS || 0);
  const all = [];
  for (let i = 0; i < N; i++) {
    const r = await page.evaluate((o) => __pb.arenaSim(o), { maxTime: T, active, ae, tree, courts, taps: +(process.env.TAPS || 0), nobuy: process.env.NOBUY === '1', state: process.env.STATE ? JSON.parse(process.env.STATE) : null });
    all.push(r);
    if (i === 0 || process.env.ALL) {
      for (const b of r.bosses) console.log('  court ' + (b.court + 1) + ' boss ' + (b.boss + 1) + ': ' + String(b.t).padStart(6) + 's  hp ' + String(b.hp).padStart(7) + '  dps ' + String((b.hp / b.t).toFixed(1)).padStart(7) + '  lives ' + String(b.lives).padStart(3) + '  touches ' + String(b.touches).padStart(3) + ' hits ' + String(b.hits).padStart(4) + ' (' + (b.hits / b.t).toFixed(1) + '/s) streak ' + String(b.streak).padStart(3) + ' fev ' + b.fevers + '  $' + String(b.money).padStart(7) + '  ' + b.rate + '/s  draws ' + b.draws + '  [' + b.gear + ']  ' + b.up);
    }
    console.log('run ' + (i + 1) + ': ' + r.time + 's -> court ' + (r.court + 1) + ' boss ' + (r.boss + 1) + ' (' + Math.round((1 - r.hpLeft) * 100) + '% done), bosses beaten ' + r.kills + ', cups ' + r.cups);
  }
  /* median time per boss across runs */
  const byBoss = {};
  for (const r of all) for (const b of r.bosses) (byBoss[b.court + '-' + b.boss] = byBoss[b.court + '-' + b.boss] || []).push(b.t);
  const med = (a) => a.slice().sort((p, q) => p - q)[Math.floor(a.length / 2)];
  console.log('median seconds per boss: ' + Object.keys(byBoss).map((k) => k + ':' + Math.round(med(byBoss[k])) + (byBoss[k].length < N ? '(' + byBoss[k].length + ')' : '')).join('  '));
  await browser.close();
})().catch((e) => { console.error('FAILED', String(e).slice(0, 600)); process.exit(1); });
