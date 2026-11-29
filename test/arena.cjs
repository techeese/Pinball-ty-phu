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
  const m0 = await st(() => [!!document.getElementById('bBoss'), document.getElementById('bossSub').textContent, !!document.querySelector('#bBoss .new'), document.querySelector('#bTale .new').textContent]);
  check('the menu offers Đấu Trùm (the badge for what is new has gone to the story)', m0[0] && /hạ trùm/.test(m0[1]) && m0[2] === false && m0[3] === 'MỚI', m0);
  await page.click('#bBoss'); await page.waitForTimeout(500);
  const c0 = await st(() => [document.getElementById('ovStory').classList.contains('on'), document.getElementById('stCap').textContent, document.getElementById('stTitle').textContent, document.getElementById('stBody').children.length, __pb.S.paused]);
  check('the first visit opens with the court\'s story card and the game waits behind it', c0[0] && c0[1] === 'SÂN 1' && /xóm Đình/.test(c0[2]) && c0[3] >= 4 && c0[4] === true, c0);
  await page.click('#bStory'); await page.waitForTimeout(400);
  const s0 = await st(() => { const A = __pb.AR(), o = __pb.lvl.boss; return [__pb.run.mode, __pb.S.paused, !!document.querySelector('.ov.on'), __pb.run.tiles.filter(Boolean).length, __pb.run.money, __pb.slotsOpen(), __pb.drawCost(), o.def.name, o.hpMax, A.court, A.c.boss, __pb.run.m.auto]; });
  check('it starts with one ball, pocket money for two pieces, four open slots and the first boss', JSON.stringify(s0) === JSON.stringify(['boss', false, false, 1, 2400, 4, 960, 'Cột Rổ Lung Lay', 1500, 0, 0, true]), s0);
  await page.waitForTimeout(2600);
  check('the ball launches itself and flippers play themselves', await st(() => __pb.balls.length === 1 && __pb.run.tiles[0].st === 'play'));

  /* ---- drawing gear with the button ---- */
  await freeze();
  const g = await st(() => __pb.arenaTrayGeom());
  const cash = await st(() => __pb.run.money);
  await tap(g.buy.x + g.buy.w / 2, g.buy.y + g.buy.h / 2); await page.waitForTimeout(150);
  await tap(g.buy.x + g.buy.w / 2, g.buy.y + g.buy.h / 2); await page.waitForTimeout(150);
  const d1 = await st(() => { const A = __pb.AR(); return [A.c.gear.filter(Boolean).length, A.c.draws, __pb.run.money, __pb.lvl.gearAt.filter(Boolean).length, __pb.lvl.objs.filter((o) => o.gear).length, A.c.gear.every((q, i) => !q || i < 4), __pb.drawCost()]; });
  check('two taps on BỐC ĐỒ put two pieces on open slots and the price climbs', d1[0] === 2 && d1[1] === 2 && d1[2] === cash - 960 - 1248 && cash >= 2400 && cash <= 2700 && d1[3] === 2 && d1[4] === 2 && d1[5] && d1[6] === 1623, d1);
  await tap(g.buy.x + g.buy.w / 2, g.buy.y + g.buy.h / 2); await page.waitForTimeout(150);
  check('without the money the button draws nothing', await st((m) => __pb.AR().c.draws === 2 && __pb.run.money === m, cash - 960 - 1248));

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
  check('dropping it on the same piece of the same tier merges them into the next tier', mg[0][1] === 'cone2' && mg[0][3] === null && mg[1] === 2 && mg[2] === '+30' && mg[3] === 1, mg);
  await drag(P(2)[0], P(2)[1], P(3)[0], P(3)[1] + 30); await page.waitForTimeout(100);
  check('an empty slot cannot be picked up', await st(() => __pb.AR().c.gear.filter(Boolean).length === 2));
  await drag(P(1)[0], P(1)[1], sl[4][0], sl[4][1] + HUD + 30); await page.waitForTimeout(100);
  check('a slot that is not open yet takes nothing', await st(() => __pb.AR().c.gear[1] && !__pb.AR().c.gear[4]));
  await tap(P(1)[0], P(1)[1]); await page.waitForTimeout(150);
  check('a tap on a piece says what it is and does', /Cọc tập cấp 2.*làm bóng lớn.*cộng 3 lần số gốc/.test(await st(() => (__pb.S.hint || {}).text || '')), await st(() => __pb.S.hint && __pb.S.hint.text));
  /* the flippers are on automatic: a press on the open court is a throw at the boss, never a flipper press */
  await st(() => { __pb.lvl.boss.st = 'idle'; __pb.lvl.tapT = -9; });
  const fl0 = await st(() => [__pb.flips[0].press + __pb.flips[1].press, __pb.lvl.taps, __pb.lvl.boss.hp]);
  await page.mouse.move(60, 400); await page.mouse.down(); await page.waitForTimeout(60);
  const fl1 = await st(() => [__pb.flips[0].press, __pb.flips[1].press, __pb.lvl.taps, __pb.lvl.boss.hp, __pb.flips[0].down]);
  await page.mouse.up(); await page.waitForTimeout(160);
  check('on automatic a press on the open court is a throw at the boss and no flipper moves', fl0[0] === 0 && fl1[0] === 0 && fl1[1] === 0 && fl1[4] === false && fl1[2] === fl0[1] + 1 && fl1[3] < fl0[2], [fl0, fl1]);
  const tr0 = await st(() => [__pb.lvl.taps, __pb.AR().c.draws]);
  await tap(40, HUD + 648 + 44); await page.waitForTimeout(160);
  const tr1 = await st(() => [__pb.lvl.taps, __pb.AR().c.draws, __pb.flips[0].press + __pb.flips[1].press, !!document.querySelector('.ov.on')]);
  check('so is a press on the empty part of the tray', tr1[0] === tr0[0] + 1 && tr1[1] === tr0[1] && tr1[2] === 0 && tr1[3] === false, [tr0, tr1]);
  const m1 = await st(() => __pb.run.money);
  await drag(P(1)[0], P(1)[1], g.buy.x + g.buy.w / 2, g.buy.y + g.buy.h / 2); await page.waitForTimeout(150);
  const sold = await st(() => [__pb.AR().c.gear.filter(Boolean).length, __pb.run.money, __pb.AR().c.money]);
  check('dragging a piece down to the button sells it', sold[0] === 1 && sold[1] === m1 + 960 && sold[2] === sold[1], [m1, sold]);

  /* ---- a ball and the boss ---- */
  /* chance is taken out for these: `lucky` makes every blow a critical one, otherwise none is */
  await st(() => { window.__rnd = Math.random; window.__luck = 0.6; Math.random = () => window.__luck; const o = __pb.lvl.boss; window.__hp = o.hpMax; o.hpMax = o.hp = 1e6; __pb.run.target = 1e6; __pb.run.earned = 0; o.moveT = 999; });
  const mkBall = (id, v, x, y) => ({ id, x, y, vx: 0, vy: 0, r: 14, v, type: 'norm', tile: 0, clone: true, rot: 0, pop: 0, age: 1, hits: 0, launch: false, noFlip: false, saveT: 0, ghost: false, dunkCd: 0, dunks: 0, bombN: 0, trail: [], flight: 0, cannon: 0, held: null, stuckT: 0, ax: 0, ay: 0, dead: false, base: 10, tier: 0, clashCd: 0, portCd: 0, life: 0 });
  const hit = await st(() => { const P = __pb, o = P.lvl.boss, L = P.lvl; o.st = 'idle'; L.streak = 0; L.payFrac = 0; const hp0 = o.hp, m0 = P.run.money; P.bossHurt(o, 7, { nx: 0, ny: -1 }); const m1 = P.run.money - m0; P.bossHurt(o, 7, { nx: 0, ny: -1 }); return [hp0 - o.hp, m1, P.run.money - m0, P.run.earned === o.hpMax - o.hp, P.AR().c.hp === o.hp, L.streak, L.streakT, P.AE.pay]; });
  /* 7 points are 2.8 coins: 2 are paid and the rest waits for the next blow (2.8 + 2.8 = 5.6, so 5 by then) */
  check('a blow takes the number behind it off the boss, pays two fifths of it in money (the odd bit is carried over), and starts a streak', JSON.stringify(hit) === JSON.stringify([14, 2, 5, true, true, 2, 2.5, 0.4]), hit);
  /* a real ball laid against him: it is held there, lands three blows in a row, each a little harder as the streak grows, and is then knocked away */
  const fr0 = await st((b) => { const P = __pb, o = P.lvl.boss, L = P.lvl; L.streak = 0; b.x = o.x; b.y = o.y - o.r - b.r + 1; P.balls.push(b); const hp0 = o.hp; P.bossTouch(o, b); return [hp0 - o.hp, b.held === o, !!b.fl, b.fl && b.fl.n, P.flurryN(), hp0]; }, mkBall(9001, 100, 0, 0));
  check('a ball that touches him is held against him and its first blow lands at once', fr0[0] === 102 && fr0[1] && fr0[2] && fr0[3] === 2 && fr0[4] === 3, fr0);
  await page.waitForTimeout(450);
  const fr1 = await st((hp0) => { const P = __pb, o = P.lvl.boss, b = P.balls.find((q) => q.id === 9001); const r = [hp0 - o.hp, b.held, b.fl, Math.hypot(b.vx, b.vy) > 200 || b.y < o.y - o.r - 20, P.lvl.streak, b.bossT > 0]; const before = o.hp; b.bossT = P.lvl.t + 0.05; P.bossTouch(o, b); r.push(before - o.hp, !!b.fl); P.balls.length = 0; return r; }, fr0[5]);
  check('the flurry is three blows (102 + 104 + 106), then he knocks the ball away, and while it rests it cannot start another', JSON.stringify(fr1.slice(0, 5)) === JSON.stringify([312, null, null, true, 3]) && fr1[5] && fr1[6] === 0 && fr1[7] === false, fr1);
  const cr = await st(() => { const P = __pb, o = P.lvl.boss, L = P.lvl; L.streak = 0; window.__luck = 0.01; const hp0 = o.hp; P.bossHurt(o, 100, { nx: 0, ny: 1 }); window.__luck = 0.6; return hp0 - o.hp; });
  check('a critical blow is worth two and a half', cr === 255 || cr === 254, cr);
  const sk = await st(() => { const P = __pb, o = P.lvl.boss, L = P.lvl; L.streak = 49; const hp0 = o.hp; P.bossHurt(o, 100, { nx: 0, ny: 1 }); const a = hp0 - o.hp; P.bossHurt(o, 100, { nx: 0, ny: 1 }); return [a, hp0 - o.hp - a, L.streak, Math.round(P.streakK() * 1000) / 1000]; });
  check('a long streak doubles a blow, and no more than that', JSON.stringify(sk) === JSON.stringify([200, 200, 51, 2]), sk);
  await page.waitForTimeout(2900);
  check('a streak ends when nothing lands for two and a half seconds', await st(() => __pb.lvl.streak === 0));
  const fv = await st(() => { const P = __pb, o = P.lvl.boss; P.run.feverT = 0; P.run.fever = P.run.feverNeed - 1.5; P.bossHurt(o, 1, { nx: 0, ny: 1 }); const a = [P.run.fever > P.run.feverNeed - 1, P.run.feverT]; P.bossHurt(o, 1, { nx: 0, ny: 1 }); const hp0 = o.hp; P.lvl.streak = 0; P.bossHurt(o, 100, { nx: 0, ny: 1 }); const r = a.concat([P.run.feverT, hp0 - o.hp, P.run.feverNeed]); P.run.feverT = 0; P.run.fever = 0; return r; });
  check('blows fill the fire line; a full line doubles every blow for eight seconds', fv[0] === true && fv[1] === 0 && fv[2] === 8 && fv[3] === 204 && fv[4] === 40, fv);
  /* his guard: little gets through, every blow takes a notch off it, and when it breaks he reels and takes double */
  const blk = await st(() => { const P = __pb, o = P.lvl.boss, L = P.lvl; P.bossMove(o, 'block'); const g0 = o.guard, out = [o.st, g0]; L.streak = 0; let hp = o.hp; P.bossHurt(o, 100, { nx: 0, ny: 1 }); out.push(hp - o.hp, o.guard); for (let i = 0; i < g0 - 2; i++) P.bossHurt(o, 100, { nx: 0, ny: 1 }); out.push(o.st, o.guard, o.stun > 0); P.bossHurt(o, 100, { nx: 0, ny: 1 }); out.push(o.st, o.guard, o.stun); L.streak = 0; hp = o.hp; P.bossHurt(o, 100, { nx: 0, ny: 1 }); out.push(hp - o.hp); o.stun = 0; return out; });
  check('on guard a fifth gets through; five blows break the guard, and then he reels and takes double', JSON.stringify(blk) === JSON.stringify(['block', 5, 20, 4, 'block', 1, false, 'idle', 0, 4, 204]), blk);
  const gt = await st(() => { const P = __pb, o = P.lvl.boss; P.bossMove(o, 'block'); o.stT = 0.05; return o.st; });
  await page.waitForTimeout(300);
  check('a guard nobody breaks comes down by itself, with no harm done to him', gt === 'block' && (await st(() => { const o = __pb.lvl.boss; return o.st === 'idle' && !(o.stun > 0); })));
  /* enough blows while he winds up, and the move never comes */
  const cut = await st(() => { const P = __pb, o = P.lvl.boss; o.st = 'tele'; o.stT = 9; o.cut = 0; o.next = 'heal'; const need = P.cutNeed(o), out = [need]; for (let i = 0; i < need - 1; i++) P.bossHurt(o, 1, { nx: 0, ny: 1 }); out.push(o.st); P.bossHurt(o, 1, { nx: 0, ny: 1 }); out.push(o.st, o.cuts, o.stun > 0, P.cutNeed(o)); o.stun = 0; o.cuts = 0; return out; });
  check('four blows during his wind-up spoil the move, and the next one takes one more', JSON.stringify(cut) === JSON.stringify([4, 'tele', 'idle', 1, true, 5]), cut);
  /* the finger: a tap on the boss is a blow of its own */
  await st(() => { const P = __pb; P.lvl.streak = 0; P.lvl.tapT = -9; P.balls.length = 0; P.lvl.payFrac = 0.5; });
  const bx = await st(() => [__pb.lvl.boss.x, __pb.lvl.boss.y, __pb.lvl.boss.hp, __pb.run.money, __pb.lvl.taps]);
  await tap(bx[0] + 5, bx[1] + HUD + 6);
  const tp = await st(() => [__pb.lvl.boss.hp, __pb.run.money, __pb.lvl.taps, __pb.tapV(), __pb.flips[0].press + __pb.flips[1].press, __pb.AR().flags.tapped, __pb.lvl.streak]);
  check('a tap on the boss is a blow worth a fifth of the biggest ball, and no flipper moves', bx[2] - tp[0] === 2 && tp[1] - bx[3] === 1 && tp[2] - bx[4] === 1 && tp[3] === 2 && tp[4] === 0 && tp[5] === 1 && tp[6] === 1, [bx, tp]);
  const tp2 = await st(() => { const P = __pb, o = P.lvl.boss, n0 = P.lvl.taps; P.lvl.tapT = -9; const a = P.bossTap(o.x, o.y), b = P.bossTap(o.x, o.y), c = P.bossTap(o.x + 3, o.y); return [a, b, c, P.lvl.taps - n0]; });
  check('taps closer together than a tenth of a second are one tap', JSON.stringify(tp2) === JSON.stringify([true, true, true, 1]), tp2);
  const edge = await st(() => { const P = __pb, o = P.lvl.boss; P.lvl.tapT = -9; return [o.x + o.r + 30, o.y]; });
  const n1 = await st(() => __pb.lvl.taps);
  await page.mouse.move(edge[0], edge[1] + HUD); await page.mouse.down(); await page.waitForTimeout(50);
  const off = await st(() => [__pb.lvl.taps, __pb.flips[0].press + __pb.flips[1].press]);
  await page.mouse.up(); await page.waitForTimeout(50);
  check('on automatic a press beside him is a throw at him as well', off[0] === n1 + 1 && off[1] === 0, off);
  const tv = await st((b) => { const P = __pb; P.balls.push(b); const v = P.tapV(); P.balls.length = 0; return v; }, mkBall(9002, 870, 100, 500));
  check('with a big ball in play a tap is worth more', tv === 174, tv);
  /* the net under the flippers: every court has it from the start; it saves one falling ball and then has to mend */
  const net0 = await st(() => [__pb.run.m.net, __pb.lvl.netCd <= 0, __pb.upLv ? 0 : 0]);
  check('a court has its net from the first minute', net0[0] === 1 && net0[1], net0);
  await st((b) => { const P = __pb; P.balls.length = 0; b.x = 210; b.y = P.NET_Y - 30; b.vy = 420; b.saveT = 0; P.balls.push(b); P.S.hintLock = 0; }, mkBall(9010, 500, 0, 0));
  await page.waitForTimeout(260);
  const net1 = await st(() => { const P = __pb, b = P.balls.find((q) => q.id === 9010); return [!!b && !b.dead, b ? b.vy < 0 || b.y < P.NET_Y - 20 : null, b ? b.v : null, Math.round(P.lvl.netCd), P.AR().flags.net, (P.S.hint || {}).text || '']; });
  check('a falling ball is thrown back up by the net and keeps its number; the net then takes 20 seconds to mend, and says so the first time', net1[0] && net1[1] && net1[2] === 500 && net1[3] === 20 && net1[4] === 1 && /LƯỚI CỨU/.test(net1[5]) && /20 giây/.test(net1[5]), net1);
  await st((b) => { const P = __pb; P.balls.length = 0; b.x = 210; b.y = P.NET_Y - 30; b.vy = 420; b.saveT = 0; P.balls.push(b); }, mkBall(9011, 500, 0, 0));
  await page.waitForTimeout(700);
  const net2 = await st(() => { const P = __pb, b = P.balls.find((q) => q.id === 9011); return [!b || b.dead, P.lvl.netCd > 15]; });
  check('while the net mends, the next ball to fall is lost', net2[0] && net2[1], net2);
  /* a ball that something else will save is left to it: the net stays whole */
  await st((b) => { const P = __pb; P.balls.length = 0; P.lvl.netCd = 0; b.clone = false; b.tile = -1; b.x = 210; b.y = P.NET_Y - 30; b.vy = 420; b.saveT = 3; P.balls.push(b); }, mkBall(9012, 500, 0, 0));
  await page.waitForTimeout(700);
  const net3 = await st(() => { const P = __pb, b = P.balls.find((q) => q.id === 9012); const r = [!!b && !b.dead, P.lvl.netCd <= 0, b ? b.saveT : null]; P.balls.length = 0; return r; });
  check('a ball that is being saved anyway does not use the net up', net3[0] && net3[1] && net3[2] === 0, net3);
  await st(() => { const o = __pb.lvl.boss; o.hpMax = o.hp = window.__hp; __pb.run.target = o.hpMax; __pb.run.earned = 0; __pb.AR().c.hp = o.hp; o.st = 'idle'; o.stun = 0; __pb.lvl.streak = 0; __pb.run.fever = 0; __pb.run.feverT = 0; });
  const wh = await st(() => { const P = __pb, o = P.lvl.boss; o.st = 'idle'; P.putGear(2, 'cone', 3); P.putGear(3, 'shoe', 1); P.bossMove(o, 'whistle'); return P.lvl.gearAt.map((q) => q && [q.gear + q.tier, q.pen > 0]); });
  check('the whistle bans the best piece for a while', wh[2][1] === true && wh.filter((q) => q && q[1]).length === 1, wh);
  const wh2 = await st(() => { const P = __pb, o = P.lvl.boss; for (const q of P.lvl.gearAt) if (q) q.pen = 0; o.last = true; P.bossMove(o, 'whistle'); o.last = false; const n = P.lvl.gearAt.filter((q) => q && q.pen > 0).length; for (const q of P.lvl.gearAt) if (q) q.pen = 0; return n; });
  check('a court\'s own boss bans two', wh2 === 2, wh2);
  const heal = await st(() => { const P = __pb, o = P.lvl.boss, keep = o.hpMax; o.hpMax = 1000; o.hp = 500; o.heals = 0; P.bossMove(o, 'heal'); const r = [o.hp, P.run.earned === o.hpMax - o.hp]; P.bossMove(o, 'heal'); r.push(o.hp); o.hpMax = keep; o.hp = 5; P.run.earned = keep - 5; return r; });
  check('drinking gives him a little health back, and less each time', heal[0] === 540 && heal[1] && heal[2] === 570, heal);
  await st(() => { __pb.lvl.streak = 0; __pb.run.feverT = 0; });
  /* what each kind of gear does to a ball, by the game's own rule for a touch */
  const gh = await st(() => {
    const P = __pb, B = P.lvl.boss, out = {};
    const ball = (v) => ({ id: 9500 + Math.floor(Math.random() * 400), v, x: 200, y: 400, vx: 10, vy: 50, r: 14, hits: 0, stuckT: 0, saveT: 0, pop: 0 });
    const keepMoney = P.run.money;
    const mk = (key, tier) => P.putGear(0, key, tier);
    let o = mk('cone', 2), b = ball(10); P.gearHit(o, b, true); out.cone = b.v;                                  /* +3 times the base (10) */
    o = mk('fan', 3); b = ball(10); P.gearHit(o, b, true); out.fan = b.v;                                        /* +ceil(8 * 0.6) = 5 times the base */
    o = mk('board', 2); b = ball(10); P.gearHit(o, b, true); const once = b.v; P.gearHit(o, b, true); out.board = [once, b.v];   /* x1.5, once for this ball */
    const b2 = ball(10); P.gearHit(o, b2, true); out.board.push(b2.v);                                           /* another ball can still use it */
    o = mk('shoe', 1); b = ball(10); P.gearHit(o, b, true); const t1 = [b.v, b.vy < -200, Math.abs(b.x + b.vx * 0.3 - B.x) < 60, o.cd > 2]; P.gearHit(o, b, true); out.shoe = t1.concat([b.v]);   /* +1, sent at the boss, then it rests */
    o = mk('bottle', 1); b = ball(10); P.gearHit(o, b, true); const s1 = [b.saveT, o.cd]; b.saveT = 0; P.gearHit(o, b, true); out.bottle = s1.concat([b.saveT]);                   /* 4 s of safety, 12 s rest */
    o = mk('pig', 2); b = ball(10); const m0 = P.run.money; for (let i = 0; i < 4; i++) P.gearHit(o, b, true); out.pig = [P.run.money - m0, o.off, b.v];             /* breaks on the 4th touch, pays 5 times the ball as it then is */
    o = mk('feed', 2); out.feed = [o.kind, o.sensor, o.label];
    P.takeGear(0); P.run.money = keepMoney; P.AR().c.money = keepMoney;
    return out;
  });
  check('each kind of gear does its own thing to a ball', JSON.stringify(gh) === JSON.stringify({ cone: 40, fan: 60, board: [15, 15, 15], shoe: [20, true, true, true, 20], bottle: [4, 12, 0], pig: [250, true, 50], feed: ['cannon', true, '×1.9'] }), gh);
  const kill = await st(() => { const P = __pb, o = P.lvl.boss, A = P.AR(); o.st = 'idle'; P.lvl.payFrac = 0; const m0 = P.run.money; P.bossHurt(o, 5000, { nx: 0, ny: 1 }); return [o.st, A.kills, A.cups, A.c.boss, A.c.hp, P.run.money - m0, P.skillOpen(P.SKILLS[0]), P.skillOpen(P.SKILLS[1]), P.lvl.ko > 0]; });
  check('the blow that empties him ends him: a trophy, his health and a bounty in money, the first skill opens', JSON.stringify(kill) === JSON.stringify(['out', 1, 1, 1, -1, 2 + 180, true, false, true]), kill);
  await page.waitForTimeout(3100);
  const nx = await st(() => { const o = __pb.lvl.boss; return [o.def.name, o.hpMax, o.hp, o.ix, __pb.run.target, __pb.run.earned, __pb.lvl.objs.filter((q) => q.kind === 'boss').length]; });
  check('the next boss walks on with his own health', JSON.stringify(nx) === JSON.stringify(['Trọng Tài Tuýt', 6800, 6800, 1, 6800, 0, 1]), nx);

  /* ---- skills ---- */
  await st((b) => { const P = __pb; P.lvl.boss.st = 'idle'; P.lvl.boss.moveT = 99; P.lvl.streak = 0; P.balls.push(b); }, mkBall(9100, 9, 100, 500));
  const sp = await st(() => __pb.SKILL_POS);
  /* slow the table right down so the moment after the tap can be looked at */
  await st(() => { __pb.S.ts = 0.01; __pb.S.slowT = 0; });
  await tap(sp[0][0], sp[0][1] + HUD); await page.waitForTimeout(60);
  const dk = await st(() => { const b = __pb.balls.find((q) => q.id === 9100); return [b && b.slam, b && Math.abs(b.x - __pb.lvl.boss.x) < 12, b && b.y < __pb.lvl.boss.y, __pb.skillLeft(__pb.SKILLS[0]) > 15, __pb.flips[0].press]; });
  check('the round button in the corner sends the biggest ball down on the boss, and then rests', dk[0] === 4 && dk[1] && dk[2] && dk[3] && dk[4] === 0, dk);
  await st(() => { __pb.S.ts = 1; });
  await page.waitForTimeout(700);
  const dk2 = await st(() => { const d = __pb.lvl.boss.hpMax - __pb.lvl.boss.hp; __pb.balls.length = 0; return [d]; });
  check('that slam is a flurry worth four times the ball each blow (36 + 37 + 38)', dk2[0] === 111, dk2);
  const left = await st(() => __pb.skillLeft(__pb.SKILLS[0]));
  await tap(sp[0][0], sp[0][1] + HUD); await page.waitForTimeout(60);
  check('a resting skill does nothing', await st((l) => __pb.lvl.boss.hpMax - __pb.lvl.boss.hp === 111 && __pb.skillLeft(__pb.SKILLS[0]) <= l, left));
  await tap(sp[1][0], sp[1][1] + HUD); await page.waitForTimeout(60);
  check('a skill that is not open yet has no button', await st(() => !__pb.skillOpen(__pb.SKILLS[1]) && !(__pb.lvl.boss.stun > 0)));
  const to = await st(() => { const P = __pb; P.AR().kills = 6; P.lvl.gearAt[2].pen = 5; const ok = P.useSkill('timeout'); const o = P.lvl.boss; const a = [ok, o.stun > 5, P.lvl.gearAt[2].pen]; const f = P.useSkill('fast'); return a.concat([f, P.run.feverT > 7]); });
  check('HỘI Ý freezes the boss and lifts bans; PHẢN CÔNG doubles everything for a while', JSON.stringify(to) === JSON.stringify([true, true, 0, true, true]), to);
  const dz = await st(() => { const P = __pb, o = P.lvl.boss; P.run.feverT = 0; P.lvl.streak = 0; const hp0 = o.hp; P.bossHurt(o, 100, { nx: 0, ny: 1 }); o.stun = 0; return hp0 - o.hp; });
  check('a boss stopped by HỘI Ý reels too: blows count double', dz === 204, dz);
  /* ---- who works the flippers: the switch in the top bar ---- */
  await st(() => { const P = __pb; P.balls.length = 0; P.lvl.boss.stun = 0; P.lvl.streak = 0; P.run.feverT = 0; P.run.fever = 0; P.S.hintLock = 0; });
  const hp = await st(() => { const b = __pb.lvl.handBtn; return [b.x + b.w / 2, b.y + b.h / 2 - 58, __pb.run.m.auto, __pb.handOn(), __pb.dmgK(), b.y + b.h <= 30 && b.x > 100 && b.x + b.w < 262]; });
  check('the flippers are automatic until the player says otherwise; the switch sits in the top bar, clear of the money', hp[2] === true && hp[3] === false && hp[4] === 1 && hp[5], hp);
  await tap(hp[0], hp[1] + HUD); await page.waitForTimeout(250);
  const h1 = await st(() => { const P = __pb, o = P.lvl.boss, hp0 = o.hp; P.lvl.streak = 0; P.bossHurt(o, 100, { nx: 0, ny: 1 }); return [P.run.m.auto, P.handOn(), P.AR().flags.manual, P.dmgK(), hp0 - o.hp, (P.S.hint || {}).text || '', JSON.parse(localStorage.getItem('pinball-ty-phu-v1')).prof.arena.flags.manual]; });
  check('a tap on the switch hands the flippers to the player; his blows are worth half as much again; the choice is saved', h1[0] === false && h1[1] === true && h1[2] === 1 && h1[3] === 1.5 && h1[4] === 153 && /TỰ GẠT/.test(h1[5]) && h1[6] === 1, h1);
  /* a ball rolls onto a flipper: nothing moves by itself now, and a press on that half of the screen flips */
  await st((b) => { const P = __pb; b.x = P.flips[0].px + 40; b.y = P.flips[0].py - 60; b.vy = 60; P.balls.push(b); }, mkBall(9020, 10, 0, 0));
  await page.waitForTimeout(450);
  const h2 = await st(() => [__pb.flips[0].auto > 0 || __pb.flips[1].auto > 0, __pb.flips[0].down || __pb.flips[1].down]);
  await page.mouse.move(70, 560); await page.mouse.down(); await page.waitForTimeout(60);
  const h3 = await st(() => [__pb.flips[0].press, __pb.flips[1].press, __pb.flips[0].down]);
  await page.mouse.up(); await page.waitForTimeout(60);
  check('with the player in charge no flipper moves by itself; a press on the left half raises the left one', h2[0] === false && h2[1] === false && h3[0] === 1 && h3[1] === 0 && h3[2] === true, [h2, h3]);
  await st(() => { __pb.balls.length = 0; __pb.lvl.tapT = -9; });
  /* in the player's hands the empty tray is flipper ground too, and only a tap on the boss himself is a throw */
  await page.mouse.move(40, HUD + 648 + 44); await page.mouse.down(); await page.waitForTimeout(60);
  const h6 = await st(() => [__pb.flips[0].press, __pb.flips[1].press, __pb.lvl.taps]);
  await page.mouse.up(); await page.waitForTimeout(60);
  const bq2 = await st(() => [__pb.lvl.boss.x, __pb.lvl.boss.y, __pb.lvl.boss.r]);
  await page.mouse.move(330, 470 + HUD); await page.mouse.down(); await page.waitForTimeout(60);
  const h7 = await st(() => [__pb.flips[0].press, __pb.flips[1].press, __pb.lvl.taps]);
  await page.mouse.up(); await page.waitForTimeout(60);
  await tap(bq2[0], bq2[1] + HUD + 6); await page.waitForTimeout(120);
  const h7b = await st(() => [__pb.lvl.taps, __pb.flips[0].press + __pb.flips[1].press]);
  check('when the player flips, the empty tray and the open court work the flippers, and a tap on the boss is still a throw', h6[0] === 1 && h6[1] === 0 && h7[0] === 0 && h7[1] === 1 && h7[2] === h6[2] && h7b[0] === h6[2] + 1 && h7b[1] === 0, [h6, h7, h7b]);
  /* the switch works both ways with one tap */
  await tap(hp[0], hp[1] + HUD); await page.waitForTimeout(200);
  const h9 = await st(() => [__pb.run.m.auto, __pb.handOn(), __pb.dmgK(), (__pb.S.hint || {}).text || '', __pb.lvl.taps]);
  check('another tap on the switch gives the flippers back', h9[0] === true && h9[1] === false && h9[2] === 1 && /AUTO/.test(h9[3]) && h9[4] === h7b[0], h9);
  await tap(hp[0], hp[1] + HUD); await page.waitForTimeout(200);
  check('and taking them again is one tap', await st(() => __pb.run.m.auto === false && __pb.handOn()));
  /* the settings show the same switch, and can flip it back */
  await page.keyboard.press('Escape'); await page.waitForTimeout(300);
  await page.click('#bSetP'); await page.waitForTimeout(300);
  const h4 = await st(() => [document.getElementById('bAuto').hidden, document.getElementById('bAuto').textContent]);
  await page.click('#bAuto'); await page.waitForTimeout(150);
  const h5 = await st(() => [document.getElementById('bAuto').textContent, __pb.run.m.auto, __pb.handOn(), __pb.dmgK()]);
  check('the settings carry the same switch: off there means the player flips, and turning it on gives the flippers back', h4[0] === false && /TẮT \(tự gạt, đòn ×1.5\)/.test(h4[1]) && /BẬT/.test(h5[0]) && h5[1] === true && h5[2] === false && h5[3] === 1, [h4, h5]);
  await page.click('#bSetBack'); await page.waitForTimeout(300);
  await page.keyboard.press('Escape'); await page.waitForTimeout(400);
  check('back on the court the game is running with automatic flippers again', await st(() => !__pb.S.paused && __pb.S.screen === 'play' && __pb.run.m.auto && !document.querySelector('.ov.on')));
  await st(() => { __pb.lvl.streak = 0; __pb.run.feverT = 0; __pb.run.fever = 0; });
  await st(() => { Math.random = window.__rnd; });

  /* ---- the locker room ---- */
  await freeze();
  await st(() => { __pb.run.money = 100000; __pb.AR().c.money = 100000; __pb.AR().cups = 9; });
  await tap(g.upg.x + g.upg.w / 2, g.upg.y + g.upg.h / 2); await page.waitForTimeout(450);
  const sh = await st(() => [document.getElementById('ovArena').classList.contains('on'), __pb.S.paused, document.querySelectorAll('#arBody .sg').length, document.getElementById('arHead').textContent]);
  check('NÂNG CẤP opens the locker room and stops the table', sh[0] && sh[1] && sh[2] === 5 && /\$100K.*9 cúp/.test(sh[3]), sh);
  await page.click('#au-slot'); await page.waitForTimeout(80);
  await page.click('#au-ball'); await page.waitForTimeout(80);
  await page.click('#au-base'); await page.waitForTimeout(80);
  await page.click('#au-net'); await page.waitForTimeout(80);
  const up = await st(() => { const P = __pb; return [P.slotsOpen(), P.run.slots, P.run.tiles.filter(Boolean).length, P.ballBase(), P.run.tiles.filter(Boolean).map((t) => t.v), P.lvl.gearAt[2].label, P.run.m.net, P.run.money, P.run.m.add]; });
  check('buying there opens a slot, adds a ball, pumps the balls up (gear follows), makes the net mend faster', JSON.stringify(up) === JSON.stringify([5, 2, 2, 15, [15, 15], '+120', 2, 100000 - 3200 - 2400 - 4800 - 12000, 15]), up);
  const nt = await st(() => document.getElementById('au-net').textContent);
  check('the net upgrade says how fast the net mends now and next', /Lưới hồi nhanh/.test(nt) && /13 → 8 giây/.test(nt), nt);
  await page.click('#arTabCup'); await page.waitForTimeout(100);
  await page.click('#at-power'); await page.waitForTimeout(80);
  await page.click('#at-power'); await page.waitForTimeout(80);
  const tr = await st(() => [__pb.AR().tree.power, __pb.AR().cups, __pb.dmgK(), __pb.run.m.hoopMul, document.querySelector('#at-power .no').textContent]);
  check('trophies buy what stays for good', JSON.stringify(tr) === JSON.stringify([2, 9 - 2 - 3, 1.4, 1.4, '2/60']), tr);
  await page.click('#at-combo'); await page.waitForTimeout(80);
  const cb = await st(() => [__pb.AR().tree.combo, __pb.AR().cups, __pb.flurryN()]);
  check('one of them adds a blow to every flurry', JSON.stringify(cb) === JSON.stringify([1, 0, 4]), cb);
  await st(() => { __pb.AR().tree.combo = 0; });
  await page.click('#arTabMap'); await page.waitForTimeout(100);
  const mp = await st(() => document.getElementById('arBody').textContent);
  check('the road lists the court, the boss in front, the skills and what the gear does', /Sân xi măng xóm Đình/.test(mp) && /Trọng Tài Tuýt/.test(mp) && /ÚP RỔ/.test(mp) && /Cọc tập/.test(mp) && /GIƠ TAY THỦ/.test(mp), mp.slice(0, 120));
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
  const cw = await st(() => { const P = __pb, A = P.AR(); A.c.boss = 5; A.c.hp = -1; P.startGame('boss'); const o = P.lvl.boss; o.st = 'idle'; const info = [o.def.name, o.last, o.hpMax]; P.bossHurt(o, 1e9, { nx: 0, ny: 1 }); return info.concat([A.c.won, A.cups]); });
  check('the last boss of a court is its own boss, with far more health', cw[0] === 'Vua Sân Xi Măng' && cw[1] === true && cw[2] === 8900000 && cw[3] === 1, cw);
  await page.waitForTimeout(3200);
  const cc = await st(() => { const A = __pb.AR(); return [document.getElementById('ovStory').classList.contains('on'), document.getElementById('stCap').textContent, document.getElementById('bStory').textContent, A.court, A.c.boss, A.c.money, A.c.gear.filter(Boolean).length, A.done.length, JSON.parse(localStorage.getItem('pinball-ty-phu-v1')).prof.arena.court]; });
  check('winning it shows the court\'s closing card; the save has already moved on to a fresh court', cc[0] && /^XONG SÂN 1/.test(cc[1]) && cc[2] === 'SANG SÂN MỚI' && cc[3] === 1 && cc[4] === 0 && cc[5] === 3000 && cc[6] === 0 && cc[7] === 1 && cc[8] === 1, cc);
  await page.click('#bStory'); await page.waitForTimeout(500);
  const c2 = await st(() => [document.getElementById('ovStory').classList.contains('on'), document.getElementById('stCap').textContent, document.getElementById('stTitle').textContent]);
  check('then the next court introduces itself', c2[0] && c2[1] === 'SÂN 2' && /trường Làng/.test(c2[2]), c2);
  await page.click('#bStory'); await page.waitForTimeout(500);
  const c3 = await st(() => { const P = __pb, A = P.AR(), o = P.lvl.boss; return [P.S.paused, o.def.name, o.hpMax, P.run.money, P.run.tiles.filter(Boolean).length, P.slotsOpen(), P.lvl.slots.length, P.courtDef().pool.length, P.ballBase(), A.tree.power, A.cups > 0, P.lvl.objs.filter((q) => q.kind === 'peg').length]; });
  check('the new court starts over (one ball, pocket money, four slots) with everything a quarter bigger, and keeps trophies and what they bought', JSON.stringify(c3) === JSON.stringify([false, 'Thầy Giám Thị', 1900, 3000, 1, 4, 10, 5, 10, 2, true, 2]), c3);
  const far = await st(() => { const P = __pb; const a = P.courtDef(3), b = P.courtDef(3), c = P.courtDef(40); return [a === b, a.bosses.length, a.name, c.name, c.bosses.every((q) => q.name && q.look && q.in && q.out && q.moves.length >= 1), P.bossHp(40, 0), P.bossHp(40, 1) > P.bossHp(0, 1)]; });
  check('past the written story courts are made up, always the same ones, with full casts; each is bigger than the last and climbs faster', far[0] && far[1] === 6 && /^Giải /.test(far[2]) && /^Giải /.test(far[3]) && far[4] && far[5] > 1e6 && far[6], far);

  /* ---- a reload in the middle ---- */
  const snap = await st(() => __pb.snapshot());
  check('a hot reload only needs to know the mode: the court is in the save', snap.run && snap.run.mode === 'boss', snap);
  const rs = await st((s) => { __pb.goMenu(); const ok = __pb.restore(s); return [ok, __pb.run.mode, __pb.S.demo, __pb.AR().court, !!__pb.lvl.boss]; }, snap);
  check('and comes back into it', JSON.stringify(rs) === JSON.stringify([true, 'boss', false, 1, true]), rs);
  /* a save from before the mode existed, and a broken one */
  const ld = await st(() => { const a = __pb.arenaLoad(null), b = __pb.arenaLoad({ court: 'x', c: { gear: [['nope', 3], ['cone', 99], 'bad'], up: { ball: 50, base: -3 }, money: -5, boss: 77 }, tree: { power: 1e9 }, cups: 2.7 }); return [a.court, a.c.money, b.court, b.c.gear[0], b.c.gear[1], b.c.up.ball, b.c.up.base, b.c.money, b.c.boss, b.tree.power, b.cups]; });
  check('a missing or damaged save is put right instead of trusted', JSON.stringify(ld) === JSON.stringify([0, 2400, 0, null, ['cone', 7], 4, 0, 0, 5, 60, 2]), ld);
  /* a court saved before the numbers were made bigger: its money buys what it bought, the boss keeps his share of health */
  const old = await st(() => { const P = __pb, a = P.arenaLoad({ v: 1, court: 1, c: { boss: 2, hp: 30, money: 100, earned: 500, draws: 3, gear: [['cone', 2]], up: { ball: 1 } }, rate: 2, cups: 5, tree: { power: 2 }, kills: 8 }); const b = P.arenaLoad(JSON.parse(JSON.stringify(a))); return [a.v, a.c.money, a.c.earned, a.rate, a.c.hp, P.bossHp(1, 2), a.c.gear[0], a.c.up.ball, a.cups, a.tree.power, a.tree.combo, b.c.money, b.c.hp, b.rate]; });
  check('a save from before the numbers grew is scaled up once and only once', JSON.stringify(old) === JSON.stringify([3, 5000, 25000, 100, 3909, 43000, ['cone', 2], 1, 5, 2, 0, 5000, 3909, 100]), old);
  const v2 = await st(() => { const a = __pb.arenaLoad({ v: 2, court: 0, c: { boss: 1, hp: 1000, money: 500, earned: 900 }, rate: 7 }); return [a.v, a.c.hp, a.c.money, a.c.earned, a.rate]; });
  check('and one from before bosses were given more health keeps its money, with the boss as far gone as he was', JSON.stringify(v2) === JSON.stringify([3, 2500, 500, 900, 7]), v2);

  /* ---- someone who knew the mode before the fight was reworked ---- */
  await st(() => { __pb.goMenu(); const A = __pb.S.prof.arena; delete A.flags.v2; delete A.flags.tapped; A.seen = Date.now(); __pb.saveBest(); });
  await page.waitForTimeout(300);
  await page.click('#bBoss'); await page.waitForTimeout(450);
  const nw = await st(() => [document.getElementById('ovStory').classList.contains('on'), document.getElementById('stCap').textContent, document.getElementById('stBody').textContent, __pb.AR().flags.v2]);
  check('a returning player is told once what changed in the fight', nw[0] && nw[1] === 'CÓ GÌ MỚI' && /giữa sân/.test(nw[2]) && /ném bồi/.test(nw[2]) && /PHÁ THỦ/.test(nw[2]) && nw[3] === 1, nw);
  await page.click('#bStory'); await page.waitForTimeout(350);
  await st(() => { __pb.goMenu(); });
  await page.waitForTimeout(300);
  await page.click('#bBoss'); await page.waitForTimeout(450);
  check('and not a second time', await st(() => !document.getElementById('ovStory').classList.contains('on') && !__pb.S.paused));
  /* the lesson about tapping: offered with a ring on the boss until the first tap */
  await st(() => { const P = __pb; P.AR().c.t = 30; P.AR().flags.drew = 3; P.AR().flags.merged = 1; for (const s of P.SKILLS) P.AR().flags['sk' + s.id] = 1; P.S.hintLock = 0; P.lvl.boss.st = 'idle'; });
  await page.waitForTimeout(250);
  const les = await st(() => [(__pb.S.hint || {}).text || '', __pb.S.coach && __pb.S.coach.kind]);
  const bq = await st(() => [__pb.lvl.boss.x, __pb.lvl.boss.y]);
  await tap(bq[0], bq[1] + HUD); await page.waitForTimeout(700);
  const les2 = await st(() => [__pb.AR().flags.tapped, __pb.S.coach && __pb.S.coach.kind, /NÉM BỒI/.test((__pb.S.hint || {}).text || '')]);
  check('the lesson about tapping the boss points at him until he has been tapped once', /Gõ lên sân để NÉM BỒI/.test(les[0]) && les[1] === 'boss' && les2[0] === 1 && les2[1] !== 'boss' && les2[2] === false, [les, les2]);

  /* ---- it keeps running ---- */
  await st(() => { __pb.goMenu(); });
  await page.waitForTimeout(300);
  await page.click('#bBoss'); await page.waitForTimeout(400);
  if (await st(() => document.getElementById('ovStory').classList.contains('on'))) { await page.click('#bStory'); await page.waitForTimeout(300); }
  await st(() => { { const P = __pb; P.run.money = 1e7; P.AR().c.money = 1e7; for (let i = 0; i < 5; i++) P.buyUp('slot'); P.buyUp('ball'); const ks = P.courtDef().pool; for (let i = 0; i < 9; i++) P.putGear(i, ks[i % ks.length], 1 + (i % 3)); } });
  await page.waitForTimeout(9000);
  const run9 = await st(() => { const P = __pb; return [P.lvl.dmg > 0, P.run.money > 1e7 - 1e6, P.lvl.hitsB >= 3 && P.lvl.touches >= 1, P.balls.length >= 1 || P.run.tiles.some((t) => t && t.st === 'cool'), P.AR().rate >= 0]; });
  check('nine seconds of a full court: balls fly, the boss is hurt, nothing breaks', run9.every(Boolean), run9);

  /* ---- the automatic flippers do not let a ball go that they could have had ----
     The table is stepped by hand here: a ball is dropped, with the net put away, and what becomes of it is watched. */
  const bot = await st(() => {
    const P = __pb, S = P.S, keep = [S.paused, S.fxOn, S.sim];
    S.paused = true; S.fxOn = false; S.sim = true;
    for (const t of P.run.tiles) if (t) { t.st = 'cool'; t.cool = t.coolMax = 99999; }
    const mk = (x, y, vx, vy) => ({ id: 7000 + Math.floor(Math.random() * 1e6), x, y, vx, vy, r: 14, v: 10, type: 'norm', tile: 0, clone: true, rot: 0, pop: 0, age: 1, hits: 0, launch: false, noFlip: false, saveT: 0, ghost: false, dunkCd: 0, dunks: 0, bombN: 0, trail: [], flight: 0, cannon: 0, held: null, stuckT: 0, ax: 0, ay: 0, dead: false, base: 10, tier: 0, clashCd: 0, portCd: 0, life: 0 });
    const trial = (x, y, vx, vy) => {
      P.balls.length = 0; P.lvl.netCd = 999;
      for (const f of P.flips) { f.auto = 0; f.botCd = 0; f.botDelay = 0; f.press = 0; }
      for (let k = 0; k < 60; k++) P.tick(P.STEP);
      const b = mk(x, y, vx, vy); P.balls.push(b);
      let low = false;
      for (let i = 0; i < 100; i++) {
        for (let k = 0; k < 4; k++) P.tick(P.STEP);
        P.updateGame(4 * P.STEP, 4 * P.STEP);
        if (b.dead || b.y > 660) return 0;
        if (b.y > 540) low = true;
        if (low && b.y < 470 && b.vy < 0) return 1;
      }
      return b.dead ? 0 : 1;
    };
    let mid = 0, mn = 0, on = 0, n = 0;
    for (let x = 196; x <= 224; x += 2) for (const v of [260, 480, 700, 880]) { mid += trial(x, 470 + Math.random() * 16, (Math.random() - 0.5) * 40, v); mn++; }
    for (let r = 0; r < 80; r++) { const side = r % 2 ? 1 : -1; on += trial(210 + side * (30 + Math.random() * 62), 440 + Math.random() * 40, (Math.random() - 0.5) * 200, 150 + Math.random() * 600); n++; }
    /* the same drops with the player in charge and no finger on the screen: the middle is simply open */
    P.setHand(true, true);
    let hand = 0, hn = 0;
    for (let x = 204; x <= 216; x += 4) for (const v of [300, 700]) { hand += trial(x, 470, 0, v); hn++; }
    P.setHand(false, true);
    P.balls.length = 0; P.lvl.netCd = 0;
    S.paused = keep[0]; S.fxOn = keep[1]; S.sim = keep[2];
    return [mid, mn, on, n, hand, hn, P.run.m.auto];
  });
  check('on automatic, a ball that comes straight down between the flippers is batted back up', bot[0] >= bot[1] * 0.95 && bot[1] === 60, bot);
  check('and a ball that lands on a flipper is always flipped away', bot[2] >= bot[3] * 0.97, bot);
  check('with the player in charge nothing of the kind happens by itself', bot[4] === 0 && bot[5] === 8 && bot[6] === true, bot);

  console.log(log.join('\n'));
  console.log(fails ? fails + ' FAILED' : 'all ' + log.length + ' passed');
  console.log(errs.length ? 'ERRORS:\n' + errs.join('\n') : 'no page errors');
  await browser.close();
})().catch((e) => { console.log(log.join('\n')); console.error('TEST FAILED', String(e).slice(0, 500)); process.exit(1); });
