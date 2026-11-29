/* Checks for the two late-game rules of the timed modes: a purchase keeps pace with the tray (and can take the place of a
   smaller number when the tray is full), and an extra period brings back the balls that were up at the buzzer.
   node late.cjs */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const server = http.createServer((req, res) => {
  fs.readFile(path.join(ROOT, decodeURIComponent(req.url.split('?')[0])), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); res.end(d); });
});
let pass = 0, fail = 0;
function check(name, ok, info) { if (ok) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name + ' -> ' + JSON.stringify(info)); } }
(async () => {
  const PORT = +(process.env.PORT || 8806);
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
      /* a run of `mode` standing at the start of level L with this tray, in units of that level's own number */
      begin(mode, L, tiles, cards) {
        if (mode === 'story') P.storyNew(); else P.startGame(mode);
        if (document.getElementById('ovComic').classList.contains('on')) P.comicEnd();
        P.S.paused = true;
        const run = P.run; run.level = L - 1; run.tiles.fill(null);
        for (const id in cards || {}) for (let i = 0; i < cards[id]; i++) P.applyUp(P.UP_BY_ID[id]);
        tiles.forEach((k) => { const t = P.addTile(Math.abs(k) * P.unit(L - 1)); if (k < 0) t.type = 'fire'; });
        run.money = 0; P.startLevel(L);
        for (let n = 0; n < 8; n++) { if (document.getElementById('ovComic').classList.contains('on')) P.comicEnd(); else if (document.getElementById('ovStory').classList.contains('on')) document.getElementById('bStory').click(); else break; }
        P.S.paused = true;
        return run;
      },
      tray() { const u = P.unit(P.run.level); return P.run.tiles.filter(Boolean).map((t) => t.v / u).sort((a, b) => b - a).join(' '); },
      rich() { P.run.money = P.buyCost() * 1.000001 + 1; },
      step(sec) { for (let t = 0; t < sec; t += 4 * P.STEP) { for (let k = 0; k < 4; k++) P.tick(P.STEP); P.updateGame(4 * P.STEP, 4 * P.STEP); } },
      until(fn, max) { let t = 0; while (!fn() && t < (max || 60)) { this.step(0.1); t += 0.1; } return t; },
    };
    P.S.prof.tut = { bonus: 1, bossLv: 1, bossLv2: 1, bossJoy: 1, lob: 1, buy: 9, merge: 9, sell: 9, clutch: 9, fold: 9, stack: 9, pegStack: 9, chip: 9, chip2: 9, swap: 9, buyBig: 9 };
    P.S.joyFree = true;
  });

  /* ---------- what a purchase is worth ---------- */
  let r = await ev(() => {
    const P = __pb, u = () => P.unit(P.run.level), a = {};
    const val = (mode, tiles, cards) => { T.begin(mode, 12, tiles, cards); return P.buyVal() / u(); };
    a.small = [val('normal', [1, 1, 1]), val('normal', [8, 4, 2]), val('normal', [32, 2]), val('normal', [63.9])];
    a.grown = [val('normal', [64, 4]), val('normal', [128, 16, 8]), val('normal', [256, 64, 16, 8, 4, 2]), val('normal', [1024, 4])];
    a.cards = [val('normal', [256, 64], { buyUp: 1 }), val('normal', [256, 64], { buyUp: 2 }), val('normal', [2, 1], { buyUp: 1 }), val('normal', [2, 1], { buyUp: 2 }), P.UP_BY_ID.buyUp.max];
    a.story = val('story', [256, 64]);
    a.joy = val('joy', [256, 64, 16]);
    T.begin('normal', 12, [256, 64, 16]); a.base = [P.baseVal() / u(), P.topTile() / u(), P.buyDiv()];
    /* what a purchase is worth is settled when the table begins */
    let run = T.begin('normal', 15, [256, 256, 4]);
    a.lock0 = P.buyVal() / P.unit(15);
    P.doMerge(0, 1); a.lock1 = [T.tray(), P.buyVal() / P.unit(15), P.buyTop() / P.unit(15), P.topTile() / P.unit(15)];
    T.rich(); P.doBuy(); T.rich(); P.doBuy(); a.lock2 = [T.tray(), P.buyVal() / P.unit(15)];
    P.ECON.buyLock = 0; a.loose = P.buyVal() / P.unit(15); P.ECON.buyLock = 1;
    P.S.paused = false; P.startLevel(16); P.S.paused = true; a.lock3 = [T.tray(), P.buyVal() / P.unit(16), P.buyTop() / P.unit(16)];
    /* a run remembered before this rule has no mark: it is measured against the tray until its next table */
    run = T.begin('normal', 15, [256, 256, 4]); delete run.buyTop; P.doMerge(0, 1); a.old = P.buyVal() / P.unit(15);
    P.goMenu(); a.demo = [P.buyVal(), P.S.demo];
    return a;
  });
  check('early on a purchase is the level\'s own number, as it always was', JSON.stringify(r.small) === '[1,1,1,1]', r.small);
  check('once the tray has outgrown that, a purchase is the biggest number over 32', JSON.stringify(r.grown) === '[2,4,8,32]' && JSON.stringify(r.base) === '[1,256,32]', r);
  check('the card that doubles purchases halves the divisor, to a sixteenth of the biggest and no further; it can be taken once', JSON.stringify(r.cards) === '[16,16,2,4,1]', r.cards);
  check('the biggest number is the one the tray held when the table began: merging a bigger one makes purchases no bigger', r.lock0 === 8 && JSON.stringify(r.lock1) === '["512 4",8,256,512]' && JSON.stringify(r.lock2) === '["512 8 8 4",8]' && r.loose === 16, r);
  check('the next table measures again', JSON.stringify(r.lock3) === '["512 8 8 4",16,512]' && r.old === 16, r);
  check('the story buys by the same rule; the joy mode and the menu\'s table keep their own', r.story === 8 && r.joy === 1 && r.demo[1] === true && r.demo[0] === 1, r);

  /* ---------- buying into a full tray ---------- */
  r = await ev(() => {
    const P = __pb, a = {};
    const run = T.begin('normal', 15, [256, 64, 16, 8, 4, 2]);
    a.start = [P.buyVal() / P.unit(15), P.buyMode(), P.freeSlot()];
    T.rich(); a.b1 = [P.doBuy(), T.tray(), run.buys];
    a.mode2 = P.buyMode();
    const m0 = (T.rich(), run.money), cost = P.buyCost(), small = run.tiles.find((t) => t && t.v === 2 * P.unit(15)), sv = P.sellValue(small);
    a.b2 = [P.doBuy(), T.tray(), Math.abs(run.money - (m0 - cost + sv)) < 1, sv > 0];
    T.rich(); a.b3 = [P.buyMode(), P.doBuy(), T.tray()];
    /* the player merges the pair that makes, and on it goes */
    const pr = () => { for (let i = 0; i < run.slots; i++) for (let j = i + 1; j < run.slots; j++) if (P.canMerge ? P.canMerge(run.tiles[i], run.tiles[j]) : run.tiles[i] && run.tiles[j] && run.tiles[i].v === run.tiles[j].v) return [i, j]; return null; };
    let n = 0; for (let q = pr(); q && n < 9; q = pr(), n++) P.doMerge(q[0], q[1]);
    a.merged = [T.tray(), n, P.buyVal() / P.unit(15)];
    return a;
  });
  check('a full tray of numbers each half the next is no dead end: the new number fuses into its equal', JSON.stringify(r.start) === '[8,2,-1]' && r.b1[0] === true && r.b1[1] === '256 64 16 16 4 2', r);
  check('with no equal in the tray it takes the place of the smallest number, which is sold', r.mode2 === 5 && r.b2[0] === true && r.b2[1] === '256 64 16 16 8 4' && r.b2[2] && r.b2[3], r);
  check('and the next one fuses again: three purchases have turned the bottom of the tray into something to merge', r.b3[0] === 2 && r.b3[1] === true && r.b3[2] === '256 64 16 16 16 4' && r.merged[0] === '256 64 32 16 4' && r.merged[1] === 1 && r.merged[2] === 8, r);
  r = await ev(() => {
    const P = __pb, a = {};
    let run = T.begin('normal', 15, [256, 64, 32, -16, -4, -2]);
    a.special = [P.buyVal() / P.unit(15), P.buyMode(), P.swapSlot(P.buyVal())];
    run = T.begin('normal', 15, [256, 64, 32, 16, 4, -2]);
    a.plain = [P.buyMode(), P.run.tiles[P.swapSlot(P.buyVal())].v / P.unit(15)];
    run.tiles.forEach((t) => { if (t && t.type === 'norm' && t.v < 8 * P.unit(15)) t.st = 'play'; });
    a.busy = [P.buyMode(), (T.rich(), P.doBuy()), T.tray()];
    run = T.begin('normal', 15, [256, 128, 64, 32, 16, 8], { slot: 1 }); a.slot = [run.slots, P.buyMode()];
    return a;
  });
  check('a special ball is never given up for a purchase, nor a ball that is out on the table', JSON.stringify(r.special) === '[8,0,-1]' && JSON.stringify(r.plain) === '[5,4]' && r.busy[0] === 0 && r.busy[1] === false && r.busy[2] === '256 64 32 16 4 2', r);
  check('a free slot is always used first', r.slot[0] === 7 && r.slot[1] === 1, r.slot);
  r = await ev(() => {
    const P = __pb, a = {};
    let run = T.begin('normal', 14, [256, 64, 2], { free: 1 });
    a.gift = T.tray();
    run = T.begin('normal', 14, [16, 16]); P.doMerge(0, 1); a.fold = [run.maxFold, !!P.S.prof.ach.tile32];
    run = T.begin('normal', 14, [512, 512]); P.S.prof.ach = {}; P.doMerge(0, 1); a.fold2 = [run.maxFold, !!P.S.prof.ach.tile32, !!P.S.prof.ach.tile1k, P.buyVal() / P.unit(14)];
    a.sell = (() => { T.begin('normal', 14, [256, 64, 2]); const t = P.run.tiles.filter(Boolean); return t.map((x) => +(P.sellValue(x) / P.buyBase()).toFixed(3)); })();
    return a;
  });
  check('the free number of a level is a purchase, so it keeps pace with the tray too', r.gift === '256 64 8 2', r.gift);
  check('how far a number has been merged is still measured against the level\'s own number', r.fold[0] === 32 && r.fold[1] === true && r.fold2[0] === 1024 && r.fold2[2] === true && r.fold2[3] === 16, r);
  check('a number is sold for what it is worth beside a new one', r.sell[0] === 2 && r.sell[1] === 2 && r.sell[2] === 0.063, r.sell);

  /* ---------- the extra period ---------- */
  r = await ev(() => {
    const P = __pb, a = {};
    const run = T.begin('normal', 12, [64, 32, 8, 4]);
    P.S.paused = false;
    for (let i = 0; i < 3; i++) P.launchTile(i);
    T.until(() => P.balls.filter((b) => !b.launch).length >= 3, 6);
    const up = P.balls.filter((b) => !b.dead && !b.clone);
    up[0].v = 4096 * P.unit(12); up[1].v = 1000 * P.unit(12); up[2].v = up[2].base;       /* (two have grown, one has not) */
    const tiles = up.map((b) => b.tile), want = up.map((b) => Math.max(P.tileById(b.tile).v, Math.floor(b.v * 0.5)));
    for (const b of up) { b.x = 60 + 100 * up.indexOf(b); b.y = 80; b.vx = 0; b.vy = -40; }
    run.revives = 1; run.earned = 0; run.target = 1e30; run.timeLeft = 0.02; run.clockOn = true;
    T.until(() => P.S.screen === 'revive', 4);
    a.buzzer = [P.S.screen, P.balls.length, P.getLvl().left.length, run.tiles.filter((t) => t && t.st === 'ready').length, document.getElementById('eStats').textContent, run.earned > 0];
    P.S.uiLock = 0; document.getElementById('eMain').click();
    const back = P.balls.filter((b) => !b.dead && !b.clone);
    a.back = [P.S.screen, back.length, back.map((b) => b.tile).sort().join() === tiles.slice().sort().join(), tiles.map((id) => back.find((b) => b.tile === id).v).join() === want.join(), run.timeLeft, run.clockOn, run.revives, P.getLvl().left, P.S.banner && P.S.banner.b];
    a.ratio = tiles.map((id, i) => +(back.find((b) => b.tile === id).v / up[i].v).toFixed(2));
    a.tray = [run.tiles.filter((t) => t && t.st === 'play').length, T.tray()];
    T.step(1.5); a.on = [P.balls.length >= 1, run.timeLeft < 45, P.S.screen];
    return a;
  });
  check('at the buzzer the balls that are up pay half and are remembered, and the screen says they will be back', r.buzzer[0] === 'revive' && r.buzzer[1] === 0 && r.buzzer[2] === 3 && r.buzzer[3] === 4 && /Bóng lúc còi vangtrở lại với 50% số của nó/.test(r.buzzer[4]) && r.buzzer[5], r.buzzer);
  check('the extra period starts with those balls back on the table, each with half the number it had reached (never less than its tray number)', r.back[0] === 'play' && r.back[1] === 3 && r.back[2] && r.back[3] && JSON.stringify(r.ratio) === '[0.5,0.5,1]', r);
  check('its clock is running, the tray numbers themselves are as they were, and play goes on', r.back[4] === 45 && r.back[5] === true && r.back[6] === 0 && r.back[7] === null && /Thêm 45 giây · bóng trở lại với 50% số lúc còi vang/.test(r.back[8]) && r.tray[0] === 3 && r.tray[1] === '64 32 8 4' && r.on[0] && r.on[1] && r.on[2] === 'play', r);
  r = await ev(() => {
    const P = __pb, a = {};
    let run = T.begin('normal', 12, [64, 32, 8]);
    run.revives = 1; run.timeLeft = 0.02; run.clockOn = true; P.S.paused = false;
    T.until(() => P.S.screen === 'revive', 4);
    a.none = [P.getLvl().left.length, document.getElementById('eStats').textContent];
    P.doRevive(); a.empty = [P.balls.length, run.clockOn, run.timeLeft, P.S.banner && P.S.banner.b];
    /* a boss level: the balls land their last blow and come back the same way */
    run = T.begin('normal', 20, [64, 32, 8]); P.S.paused = false;
    for (let i = 0; i < 3; i++) P.launchTile(i);
    T.until(() => P.balls.filter((b) => !b.launch).length >= 3, 6);
    const o = P.getLvl().boss; o.hp = o.hpMax = 1e9 * P.unit(20); run.target = o.hpMax; o.st = 'idle'; o.guard = 0;
    for (const b of P.balls) { b.v = 500 * P.unit(20); b.fl = null; }
    run.revives = 1; run.timeLeft = 0.02; run.clockOn = true;
    T.until(() => P.S.screen === 'revive', 4);
    const hp = o.hp; P.doRevive();
    a.boss = [o.hpMax - hp > 0, P.balls.filter((b) => !b.clone).length, P.balls.every((b) => b.v === 250 * P.unit(20)), P.S.screen];
    /* the story has the same extra period */
    run = T.begin('story', 12, [64, 32, 8]); P.S.paused = false;
    P.launchTile(0); T.until(() => P.balls.filter((b) => !b.launch).length >= 1, 6);
    P.balls[0].v = 300 * P.unit(12); P.balls[0].x = 200; P.balls[0].y = 80; P.balls[0].vy = -30;
    run.revives = 1; run.target = 1e30; run.timeLeft = 0.02; run.clockOn = true;
    T.until(() => P.S.screen === 'revive', 4); P.doRevive();
    a.story = [P.balls.length, P.balls[0] && P.balls[0].v / P.unit(12), P.story()];
    P.S.paused = true; P.goMenu();
    return a;
  });
  check('with nothing up at the buzzer an extra period is what it was: the clock waits for the first ball', r.none[0] === 0 && !/còi vang/.test(r.none[1]) && r.empty[0] === 0 && r.empty[1] === false && r.empty[2] === 45 && r.empty[3] === 'Thêm 45 giây cho màn này', r);
  check('on a boss level the balls land their last blow and come back the same way', r.boss[0] && r.boss[1] === 3 && r.boss[2] && r.boss[3] === 'play', r.boss);
  check('the story has the same extra period', r.story[0] === 1 && r.story[1] === 150 && r.story[2] === true, r.story);

  /* ---------- bots under the new rules ---------- */
  r = await ev(() => {
    const P = __pb, out = [];
    for (let k = 0; k < 3; k++) { const res = P.simRun({ mode: 'normal', maxLevel: 60 }); const u = P.baseVal(), ts = P.run.tiles.filter(Boolean).map((t) => t.v / u).sort((x, y) => y - x); out.push([res.level, res.stall ? 1 : 0, ts[0] / (ts[1] || 1), ts.every((v) => Math.abs(Math.log2(v) - Math.round(Math.log2(v))) < 1e-9)]); }
    return out;
  });
  check('bots play the endless mode to their wall without getting stuck, every number in the tray still a doubling of the level\'s own', r.every((q) => q[0] >= 12 && q[1] === 0 && q[3]), r);
  check('no page errors', errors.length === 0, errors);
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  await browser.close(); server.close();
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error('TEST FAILED', String(e).slice(0, 1200)); process.exit(1); });
