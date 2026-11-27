/* Do the new mode's overlays, and the menu with its third button, stay inside the stage? Fallback fonts and the real ones. */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.woff2': 'font/woff2', '.woff': 'font/woff' };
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
  await new Promise((r) => server.listen(8774, r));
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  for (const fonts of [false, true]) for (const size of [[390, 760], [360, 640]]) {
    const page = await browser.newPage({ viewport: { width: size[0], height: size[1] } });
    const errs = [];
    page.on('pageerror', (e) => errs.push(e.message));
    await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
    const open = async () => { await page.goto('http://localhost:8774/dist/index.html#dev'); if (fonts) { await page.addStyleTag({ content: fontCss() }); await page.evaluate(() => Promise.all([document.fonts.load('400 20px "Bungee"', 'TỶ PHÚ MÀN'), document.fonts.load('800 16px "Baloo 2"', 'Màn số ộ'), document.fonts.load('600 16px "Baloo 2"', 'Màn số ộ')])); } await page.waitForTimeout(400); };
    await open(); await page.evaluate(() => localStorage.clear()); await open();
    const fit = (id) => page.evaluate((id) => {
      const st = document.getElementById('stage').getBoundingClientRect(), ov = document.getElementById(id);
      let worst = -999, who = '';
      for (const el of ov.children) { const r = el.getBoundingClientRect(); if (!r.width || el.hidden) continue; const o = Math.max(st.top - r.top, r.bottom - st.bottom, st.left - r.left, r.right - st.right); if (o > worst) { worst = o; who = el.id || el.className; } }
      /* and the two mode buttons: is any text cut off inside them? */
      return Math.round(worst) + ' (' + who + ')';
    }, id);
    const out = [];
    out.push('menu first visit ' + await fit('ovMenu'));
    out.push('modes row ' + JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('.modes .btn')].map((b) => [Math.round(b.getBoundingClientRect().width), Math.round(b.getBoundingClientRect().height), b.scrollWidth > b.clientWidth + 1]))));
    await page.click('#bBoss'); await page.waitForTimeout(450);
    out.push('intro card ' + await fit('ovStory'));
    await page.click('#bStory'); await page.waitForTimeout(350);
    await page.evaluate(() => { __pb.storyCard({ cap: 'XONG SÂN 12 · 1 giờ 22 phút', title: 'Giải Đỉnh đèo mù sương mùa 3', lines: ['Cả trường đứng trên khán đài vỗ tay. Thầy giám thị cũng lén vỗ theo.', 'Sân này từ nay tự góp 1 cúp mỗi giờ, kể cả lúc bạn không mở game.'], btn: 'SANG SÂN MỚI' }); });
    await page.waitForTimeout(450);
    out.push('long card ' + await fit('ovStory'));
    await page.click('#bStory'); await page.waitForTimeout(350);
    await page.evaluate(() => { const P = __pb; P.run.money = 123456789; P.AR().c.money = 123456789; P.AR().cups = 4321; P.AR().court = 14; P.AR().rate = 98765; P.AR().kills = 99; P.AR().done = [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 1100, 1200, 1300, 1400]; P.openSheet('up'); });
    await page.waitForTimeout(450);
    for (const t of ['arTabUp', 'arTabCup', 'arTabMap']) { await page.click('#' + t); await page.waitForTimeout(120); out.push(t + ' ' + await fit('ovArena') + ' head lines ' + await page.evaluate(() => Math.round(document.getElementById('arHead').getBoundingClientRect().height / 20))); }
    await page.screenshot({ path: path.join(__dirname, 'out-arena', 'fit-sheet-' + (fonts ? 'f' : 'n') + size[0] + '.png') });
    console.log((fonts ? 'real fonts ' : 'fallback   ') + size.join('x') + ': ' + out.join(' | ') + (errs.length ? ' ERRORS ' + errs.join(';') : ''));
    await page.close();
  }
  await browser.close(); server.close();
})().catch((e) => { console.error('FAILED', String(e).slice(0, 600)); process.exit(1); });
