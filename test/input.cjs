/* Drives the real page with mouse, touch and keyboard, and checks the state after each step. */
const { chromium } = require('playwright');
const path = require('path');
const LOG = [];
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 760 }, deviceScaleFactor: 2, hasTouch: true });
  const page = await ctx.newPage();
  const errs = [], log = LOG;
  page.on('pageerror', (e) => errs.push(e.message + '\n' + e.stack));
  page.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED|Failed to load/.test(m.text())) errs.push(m.text()); });
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.goto('file://' + path.resolve(__dirname, '../dist/index.html') + '#dev');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.waitForTimeout(500);
  const check = (name, ok, extra) => log.push((ok ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? ' -> ' + JSON.stringify(extra) : ''));
  const box = await page.locator('#cv').boundingBox();
  const P = (lx, ly) => [box.x + (lx / 420) * box.width, box.y + (ly / 790) * box.height];
  const slot = (i) => page.evaluate((i) => { const g = __pb.trayGeom(), r = __pb.slotRect(i, g); return [r.x + r.w / 2, r.y + r.h / 2]; }, i);
  const buy = () => page.evaluate(() => { const b = __pb.trayGeom().buy; return [b.x + b.w / 2, b.y + b.h / 2]; });
  const st = (f, a) => page.evaluate(f, a);
  const tapAt = async (sel) => { const b = await page.locator(sel).boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); };

  check('menu visible, demo running', await st(() => __pb.S.demo && document.getElementById('ovMenu').classList.contains('on')));
  await page.waitForTimeout(1500);
  check('demo has balls bouncing', await st(() => __pb.balls.length) > 0);
  check('a first visit shows the five-line how-to and no profile card yet', await st(() => !document.getElementById('mHow').hidden && document.getElementById('bProf').hidden));
  /* the achievements can be reached from the home screen on a first visit too */
  await page.click('#bAchM'); await page.waitForTimeout(450);
  const ach0 = await st(() => [document.getElementById('ovProf').classList.contains('on'), document.getElementById('tabAch').classList.contains('on'), __pb.S.profTab, document.querySelectorAll('#pfBody > *').length > 3]);
  check('the home screen has a plain link to the achievements, and it opens them', JSON.stringify(ach0) === JSON.stringify([true, true, 'ach', true]), ach0);
  await page.click('#bProfBack'); await page.waitForTimeout(450);
  check('closing them leads back to the home screen', await st(() => document.getElementById('ovMenu').classList.contains('on') && !document.getElementById('ovProf').classList.contains('on')));
  /* someone who has only played Đấu Trùm gets the profile card as well, with the court he has reached on it */
  const bo = await st(() => { const P = __pb; P.S.prof.arena = P.blankArena(); P.S.prof.arena.kills = 7; P.S.prof.arena.court = 1; P.renderMenu(); const r = [document.getElementById('bProf').hidden, document.getElementById('mHow').hidden, document.getElementById('mBest').textContent, !!document.querySelector('#bProf .go')]; P.S.prof.arena = null; P.renderMenu(); r.push(document.getElementById('bProf').hidden); return r; });
  check('a player who only knows Đấu Trùm sees the profile card too, and it shows that it opens', JSON.stringify(bo) === JSON.stringify([false, true, 'Kỷ lục: Đấu Trùm sân 2', true, true]), bo);
  await page.click('#bPlay');
  await page.waitForTimeout(300);
  check('the coach points at a number to tap before the first launch', await st(() => __pb.S.coach && __pb.S.coach.kind === 'tap' && __pb.S.coach.i === 0 && /thả bóng/.test(__pb.S.hint.text)), await st(() => [__pb.S.coach, __pb.S.hint && __pb.S.hint.text]));
  check('play starts level 1 in normal mode', await st(() => !__pb.S.demo && __pb.run.level === 1 && __pb.run.mode === 'normal' && !__pb.run.clockOn));
  check('sound engine is running after the Play tap', (await st(() => __pb.Sfx.stats().state)) === 'running', await st(() => __pb.Sfx.stats()));

  let s0 = await slot(0);
  await page.mouse.click(...P(...s0));
  await page.waitForTimeout(400);
  check('tap on a number launches a ball', await st(() => __pb.balls.length === 1 && __pb.run.clockOn && __pb.run.tiles[0].st === 'play'));

  await page.mouse.move(...P(100, 400)); await page.mouse.down();
  await page.waitForTimeout(120);
  const l1 = await st(() => [__pb.flips[0].press, __pb.flips[0].down, __pb.flips[1].press]);
  await page.mouse.up(); await page.waitForTimeout(60);
  check('press on the left half raises only the left flipper', l1[0] === 1 && l1[1] === true && l1[2] === 0 && (await st(() => __pb.flips[0].press)) === 0, l1);
  await page.mouse.move(...P(330, 720)); await page.mouse.down();
  await page.waitForTimeout(100);
  const r1 = await st(() => [__pb.flips[0].press, __pb.flips[1].press]);
  await page.mouse.up();
  check('press on the right half (low, near the tray edge) raises the right flipper', r1[0] === 0 && r1[1] === 1, r1);
  await page.touchscreen.tap(...P(80, 300));
  check('touch tap does not leave a flipper stuck', (await st(() => __pb.flips[0].press + __pb.flips[1].press)) === 0);

  await page.keyboard.down('ArrowLeft'); await page.waitForTimeout(60);
  const k1 = await st(() => __pb.flips[0].press);
  await page.keyboard.up('ArrowLeft');
  await page.keyboard.down(' '); await page.waitForTimeout(60);
  const k2 = await st(() => [__pb.flips[0].press, __pb.flips[1].press]);
  await page.keyboard.up(' ');
  check('arrow key and space bar work the flippers', k1 === 1 && k2[0] === 1 && k2[1] === 1 && (await st(() => __pb.flips[0].press + __pb.flips[1].press)) === 0, [k1, k2]);

  /* one-hand play: a setting; with it a touch on either half, or either flipper key, works both flippers */
  await page.evaluate(() => document.getElementById('bOne').click());
  await page.mouse.move(...P(100, 400)); await page.mouse.down(); await page.waitForTimeout(120);
  const o1 = await st(() => [__pb.oneHand(), __pb.flips[0].press, __pb.flips[1].press, __pb.flips[0].down, __pb.flips[1].down]);
  await page.mouse.up(); await page.waitForTimeout(60);
  const o1u = await st(() => [__pb.flips[0].press, __pb.flips[1].press]);
  check('with one-hand play on, a press on the left half raises both flippers, and letting go lowers both', o1[0] === true && o1[1] === 1 && o1[2] === 1 && o1[3] === true && o1[4] === true && o1u[0] === 0 && o1u[1] === 0, [o1, o1u]);
  await page.mouse.move(...P(330, 720)); await page.mouse.down(); await page.waitForTimeout(100);
  const o2 = await st(() => [__pb.flips[0].press, __pb.flips[1].press]);
  await page.mouse.up();
  await page.touchscreen.tap(...P(80, 300));
  await page.keyboard.down('ArrowRight'); await page.waitForTimeout(60);
  const o3 = await st(() => [__pb.flips[0].press, __pb.flips[1].press]);
  await page.keyboard.up('ArrowRight');
  check('so does a press on the right half, and so does either arrow key; nothing is left stuck', o2[0] === 1 && o2[1] === 1 && o3[0] === 1 && o3[1] === 1 && (await st(() => __pb.flips[0].press + __pb.flips[1].press)) === 0, [o2, o3]);
  /* the setting changed while a key is held: whatever was held is let go, and its release counts for nothing */
  await page.keyboard.down('ArrowLeft'); await page.waitForTimeout(60);
  await page.evaluate(() => document.getElementById('bOne').click());
  const o4 = await st(() => [__pb.oneHand(), __pb.flips[0].press, __pb.flips[1].press]);
  await page.keyboard.up('ArrowLeft'); await page.waitForTimeout(40);
  await page.mouse.move(...P(100, 400)); await page.mouse.down(); await page.waitForTimeout(100);
  const o5 = await st(() => [__pb.flips[0].press, __pb.flips[1].press]);
  await page.mouse.up(); await page.waitForTimeout(40);
  check('turned off again, even with a key held, no flipper stays up and each half works its own flipper as before', o4[0] === false && o4[1] === 0 && o4[2] === 0 && o5[0] === 1 && o5[1] === 0 && (await st(() => __pb.flips[0].press + __pb.flips[1].press)) === 0, [o4, o5]);

  await page.waitForTimeout(1500);
  const snd1 = await st(() => __pb.Sfx.stats().played);
  check('sounds are issued during play', snd1 > 3, snd1);
  await st(() => { __pb.run.money = 1000; __pb.S.hintLock = 0; });
  await page.waitForTimeout(250);
  check('with money in hand the coach points at the buy button', await st(() => __pb.S.coach && __pb.S.coach.kind === 'buy' && /nút vàng/.test(__pb.S.hint.text)), await st(() => [__pb.S.coach, __pb.S.hint && __pb.S.hint.text]));
  const pre = await st(() => [__pb.run.money, __pb.run.total]);
  await page.mouse.click(...P(...(await buy())));
  await page.waitForTimeout(200);
  check('the first purchase is an achievement, shown as a toast and kept in the profile', await st(() => __pb.S.prof.ach.buy1 > 0 && __pb.S.prof.tut.buy === 1 && __pb.S.prof.st.buys === 1 && !!document.querySelector('#toasts .toast') && (/Khách quen/.test(document.getElementById('toasts').textContent) || __pb.toastQ.some((q) => q.title === 'Khách quen'))), await st(() => [__pb.S.prof.ach, document.getElementById('toasts').textContent, __pb.toastQ.map((q) => q.title)]));
  check('and the coach says what the new number is for', await st(() => /Số mới đã vào khay/.test(__pb.S.hint.text)), await st(() => __pb.S.hint && __pb.S.hint.text));
  await page.waitForTimeout(100);
  check('buy button adds a number and charges for it', await st((pre) => !!__pb.run.tiles[3] && __pb.run.tiles[3].v === 1 && (__pb.run.money - pre[0]) - (__pb.run.total - pre[1]) < 0 && __pb.run.buys === 1, pre));

  const a = await slot(1), b = await slot(2);
  await page.mouse.move(...P(...a)); await page.mouse.down();
  await page.mouse.move(...P((a[0] + b[0]) / 2, a[1] - 6), { steps: 4 });
  await page.mouse.move(...P(...b), { steps: 4 });
  await page.mouse.up(); await page.waitForTimeout(100);
  check('dragging a number onto its twin merges them', await st(() => __pb.run.tiles[1] === null && __pb.run.tiles[2].v === 2), await st(() => __pb.run.tiles.map((t) => t && t.v)));
  check('the first merge is counted, rewarded and explained', await st(() => __pb.S.prof.st.merges === 1 && __pb.S.prof.ach.merge1 > 0 && __pb.S.prof.tut.merge === 1 && /Gộp xong/.test(__pb.S.hint.text)), await st(() => [__pb.S.prof.st, __pb.S.hint && __pb.S.hint.text]));

  const c = await slot(3), by = await buy();
  const m0 = await st(() => __pb.run.money);
  await page.mouse.move(...P(...c)); await page.mouse.down();
  await page.mouse.move(...P(...by), { steps: 6 });
  await page.mouse.up(); await page.waitForTimeout(100);
  check('dragging a number onto the buy button sells it', await st(() => __pb.run.tiles[3] === null) && (await st(() => __pb.run.money)) > m0);
  check('selling is remembered as learnt', await st(() => __pb.S.prof.tut.sell === 1));

  const d = await slot(2);
  await page.mouse.move(...P(...d)); await page.mouse.down();
  await page.mouse.move(...P(d[0], 500), { steps: 6 });
  await page.mouse.up(); await page.waitForTimeout(350);
  check('dragging a number up into the table launches it', await st(() => __pb.run.tiles[2].st === 'play' && __pb.balls.length >= 1));

  await page.mouse.click(...P(420 - 24, 17));
  await page.waitForTimeout(150);
  check('pause button pauses and shows the pause menu', await st(() => __pb.S.paused && document.getElementById('ovPause').classList.contains('on')));
  const tPaused = await st(() => __pb.run.timeLeft);
  await page.waitForTimeout(500);
  check('level 1 is untimed practice', (await st(() => __pb.run.timeLeft)) === tPaused && tPaused === 60);
  await page.click('#bSetP'); await page.waitForTimeout(450);
  check('settings open from pause: sound, the song switch and replay-lessons, no flipper switch outside joy', await st(() => document.getElementById('ovSet').classList.contains('on') && /BẬT/.test(document.getElementById('bSong').textContent) && document.getElementById('bAuto').hidden && !document.getElementById('bSound').hidden));
  await page.click('#bSound'); await page.waitForTimeout(100);
  check('sound button mutes and says so', await st(() => __pb.Sfx.isMuted() && __pb.Sfx.status() === 'muted' && /TẮT/.test(document.getElementById('bSound').textContent) && /tắt tiếng/.test(document.getElementById('pSnd').textContent)));
  const snd2 = await st(() => __pb.Sfx.stats().played);
  await page.click('#bSndTest'); await page.waitForTimeout(500);
  check('test-sound button switches sound back on and plays the chime', await st(() => !__pb.Sfx.isMuted() && __pb.Sfx.status() === 'running' && /BẬT/.test(document.getElementById('bSound').textContent)) && (await st(() => __pb.Sfx.stats().played)) >= snd2 + 4, await st(() => document.getElementById('pSnd').textContent));
  await page.click('#bSong'); await page.waitForTimeout(100);
  check('the song switch turns tunes off: bounces then make the old sound, and it is saved', await st(() => __pb.songState().on === false && __pb.songCur() === null && /TẮT/.test(document.getElementById('bSong').textContent) && /như trước/.test(document.getElementById('pSong').textContent) && JSON.parse(localStorage.getItem('pinball-ty-phu-v1')).prof.song.on === false));
  const offNote = await st(() => { const b0 = __pb.bounces(); __pb.S.melT = -9; const r = __pb.bounceNote(false); return [r, __pb.bounces() - b0]; });
  check('with tunes off a bounce in the timed mode is still counted towards new tunes', offNote[0] === false && offNote[1] === 1, offNote);
  await page.click('#bSong'); await page.waitForTimeout(100);
  check('and back on', await st(() => __pb.songState().on === true && __pb.songCur().id === 'twinkle' && /BẬT/.test(document.getElementById('bSong').textContent)));
  await page.click('#bSetBack'); await page.waitForTimeout(450);
  check('leaving settings returns to the pause menu', await st(() => document.getElementById('ovPause').classList.contains('on') && __pb.S.paused));
  await page.click('#bHelp'); await page.waitForTimeout(100);
  check('rules open from pause and list the special balls', await st(() => document.getElementById('ovHelp').classList.contains('on') && document.querySelectorAll('#helpBalls li').length === 7));
  await page.click('#bHelpBack'); await page.waitForTimeout(100);
  await page.click('#bResume'); await page.waitForTimeout(150);
  check('resume returns to play', await st(() => !__pb.S.paused && !document.querySelector('.ov.on')));

  const snap = await st(() => JSON.parse(JSON.stringify(__pb.snapshot())));
  await st(() => __pb.goMenu());
  const back = await page.evaluate((snap) => { const ok = __pb.restore(snap); return [ok, __pb.S.demo, __pb.run.level, __pb.run.money, __pb.run.tiles.filter(Boolean).length, __pb.S.screen]; }, snap);
  check('a saved run restores after a reload of the page', back[0] === true && back[1] === false && back[2] === 1 && back[5] === 'play', back);

  await st(() => { __pb.launchTile(0); });
  await page.waitForTimeout(300);
  await st(() => { __pb.bank(__pb.run.target, 200, 300); });
  await page.waitForTimeout(3200);
  check('reaching the target opens the upgrade choice with three cards', await st(() => __pb.S.screen === 'upgrade' && document.querySelectorAll('#cards .card').length === 3));
  /* a fixed first card, so the checks further down do not depend on the draw */
  await st(() => { __pb.S.offer[0] = __pb.UPS.find((u) => u.id === 'hoopW'); __pb.uiShow('up'); });
  await page.waitForTimeout(500);
  await page.locator('#cards .card').first().click();
  await page.waitForTimeout(300);
  check('choosing a card starts level 2 with doubled numbers', await st(() => __pb.run.level === 2 && __pb.S.screen === 'play' && __pb.run.upList.length === 1 && __pb.run.tiles.filter(Boolean).every((t) => t.v >= 2)), await st(() => [__pb.run.upList, __pb.run.tiles.map((t) => t && t.v)]));

  await st(() => { __pb.launchTile(0); });
  await page.waitForTimeout(700);
  const tA = await st(() => __pb.run.timeMax - __pb.run.timeLeft);
  check('from level 2 the clock runs once a ball is launched', tA > 0.2 && tA < 2, tA);
  await st(() => { __pb.setPaused(true); });
  const tB = await st(() => __pb.run.timeLeft);
  await page.waitForTimeout(400);
  check('clock stands still while paused', (await st(() => __pb.run.timeLeft)) === tB);
  await st(() => { __pb.setPaused(false); __pb.run.timeLeft = 0.3; });
  await page.waitForTimeout(900);
  check('running out of time offers overtime', await st(() => __pb.S.screen === 'revive' && document.getElementById('ovEnd').classList.contains('on') && __pb.balls.length === 0));
  await page.waitForTimeout(450);
  await page.click('#eMain'); await page.waitForTimeout(200);
  check('overtime gives 45 seconds and resumes', await st(() => __pb.S.screen === 'play' && __pb.run.revives === 0 && Math.round(__pb.run.timeLeft) === 45));
  await st(() => { __pb.launchTile(0); __pb.run.timeLeft = 0.2; });
  await page.waitForTimeout(900);
  check('second time-out ends the run', await st(() => __pb.S.screen === 'over'));
  const hs1 = await st(() => { const l = __pb.hsList('normal'); return [l.length, l[0] && l[0].l, __pb.hsRank(), document.getElementById('eStats').textContent, document.getElementById('eT2').textContent, document.getElementById('eProf').hidden]; });
  check('the finished run is on the record table and the end screen says where it ranks', hs1[0] === 1 && hs1[1] === 2 && hs1[2] === 1 && /Xếp hạng lượt này#1 trong 1/.test(hs1[3]) && /Hạng /.test(hs1[4]) && hs1[5] === false, hs1);
  check('the end screen does not go on about the locked mode: its key is a rank, a long way off', !/Sảng khoái/.test(await st(() => document.getElementById('eNew').textContent)), await st(() => document.getElementById('eNew').textContent));
  await page.waitForTimeout(450);
  await page.click('#eAlt'); await page.waitForTimeout(200);
  check('back to menu', await st(() => __pb.S.demo && document.getElementById('ovMenu').classList.contains('on')));
  /* ---- the self-playing mode is locked until the first rank past 200 stars ---- */
  const lk0 = await st(() => { const b = document.getElementById('bJoy'); return [__pb.joyOpen(), b.classList.contains('locked'), b.getAttribute('aria-disabled'), document.getElementById('jLock').hidden, document.getElementById('jSub').textContent]; });
  check('with only a few stars, Sảng khoái shows as locked and says what opens it', lk0[0] === false && lk0[1] === true && lk0[2] === 'true' && lk0[3] === false && /mở ở hạng Thần bóng \(204 sao\)/.test(lk0[4]), lk0);
  await st(() => { __pb.toastQ.length = 0; });
  await page.waitForTimeout(2900);
  await tapAt('#bJoy'); await page.waitForTimeout(350);
  const lk1 = await st(() => [__pb.S.demo, document.getElementById('ovMenu').classList.contains('on'), __pb.run.mode, (document.querySelector('#toasts .toast') || {}).textContent || '', __pb.toastQ.map((q) => q.title + ' ' + q.sub).join('|'), __pb.S.best.joy]);
  check('tapping it does not start a run: it says how to open it and how far the player has come', lk1[0] === true && lk1[1] === true && lk1[5] === 0 && /Sảng khoái còn khoá.*Lên hạng Thần bóng là mở: cần 204 sao, bạn đang có \d+/.test(lk1[3] + lk1[4]), lk1);
  await tapAt('#bJoy'); await page.waitForTimeout(150);
  check('tapping again does not pile up notices', await st(() => __pb.toastQ.filter((q) => q.kind === 'lock').length === 0 && __pb.S.demo));
  await st(() => { __pb.S.joyFree = true; __pb.renderMenu(); });
  /* ---- joy mode ---- */
  await page.click('#bJoy'); await page.waitForTimeout(300);
  check('joy mode starts with no clock, no overtime, flippers on automatic', await st(() => __pb.run.mode === 'joy' && __pb.run.revives === 0 && __pb.run.m.auto === true && !__pb.S.demo));
  check('and from a single ball', await st(() => __pb.run.tiles.filter(Boolean).length === 1), await st(() => [__pb.run.tiles.filter(Boolean).length, __pb.balls.length]));
  /* (the checks that follow were written for a tray of three: two more numbers are put in by hand) */
  await st(() => { __pb.addTile(1); __pb.addTile(1); });
  await page.waitForTimeout(3600);
  check('joy launches every number by itself', await st(() => __pb.balls.length === 3 && __pb.run.tiles.filter(Boolean).every((t) => t.st === 'play')), await st(() => __pb.balls.length));
  await page.waitForTimeout(5000);
  const j1 = await st(() => [__pb.balls.length, __pb.run.drains, __pb.run.hitN, __pb.run.timeLeft === __pb.run.timeMax, Math.max.apply(null, __pb.balls.map((b) => b.v))]);
  check('after 8 seconds nothing has fallen, the clock has not moved and the balls have grown', j1[0] === 3 && j1[1] === 0 && j1[2] > 5 && j1[3] && j1[4] > 3, j1);
  await st(() => { const b = __pb.balls[0]; b.launch = false; b.held = null; b.flight = 0; b.x = 210; b.y = __pb.NET_Y + 6; b.vx = 0; b.vy = 300; window.__pid = b.id; });
  await page.waitForTimeout(250);
  const j2 = await st(() => { const b = __pb.balls.find((q) => q.id === window.__pid); return b ? [b.y < __pb.NET_Y, __pb.balls.length] : null; });
  check('a ball that drops between the flippers is thrown back up by the spring pad', !!j2 && j2[0] && j2[1] === 3, j2);
  const nb = await st(() => { const b = __pb.balls[1]; b.launch = false; b.x = 150; b.y = 250; b.vx = 0; b.vy = 0; __pb.run.tut.nudged = false; return [b.x, b.y]; });
  await page.mouse.click(...P(nb[0] + 30, nb[1] + 58 + 40));
  await page.waitForTimeout(80);
  check('a tap on the table nudges the balls near it', await st(() => __pb.run.tut.nudged === true));
  check('the tap left no flipper stuck', (await st(() => __pb.flips[0].press + __pb.flips[1].press)) === 0);
  await st(() => { __pb.run.money = 1e9; });
  for (let i = 0; i < 3; i++) { await page.mouse.click(...P(...(await buy()))); await page.waitForTimeout(120); }
  await page.waitForTimeout(1600);
  const j3 = await st(() => [__pb.run.tiles.filter(Boolean).length, __pb.balls.length, __pb.run.buys]);
  check('buying adds balls until the tray is full', j3[0] === 6 && j3[1] === 6 && j3[2] === 3, j3);
  const sum0 = await st(() => __pb.run.tiles.filter(Boolean).reduce((s, t) => s + t.v, 0));
  for (let i = 0; i < 4; i++) { await st(() => { __pb.run.money = 1e12; }); await page.mouse.click(...P(...(await buy()))); await page.waitForTimeout(500); }
  await page.waitForTimeout(1200);
  const j4 = await st(() => [__pb.run.tiles.filter(Boolean).length, __pb.balls.filter((b) => !b.dead).length, __pb.run.tiles.filter(Boolean).reduce((s, t) => s + t.v, 0), __pb.run.buys]);
  check('with a full tray buying still works: numbers fold or grow, six balls stay on the table', j4[0] === 6 && j4[1] === 6 && j4[2] === sum0 + 4 && j4[3] === 7, [sum0, j4]);
  await st(() => { __pb.setPaused(true); });
  await page.waitForTimeout(450);
  await page.click('#bSetP'); await page.waitForTimeout(450);
  check('in a joy run the settings show the automatic-flipper switch', await st(() => !document.getElementById('bAuto').hidden && /BẬT/.test(document.getElementById('bAuto').textContent)));
  await page.click('#bAuto'); await page.waitForTimeout(80);
  check('the switch turns automatic flippers off', await st(() => __pb.run.m.auto === false && /TẮT/.test(document.getElementById('bAuto').textContent)));
  await page.click('#bAuto'); await page.waitForTimeout(80);
  await page.click('#bSetBack'); await page.waitForTimeout(450);
  await page.click('#bResume'); await page.waitForTimeout(200);
  check('and back on', await st(() => __pb.run.m.auto === true && !__pb.S.paused));
  const jb = await st(() => { const b0 = __pb.bounces(), p0 = __pb.S.melPos; __pb.S.melT = -9; const r = __pb.bounceNote(false); return [r, __pb.bounces() - b0, __pb.S.melPos !== p0]; });
  check('joy bounces play the tune but are not counted towards new tunes', jb[0] === true && jb[1] === 0 && jb[2] === true, jb);
  const offers = await st(() => { const seen = {}; for (let i = 0; i < 400; i++) for (const u of __pb.rollOffer(3)) seen[u.id] = 1; return Object.keys(seen); });
  const banned = ['maxb', 'cool', 'time', 'net', 'insure', 'revive', 'bonus', 'auto', 'lowG', 'ghost'].filter((id) => offers.indexOf(id) >= 0);
  check('joy never offers cards about the clock, the drain or flipper timing, and does offer its own', banned.length === 0 && offers.indexOf('clash') >= 0 && offers.indexOf('toy') >= 0, banned);
  check('and it offers the bigger-purchase card, as the timed mode does', offers.indexOf('buyUp') >= 0);
  await st(() => { __pb.bank(__pb.run.target * 3, 200, 300); });
  await page.waitForTimeout(3300);
  check('joy: reaching the target opens the upgrade choice', await st(() => __pb.S.screen === 'upgrade' && document.querySelectorAll('#cards .card').length === 3 && /\$0/.test(document.getElementById('upT2').textContent)));
  await page.locator('#cards .card').first().click();
  await page.waitForTimeout(400);
  const j5 = await st(() => { const l = __pb.getLvl(); return [__pb.run.level, __pb.run.money, l.objs.some((o) => o.kind === 'rotor'), l.objs.some((o) => o.kind === 'bar'), l.wpads.length, __pb.getBest().joy, __pb.S.screen]; });
  check('level 2 starts from $0 with the rotor, a bar and wall pads on the table, and the joy record is kept', j5[0] === 2 && j5[1] === 0 && j5[2] && j5[3] && j5[4] === 2 && j5[5] >= 2 && j5[6] === 'play', j5);
  await page.waitForTimeout(4200);
  const snapJ = await st(() => JSON.parse(JSON.stringify(__pb.snapshot())));
  await st(() => __pb.goMenu());
  const backJ = await page.evaluate((snap) => { const ok = __pb.restore(snap); return [ok, __pb.run.mode, __pb.run.level, __pb.run.m.auto, __pb.S.screen]; }, snapJ);
  check('a joy run restores after a reload of the page', backJ[0] === true && backJ[1] === 'joy' && backJ[2] === 2 && backJ[3] === true && backJ[4] === 'play', backJ);
  const old = await page.evaluate((snap) => { snap.run.mode = 'zen'; snap.run.m.auto = false; delete snap.run.m.toy; const ok = __pb.restore(snap); return [ok, __pb.run.mode, __pb.run.m.auto, __pb.run.m.toy, __pb.run.target === __pb.targetFor(__pb.run.level)]; }, snapJ);
  check('a run saved in the old relaxed mode comes back as a joy run', old[0] === true && old[1] === 'joy' && old[2] === true && old[3] === 1 && old[4] === true, old);
  await page.waitForTimeout(6000);
  check('still running: balls on the table, no page errors', (await st(() => __pb.balls.length)) >= 6 && errs.length === 0, await st(() => __pb.balls.length));
  await st(() => { __pb.setPaused(true); });
  await page.waitForTimeout(450);
  await page.click('#bQuit'); await page.waitForTimeout(250);
  check('quit returns to the menu, where the profile card has replaced the how-to and shows both records', await st(() => __pb.S.demo && document.getElementById('mHow').hidden && !document.getElementById('bProf').hidden && /Vô tận màn 2 · Sảng khoái màn 2/.test(document.getElementById('mBest').textContent) && /Hạng /.test(document.getElementById('mTier').textContent)), await st(() => [document.getElementById('mBest').textContent, document.getElementById('mTier').textContent]));
  check('the joy run that was left is on its own record table', await st(() => { const l = __pb.hsList('joy'); return l.length === 1 && l[0].l === 2; }), await st(() => __pb.hsList('joy')));
  await page.click('#bProf'); await page.waitForTimeout(450);
  check('the profile opens on the achievements, with the ones earned marked', await st(() => document.getElementById('ovProf').classList.contains('on') && document.querySelectorAll('#pfBody .ach').length === __pb.ACH.length && document.querySelectorAll('#pfBody .ach.on').length === Object.keys(__pb.S.prof.ach).length && document.querySelectorAll('#pfBody .ach.on').length >= 3), await st(() => [document.querySelectorAll('#pfBody .ach.on').length, Object.keys(__pb.S.prof.ach)]));
  await page.click('#tabHs'); await page.waitForTimeout(150);
  check('the records tab lists both modes', await st(() => document.querySelectorAll('#pfBody .hs').length === 2 && /Màn 2/.test(document.getElementById('pfBody').textContent)), await st(() => document.getElementById('pfBody').textContent.slice(0, 160)));
  await page.click('#tabSt'); await page.waitForTimeout(150);
  check('the statistics tab counts what was done', await st(() => /Lượt đã chơi2/.test(document.getElementById('pfBody').textContent.replace(/\s+/g, '')) || /Lượtđãchơi2/.test(document.getElementById('pfBody').textContent.replace(/\s+/g, ''))), await st(() => document.getElementById('pfBody').textContent.slice(0, 120)));
  await page.click('#bProfBack'); await page.waitForTimeout(450);
  check('closing the profile returns to the menu', await st(() => document.getElementById('ovMenu').classList.contains('on')));
  /* ---- songs ---- */
  const tunes = await st(() => __pb.SONGS.map((g) => [g.id, g.notes.length, Math.min.apply(null, g.notes), Math.max.apply(null, g.notes), g.notes.every((n) => Number.isInteger(n)), g.n.trim().split(/\s+/).length]));
  check('every tune is written in valid notes and sits in a register a phone speaker can play', tunes.length >= 30 && tunes.every((t) => t[1] >= 15 && t[1] === t[5] && t[4] && t[2] >= 58 && t[3] <= 96), tunes.filter((t) => !(t[1] >= 15 && t[1] === t[5] && t[4] && t[2] >= 58 && t[3] <= 96)));
  await page.click('#bProf'); await page.waitForTimeout(450);
  await page.click('#tabSong'); await page.waitForTimeout(200);
  const sg0 = await st(() => [document.querySelectorAll('#pfBody .sg').length, document.querySelectorAll('#pfBody .sg.off').length, __pb.songsOpen(), __pb.songState().cur, __pb.SONGS.length, document.querySelector('#pfBody .sg.me b').textContent]);
  check('the song tab lists every tune, open ones selectable, the rest locked with what they still need', sg0[0] === sg0[4] && sg0[1] === sg0[4] - sg0[2] && sg0[2] >= 1 && /cú nảy/.test(await st(() => document.querySelector('#pfBody .sg.off .tg').textContent)), sg0);
  const far = await st(() => { const rows = document.querySelectorAll('#pfBody .sg'); return [__pb.SONGS.length, __pb.songNeed(__pb.SONGS.length - 1), rows[rows.length - 1].textContent]; });
  check('the last tunes ask for millions of bounces', far[0] >= 58 && far[1] === 5000000 && /Ánh trăng/.test(far[2]) && /M cú nảy/.test(far[2]), far);
  await st(() => { __pb.S.prof.st.bounces = __pb.songNeed(2); __pb.songState().on = false; });
  await page.click('#tabSong'); await page.waitForTimeout(150);
  const playedBefore = await st(() => __pb.Sfx.stats().played);
  await page.click('#sg2'); await page.waitForTimeout(900);
  check('choosing an open tune selects it, switches tunes back on and plays its first bars', await st(() => __pb.songState().cur === 2 && __pb.songState().on === true && __pb.songCur().id === __pb.SONGS[2].id && document.querySelector('#pfBody .sg.me').id === 'sg2' && /BẬT/.test(document.getElementById('sOn').textContent)) && (await st(() => __pb.Sfx.stats().played)) > playedBefore, await st(() => [__pb.songState(), __pb.Sfx.stats().played]));
  await page.click('#sAuto'); await page.waitForTimeout(120);
  check('the auto-advance switch turns off and is kept', await st(() => __pb.songState().auto === false && /TẮT/.test(document.getElementById('sAuto').textContent)));
  await page.click('#sAuto'); await page.waitForTimeout(120);
  await page.click('#bProfBack'); await page.waitForTimeout(450);
  await page.click('#bPlay'); await page.waitForTimeout(300);
  const sg1 = await st(() => {
    const S = __pb.S, st0 = __pb.songState(), n0 = __pb.bounces(), len = __pb.songCur().notes.length, out = [];
    S.melT = -9; S.melPos = 0;
    out.push(__pb.bounceNote(false), S.melPos, __pb.bounces() - n0);             /* a bounce plays note 1 and is counted */
    out.push(__pb.bounceNote(false), S.melPos, __pb.bounces() - n0);             /* an instant later: counted, but the tune does not move */
    S.melT = -9; __pb.bounceNote(false); out.push(S.melPos, __pb.bounces() - n0);  /* after the gap: note 2 */
    for (let i = 0; i < len - 2; i++) { S.melT = -9; __pb.bounceNote(false); }
    out.push(S.melPos, st0.cur, __pb.bounces() - n0 === len + 1);               /* end of the tune: back to the start, next open tune takes over */
    return out;
  });
  check('each bounce plays the next note; bounces that come too fast do not rush the tune; a finished tune hands over to the next', JSON.stringify(sg1) === JSON.stringify([true, 1, 1, true, 1, 2, 2, 3, 0, 0, true]), sg1);
  const sg2 = await st(() => { const open0 = __pb.songsOpen(); __pb.S.prof.st.bounces = __pb.songNeed(open0) - 1; __pb.S.melT = -9; __pb.bounceNote(false); return [open0, __pb.songsOpen(), __pb.toastQ.length + document.querySelectorAll('#toasts .toast').length > 0]; });
  await page.waitForTimeout(200);
  check('enough notes open the next tune, announced by a toast', sg2[1] === sg2[0] + 1 && sg2[2] && /BÀI HÁT MỚI/.test(await st(() => document.getElementById('toasts').textContent)), [sg2, await st(() => document.getElementById('toasts').textContent)]);
  check('with tunes switched off there is no current tune', await st(() => { const st0 = __pb.songState(); st0.on = false; return __pb.songCur() === null; }));
  await st(() => { __pb.setPaused(true); });
  await page.waitForTimeout(450);
  await page.click('#bQuit'); await page.waitForTimeout(300);
  const before = await st(() => JSON.stringify(__pb.S.prof));
  await st(() => { __pb.simRun({ maxLevel: 3, maxTime: 200 }); __pb.simRun({ mode: 'joy', maxLevel: 2, maxTime: 200 }); __pb.goMenu(); });
  check('test bots and the menu table leave the profile alone', (await st(() => JSON.stringify(__pb.S.prof))) === before);
  await page.reload(); await page.waitForTimeout(600);
  check('the profile survives a reload of the page', await st(() => __pb.S.prof.ach.buy1 > 0 && __pb.hsList('normal').length === 1 && __pb.hsList('joy').length === 1 && !document.getElementById('bProf').hidden && __pb.S.prof.st.buys >= 1), await st(() => [Object.keys(__pb.S.prof.ach), __pb.S.prof.st.buys]));
  await page.click('#bPlay'); await page.waitForTimeout(300);
  await st(() => { __pb.setPaused(true); });
  await page.waitForTimeout(300);
  check('the normal mode has no automatic-flipper switch', await st(() => __pb.run.mode === 'normal' && document.getElementById('bAuto').hidden === true));
  await page.click('#bResume'); await page.waitForTimeout(200);
  await st(() => { __pb.launchTile(0); __pb.launchTile(1); });
  await page.waitForTimeout(1500);
  const cl0 = await st(() => { const l = __pb.getLvl(); return [l.lead > 0, l.leadPay, l.clutchT, __pb.S.prevShown > 0]; });
  check('with balls up the bar previews what the best one would add, and nothing is lit yet', cl0[0] && cl0[1] >= 1 && cl0[2] === 0 && cl0[3], cl0);
  /* from here to the basket the test moves the clock itself and the balls stand still: left to fly for the length of a
     wait, the ball sometimes went into the basket on its own, and the level was over before the test looked */
  const cl1 = await st(() => {
    const P = __pb, b = P.balls[0];
    P.S.paused = true; b.v = 500; b.launch = false; window.__cid = b.id;
    for (let i = 0; i < 45; i++) { P.updateGame(1 / 60, 1 / 60); P.updateFx(1 / 60); }
    const l = P.getLvl(); return [l.lead === window.__cid, l.clutchT > 0.3, l.clutchSaid, P.S.prevShown > 0.97];
  });
  check('a ball worth more than what is still needed becomes the cú chốt: crowned, bar full, called out once', cl1.every(Boolean), cl1);
  await st(() => { __pb.songState().on = true; });
  await st(() => { const b = __pb.balls.find((q) => q.id === window.__cid); __pb.doDunk(b, __pb.getLvl().hoops[0]); });
  await page.waitForTimeout(200);
  check('its basket clears the level and counts as a cú chốt', await st(() => __pb.S.screen === 'clear' && __pb.run.clutches === 1 && __pb.S.prof.st.clutch === 1 && __pb.S.prof.ach.clutch1 > 0), await st(() => [__pb.S.screen, __pb.run.clutches, __pb.S.prof.st.clutch]));

  await st(() => { __pb.goMenu(); });
  await page.waitForTimeout(500);
  await page.click('#bSetM'); await page.waitForTimeout(450);
  check('settings also open from the menu, without the flipper switch', await st(() => document.getElementById('ovSet').classList.contains('on') && document.getElementById('bAuto').hidden));
  await page.click('#bTut'); await page.waitForTimeout(100);
  check('replay-lessons clears what was learnt', await st(() => Object.keys(__pb.S.prof.tut).length === 0 && /Đã bật lại/.test(document.getElementById('bTut').textContent)));
  await page.click('#bSetBack'); await page.waitForTimeout(450);
  check('and close back to the menu', await st(() => document.getElementById('ovMenu').classList.contains('on')));

  /* a save written by the version before: notes were counted inside the song record, and tune -1 meant "plain sounds" */
  const oldSave = (song) => page.evaluate((song) => { const d = JSON.parse(localStorage.getItem('pinball-ty-phu-v1')); d.prof.song = song; delete d.prof.st.bounces; d.prof.ach.songAll = 1; localStorage.setItem('pinball-ty-phu-v1', JSON.stringify(d)); __pb.S.dirty = false; }, song);
  await oldSave({ cur: -1, auto: false, n: 5000.7 });
  await page.reload(); await page.waitForTimeout(600);
  const mg1 = await st(() => [__pb.bounces(), __pb.songState().on, __pb.songState().cur, __pb.songState().auto, __pb.songCur(), __pb.songsOpen(), __pb.stars() > 0]);
  check('an older save keeps its note count as bounces and its choice of plain sounds', JSON.stringify(mg1) === JSON.stringify([5000, false, 0, false, null, 20, true]), mg1);
  await oldSave({ cur: 2, auto: true, n: 700 });
  await page.reload(); await page.waitForTimeout(600);
  const mg2 = await st(() => [__pb.bounces(), __pb.songState().on, __pb.songState().cur, __pb.songCur().id, __pb.songsOpen()]);
  /* tune number 2 of the old list was «Chúc mừng sinh nhật»; Vietnamese tunes have since been slipped in before it */
  check('and an older save with a tune chosen keeps playing that tune, wherever it now stands in the list', JSON.stringify(mg2) === JSON.stringify([700, true, await st(() => __pb.SONGS.findIndex((g) => g.id === 'birthday')), 'birthday', 7]) && mg2[2] > 2, mg2);
  await page.click('#bPlay'); await page.waitForTimeout(300);
  await st(() => { __pb.S.melT = -9; __pb.bounceNote(false); __pb.saveBest(); });
  const mg3 = await st(() => { const d = JSON.parse(localStorage.getItem('pinball-ty-phu-v1')); return [d.prof.st.bounces, d.prof.song.n === undefined, d.prof.song.on, d.prof.song.id]; });
  check('the next save is in the new shape: bounces in the stats, no count in the song record, the tune by name', JSON.stringify(mg3) === JSON.stringify([701, true, true, 'birthday']), mg3);
  /* a save that names its tune is believed over the number beside it */
  await page.evaluate(() => { const d = JSON.parse(localStorage.getItem('pinball-ty-phu-v1')); d.prof.song = { cur: 1, id: 'cola', auto: true, on: true }; d.prof.st.bounces = 700; localStorage.setItem('pinball-ty-phu-v1', JSON.stringify(d)); __pb.S.dirty = false; });
  await page.reload(); await page.waitForTimeout(600);
  const mg4 = await st(() => [__pb.songCur().id, __pb.songState().cur === __pb.SONGS.findIndex((g) => g.id === 'cola')]);
  check('a save that names its tune gets that tune back', JSON.stringify(mg4) === JSON.stringify(['cola', true]), mg4);
  const vn = await st(() => { const P = __pb, v = P.SONGS.filter((g) => g.vn); return [v.length, v.map((g) => g.id).join(','), P.SONGS[1].id, P.songNeed(1), P.SONGS[0].id, P.SONGS.slice(0, 58).every((g, i) => i === 0 || g.need >= P.SONGS[i - 1].need), P.SONG_OLD.every((id, i) => { const g = P.SONGS.find((q) => q.id === id); return g && (i >= 51 || g.need === 35 * i * (i + 3)); })]; });
  check('Vietnamese folk tunes sit among the first to open, and no older tune has moved its opening point', vn[0] >= 9 && vn[2] === 'trongcom' && vn[3] === 60 && vn[4] === 'twinkle' && vn[5] && vn[6], vn);
  await page.click('#bPlay'); await page.waitForTimeout(300);

  /* ---- Sảng khoái opens at the first rank past 200 stars, and at nothing else ---- */
  await page.evaluate(() => { __pb.S.dirty = false; localStorage.clear(); });
  await page.reload(); await page.waitForTimeout(600);
  check('a new player starts with Sảng khoái locked', await st(() => !__pb.joyOpen() && document.getElementById('bJoy').classList.contains('locked') && !document.getElementById('mHow').hidden));
  await page.click('#bPlay'); await page.waitForTimeout(300);
  await st(() => { __pb.toastQ.length = 0; __pb.startLevel(5); });
  await page.waitForTimeout(200);
  check('reaching level 5 of the timed mode no longer opens it', await st(() => !__pb.joyOpen() && __pb.S.best.level === 5 && __pb.toastQ.every((q) => q.kind !== 'open')));
  /* stars up to one short of the rank: still locked. (The stars of the joy mode's own achievements are left out, as they are for a player) */
  const st0 = await st(() => {
    const P = __pb, jt = P.joyTier(), own = (a) => a.g === 2 || /^jb/.test(a.id);
    let n = P.stars();
    for (const a of P.ACH) { if (own(a) || P.S.prof.ach[a.id]) continue; if (n + a.pts <= jt.at - 1) { P.award(a.id); n = P.stars(); } }
    P.toastQ.length = 0;
    return [jt.n, jt.at, P.stars(), P.joyOpen(), P.ACH.filter((a) => !own(a)).reduce((s, a) => s + a.pts, 0)];
  });
  check('one star short of Thần bóng it is still locked, and there are stars enough outside the mode to get there', st0[0] === 'Thần bóng' && st0[1] === 204 && st0[2] === 203 && st0[3] === false && st0[4] >= 290, st0);
  const un = await st(() => {
    const P = __pb, a = P.ACH.find((x) => !P.S.prof.ach[x.id] && x.g !== 2 && !/^jb/.test(x.id) && x.pts === 1);
    P.award(a.id);
    return [P.joyOpen(), P.stars(), P.toastQ.map((q) => q.kind + ':' + q.title).join('|') + '|' + ((document.querySelector('#toasts .toast') || {}).textContent || ''), P.tierInfo().cur.n];
  });
  check('the star that makes the rank opens it and says so', un[0] === true && un[1] === 204 && /open:Chế độ Sảng khoái|MỞ KHOÁ.*Chế độ Sảng khoái/.test(un[2]) && un[3] === 'Thần bóng', un);
  const un1 = await st(() => { const P = __pb; P.toastQ.length = 0; const a = P.ACH.find((x) => !P.S.prof.ach[x.id] && x.g !== 2 && !/^jb/.test(x.id)); P.award(a.id); return P.toastQ.filter((q) => q.kind === 'open').length; });
  check('later stars do not announce it again', un1 === 0, un1);
  await st(() => { __pb.goMenu(); });
  await page.waitForTimeout(500);
  const un2 = await st(() => { const b = document.getElementById('bJoy'); return [b.classList.contains('locked'), b.getAttribute('aria-disabled'), document.getElementById('jLock').hidden, document.getElementById('jSub').textContent]; });
  check('the menu then offers the mode as usual', un2[0] === false && un2[1] === 'false' && un2[2] === true && /^bóng không rơi/.test(un2[3]), un2);
  await page.reload(); await page.waitForTimeout(600);
  check('and it stays open after a reload', await st(() => __pb.joyOpen() && !document.getElementById('bJoy').classList.contains('locked')));
  await page.click('#bJoy'); await page.waitForTimeout(400);
  check('so the mode can be started from the menu', await st(() => __pb.run.mode === 'joy' && !__pb.S.demo && __pb.S.best.joy === 1));
  /* having played the mode when it opened at level 5 (or before it had a lock at all) does not keep it open */
  await page.evaluate(() => { __pb.goMenu(); __pb.S.dirty = false; localStorage.clear(); localStorage.setItem('pinball-ty-phu-v1', JSON.stringify({ level: 12, total: 40, joy: 3, muted: false })); });
  await page.reload(); await page.waitForTimeout(600);
  check('an older save with a Sảng khoái record and few stars finds the mode locked, its record still on file', await st(() => !__pb.joyOpen() && __pb.S.best.joy === 3 && __pb.S.best.level === 12 && document.getElementById('bJoy').classList.contains('locked')));
  /* a visit by the try-out link opens it for that visit, and the menu says it is a try-out */
  await page.goto(page.url().replace(/#.*$/, '') + '#thu-sang-khoai'); await page.reload(); await page.waitForTimeout(600);
  const tr = await st(() => { const b = document.getElementById('bJoy'); return [typeof __pb, document.getElementById('jSub').textContent, b.classList.contains('locked')]; });
  check('the try-out link opens the mode for that visit', tr[0] === 'undefined' && /^chơi thử/.test(tr[1]) && tr[2] === false, tr);
  await page.click('#bJoy'); await page.waitForTimeout(400);
  check('and a tap starts it', await page.evaluate(() => !document.getElementById('ovMenu').classList.contains('on')));

  console.log(log.join('\n'));
  console.log(errs.length ? 'ERRORS:\n' + errs.join('\n') : 'no page errors');
  await browser.close();
})().catch((e) => { console.log(LOG.join('\n')); console.error('TEST FAILED', String(e).slice(0, 300)); process.exit(1); });
