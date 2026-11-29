/* Checks for the story mode, its comic, the courts' looks and the renamed endless mode.  node story.cjs */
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
  await helpers();

  /* ---------- the menu ---------- */
  let r = await ev(() => { const g = (id) => document.getElementById(id); return [g('bTale').textContent, g('bPlay').textContent, !!g('bJoy'), !!g('bBoss'), g('bTale').querySelector('.new').textContent, document.querySelectorAll('#ovMenu .modes .btn').length]; });
  check('the menu offers four modes: the story (marked new), the endless mode, the joy mode and Đấu Trùm', /^MỚICỐT TRUYỆN5 chương · 50 màn$/.test(r[0]) && /^VÔ TẬNtính giờ, chơi tới khi thua$/.test(r[1]) && r[2] && r[3] && r[4] === 'MỚI' && r[5] === 4, r);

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
    return a;
  });
  check('each table that starts is remembered, and the chapter\'s first table is kept apart', JSON.stringify(r.live7) === '[7,1,0]' && JSON.stringify(r.live9) === '[9,1]', r);
  check('leaving for the menu keeps the table: the button says so', /^chơi tiếp · chương 1, màn 9$/.test(r.menu[0]) && r.menu[1] === true && r.menu[2] === true, r.menu);
  check('and coming back goes on from the start of that table, tray and cards as they were', JSON.stringify(r.back) === '[9,true,true,true,0,"play",true]', r.back);
  await page.reload(); await page.waitForTimeout(500); await helpers();
  r = await ev(() => { const P = __pb, st = P.S.prof.story; const a = [document.getElementById('taleSub').textContent, st.live && st.live.level, st.cp && st.cp.level]; P.S.uiLock = 0; P.storyEnter(); P.S.paused = true; a.push(P.run.level, P.story(), P.run.tiles.filter(Boolean).length); return a; });
  check('the same after the game has been closed and opened again', /chương 1, màn 9/.test(r[0]) && r[1] === 9 && r[2] === 1 && r[3] === 9 && r[4] === true && r[5] === 5, r);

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
  check('a lost run that is left for the menu gets its new try, card and all, when the player comes back', r.tries === '0,2,0,0,0' && r.menu[0] && /chương 2\/5 · Sở Thuế/.test(r.menu[1]) && r.menu[2] === 1 && r.in[0] === 'upgrade' && r.in[1] === 'TIẾP SỨC' && r.in[2] === 11 && r.in[3] === 0.25 && r.then[0] === 'play' && r.then[1] === 11 && r.then[2] === 0, r);
  r = await ev(() => {
    const P = __pb; P.S.paused = true; T.at(13); T.read(); P.run.revives = 1; P.run.timeLeft = 0.05; P.run.clockOn = true; P.S.paused = false;
    T.until(() => P.S.screen === 'revive' || P.S.screen === 'over', 5);
    const a = [P.S.screen, document.getElementById('eMain').textContent]; P.S.uiLock = 0; document.getElementById('eMain').click(); a.push(P.S.screen, P.run.level, P.run.timeLeft, P.S.prof.story.tries.join()); P.S.paused = true; return a;
  });
  check('an extra period works here as it does in the endless mode', r[0] === 'revive' && r[1] === 'HIỆP PHỤ' && r[2] === 'play' && r[3] === 13 && r[4] === 45 && r[5] === '0,2,0,0,0', r);

  /* ---------- the end of the tale ---------- */
  r = await ev(() => {
    const P = __pb, a = {}, st = P.S.prof.story;
    T.at(30); T.read(); let o = P.getLvl().boss; a.b3 = o.def.name; P.S.paused = false; P.bossHurt(o, o.hp * 100, { nx: 0, ny: 1 }); T.until(() => T.comicUp() || P.S.screen === 'upgrade', 20); T.read();
    a.clean = [!!P.S.prof.ach.st3, !!P.S.prof.ach.stClean, st.tries.join()];
    P.chooseUpgrade(0); P.S.paused = true;
    T.at(50); a.b5 = [T.comicUp(), document.getElementById('cmCap').textContent, P.getLvl().boss.def.name, P.themeIx()]; T.read();
    o = P.getLvl().boss; P.S.paused = false; P.bossHurt(o, o.hp * 100, { nx: 0, ny: 1 });
    T.until(() => T.comicUp(), 20);
    a.pages = []; for (let n = 0; n < 4 && T.comicUp(); n++) { a.pages.push(document.getElementById('cmCap').textContent); P.comicEnd(); }
    const g = (id) => document.getElementById(id).textContent;
    a.end = [P.S.screen, !!P.run.storyWon, st.done, st.ch, st.live, st.cp, !!P.S.prof.ach.st5, !!P.S.prof.ach.stFlawless, document.getElementById('ovEnd').classList.contains('on'), g('eT1'), g('eMain'), g('eAlt'), g('eStats')];
    P.S.uiLock = 0; document.getElementById('eMain').click();
    a.menu = [P.S.demo, document.getElementById('taleSub').textContent];
    P.renderProf('hs'); a.hs = document.getElementById('pfBody') ? document.getElementById('pfBody').textContent.slice(0, 60) : '';
    return a;
  });
  check('a chapter from the third on that is cleared without a lost run earns «Một mạch»', r.b3 === 'Cá Mập Chứng Khoán' && JSON.stringify(r.clean) === '[true,true,"0,2,0,0,0"]', r);
  check('the fifth boss has his page, his court and his name', r.b5[0] && r.b5[1] === 'CHƯƠNG 5 · TRÙM CUỐI: VUA LẠM PHÁT' && r.b5[2] === 'Vua Lạm Phát' && r.b5[3] === 4, r.b5);
  check('beating him ends the tale: his page, then the last page, then the result', JSON.stringify(r.pages) === '["CHƯƠNG 5 · XONG","HẾT TRUYỆN"]' && r.end[0] === 'over' && r.end[1] && r.end[2] === 1 && r.end[3] === 5 && r.end[4] === null && r.end[5] === null && r.end[8], r);
  check('the story is finished on the books: its achievement, but not the one for never losing a run', r.end[6] === true && r.end[7] === false && r.end[9] === 'PHÁ ĐẢO!' && r.end[10] === 'VỀ MENU' && r.end[11] === 'Chơi lại cốt truyện từ đầu' && /50 màn, 5 ông trùm/.test(r.end[12]) && /Số lần phải chơi lại chương2/.test(r.end[12]), r.end);
  check('the menu says it is done and offers it again', r.menu[0] && r.menu[1] === 'đã phá đảo · chơi lại từ đầu', r.menu);
  r = await ev(() => { const P = __pb, st = P.S.prof.story; P.S.uiLock = 0; P.storyEnter(); const a = [T.comicUp(), document.getElementById('cmCap').textContent, P.run.level, st.ch, st.done, st.fails, st.tries.join(), P.run.tiles.filter(Boolean).length, P.run.upList.length]; T.read(); return a; });
  check('told again, it starts from its first page and its first table, with nothing carried over but the count of times it was finished', r[0] && r[1] === 'MỞ ĐẦU · PHỐ RỔ' && r[2] === 1 && r[3] === 0 && r[4] === 1 && r[5] === 0 && r[6] === '0,0,0,0,0' && r[7] === 3 && r[8] === 0, r);

  /* ---------- the endless mode is what the timed mode was ---------- */
  await ev(() => { __pb.goMenu(); }); await page.waitForTimeout(300);
  await tapEl('#bPlay'); await page.waitForTimeout(400);
  r = await ev(() => { const P = __pb; P.S.paused = true; const a = [P.run.mode, P.story(), P.recMode(), P.run.level, P.targetFor(20), P.targetFor(40)]; T.at(5); a.push(P.S.best.level, !!P.S.prof.ach.n5, P.hsList('normal').length); P.goMenu(); a.push(document.getElementById('playSub').textContent, document.getElementById('mBest').textContent); return a; });
  check('the endless mode starts from its button and keeps the books the timed mode kept', r[0] === 'normal' && r[1] === false && r[2] === 'normal' && r[3] === 1 && r[6] === 5 && r[7] === true && r[8] === 1 && r[9] === 'kỷ lục: màn 5' && /Vô tận màn 5/.test(r[10]), r);

  /* ---------- the looks of the court ---------- */
  r = await ev(() => {
    const P = __pb, a = {};
    a.names = P.THEMES.map((t) => t.name).join('|'); a.chapters = P.CHAPTERS.map((c) => c.name).join('|');
    a.demo = (P.goMenu(), P.themeIx());
    const at = (mode, L) => { P.startGame(mode); P.S.paused = true; P.run.level = L - 1; P.startLevel(L); P.S.paused = true; T.read(); const i = P.themeIx(); P.render(); return i; };
    a.endless = [1, 10, 11, 20, 21, 35, 41, 50, 51, 61].map((L) => at('normal', L));
    P.S.joyFree = true; a.joy = [1, 11, 25, 51].map((L) => at('joy', L)); P.S.joyFree = false;
    P.startGame('boss'); P.S.paused = true; a.arena = P.themeIx(); P.render();
    P.goMenu();
    return a;
  });
  check('there are five courts, named for the five chapters', r.names === r.chapters && r.names === 'Phố Rổ|Sở Thuế|Sàn Chứng Khoán|Ngõ Cầm Đồ|Cung điện Lạm Phát', r);
  check('the endless mode moves to the next court every ten levels and comes round after the fifth', JSON.stringify(r.endless) === '[0,0,1,1,2,3,4,4,0,1]', r.endless);
  check('so does the joy mode; the menu\'s table and Đấu Trùm keep the first', JSON.stringify(r.joy) === '[0,1,2,0]' && r.demo === 0 && r.arena === 0, r);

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
  check('the tale has its sixteen sets of pages: a chapter opening, a boss stepping in and a boss beaten for each chapter, and an ending', r.keys === 'c1,b1,o1,c2,b2,o2,c3,b3,o3,c4,b4,o4,c5,b5,o5,end' && r.n >= 38, r);
  check('every panel draws, says something, and keeps its balloons short', r.bad.length === 0 && r.blank.length === 0 && r.long.length === 0, r);

  /* ---------- a save that is not what it should be ---------- */
  r = await ev(() => { const P = __pb; return [P.storyFromSave(null), P.storyFromSave({ ch: 99, cp: 'x', live: { m: {}, tiles: [], story: {}, level: 3 }, tries: [1, 'a', -4], seen: [1], done: -2, owed: 7 }), P.storyFromSave(7)].map((b) => [b.ch, b.cp, b.live && b.live.level, b.tries.join(), JSON.stringify(b.seen), b.done, b.owed || 0]); });
  check('a story read from a damaged save is put right instead of trusted', JSON.stringify(r[0]) === '[0,null,null,"0,0,0,0,0","{}",0,0]' && JSON.stringify(r[1]) === '[5,null,3,"1,0,0,0,0","{}",0,1]' && JSON.stringify(r[2]) === JSON.stringify(r[0]), r);

  /* ---------- it all draws ---------- */
  r = await ev(() => {
    const P = __pb, out = [];
    P.storyNew(); T.read();
    for (const L of [3, 14, 27, 38, 49, 50]) {
      try {
        T.at(L); T.read(); P.S.paused = false;
        for (let i = 0; i < P.run.tiles.length; i++) if (P.run.tiles[i] && P.inPlay() < P.run.m.maxBalls) P.launchTile(i);
        T.step(1.5); P.render(); out.push(L + ':' + P.themeIx());
      } catch (e) { out.push(L + ':' + e.message); }
    }
    P.S.paused = true; P.goMenu(); P.renderMenu();
    return out;
  });
  check('tables of every chapter draw, each on its chapter\'s court', JSON.stringify(r) === '["3:0","14:1","27:2","38:3","49:4","50:4"]', r);

  /* ---------- a bot plays the whole story ---------- */
  r = await ev(() => { const P = __pb, res = P.simRun({ story: true, maxTime: 900 }); return { won: res.won, level: res.level, lost: res.lost, stall: res.stall ? res.stall.L : 0, kills: P.run.bossKills, real: P.run.real, prof: [P.S.prof.story.ch, P.S.prof.story.done] }; });
  check('a bot plays the story from its first table to the end of the fifth chapter', r.won === true && r.level === 50 && r.stall === 0 && r.lost.length <= 12, r);
  check('and nothing a bot does there is written into the player\'s story', r.real === false && JSON.stringify(r.prof) === '[0,1]', r);
  check('no page errors', errors.length === 0, errors);
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  await browser.close(); server.close();
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error('TEST FAILED', String(e).slice(0, 1200)); process.exit(1); });
