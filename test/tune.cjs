/* How far do the bots get? node tune.cjs   env: N runs a skill (12), MAXL (40), TUNE='{"noOpen":1,"lob":2,"noStages":1}', SKILLS=low,mid,high, PORT */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const server = http.createServer((req, res) => {
  fs.readFile(path.join(ROOT, decodeURIComponent(req.url.split('?')[0])), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); res.end(d); });
});
(async () => {
  const PORT = +(process.env.PORT || 8781);
  await new Promise((r) => server.listen(PORT, r));
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 420, height: 800 } })).newPage();
  page.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.goto('http://localhost:' + PORT + '/dist/index.html#dev');
  await page.waitForTimeout(400);
  const N = +(process.env.N || 12), MAXL = +(process.env.MAXL || 40), TUNE = JSON.parse(process.env.TUNE || '{}'), names = (process.env.SKILLS || 'low,mid,high').split(',');
  const SK = { low: { react: 0.7, delay: 0.09 }, mid: { react: 0.85, delay: 0.06 }, high: { react: 0.97, delay: 0.03 } };
  const extra = process.env.EVAL || '';
  console.log('TUNE', JSON.stringify(TUNE), extra);
  for (const name of names) {
    const runs = [];
    for (let i = 0; i < N; i++) runs.push(await page.evaluate(({ sk, MAXL, TUNE, extra }) => {
      __pb.S.noOpen = !!TUNE.noOpen; __pb.S.noLob = !!TUNE.noLob; __pb.S.noStages = !!TUNE.noStages;
      if (TUNE.BON) Object.assign(__pb.BON, TUNE.BON);
      if (TUNE.LVB) Object.assign(__pb.LVB, TUNE.LVB);
      if (extra) eval(extra);
      const r = __pb.simRun({ skill: sk, maxLevel: MAXL, maxTime: 600 });
      return { level: r.level, over: r.over, stall: r.stall ? r.stall.L + ':' + r.stall.name : '', levels: r.levels.map((l) => [l.L, l.t]), chests: __pb.run.chests || 0, kills: __pb.run.bossKills || 0, revives: __pb.run.revives, bonus: __pb.run.bonusLog || [] };
    }, { sk: SK[name], MAXL, TUNE, extra }));
    const lv = runs.map((r) => r.level).sort((a, b) => a - b);
    const per = [];
    for (const L of [3, 5, 8, 9, 10, 11, 12, 15, 18, 19, 20, 21, 25, 29, 30, 31, 35]) {
      const ts = runs.map((r) => r.levels.find((q) => q[0] === L)).filter(Boolean);
      if (ts.length) per.push('L' + L + ':' + (ts.reduce((s, x) => s + x[1], 0) / ts.length).toFixed(0) + 's(' + ts.length + ')');
    }
    console.log(name.toUpperCase(), 'median', lv[Math.floor(lv.length / 2)], 'p10', lv[Math.floor(lv.length * 0.1)], 'p90', lv[Math.floor(lv.length * 0.9)], 'mean', (lv.reduce((s, x) => s + x, 0) / lv.length).toFixed(1),
      '| stalls', runs.filter((r) => r.stall).length, '| chests/run', (runs.reduce((s, r) => s + r.chests, 0) / N).toFixed(1), 'kills/run', (runs.reduce((s, r) => s + r.kills, 0) / N).toFixed(1), '| all', lv.join(' '));
    console.log('   ', per.join(' '));
    const st = runs.filter((r) => r.stall).map((r) => r.stall); if (st.length) console.log('    STALLS', st.join(' '));
    const by = {};
    for (const r of runs) for (const b of r.bonus) (by[b.no + ':' + b.id] = by[b.no + ':' + b.id] || []).push(b);
    for (const k of Object.keys(by).sort((a, b) => parseInt(a) - parseInt(b))) {
      const us = by[k].map((b) => b.u).sort((a, b) => a - b), q = (f) => us[Math.min(us.length - 1, Math.floor(us.length * f))].toFixed(2);
      console.log('    bonus', k.padEnd(10), 'n', String(us.length).padStart(3), 'u p10', q(0.1), 'p25', q(0.25), 'p50', q(0.5), 'p75', q(0.75), 'p90', q(0.9), '| chests', (by[k].reduce((s, b) => s + b.got, 0) / us.length).toFixed(2), 'got0/1/2/3', [0, 1, 2, 3].map((g) => by[k].filter((b) => b.got === g).length).join('/'));
    }
  }
  await browser.close(); server.close();
})();
