/* Checks for balls that carry several effects: two special numbers merged make one that has the effects of both.
   node fx.cjs */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const server = http.createServer((req, res) => {
  fs.readFile(path.join(ROOT, decodeURIComponent(req.url.split('?')[0])), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); res.end(d); });
});
let pass = 0, fail = 0;
function check(name, ok, info) { if (ok) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name + ' -> ' + JSON.stringify(info)); } }
(async () => {
  const PORT = +(process.env.PORT || 8811);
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
      /* an endless run standing at the start of level L with this tray: [number in units of the level, effects] */
      begin(L, tiles, cards, mode) {
        P.startGame(mode || 'normal'); P.S.paused = true;
        const run = P.run; run.level = L - 1; run.tiles.fill(null);
        for (const id in cards || {}) for (let i = 0; i < cards[id]; i++) P.applyUp(P.UP_BY_ID[id]);
        tiles.forEach((q) => { const t = P.addTile(q[0] * P.unit(L - 1)); t.type = q[1] || 'norm'; });
        run.money = 0; P.startLevel(L); P.S.paused = true; run.target = 1e300;
        return run;
      },
      tray() { const u = P.unit(P.run.level); return P.run.tiles.map((t) => t ? t.v / u + ':' + t.type : '-').join(' '); },
      step(sec) { for (let t = 0; t < sec; t += 4 * P.STEP) { for (let k = 0; k < 4; k++) P.tick(P.STEP); P.updateGame(4 * P.STEP, 4 * P.STEP); } },
      until(fn, max) { let t = 0; while (!fn() && t < (max || 60)) { this.step(0.1); t += 0.1; } return t; },
      /* a ball of these effects, standing still in the open */
      ball(type, v) { const b = P.newBall(null, v || 100, type); b.x = 210; b.y = 300; b.launch = false; b.noFlip = false; b.saveT = 0; return b; },
      /* what one touch of a bumper of this kind adds to it */
      touch(type, kind) { const o = P.getLvl().objs.find((q) => q.kind === kind && !q.mv) || P.getLvl().objs.find((q) => q.kind === kind); const b = this.ball(type); P.getLvl().objs.forEach((q) => { q.cd = 0; }); P.hitObject(o, b, 0, -1); return { gain: b.v - 100, bombN: b.bombN }; },
    };
  });

  /* ---------- putting effects together ---------- */
  let r = await ev(() => {
    const P = __pb, J = P.fxJoin, a = {};
    a.join = [J('norm', 'fire'), J('gold', 'norm'), J('gold', 'fire'), J('fire', 'gold'), J('gold+fire', 'fire+zap'), J('fire', 'fire'), J('norm', 'norm'), J('gold+fire+zap', 'zap+gold')];
    a.has = [P.fxHas('gold+fire', 'fire'), P.fxHas('gold+fire', 'gold'), P.fxHas('twin+mag', 'mag'), P.fxHas('gold', 'go'), P.fxHas('norm', 'fire'), P.fxHas('magma+x', 'mag'), P.fxHas('fire', 'fire')];
    a.main = [P.fxMain('gold+fire'), P.fxMain('fire'), P.fxMain('norm'), P.fxList('norm').length, P.fxList('zap+twin+mag').join()];
    a.name = [P.fxName('fire'), P.fxName('gold+fire'), P.fxName('fire+gold+ghost'), P.fxName('fire+gold+ghost+zap+bomb'), P.fxName('norm')];
    a.all = J(J(J(J(J(J('fire', 'gold'), 'ghost'), 'zap'), 'bomb'), 'twin'), 'mag'); a.max = P.ECON.fxMax;
    P.ECON.fxMax = 2; a.cap = [J('gold+fire', 'zap'), J('gold', 'zap+fire')]; P.ECON.fxMax = 1; a.one = [J('gold', 'fire'), J('norm', 'fire')]; P.ECON.fxMax = 7;
    return a;
  });
  check('two kinds joined keep both, in the order they came: the one that was there first', JSON.stringify(r.join) === '["fire","gold","gold+fire","fire+gold","gold+fire+zap","fire","norm","gold+fire+zap"]', r.join);
  check('a ball has an effect when it is one of those it carries, and only then', JSON.stringify(r.has) === '[true,true,true,false,false,false,true]', r.has);
  check('its first effect is the one that gives it its colour in sparks and rings', JSON.stringify(r.main) === '["gold","fire","norm",0,"zap,twin,mag"]', r.main);
  check('it is named by what it carries', JSON.stringify(r.name) === '["BÓNG LỬA","VÀNG + LỬA","LỬA + VÀNG + MA","LỬA + VÀNG + MA +2","BÓNG THƯỜNG"]', r.name);
  check('one ball can carry all seven; the limit is a setting', r.all === 'fire+gold+ghost+zap+bomb+twin+mag' && r.max === 7 && JSON.stringify(r.cap) === '["gold+fire","gold+zap"]' && JSON.stringify(r.one) === '["gold","fire"]', r);

  /* ---------- merging in the tray ---------- */
  r = await ev(() => {
    const P = __pb, a = {};
    delete P.S.prof.tut.mix;
    T.begin(12, [[8, 'gold'], [8, 'fire'], [4, 'zap'], [4], [2], [2, 'mag']]);
    a.start = T.tray();
    a.m1 = [P.doMerge(1, 0), T.tray(), P.S.prof.tut.mix];                 /* fire dropped onto gold */
    a.m2 = [P.doMerge(3, 2), T.tray()];                                   /* a plain number onto a special one */
    a.m3 = [P.doMerge(5, 4), T.tray()];                                   /* a special one onto a plain number */
    P.addTile(16 * P.unit(12)).type = 'fire';
    a.m4 = [P.doMerge(0, 1), T.tray()];                                   /* gold+fire onto fire: nothing is lost, fire counts once */
    a.has = ['fire', 'gold', 'zap', 'mag', 'ghost'].map((k) => P.hasBall(k));
    P.S.prof.ach = {}; P.onCard(); a.kinds = [!!P.S.prof.ach.balls3, !!P.S.prof.ach.balls5];
    a.note = ['fire', 'gold', 'ghost'].map((k) => { P.S.offer = [P.UP_BY_ID[k]]; return P.upNote ? P.upNote(P.UP_BY_ID[k]) : null; });
    P.render();
    return a;
  });
  check('a special number dropped onto another makes one that carries both effects, and the game says so once', r.start === '8:gold 8:fire 4:zap 4:norm 2:norm 2:mag - -' && r.m1[0] === true && r.m1[1] === '16:gold+fire - 4:zap 4:norm 2:norm 2:mag - -' && r.m1[2] === 1, r);
  check('a plain number and a special one still make the special one, whichever is dropped', r.m2[0] && r.m2[1] === '16:gold+fire - 8:zap - 2:norm 2:mag - -' && r.m3[0] && r.m3[1] === '16:gold+fire - 8:zap - 4:mag - - -', [r.m2, r.m3]);
  check('an effect both of them have counts once', r.m4[0] && r.m4[1] === '- 32:fire+gold 8:zap - 4:mag - - -', r.m4);
  check('the cards and achievements that ask what balls the tray holds count every effect a ball carries', JSON.stringify(r.has) === '[true,true,true,true,false]' && JSON.stringify(r.kinds) === '[true,false]', r);

  /* ---------- each effect still does its work on a ball that carries others ---------- */
  r = await ev(() => {
    const P = __pb, a = {};
    const run = T.begin(12, [[8, 'gold+ghost+twin'], [4, 'fire+bomb'], [2]]);
    a.m = [run.m.gold, run.m.ghost, run.m.twin, run.m.fire, run.m.bombN];
    a.gold = [P.payOf(T.ball('fire+gold')) / P.payOf(T.ball('fire')), P.payOf(T.ball('gold')) / P.payOf(T.ball('norm')), P.payOf(T.ball('zap+mag')) / P.payOf(T.ball('norm'))];
    a.ghost = [T.ball('fire+ghost').ghost, T.ball('ghost').ghost, T.ball('fire+gold').ghost];
    const plain = T.touch('norm', 'add').gain;
    a.fire = [T.touch('gold+fire', 'add').gain / plain, T.touch('fire', 'add').gain / plain, T.touch('gold+mag', 'add').gain / plain];
    a.bomb = [T.touch('gold+bomb', 'add').bombN, T.touch('bomb', 'add').bombN, T.touch('gold+fire', 'add').bombN];
    a.zap = [T.touch('gold+zap', 'add').gain > plain, T.touch('zap', 'add').gain > plain];
    /* the magnet, near the basket */
    const h = P.getLvl().hoops[0];
    /* (out on the open side of the hoop, above it; how fast it is going towards the hoop a moment later) */
    const pull = (type) => { const b = T.ball(type); b.x = h.bx + h.dir * 70; b.y = h.y - 70; b.vx = 0; b.vy = 0; P.balls.length = 0; P.balls.push(b); for (let k = 0; k < 6; k++) P.tick(P.STEP); P.balls.length = 0; return -b.vx * h.dir; };
    a.magv = [pull('gold+mag'), pull('mag'), pull('gold+fire')];
    a.mag = [a.magv[0] > 1, a.magv[1] > 1, Math.abs(a.magv[2]) < 0.01];
    /* twins: the ball itself keeps everything, its brothers are plain twins */
    P.balls.length = 0; P.S.paused = false; P.launchTile(0); T.until(() => P.balls.length > 0, 3);
    a.twin = [P.balls.length, P.balls.map((b) => b.type).join(' '), P.balls.map((b) => b.ghost).join(' '), P.balls.map((b) => Math.round(P.payOf(b) / P.payOf(T.ball('norm', b.v)))).join(' ')];
    P.launchTile(1); T.step(0.6); P.render(); P.S.paused = true;
    a.out = P.balls.length;
    return a;
  });
  check('gold pays double on a ball that carries other effects too, and only where gold is', r.gold[0] === r.m[0] && r.gold[1] === r.m[0] && r.gold[2] === 1, r);
  check('a ghost among its effects gives it its second life', JSON.stringify(r.ghost) === JSON.stringify([r.m[1], r.m[1], 0]), r.ghost);
  check('fire counts a bumper twice, a bomb counts its touches, lightning jumps on', r.fire[0] === 2 && r.fire[1] === 2 && r.fire[2] === 1 && JSON.stringify(r.bomb) === '[1,1,0]' && r.zap[0] && r.zap[1], r);
  check('a magnet among its effects pulls it to the basket', JSON.stringify(r.mag) === '[true,true,true]', r.mag);
  check('a twin among its effects splits it; the ball keeps everything, its brothers are plain twins', r.twin[0] === 1 + r.m[2] && r.twin[1] === 'gold+ghost+twin twin' && r.twin[2] === r.m[1] + ' 0' && r.twin[3] === r.m[0] + ' 1' && r.out >= 2, r.twin);

  /* ---------- the joy mode folds numbers by itself: it keeps what both carried too ---------- */
  r = await ev(() => {
    const P = __pb, a = {};
    P.S.joyFree = true;
    const run = T.begin(8, [[8, 'gold'], [8], [4], [2], [32], [64]], null, 'joy');
    run.slots = 6; run.money = 1e30;
    a.mode = P.buyMode();
    a.ok = P.doBuy(); a.tray = T.tray();
    P.S.joyFree = false; P.goMenu();
    return a;
  });
  check('a number folded in the joy mode keeps the effect', r.mode === 3 && r.ok === true && /16:gold/.test(r.tray), r);

  check('no page errors', errors.length === 0, errors.slice(0, 3));
  console.log(pass + ' passed, ' + fail + ' failed');
  await browser.close(); server.close();
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error('FAILED', String(e).slice(0, 900)); process.exit(1); });
