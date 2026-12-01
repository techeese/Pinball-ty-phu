/* Checks for the long rank ladder, the new achievements and the biggest ball of a run with its record in each mode.
   node ranks.cjs */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const server = http.createServer((req, res) => {
  fs.readFile(path.join(ROOT, decodeURIComponent(req.url.split('?')[0])), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); res.end(d); });
});
let pass = 0, fail = 0;
function check(name, ok, info) { if (ok) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name + ' -> ' + JSON.stringify(info)); } }
(async () => {
  const PORT = +(process.env.PORT || 8798);
  await new Promise((r) => server.listen(PORT, r));
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 420, height: 800 }, hasTouch: true })).newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message + ' | ' + (e.stack || '').split('\n').slice(1, 3).join(' | ')));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.goto('http://localhost:' + PORT + '/dist/index.html#dev');
  await page.waitForTimeout(400);
  const ev = (fn, arg) => page.evaluate(fn, arg);
  await ev(() => {
    const P = __pb;
    window.T = {
      /* a clean profile that has seen every first-time card and hint */
      wipe(st) {
        P.S.prof.ach = {}; P.S.prof.st = st || {}; P.S.prof.hs = { normal: [], joy: [] };
        P.S.prof.tut = { bonus: 1, bossLv: 1, bossLv2: 1, lob: 1, buy: 9, merge: 9, sell: 9, clutch: 9, fold: 9, stack: 9, chip: 9, chip2: 9 };
      },
      begin(L, tiles, cards) {
        P.startGame('normal');
        P.S.paused = true;                       /* the frame loop stands still; the test steps the game itself */
        const run = P.run;
        for (const id in cards || {}) for (let i = 0; i < cards[id]; i++) P.applyUp(P.UP_BY_ID[id]);
        run.level = L - 1; run.tiles.fill(null);
        (tiles || [8, 4, 4, 2, 1]).forEach((k) => P.addTile(k * P.unit(L - 1)));
        P.startLevel(L);
        P.S.paused = true;
        return run;
      },
      step(sec) { for (let t = 0; t < sec; t += 4 * P.STEP) { for (let k = 0; k < 4; k++) P.tick(P.STEP); P.updateGame(4 * P.STEP, 4 * P.STEP); } },
      until(fn, max) { let t = 0; while (!fn() && t < (max || 60)) { this.step(0.1); t += 0.1; } return t; },
      /* win the level at once and take the first card: the next stage stands ready */
      next() { P.bank(P.run.target, 200, 300); this.until(() => P.S.screen === 'upgrade', 20); P.chooseUpgrade(0); P.S.paused = true; },
      ball(v) { const b = P.spawnBall(P.run.tiles.find(Boolean)); b.launch = false; b.x = 210; b.y = 300; b.vx = 0; b.vy = 0; if (v) b.v = v; return b; },
      has(ids) { return ids.map((id) => !!P.S.prof.ach[id]); },
      story() { const o = document.getElementById('ovStory'); let n = 0; while (o.classList.contains('on') && n++ < 6) document.getElementById('bStory').click(); },
      /* the colour of the picture at a point of the stage */
      px(x, y) { P.render(); const cv = document.getElementById('cv'), k = cv.width / 420, d = cv.getContext('2d').getImageData(Math.round(x * k), Math.round(y * k), 1, 1).data; return [d[0], d[1], d[2]]; },
    };
  });

  /* ---------- the ladder of ranks and the list of achievements, as data ---------- */
  const D = await ev(() => { const P = __pb; return { tiers: P.TIERS.map((t) => [t.n, t.at, t.col]), max: P.STAR_MAX, groups: P.ACH_GROUP, ladders: P.BALL_ACH,
    ach: P.ACH.map((a) => ({ id: a.id, g: a.g, pts: a.pts, name: a.name, desc: typeof a.desc, len: (a.desc || '').length, stat: a.stat || '', goal: a.goal || 0 })) }; });
  const tn = D.tiers.map((t) => t[0]), ta = D.tiers.map((t) => t[1]);
  check('there are many ranks past Huyền thoại', D.tiers.length >= 20 && tn.indexOf('Huyền thoại') === 6, D.tiers.length);
  check('the seven old ranks keep their names and stars, so nobody is moved down', JSON.stringify(D.tiers.slice(0, 7).map((t) => [t[0], t[1]])) === JSON.stringify([['Tập sự', 0], ['Nghiệp dư', 4], ['Tay chơi', 10], ['Chuyên nghiệp', 18], ['Cao thủ', 28], ['Bậc thầy', 40], ['Huyền thoại', 54]]), D.tiers.slice(0, 7));
  check('every rank asks for more stars than the one before, and no two share a name', ta.every((v, i) => i === 0 || v > ta[i - 1]) && new Set(tn).size === tn.length, ta);
  const steps = ta.slice(7).map((v, i) => v - ta[6 + i]);
  check('past Huyền thoại the rungs are evenly spaced (16 to 19 stars each)', steps.every((s) => s >= 16 && s <= 19), steps);
  check('the top rank can be reached without every last star, yet asks for most of them', ta[ta.length - 1] <= D.max - 30 && ta[ta.length - 1] >= D.max * 0.7, [ta[ta.length - 1], D.max]);
  check('every rank has a colour of its own', D.tiers.every((t) => /^#[0-9a-f]{6}$/i.test(t[2])) && new Set(D.tiers.map((t) => t[2].toLowerCase())).size === D.tiers.length, D.tiers.map((t) => t[2]));
  const ids = D.ach.map((a) => a.id), names = D.ach.map((a) => a.name);
  check('there are far more achievements than before (48), none listed twice', D.ach.length >= 140 && new Set(ids).size === ids.length && new Set(names).size === names.length, [D.ach.length, names.filter((x, i) => names.indexOf(x) !== i)]);
  check('each achievement has a group, 1 to 6 stars, a name and a description', D.ach.every((a) => a.g >= 0 && a.g < D.groups.length && Number.isInteger(a.pts) && a.pts >= 1 && a.pts <= 6 && a.name && a.desc === 'string' && a.len > 8), D.ach.filter((a) => !(a.pts >= 1 && a.pts <= 6)));
  check('a counted achievement has a count to reach', D.ach.every((a) => !a.stat || a.goal > 0), D.ach.filter((a) => a.stat && !(a.goal > 0)));
  check('no rank shares its name with an achievement', tn.every((n) => names.indexOf(n) < 0), tn.filter((n) => names.indexOf(n) >= 0));
  const perG = D.groups.map((g, i) => D.ach.filter((a) => a.g === i).length);
  check('there are groups for the biggest ball and for Đấu Trùm, and no group is thin', D.groups.indexOf('Bóng to') >= 0 && D.groups.indexOf('Đấu Trùm') >= 0 && perG.every((n) => n >= 6), perG);
  check('the stars add up to what the profile says', D.ach.reduce((s, a) => s + a.pts, 0) === D.max, D.max);
  const lad = ['normal', 'joy', 'boss'].map((m) => D.ladders[m]);
  check('each mode has its own ladder of big-ball achievements, rising in size and in stars', lad.every((l) => l.length >= 3 && l.every((q, i) => i === 0 || (q[0] > l[i - 1][0] && q[2] >= l[i - 1][2])) && l.every((q) => { const a = D.ach.find((x) => x.id === q[1]); return a && a.g === D.groups.indexOf('Bóng to') && a.pts === q[2]; })), lad.map((l) => l.length));
  /* in the sources: nothing is awarded that does not exist, and nothing exists that is never awarded */
  const src = fs.readdirSync(path.join(ROOT, 'src')).filter((f) => /^\d.*\.js$/.test(f)).map((f) => fs.readFileSync(path.join(ROOT, 'src', f), 'utf8')).join('\n');
  const awarded = new Set(); let m; const re = /award\('(\w+)'\)/g;
  while ((m = re.exec(src))) awarded.add(m[1]);
  for (const mode of ['normal', 'joy', 'boss']) for (const q of D.ladders[mode]) awarded.add(q[1]);
  /* (the story awards a chapter's achievement by its number: award('st' + k)) */
  if (/award\('st' \+ k\)/.test(src)) for (let k = 1; k <= 50; k++) if (D.ach.some((a) => a.id === 'st' + k)) awarded.add('st' + k);
  check('no achievement is awarded that is not on the list', [...awarded].every((id) => ids.indexOf(id) >= 0), [...awarded].filter((id) => ids.indexOf(id) < 0));
  check('every achievement can be had: by a count, or awarded somewhere in the game', D.ach.every((a) => a.stat || awarded.has(a.id)), D.ach.filter((a) => !a.stat && !awarded.has(a.id)).map((a) => a.id));
  const bumped = new Set(); const re2 = /(?:bump|peak)\('(\w+)'/g;
  while ((m = re2.exec(src))) bumped.add(m[1]);
  check('every count an achievement goes by is kept somewhere', D.ach.every((a) => !a.stat || bumped.has(a.stat)), D.ach.filter((a) => a.stat && !bumped.has(a.stat)).map((a) => a.id + ':' + a.stat));

  /* ---------- the biggest ball of a run ---------- */
  let r = await ev(() => {
    const P = __pb; T.wipe();
    const run = T.begin(6), a = { m0: run.maxBall, pb0: run.ballPb, g0: P.ballGauge().f };
    const b = T.ball(); T.step(0.3); a.m1 = run.maxBall; a.v1 = b.v;
    b.v = 5000; T.step(0.1); a.m2 = run.maxBall; a.ach = T.has(['nb1e3', 'nb1e6', 'jb1e6', 'pbBall']); a.lv = P.lvl.maxV;
    T.next(); a.rec = [P.S.prof.st.maxBall_normal, P.S.prof.st.maxBall_joy, P.S.prof.st.maxBall_boss, P.S.prof.st.maxBall];
    T.step(0.2); a.level = run.level; a.m3 = run.maxBall; a.lv3 = P.lvl.maxV;
    const c = T.ball(300); T.step(0.1); a.m4 = run.maxBall; a.lv4 = P.lvl.maxV;
    return a;
  });
  check('a new run has no biggest ball yet, and no record to measure it against', r.m0 === 0 && r.pb0 === 0 && r.g0 === 0, r);
  check('the biggest ball of the run follows the biggest number on the table', r.m1 === r.v1 && r.v1 > 0 && r.m2 >= 5000 && r.lv >= 5000, r);
  check('it is kept across levels: the next level starts with it, and a smaller ball does not lower it', r.level === 7 && r.m3 === r.m2 && r.lv3 === 0 && r.m4 === r.m2 && r.lv4 === 300, r);
  check('when a level ends it goes on record for this mode only', r.rec[0] === r.m2 && r.rec[1] === undefined && r.rec[2] === undefined && r.rec[3] === r.m2, r.rec);
  check('a ball of a thousand earns the first rung of the timed mode, and nothing of another mode or of a record that was not there', JSON.stringify(r.ach) === '[true,false,false,false]', r.ach);

  r = await ev(() => {
    const P = __pb; T.wipe();
    const run = T.begin(5); T.next(); T.step(1.2);
    const a = { bonus: P.bonus(), before: run.maxBall, n: P.balls.length };
    for (const b of P.balls) b.v = 1e12;
    T.step(0.3); a.after = run.maxBall; a.lv = P.lvl.maxV >= 1e12; a.ach = T.has(['nb1e12', 'nb1e3', 'nx100']); P.ballSave(); a.rec = P.S.prof.st.maxBall_normal;
    return a;
  });
  check('a bonus table does not count: its numbers are a show', r.bonus && r.n > 0 && r.before === 0 && r.after === 0 && r.lv && JSON.stringify(r.ach) === '[false,false,false]' && r.rec === undefined, r);

  r = await ev(() => {
    const P = __pb; T.wipe({ maxBall_normal: 777 });
    P.startGame('joy'); P.S.paused = true;
    const run = P.run; T.until(() => run.maxBall > 0, 12);
    const m = run.maxBall, pb = run.ballPb; P.ballSave();
    return [m > 0, pb, P.S.prof.st.maxBall_joy === m, P.S.prof.st.maxBall_normal, P.ballRec('joy') === m, P.ballRec('normal')];
  });
  check('the joy mode keeps a record of its own and leaves the timed mode\'s alone', JSON.stringify(r) === '[true,0,true,777,true,777]', r);

  /* ---------- the gauge: how far the run's biggest ball is on the way to the record ---------- */
  r = await ev(() => {
    const P = __pb; T.wipe({ maxBall_normal: 4000 });
    const run = T.begin(6), a = { pb: run.ballPb, next: [run.ballNext], f: [P.ballGauge().f], px: [] };
    const b = T.ball(30); T.step(0.1); a.f.push(P.ballGauge().f); a.px.push(T.px(398, 38.5));
    b.v = 900; T.step(0.1); a.f.push(P.ballGauge().f); a.next.push(run.ballNext); a.beat1 = run.ballBeat;
    b.v = 3000; T.step(0.1); a.f.push(P.ballGauge().f); a.next.push(run.ballNext); a.ach2 = T.has(['nb1e3', 'pbBall']);
    b.v = 4001; T.step(0.1); a.f.push(P.ballGauge().f); a.next.push(run.ballNext); a.beat3 = run.ballBeat; a.ach3 = T.has(['pbBall', 'pbBall10']); a.bump = P.S.chipBump > 0; a.px.push(T.px(398, 38.5));
    b.v = 40000; T.step(0.1); a.next.push(run.ballNext); a.ach4 = T.has(['pbBall10']);
    a.recBefore = P.S.prof.st.maxBall_normal; P.ballSave(); a.recAfter = P.S.prof.st.maxBall_normal; a.pbStill = run.ballPb;
    return a;
  });
  check('a run starts knowing the record of its mode', r.pb === 4000 && r.next[0] === 1000, r);
  check('the gauge fills as the biggest ball nears the record, and is full once it is beaten', r.f[0] === 0 && r.f[1] > 0.3 && r.f[1] < r.f[2] && r.f[2] < r.f[3] && r.f[3] < 1 && r.f[4] === 1, r.f);
  check('the far end of the gauge is dark while the record stands and gold once it is beaten', r.px[0][2] > r.px[0][0] && r.px[1][0] > 200 && r.px[1][2] < 120, r.px);
  check('beating the record is noticed once, at the moment it happens', r.beat1 === false && JSON.stringify(r.ach2) === '[true,false]' && r.beat3 === true && JSON.stringify(r.ach3) === '[true,false]' && r.bump, r);
  check('ten times the old record is an achievement of its own', r.ach4[0] === true, r);
  check('the game only looks at a ball again at the next number that matters', JSON.stringify(r.next) === '[1000,1000,4000,40000,1000000]', r.next);
  check('the record on file changes at a checkpoint, and the run goes on measuring against the old one', r.recBefore === 4000 && r.recAfter >= 40000 && r.pbStill === 4000, r);
  await page.waitForFunction(() => /KỶ LỤC MỚI/.test(document.getElementById('toasts').textContent), null, { timeout: 20000 }).catch(() => {});
  r = await ev(() => document.getElementById('toasts').textContent);
  check('the player is told about the new record', /KỶ LỤC MỚI/.test(r) && /Bóng/.test(r) && /Vô tận/.test(r), r);

  r = await ev(() => {
    const P = __pb; T.wipe();
    const run = T.begin(6); T.ball(1e7); T.step(0.1);
    return { ach: T.has(['nb1e3', 'nb1e6', 'nb1e9', 'pbBall', 'pbBall10']), beat: run.ballBeat, next: run.ballNext };
  });
  check('a first run has no record to beat; a jump over two rungs earns both', JSON.stringify(r.ach) === '[true,true,false,false,false]' && r.beat === false && r.next === 1e9, r);

  r = await ev(() => {
    const P = __pb, a = [];
    T.wipe(); delete P.S.prof.tut.chip; delete P.S.prof.tut.chip2;
    T.begin(2); a.push((P.S.hint || {}).text || ''); P.S.hint = null;
    T.begin(3); a.push((P.S.hint || {}).text || ''); P.S.hint = null;
    T.begin(4); a.push((P.S.hint || {}).text || ''); P.S.hint = null;
    P.S.prof.st.maxBall_normal = 5000;
    T.begin(3); a.push((P.S.hint || {}).text || ''); P.S.hint = null;
    T.begin(3); a.push((P.S.hint || {}).text || '');
    return a;
  });
  check('the gauge is explained once when it first matters, and once more when there is a record behind it', r[0] === '' && /^Ô bên phải: quả bóng to nhất của lượt này\. Từ lượt sau/.test(r[1]) && r[2] === '' && /Nền vàng đầy dần/.test(r[3]) && r[4] === '' && r[1].length <= 105 && r[3].length <= 105, r);

  /* ---------- a run read back from the save ---------- */
  r = await ev(() => {
    const P = __pb; T.wipe({ maxBall_normal: 9000 });
    const run = T.begin(7); T.ball(2500); T.step(0.1);
    const snap = JSON.parse(JSON.stringify(P.snapshot())), a = { saved: [snap.run.maxBall, snap.run.ballPb] };
    P.goMenu(); a.ok = P.restore(JSON.parse(JSON.stringify(snap))); P.S.paused = true;
    a.back = [P.run.maxBall, P.run.ballPb, P.run.ballNext, P.run.ballBeat, P.run.level];
    /* a snapshot from before any of this existed */
    const old = JSON.parse(JSON.stringify(snap)); for (const k of ['maxBall', 'ballPb', 'ballAch', 'ballNext', 'ballBeat', 'maxGrow', 'maxFold', 'maxLob']) delete old.run[k];
    P.goMenu(); a.ok2 = P.restore(old); P.S.paused = true;
    a.old = [P.run.maxBall, P.run.ballPb, P.run.ballNext, P.run.maxGrow];
    T.ball(1.5e6); T.step(0.1); a.oldAch = T.has(['nb1e6']); a.oldMax = P.run.maxBall;
    return a;
  });
  check('a reload keeps the run\'s biggest ball and the record it set out against', r.ok && JSON.stringify(r.saved) === '[2500,9000]' && JSON.stringify(r.back) === '[2500,9000,9000,false,7]', r);
  check('a run saved by an older version carries on from nothing, and still earns its rungs', r.ok2 && JSON.stringify(r.old) === '[0,0,1000000,1]' && r.oldAch[0] === true && r.oldMax === 1.5e6, r);

  /* ---------- the end screen and the profile ---------- */
  r = await ev(() => {
    const P = __pb; T.wipe({ maxBall_normal: 600 });
    const run = T.begin(6); T.ball(2200); T.step(0.1);
    run.revives = 0; P.timeUp();
    const a = { screen: P.S.screen, rows: document.getElementById('eStats').textContent, rec: P.S.prof.st.maxBall_normal };
    /* the next run did not beat it */
    const run2 = T.begin(6); T.ball(300); T.step(0.1); run2.revives = 0; P.timeUp();
    a.rows2 = document.getElementById('eStats').textContent;
    return a;
  });
  check('the end screen names the biggest ball of the run and says so when it is a record', r.screen === 'over' && /Bóng to nhất\s*2\.2K · kỷ lục mới/.test(r.rows) && r.rec >= 2200, r);
  check('when it is not, the record to beat is shown beside it', /Bóng to nhất\s*300 · kỷ lục 2\.2K/.test(r.rows2), r.rows2);

  r = await ev(() => {
    const P = __pb; T.wipe({ maxBall_normal: 3.2e7, maxBall_joy: 4e15, maxBall_boss: 8e4, maxBall: 4e15 });
    P.goMenu();
    P.S.tiersOpen = false; P.renderProf('ach');
    const body = document.getElementById('pfBody'), a = { rows: body.querySelectorAll('.tl').length, head: body.querySelector('h3').textContent, cur: body.querySelector('.tl.cur').textContent, btn: document.getElementById('tiersAll').textContent };
    a.dots = document.querySelectorAll('#pfTier .ladder i').length;
    document.getElementById('tiersAll').click();
    a.rowsAll = document.getElementById('pfBody').querySelectorAll('.tl').length; a.btn2 = document.getElementById('tiersAll').textContent;
    a.groups = [...document.getElementById('pfBody').querySelectorAll('h3')].map((h) => h.textContent.replace(/\d+\/\d+$/, '').replace(/hạng $/, ''));
    P.renderProf('hs'); a.hs = document.getElementById('pfBody').textContent;
    P.renderProf('st'); a.st = document.getElementById('pfBody').textContent;
    return a;
  });
  check('the profile opens on the ranks around the player\'s own, with the whole ladder a tap away', r.rows === 5 && /hạng 1\/21/.test(r.head) && /Tập sự \(bạn đang ở đây\)/.test(r.cur) && /Xem cả 21 hạng/.test(r.btn) && r.rowsAll === 21 && /Thu gọn/.test(r.btn2) && r.dots === 21, r);
  check('the achievements are listed under eight headings', JSON.stringify(r.groups) === JSON.stringify(['Các hạng', 'Làm quen', 'Chế độ Vô tận', 'Chế độ Sảng khoái', 'Sưu tầm', 'Bền bỉ', 'Bóng to', 'Đấu Trùm', 'Cốt truyện']), r.groups);
  check('the record table shows the biggest ball of each mode', /Chế độ Vô tận\s*Bóng to nhất: 32M/.test(r.hs) && /Sảng khoái\s*Bóng to nhất: 4Qa/.test(r.hs) && /Đấu Trùm\s*Bóng to nhất: 80K/.test(r.hs), r.hs.slice(0, 300));
  check('so do the statistics, one line a mode', /Bóng to nhất, Vô tận\s*32M/.test(r.st) && /Bóng to nhất, Sảng khoái\s*4Qa/.test(r.st) && /Bóng to nhất, Đấu Trùm\s*80K/.test(r.st) && !/chung các chế độ/.test(r.st), r.st.slice(0, 500));
  r = await ev(() => { const P = __pb; T.wipe({ maxBall: 5e9 }); P.goMenu(); P.renderProf('st'); return document.getElementById('pfBody').textContent; });
  check('a best from before the modes were told apart is still shown until one of them passes it', /Bóng to nhất, Vô tận\s*chưa có/.test(r) && /Bóng to nhất trước đây \(chung các chế độ\)\s*5B/.test(r), r.slice(0, 500));

  r = await ev(() => {
    const P = __pb; T.wipe({ maxBall_normal: 600 });
    T.begin(6); const a = [P.ballLine()];
    const b = T.ball(250); T.step(0.1); a.push(P.ballLine());
    b.v = 2200; T.step(0.1); a.push(P.ballLine());
    P.renderPause(); a.push(document.getElementById('pBuild').textContent);
    return a;
  });
  check('the pause screen says in words what the gauge shows', r[0] === 'Bóng to nhất lượt này: chưa có · kỷ lục 600' && r[1] === 'Bóng to nhất lượt này: 250 · kỷ lục 600' && r[2] === 'Bóng to nhất lượt này: 2.2K · kỷ lục mới' && /Bóng to nhất lượt này: 2\.2K · kỷ lục mới/.test(r[3]), r);

  /* ---------- ranks: climbing past Huyền thoại ---------- */
  r = await ev(() => {
    const P = __pb; T.wipe(); T.begin(3);
    const a = { t0: P.tierInfo().cur.n };
    let n = 0; for (const x of P.ACH) { if (n >= 71) break; P.award(x.id); n += x.pts; }
    const t = P.tierInfo(); a.t1 = [t.cur.n, t.ix, t.n, t.next && t.next.n, t.frac >= 0 && t.frac < 1, P.tierLine(t)];
    for (const x of P.ACH) P.award(x.id);
    const u = P.tierInfo(); a.t2 = [u.cur.n, u.ix, u.n === P.STAR_MAX, u.next, u.frac, P.tierLine(u)];
    return a;
  });
  check('with stars past Huyền thoại the player holds one of the new ranks and is told the next', r.t0 === 'Tập sự' && r.t1[0] === 'Siêu sao' && r.t1[1] === 7 && r.t1[3] === 'Quái kiệt' && r.t1[4] && /lên Quái kiệt/.test(r.t1[5]), r);
  check('with every star the player holds the top rank', r.t2[0] === 'Tối thượng' && r.t2[1] === 20 && r.t2[2] && r.t2[3] === null && r.t2[4] === 1 && /hạng cao nhất/.test(r.t2[5]), r.t2);

  /* ---------- the new achievements, where they are earned ---------- */
  r = await ev(() => {
    const P = __pb; T.wipe(); T.begin(3);
    P.onLevel(30); const a = { n30: T.has(['n25', 'n30', 'n35']) };
    P.onLevel(50); a.n50 = T.has(['n35', 'n40', 'n50', 'j40']);
    T.wipe({ pigs: 120, chests: 60, runs: 3 }); P.S.prof.hs.normal = [{ id: 1, l: 36, t: 5, n: 3, d: Date.now() }]; P.S.prof.hs.joy = [{ id: 2, l: 41, t: 5, n: 3, d: Date.now() }];
    P.startGame('normal'); P.S.paused = true;
    a.retro = T.has(['n30', 'n35', 'n40', 'pigs100', 'chests50', 'chests200', 'j40']);
    P.startGame('joy'); P.S.paused = true; a.retroJoy = T.has(['j40', 'j50']);
    return a;
  });
  check('levels 30 to 50 of the timed mode each have an achievement', JSON.stringify(r.n30) === '[true,true,false]' && JSON.stringify(r.n50) === '[true,true,true,false]', r);
  check('what the saved records already prove is credited when the next run starts', JSON.stringify(r.retro) === '[true,true,false,true,true,false,false]' && JSON.stringify(r.retroJoy) === '[true,false]', r);

  r = await ev(() => {
    const P = __pb; T.wipe();
    const run = T.begin(11), a = {};
    T.next(); a.c1 = [run.cleanRow, T.has(['nodrain', 'nodrain3', 'oneball'])];
    T.step(0.2); T.next(); T.step(0.2); a.lv = run.level; T.next(); a.c3 = [run.cleanRow, T.has(['nodrain', 'nodrain3'])];
    T.step(0.2); run.drains++; T.next(); a.c4 = run.cleanRow;
    T.wipe(); const run2 = T.begin(11); P.launchTile(0); T.step(0.4); a.launched = run2.launches - P.lvl.launch0; T.next(); a.one = T.has(['oneball']);
    T.wipe(); const run3 = T.begin(11); P.launchTile(0); P.launchTile(1); T.step(0.4); T.next(); a.two = T.has(['oneball']);
    T.wipe(); T.begin(6); P.lvl.revived = true; T.next(); a.back = T.has(['comeback', 'nodrain']);
    return a;
  });
  check('a level from the eighth on won without losing a ball is an achievement, three in a row another', JSON.stringify(r.c1) === '[1,[true,false,false]]' && r.lv === 13 && JSON.stringify(r.c3) === '[3,[true,true]]' && r.c4 === 0, r);
  check('a level won by one ball alone is an achievement; two balls are not', r.launched === 1 && r.one[0] === true && r.two[0] === false, r);
  check('winning in the extra period is an achievement (and an early level does not count as a clean one)', JSON.stringify(r.back) === '[true,false]', r.back);

  r = await ev(() => {
    const P = __pb; T.wipe(); T.begin(6);
    const a = {};
    for (let i = 0; i < 4; i++) P.startFever(); a.f4 = T.has(['fever5'])[0]; P.startFever(); a.f5 = T.has(['fever5'])[0];
    T.wipe(); const run = T.begin(6); const b = T.ball(); b.v = b.base * 150; T.step(0.05); a.x100 = T.has(['nx100', 'nx1k']); b.v = b.base * 1500; T.step(0.05); a.x1k = T.has(['nx1k'])[0];
    for (let i = 0; i < 5; i++) T.ball(); T.step(0.05); a.crowd = [P.balls.length, T.has(['ncrowd6'])[0]];
    P.S.prof.st.time = 18001; T.step(0.05); a.time = T.has(['time5h', 'time20h']);
    T.wipe(); const run2 = T.begin(6, [1, 1, 1, 1, 2]); P.trayFeats(); a.quads = T.has(['quads', 'fullhouse']);
    run2.slots = 8; for (let i = 0; i < 3; i++) P.addTile(64); T.step(0.05); a.full = T.has(['fullhouse'])[0];
    T.wipe(); const run3 = T.begin(6); run3.tiles.fill(null); P.addTile(1024); P.addTile(1024); a.merged = P.doMerge(0, 1); a.m = T.has(['n2048', 'tile32', 'tile1k']);
    T.wipe(); T.begin(6); P.bump('chests', 50); P.bump('aFevers', 100); P.bump('handKills', 10); a.counts = T.has(['chests50', 'chests200', 'afire100', 'ahand10']);
    return a;
  });
  check('five fevers in one level, not four', r.f4 === false && r.f5 === true, r);
  check('a ball a hundred, then a thousand times what it was launched at', JSON.stringify(r.x100) === '[true,false]' && r.x1k === true, r);
  check('six balls up at once in the timed mode; five hours on the table', r.crowd[0] >= 6 && r.crowd[1] === true && JSON.stringify(r.time) === '[true,false]', r);
  check('four numbers alike in the tray; a tray of eight', JSON.stringify(r.quads) === '[true,false]' && r.full === true, r);
  check('merging to exactly 2048', r.merged !== false && JSON.stringify(r.m) === '[true,true,false]', r);
  check('counted achievements come when the count is reached', JSON.stringify(r.counts) === '[true,false,true,true]', r.counts);

  r = await ev(() => {
    const P = __pb, a = {};
    T.wipe(); T.begin(6, null, { zap: 1, zapUp: 2, xmul: 2 }); P.onCard(); a.zap = T.has(['bZap', 'ballMax', 'bFire', 'bGold', 'bHoop', 'rare4']);
    T.wipe(); T.begin(6, null, { fire: 1, fireUp: 2, xadd: 3 }); P.onCard(); a.fire = T.has(['bFire', 'bZap']);
    T.wipe(); T.begin(6, null, { gold: 1, goldUp: 2, hoopMul: 3 }); P.onCard(); a.gold = T.has(['bGold']);
    T.wipe(); T.begin(6, null, { hoopW: 3, dunkUp: 4, hoop2: 1 }); P.onCard(); a.hoop = T.has(['bHoop', 'rare4']);
    T.wipe(); T.begin(6, null, { dup: 1, cannon: 1, hoop2: 1, maxb: 1 }); P.onCard(); a.rare = T.has(['rare4']);
    T.wipe(); T.begin(6, null, { zap: 1, zapUp: 1, xmul: 2 }); P.onCard(); a.short = T.has(['bZap', 'ballMax']);
    return a;
  });
  check('a build is an achievement: a ball, its own two cards and the furniture that suits it', JSON.stringify(r.zap) === '[true,true,false,false,false,false]' && JSON.stringify(r.fire) === '[true,false]' && r.gold[0] && JSON.stringify(r.hoop) === '[true,false]' && JSON.stringify(r.short) === '[false,false]', r);
  check('four of the rarest cards in one run', r.rare[0] === true, r.rare);

  r = await ev(() => {
    const P = __pb, a = {};
    T.wipe(); let run = T.begin(10); let o = P.lvl.boss;
    a.boss = !!o && P.bossLv();
    run.bossKills = 3; P.bossHurt(o, o.hp * 100, { nx: 0, ny: 1 });
    a.k1 = [P.S.screen, T.has(['boss1', 'boss4', 'bossQuick', 'bossNoTap', 'nodrain', 'oneball'])];
    T.wipe(); run = T.begin(10); o = P.lvl.boss; o.st = 'idle'; a.tapped = P.bossTap(o.x, o.y + 8); run.clockOn = false; run.timeLeft = run.timeMax - 20; P.bossHurt(o, o.hp * 100, { nx: 0, ny: 1 });
    a.k2 = T.has(['boss1', 'boss4', 'bossQuick', 'bossNoTap']); a.taps = P.S.prof.st.taps;
    T.wipe(); run = T.begin(10); o = P.lvl.boss; o.st = 'idle'; P.lvl.streak = 148; P.bossHurt(o, 1, { nx: 0, ny: 1 }); a.s149 = [P.lvl.streak, T.has(['streak150'])[0]]; P.bossHurt(o, 1, { nx: 0, ny: 1 }); a.s150 = [P.lvl.streak, T.has(['streak150', 'astreak200'])];
    return a;
  });
  check('a level boss: four in a run, a quick win and a win without throwing are achievements', r.boss && r.k1[0] === 'clear' && JSON.stringify(r.k1[1]) === '[true,true,true,true,false,false]', r);
  check('a slow win with a throw earns neither of the last two, and the throw is counted', JSON.stringify(r.k2) === '[true,false,false,false]' && r.taps === 1, r);
  check('a streak of 150 on a level boss', r.s149[0] === 149 && r.s149[1] === false && r.s150[0] === 150 && JSON.stringify(r.s150[1]) === '[true,false]', r);

  r = await ev(() => {
    const P = __pb, a = {};
    T.wipe(); const run = T.begin(5); T.next(); T.step(1.2);
    const b = P.balls[0]; a.bonus = P.bonus() && !!b;
    P.tierUp(b, 3); a.t3 = T.has(['bonusX10k'])[0]; P.tierUp(b, 4); a.t4 = T.has(['bonusX10k', 'bonusX1m']); P.tierUp(b, 6); a.t6 = T.has(['bonusX1m', 'x1m']);
    T.wipe(); P.startGame('joy'); P.S.paused = true; T.until(() => P.balls.length > 0 && !P.balls[0].launch, 12);
    P.tierUp(P.balls[0], 12); a.j12 = T.has(['x1b', 'x1t', 'x1qa']); P.tierUp(P.balls[0], 15); a.j15 = T.has(['x1qa', 'bonusX1m']);
    return a;
  });
  check('on a bonus table a ball ten thousand, then a million times its size', r.bonus && r.t3 === false && JSON.stringify(r.t4) === '[true,false]' && JSON.stringify(r.t6) === '[true,false]', r);
  check('in the joy mode a ball a million million, then a thousand times more', JSON.stringify(r.j12) === '[true,true,false]' && JSON.stringify(r.j15) === '[true,false]', r);

  /* ---------- Đấu Trùm ---------- */
  r = await ev(() => {
    const P = __pb, a = {};
    T.wipe({ maxBall_boss: 50 }); P.S.prof.arena = P.arenaLoad({ court: 6, kills: 60, seen: 99 });
    P.startGame('boss'); T.story(); P.S.paused = true;
    a.sync = [P.S.prof.st.aKills, P.S.prof.st.aCourts, T.has(['akill1', 'akill50', 'akill250', 'acup1', 'acup5', 'acup10'])];
    a.pb = P.run.ballPb;
    return a;
  });
  check('bosses and courts won in Đấu Trùm before they were counted are credited when the mode is opened', JSON.stringify(r.sync) === '[60,6,[true,true,false,true,true,false]]' && r.pb === 50, r);
  r = await ev(() => {
    const P = __pb, a = {}, o = P.lvl.boss;
    T.story(); P.S.paused = true;
    const b = T.ball(20000); T.step(0.1); a.max = P.run.maxBall; a.beat = P.run.ballBeat; a.ach = T.has(['ab1e4', 'ab1e5', 'nb1e3', 'pbBall']);
    a.px = T.px(398, 38.5);
    o.st = 'idle'; P.lvl.streak = 199; P.bossHurt(o, 1, { nx: 0, ny: 1 }); a.st = [P.lvl.streak, T.has(['astreak200', 'astreak500', 'streak150'])];
    const k0 = P.S.prof.st.aKills; P.bossHurt(o, o.hp * 100, { nx: 0, ny: 1 }); a.kill = [P.S.prof.st.aKills - k0, P.S.prof.st.maxBall_boss, P.S.prof.st.maxBall_normal];
    return a;
  });
  check('Đấu Trùm keeps its own biggest ball, with its own rungs and its own record', r.max >= 20000 && r.beat === true && JSON.stringify(r.ach) === '[true,false,false,true]' && r.px[0] > 200, r);
  check('a streak of 200 there; a boss beaten is counted and puts the biggest ball on record', r.st[0] === 200 && JSON.stringify(r.st[1]) === '[true,false,false]' && r.kill[0] === 1 && r.kill[1] >= 20000 && r.kill[2] === undefined, r);

  /* ---------- every mode still draws ---------- */
  r = await ev(() => {
    const P = __pb, out = [];
    const draw = (name) => { try { P.render(); out.push(name + ':ok'); } catch (e) { out.push(name + ':' + e.message); } };
    T.story(); draw('boss mode');
    T.wipe({ maxBall_normal: 1e6 }); T.begin(7); T.ball(500); T.step(0.2); draw('level');
    T.begin(10); T.step(0.2); draw('boss level');
    T.begin(5); T.next(); T.step(1); draw('bonus');
    P.startGame('joy'); P.S.paused = true; T.step(2); draw('joy');
    P.goMenu(); T.step(0.5); draw('menu');
    return out;
  });
  check('every mode draws its top bar with the gauge in it', r.every((x) => /:ok$/.test(x)) && r.length === 6, r);
  check('no page errors', errors.length === 0, errors);
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  await browser.close(); server.close();
  process.exit(fail ? 1 : 0);
})();
