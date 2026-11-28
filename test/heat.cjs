/* Where do the balls spend their time, and how high does a flipper shot get? A bot plays one table for a while and the
   game records it. node heat.cjs   env: T seconds a table (120), LV='[1,3,6,7]', CASES='plain,cycle,cards,crowd', PNG=1 */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(__dirname, process.env.OUT || 'out-heat');
fs.mkdirSync(OUT, { recursive: true });
const server = http.createServer((req, res) => {
  fs.readFile(path.join(ROOT, decodeURIComponent(req.url.split('?')[0])), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); res.end(d); });
});
const BUILDS = {
  plain: { add: 0, up: {} },
  cycle: { add: 16, up: {} },
  cards: { add: 16, up: { xadd: 2, xmul: 1, pig: 1, pegs: 1, spin: 1 } },
  crowd: { add: 16, up: { xadd: 3, xmul: 2, pig: 2, spin: 1, dup: 1, cannon: 1, pegs: 2 } },
};
(async () => {
  const PORT = +(process.env.PORT || 8771);
  await new Promise((r) => server.listen(PORT, r));
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 420, height: 800 } })).newPage();
  page.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.goto('http://localhost:' + PORT + '/dist/index.html#dev');
  await page.waitForTimeout(400);
  const T = +(process.env.T || 120), LV = JSON.parse(process.env.LV || '[1,3,6,7]'), cases = (process.env.CASES || 'plain,cycle,cards,crowd').split(',');
  const N = +(process.env.N || 2), TUNE = JSON.parse(process.env.TUNE || '{}');
  const rows = [];
  for (const L of LV) for (const c of cases) {
    const b = BUILDS[c];
    const agg = { t: 0, grid: null, shots: [], dunks: 0, drains: 0, hitHi: 0, hitLo: 0, nudges: 0, earned: 0 };
    let last = null;
    for (let i = 0; i < N; i++) {
      const r = await page.evaluate(({ L, up, T, tune }) => { __pb.S.noOpen = !!tune.noOpen; __pb.S.noLob = !!tune.noLob; return __pb.heatRun({ level: L, up, seconds: T }); }, { L: L + b.add, up: b.up, T, tune: TUNE });
      last = r;
      agg.t += r.t; agg.earned += r.earned; agg.dunks += r.dunks; agg.drains += r.drains; agg.hitHi += r.hitHi; agg.hitLo += r.hitLo; agg.nudges += r.nudges;
      agg.shots = agg.shots.concat(r.shots);
      if (!agg.grid) agg.grid = r.grid.slice(); else for (let k = 0; k < r.grid.length; k++) agg.grid[k] += r.grid[k];
    }
    const cols = last.cols, cell = last.cell;
    let top = 0, mid = 0, low = 0;
    agg.grid.forEach((v, k) => { const y = (Math.floor(k / cols) + 0.5) * cell; if (y < 230) top += v; else if (y < 400) mid += v; else low += v; });
    const ap = agg.shots.map((s) => s[0]).sort((p, q) => p - q), fh = agg.shots.filter((s) => s[1] > 0).map((s) => s[1]).sort((p, q) => p - q);
    const med = (a) => (a.length ? a[Math.floor(a.length / 2)] : 0);
    const row = { table: last.name, L: L + b.add, case: c, objs: last.objs.length, miss: last.miss.join('+'),
      'top%': +(100 * top / agg.t).toFixed(0), 'mid%': +(100 * mid / agg.t).toFixed(0), 'low%': +(100 * low / agg.t).toFixed(0),
      shots: ap.length, 'reachTop%': +(100 * ap.filter((y) => y < 230).length / Math.max(1, ap.length)).toFixed(0), apexMed: med(ap),
      'stopLow%': +(100 * agg.shots.filter((s) => s[1] > 300).length / Math.max(1, ap.length)).toFixed(0), firstHitMed: med(fh),
      'hit/s': +((agg.hitHi + agg.hitLo) / agg.t).toFixed(2), 'hiShare%': +(100 * agg.hitHi / Math.max(1, agg.hitHi + agg.hitLo)).toFixed(0),
      'dunk/min': +(60 * agg.dunks / (T * N)).toFixed(1), '$/min': Math.round(60 * agg.earned / (T * N)), stk: last.stacked, life: +(agg.t / Math.max(1, agg.drains)).toFixed(1), nudges: agg.nudges };
    rows.push(row);
    if (process.env.PNG !== '0') {
      const url = await page.evaluate(({ grid, cols, cell, objs, hoops, title }) => {
        const k = 2, cv = document.createElement('canvas'); cv.width = 420 * k; cv.height = 660 * k;
        const c = cv.getContext('2d'); c.scale(k, k);
        c.fillStyle = '#10154a'; c.fillRect(0, 0, 420, 660);
        const mx = Math.max.apply(null, grid);
        grid.forEach((v, i) => {
          if (v <= 0) return;
          const u = Math.pow(v / mx, 0.45), x = (i % cols) * cell, y = Math.floor(i / cols) * cell;
          c.fillStyle = 'hsl(' + Math.round(240 - 240 * u) + ',95%,' + Math.round(22 + 38 * u) + '%)'; c.fillRect(x, y, cell, cell);
        });
        c.strokeStyle = '#fff'; c.lineWidth = 1.5;
        for (const o of objs) { c.beginPath(); c.arc(o[1], o[2], o[3], 0, 6.283); c.stroke(); c.fillStyle = '#fff'; c.font = '9px sans-serif'; c.textAlign = 'center'; c.fillText(o[0].slice(0, 3), o[1], o[2] + 3); }
        c.strokeStyle = '#ff6a3d'; c.lineWidth = 3;
        for (const h of hoops) { c.beginPath(); c.moveTo(h[0], h[2]); c.lineTo(h[0] + h[1] * h[3], h[2]); c.stroke(); c.beginPath(); c.moveTo(h[0], h[2] - 96); c.lineTo(h[0], h[2]); c.stroke(); }
        c.strokeStyle = 'rgba(255,255,255,.5)'; c.setLineDash([5, 5]); c.lineWidth = 1;
        for (const y of [230, 400]) { c.beginPath(); c.moveTo(0, y); c.lineTo(420, y); c.stroke(); }
        c.setLineDash([]); c.fillStyle = '#fff'; c.font = 'bold 13px sans-serif'; c.textAlign = 'left'; c.fillText(title, 8, 654);
        return cv.toDataURL('image/png');
      }, { grid: agg.grid, cols, cell, objs: last.objs, hoops: last.hoops, title: last.name + ' · L' + (L + b.add) + ' · ' + c + ' · top ' + row['top%'] + '% · shots to top ' + row['reachTop%'] + '%' });
      fs.writeFileSync(path.join(OUT, 'heat-L' + L + '-' + c + '.png'), Buffer.from(url.split(',')[1], 'base64'));
    }
  }
  const keys = Object.keys(rows[0]);
  console.log(keys.join('\t'));
  for (const r of rows) console.log(keys.map((k) => r[k]).join('\t'));
  await browser.close(); server.close();
})();
