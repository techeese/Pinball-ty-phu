/* Đấu Trùm, checked the way a player meets it: real taps and drags on the canvas, real buttons in the overlays. */
const { chromium } = require('playwright');
const path = require('path');
const log = [];
let fails = 0;
function check(name, ok, info) { if (!ok) fails++; log.push((ok ? 'PASS ' : 'FAIL ') + name + (ok || info === undefined ? '' : ' -> ' + JSON.stringify(info))); }
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 420, height: 790 } });
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message + ' @ ' + (e.stack || '').split('\n').slice(1, 3).join(' | ')));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  const url = 'file://' + path.resolve(__dirname, '../dist/index.html') + '#dev';
  await page.goto(url);
  await page.evaluate(() => localStorage.clear());
  await page.reload(); await page.waitForTimeout(500);
  const st = (f, a) => page.evaluate(f, a);
  const HUD = 58;
  const tap = async (x, y) => { await page.mouse.click(x, y); };
  const drag = async (x1, y1, x2, y2) => { await page.mouse.move(x1, y1); await page.mouse.down(); for (let i = 1; i <= 8; i++) { await page.mouse.move(x1 + ((x2 - x1) * i) / 8, y1 + ((y2 - y1) * i) / 8); await page.waitForTimeout(12); } await page.mouse.up(); };
  /* hold the table still so a ball cannot change what is being checked */
  const freeze = () => st(() => { __pb.balls.length = 0; for (const t of __pb.run.tiles) if (t) { t.st = 'cool'; t.cool = 9999; t.coolMax = 9999; } });

  /* ---- the menu and the way in ---- */
  const m0 = await st(() => [!!document.getElementById('bBoss'), document.getElementById('bossSub').textContent, document.querySelector('#bBoss .new').textContent]);
  check('the menu offers Đấu Trùm, marked as new', m0[0] && /hạ trùm/.test(m0[1]) && m0[2] === 'MỚI', m0);
  await page.click('#bBoss'); await page.waitForTimeout(500);
  const c0 = await st(() => [document.getElementById('ovStory').classList.contains('on'), document.getElementById('stCap').textContent, document.getElementById('stTitle').textContent, document.getElementById('stBody').children.length, __pb.S.paused]);
  check('the first visit opens with the court\'s story card and the game waits behind it', c0[0] && c0[1] === 'SÂN 1' && /xóm Đình/.test(c0[2]) && c0[3] >= 4 && c0[4] === true, c0);
  await page.click('#bStory'); await page.waitForTimeout(400);
  const s0 = await st(() => { const A = __pb.AR(), o = __pb.lvl.boss; return [__pb.run.mode, __pb.S.paused, !!document.querySelector('.ov.on'), __pb.run.tiles.filter(Boolean).length, __pb.run.money, __pb.slotsOpen(), __pb.drawCost(), o.def.name, o.hpMax, A.court, A.c.boss, __pb.run.m.auto]; });
  check('it starts with one ball, pocket money for two pieces, four open slots and the first boss', JSON.stringify(s0) === JSON.stringify(['boss', false, false, 1, 60, 4, 24, 'Cột Rổ Lung Lay', 15, 0, 0, true]), s0);
  await page.waitForTimeout(2600);
  check('the ball launches itself and flippers play themselves', await st(() => __pb.balls.length === 1 && __pb.run.tiles[0].st === 'play'));

  /* ---- drawing gear with the button ---- */
  await freeze();
  const g = await st(() => __pb.arenaTrayGeom());
  const cash = await st(() => __pb.run.money);
  await tap(g.buy.x + g.buy.w / 2, g.buy.y + g.buy.h / 2); await page.waitForTimeout(150);
  await tap(g.buy.x + g.buy.w / 2, g.buy.y + g.buy.h / 2); await page.waitForTimeout(150);
  const d1 = await st(() => { const A = __pb.AR(); return [A.c.gear.filter(Boolean).length, A.c.draws, __pb.run.money, __pb.lvl.gearAt.filter(Boolean).length, __pb.lvl.objs.filter((o) => o.gear).length, A.c.gear.every((q, i) => !q || i < 4), __pb.drawCost()]; });
  check('two taps on BỐC ĐỒ put two pieces on open slots and the price climbs', d1[0] === 2 && d1[1] === 2 && d1[2] === cash - 24 - 32 && cash >= 60 && cash <= 64 && d1[3] === 2 && d1[4] === 2 && d1[5] && d1[6] === 41, d1);
  await tap(g.buy.x + g.buy.w / 2, g.buy.y + g.buy.h / 2); await page.waitForTimeout(150);
  check('without the money the button draws nothing', await st((m) => __pb.AR().c.draws === 2 && __pb.run.money === m, cash - 56));

  /* ---- moving, swapping, merging, selling ---- */
  await st(() => { const A = __pb.AR(); for (let i = 0; i < 4; i++) __pb.takeGear(i); __pb.putGear(0, 'cone', 1); __pb.putGear(1, 'cone', 1); __pb.putGear(2, 'board', 1); });
  const sl = await st(() => __pb.lvl.slots.slice(0, 5));
  const P = (i) => [sl[i][0], sl[i][1] + HUD];
  /* the piece is carried a little above the finger, and lands where it is seen */
  await drag(P(2)[0], P(2)[1], P(3)[0], P(3)[1] + 30); await page.waitForTimeout(150);
  const mv = await st(() => [__pb.AR().c.gear.map((q) => q && q[0] + q[1]), __pb.lvl.gearAt[3] && [__pb.lvl.gearAt[3].x, __pb.lvl.gearAt[3].y, __pb.lvl.gearAt[3].gear], !!__pb.lvl.gearAt[2]]);
  check('dragging a piece to an empty slot moves it there', mv[0][3] === 'board1' && mv[0][2] === null && mv[1][0] === sl[3][0] && mv[1][1] === sl[3][1] && mv[2] === false, mv);
  await drag(P(3)[0], P(3)[1], P(0)[0], P(0)[1] + 30); await page.waitForTimeout(150);
  const sw = await st(() => __pb.AR().c.gear.map((q) => q && q[0] + q[1]));
  check('dropping it on a different piece swaps the two', sw[0] === 'board1' && sw[3] === 'cone1' && sw[1] === 'cone1', sw);
  await drag(P(3)[0], P(3)[1], P(1)[0], P(1)[1] + 30); await page.waitForTimeout(150);
  const mg = await st(() => [__pb.AR().c.gear.map((q) => q && q[0] + q[1]), __pb.lvl.gearAt[1].tier, __pb.lvl.gearAt[1].label, __pb.AR().flags.merged]);
  check('dropping it on the same piece of the same tier merges them into the next tier', mg[0][1] === 'cone2' && mg[0][3] === null && mg[1] === 2 && mg[2] === '+3' && mg[3] === 1, mg);
  await drag(P(2)[0], P(2)[1], P(3)[0], P(3)[1] + 30); await page.waitForTimeout(100);
  check('an empty slot cannot be picked up', await st(() => __pb.AR().c.gear.filter(Boolean).length === 2));
  await drag(P(1)[0], P(1)[1], sl[4][0], sl[4][1] + HUD + 30); await page.waitForTimeout(100);
  check('a slot that is not open yet takes nothing', await st(() => __pb.AR().c.gear[1] && !__pb.AR().c.gear[4]));
  await tap(P(1)[0], P(1)[1]); await page.waitForTimeout(150);
  check('a tap on a piece says what it is and does', /Cọc tập cấp 2.*làm bóng lớn.*cộng 3 lần số gốc/.test(await st(() => (__pb.S.hint || {}).text || '')), await st(() => __pb.S.hint && __pb.S.hint.text));
  const fl0 = await st(() => __pb.flips[0].press + __pb.flips[1].press);
  await page.mouse.move(60, 400); await page.mouse.down(); await page.waitForTimeout(60);
  const fl1 = await st(() => [__pb.flips[0].press, __pb.flips[1].press]);
  await page.mouse.up(); await page.waitForTimeout(60);
  check('a press on the open court is still a flipper press', fl0 === 0 && fl1[0] === 1 && fl1[1] === 0 && (await st(() => __pb.flips[0].press)) === 0, fl1);
  const m1 = await st(() => __pb.run.money);
  await drag(P(1)[0], P(1)[1], g.buy.x + g.buy.w / 2, g.buy.y + g.buy.h / 2); await page.waitForTimeout(150);
  const sold = await st(() => [__pb.AR().c.gear.filter(Boolean).length, __pb.run.money, __pb.AR().c.money]);
  check('dragging a piece down to the button sells it', sold[0] === 1 && sold[1] === m1 + 24 && sold[2] === sold[1], [m1, sold]);

  /* ---- a ball and the boss ---- */
  const hit = await st(() => { const P = __pb, o = P.lvl.boss; o.st = 'idle'; const hp0 = o.hp, m0 = P.run.money; const b = { id: 9001, v: 7, x: o.x, y: o.y - o.r - 10, vx: 0, vy: 0, r: 14 }; P.bossHit(o, b); const one = [hp0 - o.hp, P.run.money - m0, P.run.earned === o.hpMax - o.hp, P.AR().c.hp === o.hp]; P.bossHit(o, b); return one.concat([hp0 - o.hp]); });
  check('a touch takes the ball\'s number off the boss, pays that much, and the same ball cannot hit twice in one instant', JSON.stringify(hit) === JSON.stringify([7, 7, true, true, 7]), hit);
  const blk = await st(() => { const P = __pb, o = P.lvl.boss; P.bossMove(o, 'block'); const hp0 = o.hp; const b = { id: 9002, v: 5, x: o.x, y: o.y + o.r + 10, vx: 0, vy: -200, r: 14 }; P.bossHit(o, b); return [o.st, hp0 - o.hp, b.vy > 800]; });
  check('while he blocks a ball does nothing and is slapped down', JSON.stringify(blk) === JSON.stringify(['block', 0, true]), blk);
  const wh = await st(() => { const P = __pb, o = P.lvl.boss; o.st = 'idle'; P.putGear(2, 'cone', 3); P.putGear(3, 'shoe', 1); P.bossMove(o, 'whistle'); return P.lvl.gearAt.map((q) => q && [q.gear + q.tier, q.pen > 0]); });
  check('the whistle bans the best piece for a while', wh[2][1] === true && wh.filter((q) => q && q[1]).length === 1, wh);
  const wh2 = await st(() => { const P = __pb, o = P.lvl.boss; for (const q of P.lvl.gearAt) if (q) q.pen = 0; o.last = true; P.bossMove(o, 'whistle'); o.last = false; const n = P.lvl.gearAt.filter((q) => q && q.pen > 0).length; for (const q of P.lvl.gearAt) if (q) q.pen = 0; return n; });
  check('a court\'s own boss bans two', wh2 === 2, wh2);
  const heal = await st(() => { const P = __pb, o = P.lvl.boss, keep = o.hpMax; o.hpMax = 1000; o.hp = 500; P.bossMove(o, 'heal'); const r = [o.hp, P.run.earned === o.hpMax - o.hp]; o.hpMax = keep; o.hp = 5; P.run.earned = keep - 5; return r; });
  check('drinking gives him a little health back', heal[0] === 540 && heal[1], heal);
  /* what each kind of gear does to a ball, by the game's own rule for a touch */
  const gh = await st(() => {
    const P = __pb, B = P.lvl.boss, out = {};
    const ball = (v) => ({ id: 9500 + Math.floor(Math.random() * 400), v, x: 200, y: 400, vx: 10, vy: 50, r: 14, hits: 0, stuckT: 0, saveT: 0, pop: 0 });
    const keepMoney = P.run.money;
    const mk = (key, tier) => P.putGear(0, key, tier);
    let o = mk('cone', 2), b = ball(10); P.gearHit(o, b, true); out.cone = b.v;                                  /* +3 times the base (1) */
    o = mk('fan', 3); b = ball(10); P.gearHit(o, b, true); out.fan = b.v;                                        /* +ceil(8 * 0.6) = 5 */
    o = mk('board', 2); b = ball(10); P.gearHit(o, b, true); const once = b.v; P.gearHit(o, b, true); out.board = [once, b.v];   /* x1.5, once for this ball */
    const b2 = ball(10); P.gearHit(o, b2, true); out.board.push(b2.v);                                           /* another ball can still use it */
    o = mk('shoe', 1); b = ball(10); P.gearHit(o, b, true); const t1 = [b.v, b.vy < -200, Math.abs(b.x + b.vx * 0.3 - B.x) < 60, o.cd > 2]; P.gearHit(o, b, true); out.shoe = t1.concat([b.v]);   /* +1, sent at the boss, then it rests */
    o = mk('bottle', 1); b = ball(10); P.gearHit(o, b, true); const s1 = [b.saveT, o.cd]; b.saveT = 0; P.gearHit(o, b, true); out.bottle = s1.concat([b.saveT]);                   /* 4 s of safety, 12 s rest */
    o = mk('pig', 2); b = ball(10); const m0 = P.run.money; for (let i = 0; i < 4; i++) P.gearHit(o, b, true); out.pig = [P.run.money - m0, o.off, b.v];             /* breaks on the 4th touch, pays 5 times the ball as it then is */
    o = mk('feed', 2); out.feed = [o.kind, o.sensor, o.label];
    P.takeGear(0); P.run.money = keepMoney; P.AR().c.money = keepMoney;
    return out;
  });
  check('each kind of gear does its own thing to a ball', JSON.stringify(gh) === JSON.stringify({ cone: 13, fan: 15, board: [15, 15, 15], shoe: [11, true, true, true, 11], bottle: [4, 12, 0], pig: [70, true, 14], feed: ['cannon', true, '×1.9'] }), gh);
  const kill = await st(() => { const P = __pb, o = P.lvl.boss, A = P.AR(); o.st = 'idle'; const m0 = P.run.money; P.bossHit(o, { id: 9003, v: 500, x: o.x, y: o.y - 60, vx: 0, vy: 0, r: 14 }); return [o.st, A.kills, A.cups, A.c.boss, A.c.hp, P.run.money - m0, P.skillOpen(P.SKILLS[0]), P.skillOpen(P.SKILLS[1])]; });
  check('the blow that empties him ends him: a trophy, his health and a bounty in money, the first skill opens', JSON.stringify(kill) === JSON.stringify(['out', 1, 1, 1, -1, 5 + 4, true, false]), kill);
  await page.waitForTimeout(2300);
  const nx = await st(() => { const o = __pb.lvl.boss; return [o.def.name, o.hpMax, o.hp, o.ix, __pb.run.target, __pb.run.earned, __pb.lvl.objs.filter((q) => q.kind === 'boss').length]; });
  check('the next boss walks on with his own health', JSON.stringify(nx) === JSON.stringify(['Trọng Tài Tuýt', 60, 60, 1, 60, 0, 1]), nx);

  /* ---- skills ---- */
  await st(() => { const P = __pb; P.lvl.boss.st = 'idle'; P.balls.push({ id: 9100, x: 100, y: 500, vx: 0, vy: 0, r: 14, v: 9, type: 'norm', tile: 0, clone: true, rot: 0, pop: 0, age: 1, hits: 0, launch: false, noFlip: false, saveT: 0, ghost: false, dunkCd: 0, dunks: 0, bombN: 0, trail: [], flight: 0, cannon: 0, held: null, stuckT: 0, ax: 0, ay: 0, dead: false, base: 1, tier: 0, clashCd: 0, portCd: 0, life: 0 }); });
  const sp = await st(() => __pb.SKILL_POS);
  /* slow the table right down so the moment after the tap can be looked at */
  await st(() => { __pb.S.ts = 0.01; __pb.S.slowT = 0; });
  await tap(sp[0][0], sp[0][1] + HUD); await page.waitForTimeout(60);
  const dk = await st(() => { const b = __pb.balls.find((q) => q.id === 9100); return [b && b.slam, b && Math.abs(b.x - __pb.lvl.boss.x) < 12, b && b.y < __pb.lvl.boss.y, __pb.skillLeft(__pb.SKILLS[0]) > 15, __pb.flips[0].press]; });
  check('the round button in the corner sends the biggest ball down on the boss, and then rests', dk[0] === 4 && dk[1] && dk[2] && dk[3] && dk[4] === 0, dk);
  await st(() => { __pb.S.ts = 1; });
  await page.waitForTimeout(200);
  const dk2 = await st(() => { const d = __pb.lvl.boss.hpMax - __pb.lvl.boss.hp; __pb.balls.length = 0; return [d]; });
  check('that slam is worth four times the ball', dk2[0] === 36, dk2);
  const left = await st(() => __pb.skillLeft(__pb.SKILLS[0]));
  await tap(sp[0][0], sp[0][1] + HUD); await page.waitForTimeout(60);
  check('a resting skill does nothing', await st((l) => __pb.lvl.boss.hpMax - __pb.lvl.boss.hp === 36 && __pb.skillLeft(__pb.SKILLS[0]) <= l, left));
  await tap(sp[1][0], sp[1][1] + HUD); await page.waitForTimeout(60);
  check('a skill that is not open yet has no button', await st(() => !__pb.skillOpen(__pb.SKILLS[1]) && !(__pb.lvl.boss.stun > 0)));
  const to = await st(() => { const P = __pb; P.AR().kills = 6; P.lvl.gearAt[2].pen = 5; const ok = P.useSkill('timeout'); const o = P.lvl.boss; const a = [ok, o.stun > 5, P.lvl.gearAt[2].pen]; const f = P.useSkill('fast'); return a.concat([f, P.run.feverT > 7]); });
  check('HỘI Ý freezes the boss and lifts bans; PHẢN CÔNG doubles everything for a while', JSON.stringify(to) === JSON.stringify([true, true, 0, true, true]), to);

  /* ---- the locker room ---- */
  await freeze();
  await st(() => { __pb.run.money = 5000; __pb.AR().c.money = 5000; __pb.AR().cups = 9; });
  await tap(g.upg.x + g.upg.w / 2, g.upg.y + g.upg.h / 2); await page.waitForTimeout(450);
  const sh = await st(() => [document.getElementById('ovArena').classList.contains('on'), __pb.S.paused, document.querySelectorAll('#arBody .sg').length, document.getElementById('arHead').textContent]);
  check('NÂNG CẤP opens the locker room and stops the table', sh[0] && sh[1] && sh[2] === 5 && /\$5K.*9 cúp/.test(sh[3]), sh);
  await page.click('#au-slot'); await page.waitForTimeout(80);
  await page.click('#au-ball'); await page.waitForTimeout(80);
  await page.click('#au-base'); await page.waitForTimeout(80);
  await page.click('#au-net'); await page.waitForTimeout(80);
  const up = await st(() => { const P = __pb; return [P.slotsOpen(), P.run.slots, P.run.tiles.filter(Boolean).length, P.ballBase(), P.run.tiles.filter(Boolean).map((t) => t.v), P.lvl.gearAt[2].label, P.run.m.net, P.run.money, P.run.m.add]; });
  check('buying there opens a slot, adds a ball, pumps the balls up (gear follows), hangs a net', JSON.stringify(up) === JSON.stringify([5, 2, 2, 2, [2, 2], '+16', 1, 5000 - 80 - 300 - 120 - 1000, 2]), up);
  await page.click('#arTabCup'); await page.waitForTimeout(100);
  await page.click('#at-power'); await page.waitForTimeout(80);
  await page.click('#at-power'); await page.waitForTimeout(80);
  const tr = await st(() => [__pb.AR().tree.power, __pb.AR().cups, __pb.dmgK(), __pb.run.m.hoopMul, document.querySelector('#at-power .no').textContent]);
  check('trophies buy what stays for good', JSON.stringify(tr) === JSON.stringify([2, 9 - 2 - 3, 1.4, 1.4, '2/60']), tr);
  await page.click('#arTabMap'); await page.waitForTimeout(100);
  const mp = await st(() => document.getElementById('arBody').textContent);
  check('the road lists the court, the boss in front, the skills and what the gear does', /Sân xi măng xóm Đình/.test(mp) && /Trọng Tài Tuýt/.test(mp) && /ÚP RỔ/.test(mp) && /Cọc tập/.test(mp) && /CHẮN BÓNG/.test(mp), mp.slice(0, 120));
  await page.click('#bArBack'); await page.waitForTimeout(400);
  check('leaving it starts the table again and saves', await st(() => !__pb.S.paused && !document.querySelector('.ov.on') && JSON.parse(localStorage.getItem('pinball-ty-phu-v1')).prof.arena.c.up.ball === 1));

  /* ---- nothing here counts towards the tunes ---- */
  const sg = await st(() => { const b0 = __pb.bounces(); __pb.S.melT = -9; const r = __pb.bounceNote(false); return [r, __pb.bounces() - b0]; });
  check('bounces here play the tune but are not counted towards new tunes', sg[0] === true && sg[1] === 0, sg);

  /* ---- pause, settings, and the way back ---- */
  await tap(420 - 24, 17); await page.waitForTimeout(450);
  check('pause works here too and says where the player is', await st(() => __pb.S.paused && document.getElementById('ovPause').classList.contains('on') && /Sân 1.*xóm Đình.*cúp/.test(document.getElementById('pBuild').textContent)), await st(() => document.getElementById('pBuild').textContent));
  await page.click('#bSetP'); await page.waitForTimeout(450);
  await page.click('#bAuto'); await page.waitForTimeout(80);
  check('the flipper switch works in this mode and is remembered with the court', await st(() => __pb.run.m.auto === false && __pb.AR().flags.manual === 1));
  await page.click('#bAuto'); await page.waitForTimeout(80);
  await page.click('#bSetBack'); await page.waitForTimeout(450);
  await page.click('#bQuit'); await page.waitForTimeout(500);
  const bk = await st(() => [__pb.S.demo, document.getElementById('ovMenu').classList.contains('on'), document.getElementById('bossSub').textContent, __pb.run.mode]);
  check('back on the menu the button says where the court stands', bk[0] && bk[1] && /sân 1 · đã hạ 6 trùm/.test(bk[2]) && bk[3] === 'joy', bk);

  /* ---- closing the page and coming back ---- */
  const before = await st(() => JSON.stringify(__pb.S.prof.arena.c));
  await page.reload(); await page.waitForTimeout(600);
  await page.click('#bBoss'); await page.waitForTimeout(500);
  const af = await st(() => { const A = __pb.AR(), c = JSON.parse(JSON.stringify(A.c)); return [!!document.querySelector('.ov.on'), JSON.stringify(c.gear), c.up, c.boss, c.hp, __pb.run.money, __pb.lvl.boss.hp, __pb.run.tiles.filter(Boolean).length, __pb.lvl.gearAt.filter(Boolean).length, A.tree.power]; });
  const bf = JSON.parse(before);
  check('the court is exactly as it was left: gear, upgrades, money, the boss and his health', af[0] === false && JSON.stringify(JSON.parse(af[1]).filter(Boolean)) === JSON.stringify(bf.gear.filter(Boolean)) && JSON.parse(af[1])[2][0] === 'cone' && af[2].ball === 1 && af[3] === 1 && af[4] === bf.hp && af[5] === bf.money && af[6] === bf.hp && af[7] === 2 && af[8] === bf.gear.filter(Boolean).length && af[9] === 2, [af, bf]);

  /* ---- time away ---- */
  await st(() => { __pb.goMenu(); const A = __pb.S.prof.arena; A.rate = 5; A.seen = Date.now() - 3 * 3600 * 1000; A.court = 0; __pb.saveBest(); });
  const m2 = await st(() => __pb.S.prof.arena.c.money);
  await page.click('#bBoss'); await page.waitForTimeout(500);
  const aw = await st(() => [document.getElementById('ovStory').classList.contains('on'), document.getElementById('stCap').textContent, document.getElementById('stBody').textContent, __pb.AR().c.money, __pb.run.money]);
  check('after three hours away the court has earned its rate at half pace for the two hours that count', aw[0] && aw[1] === 'LÚC BẠN VẮNG' && /3 giờ 0 phút.*2 giờ đầu/.test(aw[2]) && /\+\$18K/.test(aw[2]) && aw[3] === m2 + 18000 && aw[4] === aw[3], [m2, aw]);
  await page.click('#bStory'); await page.waitForTimeout(400);
  check('the card closes and the table runs', await st(() => !__pb.S.paused && !document.querySelector('.ov.on')));
  const aw2 = await st(() => { const A = __pb.AR(); A.court = 2; A.frac = 0; A.rate = 0; A.seen = Date.now() - 5400 * 1000; const c0 = A.cups; const r = __pb.arenaAway(); A.court = 0; return [r && r.cups, A.cups - c0, r && r.cash]; });
  check('finished courts send their trophies by the hour while away', JSON.stringify(aw2) === JSON.stringify([3, 3, 0]), aw2);

  /* ---- winning a court ---- */
  await freeze();
  const cw = await st(() => { const P = __pb, A = P.AR(); A.c.boss = 5; A.c.hp = -1; P.startGame('boss'); const o = P.lvl.boss; o.st = 'idle'; const info = [o.def.name, o.last, o.hpMax]; P.bossHit(o, { id: 9200, v: 1e9, x: o.x, y: o.y - 60, vx: 0, vy: 0, r: 14 }); return info.concat([A.c.won, A.cups]); });
  check('the last boss of a court is its own boss, with far more health', cw[0] === 'Vua Sân Xi Măng' && cw[1] === true && cw[2] === 49000 && cw[3] === 1, cw);
  await page.waitForTimeout(2400);
  const cc = await st(() => { const A = __pb.AR(); return [document.getElementById('ovStory').classList.contains('on'), document.getElementById('stCap').textContent, document.getElementById('bStory').textContent, A.court, A.c.boss, A.c.money, A.c.gear.filter(Boolean).length, A.done.length, JSON.parse(localStorage.getItem('pinball-ty-phu-v1')).prof.arena.court]; });
  check('winning it shows the court\'s closing card; the save has already moved on to a fresh court', cc[0] && /^XONG SÂN 1/.test(cc[1]) && cc[2] === 'SANG SÂN MỚI' && cc[3] === 1 && cc[4] === 0 && cc[5] === 60 && cc[6] === 0 && cc[7] === 1 && cc[8] === 1, cc);
  await page.click('#bStory'); await page.waitForTimeout(500);
  const c2 = await st(() => [document.getElementById('ovStory').classList.contains('on'), document.getElementById('stCap').textContent, document.getElementById('stTitle').textContent]);
  check('then the next court introduces itself', c2[0] && c2[1] === 'SÂN 2' && /trường Làng/.test(c2[2]), c2);
  await page.click('#bStory'); await page.waitForTimeout(500);
  const c3 = await st(() => { const P = __pb, A = P.AR(), o = P.lvl.boss; return [P.S.paused, o.def.name, o.hpMax, P.run.money, P.run.tiles.filter(Boolean).length, P.slotsOpen(), P.lvl.slots.length, P.courtDef().pool.length, P.ballBase(), A.tree.power, A.cups > 0, P.lvl.objs.filter((q) => q.kind === 'peg').length]; });
  check('the new court starts small again (one ball, pocket money, four slots) but keeps trophies and what they bought', JSON.stringify(c3) === JSON.stringify([false, 'Thầy Giám Thị', 15, 60, 1, 4, 9, 5, 1, 2, true, 2]), c3);
  const far = await st(() => { const P = __pb; const a = P.courtDef(3), b = P.courtDef(3), c = P.courtDef(40); return [a === b, a.bosses.length, a.name, c.name, c.bosses.every((q) => q.name && q.look && q.in && q.out && q.moves.length >= 1), P.bossHp(40, 0), P.bossHp(40, 1) > P.bossHp(0, 1)]; });
  check('past the written story courts are made up, always the same ones, with full casts; they open as small and climb faster', far[0] && far[1] === 6 && /^Giải /.test(far[2]) && /^Giải /.test(far[3]) && far[4] && far[5] === 15 && far[6], far);

  /* ---- a reload in the middle ---- */
  const snap = await st(() => __pb.snapshot());
  check('a hot reload only needs to know the mode: the court is in the save', snap.run && snap.run.mode === 'boss', snap);
  const rs = await st((s) => { __pb.goMenu(); const ok = __pb.restore(s); return [ok, __pb.run.mode, __pb.S.demo, __pb.AR().court, !!__pb.lvl.boss]; }, snap);
  check('and comes back into it', JSON.stringify(rs) === JSON.stringify([true, 'boss', false, 1, true]), rs);
  /* a save from before the mode existed, and a broken one */
  const ld = await st(() => { const a = __pb.arenaLoad(null), b = __pb.arenaLoad({ court: 'x', c: { gear: [['nope', 3], ['cone', 99], 'bad'], up: { ball: 50, base: -3 }, money: -5, boss: 77 }, tree: { power: 1e9 }, cups: 2.7 }); return [a.court, a.c.money, b.court, b.c.gear[0], b.c.gear[1], b.c.up.ball, b.c.up.base, b.c.money, b.c.boss, b.tree.power, b.cups]; });
  check('a missing or damaged save is put right instead of trusted', JSON.stringify(ld) === JSON.stringify([0, 60, 0, null, ['cone', 7], 4, 0, 0, 5, 60, 2]), ld);

  /* ---- it keeps running ---- */
  await st(() => { __pb.goMenu(); });
  await page.waitForTimeout(300);
  await page.click('#bBoss'); await page.waitForTimeout(400);
  if (await st(() => document.getElementById('ovStory').classList.contains('on'))) { await page.click('#bStory'); await page.waitForTimeout(300); }
  await st(() => { { const P = __pb; P.run.money = 1e6; P.AR().c.money = 1e6; for (let i = 0; i < 5; i++) P.buyUp('slot'); P.buyUp('ball'); const ks = P.courtDef().pool; for (let i = 0; i < 9; i++) P.putGear(i, ks[i % ks.length], 1 + (i % 3)); } });
  await page.waitForTimeout(9000);
  const run9 = await st(() => { const P = __pb; return [P.lvl.dmg > 0, P.run.money > 1e6 - 1e5, P.balls.length >= 1 || P.run.tiles.some((t) => t && t.st === 'cool'), P.AR().rate >= 0]; });
  check('nine seconds of a full court: balls fly, the boss is hurt, nothing breaks', run9.every(Boolean), run9);

  console.log(log.join('\n'));
  console.log(fails ? fails + ' FAILED' : 'all ' + log.length + ' passed');
  console.log(errs.length ? 'ERRORS:\n' + errs.join('\n') : 'no page errors');
  await browser.close();
})().catch((e) => { console.log(log.join('\n')); console.error('TEST FAILED', String(e).slice(0, 500)); process.exit(1); });
