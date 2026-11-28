/* How reliable are the automatic flippers, as a player gets them? node autoflip.cjs  env: T seconds a case (180), SK='{"react":1,...}' to try a skill set, ONLY=card,boss,bonus,joy,arena */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const server = http.createServer((req, res) => {
  fs.readFile(path.join(ROOT, decodeURIComponent(req.url.split('?')[0])), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); res.end(d); });
});
(async () => {
  const PORT = +(process.env.PORT || 8799);
  await new Promise((r) => server.listen(PORT, r));
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 420, height: 800 } })).newPage();
  page.on('pageerror', (e) => console.log('PAGEERROR', e.message, (e.stack || '').split('\n').slice(1, 3).join(' | ')));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.goto('http://localhost:' + PORT + '/dist/index.html#dev');
  await page.waitForTimeout(400);
  const T = +(process.env.T || 180), sk = process.env.SK ? JSON.parse(process.env.SK) : null, only = (process.env.ONLY || 'card,boss,bonus,joy,arena').split(',');
  const cases = [];
  if (only.includes('card')) for (const L of [3, 6, 7, 12]) cases.push({ where: 'card', level: L });
  if (only.includes('card')) cases.push({ where: 'card', level: 19, up: { xadd: 3, xmul: 2, pig: 2, spin: 1, pegs: 2 } });
  if (only.includes('boss')) for (const L of [10, 20]) cases.push({ where: 'boss', level: L });
  if (only.includes('bonus')) for (const t of [0, 1, 2, 3]) cases.push({ where: 'bonus', table: t, balls: 5 });
  if (only.includes('joy')) for (const L of [3, 8]) cases.push({ where: 'joy', level: L, balls: 4 });
  if (only.includes('arena')) cases.push({ where: 'arena', balls: 3 });
  console.log('skill', sk ? JSON.stringify(sk) : 'as shipped', '· seconds a case', T);
  const tot = {};
  for (const c of cases) {
    const r = await page.evaluate(({ c, T, sk }) => __pb.autoProbe(Object.assign({ seconds: T, sk }, c)), { c, T, sk });
    const why = Object.keys(r.why).sort((a, b) => r.why[b] - r.why[a]).map((k) => k + ' ' + r.why[k]).join(', ');
    console.log((r.where + ' ' + (c.table !== undefined ? 'table ' + c.table : 'L' + r.level) + ' ' + r.name).padEnd(34), 'arrivals', String(r.arrivals).padStart(4), 'flipped', String(r.shots).padStart(4), 'got past', String(r.pass).padStart(4),
      '=', (100 * r.pass / Math.max(1, r.arrivals)).toFixed(1).padStart(5) + '% of arrivals,', (r.pass / r.min).toFixed(1).padStart(5), 'a minute | lost', String(r.drains).padStart(3), '|', why, r.ended !== 'play' ? '| ENDED ' + r.ended : '');
    const t = tot[r.where] = tot[r.where] || { arr: 0, pass: 0, min: 0, drains: 0, why: {} };
    t.arr += r.arrivals; t.pass += r.pass; t.min += r.min; t.drains += r.drains;
    for (const k in r.why) t.why[k] = (t.why[k] || 0) + r.why[k];
  }
  console.log('---');
  for (const k in tot) { const t = tot[k]; console.log(k.padEnd(6), 'got past', (100 * t.pass / Math.max(1, t.arr)).toFixed(1) + '% of', t.arr, 'arrivals ·', (t.pass / t.min).toFixed(1), 'a minute · lost', (t.drains / t.min).toFixed(2), 'a minute ·', Object.keys(t.why).map((q) => q + ' ' + Math.round(100 * t.why[q] / Math.max(1, t.pass)) + '%').join(', ')); }
  await browser.close(); server.close();
})();
