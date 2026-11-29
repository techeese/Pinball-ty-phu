/* Checks for bonus tables, boss levels of the timed mode, the open lower table, the lob and the ball cards. node stages.cjs */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const server = http.createServer((req, res) => {
  fs.readFile(path.join(ROOT, decodeURIComponent(req.url.split('?')[0])), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); res.end(d); });
});
let pass = 0, fail = 0;
function check(name, ok, info) { if (ok) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name + ' -> ' + JSON.stringify(info)); } }
(async () => {
  const PORT = +(process.env.PORT || 8797);
  await new Promise((r) => server.listen(PORT, r));
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 420, height: 800 }, hasTouch: true })).newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message + ' | ' + (e.stack || '').split('\n').slice(1, 3).join(' | ')));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.goto('http://localhost:' + PORT + '/dist/index.html#dev');
  await page.waitForTimeout(400);
  const ev = (fn, arg) => page.evaluate(fn, arg);
  /* helpers that live in the page: a run of the timed mode at a level, stepped by hand so nothing depends on the clock */
  await ev(() => {
    const P = __pb;
    window.T = {
      begin(L, tiles, cards, types) {
        P.S.prof.tut = { bonus: 1, bossLv: 1, lob: 1, buy: 9, merge: 9, sell: 9, clutch: 9, fold: 9, stack: 9 };
        P.startGame('normal');
        P.S.paused = true;                       /* the frame loop stands still; the test steps the game itself */
        const run = P.run;
        for (const id in cards || {}) for (let i = 0; i < cards[id]; i++) P.applyUp(P.UP_BY_ID[id]);
        run.level = L - 1; run.tiles.fill(null);
        (tiles || [8, 4, 4, 2, 1]).forEach((k, i) => P.addTile(k * P.unit(L - 1), types && types[i]));
        P.startLevel(L);
        P.S.paused = true;
        return run;
      },
      step(sec) { for (let t = 0; t < sec; t += 4 * P.STEP) { for (let k = 0; k < 4; k++) P.tick(P.STEP); P.updateGame(4 * P.STEP, 4 * P.STEP); } },
      until(fn, max) { let t = 0; while (!fn() && t < (max || 60)) { this.step(0.1); t += 0.1; } return t; },
      tray() { return P.run.tiles.filter(Boolean).map((t) => t.v); },
    };
  });

  /* ---------- where the new stages fall ---------- */
  let r = await ev(() => { const P = __pb; T.begin(3); return [P.bonusAfter(4), P.bonusAfter(5), P.bonusAfter(10), P.bonusAfter(12), P.isBossLevel(5), P.isBossLevel(10), P.isBossLevel(20), P.isBossLevel(15)]; });
  check('a bonus table follows levels 5, 10, 15…; a boss stands on levels 10, 20…', JSON.stringify(r) === '[false,true,true,false,false,true,true,false]', r);
  r = await ev(() => { const P = __pb; P.startGame('joy'); P.S.paused = true; P.run.level = 9; P.startLevel(10); const a = [P.bonusAfter(10), !!P.lvl.boss, P.lvl.hoops.length]; P.goMenu(); return a; });
  check('the joy mode has both as well: a bonus table after its level 10, and a boss on it (test/joymode.cjs has the rest)', r[0] === true && r[1] === true && r[2] === 0, r);

  /* ---------- a bonus table from start to finish ---------- */
  r = await ev(() => {
    const P = __pb, run = T.begin(5, [8, 4, 4, 2, 1]);
    P.bank(run.target, 200, 300);
    T.until(() => P.S.screen === 'upgrade', 20);
    const money0 = run.money, total0 = run.total, drains0 = run.drains, tray0 = T.tray(), combo0 = run.maxCombo, bounces0 = P.S.prof.st.bounces || 0;
    P.chooseUpgrade(0);
    const a = { bonus: P.bonus(), inBonus: run.inBonus, screen: P.S.screen, timed: P.timed(), name: P.lvl.name, hoops: P.lvl.hoops.length, pads: P.lvl.wpads.length, level: run.level };
    P.S.paused = true;
    T.step(2.5);
    a.up = P.balls.length; a.tiles = tray0.length;
    a.buy = P.doBuy(); a.moneySame = run.money === money0;
    let mono = true, last = 0, maxB = 0, frac = [];
    for (let i = 0; i < 44; i++) { T.step(0.5); const u = P.bonusU(); if (u < last - 1e-9) mono = false; last = u; maxB = Math.max(maxB, P.balls.length); frac.push(P.bonusFrac()); }
    a.mono = mono; a.maxB = maxB; a.fracOk = frac.every((f) => f >= 0 && f <= 1);
    a.walletDuring = run.money === money0 && run.total === total0;
    a.left = P.lvl.bonus.t;
    T.until(() => P.lvl.bonus.paid, 10);
    a.paid = P.lvl.bonus.paid; a.got = P.lvl.bonus.got; a.last = run.lastBonus; a.drains = run.drains - drains0; a.nudges = run.nudges;
    a.card = document.getElementById('ovStory').classList.contains('on'); a.title = document.getElementById('stTitle').textContent; a.btn = document.getElementById('bStory').textContent;
    a.cash = run.money - money0; a.want = a.got >= 1 ? Math.ceil(P.targetFor(6) * P.BON.cash) : 0;
    a.tray0 = tray0; a.tray1 = T.tray(); a.comboKept = run.maxCombo === combo0; a.bouncesKept = (P.S.prof.st.bounces || 0) === bounces0;
    P.cardOk();
    a.next = [run.level, P.bonus(), P.S.screen, run.inBonus, P.lvl.hoops.length]; a.tray2 = T.tray();
    return a;
  });
  check('after the card of level 5 a bonus table starts instead of level 6', r.bonus && r.inBonus === 1 && r.screen === 'play' && r.level === 5 && r.hoops >= 1, r);
  check('it keeps its own clock (the level clock is off) and has the pads that keep balls up', r.timed === false && r.pads >= 1, r);
  check('every number in the tray goes up by itself', r.up >= r.tiles, [r.up, r.tiles]);
  check('nothing is bought there and the pocket does not move while it runs', r.buy === false && r.moneySame && r.walletDuring, r);
  check('what the vault will hold never goes down, and its bar stays inside itself', r.mono && r.fracOk, r);
  check('no ball is lost in 25 seconds', r.drains === 0, r.drains);
  check('it ends by itself and says what was won', r.paid && r.card && /rương/.test(r.title) && /MÀN 6/.test(r.btn), [r.paid, r.card, r.title, r.btn]);
  check('chest 1 is money for the next level, half its target', r.got >= 1 ? r.cash === r.want : r.cash === 0, [r.got, r.cash, r.want]);
  check('its combos and bounces are not records', r.comboKept && r.bouncesKept, r);
  check('the button goes on to level 6, an ordinary table, with the tray doubled as on any new level', r.next[0] === 6 && r.next[1] === false && r.next[2] === 'play' && !r.next[3] && r.next[4] >= 1 && r.tray2.every((v, i) => v === r.tray1[i] * 2), [r.next, r.tray1, r.tray2]);

  r = await ev(() => {
    const P = __pb, out = {};
    let run = T.begin(5, [8, 4, 2]);
    const m0 = run.money; P.bonusPrizes(3);
    out.a = [T.tray(), run.money - m0, Math.ceil(P.targetFor(6) * 0.5)];
    run = T.begin(5, [8, 4, 2]); P.bonusPrizes(2); out.b = T.tray();
    run = T.begin(5, [8, 4, 2]); const m1 = run.money; P.bonusPrizes(0); out.c = [T.tray(), run.money - m1];
    run = T.begin(5, [8, 4, 4, 2, 1, 1]); P.bonusPrizes(2); out.d = T.tray();
    run = T.begin(5, [4, 4, 4, 4, 4, 4]); P.bonusPrizes(2); out.e = T.tray();
    return out;
  });
  const u5 = 16;
  check('three chests: money, one more ball as big as the biggest, then the whole tray doubled', JSON.stringify(r.a[0]) === JSON.stringify([16, 8, 4, 16].map((k) => k * u5)) && r.a[1] === r.a[2], r.a);
  check('two chests leave the tray undoubled; none leaves everything as it was', JSON.stringify(r.b) === JSON.stringify([8, 4, 2, 8].map((k) => k * u5)) && JSON.stringify(r.c[0]) === JSON.stringify([8, 4, 2].map((k) => k * u5)) && r.c[1] === 0, [r.b, r.c]);
  check('a full tray: the smallest number grows to the biggest instead', JSON.stringify(r.d.slice().sort((a, b) => a - b)) === JSON.stringify([1, 2, 4, 4, 8, 8].map((k) => k * u5)), r.d);
  check('a full tray of equal numbers: one of them doubles', r.e.filter((v) => v === 8 * u5).length === 1 && r.e.filter((v) => v === 4 * u5).length === 5, r.e);

  r = await ev(() => {
    const P = __pb, run = T.begin(5);
    P.bank(run.target, 200, 300); T.until(() => P.S.screen === 'upgrade', 20); P.chooseUpgrade(0); P.S.paused = true; T.step(3);
    const snap = JSON.parse(JSON.stringify(P.snapshot()));
    const ups = run.upList.length;
    P.restore(snap); P.S.paused = true;
    return [P.bonus(), P.S.screen, P.run.level, P.run.upList.length === ups, P.lvl.bonus.t > 24];
  });
  check('a reload in the middle of a bonus table starts the table again, not the card screen', r[0] && r[1] === 'play' && r[2] === 5 && r[3] && r[4], r);

  r = await ev(() => { const P = __pb; return P.bonusReport().map((q) => [q.id, q.n, q.want, q.miss, q.slack >= 0, q.pads]); });
  check('all four bonus tables lay out whole on a plain build', r.length === 4 && r.every((q) => q[1] === q[2] && q[3] === '' && q[4]), r);

  /* ---------- a boss level ---------- */
  r = await ev(() => {
    const P = __pb, run = T.begin(10, [8, 4, 4, 2, 1]);
    const o = P.lvl.boss, a = { boss: !!o, hoops: P.lvl.hoops.length, name: o && o.def.name, hp: o.hpMax, want: P.lvBossHp(10), target: run.target, cash: P.lvCash(), t10: P.targetFor(10), buy: P.buyBase(), timed: P.timed() };
    T.step(1.2);
    const m0 = run.money, e0 = run.earned;
    P.bossHurt(o, 1000, { nx: 0, ny: 1, last: true });
    a.dmg = o.hpMax - o.hp; a.earned = run.earned; a.paid = run.money - m0;
    P.bank(5000, 100, 100);
    a.bankKeepsEarned = run.earned === a.earned && run.money - m0 >= 5000;
    return a;
  });
  check('level 10 has a boss and no hoop; the bar at the top is his health', r.boss && r.hoops === 0 && r.hp === r.want && r.target === r.hp && r.timed === true, r);
  check('prices still follow the level, not his health', r.cash === r.t10 && r.buy === Math.ceil(r.t10 * 0.2), [r.cash, r.t10, r.buy]);
  check('a blow takes his health and pays a share of it; other money does not hurt him', r.dmg >= 1000 && r.earned === r.dmg && r.paid >= 0 && r.bankKeepsEarned, r);

  r = await ev(() => {
    const P = __pb, out = {};
    const touch = (cards, type) => {
      const run = T.begin(10, [8, 4, 4, 2, 1], cards, type ? [type] : null);
      T.step(1.2);
      const o = P.lvl.boss, real = Math.random; Math.random = () => 0.5;
      const b = P.spawnBall(run.tiles[0]); b.launch = false; b.noFlip = false; b.x = o.x; b.y = o.y + o.r + b.r + 2; b.vx = 0; b.vy = -300;
      const v0 = b.v, hp0 = o.hp;
      T.step(0.6);
      Math.random = real;
      return { hits: P.lvl.hitsB, dmg: hp0 - o.hp, v0, v1: b.v, k: P.dmgK(), n: P.flurryN(), streak: P.lvl.streakBest };
    };
    out.plain = touch({}); out.hoop2 = touch({ hoop2: 1 }); out.gold = touch({}, 'gold'); out.wide = touch({ hoopW: 2, hoopMul: 1 });
    return out;
  });
  check('a ball that touches him lands 3 blows in a row and grows a quarter of what a basket gives', r.plain.hits === 3 && r.plain.n === 3 && r.plain.v1 === Math.ceil(r.plain.v0 * 1.05 - 1e-9), r.plain);
  check('each blow is the ball\'s number, and a streak makes the later ones heavier', r.plain.dmg >= 3 * r.plain.v0 && r.plain.dmg <= 3.2 * r.plain.v0, r.plain);
  check('the hoop cards count against him: a second hoop is a fourth blow, wide and golden hoops hit harder', r.hoop2.hits === 4 && Math.abs(r.wide.k - 1.4 * 1.18) < 1e-6 && r.wide.dmg > r.plain.dmg * 1.5, [r.hoop2, r.wide]);
  check('the golden ball hits twice as hard', r.gold.dmg >= 2 * 3 * r.gold.v0, r.gold);

  r = await ev(() => {
    const P = __pb, run = T.begin(10, [8, 4, 4, 2, 1]);
    T.step(1.2);
    const o = P.lvl.boss, rev0 = run.revives, m0 = run.money;
    P.bossHurt(o, o.hp * 3, { nx: 0, ny: 1, last: true });
    const a = { screen: P.S.screen, revives: run.revives - rev0, bounty: run.money - m0 >= Math.floor(P.targetFor(10) * P.LVB.bounty), kills: run.bossKills, out: o.st };
    T.until(() => P.S.screen === 'upgrade', 20);
    a.up = P.S.screen; a.rar = P.S.offer.map((u) => u.rar); a.t1 = document.getElementById('upT1').textContent; a.t2 = document.getElementById('upT2').textContent;
    P.chooseUpgrade(0); P.S.paused = true;
    a.thenBonus = P.bonus();
    return a;
  });
  check('beating him clears the level, pays a bounty and gives one more extra period', r.screen === 'clear' && r.revives === 1 && r.bounty && r.kills === 1 && r.out === 'out', r);
  check('the cards after a boss are all rare or better, and the screen says so', r.up === 'upgrade' && r.rar.length === 3 && r.rar.every((x) => x >= 1) && /HẠ TRÙM/.test(r.t1) && /Hiếm/.test(r.t2), r);
  check('and since 10 is also a fifth level, a bonus table follows', r.thenBonus === true, r);

  r = await ev(() => {
    const P = __pb, run = T.begin(10, [8, 4, 4, 2, 1]);
    T.step(1.2);
    const o = P.lvl.boss;
    const b = P.spawnBall(run.tiles[0]); b.launch = false; b.x = 80; b.y = 500; b.vx = 0; b.vy = 0;
    run.clockOn = true; run.timeLeft = 0.05;
    const hp0 = o.hp, m0 = run.money;
    T.step(0.3);
    const a = { screen: P.S.screen, dmg: hp0 - o.hp, half: Math.floor(b.v * 0.5), balls: P.balls.length, ready: run.tiles.filter(Boolean).every((t) => t.st === 'ready'), text: document.getElementById('eT2').textContent };
    const hp1 = o.hp;
    P.doRevive(); P.S.paused = true;
    a.after = [P.S.screen, run.timeLeft, o.hp === hp1, !!P.lvl.boss];
    return a;
  });
  check('at the buzzer a ball still up lands one last blow of half its number instead of paying it', r.dmg >= r.half && r.dmg < r.half * 3 && r.balls === 0 && r.ready, r);
  check('time up with him still standing: the extra period keeps the damage done', r.screen === 'revive' && /máu/.test(r.text) && r.after[0] === 'play' && r.after[1] === 30 && r.after[2] && r.after[3], r);

  await ev(() => { const P = __pb; T.begin(10, [8, 4, 4, 2, 1]); T.step(1.2); P.S.paused = false; });
  await page.waitForTimeout(200);
  const box = await page.locator('#cv').boundingBox();
  const at = await ev(() => ({ x: __pb.lvl.boss.x / 420, y: (__pb.lvl.boss.y + 58) / 790 }));
  await page.mouse.click(box.x + box.width * at.x, box.y + box.height * at.y);
  r = await ev(() => { const P = __pb; P.S.paused = true; return [P.lvl.taps, P.flips[0].press + P.flips[1].press]; });
  check('a tap on the boss throws a ball at him and does not work a flipper', r[0] === 1 && r[1] === 0, r);
  await ev(() => { __pb.S.paused = false; });
  await page.waitForTimeout(250);
  await page.mouse.click(box.x + box.width * 0.2, box.y + box.height * 0.62);
  r = await ev(() => { const P = __pb; P.S.paused = true; return [P.lvl.taps, P.flips[0].press + P.flips[1].press]; });
  check('so does a tap anywhere else on the court: on a boss level the flippers are not worked by hand', r[0] === 2 && r[1] === 0, r);
  r = await ev(() => {
    const P = __pb, run = T.begin(10, [8, 4, 4, 2, 1]);
    const auto0 = run.m.auto;
    for (let i = 0; i < 3; i++) P.launchTile(i);
    let swung = 0;
    for (let i = 0; i < 200; i++) { T.step(0.1); if (P.flips[0].auto > 0 || P.flips[1].auto > 0) swung++; if (P.S.screen !== 'play') break; }
    return { auto0, swung, touches: P.lvl.touches, drains: run.drains, screen: P.S.screen };
  });
  check('the flippers play by themselves there, with no card needed, and send the balls at him', r.auto0 === false && r.swung > 5 && r.touches >= 5 && r.drains <= 2, r);
  r = await ev(() => {
    const P = __pb, out = {};
    let run = T.begin(30, [512, 256, 256, 128, 64], { hoopMul: 2, maxb: 1 });
    out.hp = P.lvl.boss.hpMax; out.power = P.lvBossPower(); out.k = P.dmgK(); out.q = P.LVB.q * (1 + P.LVB.qStep * 2);
    out.t30 = P.targetFor(30);
    run = T.begin(30, [1024, 512, 512, 256, 128], { hoopMul: 2, maxb: 1 });
    out.hp2 = P.lvl.boss.hpMax;
    run = T.begin(30, [512, 256, 256, 128, 64, 64, 64], { hoopMul: 2, maxb: 1 });
    out.hp3 = P.lvl.boss.hpMax;
    const sims = [];
    for (let i = 0; i < 3; i++) sims.push(P.lvBossSim({ level: 30, tiles: [512, 256, 256, 128, 64], up: { hoopMul: 2, dunkUp: 1, maxb: 1 } }));
    out.sims = sims.map((q) => [q.won, q.sec, q.clock]);
    return out;
  });
  check('his health is a multiple of what the player can put up at once, not of the level target', Math.abs(r.hp / (r.power * Math.sqrt(r.k) * r.q) - 1) < 0.06 && r.hp < r.t30, r);
  check('a tray twice as big meets a boss twice as tough; numbers that cannot be up at the same time do not count', Math.abs(r.hp2 / r.hp - 2) < 0.1 && r.hp3 === r.hp, [r.hp, r.hp2, r.hp3]);
  check('the level-30 boss falls well inside the clock to an ordinary tray', r.sims.every((q) => q[0] && q[1] < q[2] * 0.8), r.sims);

  r = await ev(() => { const P = __pb, run = T.begin(11, [8, 4, 4, 2, 1]); return [!!P.lvl.boss, P.lvl.hoops.length, run.target === P.targetFor(11)]; });
  check('level 11 is an ordinary table again', r[0] === false && r[1] >= 1 && r[2], r);

  /* ---------- the lower table stays open ---------- */
  r = await ev(() => {
    const P = __pb, out = [];
    for (const L of [17, 19, 22, 23]) {
      T.begin(L, [8, 4, 4, 2, 1], { xadd: 3, xmul: 2, pig: 2, spin: 1, dup: 1, cannon: 1, pegs: 2 });
      const own = P.LAYOUTS[(L - 1) % 8].objs.map((d) => d[1] + ',' + d[2]);
      const low = P.lvl.objs.filter((o) => !o.sensor && !o.mv && own.indexOf(o.x0 + ',' + o.y0) < 0 && o.y0 + o.r > P.OPEN_Y).map((o) => o.kind + '@' + o.x0 + ',' + o.y0);
      const k = P.lvl.objs.filter((o) => o.kind === 'add').reduce((s, o) => s + o.k, 0), k0 = P.LAYOUTS[(L - 1) % 8].objs.filter((d) => d[0] === 'add').reduce((s, d) => s + ((d[3] && d[3].k) || 1), 0);
      const m = P.lvl.objs.filter((o) => o.kind === 'mul').reduce((s, o) => s + Math.round((o.m - 1) * 10), 0), m0 = P.LAYOUTS[(L - 1) % 8].objs.filter((d) => d[0] === 'mul').length;
      out.push({ L, low, stacked: P.lvl.stacked || 0, addPower: [k, k0 + 3 + 2], mulPower: [m, m0 + 2], miss: P.lvl.miss });
    }
    return out;
  });
  check('on a crowded later table nothing a card adds that a ball bounces off stands in the lower table', r.every((q) => q.low.length === 0), r.map((q) => q.low));
  check('bumpers that found no room are folded into standing ones: the table loses none of their power', r.every((q) => q.addPower[0] === q.addPower[1] && q.mulPower[0] === q.mulPower[1]) && r.some((q) => q.stacked > 0), r);
  r = await ev(() => { const P = __pb; P.startGame('joy'); P.S.paused = true; P.run.level = 5; P.startLevel(6); const low = P.lvl.objs.filter((o) => !o.sensor && o.y0 + o.r > P.OPEN_Y).length; P.goMenu(); return low; });
  check('the joy mode keeps its low furniture', r >= 1, r);

  /* ---------- the lob ---------- */
  r = await ev(() => {
    const P = __pb, run = T.begin(3, [1, 1, 1]);
    P.lvl.objs.length = 0;
    const o = P.mkObj('add', 210, 300); P.lvl.objs.push(o);
    const b = P.spawnBall(run.tiles[0]); b.launch = false; b.noFlip = false; b.x = 210; b.y = 420; b.vx = 0; b.vy = -900;
    P.lobStart(b);
    const v0 = b.v; let minVy = -1e9;
    for (let i = 0; i < 30; i++) { T.step(0.01); if (b.vy > minVy) minVy = b.vy; }
    const through = b.y < 300 - 40, grew = b.v - v0, lobAfter = b.lob;
    /* the same shot does not pay the same bumper twice; an unlobbed ball bounces off it */
    const c = P.spawnBall(run.tiles[1]); c.launch = false; c.noFlip = false; c.x = 210; c.y = 420; c.vx = 0; c.vy = -900; c.lob = 0;
    let bounced = false;
    for (let i = 0; i < 30; i++) { T.step(0.01); if (c.vy > 0) bounced = true; }
    return { through, grew, add: Math.ceil(o.k * P.unit(3)), up: minVy < 0, bounced, lobAfter, y: Math.round(b.y) };
  });
  check('a lobbed ball flies over a bumper, is paid for it once, and keeps going up', r.through && r.up && r.grew === r.add, r);
  check('a ball that is not lobbed bounces off the same bumper', r.bounced, r);
  r = await ev(() => {
    const P = __pb, run = T.begin(3, [1, 1, 1]);
    const b = P.spawnBall(run.tiles[0]); b.launch = false; b.noFlip = false; b.x = 210; b.y = 200; b.vx = 0; b.vy = -900; P.lobStart(b);
    let ended = -1;
    for (let i = 0; i < 200 && ended < 0; i++) { T.step(0.01); if (!b.lob) ended = b.vy; }
    P.startGame('joy'); P.S.paused = true;
    const joyLob = P.balls.some((q) => q.lob);
    P.goMenu();
    return { ended, joyLob };
  });
  check('the lob is over once the ball has slowed near the top of its arc', r.ended > -260 && r.joyLob === false, r);
  r = await ev(() => {
    /* (a ball is launched at random, and twelve seconds of flapping give one lob or none about one time in four: the
       test plays up to five such stretches and wants two lobs in all) */
    const P = __pb;
    let lobs = 0;
    for (let round = 0; round < 5 && lobs < 2; round++) {
      T.begin(3, [1, 1, 1]);
      P.launchTile(0); T.step(1.2);
      for (let i = 0; i < 400; i++) { P.flips[0].press = P.flips[1].press = (i % 20 < 6 ? 1 : 0); T.step(0.03); for (const b of P.balls) if (b.lob && !b.seenLob) { b.seenLob = 1; lobs++; } else if (!b.lob) b.seenLob = 0; if (!P.balls.length) { P.launchTile(0) || P.launchTile(1) || P.launchTile(2); } }
      P.flips[0].press = P.flips[1].press = 0;
    }
    return lobs;
  });
  check('real flipper shots turn into lobs', r >= 2, r);

  /* ---------- a card for every special ball ---------- */
  r = await ev(() => {
    const P = __pb, U = P.UP_BY_ID, ids = ['zapUp', 'fireUp', 'goldUp', 'ghostUp', 'bombUp', 'twinUp', 'magUp'], types = ['zap', 'fire', 'gold', 'ghost', 'bomb', 'twin', 'mag'];
    T.begin(3, [1, 1, 1]);
    const none = ids.map((id) => !!U[id].ok());
    const each = types.map((t, i) => { T.begin(3, [1, 1, 1], {}, [t]); return ids.map((id) => !!U[id].ok()).join('') === ids.map((id, j) => (j === i ? 'true' : 'false')).join(''); });
    const run = T.begin(3, [1, 1, 1], {}, ['gold', 'twin', 'ghost']);
    P.applyUp(U.goldUp); P.applyUp(U.twinUp); P.applyUp(U.ghostUp); P.applyUp(U.bombUp); P.applyUp(U.bombUp); P.applyUp(U.fireUp); P.applyUp(U.magUp);
    const m = [run.m.gold, run.m.twin, run.m.ghost, run.m.bombN, run.m.fire, run.m.mag];
    const g = P.spawnBall(run.tiles[0]), pay = P.payOf(g);
    const n0 = P.balls.length; P.spawnBall(run.tiles[1]); const twins = P.balls.length - n0;
    const gh = P.spawnBall(run.tiles[2]); const lives = gh.ghost; P.drainBall(gh); P.drainBall(gh); const alive2 = !gh.dead; gh.saveT = 0; P.drainBall(gh); const dead3 = gh.dead;
    return { none, each, m, pay, v: g.v, twins, lives, alive2, dead3, max: ids.map((id) => U[id].max), rar: ids.map((id) => U[id].rar) };
  });
  check('each ball\'s own card is dealt only to a tray that holds that ball', r.none.every((x) => !x) && r.each.every(Boolean), [r.none, r.each]);
  check('the cards do what they say: gold ×3, three brothers, two lives, a fuse of 3, fire three times, a stronger magnet', JSON.stringify(r.m) === JSON.stringify([3, 2, 2, 3, 2, 1.5]) && r.pay === r.v * 3 && r.twins === 3 && r.lives === 2 && r.alive2 && r.dead3, r);
  check('they are rare cards with two steps each', r.max.every((x) => x === 2) && r.rar.every((x) => x === 1), [r.max, r.rar]);

  /* ---------- the automatic flippers, wherever a player gets them ---------- */
  r = await ev(() => {
    const P = __pb, out = {};
    const run1 = (o) => { const q = P.autoProbe(Object.assign({ seconds: 100 }, o)); return [q.arrivals, q.pass, q.drains, +(100 * q.pass / Math.max(1, q.arrivals)).toFixed(1), q.ended]; };
    out.card = run1({ where: 'card', level: 6 });
    out.boss = run1({ where: 'boss', level: 10 });
    out.bonus = run1({ where: 'bonus', table: 1, balls: 5 });
    out.joy = run1({ where: 'joy', level: 3, balls: 4 });
    out.arena = run1({ where: 'arena', balls: 3 });
    out.same = P.ARENA_SK === P.AUTO_SK && P.AUTO_SK.react === 1 && !!P.AUTO_SK.mid;
    return out;
  });
  check('automatic flippers never miss on purpose and close the middle gap, the same set in every mode', r.same, r);
  check('with the auto-flipper card few balls get past: under 6 in a hundred, on a level and against a boss', r.card[0] > 80 && r.card[3] < 6 && r.boss[0] > 80 && r.boss[3] < 6, [r.card, r.boss]);
  check('the same on a bonus table, in the joy mode and in Đấu Trùm', r.bonus[0] > 80 && r.bonus[3] < 7 && r.joy[0] > 80 && r.joy[3] < 7 && r.arena[0] > 80 && r.arena[3] < 5, [r.bonus, r.joy, r.arena]);

  await ev(() => __pb.goMenu());
  console.log(fail ? fail + ' FAILED, ' + pass + ' passed' : 'all ' + pass + ' passed');
  console.log(errors.length ? 'PAGE ERRORS\n' + errors.join('\n') : 'no page errors');
  await browser.close(); server.close();
  process.exit(fail || errors.length ? 1 : 0);
})();
