/* Checks for the joy mode as it stands beside the timed one: it starts from one ball, has the same bonus tables and
   boss levels, and lays the cards' pieces by the same rule. (That it opens at a rank is checked in input.cjs.)
   node joymode.cjs */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const server = http.createServer((req, res) => {
  fs.readFile(path.join(ROOT, decodeURIComponent(req.url.split('?')[0])), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); res.end(d); });
});
let pass = 0, fail = 0;
function check(name, ok, info) { if (ok) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name + ' -> ' + JSON.stringify(info)); } }
(async () => {
  const PORT = +(process.env.PORT || 8804);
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
      wipe() {
        P.S.prof.ach = {}; P.S.prof.st = {}; P.S.prof.hs = { normal: [], joy: [] };
        P.S.prof.tut = { bonus: 1, bossLv: 1, bossLv2: 1, bossJoy: 1, lob: 1, buy: 9, merge: 9, sell: 9, clutch: 9, fold: 9, stack: 9, pegStack: 9, chip: 9, chip2: 9 };
      },
      /* a joy run standing at the start of level L with this tray (in units of the level before) and these cards */
      begin(L, tiles, cards, mode) {
        P.startGame(mode || 'joy');
        P.S.paused = true;
        const run = P.run;
        run.level = L - 1; run.tiles.fill(null);
        (tiles || [8, 4, 4, 2, 1]).forEach((k) => P.addTile(k * P.unit(L - 1)));
        for (const id in cards || {}) for (let i = 0; i < cards[id]; i++) P.applyUp(P.UP_BY_ID[id]);
        run.money = 0;
        P.startLevel(L);
        P.S.paused = true;
        return run;
      },
      step(sec) { for (let t = 0; t < sec; t += 4 * P.STEP) { for (let k = 0; k < 4; k++) P.tick(P.STEP); P.updateGame(4 * P.STEP, 4 * P.STEP); } },
      until(fn, max) { let t = 0; while (!fn() && t < (max || 60)) { this.step(0.1); t += 0.1; } return t; },
      /* win the level at once and take the first card */
      next() { P.bank(P.run.target, 200, 300); this.until(() => P.S.screen === 'upgrade', 20); P.chooseUpgrade(0); P.S.paused = true; },
      story() { const o = document.getElementById('ovStory'); let n = 0; while (o.classList.contains('on') && n++ < 6) document.getElementById('bStory').click(); P.S.paused = true; },
    };
    T.wipe();
  });

  /* ---------- the start ---------- */
  let r = await ev(() => {
    const P = __pb, a = {};
    P.startGame('joy'); P.S.paused = true; a.joy = [P.run.tiles.filter(Boolean).length, P.run.tiles.find(Boolean).v, P.run.level];
    P.startGame('normal'); P.S.paused = true; a.normal = P.run.tiles.filter(Boolean).length;
    return a;
  });
  check('a joy run starts from one ball worth 1; the timed mode still starts with three', JSON.stringify(r.joy) === '[1,1,1]' && r.normal === 3, r);

  /* ---------- the same cards, laid by the same rule ---------- */
  r = await ev(() => {
    const P = __pb, a = {};
    T.begin(6);
    a.pool = ['buyUp', 'xadd', 'pegs', 'toy', 'clash'].map((id) => { const u = P.UP_BY_ID[id]; return !u.ok || !!u.ok(); });
    a.out = ['time', 'bonus', 'revive', 'maxb', 'cool', 'net', 'insure', 'lowG', 'auto', 'ghost'].filter((id) => { const u = P.UP_BY_ID[id]; return !u.ok || !!u.ok(); });
    a.desc = [P.upDesc(P.UP_BY_ID.xadd), P.upDesc(P.UP_BY_ID.pegs)];
    const v0 = P.buyVal(); P.applyUp(P.UP_BY_ID.buyUp); a.buy = P.buyVal() / v0;
    /* a crowded build: nothing the cards add that a ball bounces off stands in the lower table, and nothing is left out */
    T.begin(1, [1], { xadd: 3, xmul: 2, pig: 2, pegs: 2, spin: 1, dup: 1, cannon: 1 });
    a.low = []; a.miss = 0; a.folds = 0;
    for (let L = 2; L <= 25; L++) {
      if (L % 10 === 0) continue;
      P.buildLevel(L); const lvl = P.getLvl();
      a.miss += lvl.miss.filter((x) => ['bar', 'bar2', 'portal', 'rotor'].indexOf(x) < 0).length; a.folds += (lvl.stacked || 0) + (lvl.pegStacked || 0);
      for (const o of lvl.objs) if (o.stack && !o.mv && (o.kind === 'add' || o.kind === 'mul') && o.y0 + o.r > P.OPEN_Y) a.low.push(L);
    }
    /* the old way stays available to tests, to compare with */
    P.S.joyLoose = true; P.buildLevel(7); a.looseFolds = (P.getLvl().stacked || 0) + (P.getLvl().pegStacked || 0); P.S.joyLoose = false;
    P.buildLevel(7); a.tightFolds = (P.getLvl().stacked || 0) + (P.getLvl().pegStacked || 0);
    return a;
  });
  check('the joy mode offers the bigger-purchase card too, and still leaves out the cards about the clock and falling balls', JSON.stringify(r.pool) === '[true,true,true,true,true]' && r.out.length === 0 && r.buy === 2, r);
  check('its cards say the same as in the timed mode: pieces go to the upper table and fold when it is full', /ở nửa trên bàn\. Hết chỗ thì nó gộp/.test(r.desc[0]) && /ở nửa trên bàn\. Chốt nào hết chỗ thì gộp/.test(r.desc[1]), r.desc);
  check('and its tables are laid that way: on a crowded build pieces are folded, none is left out', r.folds > 20 && r.miss === 0 && r.tightFolds > r.looseFolds, r);

  /* ---------- bonus tables ---------- */
  r = await ev(() => {
    const P = __pb, a = {};
    const run = T.begin(5);
    a.after = [P.bonusAfter(4), P.bonusAfter(5), P.staged()];
    T.next(); T.until(() => P.balls.some((q) => !q.launch), 6);
    a.bonus = [P.bonus(), P.getLvl().bonus && P.getLvl().bonus.id, run.level, P.getLvl().bonus.t <= 25, P.balls.length > 0];
    /* what a joy level's own achievements count is not counted here */
    const b = P.balls.find((q) => !q.launch); P.tierUp(b, 4); a.ach = [!!P.S.prof.ach.x1k, !!P.S.prof.ach.bonusX10k]; for (let i = 0; i < 9; i++) P.spawnBall(run.tiles.find(Boolean)); T.step(0.05); a.crowd = !!P.S.prof.ach.crowd;
    const m0 = run.maxBall; for (const q of P.balls) q.v *= 1e6; T.step(0.1); a.max = run.maxBall === m0;
    /* fill the vault to the top and let the clock run out */
    P.getLvl().bonus.score = P.getLvl().bonus.base * 1e6; P.getLvl().bonus.t = 0.05;
    const tray0 = run.tiles.filter(Boolean).map((t) => t.v);
    T.until(() => P.getLvl().bonus && P.getLvl().bonus.paid, 12);
    a.got = run.lastBonus.got; a.carry = run.carry; a.want = P.joyLadderCash(6, 3); a.moneyBefore = run.money;
    a.card = document.getElementById('ovStory').classList.contains('on') ? document.getElementById('ovStory').textContent : '';
    T.story(); T.step(0.2);
    a.next = [run.level, run.money, run.carry, P.buyCost(), run.money >= P.buyCost()];
    /* three purchases at their rising prices are exactly what it pays for */
    let bought = 0; for (let i = 0; i < 4; i++) if (P.doBuy() !== false && run.buys > bought) bought = run.buys;
    a.bought = [run.buys, run.money];
    a.tray = [tray0.length, run.tiles.filter(Boolean).length];
    return a;
  });
  check('a bonus table follows level 5 of the joy mode too', JSON.stringify(r.after) === '[false,true,true]' && r.bonus[0] === true && r.bonus[1] === 'spin' && r.bonus[2] === 5 && r.bonus[3] && r.bonus[4], r);
  check('its show does not count for the joy mode\'s own feats or for the biggest ball', JSON.stringify(r.ach) === '[false,true]' && r.crowd === false && r.max === true, r);
  check('the money chest is carried into the next level, where money otherwise starts from nothing', r.got === 3 && r.carry === r.want && r.want > 0 && /đủ mua 3 số đầu ở màn 6/.test(r.card) && r.next[0] === 6 && r.next[1] === r.want && r.next[2] === 0 && r.next[4] === true, r);
  check('and it pays for exactly the first three numbers there', r.bought[0] === 3 && r.bought[1] === 0, r.bought);
  r = await ev(() => {
    const P = __pb; const run = T.begin(6); const m6 = run.money; run.money = 777; T.next(); T.step(0.2);
    return [m6, run.level, run.money];
  });
  check('without a chest a joy level starts with no money, as before', r[0] === 0 && r[1] === 7 && r[2] === 0, r);

  /* ---------- a reload around a bonus table ---------- */
  r = await ev(() => {
    const P = __pb, a = {};
    for (const mode of ['joy', 'normal']) {
      const run = T.begin(5, null, null, mode);
      T.next(); T.step(3);
      const ups = run.upList.length;
      /* in the middle of it: the table starts over, the card screen does not come back */
      P.restore(JSON.parse(JSON.stringify(P.snapshot()))); P.S.paused = true;
      const mid = [P.bonus(), P.S.screen, P.run.level, P.run.upList.length === ups, P.getLvl().bonus.t > 24];
      /* with the chests open and their card on screen: the next level begins, with the chests' prizes and no second card */
      T.step(0.5);
      P.getLvl().bonus.score = P.getLvl().bonus.base * 1e6; P.getLvl().bonus.t = 0.05;
      T.until(() => P.getLvl().bonus && P.getLvl().bonus.paid, 12);
      const r1 = P.run, carry = r1.carry || 0, money = r1.money, tray = r1.tiles.filter(Boolean).map((t) => t.v), chests = r1.chests;
      const snap = JSON.parse(JSON.stringify(P.snapshot()));
      T.story();                                  /* (what pressing the button gives, to compare with) */
      const went = [P.run.level, P.run.money, P.run.tiles.filter(Boolean).map((t) => t.v).join()];
      P.restore(snap); P.S.paused = true;
      const r2 = P.run;
      a[mode] = { mid, late: [P.bonus(), P.S.screen, r2.level, r2.upList.length === ups, r2.inBonus, r2.chests === chests], money: [carry, money, r2.money, r2.carry || 0],
        same: went[0] === r2.level && went[1] === r2.money && went[2] === r2.tiles.filter(Boolean).map((t) => t.v).join(), tray: tray.length };
    }
    return a;
  });
  check('a reload in the middle of a joy bonus table starts the table again, not the card screen', JSON.stringify(r.joy.mid) === '[true,"play",5,true,true]', r.joy);
  check('a reload once its chests are open goes on to level 6 with the chest money, and deals no second card', JSON.stringify(r.joy.late) === '[false,"play",6,true,0,true]' && r.joy.money[0] > 0 && r.joy.money[2] === r.joy.money[0] && r.joy.money[3] === 0 && r.joy.same, r.joy);
  check('the timed mode does the same on such a reload: the next level, exactly as the button gives it', JSON.stringify(r.normal.mid) === '[true,"play",5,true,true]' && JSON.stringify(r.normal.late) === '[false,"play",6,true,0,true]' && r.normal.same, r.normal);

  /* ---------- boss levels ---------- */
  r = await ev(() => {
    const P = __pb, a = {};
    const run = T.begin(10), lvl = P.getLvl(), o = lvl.boss;
    a.boss = [!!o, P.bossLv(), lvl.hoops.length, o && o.def.name, P.timed(), run.revives];
    a.hp = [o.hpMax, P.targetFor(10) * P.LVB.jq, lvl.cashT === P.targetFor(10), Math.abs(lvl.payK * P.LVB.jq - 1) < 0.05, run.target === o.hpMax];
    /* prices climb to a share of the level's money, not of his health */
    a.ratio = Math.abs(P.joyRatio() - Math.pow(Math.max(8, (P.targetFor(10) * P.ECON.jTop) / (P.ECON.jC0 * P.unit(10))), 1 / P.ECON.jRungs)) < 1e-9;
    /* balls go up by themselves, nothing falls, no clock runs, and he gets on with his moves all the same */
    T.step(6);
    a.play = [P.balls.length > 0, run.drains, run.timeLeft === run.timeMax];
    const mt0 = o.moveT; o.st = 'idle'; T.step(1); a.moves = o.moveT < mt0 || o.st !== 'idle';
    return a;
  });
  check('level 10 of the joy mode is a boss level: no hoop, no clock, no extra period', r.boss[0] && r.boss[1] && r.boss[2] === 0 && r.boss[3] === 'Két Sắt Biết Đi' && r.boss[4] === false && r.boss[5] === 0, r.boss);
  check('his health is the level\'s money target several times over, and beating him pays that target once', Math.abs(r.hp[0] / r.hp[1] - 1) < 0.06 && r.hp[2] && r.hp[3] && r.hp[4] && r.ratio, r);
  check('the fight goes on without a clock: balls up by themselves, none lost, and he makes his moves', r.play[0] && r.play[1] === 0 && r.play[2] === true && r.moves, r);

  r = await ev(() => {
    const P = __pb, o = P.getLvl().boss;
    /* (a fifth of his health: a blow can land two and a half times as hard, and he has to live through it) */
    P.bossHurt(o, o.hpMax * 0.2, { nx: 0, ny: 1 });
    const hp = [o.hp, o.hpMax];
    P.restore(JSON.parse(JSON.stringify(P.snapshot()))); P.S.paused = true;
    const q = P.getLvl().boss;
    return [!!q, q && Math.abs(q.hp / hp[0] - 1) < 0.02, q && q.hpMax === hp[1], P.run.level, P.S.screen, P.getLvl().hoops.length];
  });
  check('a reload in the middle of a joy boss fight finds him as hurt as he was', JSON.stringify(r) === '[true,true,true,10,"play",0]', r);

  /* a tap on the court is a throw at him, not a nudge of the balls */
  const tap = await ev(() => {
    const P = __pb, o = P.getLvl().boss; o.st = 'idle'; P.S.paused = false;
    const cv = document.getElementById('cv').getBoundingClientRect(), k = cv.width / 420;
    P.run.nudges = 0; P.getLvl().taps = 0; P.getLvl().tapT = -9;
    return { x: cv.left + 120 * k, y: cv.top + (58 + 420) * k, hp: o.hp };
  });
  await page.mouse.click(tap.x, tap.y);
  await page.waitForTimeout(120);
  r = await ev((hp0) => { const P = __pb; P.S.paused = true; return [P.getLvl().taps, P.run.nudges, P.getLvl().boss.hp < hp0, P.flips[0].press + P.flips[1].press]; }, tap.hp);
  check('a tap anywhere on the court throws at him: it is counted, it hurts, and it is not a nudge', r[0] === 1 && r[1] === 0 && r[2] === true && r[3] === 0, r);

  r = await ev(() => {
    const P = __pb, a = {};
    const run = P.run, o = P.getLvl().boss;
    const tot0 = run.total;
    P.bossHurt(o, o.hp * 100, { nx: 0, ny: 1 });
    a.down = [P.S.screen, run.bossKills, run.revives, P.S.prof.st.jBoss, P.S.prof.st.lvBoss, !!P.S.prof.ach.boss1, !!P.S.prof.ach.bossQuick, !!P.S.prof.ach.bossNoTap];
    a.bounty = run.total - tot0 >= Math.floor(P.targetFor(10) * P.LVB.bounty);
    a.banner = (P.S.banner || {}).b || '';
    T.until(() => P.S.screen === 'upgrade', 20);
    a.offer = [P.offerRare(), P.S.offer.every((u) => u.rar >= 1), document.getElementById('upT1').textContent, document.getElementById('upT2').textContent];
    a.money = run.money > 0;
    P.chooseUpgrade(0); P.S.paused = true; T.step(0.5);
    a.then = [P.bonus(), run.level];
    return a;
  });
  check('beating him clears the level; it counts as a joy boss, not as one of the timed mode, and gives no extra period', r.down[0] === 'clear' && r.down[1] === 1 && r.down[2] === 0 && r.down[3] === 1 && !r.down[4] && JSON.stringify(r.down.slice(5)) === '[false,false,false]' && r.bounty && /3 thẻ từ Hiếm trở lên/.test(r.banner), r);
  check('the cards after him are all Rare or better, and his bounty is there to swap them with', r.offer[0] === true && r.offer[1] === true && /HẠ TRÙM · MÀN 10/.test(r.offer[2]) && /Thưởng hạ trùm: cả 3 thẻ đều từ Hiếm trở lên\. Tiếp theo là BÀN THƯỞNG\./.test(r.offer[3]) && r.money, r);
  check('and the bonus table of level 10 comes after him', r.then[0] === true && r.then[1] === 10, r.then);

  r = await ev(() => {
    const P = __pb, a = {};
    delete P.S.prof.tut.bossJoy;
    T.begin(20);
    const o = document.getElementById('ovStory');
    a.card = o.classList.contains('on') ? o.textContent : '';
    T.story();
    T.begin(20); a.again = document.getElementById('ovStory').classList.contains('on');
    a.name = P.getLvl().boss.def.name;
    T.begin(9); T.next(); a.up = document.getElementById('upT2') ? null : null;
    return a;
  });
  check('the first joy boss is explained once, in the joy mode\'s own terms', /Màn trùm ở Sảng khoái/.test(r.card) && /không có đồng hồ/.test(r.card) && r.again === false && r.name === 'Lão Thu Thuế', r);
  r = await ev(() => {
    const P = __pb; const run = T.begin(9); P.bank(run.target, 200, 300); T.until(() => P.S.screen === 'upgrade', 20);
    return document.getElementById('upT2').textContent;
  });
  check('the card screen before a boss says so, in the joy mode\'s words', /Màn sau là MÀN TRÙM: mọi số và bumper nhân đôi, tiền tính lại từ \$0\./.test(r), r);

  /* ---------- a whole stretch by bot: stages in the right places, nothing stuck ---------- */
  r = await ev(() => {
    const P = __pb, res = P.simRun({ mode: 'joy', maxLevel: 21, maxTime: 900 });
    const t = (L) => (res.levels.find((l) => l.L === L) || {}).t || 0, plain = res.levels.filter((l) => l.L % 10 !== 0 && l.L >= 6).map((l) => l.t).sort((a, b) => a - b);
    return { level: res.level, stall: res.stall ? res.stall.L : 0, bonus: (P.run.bonusLog || []).map((b) => b.id), kills: P.run.bossKills, boss: [t(10), t(20)], mid: plain[Math.floor(plain.length / 2)], l1: t(1), time: res.time };
  });
  check('a bot plays levels 1 to 21 of the joy mode through four bonus tables and two bosses without getting stuck', r.level === 21 && r.stall === 0 && JSON.stringify(r.bonus) === '["spin","spring","pig","dup"]' && r.kills === 2, r);
  check('a boss there is a fight of about a level\'s length, and the one-ball start is no slog', r.boss.every((x) => x > 15 && x < r.mid * 3) && r.l1 < 75, r);

  /* ---------- it all draws ---------- */
  r = await ev(() => {
    const P = __pb, out = [];
    const draw = (name) => { try { P.render(); out.push(name + ':ok'); } catch (e) { out.push(name + ':' + e.message); } };
    T.begin(10); T.step(3); draw('boss level');
    T.begin(5); T.next(); T.step(1); draw('bonus table');
    T.begin(7, null, { xadd: 3, pegs: 2 }); T.step(2); draw('level');
    P.goMenu(); P.renderMenu(); draw('menu');
    return out;
  });
  check('the joy mode\'s boss level, bonus table and levels all draw', r.length === 4 && r.every((x) => /:ok$/.test(x)), r);
  check('no page errors', errors.length === 0, errors);
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  await browser.close(); server.close();
  process.exit(fail ? 1 : 0);
})();
