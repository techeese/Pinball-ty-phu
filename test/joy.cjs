/* Joy mode: let the game play itself for whole runs and report how long each level takes. */
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message + '\n' + e.stack));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.goto('file://' + path.resolve(__dirname, '../dist/index.html') + '#dev');
  const N = +(process.env.N || 8), maxL = +(process.env.L || 24);
  const econ = process.env.ECON ? JSON.parse(process.env.ECON) : null;
  const nobuy = !!process.env.NOBUY;
  const cards = process.env.CARDS ? process.env.CARDS.split(',') : null;
  const res = await page.evaluate(({ N, maxL, econ, nobuy, cards }) => {
    const runs = [];
    for (let i = 0; i < N; i++) runs.push(__pb.simRun({ mode: 'joy', maxLevel: maxL, econ, maxTime: 1200, nobuy, cards }));
    const per = [];
    for (let L = 1; L <= maxL; L++) {
      const ts = runs.map((r) => r.levels[L - 1]).filter(Boolean).map((l) => l.t).sort((a, b) => a - b);
      if (!ts.length) break;
      per.push('L' + L + ':' + ts[ts.length >> 1].toFixed(0) + (ts.length > 2 ? '(' + ts[0].toFixed(0) + '-' + ts[ts.length - 1].toFixed(0) + ')' : ''));
    }
    const sum = (k) => runs.reduce((s, r) => s + r[k], 0);
    /* how far the biggest ball got past the biggest starting number, as a power of ten, and how many balls and buys */
    const grow = [];
    for (let L = 1; L <= maxL; L++) {
      const ls = runs.map((r) => r.levels[L - 1]).filter(Boolean);
      if (!ls.length) break;
      const g = ls.map((l) => Math.log10(l.mx / l.tb)).sort((a, b) => a - b)[ls.length >> 1];
      const l0 = ls[0], prev = L > 1 ? runs[0].levels[L - 2] : null;
      grow.push('L' + L + ':10^' + g.toFixed(1) + '/' + l0.nb + 'b/' + l0.buys + 'buy/' + ((l0.cl - (prev ? prev.cl : 0)) / l0.t).toFixed(1) + 'cl');
    }
    const out = { per: per.join(' '), grow: grow.join(' '), reached: runs.map((r) => r.level), minutes: (sum('time') / N / 60).toFixed(1), stalls: runs.filter((r) => r.stall).length,
      hitsPerSec: (sum('hits') / sum('time')).toFixed(1), feeds: sum('padHits') + ' hits on aimed pads (' + (sum('padHits') / (sum('time') / 60)).toFixed(0) + '/min), ' + sum('feeds') + ' aimed kicks, ' + (100 * sum('fedDunks') / Math.max(1, sum('feeds'))).toFixed(0) + '% scored, ' + (100 * sum('fedDunks') / sum('dunks')).toFixed(0) + '% of all dunks', secPerDunk: (sum('time') / sum('dunks')).toFixed(2), feversPerMin: (sum('fevers') / (sum('time') / 60)).toFixed(2), nudgesPerMin: (sum('nudges') / (sum('time') / 60)).toFixed(2),
      t: [1, 5, 10, 15, 20].map((L) => { __pb.startGame('joy'); return 'T' + L + '=' + __pb.fmt(__pb.targetFor(L)); }).join(' '), ups: runs[0].ups.join(' ') };
    __pb.goMenu();
    return out;
  }, { N, maxL, econ, nobuy, cards });
  for (const k of Object.keys(res)) console.log(k + ':', res[k]);
  console.log(errs.length ? 'ERRORS\n' + errs.join('\n') : 'no page errors');
  await browser.close();
})().catch((e) => { console.error('FAILED', String(e).slice(0, 600)); process.exit(1); });
