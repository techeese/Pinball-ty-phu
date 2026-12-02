/* Checks for the story mode (all fifty chapters), its comic, the courts' looks and the renamed endless mode.  node story.cjs */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const server = http.createServer((req, res) => {
  fs.readFile(path.join(ROOT, decodeURIComponent(req.url.split('?')[0])), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); res.end(d); });
});
let pass = 0, fail = 0;
function check(name, ok, info) { if (ok) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name + ' -> ' + JSON.stringify(info)); } }
(async () => {
  const PORT = +(process.env.PORT || 8805);
  await new Promise((r) => server.listen(PORT, r));
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 420, height: 800 }, hasTouch: true })).newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message + ' | ' + (e.stack || '').split('\n').slice(1, 3).join(' | ')));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  const URL = 'http://localhost:' + PORT + '/dist/index.html#dev';
  const ev = (fn, arg) => page.evaluate(fn, arg);
  const tapEl = async (sel) => { const b = await page.locator(sel).boundingBox(); await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); };
  const helpers = () => ev(() => {
    const P = __pb;
    window.T = {
      quiet() { P.S.prof.tut = { bonus: 1, bossLv: 1, bossLv2: 1, bossJoy: 1, lob: 1, buy: 9, merge: 9, sell: 9, clutch: 9, fold: 9, stack: 9, pegStack: 9, chip: 9, chip2: 9 }; },
      step(sec) { for (let t = 0; t < sec; t += 4 * P.STEP) { for (let k = 0; k < 4; k++) P.tick(P.STEP); P.updateGame(4 * P.STEP, 4 * P.STEP); } },
      until(fn, max) { let t = 0; while (!fn() && t < (max || 60)) { this.step(0.1); t += 0.1; } return t; },
      /* which pages of the tale are up, and get them out of the way */
      comicUp() { return document.getElementById('ovComic').classList.contains('on'); },
      read() { const seen = []; for (let n = 0; n < 12; n++) { if (this.comicUp()) { seen.push(document.getElementById('cmCap').textContent); P.comicEnd(); } else if (document.getElementById('ovStory').classList.contains('on')) document.getElementById('bStory').click(); else break; } P.S.paused = true; return seen; },
      /* stand at the start of table L of the story, with this tray (in units of the level before) */
      at(L, tiles) { const run = P.run; run.level = L - 1; run.tiles.fill(null); (tiles || [8, 4, 4, 2, 1]).forEach((k) => P.addTile(k * P.unit(Math.max(1, L - 1)))); run.money = 0; P.startLevel(L); P.S.paused = true; return run; },
      win() { P.bank(P.run.target, 200, 300); this.until(() => P.S.screen === 'upgrade' || this.comicUp(), 20); },
      tray() { return P.run.tiles.filter(Boolean).map((t) => t.v).join(); },
    };
    T.quiet();
  });
  await page.goto(URL);
  await page.waitForTimeout(400);
  await ev(() => localStorage.clear());
  await page.reload(); await page.waitForTimeout(500);
  /* the one-hand setting is kept with the save */
  let r1 = await ev(() => { const g = (id) => document.getElementById(id), a = [__pb.oneHand(), g('howFlip').textContent]; g('bOne').click(); a.push(__pb.oneHand(), g('bOne').textContent, g('bOne').classList.contains('on'), g('pOne').textContent, g('howFlip').textContent, JSON.parse(localStorage.getItem('pinball-ty-phu-v1')).prof.one); return a; });
  await page.reload(); await page.waitForTimeout(500);
  r1.push(await ev(() => [__pb.oneHand(), document.getElementById('howFlip').textContent]));
  check('one-hand play is a setting, off at first; turned on, it says so in the settings and in the how-to, and it is still on after the game is opened again', r1[0] === false && /trái hoặc phải/.test(r1[1]) && r1[2] === true && r1[3] === 'Chơi một tay: BẬT' && r1[4] === true && /cả hai tay/.test(r1[5]) && r1[6] === 'Chạm vào sân để gạt cả hai tay' && r1[7] === true && r1[8][0] === true && r1[8][1] === 'Chạm vào sân để gạt cả hai tay', r1);
  await ev(() => localStorage.clear());
  await page.reload(); await page.waitForTimeout(500);
  await helpers();

  /* ---------- the menu ---------- */
  let r = await ev(() => { const g = (id) => document.getElementById(id); return [g('bTale').textContent, g('bPlay').textContent, !!g('bJoy'), !!g('bBoss'), g('bTale').querySelector('.new').textContent, document.querySelectorAll('#ovMenu .modes .mode').length, g('mVer').textContent, __pb.BUILD, (() => { const v = g('mVer').getBoundingClientRect(), l = g('bSetM').getBoundingClientRect(), m = g('ovMenu').getBoundingClientRect(); return v.height > 0 && v.top > l.top + l.height * 0.6 && v.bottom < m.bottom - 40; })()]; });
  check('the menu offers four modes: the endless mode as its one large button, and the story (marked new), Đấu Trùm and the joy mode in a list', /^CỐT TRUYỆNMỚI50 chương · 500 màn›$/.test(r[0]) && /^CHƠIVÔ TẬN · tính giờ, chơi tới khi thua$/.test(r[1]) && r[2] && r[3] && r[4] === 'MỚI' && r[5] === 3, r);
  { const m = await ev(() => { const g = (id) => document.getElementById(id), q = (id) => { const b = g(id).getBoundingClientRect(); return [Math.round(b.top), Math.round(b.width), Math.round(b.height)]; }, P = __pb, a = { play: q('bPlay'), rows: ['bTale', 'bBoss', 'bJoy'].map(q), font: [parseFloat(getComputedStyle(g('bPlay')).fontSize), parseFloat(getComputedStyle(g('bTale').querySelector('.mn')).fontSize)], order: [...document.querySelectorAll('#ovMenu .modes .mode')].map((b) => b.id).join() };
      a.fresh = g('taleNew').hidden; P.S.prof.story.ch = 3; P.renderMenu(); a.begun = [g('taleNew').hidden, g('taleSub').textContent]; P.S.prof.story.ch = 0; P.renderMenu(); a.again = g('taleNew').hidden; return a; });
    check('the large button says CHƠI, stands above the list, and is about twice as tall as a row of it, in letters more than twice the size', m.play[0] < m.rows[0][0] && m.rows[0][0] < m.rows[1][0] && m.rows[1][0] < m.rows[2][0] && m.play[2] >= 1.8 * Math.max(m.rows[0][2], m.rows[1][2], m.rows[2][2]) && m.rows.every((q) => q[2] >= 40 && Math.abs(q[1] - m.play[1]) <= 2) && m.font[0] >= 2.2 * m.font[1] && m.order === 'bTale,bBoss,bJoy', m);
    check('the story is marked new only until it has been begun', m.fresh === false && m.begun[0] === true && m.again === false, m); }
  check('and says under its links which release this is', r[6] === 'bản ' + r[7] && r[7] >= 21 && r[8] === true, r);

  /* ---------- the tale opens ---------- */
  await tapEl('#bTale'); await page.waitForTimeout(500);
  r = await ev(() => { const P = __pb; return { up: T.comicUp(), cap: document.getElementById('cmCap').textContent, panels: document.querySelectorAll('#cmPage canvas').length, btn: document.getElementById('bComic').textContent, paused: P.S.paused, story: P.story(), mode: P.run.mode, level: P.run.level, alt: document.querySelector('#cmPage canvas').getAttribute('aria-label') }; });
  check('a tap on the story starts a run of it and opens the tale: one panel of the prologue, the game waiting behind it', r.up && r.cap === 'MỞ ĐẦU · PHỐ RỔ' && r.panels === 1 && r.btn === 'TIẾP' && r.paused && r.story && r.mode === 'normal' && r.level === 1 && /Phố Rổ/.test(r.alt), r);
  await ev(() => { __pb.S.uiLock = 0; }); await tapEl('#cmPage'); await page.waitForTimeout(120);
  await ev(() => { __pb.S.uiLock = 0; }); await tapEl('#bComic'); await page.waitForTimeout(120);
  r = await ev(() => document.querySelectorAll('#cmPage canvas').length);
  check('a tap on the page or on the button brings the next panel, up to three to a page', r === 3, r);
  await ev(() => { __pb.S.uiLock = 0; }); await tapEl('#bComic'); await page.waitForTimeout(120);
  r = await ev(() => [document.querySelectorAll('#cmPage canvas').length, document.getElementById('bComic').textContent]);
  check('then the page turns', r[0] === 1 && r[1] === 'TIẾP', r);
  await ev(() => { __pb.S.uiLock = 0; }); await tapEl('#bComic'); await page.waitForTimeout(120);
  r = await ev(() => [document.querySelectorAll('#cmPage canvas').length, document.getElementById('bComic').textContent]);
  check('the last panel names what comes next', r[0] === 2 && r[1] === 'VÀO SÂN', r);
  await ev(() => { __pb.S.uiLock = 0; }); await tapEl('#bComic'); await page.waitForTimeout(200);
  r = await ev(() => { const P = __pb; return [T.comicUp(), P.S.paused, P.S.screen, P.run.level, P.timed(), Object.keys(P.S.prof.story.seen).join()]; });
  check('and after it the first table is played, the prologue marked as read', r[0] === false && r[1] === false && r[2] === 'play' && r[3] === 1 && r[5] === 'c1', r);
  r = await ev(() => { const P = __pb; P.goMenu(); P.S.uiLock = 0; P.storyEnter(); const a = [T.comicUp(), P.run.level]; P.goMenu(); P.storyNew(); a.push(T.comicUp()); P.S.uiLock = 0; document.getElementById('bComicSkip').click(); a.push(T.comicUp(), P.S.paused, P.run.level); return a; });
  check('coming back to a table does not tell its chapter\'s opening again; a new telling does, and its pages can be skipped', JSON.stringify(r) === '[false,1,true,false,false,1]', r);

  /* ---------- what kind of run it is ---------- */
  r = await ev(() => {
    const P = __pb, a = {};
    P.S.paused = true;
    const run = P.run;
    a.start = [run.mode, P.story(), P.recMode(), run.revives, run.tiles.filter(Boolean).length, run.m.auto];
    a.t = [1, 5, 10, 20, 30, 40, 50].map((L) => P.targetFor(L));
    /* how much harder a table is than the one before it, measured over ten tables (single targets are rounded) */
    const grow = (L) => +Math.pow(P.targetFor(L + 10) / P.targetFor(L) / 1024, 0.1).toFixed(3);
    a.grow = [2, 12, 32, 36, 40].map(grow);
    delete run.story; a.endless = [1, 5, 10, 20, 30, 40, 50].map((L) => P.targetFor(L)); a.growE = [12, 40].map(grow); run.story = { t0: 1 };
    return a;
  });
  check('a story run is a timed run by the player\'s own flippers, kept under its own name', JSON.stringify(r.start) === '["normal",true,"story",1,3,false]', r.start);
  check('its first tables ask what the endless mode asks, the later ones far less', r.t[0] === r.endless[0] && r.t[1] <= r.endless[1] && r.t[3] < r.endless[3] / 3 && r.t[6] < r.endless[6] / 1e5, [r.t, r.endless]);
  check('and its targets stop steepening: from table 32 on each is about 1.49 times the last, where the endless mode keeps climbing', r.grow[1] < r.grow[2] && [2, 3, 4].every((i) => Math.abs(r.grow[i] - 1.49) < 0.012) && r.growE[0] > r.grow[1] + 0.1 && r.growE[1] > 2.2, [r.grow, r.growE]);

  /* ---------- nothing of it goes on the endless mode's books ---------- */
  r = await ev(() => {
    const P = __pb, a = {};
    T.at(6); T.read();
    a.best = P.S.best.level; a.n5 = !!P.S.prof.ach.n5; a.hs = P.hsList('normal').length;
    a.blocked = [P.award('n10'), P.award('combo30'), P.award('boss1')];
    a.other = P.award('quads');
    for (const b of P.balls) b.dead = true;
    P.spawnBall(P.run.tiles.find(Boolean)); P.balls[P.balls.length - 1].v = 5e7; T.step(0.2); P.ballSave();
    a.ball = [P.S.prof.st.maxBall_story, P.S.prof.st.maxBall_normal || 0, !!P.S.prof.ach.nb1e6];
    T.win(); a.hs2 = P.hsList('normal').length; a.total = P.S.best.total;
    P.chooseUpgrade(0); P.S.paused = true;
    return a;
  });
  check('no record of the endless mode moves, and no level achievement of it is given', r.best === 0 && r.n5 === false && r.hs === 0 && r.hs2 === 0 && r.total === 0, r);
  check('what the endless mode asks for cannot be earned here; the rest can', JSON.stringify(r.blocked) === '[false,false,false]' && r.other === true, r);
  check('the biggest ball goes on the story\'s own record, without the endless mode\'s ladder', r.ball[0] >= 5e7 && r.ball[1] === 0 && r.ball[2] === false, r.ball);

  /* ---------- where the story stands is remembered ---------- */
  r = await ev(() => {
    const P = __pb, a = {}, st = P.S.prof.story;
    a.live7 = [st.live.level, st.cp.level, st.ch];
    T.at(9); T.read(); a.live9 = [st.live.level, st.cp.level];
    const tray = T.tray(), cards = P.run.upList.join();
    P.run.earned = 1234; P.goMenu();
    a.menu = [document.getElementById('taleSub').textContent, P.S.demo, !!st.live];
    P.S.uiLock = 0; P.storyEnter(); P.S.paused = true;
    a.back = [P.run.level, P.story(), T.tray() === tray, P.run.upList.join() === cards, P.run.earned, P.S.screen, P.timed()];
    a.balls = P.run.tiles.filter(Boolean).length;
    return a;
  });
  const balls9 = r.balls;
  check('each table that starts is remembered, and the chapter\'s first table is kept apart', JSON.stringify(r.live7) === '[7,1,0]' && JSON.stringify(r.live9) === '[9,1]', r);
  check('leaving for the menu keeps the table: the button says so', /^chơi tiếp · chương 1, màn 9$/.test(r.menu[0]) && r.menu[1] === true && r.menu[2] === true, r.menu);
  check('and coming back goes on from the start of that table, tray and cards as they were', JSON.stringify(r.back) === '[9,true,true,true,0,"play",true]', r.back);
  await page.reload(); await page.waitForTimeout(500); await helpers();
  r = await ev(() => { const P = __pb, st = P.S.prof.story; const a = [document.getElementById('taleSub').textContent, st.live && st.live.level, st.cp && st.cp.level]; P.S.uiLock = 0; P.storyEnter(); P.S.paused = true; a.push(P.run.level, P.story(), P.run.tiles.filter(Boolean).length); return a; });
  check('the same after the game has been closed and opened again', /chương 1, màn 9/.test(r[0]) && r[1] === 9 && r[2] === 1 && r[3] === 9 && r[4] === true && r[5] === balls9, [r, balls9]);

  /* ---------- the boss of a chapter ---------- */
  r = await ev(() => {
    const P = __pb, a = {}, st = P.S.prof.story;
    T.at(10);
    a.intro = [T.comicUp(), document.getElementById('cmCap').textContent, P.getLvl().boss.def.name, P.S.paused];
    T.read();
    T.at(10); a.again = T.comicUp(); T.read();
    const o = P.getLvl().boss; P.S.paused = false;
    P.bossHurt(o, o.hp * 100, { nx: 0, ny: 1 });
    T.until(() => T.comicUp() || P.S.screen === 'upgrade', 20);
    a.out = [T.comicUp(), document.getElementById('cmCap').textContent, st.ch, !!P.S.prof.ach.st1, !!P.S.prof.ach.boss1, P.S.prof.st.lvBoss, P.S.prof.st.stBoss, P.run.revives];
    T.read();
    a.cards = [P.S.screen, P.S.offer.every((u) => u.rar >= 1), document.getElementById('upT1').textContent, st.live.level, st.live.earned >= st.live.target];
    P.chooseUpgrade(0); P.S.paused = true;
    a.bonus = [P.bonus(), st.live.inBonus];
    P.getLvl().bonus.t = 0.05; P.S.paused = false; T.until(() => document.getElementById('ovStory').classList.contains('on'), 15);
    a.paid = st.live.inBonus;
    document.getElementById('bStory').click();
    a.ch2 = [T.comicUp(), document.getElementById('cmCap').textContent, P.run.level, st.ch, st.cp.level, P.themeIx(), P.S.banner && P.S.banner.a];
    T.read();
    return a;
  });
  check('before a chapter\'s boss his page of the tale is shown, once', r.intro[0] && r.intro[1] === 'CHƯƠNG 1 · TRÙM: KÉT SẮT BIẾT ĐI' && r.intro[2] === 'Két Sắt Biết Đi' && r.intro[3] && r.again === false, r);
  check('beating him closes the chapter: its page, its achievement (not the endless mode\'s), an extra period', r.out[0] && r.out[1] === 'CHƯƠNG 1 · XONG' && r.out[2] === 1 && r.out[3] === true && r.out[4] === false && r.out[5] === 1 && r.out[6] === 1 && r.out[7] === 2, r.out);
  check('then three cards from Rare up, and the story remembers the table is won', r.cards[0] === 'upgrade' && r.cards[1] && /HẠ TRÙM · MÀN 10/.test(r.cards[2]) && r.cards[3] === 10 && r.cards[4] === true, r.cards);
  check('the bonus table follows, remembered as it starts and as its chests open', r.bonus[0] === true && r.bonus[1] === 1 && r.paid === 2, [r.bonus, r.paid]);
  check('and the next chapter opens with its own page, its own court and a new place to go back to', r.ch2[0] && r.ch2[1] === 'CHƯƠNG 2 · SỞ THUẾ' && r.ch2[2] === 11 && r.ch2[3] === 1 && r.ch2[4] === 11 && r.ch2[5] === 1 && r.ch2[6] === 'CHƯƠNG 2', r.ch2);

  /* ---------- a run that is lost ---------- */
  r = await ev(() => {
    const P = __pb, a = {}, st = P.S.prof.story;
    const cp = JSON.stringify(st.cp.tiles.filter(Boolean).map((t) => t.v)), t11 = st.cp.target;
    T.at(14); T.read();
    P.run.revives = 0; P.run.timeLeft = 0.05; P.run.clockOn = true; P.S.paused = false;
    T.until(() => P.S.screen === 'over', 5);
    const g = (id) => document.getElementById(id).textContent;
    a.over = [P.S.screen, st.live, st.tries.join(), st.fails, st.owed, g('eT1'), g('eT2'), g('eMain'), g('eAlt'), g('eStats')];
    a.books = [P.hsList('normal').length, P.S.best.level];
    P.S.uiLock = 0; document.getElementById('eMain').click();
    a.boost = [P.S.screen, P.run.level, P.S.offer.length, P.S.offer.every((u) => u.rar >= 1), g('upT1'), g('upT2'), document.getElementById('bReroll').hidden, P.run.revives, P.run.target, t11];
    a.tray = JSON.stringify(P.run.tiles.filter(Boolean).map((t) => t.v)) === cp;
    const n0 = P.run.upList.length, id = P.S.offer[1].id;
    P.S.uiLock = 0; document.getElementById('card1').click();
    a.go = [P.S.screen, P.run.level, P.run.upList.length - n0, P.run.upList[P.run.upList.length - 1] === id, st.owed, st.cp.upList.length === P.run.upList.length, st.cp.target === P.run.target, !!P.run.story.boost, document.getElementById('bReroll').hidden];
    a.ease = [P.storyEase(11), P.storyEase(20), P.storyEase(21), +(P.targetFor(15) / (() => { const s = P.run.story.soft; P.run.story.soft = 0; const v = P.targetFor(15); P.run.story.soft = s; return v; })()).toFixed(2)];
    return a;
  });
  check('time up with no extra period left ends the run: the table is forgotten, the chapter\'s start is not', r.over[0] === 'over' && r.over[1] === null && r.over[2] === '0,1,0,0,0' && r.over[3] === 1 && r.over[4] === 1 && JSON.stringify(r.books) === '[0,0]', r);
  check('the screen says where it stopped and what the next try gets', r.over[5] === 'HẾT GIỜ' && /Chương 2 · Sở Thuế: dừng ở màn 14, còn thiếu \$/.test(r.over[6]) && r.over[7] === 'THỬ LẠI CHƯƠNG 2' && r.over[8] === 'Về menu' && /màn 11 \(đầu chương 2\)/.test(r.over[9]) && /\+1 thẻ từ Hiếm trở lên/.test(r.over[9]) && /giảm từ 50% cho cả chương/.test(r.over[9]), r.over);
  check('a new try starts at the chapter\'s first table with the tray it began with, an extra period, and a card to choose from Rare up', r.boost[0] === 'upgrade' && r.boost[1] === 11 && r.boost[2] === 3 && r.boost[3] && r.boost[4] === 'TIẾP SỨC' && /Chơi lại chương 2 từ màn 11/.test(r.boost[5]) && /đã giảm 50% ở màn này, tới 74% ở màn cuối chương/.test(r.boost[5]) && r.boost[6] === true && r.boost[7] >= 1 && r.tray, r);
  check('the chapter\'s targets are halved for it, and its later tables cut further still; the next chapter\'s are not touched', Math.abs(r.boost[8] / r.boost[9] - 0.5) < 0.03 && r.ease[0] === 0.5 && Math.abs(r.ease[1] - 0.5 * Math.pow(0.93, 9)) < 1e-9 && r.ease[2] === 1 && Math.abs(r.ease[3] - 0.5 * Math.pow(0.93, 4)) < 0.03, [r.boost[8], r.boost[9], r.ease]);
  check('the card that is chosen becomes part of the chapter\'s beginning, and the table is played', r.go[0] === 'play' && r.go[1] === 11 && r.go[2] === 1 && r.go[3] && r.go[4] === 0 && r.go[5] && r.go[6] && r.go[7] === false, r.go);
  r = await ev(() => {
    const P = __pb, st = P.S.prof.story, a = {};
    P.S.paused = true; T.at(12); T.read(); P.run.revives = 0; P.gameOver();
    a.tries = st.tries.join(); P.S.uiLock = 0; document.getElementById('eAlt').click();
    a.menu = [P.S.demo, document.getElementById('taleSub').textContent, st.owed];
    P.S.uiLock = 0; P.storyEnter();
    a.in = [P.S.screen, document.getElementById('upT1').textContent, P.run.level, +P.storyEase(11).toFixed(2)];
    P.chooseUpgrade(0); P.S.paused = true;
    a.then = [P.S.screen, P.run.level, st.owed];
    return a;
  });
  check('a lost run that is left for the menu gets its new try, card and all, when the player comes back', r.tries === '0,2,0,0,0' && r.menu[0] && /chương 2\/50 · Sở Thuế/.test(r.menu[1]) && r.menu[2] === 1 && r.in[0] === 'upgrade' && r.in[1] === 'TIẾP SỨC' && r.in[2] === 11 && r.in[3] === 0.25 && r.then[0] === 'play' && r.then[1] === 11 && r.then[2] === 0, r);
  r = await ev(() => {
    const P = __pb; P.S.paused = true; T.at(13); T.read(); P.run.revives = 1; P.run.timeLeft = 0.05; P.run.clockOn = true; P.S.paused = false;
    T.until(() => P.S.screen === 'revive' || P.S.screen === 'over', 5);
    const a = [P.S.screen, document.getElementById('eMain').textContent]; P.S.uiLock = 0; document.getElementById('eMain').click(); a.push(P.S.screen, P.run.level, P.run.timeLeft, P.S.prof.story.tries.join()); P.S.paused = true; return a;
  });
  check('an extra period works here as it does in the endless mode', r[0] === 'revive' && r[1] === 'HIỆP PHỤ' && r[2] === 'play' && r[3] === 13 && r[4] === 45 && r[5] === '0,2,0,0,0', r);

  /* ---------- the end of part one is no longer the end ---------- */
  r = await ev(() => {
    const P = __pb, a = {}, st = P.S.prof.story;
    T.at(30); T.read(); let o = P.getLvl().boss; a.b3 = o.def.name; P.S.paused = false; P.bossHurt(o, o.hp * 100, { nx: 0, ny: 1 }); T.until(() => T.comicUp() || P.S.screen === 'upgrade', 20); T.read();
    a.clean = [!!P.S.prof.ach.st3, !!P.S.prof.ach.stClean, st.tries.join()];
    P.chooseUpgrade(0); P.S.paused = true;
    T.at(50); a.b5 = [T.comicUp(), document.getElementById('cmCap').textContent, P.getLvl().boss.def.name, P.themeIx()]; T.read();
    P.run.revives = 5;
    o = P.getLvl().boss; P.S.paused = false; P.bossHurt(o, o.hp * 100, { nx: 0, ny: 1 });
    T.until(() => T.comicUp() || P.S.screen === 'upgrade', 20);
    a.pages = []; for (let n = 0; n < 4 && T.comicUp(); n++) { a.pages.push(document.getElementById('cmCap').textContent); P.comicEnd(); }
    a.mid = [P.S.screen, !!P.run.storyWon, st.ch, st.wait, st.done, !!P.S.prof.ach.st5, !!P.S.prof.ach.stFlawless, P.run.revives, P.S.offer.length, document.getElementById('ovEnd').classList.contains('on')];
    const balls0 = P.run.tiles.filter(Boolean).length, cards = P.run.upList.length;
    P.chooseUpgrade(0); P.S.paused = true;
    a.bonus = P.bonus();
    if (a.bonus) { P.getLvl().bonus.t = 0.05; P.S.paused = false; T.until(() => document.getElementById('ovStory').classList.contains('on'), 15); document.getElementById('bStory').click(); }
    a.ch6 = [T.comicUp(), document.getElementById('cmCap').textContent, P.run.level, st.ch, st.cp.level, P.themeIx(), P.S.banner && P.S.banner.a, P.run.tiles.filter(Boolean).length >= balls0, P.run.upList.length - cards, P.getLvl().name !== undefined];
    T.read();
    return a;
  });
  check('a chapter from the third on that is cleared without a lost run earns «Một mạch»', r.b3 === 'Cá Mập Chứng Khoán' && JSON.stringify(r.clean) === '[true,true,"0,2,0,0,0"]', r);
  check('the fifth boss has his page, his court and his name', r.b5[0] && r.b5[1] === 'CHƯƠNG 5 · TRÙM: VUA LẠM PHÁT' && r.b5[2] === 'Vua Lạm Phát' && r.b5[3] === 4, r.b5);
  check('beating him closes part one, not the story: his page, his achievement, an extra period, and the cards of a boss table', JSON.stringify(r.pages) === '["CHƯƠNG 5 · HẾT PHẦN 1"]' && JSON.stringify(r.mid) === '["upgrade",false,5,null,0,true,false,6,3,false]', [r.pages, r.mid]);
  check('the run goes on into chapter six with the tray and the cards it has: a new page, a new court, a new place to go back to', r.ch6[0] && r.ch6[1] === 'PHẦN 2 · CHƯƠNG 6 · CÔNG TRƯỜNG THÁP VÀNG' && r.ch6[2] === 51 && r.ch6[3] === 5 && r.ch6[4] === 51 && r.ch6[5] === 5 && r.ch6[6] === 'CHƯƠNG 6' && r.ch6[7] === true && r.ch6[8] === 1, r.ch6);

  /* ---------- past table 50 the story keeps pace with the player ---------- */
  r = await ev(() => {
    const P = __pb, a = {}, q = P.run.story, E = P.ECON, ST = P.STORY;
    T.at(52); T.read();
    /* (the targets on the screen are rounded: the step is measured on the numbers under them) */
    const t52 = P.storyTarget(52), tg52 = JSON.stringify(q.tg);
    a.shown = P.run.target / t52;
    const next = (t) => { q.tg = JSON.parse(tg52); q.fl = ST.flat; q.last = { L: 52, t, boss: false }; T.at(53); T.read(); return P.storyTarget(53) / t52 / E.INFL; };
    a.fast = next(20); a.aim = next(ST.aim); a.slow = next(60); a.vfast = next(2); a.vslow = next(500);
    a.want = [ST.flat * Math.pow(ST.aim / 20, ST.beta), ST.flat, ST.flat * Math.pow(ST.aim / 60, ST.beta), ST.gmax, ST.gmin];
    /* a table that was not the one before (a boss, or a run taken up again) says nothing about the pace */
    q.tg = JSON.parse(tg52); q.fl = ST.flat; q.last = { L: 50, t: 5, boss: true }; T.at(53); T.read(); a.none = P.storyTarget(53) / t52 / E.INFL; a.fl0 = q.fl;
    /* the step that counts as "on the aim" follows the run slowly: down after slow tables, up after fast ones, within bounds */
    next(60); a.fl = [q.fl, ST.flat * Math.pow(ST.aim / 60, ST.gamma)]; next(20); a.fl.push(q.fl, ST.flat * Math.pow(ST.aim / 20, ST.gamma));
    q.tg = JSON.parse(tg52); q.fl = ST.flatMin; q.last = { L: 52, t: 100, boss: false }; T.at(53); T.read(); a.fl.push(q.fl, ST.flatMin);
    q.tg = JSON.parse(tg52); q.fl = 1.2; q.last = { L: 52, t: ST.aim, boss: false }; T.at(53); T.read(); a.own = P.storyTarget(53) / t52 / E.INFL; q.fl = ST.flat;
    a.shown53 = P.run.target / P.storyTarget(53);
    /* the time that counts is the clock's; a table that needed its extra period counts as slower than any other */
    T.at(54); T.read(); P.run.timeLeft = P.run.timeMax - 31; P.getLvl().revived = false; P.storyCleared(); a.t1 = q.last.t;
    P.getLvl().revived = true; P.storyCleared(); a.t2 = [q.last.t, q.last.L, q.last.boss, E.time + E.reviveT * 0.5];
    P.getLvl().revived = false;
    return a;
  });
  const near = (x, y, tol) => Math.abs(x / y - 1) < (tol || 0.04);
  check('a table cleared fast is followed by a much harder one, a slow one by a gentler step, the aimed-for time by the curve\'s own step', near(r.fast, r.want[0], 1e-9) && near(r.aim, r.want[1], 1e-9) && near(r.slow, r.want[2], 1e-9) && r.fast > r.aim * 1.8 && r.slow < r.aim * 0.85 && near(r.shown, 1, 0.06) && near(r.shown53, 1, 0.06), r);
  check('the step is kept within bounds however fast or slow it went, and a table that was not the last one played does not count', near(r.vfast, r.want[3], 1e-9) && near(r.vslow, r.want[4], 1e-9) && near(r.none, r.want[1], 1e-9), r);
  check('what counts as the step of a table cleared on the aim follows the run\'s own growth, slowly and within bounds', r.fl0 === 1.38 && near(r.fl[0], r.fl[1], 1e-9) && r.fl[0] < 1.36 && near(r.fl[2], r.fl[3], 1e-9) && r.fl[2] > 1.4 && r.fl[4] === r.fl[5] && near(r.own, 1.2, 1e-9), [r.fl0, r.fl, r.own]);
  check('the pace is read from the clock, and a table that took its extra period counts as a slow one', Math.abs(r.t1 - 31) < 0.01 && r.t2[0] === r.t2[3] && r.t2[1] === 54 && r.t2[2] === false, [r.t1, r.t2]);
  r = await ev(() => {
    const P = __pb, a = {}, q = P.run.story, st = P.S.prof.story;
    /* the boss of chapter six, with three extra periods in hand and then with two */
    const fight = (L, rev, secs) => {
      T.at(L); T.read(); P.run.revives = rev;
      const o = P.getLvl().boss, hp = o.hpMax, bq0 = q.bq;
      P.run.timeLeft = P.run.timeMax - secs; P.S.paused = false; P.bossHurt(o, o.hp * 100, { nx: 0, ny: 1 });
      T.until(() => T.comicUp() || P.S.screen === 'upgrade', 20); T.read();
      return { name: o.def.name, hp, rev: P.run.revives, bq: q.bq / bq0, theme: P.themeIx() };
    };
    a.b6 = fight(60, 3, 9);
    a.hp70 = [P.lvBossHp(70), (() => { const k = q.bq; q.bq = 1; const v = P.lvBossHp(70); q.bq = k; return v; })(), q.bq];
    P.chooseUpgrade(0); P.S.paused = true;
    if (P.bonus()) { P.getLvl().bonus.t = 0.05; P.S.paused = false; T.until(() => document.getElementById('ovStory').classList.contains('on'), 15); document.getElementById('bStory').click(); }
    a.ch7 = [T.comicUp(), document.getElementById('cmCap').textContent, P.run.level, st.cp.level, P.themeIx()]; T.read();
    a.b7 = fight(70, 2, 36);
    a.ach = [!!P.S.prof.ach.st6, !!P.S.prof.ach.st7, !!P.S.prof.ach.st8];
    return a;
  });
  check('the boss of chapter six is Bà Trùm Địa Ốc on her building site; with three extra periods in hand she gives no fourth', r.b6.name === 'Bà Trùm Địa Ốc' && r.b6.theme === 5 && r.b6.rev === 3, r.b6);
  check('a boss that fell fast makes the next boss tougher, one that lasted makes him weaker', near(r.b6.bq, Math.pow(18 / 9, 0.7), 0.01) && near(r.hp70[0] / r.hp70[1], r.hp70[2], 0.02) && near(r.b7.bq, Math.pow(18 / 36, 0.7), 0.01), [r.b6, r.hp70, r.b7]);
  check('chapter seven opens on the street of signs, and its boss gives an extra period to a run that holds two', r.ch7[0] && r.ch7[1] === 'CHƯƠNG 7 · PHỐ BIỂN HIỆU' && r.ch7[2] === 61 && r.ch7[3] === 61 && r.ch7[4] === 6 && r.b7.name === 'Ông Hoàng Quảng Cáo' && r.b7.rev === 3 && JSON.stringify(r.ach) === '[true,true,false]', [r.ch7, r.b7, r.ach]);
  r = await ev(() => {
    const P = __pb, a = {}, st = P.S.prof.story;
    /* a run lost in chapter seven */
    const t61 = st.cp.target, cpL = st.cp.level;
    T.at(64); T.read(); const t64 = P.run.target;
    P.run.revives = 0; P.run.timeLeft = 0.05; P.run.clockOn = true; P.S.paused = false;
    T.until(() => P.S.screen === 'over', 5);
    const g = (id) => document.getElementById(id).textContent;
    a.over = [cpL, st.tries.join(), g('eT2').slice(0, 40), g('eMain'), g('eStats')];
    P.S.uiLock = 0; document.getElementById('eMain').click();
    a.boost = [P.S.screen, P.run.level, g('upT1'), g('upT2'), P.run.target / t61, P.run.revives];
    P.chooseUpgrade(0); P.S.paused = true;
    a.go = [P.S.screen, P.run.level, st.cp.target / t61, P.storyEase(61)];
    /* and the table after it is paced from the lowered one */
    P.run.story.fl = P.STORY.flat; P.run.story.last = { L: 61, t: P.STORY.aim, boss: false }; T.at(62); T.read();
    a.t62 = P.storyTarget(62) / st.cp.target / P.ECON.INFL; a.flat = P.STORY.flat;
    return a;
  });
  check('a run lost past table 50 goes back to its chapter\'s first table like any other', r.over[0] === 61 && r.over[1] === '0,2,0,0,0,0,1' && /^Chương 7 · Phố Biển Hiệu: dừng ở màn 64/.test(r.over[2]) && r.over[3] === 'THỬ LẠI CHƯƠNG 7' && /màn đầu chương giảm 50%/.test(r.over[4]) && r.boost[0] === 'upgrade' && r.boost[1] === 61 && r.boost[2] === 'TIẾP SỨC' && r.boost[5] >= 3, r);
  check('there it is the table the pacing starts from that is halved, and the screen says so', /Chỉ tiêu màn này giảm thêm 50%; các màn sau tính theo nhịp chơi của bạn\./.test(r.boost[3]) && near(r.boost[4], 0.5) && r.go[0] === 'play' && r.go[1] === 61 && near(r.go[2], 0.5) && r.go[3] === 1 && near(r.t62, r.flat, 0.06), r);

  /* ---------- part two runs on into part three ---------- */
  r = await ev(() => {
    const P = __pb, a = {}, st = P.S.prof.story;
    T.at(100); a.b10 = [T.comicUp(), document.getElementById('cmCap').textContent, P.getLvl().boss.def.name, P.themeIx()]; T.read();
    const o = P.getLvl().boss; P.S.paused = false; P.bossHurt(o, o.hp * 100, { nx: 0, ny: 1 });
    T.until(() => T.comicUp() || P.S.screen === 'upgrade', 20);
    a.pages = []; for (let n = 0; n < 4 && T.comicUp(); n++) { a.pages.push(document.getElementById('cmCap').textContent); P.comicEnd(); }
    a.mid = [P.S.screen, !!P.run.storyWon, st.ch, st.wait, !!P.S.prof.ach.st10];
    P.chooseUpgrade(0); P.S.paused = true;
    if (P.bonus()) { P.getLvl().bonus.t = 0.05; P.S.paused = false; T.until(() => document.getElementById('ovStory').classList.contains('on'), 15); document.getElementById('bStory').click(); }
    a.ch11 = [T.comicUp(), document.getElementById('cmCap').textContent, P.run.level, st.cp.level, P.themeIx(), P.THEMES[P.themeIx()].name]; T.read();
    T.at(110); a.b11 = [T.comicUp(), document.getElementById('cmCap').textContent, P.getLvl().boss.def.name, P.themeIx()]; T.read();
    P.render();
    return a;
  });
  check('the tenth boss has his page, his court and his name', r.b10[0] && r.b10[1] === 'CHƯƠNG 10 · TRÙM: NGÂN HÀNG NUỐT CHỬNG' && r.b10[2] === 'Ngân Hàng Nuốt Chửng' && r.b10[3] === 9, r.b10);
  check('beating him closes part two and nothing else: on to the cards', JSON.stringify(r.pages) === '["CHƯƠNG 10 · HẾT PHẦN 2"]' && JSON.stringify(r.mid) === '["upgrade",false,10,null,true]', [r.pages, r.mid]);
  check('part three opens at the port, on a court of its own, and its first boss is the customs man', r.ch11[0] && r.ch11[1] === 'PHẦN 3 · CHƯƠNG 11 · BẾN CẢNG' && r.ch11[2] === 101 && r.ch11[3] === 101 && r.ch11[4] === 10 && r.ch11[5] === 'Bến Cảng' && r.b11[0] && r.b11[1] === 'CHƯƠNG 11 · TRÙM: LÃO HẢI QUAN' && r.b11[2] === 'Lão Hải Quan' && r.b11[3] === 10, [r.ch11, r.b11]);

  /* ---------- the end of the tale ---------- */
  r = await ev(() => {
    const P = __pb, a = {}, st = P.S.prof.story, K = P.STORY.chapters;
    a.K = K; a.planned = P.STORY.planned;
    T.at(K * 10); a.bK = [T.comicUp(), document.getElementById('cmCap').textContent, P.getLvl().boss.def.name, P.themeIx(), P.CHAPTERS[K - 1].name]; T.read();
    const o = P.getLvl().boss; P.S.paused = false; P.bossHurt(o, o.hp * 100, { nx: 0, ny: 1 });
    T.until(() => T.comicUp(), 20);
    a.pages = []; a.btns = []; for (let n = 0; n < 4 && T.comicUp(); n++) { a.pages.push(document.getElementById('cmCap').textContent); a.btns.push(P.STORY_PAGES[n ? 'end' : 'o' + K].btn); P.comicEnd(); }
    const g = (id) => document.getElementById(id).textContent;
    a.end = [P.S.screen, P.run.storyWon, st.done, st.ch, st.live, st.cp, !!P.S.prof.ach['st' + K], document.getElementById('ovEnd').classList.contains('on'), g('eT1'), g('eMain'), document.getElementById('eAlt').hidden, g('eT2'), g('eStats'), g('eAlt'), st.wait];
    P.S.uiLock = 0; document.getElementById('eMain').click();
    a.menu = [P.S.demo, g('taleSub')];
    P.S.uiLock = 0; P.storyEnter();
    a.card = [document.getElementById('ovStory').classList.contains('on'), g('stTitle'), g('bStory'), g('bStoryAlt'), document.getElementById('bStoryAlt').hidden, g('stBody')];
    P.S.uiLock = 0; document.getElementById('bStoryAlt').click();
    a.sure = [g('stTitle'), g('bStory'), g('bStoryAlt')];
    P.S.uiLock = 0; document.getElementById('bStory').click();
    a.back = [document.getElementById('ovStory').classList.contains('on'), P.S.demo, st.ch, st.done];
    P.renderProf('hs'); a.hs = document.getElementById('pfBody') ? document.getElementById('pfBody').textContent : '';
    return a;
  });
  const K = r.K;
  check('the story is all fifty chapters; its last boss has his page, his court and his name', K === 50 && r.planned === 50 && r.bK[0] && r.bK[1] === 'CHƯƠNG 50 · TRÙM: LÒNG THAM' && r.bK[2] === 'Lòng Tham' && r.bK[3] === K - 1 && r.bK[4] === 'Phòng Gương Vàng', r.bK);
  check('beating him ends the tale: his page, the last page of all, then the result', JSON.stringify(r.pages) === '["CHƯƠNG 50 · HẾT PHẦN 10","HẾT TRUYỆN"]' && JSON.stringify(r.btns) === '["TIẾP","XEM KẾT QUẢ"]' && r.end[0] === 'over' && r.end[1] === 2 && r.end[2] === 1 && r.end[3] === K && r.end[4] === null && r.end[5] === null && r.end[6] === true && r.end[7], r);
  check('the result calls it finished: all fifty chapters, a count of endings, and an offer to start over', r.end[8] === 'PHÁ ĐẢO!' && r.end[9] === 'VỀ MENU' && r.end[10] === false && r.end[13] === 'Chơi lại cốt truyện từ đầu' && /đi hết cả 50 chương của truyện/.test(r.end[11]) && /500 màn, 50 ông trùm/.test(r.end[12]) && /Số lần phá đảo1/.test(r.end[12]), r.end);
  check('no run is kept when there is nothing left to go on to', r.end[14] === null, r.end[14]);
  check('the menu says the tale is done, and a tap offers to tell it again', r.menu[0] && r.menu[1] === 'đã phá đảo · chơi lại từ đầu' && r.card[0] && r.card[1] === 'Đã phá đảo' && r.card[2] === 'ĐÃ HIỂU' && r.card[3] === 'Chơi lại từ màn 1' && r.card[4] === false && /đã qua cả 50 chương của truyện/.test(r.card[5]), [r.menu, r.card]);
  check('starting over is asked once more, and backing out changes nothing', r.sure[0] === 'Chơi lại từ đầu?' && r.sure[1] === 'QUAY LẠI' && r.sure[2] === 'Chơi lại từ màn 1' && JSON.stringify(r.back) === '[false,true,' + K + ',1]', [r.sure, r.back]);
  check('the records say the same', /Đã phá đảo 1 lần/.test(r.hs), r.hs.slice(0, 200));

  /* ---------- chapters that are added later ---------- */
  r = await ev(() => {
    const P = __pb, a = {}, st = P.S.prof.story;
    /* a telling in which the story is five chapters long, as it was; then the other five are written */
    const all = P.STORY.chapters;
    P.STORY.chapters = 5;
    P.storyNew(); T.read();
    a.sub5 = (P.goMenu(), document.getElementById('taleSub').textContent);
    P.S.uiLock = 0; P.storyEnter(); T.read();
    T.at(50, [16, 8, 4, 4, 2, 1]); T.read();
    for (const id of ['xadd', 'pig', 'spin']) P.applyUp(P.UP_BY_ID[id]);
    const tray = T.tray(), cards = P.run.upList.join();
    const o = P.getLvl().boss; P.S.paused = false; P.bossHurt(o, o.hp * 100, { nx: 0, ny: 1 });
    T.until(() => P.S.screen === 'over' || T.comicUp(), 20);
    a.pages = []; for (let n = 0; n < 4 && T.comicUp(); n++) { a.pages.push(document.getElementById('cmCap').textContent); P.comicEnd(); }
    const g = (id) => document.getElementById(id).textContent;
    a.end5 = [P.S.screen, P.run.storyWon, g('eT1'), st.wait && st.wait.level, st.ch];
    a.endTxt = [g('eMain'), document.getElementById('eAlt').hidden, g('eT2'), g('eStats')];
    a.kept = [st.wait && st.wait.tiles.filter(Boolean).map((t) => t.v).join() === tray, st.wait && st.wait.upList.join() === cards, st.wait && st.wait.storyWon === undefined];
    P.S.uiLock = 0; document.getElementById('eMain').click();
    a.menu5 = [P.S.demo, g('taleSub')];
    P.S.uiLock = 0; P.storyEnter();
    a.card5 = [document.getElementById('ovStory').classList.contains('on'), g('stTitle'), g('bStory'), g('bStoryAlt'), document.getElementById('bStoryAlt').hidden, g('stBody')];
    P.S.uiLock = 0; document.getElementById('bStoryAlt').click();
    a.sure5 = [g('stTitle'), g('bStory'), g('bStoryAlt'), !!st.wait];
    P.S.uiLock = 0; document.getElementById('bStory').click();
    a.back5 = [document.getElementById('ovStory').classList.contains('on'), P.S.demo, !!st.wait, st.ch];
    P.renderProf('hs'); a.hs5 = document.getElementById('pfBody') ? document.getElementById('pfBody').textContent : '';
    P.goMenu();
    P.STORY.chapters = all;
    P.renderMenu();
    a.sub = g('taleSub');
    P.S.uiLock = 0; P.storyEnter();
    a.on = [document.getElementById('ovStory').classList.contains('on'), P.S.screen, P.run.level, T.tray() === tray, P.run.upList.join() === cards, st.wait, st.live && st.live.level, g('upT1'), P.story()];
    P.chooseUpgrade(0); P.S.paused = true;
    if (P.bonus()) { P.getLvl().bonus.t = 0.05; P.S.paused = false; T.until(() => document.getElementById('ovStory').classList.contains('on'), 15); document.getElementById('bStory').click(); }
    a.ch6 = [T.comicUp(), document.getElementById('cmCap').textContent, P.run.level, st.ch, st.cp.level, P.run.upList.length - cards.split(',').length]; T.read();
    return a;
  });
  check('a telling that ends at the fifth chapter keeps its run', JSON.stringify(r.pages) === '["CHƯƠNG 5 · HẾT PHẦN 1"]' && JSON.stringify(r.end5) === '["over",1,"CÒN TIẾP…",50,5]' && r.sub5 === 'chơi tiếp · chương 1, màn 1', r);
  check('its result does not call it finished: five chapters of fifty, and no offer to start over', r.endTxt[0] === 'VỀ MENU' && r.endTxt[1] === true && /qua cả 5 chương đang có\. Truyện dài 50 chương/.test(r.endTxt[2]) && /lượt chơi này được giữ nguyên/.test(r.endTxt[2]) && /50 màn, 5 ông trùm/.test(r.endTxt[3]) && !/phá đảo/i.test(r.endTxt[3]), r.endTxt);
  check('the run is kept as it stood, tray and cards, for the chapters still to be written', JSON.stringify(r.kept) === '[true,true,true]', r.kept);
  check('the menu says how far the tale has been taken, and a tap explains instead of starting anything', r.menu5[0] && r.menu5[1] === 'đã qua 5/50 chương · còn tiếp' && r.card5[0] && r.card5[1] === 'Còn tiếp…' && r.card5[2] === 'ĐÃ HIỂU' && r.card5[3] === 'Chơi lại từ màn 1' && r.card5[4] === false && /được giữ nguyên/.test(r.card5[5]), [r.menu5, r.card5]);
  check('starting over is asked twice there, because it gives the kept run up; backing out keeps it', r.sure5[0] === 'Chơi lại từ đầu?' && r.sure5[1] === 'QUAY LẠI' && r.sure5[2] === 'Chơi lại từ màn 1' && r.sure5[3] && JSON.stringify(r.back5) === '[false,true,true,5]', [r.sure5, r.back5]);
  check('the records say the same of it, beside the ending already counted', /Đã phá đảo 1 lần\. Đã qua cả 5 chương đang có trong 50 chương/.test(r.hs5), r.hs5.slice(0, 200));
  check('when more chapters are there, the menu says the next one is open', r.sub === 'chương 6 đã mở · màn 51', r.sub);
  check('and a tap goes straight on: the cards of the table that was won, then chapter six, with the tray and cards that were kept', JSON.stringify(r.on) === '[false,"upgrade",50,true,true,null,50,"HẠ TRÙM · MÀN 50",true]' && r.ch6[0] && r.ch6[1] === 'PHẦN 2 · CHƯƠNG 6 · CÔNG TRƯỜNG THÁP VÀNG' && r.ch6[2] === 51 && r.ch6[3] === 5 && r.ch6[4] === 51 && r.ch6[5] === 1, [r.on, r.ch6]);
  r = await ev(() => {
    const P = __pb, a = {};
    /* a player who finished the story when it was five chapters long: no run was kept then */
    P.goMenu();
    P.S.prof.st.maxBall_story = 4e9;
    P.S.prof.story = P.storyFromSave({ ch: 5, cp: null, live: null, tries: [0, 2, 0, 1, 0], seen: { c1: 1, b5: 1, o5: 1, end: 1 }, done: 1, fails: 3 });
    const st = P.S.prof.story;
    a.read = [st.ch, st.done, st.fails, st.v, st.wait];
    P.renderMenu();
    const g = (id) => document.getElementById(id).textContent;
    a.sub = g('taleSub');
    P.S.uiLock = 0; P.storyEnter();
    a.card = [document.getElementById('ovStory').classList.contains('on'), g('stTitle'), g('bStory'), g('bStoryAlt'), g('stBody')];
    P.S.uiLock = 0; document.getElementById('bStory').click();
    const kit = P.STORY_KITS[5];
    a.kit = [P.S.screen, P.run.level, P.story(), T.tray() === kit.tiles.filter(Boolean).map((t) => t.v).join(), P.run.upList.join() === kit.upList.join(), P.run.revives === kit.revives, P.run.maxBall, P.run.ballPb, P.run.real, st.live && st.live.level, P.run.story.kit, P.run.story.t0 > 1e12];
    a.books = [P.S.prof.st.maxBall_story, P.S.best.level];
    P.chooseUpgrade(0); P.S.paused = true;
    if (P.bonus()) { P.getLvl().bonus.t = 0.05; P.S.paused = false; T.until(() => document.getElementById('ovStory').classList.contains('on'), 15); document.getElementById('bStory').click(); }
    a.ch6 = [T.comicUp(), document.getElementById('cmCap').textContent, P.run.level, st.ch, st.cp.level, st.done, P.themeIx()]; T.read();
    P.ballSave(); a.ball = P.S.prof.st.maxBall_story;
    /* the other way on: the whole tale again */
    P.goMenu();
    P.S.prof.story = P.storyFromSave({ ch: 5, done: 2 });
    P.S.uiLock = 0; P.storyEnter(); P.S.uiLock = 0; document.getElementById('bStoryAlt').click();
    a.again = [T.comicUp(), document.getElementById('cmCap').textContent, P.run.level, P.S.prof.story.ch, P.run.upList.length]; T.read();
    a.kitFile = [Object.keys(P.STORY_KITS).join(), kit.level, kit.maxBall, kit.rid === undefined, kit.story.kit, kit.earned >= kit.target, kit.upList.length >= 30, kit.tiles.filter(Boolean).length >= 4];
    return a;
  });
  check('a save from the five-chapter story is read as five chapters cleared, not as the story finished', JSON.stringify(r.read) === '[5,0,3,2,null]' && r.sub === 'chương 6 đã mở · màn 51', [r.read, r.sub]);
  check('with no run of their own kept, the player is offered a sample line-up or the tale from its start', r.card[0] && r.card[1] === 'Chương 6 đã mở' && r.card[2] === 'VÀO MÀN 51' && r.card[3] === 'Chơi lại từ màn 1' && /đội hình mẫu/.test(r.card[4]) && /không còn được lưu/.test(r.card[4]), r.card);
  check('the sample line-up is a run with the fifth boss down: its tray, cards and extra periods, and none of its records', JSON.stringify(r.kit) === '["upgrade",50,true,true,true,true,0,4000000000,true,50,5,true]' && JSON.stringify(r.books) === '[4000000000,' + r.books[1] + ']' && JSON.stringify(r.kitFile) === '["5",50,0,true,5,true,true,true]', [r.kit, r.books, r.kitFile]);
  check('it goes on into chapter six, and the player\'s own best ball stands until they beat it', r.ch6[0] && r.ch6[1] === 'PHẦN 2 · CHƯƠNG 6 · CÔNG TRƯỜNG THÁP VÀNG' && r.ch6[2] === 51 && r.ch6[3] === 5 && r.ch6[4] === 51 && r.ch6[5] === 0 && r.ch6[6] === 5 && r.ball === 4e9, [r.ch6, r.ball]);
  check('the other choice starts the tale from its first page with nothing carried over', r.again[0] && r.again[1] === 'MỞ ĐẦU · PHỐ RỔ' && r.again[2] === 1 && r.again[3] === 0 && r.again[4] === 0, r.again);

  /* ---------- cards without a limit get one in the story ---------- */
  r = await ev(() => {
    const P = __pb, a = {};
    T.at(57); T.read();
    const has = (id) => { let n = 0; for (let i = 0; i < 300; i++) if (P.rollOffer(3, false).some((u) => u.id === id)) n++; return n; };
    a.before = ['tier', 'addUp', 'hoopMul'].map(has);
    P.run.up.tier = P.STORY.pick.tier; P.run.up.addUp = P.STORY.pick.addUp - 1; P.run.up.hoopMul = P.STORY.pick.hoopMul;
    a.after = ['tier', 'addUp', 'hoopMul'].map(has);
    const st = P.run.story; delete P.run.story; a.endless = ['tier', 'hoopMul'].map(has); P.run.story = st;
    /* nothing left to offer at all: money instead, and on with the game */
    const keep = P.UPS.splice(0), m0 = P.run.money, L0 = P.run.level;
    P.run.earned = P.run.target; P.S.paused = false; P.openUpgrade();
    a.empty = [P.S.screen, P.run.level - L0 + (P.bonus() ? 1 : 0), P.run.money > m0, P.S.banner && P.S.banner.a, P.S.offer, P.S.banner && P.S.banner.b];
    keep.forEach((u) => P.UPS.push(u));
    if (P.bonus()) { P.getLvl().bonus.t = 0.05; T.until(() => document.getElementById('ovStory').classList.contains('on'), 15); document.getElementById('bStory').click(); }
    P.S.paused = true; T.read();
    /* an offer of fewer than three */
    const keep2 = P.UPS.splice(2); P.run.earned = P.run.target; P.openUpgrade();
    a.two = [P.S.screen, P.S.offer.length, [0, 1, 2].map((i) => { const e = document.getElementById('card' + i); return !!e && !e.hidden && e.offsetParent !== null; }).join()];
    keep2.forEach((u) => P.UPS.push(u));
    P.chooseUpgrade(0); P.S.paused = true; T.read();
    return a;
  });
  check('the three cards that can be taken without end are offered in the story only up to 100 times each', r.before.every((n) => n > 0) && r.after[0] === 0 && r.after[1] > 0 && r.after[2] === 0 && r.endless.every((n) => n > 0), r);
  check('a run that has every card gets money for the card it cannot choose, and the game goes on', r.empty[0] === 'play' && r.empty[1] === 1 && r.empty[2] === true && r.empty[3] === 'HẾT THẺ' && r.empty[4] === null && /nhận \$\S+ thay cho thẻ/.test(r.empty[5]), r.empty);
  check('an offer of two cards shows two', r.two[0] === 'upgrade' && r.two[1] === 2 && r.two[2] === 'true,true,false', r.two);

  /* ---------- chapters two to five keep pace too, but only upwards ---------- */
  r = await ev(() => {
    const P = __pb, a = {}, ST = P.STORY, E = P.ECON, st = P.S.prof.story;
    P.goMenu(); P.S.uiLock = 0; P.storyNew(); T.read();
    delete P.S.prof.tut.pace;
    const curve = (L) => { let t = E.T1; for (let i = 2; i <= L; i++) t *= E.INFL * (E.D + E.bump * Math.pow(E.bumpK, i - 2) + ST.creep * Math.min(i - 2, ST.cap)); return t; };
    const q = () => P.run.story;
    /* table L is cleared in t seconds, and the next one is laid */
    const step = (L, t, boss) => { q().last = { L, t, boss: !!boss }; T.at(L + 1); T.read(); return q().up.k; };
    a.aims = [P.storyAim(11), P.storyAim(50), P.storyAim(51), +P.storyAim(30).toFixed(2)];
    /* chapter one, however fast */
    T.at(5); T.read(); a.ch1 = [step(5, 2), P.storyTarget(6) / curve(6), P.storyPaceNote()];
    /* table 11 in six seconds */
    T.at(11); T.read(); a.t11 = [q().up.k, P.S.banner.b];
    a.t12 = [step(11, 6), Math.pow(15 / 6, ST.beta), P.storyTarget(12) / curve(12), q().up.d, P.S.banner.b, P.run.target / P.storyTarget(12), P.S.prof.tut.pace];
    /* ...and table 12 at just the pace of the story: nothing changes */
    a.t13 = [step(12, P.storyAim(12)) / a.t12[0], q().up.d, P.S.banner.b];
    /* however fast, a target goes up by so much at once and no more; a boss's table says nothing about the pace */
    T.at(29); T.read(); a.cap = [step(29, 1), ST.fmax, P.getLvl().bossLv === true];
    a.boss = [step(30, 2, true), q().up.d, P.storyPaceNote()];
    /* slower than the pace: back down, by half at most, and never under the written curve */
    a.down = [step(31, 60) / a.boss[0], Math.pow(P.storyAim(31) / 60, ST.beta), q().up.d, P.storyPaceNote()];
    a.floor = [step(32, 82.5), P.storyTarget(33) / curve(33), step(33, 200)];
    /* a lost run goes back to the chapter's first table as it was, with what its pace had made of it */
    T.at(19); T.read(); step(19, 3); a.k21 = step(20, 4, true); a.cp = [st.cp.level, st.cp.story.up.k];
    a.k22 = step(21, 6);
    P.run.revives = 0; P.run.timeLeft = 0.05; P.run.clockOn = true; P.S.paused = false; T.until(() => P.S.screen === 'over', 5);
    P.S.uiLock = 0; document.getElementById('eMain').click();
    a.retry = [P.run.level, q().up.k, P.run.target / (curve(21) * a.k21 * ST.ease), P.storyEase(21)];
    P.chooseUpgrade(0); P.S.paused = true; T.read();
    /* the paced part takes over from where the pace had put the last table */
    T.at(49); T.read(); a.k50 = step(49, 4);
    q().last = { L: 50, t: 9, boss: true }; T.at(51); T.read();
    a.hand = [P.storyTarget(51) / (curve(50) * a.k50 * E.INFL * ST.flat), q().tg.L];
    return a;
  });
  check('the story expects a table of chapter two to take 15 seconds and the last of chapter five 35; past that, 46', JSON.stringify(r.aims) === '[15,35,46,' + (15 + 19 * 20 / 39).toFixed(2) * 1 + ']', r.aims);
  check('chapter one is not paced, however fast its tables go', r.ch1[0] === 1 && near(r.ch1[1], 1, 1e-9) && r.ch1[2] === '', r.ch1);
  check('a table of chapter two cleared in six seconds puts the next target well above the written curve, and the banner says why', r.t11[0] === 1 && !/qua nhanh/.test(r.t11[1]) && near(r.t12[0], r.t12[1], 1e-9) && r.t12[0] > 2 && near(r.t12[2], r.t12[0], 1e-9) && r.t12[3] === 1 && /chỉ tiêu \$\S+ \(tăng vì bạn qua nhanh\)$/.test(r.t12[4]) && near(r.t12[5], 1, 0.06) && r.t12[6] === 1, r);
  check('a table cleared at the pace of the story changes nothing', near(r.t13[0], 1, 1e-9) && r.t13[1] === 0 && !/qua nhanh/.test(r.t13[2]), r.t13);
  check('a target goes up by two and a half times at once and no more, and a boss\'s table does not count', r.cap[0] === r.cap[1] && r.cap[2] === true && r.boss[0] === r.cap[0] && r.boss[1] === 0 && r.boss[2] === '', [r.cap, r.boss]);
  check('a slow table brings it back down, and never under the written curve', near(r.down[0], r.down[1], 1e-9) && r.down[0] < 0.52 && r.down[2] === -1 && r.down[3] === '' && r.floor[0] === 1 && near(r.floor[1], 1, 1e-9) && r.floor[2] === 1, [r.down, r.floor]);
  check('a lost run goes back to its chapter\'s first table with the pace it had there, and the usual help', r.k21 === 2.5 && JSON.stringify(r.cp) === '[21,2.5]' && r.k22 > 6 && r.retry[0] === 21 && r.retry[1] === 2.5 && near(r.retry[2], 1, 0.06) && r.retry[3] === 0.5, r);
  check('the paced part takes over from the target the pace had made of table 50', r.k50 === 2.5 && near(r.hand[0], 1, 1e-9) && r.hand[1] === 51, r);

  /* ---------- the endless mode is what the timed mode was ---------- */
  await ev(() => { __pb.goMenu(); }); await page.waitForTimeout(300);
  await tapEl('#bPlay'); await page.waitForTimeout(400);
  r = await ev(() => { const P = __pb; P.S.paused = true; const a = [P.run.mode, P.story(), P.recMode(), P.run.level, P.targetFor(20), P.targetFor(40)]; T.at(5); a.push(P.S.best.level, !!P.S.prof.ach.n5, P.hsList('normal').length); P.goMenu(); a.push(document.getElementById('playSub').textContent, document.getElementById('mBest').textContent); return a; });
  check('the endless mode starts from its button and keeps the books the timed mode kept', r[0] === 'normal' && r[1] === false && r[2] === 'normal' && r[3] === 1 && r[6] === 5 && r[7] === true && r[8] === 1 && r[9] === 'VÔ TẬN · kỷ lục: màn 5' && /Vô tận màn 5/.test(r[10]), r);

  /* ---------- the looks of the court ---------- */
  r = await ev(() => {
    const P = __pb, a = {};
    a.names = P.THEMES.map((t) => t.name).join('|'); a.chapters = P.CHAPTERS.map((c) => c.name).join('|');
    a.demo = (P.goMenu(), P.themeIx());
    const at = (mode, L) => { P.startGame(mode); P.S.paused = true; P.run.level = L - 1; P.startLevel(L); P.S.paused = true; T.read(); const i = P.themeIx(); P.render(); return i; };
    a.endless = [1, 10, 11, 20, 21, 35, 41, 50, 51, 61, 75, 88, 99, 101, 115, 200, 201, 215, 500, 501, 515].map((L) => at('normal', L));
    P.S.joyFree = true; a.joy = [1, 11, 25, 51, 100, 101, 201, 499, 501].map((L) => at('joy', L)); P.S.joyFree = false;
    a.ids = P.THEMES.map((t) => t.id).join(); a.floors = new Set(P.THEMES.map((t) => t.floor)).size;
    P.startGame('boss'); P.S.paused = true; a.arena = P.themeIx(); P.render();
    P.goMenu();
    return a;
  });
  check('there is a court for every chapter, named for it, each with a floor of its own', r.names === r.chapters && r.names.split('|').length === 50 && /^Phố Rổ\|Sở Thuế\|/.test(r.names) && /\|Tháp Ngân Hàng\|Bến Cảng\|/.test(r.names) && /\|Mỏ Vàng Không Đáy\|Sân Bay Hạng Nhất\|/.test(r.names) && /\|Hội Giữ Tiền\|Phòng Gương Vàng$/.test(r.names) && /^street,office,floor,alley,palace,site,neon,casino,bazaar,bank,port,float,isle,light,deck,gas,camel,gems,mirage,mine,airport,/.test(r.ids) && /,mintgate,engrave,zeros,club,mirror$/.test(r.ids) && new Set(r.ids.split(',')).size === 50 && r.floors === 50, r);
  check('the endless mode moves to the next court every ten levels and comes round after the last', JSON.stringify(r.endless) === '[0,0,1,1,2,3,4,4,5,6,7,8,9,10,11,19,20,21,49,0,1]', r.endless);
  check('so does the joy mode; the menu\'s table and Đấu Trùm keep the first', JSON.stringify(r.joy) === '[0,1,2,5,9,10,20,49,0]' && r.demo === 0 && r.arena === 0, r);

  /* ---------- every page of the tale ---------- */
  r = await ev(() => {
    const P = __pb, out = { keys: Object.keys(P.STORY_PAGES).join(), bad: [], n: 0, blank: [], long: [] };
    for (const key of Object.keys(P.STORY_PAGES)) {
      const ps = P.STORY_PAGES[key];
      if (!ps.cap || !ps.btn) out.bad.push(key + ':heading');
      ps.forEach((p, i) => {
        out.n++;
        const cv = document.createElement('canvas'); cv.width = P.CM.w; cv.height = p.h || P.CM.h;
        const c = cv.getContext('2d');
        try { P.drawPanel(c, p); } catch (e) { out.bad.push(key + i + ':' + e.message); }
        const d = c.getImageData(0, 0, cv.width, cv.height).data; let ink = 0; for (let k = 3; k < d.length; k += 400) if (d[k] > 0) ink++;
        if (ink < 100) out.blank.push(key + i);
        if (!P.panelText(p)) out.blank.push(key + i + ':no words');
        for (const it of p.it) if ((it[0] === 'say' || it[0] === 'shout' || it[0] === 'think') && it[4].length > 62) out.long.push(key + i);
      });
    }
    return out;
  });
  { const keys = r.keys.split(','), want = ['end']; for (let k = 1; k <= 50; k++) want.push('c' + k, 'b' + k, 'o' + k);
    check('the tale has its pages: a chapter opening, a boss stepping in and a boss beaten for each of fifty chapters, and an ending; no «to be continued» any more', keys.length === want.length && want.every((k) => keys.indexOf(k) >= 0) && r.n >= 360 && !r.bad.length && !r.blank.length && !r.long.length, r); }
  check('every panel draws, says something, and keeps its balloons short', r.bad.length === 0 && r.blank.length === 0 && r.long.length === 0, r);

  /* ---------- a save that is not what it should be ---------- */
  r = await ev(() => { const P = __pb; return [P.storyFromSave(null), P.storyFromSave({ ch: 99, cp: 'x', live: { m: {}, tiles: [], story: {}, level: 3 }, tries: [1, 'a', -4], seen: [1], done: -2, owed: 7 }), P.storyFromSave(7)].map((b) => [b.ch, b.cp, b.live && b.live.level, b.tries.join(), JSON.stringify(b.seen), b.done, b.owed || 0]); });
  check('a story read from a damaged save is put right instead of trusted', JSON.stringify(r[0]) === '[0,null,null,"0,0,0,0,0","{}",0,0]' && JSON.stringify(r[1]) === '[50,null,3,"1,0,0,0,0","{}",0,1]' && JSON.stringify(r[2]) === JSON.stringify(r[0]), r);
  r = await ev(() => { const P = __pb; return [P.storyFromSave({ v: 2, ch: 20, done: 3, wait: { m: {}, tiles: [], story: {}, level: 100 }, tries: [0, 0, 0, 0, 0, 0, 0, 0, 0, 4] }), P.storyFromSave({ ch: 5, done: 3 })].map((b) => [b.v, b.ch, b.done, b.wait && b.wait.level, b.tries.join()]); });
  check('a save of the long story keeps its count of endings and its kept run; one of the short story does not count as an ending', JSON.stringify(r[0]) === '[2,20,3,100,"0,0,0,0,0,0,0,0,0,4"]' && JSON.stringify(r[1]) === '[2,5,0,null,"0,0,0,0,0"]', r);

  /* ---------- it all draws ---------- */
  r = await ev(() => {
    const P = __pb, out = [];
    P.storyNew(); T.read();
    for (const L of [3, 14, 27, 38, 49, 50, 51, 55, 60, 66, 77, 80, 88, 90, 99, 100, 101, 110, 126, 133, 150, 155, 164, 179, 188, 200, 201, 250, 263, 300, 318, 350, 372, 400, 427, 450, 481, 499, 500]) {
      try {
        T.at(L); T.read(); P.S.paused = false;
        for (let i = 0; i < P.run.tiles.length; i++) if (P.run.tiles[i] && P.inPlay() < P.run.m.maxBalls) P.launchTile(i);
        T.step(1.5); P.render(); out.push(L + ':' + P.themeIx());
      } catch (e) { out.push(L + ':' + e.message); }
    }
    P.S.paused = true; P.goMenu(); P.renderMenu();
    return out;
  });
  check('tables of every chapter draw, each on its chapter\'s court', JSON.stringify(r) === '["3:0","14:1","27:2","38:3","49:4","50:4","51:5","55:5","60:5","66:6","77:7","80:7","88:8","90:8","99:9","100:9","101:10","110:10","126:12","133:13","150:14","155:15","164:16","179:17","188:18","200:19","201:20","250:24","263:26","300:29","318:31","350:34","372:37","400:39","427:42","450:44","481:48","499:49","500:49"]', r);

  /* ---------- a bot plays the whole story ---------- */
  r = await ev(() => {
    const P = __pb, before = JSON.stringify([P.S.prof.story.ch, P.S.prof.story.done, !!P.S.prof.story.wait, P.S.prof.st.maxBall_story]);
    const res = P.simRun({ story: true, maxTime: 900 });
    const late = res.levels.filter((l) => l.L > 50 && l.L % 10 !== 0).map((l) => l.t), mean = late.reduce((x, y) => x + y, 0) / late.length;
    return { won: res.won, level: res.level, lost: res.lost, stall: res.stall ? res.stall.L : 0, kills: P.run.bossKills, real: P.run.real, same: JSON.stringify([P.S.prof.story.ch, P.S.prof.story.done, !!P.S.prof.story.wait, P.S.prof.st.maxBall_story]) === before,
      mean: Math.round(mean), cards: P.run.upList.length, picks: [P.cnt('tier'), P.cnt('addUp'), P.cnt('hoopMul')], big: Math.max(P.run.maxBall, P.run.target), sim: [P.S.simStory.ch, !!P.S.simStory.wait, P.S.simStory.done] };
  });
  check('a bot plays the story from its first table to the end of the fiftieth chapter', r.won === true && r.level === 500 && r.stall === 0 && r.lost.length <= 20, r);
  check('past table 50 its tables take most of the clock without running it out, whatever its run is like', r.mean >= 30 && r.mean <= 57, r.mean);
  check('its numbers stay far inside what a number can hold, and the endless cards inside their limit', r.big <= 1e290 && r.picks.every((n) => n <= 100) && r.cards >= 480, [r.big, r.picks, r.cards]);
  check('its ending is counted in its own story, and nothing of it is written into the player\'s', r.real === false && r.same && JSON.stringify(r.sim) === '[50,false,1]', r);
  check('no page errors', errors.length === 0, errors);
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  await browser.close(); server.close();
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error('TEST FAILED', String(e).slice(0, 1200)); process.exit(1); });
