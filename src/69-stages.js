/* ===================== stages that are not ordinary levels (timed mode and joy mode alike) =====================
   A bonus table after every fifth level: it cannot be lost, every number grows by shares of itself, and what the balls
   bank fills a vault with three chests. A boss on every tenth level: he stands where the hoop would be, and the level is
   cleared by beating him. Both are put together from what the other modes already have: the joy mode's floor and pads,
   and the fight of Đấu Trùm. */

/* ---------- bonus tables ----------
   One hoop low on the right wall, so the upper table is free from wall to wall; pieces are listed in the order they are
   wanted, and one that does not fit (a wider hoop, a second hoop) is left out. `marks` are the vault's three chests, in
   tenfold steps of what the tray was worth when the table began. They come from whole runs played by the bots
   (test/tune.cjs), set so that the first chest is as good as certain, the second opens about three times in four and
   the third a little more than one time in three. */
const BONUS_TABLES = [
  { id: 'spin', name: 'Vườn chong chóng', tip: 'Bóng lướt qua chong chóng nào là chong chóng đó quay tít và cộng dồn vào bóng', hoop: { side: 1, y: 400 }, marks: [2.4, 3.85, 4.25],
    objs: [
      ['spin', 80, 110], ['spin', 160, 110], ['spin', 240, 110], ['spin', 320, 110],
      ['spin', 120, 180], ['spin', 200, 180], ['spin', 280, 180], ['spin', 355, 180],
      ['spin', 80, 250], ['spin', 160, 250], ['spin', 240, 250], ['spin', 320, 250],
      ['spin', 120, 320], ['spin', 200, 320], ['spin', 70, 390], ['spin', 150, 390], ['spin', 270, 390],
      ['rotor', 210, 438]] },
  { id: 'spring', name: 'Sân lò xo', tip: 'Bumper nào cũng bật cực mạnh, bumper xanh nhân số liên tục', hoop: { side: 1, y: 400 }, kick: 560, marks: [2.2, 3.3, 4.3],
    objs: [
      ['mul', 110, 112, { m: 1.2 }], ['add', 210, 112, { k: 2 }], ['mul', 310, 112, { m: 1.2 }],
      ['add', 66, 180], ['mul', 160, 180, { m: 1.2 }], ['mul', 260, 180, { m: 1.2 }], ['add', 352, 180],
      ['mul', 110, 250, { m: 1.2 }], ['add', 210, 250, { k: 2 }], ['mul', 310, 246, { m: 1.2 }],
      ['add', 66, 318], ['mul', 160, 318, { m: 1.2 }], ['add', 250, 318],
      ['mul', 110, 386, { m: 1.2 }], ['add', 205, 386, { k: 2 }]] },
  { id: 'pig', name: 'Trại heo đất', tip: 'Heo vỡ là trả ngay 3 lần số trên bóng vào két, rồi mọc lại sau vài giây', hoop: { side: 1, y: 400 }, marks: [1.9, 2.65, 3.1],
    objs: [
      ['pig', 100, 118], ['pig', 210, 118], ['pig', 320, 118],
      ['add', 66, 192], ['pig', 155, 192], ['pig', 265, 192], ['add', 352, 200],
      ['pig', 100, 266], ['pig', 210, 266], ['mul', 318, 250, { m: 1.2 }],
      ['mul', 66, 340, { m: 1.2 }], ['pig', 155, 340], ['pig', 100, 410], ['pig', 215, 410]] },
  { id: 'dup', name: 'Mưa bóng', tip: 'Cổng nhân bản tách bóng liên tục; bóng tách ra sống vài giây rồi nổ thành tiền', hoop: { side: 1, y: 400 }, marks: [1.8, 2.5, 2.9],
    objs: [
      ['dup', 110, 150], ['dup', 310, 150], ['dup', 210, 255], ['dup', 110, 360],
      ['add', 210, 125, { k: 2 }], ['add', 160, 205], ['add', 260, 205], ['add', 66, 255], ['add', 320, 246],
      ['mul', 160, 305, { m: 1.2 }], ['mul', 250, 345, { m: 1.2 }], ['add', 66, 440]] },
];
/* where on the bar the three chests sit */
const CHEST_AT = [0.3, 0.62, 0.94];
function bonusNo(L) { return Math.floor(L / BON.every); }
function bonusDef(no) { return BONUS_TABLES[(S.bonusPick !== undefined && S.bonusPick !== null ? S.bonusPick : no - 1) % BONUS_TABLES.length]; }
function buildBonus(def, no) {
  const rng = mulberry32(no * 4409 + 7);
  lvl = blankLvl(run.level, def.name);
  let base = 0, n = 0;
  for (const t of run.tiles) if (t) { base += t.v; n++; }
  /* `base` is what the tray is worth as it stands: the measure of the vault */
  lvl.bonus = { id: def.id, no, n, t: BON.T, lastSec: -1, score: 0, base: Math.max(1, base), marks: def.marks, got: 0, done: false, paid: false, endT: 0, coinT: -9, bump: 0, open: [0, 0, 0] };
  const hw = 66 * run.m.hoopW;
  lvl.hoops.push(mkHoop(def.hoop, hw));
  if (run.m.hoop2) lvl.hoops.push(mkHoop({ side: def.hoop.side === -1 ? 1 : -1, y: 300 }, hw * 0.85));
  for (const d of def.objs) {
    const o = mkObj(d[0], d[1], d[2], d[3]);
    if (def.kick && o.kick) o.kick = def.kick;
    if (slackAt(o.x, o.y, o.r, o.kind, 2) >= 0) lvl.objs.push(o); else lvl.miss.push(o.kind);
  }
  joyWallPads(rng);
  for (const o of lvl.objs) labelObj(o);
  updateObjs(0);
}
/* What the vault will hold: the money banked so far plus what the balls on the table are worth right now. A ball never
   gets smaller and every one of them pays its number when time is up, so this only ever grows, and a chest it has reached
   is a chest won: it can open at once, in the middle of the table, instead of all of them waiting for the last second. */
function bonusUp() { let v = 0; for (const b of balls) if (!b.dead) v += b.v; return v; }
/* how full the vault is, in tenfold steps of the tray's worth (`banked`: counting only what is already in it) */
function bonusU(banked) { const B = lvl.bonus; return Math.log10(1 + (B.score + (banked ? 0 : bonusUp())) / B.base); }
/* and where that is on the bar: an even stretch from each chest to the next */
function bonusFrac(banked) {
  const B = lvl.bonus, u = bonusU(banked), m = B.marks;
  let u0 = 0, f0 = 0;
  for (let i = 0; i < m.length; i++) {
    if (u < m[i]) return f0 + ((CHEST_AT[i] - f0) * (u - u0)) / (m[i] - u0);
    u0 = m[i]; f0 = CHEST_AT[i];
  }
  return Math.min(1, f0 + ((1 - f0) * (u - u0)) / 0.5);
}
function startBonus() {
  const no = bonusNo(run.level), def = bonusDef(no);
  run.inBonus = 1;
  if (story()) storyAutoSave();
  balls.length = 0; pend.length = 0;
  for (const f of flips) { f.press = 0; f.auto = 0; }
  for (const t of run.tiles) if (t) { t.st = 'ready'; t.cool = 0; }
  run.combo = 0; run.comboT = 0;
  buildBonus(def, no);
  lvl.t0 = run.time;
  S.screen = 'play'; S.paused = false; S.ts = 1; S.slowT = 0; S.idleT = 0; S.autoT = 0; S.coach = null; S.hint = null; S.hintLock = 0;
  Sfx.setDense(true);
  if (S.sim) return;
  banner('BÀN THƯỞNG', def.name + ' · ' + BON.T + ' giây', 2.2);
  confetti(40); flash(SUN, 0.35); Sfx.fever();
  say(def.tip, 4.5, true);
  /* the first one ever is explained before it starts */
  if (live() && !(S.prof.tut.bonus >= 1)) storyCard({ cap: 'QUÀ SAU MỖI ' + BON.every + ' MÀN', title: 'Bàn thưởng', btn: 'VÀO BÀN', lines: [
    BON.T + ' giây không thể thua: bóng không rơi, mọi số trong khay tự vào sân, tay gạt tự đánh. Bạn vẫn gạt thêm được, và chạm vào sân để đẩy bóng.',
    'Ở đây mỗi cú chạm cộng một phần của chính quả bóng, nên số lớn lên rất nhanh.',
    'Bóng vào rổ, heo vỡ, và mọi quả bóng lúc hết giờ đều đổ tiền vào KÉT. Két đầy tới đâu mở rương tới đó: rương 1 là tiền, rương 2 thêm một quả bóng to, rương 3 nhân đôi cả khay.'],
    /* the banner and the table's own tip ran out behind the card: show them again */
    then: () => { banner('BÀN THƯỞNG', def.name + ' · ' + BON.T + ' giây', 2.2); S.hintLock = 0; say(def.tip, 4.5, true); } });
  learnt('bonus');
}
/* money made on a bonus table goes to the vault; each chest it passes opens at once */
function bonusBank(n, x, y) {
  const B = lvl.bonus;
  B.score += n; B.bump = 1;
  if (S.fxOn && lvl.t - B.coinT > 0.1) { B.coinT = lvl.t; coinsFx(x, y, n, true); }
  bonusChests();
  return n;
}
/* open every chest the vault has reached */
function bonusChests() {
  const B = lvl.bonus, u = bonusU(), names = ['TIỀN', '+1 BÓNG', 'KHAY ×2'];
  while (B.got < B.marks.length && u >= B.marks[B.got]) {
    B.got++; B.open[B.got - 1] = 1;
    if (S.sim) continue;
    const big = B.got >= B.marks.length;
    popup(FW / 2, 150, big ? 'MỞ CẢ 3 RƯƠNG!' : 'MỞ RƯƠNG ' + B.got + ': ' + names[B.got - 1], SUN, big ? 27 : 21, 1.9, 1);
    confetti(big ? 90 : 40); flash(SUN, 0.35); shake(big ? 9 : 5);
    Sfx.ach(big);
  }
}
function bonusUpdate(dt, rdt) {
  const B = lvl.bonus;
  bonusChests();
  if (B.bump > 0) B.bump = Math.max(0, B.bump - rdt * 5);
  for (let i = 0; i < B.open.length; i++) if (B.open[i] > 0) B.open[i] = Math.max(0, B.open[i] - rdt * 1.6);
  if (B.done) {
    B.endT -= rdt;
    if (B.endT <= 0 && !B.paid) bonusFinish();
    return;
  }
  B.t -= dt;
  const sec = Math.ceil(B.t);
  if (sec !== B.lastSec) { B.lastSec = sec; if (sec <= 5 && sec > 0) { Sfx.tock(sec); S.clockBump = 1; } }
  if (B.t <= 0) bonusEnd();
}
/* time is up: every ball still on the table pays its number into the vault, then the chests are counted */
function bonusEnd() {
  const B = lvl.bonus;
  B.t = 0; B.done = true; B.endT = S.sim ? 0 : 1.7;
  if (!S.sim) { banner('HẾT GIỜ', 'Bóng trên sân đổ hết vào két', 1.5); Sfx.clear(); flash(PAPER, 0.4); shake(6); }
  cashOut(1);
}
/* what the opened chests hold: money for the next level, one more ball as big as the biggest, and the whole tray doubled */
function bonusPrizes(got) {
  const out = [], L = run.level;
  if (got >= 1 && joy()) {
    /* the joy mode counts its money afresh every level, so this prize is carried into the next one: the price of its
       first three numbers there */
    const cash = joyLadderCash(L + 1, 3);
    run.carry = (run.carry || 0) + cash; run.total += cash;
    out.push('Rương 1 · Tiền: +$' + fmt(cash) + ', đủ mua 3 số đầu ở màn ' + (L + 1));
  } else if (got >= 1) {
    const cash = Math.ceil(targetFor(L + 1) * BON.cash);
    pocket(cash, FW / 2, 200, false);
    out.push('Rương 1 · Tiền: +$' + fmt(cash) + ' để mua bóng ở màn ' + (L + 1));
  }
  if (got >= 2) {
    let big = null, small = null;
    for (const t of run.tiles) if (t) { if (!big || t.v > big.v) big = t; if (!small || t.v < small.v) small = t; }
    if (big && freeSlot() >= 0) { addTile(big.v); out.push('Rương 2 · Bóng: thêm một quả ' + fmtS(big.v) + ', bằng số to nhất trong khay'); }
    else if (big && small.v < big.v) { out.push('Rương 2 · Bóng: số nhỏ nhất ' + fmtS(small.v) + ' lớn lên bằng số to nhất ' + fmtS(big.v)); small.v = big.v; small.pop = 1; }
    else if (big) { out.push('Rương 2 · Bóng: một quả ' + fmtS(big.v) + ' lớn gấp đôi'); big.v *= 2; big.pop = 1; }
  }
  if (got >= 3) {
    for (const t of run.tiles) if (t) { t.v *= 2; t.pop = 1; }
    out.push('Rương 3 · Cả khay nhân đôi');
  }
  return out;
}
function bonusFinish() {
  const B = lvl.bonus, L = run.level, got = B.got, n = B.marks.length;
  /* (2: the chests are open and only the way into the next level is left, which is what a reload must pick up) */
  B.paid = true; run.inBonus = 2;
  const lines = bonusPrizes(got);
  if (story()) storyAutoSave();
  run.lastBonus = { id: B.id, no: B.no, got, u: +bonusU().toFixed(3), tier: lvl.maxTier };
  if (S.sim) (run.bonusLog = run.bonusLog || []).push(run.lastBonus);
  run.chests = (run.chests || 0) + got;
  bump('bonus'); bump('chests', got);
  if (got >= n) award('vault3');
  if (run.chests >= 9) award('vault9');
  if (!lines.length) lines.push('Két chưa tới rương nào. Lần sau để bóng vào rổ nhiều hơn nhé.');
  else if (got < n) lines.push('Rương ' + (got + 1) + ' còn khoá: két cần đầy hơn nữa.');
  if (S.sim) { startLevel(L + 1); return; }
  if (live()) saveBest();
  storyCard({ cap: 'BÀN THƯỞNG · ' + lvl.name.toUpperCase(), title: got >= n ? 'Mở cả ' + n + ' rương!' : 'Mở được ' + got + '/' + n + ' rương', lines, btn: 'VÀO MÀN ' + (L + 1), then: () => { startLevel(L + 1); nowPlaying(); } });
}

/* ---------- the bosses of the timed mode: one every tenth level ----------
   Money-minded fellows, since it is money they stand in the way of. Past the written ones they come round again, tougher. */
const LV_BOSSES = [
  { name: 'Két Sắt Biết Đi', look: { body: '#8d97b3', trim: '#ffc928', shape: 'box', hat: 'antenna', eye: 'dot', num: '$' },
    in: 'Mật mã ư? Còn lâu mới nói!', out: 'Cạch… mở toang mất rồi!', moves: ['block'], every: 10 },
  { name: 'Lão Thu Thuế', look: { body: '#2f9e6f', trim: '#fff8ea', shape: 'tall', hat: 'cap', eye: 'glasses', num: '%' },
    in: 'Kiếm nhiều thế, đã nộp thuế chưa?', out: 'Thôi được… năm nay miễn thuế.', moves: ['heal', 'block'], every: 9 },
  { name: 'Cá Mập Chứng Khoán', look: { body: '#3d58f2', trim: '#ff3e7f', shape: 'round', hat: 'none', eye: 'angry', num: '▲' },
    in: 'Hôm nay bảng điện đỏ lửa nhé!', out: 'Cháy… cháy tài khoản rồi!', moves: ['shout', 'block'], every: 9, sway: 30 },
  { name: 'Chủ Nợ Mặt Lạnh', look: { body: '#10154a', trim: '#ffc928', shape: 'tall', hat: 'band', eye: 'sleepy', num: 'NỢ' },
    in: 'Lãi mẹ đẻ lãi con. Trả đi.', out: 'Xoá nợ. Coi như chưa gặp.', moves: ['block', 'heal', 'shout'], every: 8 },
  { name: 'Vua Lạm Phát', look: { body: '#d63b3b', trim: '#ffc928', shape: 'round', hat: 'crown', eye: 'big', num: '×2' },
    in: 'Tiền của các ngươi, mai chỉ còn một nửa!', out: 'Ta… xẹp mất rồi…', moves: ['shout', 'block', 'heal'], every: 7, sway: 36 },
  /* the five of the story's second part: the powers of the big city */
  { name: 'Bà Trùm Địa Ốc', look: { body: '#d9512c', trim: '#ffc928', shape: 'tall', hat: 'helmet', eye: 'glasses', num: 'ĐẤT' },
    in: 'Đất này của ta. Sân của các ngươi chỉ là ô đỗ xe!', out: 'Thôi… ta bán lại, giá gốc.', moves: ['block', 'heal'], every: 8 },
  { name: 'Ông Hoàng Quảng Cáo', look: { body: '#ff3ea5', trim: '#3ee6c1', shape: 'round', hat: 'antenna', eye: 'big', num: 'SALE' },
    in: 'Mua đi! Mua nữa đi! Không cần cũng mua!', out: 'Hết… hết ngân sách quảng cáo rồi.', moves: ['shout', 'block'], every: 8, sway: 32 },
  { name: 'Máy Xèng Một Tay', look: { body: '#f2b400', trim: '#d63b3b', shape: 'box', hat: 'visor', eye: 'dot', num: '777', numCol: '#fff8ea' },
    in: 'Quay thêm ván nữa là gỡ ngay!', out: 'Nổ hũ… mà là hũ của ngươi.', moves: ['heal', 'shout'], every: 8 },
  { name: 'Tay Buôn Tiền Ảo', look: { body: '#a6e22e', trim: '#10154a', shape: 'tall', hat: 'cap', eye: 'big', num: 'ẢO' },
    in: 'Lên mặt trăng! Mua trước khi quá muộn!', out: 'Về… về không rồi.', moves: ['shout', 'heal', 'block'], every: 7, sway: 30 },
  { name: 'Ngân Hàng Nuốt Chửng', look: { body: '#e8e2d0', trim: '#f2b400', shape: 'box', hat: 'tophat', eye: 'sleepy', num: 'NGÂN' },
    in: 'Ta to quá rồi, không ai dám để ta đổ!', out: 'Đổ… thật rồi. Cứu trợ đâu?!', moves: ['block', 'heal', 'shout'], every: 6 },
];
/* the bumpers that stand round him; the player's own pieces and the pegs find room among them */
const BOSS_TABLES = [
  [['add', 158, 304], ['add', 262, 304], ['mul', 106, 214], ['add', 314, 214, { k: 2 }], ['add', 158, 124], ['add', 262, 124], ['peg', 58, 330], ['peg', 362, 330]],
  [['add', 210, 330, { k: 2 }], ['mul', 100, 250], ['mul', 320, 250], ['add', 100, 150], ['add', 320, 150], ['add', 150, 380], ['add', 270, 380], ['peg', 58, 196], ['peg', 362, 196]],
  [['mul', 210, 342], ['add', 82, 214, { k: 2 }], ['add', 338, 214, { k: 2 }], ['add', 120, 304], ['add', 300, 304], ['add', 120, 124], ['mul', 300, 124], ['peg', 58, 400], ['peg', 362, 400]],
];
/* His health is measured against the player, not against the level: q times what the player can put up at once (his
   biggest numbers, as many as may be in play together), a little more for each boss after the first. It used to be a
   number of level targets, which was right at level 10 and far out of reach by level 30: a target grows faster than the
   numbers in the tray, a level makes up for that with baskets that feed the ball, and a boss gives no baskets. This way
   the tenth boss is as much of a fight as the first, for whatever build has come that far. Half of what the hoop cards
   add is counted into his health, so they still make the fight shorter without making it nothing.
   The money his health pays out is one level target in all, and beating him pays a bounty of a target on top. */
const LVB = { q: 320, qStep: 0.2, qCap: 5, bounty: 0.3, grow: 0.25, taps: 3, jq: 12 };
function lvBossPower() {
  const vs = run.tiles.filter(Boolean).map((t) => t.v).sort((a, b) => b - a).slice(0, Math.max(1, run.m.maxBalls));
  return vs.reduce((s, v) => s + v, 0);
}
function lvBossNo(L) { return Math.floor(L / BOSS_EVERY) - 1; }
function lvBossDef(n) {
  const def = LV_BOSSES[n % LV_BOSSES.length], lap = Math.floor(n / LV_BOSSES.length);
  if (!lap) return def;
  /* the second time round he is the same fellow with a number after his name, and less patient */
  return Object.assign({}, def, { name: def.name + ' đời ' + (lap + 1), every: Math.max(6, def.every - lap) });
}
function lvBossHp(L) {
  const n = lvBossNo(L);
  /* The joy mode is another matter. A level there is one long climb to a sum of money, made by balls that never fall
     and grow all the while, and they make that climb in about the same time on every level. So there his health is
     that sum, jq times over: being several times as much costs only seconds, because the balls grow by multiplying. */
  if (joy()) return nice(targetFor(L) * LVB.jq);
  /* (far into the story he is as tough as the boss before him proved too weak: see STORY.bossAim) */
  const paced = story() && L > STORY.fixed ? run.story.bq || 1 : 1;
  return nice(Math.max(1, lvBossPower()) * Math.sqrt(dmgK()) * LVB.q * (1 + LVB.qStep * Math.min(n, LVB.qCap)) * paced);
}
function buildBossLevel(L) {
  const n = lvBossNo(L), def = lvBossDef(n), rng = mulberry32(L * 7919 + 17), cyc = Math.floor((L - 1) / LAYOUTS.length);
  lvl = blankLvl(L, 'Đấu trùm');
  Object.assign(lvl, { bossLv: true, boss: null, gearAt: [], cashT: targetFor(L), payK: 1, payFrac: 0, coinT: -9, hitsB: 0, dmg: 0,
    streak: 0, streakT: 0, streakBest: 0, streakPop: 0, touches: 0, taps: 0, tapT: -9, stopT: -9, ko: 0, koBig: true });
  const o = mkObj('boss', BOSS_AT[0], BOSS_AT[1], { r: BOSS_R, kick: AE.kick, e: 0.5 });
  o.def = def; o.ix = n; o.last = false;
  /* (his health was set from the tray as the level began; a level picked up again after a reload keeps that figure) */
  o.hpMax = run.bossAt === L && run.bossHp > 0 ? run.bossHp : lvBossHp(L);
  run.bossAt = L; run.bossHp = o.hpMax;
  /* a level that is picked up again (a reload) finds him as hurt as he was */
  o.hp = clamp(o.hpMax - Math.max(0, run.earned || 0), 1, o.hpMax);
  o.st = 'in'; o.stT = 1; o.moveT = (def.every || 10) * 0.8; o.moveIx = 0; o.next = ''; o.hurt = 0; o.stun = 0; o.arm = 0; o.talk = null;
  o.guard = 0; o.guardMax = 0; o.cut = 0; o.cuts = 0; o.kx = 0; o.ky = 0; o.kvx = 0; o.kvy = 0; o.crack = 0; o.heals = 0;
  if (def.sway) o.mv = { t: 'h', a: Math.min(def.sway, 12), p: def.swayP || 8, ph: 0 };
  lvl.boss = o; lvl.objs.push(o);
  lvl.payK = lvl.cashT / o.hpMax;
  run.target = o.hpMax; run.earned = o.hpMax - o.hp;
  S.hpGhost = run.earned / run.target; S.hpHold = 0;
  const fixed = (d) => {
    const q = mkObj(d[0], d[1], d[2], d[3]);
    if (slackAt(q.x, q.y, q.r, q.kind, 2) >= 0) lvl.objs.push(q);
    else if (q.kind !== 'peg') placeObj(d[0], rng, d[3]);
  };
  const table = BOSS_TABLES[n % BOSS_TABLES.length];
  for (const d of table) if (d[0] !== 'peg') fixed(d);
  const extra = run.m.extra.slice().sort((a, b) => EXTRA_ORDER.indexOf(a) - EXTRA_ORDER.indexOf(b));
  for (const k of extra) if (!placeObj(k, rng)) lvl.miss.push(k);
  for (const d of table) if (d[0] === 'peg') fixed(d);
  for (let i = 0; i < Math.min(4, cyc) + run.m.pegs * 5; i++) placeObj('peg', rng);
  settlePegs();
  for (const q of lvl.objs) { labelObj(q); if (q.kind === 'cannon') q.aim = Math.atan2(o.y - q.y, o.x - q.x); }
  updateObjs(0);
  if (!S.sim) bossSay(o, def.in, 3);
}
/* said once, the first time a boss level is reached; what the hoop cards do here is said every time they matter */
function lvBossIntro() {
  if (!live()) return;
  if (story()) storyBossIntro();
  if (joy()) {
    if (!(S.prof.tut.bossJoy >= 1)) storyCard({ cap: 'CỨ ' + BOSS_EVERY + ' MÀN MỘT LẦN', title: 'Màn trùm ở Sảng khoái', btn: 'VÀO TRẬN', lines: [
      'Như màn trùm ở chế độ Vô tận, nhưng không có đồng hồ: bóng không rơi, cứ đánh tới khi hắn gục.',
      'Máu của hắn tính theo chỉ tiêu của màn. Bóng chạm trùm là nện liền ' + flurryN() + ' phát; chạm bất cứ đâu trên sân để ném bồi.',
      'Hạ trùm: 3 thẻ để chọn đều từ Hiếm trở lên, kèm tiền thưởng để đổi thẻ.'] });
    learnt('bossJoy');
    return;
  }
  if (!(S.prof.tut.bossLv2 >= 1)) storyCard({ cap: 'CỨ ' + BOSS_EVERY + ' MÀN MỘT LẦN', title: 'Màn trùm', btn: 'VÀO TRẬN', lines: [
    'Màn này không có rổ. Một ông trùm đứng giữa sân, máu của hắn tính theo sức khay của bạn.',
    'Tay gạt tự đánh và tự nhắm vào trùm. Bóng chạm trùm là nện liền ' + flurryN() + ' phát, mỗi phát trừ máu bằng số trên bóng.',
    'Việc của bạn: thả bóng, mua và ghép số, và chạm bất cứ đâu trên sân để ném bồi. Đánh dồn dập thành LIÊN HOÀN, càng dài càng mạnh.',
    'Hắn giơ tay thủ thì đánh cho hết vạch khiên: hắn choáng và ăn đòn gấp đôi.',
    'Hạ trùm trước khi hết giờ: được thêm 1 hiệp phụ, và 3 thẻ để chọn đều từ Hiếm trở lên.'] });
  learnt('bossLv'); learnt('bossLv2');
}
function lvBossUpdate(dt) {
  const o = lvl.boss;
  if (o) {
    /* he does not start on his moves before the first ball is up: the clock is not running either (the joy mode has
       no clock, and its balls go up by themselves) */
    if (!run.clockOn && !joy() && o.st === 'idle') o.moveT += dt;
    bossThink(o, dt);
    /* what the hoop cards do on this table, once the banner has gone */
    if (!lvl.hoopSaid && lvl.t > 3 && live() && S.screen === 'play' && S.rt >= S.hintLock && (run.up.hoopW || run.up.hoop2 || run.up.hoopMul)) {
      lvl.hoopSaid = true;
      say('Thẻ rổ vẫn có ích: Rổ vàng và Rổ rộng làm đòn mạnh hơn' + (run.m.hoop2 ? ', Rổ thứ hai nện thêm 1 phát' : ''), 4.5, true);
    }
  }
  flurryStep(o, dt);
  if (lvl.streakT > 0) { lvl.streakT -= dt; if (lvl.streakT <= 0) { lvl.streak = 0; lvl.streakT = 0; } }
  if (lvl.streakPop > 0) lvl.streakPop = Math.max(0, lvl.streakPop - dt * 5);
  if (lvl.ko > 0) lvl.ko = Math.max(0, lvl.ko - dt);
}
/* lightning or a bomb reaches him from a distance: one blow of half the ball's number, and the ball stays where it is */
function bossZap(o, b) {
  if (bossBusy(o) || arena()) return;
  const d = Math.hypot(b.x - o.x, b.y - o.y) || 1;
  bossHurt(o, b.v * 0.5, { b, last: true, nx: (b.x - o.x) / d, ny: (b.y - o.y) / d });
}
/* the buzzer: every ball still up lands one last blow of half its number */
function lvBossBuzzer() {
  const o = lvl.boss;
  for (const b of balls) {
    if (b.dead) continue;
    if (b.fl) { b.fl = null; }
    if (b.held) { b.held.hold = null; b.held = null; }
    const d = Math.hypot(b.x - o.x, b.y - o.y) || 1;
    if (o && !o.off && o.hp > 0) {
      if (S.fxOn) shotFx(b.x, b.y, o.x, o.y);
      bossHurt(o, b.v * 0.5, { b, last: true, nx: (b.x - o.x) / d, ny: (b.y - o.y) / d });
    }
    spark(b.x, b.y, SKIN[fxMain(b.type)].f, 10, 300, 0.5);
    b.dead = true;
  }
  balls.length = 0; pend.length = 0;
  for (const t of run.tiles) if (t && t.st !== 'ready') { t.st = 'ready'; t.cool = 0; }
}
/* he is beaten: the level is cleared, and it is worth more than a level */
function lvBossDown(o, clutch) {
  const bounty = Math.floor(lvl.cashT * LVB.bounty);
  o.st = 'out'; o.stT = 1.5; o.off = true; o.mv0 = o.x; o.stun = 0; o.guard = 0; o.hp = 0;
  for (const b of balls) if (b.fl) flurryEnd(b);
  lvl.ko = 1.5; lvl.clutchT = 0;
  run.earned = run.target;
  pocket(bounty, o.x, o.y, false);
  if (S.fxOn) for (let i = 0; i < 4; i++) coinsFx(o.x + rnd(-30, 30), o.y + rnd(-30, 30), bounty);
  popup(o.x, o.y + o.r + 26, 'THƯỞNG +$' + fmt(bounty), SUN, 18, 1.8, 1);
  if (clutch) { popup(o.x, o.y + o.r + 52, 'CÚ CHỐT!', PUNCH, 22, 1.5, 1); bump('clutch'); run.clutches = (run.clutches || 0) + 1; }
  if (lvl.streak >= 10) popup(o.x, o.y - o.r - 64, 'LIÊN HOÀN ×' + lvl.streak, PAPER, 15, 1.6, 1);
  const jm = joy();
  /* (far into the story a run may only hold so many extra periods: see STORY.lives) */
  const full = !jm && story() && run.level > STORY.fixed && run.revives >= STORY.lives;
  run.bossKills = (run.bossKills || 0) + 1;
  if (jm) bump('jBoss');
  else {
    /* the trophy: one more extra period for the rest of the run (the joy mode cannot be lost and has no use for one) */
    if (!full) run.revives++;
    if (!full) popup(FW / 2, 96, '♥ +1 HIỆP PHỤ', PUNCH, 17, 2.2, 1);
    bump('lvBoss');
    award('boss1');
    if (run.bossKills >= 3) award('boss3');
    if (run.bossKills >= 4) award('boss4');
    if (run.timeMax - run.timeLeft <= 12) award('bossQuick');
    if (!(lvl.taps > 0)) award('bossNoTap');
  }
  ballSave();
  bossSay(o, o.def.out, 1.6);
  levelClear();
  if (!S.sim) banner('HẠ TRÙM!', o.def.name + (jm || full ? ' · 3 thẻ từ Hiếm trở lên' : ' · thêm 1 hiệp phụ'), 2.6);
  confetti(110); slowmo(0.22, 0.75); flash(PAPER, 0.5); shake(12); Sfx.ko(true);
  ring(o.x, o.y, o.r, 260, 0.6, PAPER, 8); ring(o.x, o.y, 10, 170, 0.45, SUN, 6); spark(o.x, o.y, SUN, 30, 520, 0.9); spark(o.x, o.y, PAPER, 18, 380, 0.8);
}

/* ---------- test aids ---------- */
/* one bonus table played by a bot with no rendering, for setting the chests. opt: table, level, tiles, types, up, skill */
function bonusSim(opt) {
  opt = opt || {};
  const keep = { fx: S.fxOn, pick: S.bonusPick };
  S.sim = true; S.fxOn = false; S.demo = false; S.paused = false;
  S.bot = opt.skill || { react: 0.85, delay: 0.06 };
  run = blankRun('normal');
  run.level = opt.level || 5; run.target = targetFor(run.level); run.earned = run.target;
  balls.length = 0; pend.length = 0;
  const tiles = opt.tiles || [4, 2, 2, 1, 1].map((k) => k * unit(run.level));
  if (opt.slots) run.slots = opt.slots;
  tiles.forEach((v, i) => { const t = addTile(v, opt.types && opt.types[i]); if (!t) throw new Error('no room for tile ' + i); });
  for (const id in opt.up || {}) for (let i = 0; i < opt.up[id]; i++) applyUp(UP_BY_ID[id]);
  S.bonusPick = opt.table || 0;
  startBonus();
  const B = lvl.bonus, miss = lvl.miss.slice(), n0 = lvl.objs.length;
  let maxB = 0, guard = 0;
  while (!B.paid && guard++ < 60 * 80) {
    for (let k = 0; k < 4; k++) tick(STEP);
    updateGame(4 * STEP, 4 * STEP);
    if (balls.length > maxB) maxB = balls.length;
  }
  const res = { table: B.id, u: +Math.log10(1 + B.score / B.base).toFixed(3), got: B.got, score: B.score, base: B.base, hits: run.hitN, dunks: run.dunks, nudges: run.nudges, maxB, objs: n0, miss,
    tray: run.tiles.filter(Boolean).map((t) => t.v), money: run.money, level: run.level, paid: B.paid };
  S.sim = false; S.fxOn = keep.fx; S.bot = null; S.bonusPick = keep.pick;
  return res;
}
/* one boss level played as a player gets it (flippers on automatic), with `taps` throws a second, to see how long he
   lasts. opt: level, tiles (in units of the level before), types, up, taps */
function lvBossSim(opt) {
  opt = opt || {};
  const keep = { fx: S.fxOn }, L = opt.level || 10, taps = opt.taps === undefined ? LVB.taps : opt.taps;
  S.sim = true; S.fxOn = false; S.demo = false; S.paused = false; S.bot = null;
  run = blankRun('normal');
  run.level = L - 1; run.tiles.fill(null);
  balls.length = 0; pend.length = 0;
  for (const id in opt.up || {}) for (let i = 0; i < opt.up[id]; i++) applyUp(UP_BY_ID[id]);
  (opt.tiles || [8, 4, 4, 2, 1]).forEach((k, i) => addTile(k * unit(L - 1), opt.types && opt.types[i]));
  startLevel(L);
  const o = lvl.boss, hp = o.hpMax, power = lvBossPower();
  let wait = 0, acc = 0, t = 0;
  while (S.screen === 'play' && t < 400) {
    wait += 4 * STEP; t += 4 * STEP; acc += 4 * STEP * taps;
    if (wait > 0.45) { wait = 0; for (let i = 0; i < run.slots; i++) { const tl = run.tiles[i]; if (tl && tl.st === 'ready' && inPlay() < run.m.maxBalls) { launchTile(i); break; } } }
    while (acc >= 1) { acc--; bossTap(o.x, o.y + 8); }
    for (let k = 0; k < 4; k++) tick(STEP);
    updateGame(4 * STEP, 4 * STEP);
  }
  const res = { level: L, won: S.screen === 'clear', sec: +(run.timeMax - run.timeLeft).toFixed(1), clock: run.timeMax, hp, power, ratio: Math.round(hp / power), left: +(o.hp / hp).toFixed(3), touches: lvl.touches, taps: lvl.taps, streak: lvl.streakBest, drains: run.drains, k: +dmgK().toFixed(2) };
  S.sim = false; S.fxOn = keep.fx;
  return res;
}
/* every bonus table as it is laid for a plain build: which pieces did not fit, and the tightest gap */
function bonusReport() {
  const out = [], keepRun = run, keepLvl = lvl;
  run = blankRun('normal'); run.level = 5; addTile(16);
  BONUS_TABLES.forEach((def, i) => {
    buildBonus(def, i + 1);
    let min = 1e9, who = '';
    const all = lvl.objs.slice();
    for (const o of all) {
      lvl.objs = all.filter((q) => q !== o);
      const g = slackAt(o.x, o.y, o.r, o.kind, 2);
      if (g < min) { min = g; who = o.kind + '@' + o.x + ',' + o.y; }
    }
    lvl.objs = all;
    out.push({ id: def.id, n: all.length, want: def.objs.length, miss: lvl.miss.join(','), slack: +min.toFixed(1), who, pads: lvl.wpads.map((p) => (p.side < 0 ? 'L' : 'R') + Math.round((p.y1 + p.y2) / 2) + (p.aim ? '*' : '')).join(' ') });
  });
  run = keepRun; lvl = keepLvl;
  return out;
}
