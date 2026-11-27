/* Đấu Trùm played for real, rendered, by a simple driver: draws when it can, merges, opens slots, uses skills. Screenshots along the way. */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.woff': 'font/woff' };
const OUT = path.join(__dirname, 'out-arena');
fs.mkdirSync(OUT, { recursive: true });
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  fs.readFile(p, (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); });
});
function fontCss() {
  let css = '';
  for (const f of ['bungee/index.css', 'baloo-2/600.css', 'baloo-2/800.css']) {
    const fam = f.split('/')[0];
    css += fs.readFileSync(path.join(__dirname, 'node_modules/@fontsource', f), 'utf8').replace(/url\(\.\/files\//g, 'url(/test/node_modules/@fontsource/' + fam + '/files/');
  }
  return css;
}
(async () => {
  await new Promise((r) => server.listen(8772, r));
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 420, height: 790 } });
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message + '\n' + (e.stack || '').split('\n').slice(0, 4).join('\n')));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.goto('http://localhost:8772/dist/index.html#dev');
  await page.evaluate(() => localStorage.clear());
  await page.goto('http://localhost:8772/dist/index.html#dev');
  await page.reload();
  await page.addStyleTag({ content: fontCss() });
  await page.evaluate(() => Promise.all([document.fonts.load('400 20px "Bungee"', 'TỶ PHÚ MÀN'), document.fonts.load('800 16px "Baloo 2"', 'Màn số ộ'), document.fonts.load('600 16px "Baloo 2"', 'Màn số ộ')]));
  await page.waitForTimeout(500);
  const secs = +(process.env.SECS || 150), every = +(process.env.EVERY || 15);
  await page.click('#bBoss'); await page.waitForTimeout(500);
  await page.evaluate(() => {
    window.__log = [];
    window.__drive = setInterval(() => {
      const P = __pb;
      if (document.getElementById('ovStory').classList.contains('on')) { window.__log.push('card: ' + document.getElementById('stCap').textContent + ' / ' + document.getElementById('stTitle').textContent); P.cardOk(); return; }
      if (!P.arena() || P.S.paused || P.S.screen !== 'play') return;
      const g = P.AR().c.gear;
      for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++) if (P.canMergeGear(g[i], g[j])) { P.moveGear(j, i); return; }
      if (P.run.money >= P.drawCost() && P.emptySlots().length) { P.arenaDraw(); return; }
      for (const id of ['slot', 'base', 'ball', 'net', 'luck']) { const u = P.AUPS.find((q) => q.id === id); if (P.run.money >= P.upCost(u) && (id !== 'base' || !P.emptySlots().length)) { if (P.buyUp(id)) return; } }
      for (const sk of P.SKILLS) if (P.skillOpen(sk) && P.skillLeft(sk) <= 0 && P.lvl.boss && P.lvl.boss.st !== 'in' && P.lvl.boss.st !== 'out') { P.useSkill(sk.id); return; }
    }, 600);
  });
  for (let t = every; t <= secs; t += every) {
    await page.waitForTimeout(every * 1000);
    await page.screenshot({ path: path.join(OUT, 'live-' + String(t).padStart(3, '0') + '.png') });
    console.log(t + 's', JSON.stringify(await page.evaluate(() => { const P = __pb, A = P.AR(), o = P.lvl.boss; return { court: A.court + 1, boss: A.c.boss + 1, hp: o ? Math.round(o.hp) + '/' + o.hpMax : '-', st: o && o.st, money: Math.round(P.run.money), rate: +A.rate.toFixed(1), gear: A.c.gear.filter(Boolean).map((q) => q[0][0] + q[1]).join(' '), up: JSON.stringify(A.c.up), balls: P.balls.map((b) => Math.round(b.v)), lives: P.lvl.lives, nudges: P.run.nudges, cups: A.cups, hint: P.S.hint && P.S.hint.text.slice(0, 50) }; })));
  }
  console.log('cards seen:', JSON.stringify(await page.evaluate(() => window.__log)));
  console.log(errs.length ? 'ERRORS\n' + errs.join('\n') : 'no page errors');
  await browser.close(); server.close();
})().catch((e) => { console.error('FAILED', String(e).slice(0, 700)); process.exit(1); });
