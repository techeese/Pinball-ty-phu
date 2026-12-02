/* ===================== Đấu Trùm: the rules =====================
   A table that is kept: its own money, its gear on fixed slots, and a boss where the hoop would be. A ball grows as it
   bounces and takes that number off the boss each time it touches him; when it falls it is back to its starting number.
   Everything here lives in S.prof.arena, so the game can be closed and picked up again. */
const arena = () => !!run && run.mode === 'boss';
const ARENA_SLOT0 = 4, BOSS_R = 46, GEAR_R = 20;

/* a court starts with pocket money for the first two pieces */
function blankCourt(ix) { return { boss: 0, hp: -1, money: Math.round(AE.cash0 * cu(ix || 0)), earned: 0, draws: 0, gear: [], up: {}, t: 0, won: 0 }; }
/* the size of a court's money: its bosses' health, its pocket money and its prices are all counted in it */
function cu(ix) { return AE.u * Math.pow(AE.uC, ix === undefined ? AR().court : ix); }
let gearSeq = 1;
function blankArena() { return { v: 3, court: 0, c: blankCourt(), done: [], cups: 0, tree: {}, kills: 0, rate: 0, seen: 0, frac: 0, flags: {} }; }
/* a save is trusted only as far as its shape goes */
function arenaLoad(p) {
  const A = blankArena();
  if (!p || typeof p !== 'object') return A;
  const num = (v, d) => (typeof v === 'number' && isFinite(v) && v >= 0 ? v : d), obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  A.court = Math.min(1e6, Math.floor(num(p.court, 0))); A.cups = Math.floor(num(p.cups, 0)); A.kills = Math.floor(num(p.kills, 0));
  A.rate = num(p.rate, 0); A.seen = num(p.seen, 0); A.frac = Math.min(1, num(p.frac, 0));
  A.done = Array.isArray(p.done) ? p.done.filter((d) => typeof d === 'number').slice(-200) : [];
  for (const u of ATREE) A.tree[u.id] = Math.min(u.max, Math.floor(num(obj(p.tree)[u.id], 0)));
  for (const k in obj(p.flags)) if (p.flags[k]) A.flags[k] = 1;
  const c = obj(p.c), cd = courtDef(A.court);
  A.c.boss = clamp(Math.floor(num(c.boss, 0)), 0, cd.bosses.length - 1);
  A.c.hp = typeof c.hp === 'number' && c.hp > 0 ? c.hp : -1;
  A.c.won = c.won ? 1 : 0;
  A.c.money = num(c.money, 0); A.c.earned = num(c.earned, 0); A.c.draws = Math.floor(num(c.draws, 0)); A.c.t = num(c.t, 0);
  if (!(p.v >= 2)) {
    /* a save from before the numbers were made bigger: money keeps its buying power, the boss keeps his share of health */
    const n = cd.bosses.length, old = nice(15 * Math.pow(4 * Math.pow(1.18, A.court), A.c.boss) * (A.c.boss === n - 1 ? 3.2 : 1));
    A.c.money *= cu(A.court); A.c.earned *= cu(A.court); A.rate *= cu(A.court);
    if (A.c.hp > 0) A.c.hp = Math.max(1, Math.round(Math.min(1, A.c.hp / old) * bossHp(A.court, A.c.boss)));
  } else if (p.v === 2 && A.c.hp > 0) A.c.hp = Math.round(A.c.hp * 2.5);    /* bosses were given 2.5 times the health: one half beaten stays half beaten */
  for (const u of AUPS) A.c.up[u.id] = Math.min(u.max, Math.floor(num(obj(c.up)[u.id], 0)));
  if (Array.isArray(c.gear)) for (let i = 0; i < cd.slots.length; i++) { const g = c.gear[i]; A.c.gear[i] = Array.isArray(g) && GEAR[g[0]] ? [g[0], clamp(g[1] | 0, 1, GEAR_MAX)] : null; }
  return A;
}
function AR() { if (!S.prof.arena) S.prof.arena = blankArena(); return S.prof.arena; }
function courtDef(ix) {
  if (ix === undefined) ix = AR().court;
  const cd = ix < COURTS.length ? COURTS[ix] : genCourt(ix);
  if (!cd.slots) cd.slots = SLOT_SETS[cd.set];
  return cd;
}

/* ---------- what the upgrades come to ---------- */
function upLv(id) { return AR().c.up[id] | 0; }
function treeLv(id) { return AR().tree[id] | 0; }
function baseAt(n) { return Math.ceil(AE.base0 * Math.pow(AE.baseR, n) - 1e-9); }
function ballBase() { return baseAt(upLv('base')); }
function ballsOwned() { return 1 + upLv('ball'); }
function slotsOpen() { return Math.min(courtDef().slots.length, ARENA_SLOT0 + upLv('slot')); }
/* (the same fight is fought on the boss levels of the timed mode: there a blow counts what a basket would pay) */
function dmgK() { return arena() ? (1 + 0.2 * treeLv('power')) * (AR().flags.manual ? AE.handK : 1) : run.m.hoopMul * (1 + 0.5 * (run.m.hoopW - 1)); }
/* a line of advice that is given once: true when it has been given before. Đấu Trùm keeps these with its save, the timed
   mode with the other lessons learnt */
function fightSeen(k) {
  const f = arena() ? AR().flags : S.prof.tut, key = arena() ? k : 'b_' + k;
  if (f[key]) return true;
  f[key] = 1; S.dirty = true;
  return false;
}
/* who works the flippers: the game (and it aims at the boss), or the player, whose blows then count for more */
function handOn() { return !!AR().flags.manual; }
function setHand(on, quiet) {
  const A = AR();
  if (on) A.flags.manual = 1; else delete A.flags.manual;
  A.flags.handTold = 1;
  arenaApply();
  for (const f of flips) f.auto = 0;
  S.dirty = true;
  if (!quiet && !S.sim) {
    S.hintLock = 0;
    if (on) say('TỰ GẠT: ' + (oneHand() ? 'chạm vào sân để gạt cả hai tay' : 'bấm nửa trái hoặc nửa phải màn hình để gạt') + ', gõ thẳng vào trùm để ném bồi. Tự tay gạt thì mọi đòn mạnh gấp rưỡi', 6, true);
    else say('AUTO: tay gạt tự đánh và tự nhắm vào trùm. Gõ chỗ nào trên sân cũng là ném bồi', 4, true);
    if (S.prof) saveBest();
  }
}
function awayHours() { return AE.awayH + treeLv('away'); }
function bossHp(court, i) {
  const n = courtDef(court).bosses.length;
  return nice(AE.hp0 * cu(court) * Math.pow(AE.hpK * Math.pow(AE.hpKc, court), i) * (i === n - 1 ? AE.hpLast : 1));
}
function drawCost() { return Math.max(1, Math.ceil(AE.draw0 * cu() * Math.pow(AE.drawR, AR().c.draws) * Math.pow(0.94, treeLv('cheap')))); }
function upMax(u) { return u.id === 'slot' ? courtDef().slots.length - ARENA_SLOT0 : u.max; }
function upCost(u) { return Math.ceil(u.c0 * cu() * Math.pow(u.r, upLv(u.id))); }
function treeCost(u) { return u.c0 + u.step * treeLv(u.id); }
function skillOpen(sk) { return AR().kills >= sk.need; }
function skillCd(sk) { return sk.cd * Math.pow(0.92, treeLv('cool')); }
/* the run's own modifiers that the rest of the game reads */
function arenaApply() {
  /* the net under the flippers is there from the first minute; what the court's money buys is how fast it mends */
  run.m.add = ballBase(); run.m.net = 1 + upLv('net'); run.m.hoopMul = dmgK();
  run.m.feverDur = AE.fastT; run.m.feverMul = 2; run.m.auto = !AR().flags.manual; run.m.maxBalls = 9; run.m.coolK = AE.coolK;
  run.feverNeed = AE.feverN;
}

/* ---------- money ---------- */
/* `own` marks money the player's own finger made: it is not part of what the court earns by itself while he is away */
function arenaPay(n, x, y, show, own) {
  n = Math.floor(n);
  if (!(n > 0)) return 0;
  const A = AR();
  run.money += n; run.total += n; A.c.money = run.money; A.c.earned = run.total; S.dirty = true;
  if (!own) lvl.inc += n;
  /* a boss is touched several times a second: coins fly for the big moments and now and then, not for every touch */
  if (show || lvl.t - lvl.coinT > 0.5) { lvl.coinT = lvl.t; coinsFx(x, y, n); }
  return n;
}
function arenaSpend(n) { run.money -= n; AR().c.money = run.money; S.dirty = true; }

/* ---------- entering the mode, building the court ---------- */
function arenaBegin() {
  const A = AR();
  if (A.c.won) courtAdvance();
  arenaSyncStats();
  run.level = 1; run.revives = 0; run.rid = 0;
  arenaApply();
  run.slots = ballsOwned();
  for (let i = 0; i < run.slots; i++) addTile(ballBase());
  run.money = A.c.money; run.total = A.c.earned; S.moneyShown = run.money;
  buildArena();
  S.screen = 'play'; S.paused = false; S.ts = 1; S.slowT = 0; S.idleT = 0; S.progShown = 0; S.prevShown = 0; S.autoT = 0;
  Sfx.setDense(false);
  if (S.sim) return;
  const cd = courtDef(), away = arenaAway();
  if (away) awayCard(away);
  /* someone who played before the fight was reworked is told what changed, once */
  if (!A.flags.v2) {
    A.flags.v2 = 1;
    if (A.kills > 0) storyCard({ cap: 'CÓ GÌ MỚI', title: 'Đánh trùm đã tay hơn', btn: 'VÀO SÂN', lines: [
      'Trùm ra đứng giữa sân, đồ xếp quanh hắn. Bóng chạm trùm là nện liền ' + flurryN() + ' phát.',
      'Gõ vào trùm để ném bồi. Đánh dồn dập thành LIÊN HOÀN, có CHÍ MẠNG, đầy vạch lửa thì BỐC LỬA.',
      'Trùm giơ tay thủ thì đánh cho hết vạch khiên: PHÁ THỦ, hắn choáng và ăn đòn gấp đôi.',
      'Các con số trên sân được nhân lên cho dễ nhìn; tiền của bạn vẫn mua được ngần ấy thứ.'] });
  }
  if (!A.flags['in' + A.court]) {
    A.flags['in' + A.court] = 1;
    const lines = cd.intro.slice();
    if (A.court === 0) lines.push('Bấm BỐC ĐỒ để đặt đồ lên sân, kéo hai món giống nhau vào nhau để gộp. Bóng tự chơi; bạn lo xếp sân, và gõ lên sân để ném bồi vào trùm.');
    storyCard({ cap: 'SÂN ' + (A.court + 1), title: cd.name, lines, btn: 'VÀO SÂN' });
  }
}
function buildArena() {
  const A = AR(), cd = courtDef();
  lvl = { L: 1, name: cd.name, objs: [], hoops: [], t: 0, t0: run.time, netCd: 0, clearTime: 0, pad: [0, 0], padCd: [0, 0], tramp: 0, trampCd: 0, wpads: [],
    miss: [], maxV: 0, maxTier: 0, lead: 0, leadPay: 0, clutchT: 0, clutchSaid: false, cT: {},
    slots: cd.slots, gearAt: [], boss: null, skill: {}, nextT: 0, courtDone: false, inc: 0, incT: 0, coinT: -9, lives: 0, hitsB: 0, dmg: 0,
    streak: 0, streakT: 0, streakBest: 0, streakPop: 0, touches: 0, taps: 0, tapT: -9, stopT: -9, ko: 0, koBig: false, handBtn: null, payFrac: 0 };
  for (const d of cd.fixed || []) lvl.objs.push(mkObj(d[0], d[1], d[2], d[3]));
  for (let i = 0; i < cd.slots.length; i++) {
    const g = A.c.gear[i];
    lvl.gearAt[i] = null;
    if (g) { const o = mkGear(i, g[0], g[1]); o.uid = gearSeq++; lvl.gearAt[i] = o; lvl.objs.push(o); }
  }
  spawnBoss();
  updateObjs(0);
}

/* ---------- gear ---------- */
function mkGear(slot, key, tier) {
  const g = GEAR[key], p = lvl.slots[slot], o = mkObj(g.kind, p[0], p[1]);
  o.gear = key; o.tier = tier; o.slot = slot; o.pen = 0;
  if (g.kind === 'add') o.r = GEAR_R;
  else if (g.kind === 'mul') { o.r = GEAR_R; o.m = g.val(tier); }
  else if (g.kind === 'rotor') { o.len = 24; o.r = 30; o.w = slot % 2 ? -2.8 : 2.8; }
  else if (g.kind === 'pig') o.r = 21;
  else if (g.kind === 'cannon') o.r = 18;
  labelGear(o);
  return o;
}
function labelGear(o) {
  const g = GEAR[o.gear], v = g.val(o.tier);
  o.label = o.gear === 'board' || o.gear === 'feed' ? '×' + trimNum(v) : o.gear === 'bottle' ? v + 's' : o.gear === 'pig' ? '$×' + v : '+' + fmtS(Math.ceil(v * ballBase()));
}
function emptySlots() {
  const out = [], g = AR().c.gear;
  for (let i = 0, n = slotsOpen(); i < n; i++) if (!g[i]) out.push(i);
  return out;
}
function canDraw() { return run.money >= drawCost() && emptySlots().length > 0; }
function rollGear() {
  const pool = courtDef().pool;
  let sum = 0;
  for (const k of pool) sum += GEAR[k].w;
  let r = Math.random() * sum;
  for (const k of pool) { r -= GEAR[k].w; if (r <= 0) return k; }
  return pool[0];
}
/* put a piece on a slot; `was` is the piece it used to be when it only moves, so a rest it was taking moves with it */
function putGear(slot, key, tier, was) {
  takeGear(slot);
  AR().c.gear[slot] = [key, tier];
  const o = mkGear(slot, key, tier);
  /* a piece keeps its name when it only changes place, so a ball cannot use the same backboard twice by having it moved */
  o.uid = was ? was.uid : gearSeq++;
  if (was) { o.cd = was.cd; o.cdMax = was.cdMax; o.pen = was.pen; o.off = was.off; if (was.hp !== undefined) o.hp = was.hp; if (was.ang !== undefined) o.ang = was.ang; }
  lvl.gearAt[slot] = o; lvl.objs.push(o); o.pulse = 1;
  S.dirty = true;
  return o;
}
function takeGear(slot) {
  const o = lvl.gearAt[slot];
  AR().c.gear[slot] = null;
  if (!o) return null;
  if (o.hold) { o.hold.held = null; o.hold = null; }
  const i = lvl.objs.indexOf(o);
  if (i >= 0) lvl.objs.splice(i, 1);
  lvl.gearAt[slot] = null;
  return o;
}
/* the yellow button: one piece, of a kind the court knows, onto a free slot picked by chance */
function arenaDraw() {
  if (S.screen !== 'play') return false;
  const A = AR(), free = emptySlots(), cost = drawCost();
  if (!free.length) { S.buyShake = 1; Sfx.deny(); setHint('Hết ô trống: gộp hai món giống nhau, bán bớt hoặc mở thêm ô', 2.2, true); return false; }
  if (run.money < cost) { S.buyShake = 1; Sfx.deny(); return false; }
  arenaSpend(cost);
  A.c.draws++;
  const slot = free[Math.floor(Math.random() * free.length)], key = rollGear(), tier = Math.random() < upLv('luck') * 0.12 ? 2 : 1;
  const o = putGear(slot, key, tier);
  ring(o.x, o.y, 8, 54, 0.35, PAPER, 4); spark(o.x, o.y, SUN, 12, 300, 0.5);
  popup(o.x, o.y - 34, GEAR[key].name.toUpperCase() + (tier > 1 ? ' CẤP ' + tier : ''), SUN, 14, 1.1, 1);
  Sfx.buy();
  if (live()) { A.flags.drew = (A.flags.drew || 0) + 1; }
  return true;
}
function canMergeGear(a, b) { return !!a && !!b && a[0] === b[0] && a[1] === b[1] && a[1] < GEAR_MAX; }
/* drop the piece of slot `from` on slot `to`: an empty slot takes it, the same piece of the same tier makes the next tier, anything else swaps */
function moveGear(from, to) {
  const g = AR().c.gear;
  if (from === to || !g[from] || to < 0 || to >= slotsOpen()) return '';
  const a = g[from], b = g[to], oa = lvl.gearAt[from], ob = lvl.gearAt[to];
  if (!b) { takeGear(from); putGear(to, a[0], a[1], oa); Sfx.ui(); return 'move'; }
  if (canMergeGear(a, b)) {
    takeGear(from); takeGear(to);
    const o = putGear(to, a[0], a[1] + 1);
    ring(o.x, o.y, 10, 64, 0.4, SUN, 5); spark(o.x, o.y, SUN, 16, 340, 0.6); shake(3);
    popup(o.x, o.y - 36, GEAR[a[0]].name.toUpperCase() + ' CẤP ' + (a[1] + 1), SUN, 15, 1.2, 1);
    Sfx.merge(a[1] + 1);
    if (live()) AR().flags.merged = 1;
    return 'merge';
  }
  takeGear(from); takeGear(to);
  putGear(to, a[0], a[1], oa); putGear(from, b[0], b[1], ob);
  Sfx.ui();
  return 'swap';
}
/* what a piece sells for: always less than the cheapest draw, so buying to sell never pays */
function gearRefund(g) { return Math.ceil(AE.draw0 * cu() * 0.5 * Math.pow(2, g[1] - 1)); }
function sellGear(slot) {
  const g = AR().c.gear[slot], o = lvl.gearAt[slot];
  if (!g || !o) return false;
  const pay = gearRefund(g);
  takeGear(slot);
  popup(o.x, o.y - 20, 'BÁN +$' + fmt(pay), PAPER, 14, 1);
  spark(o.x, o.y, PAPER, 8, 240, 0.4);
  arenaPay(pay, o.x, o.y, true);
  return true;
}
function gearTell(g) { return GEAR[g[0]].name + ' cấp ' + g[1] + ' (' + ROLE_NAME[GEAR[g[0]].role] + '): ' + GEAR[g[0]].tell(g[1]); }

/* what a touch does, piece by piece */
function gearHit(o, b, primary) {
  const g = GEAR[o.gear], t = o.tier, base = ballBase();
  switch (o.gear) {
    case 'cone': gainAdd(b, g.val(t) * base, o.x, o.y - o.r - 8); comboHit(1); bounceSfx('hit'); break;
    case 'fan': gainAdd(b, g.val(t) * base, o.x, o.y - 26); comboHit(1); bounceSfx(primary ? 'bat' : 'hit'); break;
    case 'board':
      /* once for each ball, until that ball falls: growth stays something the player builds, not something that runs away */
      if (!b.brd) b.brd = {};
      if (!b.brd[o.uid]) { b.brd[o.uid] = 1; gainMul(b, o.m, o.x, o.y - o.r - 8); comboHit(2); Sfx.mul(); }
      else if (primary) Sfx.thud();
      break;
    case 'shoe': {
      /* it rests between passes, or one shoe under the boss would be a machine gun */
      if (o.cd > 0) { if (primary) Sfx.thud(); break; }
      gainAdd(b, g.val(t) * base, o.x, o.y - o.r - 8); comboHit(1); bounceSfx('kick');
      o.cd = o.cdMax = g.rest;
      const B = lvl.boss;
      if (primary && B && !B.off) {
        /* a flat, quick pass at the boss; he may have walked on by the time it arrives, that is part of the game */
        const T = clamp(Math.hypot(B.x - b.x, B.y - b.y) / 760, 0.26, 0.6);
        b.vx = (B.x - b.x) / T; b.vy = (B.y - b.y - 0.5 * gravity() * T * T) / T; b.stuckT = 0; b.fed = lvl.t;
      }
      break;
    }
    case 'bottle':
      if (o.cd <= 0) {
        b.saveT = Math.max(b.saveT, g.val(t)); b.aid = lvl.t + g.val(t);
        o.cd = o.cdMax = g.rest(t);
        popup(o.x, o.y - o.r - 8, 'TIẾP SỨC', VIOLET, 13, 0.9); ring(b.x, b.y, 8, 34, 0.3, VIOLET, 4); Sfx.save();
      } else if (primary) Sfx.thud();
      break;
    case 'pig': {
      o.hp--;
      gainAdd(b, base, o.x, o.y - o.r - 6); comboHit(1); bounceSfx('pig');
      spark(o.x, o.y, SUN, 5, 240, 0.4);
      if (o.hp > 0) break;
      o.off = true; o.cd = 9;
      const pay = Math.floor(b.v * g.val(t) * feverK());
      popup(o.x, o.y - 24, 'HEO VỠ +$' + fmt(pay), SUN, 17, 1.25, 1);
      spark(o.x, o.y, '#ffb3cc', 16, 380, 0.7); ring(o.x, o.y, 8, 72, 0.35, PAPER, 5); shake(6); Sfx.pigBreak();
      arenaPay(pay, o.x, o.y, true);
      break;
    }
  }
}

/* ---------- the boss ---------- */
function spawnBoss() {
  const A = AR(), cd = courtDef(), i = clamp(A.c.boss, 0, cd.bosses.length - 1), def = cd.bosses[i];
  const at = cd.boss || BOSS_AT, o = mkObj('boss', at[0], at[1], { r: BOSS_R, kick: AE.kick, e: 0.5 });
  o.def = def; o.ix = i; o.last = i === cd.bosses.length - 1;
  o.hpMax = bossHp(A.court, i); o.hp = A.c.hp > 0 ? Math.min(A.c.hp, o.hpMax) : o.hpMax;
  o.st = 'in'; o.stT = 1; o.moveT = (def.every || 11) * 0.8; o.moveIx = 0; o.next = ''; o.hurt = 0; o.stun = 0; o.arm = 0; o.talk = null;
  o.guard = 0; o.guardMax = 0; o.cut = 0; o.cuts = 0; o.kx = 0; o.ky = 0; o.kvx = 0; o.kvy = 0; o.crack = 0; o.heals = 0;
  /* he has gear all round him: a step to either side is all the room there is */
  if (def.sway) o.mv = { t: 'h', a: Math.min(def.sway, cd.swayMax || 10), p: def.swayP || 8, ph: 0 };
  lvl.boss = o; lvl.objs.push(o);
  run.target = o.hpMax; run.earned = o.hpMax - o.hp;
  lvl.clutchT = 0; lvl.clutchSaid = false; lvl.nextT = 0; lvl.streak = 0; lvl.streakT = 0;
  S.hpGhost = run.earned / run.target; S.hpHold = 0;
  bossSay(o, def.in, 3);
  if (!S.sim) banner((o.last ? 'TRÙM SÂN' : 'TRÙM ' + (i + 1) + '/' + cd.bosses.length), def.name, 1.8);
  return o;
}
function bossSay(o, text, dur) { if (!S.sim && text) o.talk = { text, t: dur || 2.2, d: dur || 2.2 }; }
function bossBusy(o) { return !o || o.st === 'in' || o.st === 'out'; }

/* ---------- the fight ----------
   A ball that touches the boss stays on him for a moment and lands a quick flurry: each hit takes the ball's number
   off his health and pays it out as money. Hits that follow one another closely are a streak, and a streak hits harder;
   every hit also fills the fire line under his health, and a full line doubles everything for a while. */
function flurryN() { return arena() ? AE.flurry + treeLv('combo') : AE.flurry + (run.m.hoop2 ? 1 : 0); }
function streakK() { return 1 + AE.streakK * Math.min(lvl.streak || 0, AE.streakMax); }
/* the biggest number in play: what a tap on the boss is measured against */
function leadV() { let v = arena() ? ballBase() : 0; for (const b of balls) if (!b.dead && b.v > v) v = b.v; return v; }
function tapV() { return Math.max(1, Math.floor(leadV() * AE.tapK)); }
function guardN(o) { return AE.guard + (o.last ? AE.guardLast : 0); }
function cutNeed(o) { return AE.cut + (o.last ? 2 : 0) + o.cuts; }

/* first contact: the ball is held against him and the flurry starts */
function bossTouch(o, b) {
  if (bossBusy(o) || b.fl || b.held) return;
  if ((b.bossT || 0) > lvl.t) return;
  const d = Math.hypot(b.x - o.x, b.y - o.y) || 1;
  let k = 1, tag = '';
  if (b.shotK > 0 && b.cannon > 0) { k *= b.shotK; tag = (arena() ? 'CHUYỀN ×' : 'ĐẠI BÁC ×') + trimNum(b.shotK); if (!arena()) { bump('cannons'); award('cannonBoss'); } }
  if (b.slam > 0) { k *= b.slam; tag = 'ÚP RỔ ×' + b.slam; if (o.st === 'block') guardBreak(o); }
  /* the timed mode's golden ball pays double in a hoop: here it hits twice as hard */
  if (!arena() && fxHas(b.type, 'gold')) { k *= run.m.gold; tag = (tag ? tag + ' · ' : '') + 'VÀNG ×' + run.m.gold; }
  b.shotK = 0; b.slam = 0; b.cannon = 0;
  b.fl = { n: flurryN(), t: 0, nx: (b.x - o.x) / d, ny: (b.y - o.y) / d, k, i: 0 };
  b.held = o; b.vx = 0; b.vy = 0; b.stuckT = 0; b.lob = 0;
  lvl.touches++;
  if (tag) popup(o.x, o.y - o.r - 44, tag, PAPER, 13, 1, 1);
  flurryHit(o, b);
}
function flurryHit(o, b) {
  const f = b.fl;
  f.n--; f.i++; f.t = 0;
  bossHurt(o, b.v * f.k, { b, last: f.n <= 0, nx: f.nx, ny: f.ny });
}
/* the flurry is over: he knocks the ball away, a little upwards so a ball on his head comes down on it again */
function flurryEnd(b) {
  const f = b.fl;
  b.fl = null; b.held = null;
  if (!f) return;
  b.vx = f.nx * AE.kick + rnd(-50, 50); b.vy = f.ny * AE.kick - 70; b.bossT = lvl.t + AE.hitCd; b.stuckT = 0;
  /* the timed mode: a ball that has landed its whole flurry grows as it would after a basket */
  /* (a quarter of what a basket gives: he is met several times as often as a hoop is found) */
  if (!arena() && f.n <= 0) { b.v = Math.ceil(b.v * (1 + run.m.dunkGrow * LVB.grow) - 1e-9); b.pop = 1; b.dunks++; }
}
function flurryStep(o, dt) {
  for (const b of balls) {
    const f = b.fl;
    if (!f) continue;
    if (b.dead || !o || b.held !== o || bossBusy(o)) { flurryEnd(b); continue; }
    f.t += dt;
    /* the ball draws back and comes in again for the next hit */
    const off = Math.sin(Math.min(1, f.t / AE.jab) * Math.PI) * 8;
    b.x = o.x + f.nx * (o.r + b.r + off); b.y = o.y + f.ny * (o.r + b.r + off);
    if (f.t < AE.jab) continue;
    if (f.n > 0) flurryHit(o, b);
    if (b.fl && b.fl.n <= 0) flurryEnd(b);
  }
}
/* a tap on the boss throws a quick extra ball at him: a share of the biggest ball's number, as often as the finger can go */
function bossTap(x, y) {
  const o = lvl.boss, now = S.sim ? lvl.t : S.rt;
  if (!o || bossBusy(o) || S.screen !== 'play') return false;
  if (now - lvl.tapT < AE.tapCd) return true;
  lvl.tapT = now; lvl.taps++;
  const d = Math.hypot(x - o.x, y - o.y) || 1, nx = d > 4 ? (x - o.x) / d : 0, ny = d > 4 ? (y - o.y) / d : 1;
  shotFx(FW / 2 + rnd(-30, 30), FH - 4, o.x + nx * Math.min(d, o.r), o.y + ny * Math.min(d, o.r));
  bossHurt(o, tapV(), { tap: true, nx, ny });
  bump('taps');
  if (live() && arena() && !AR().flags.tapped) { AR().flags.tapped = 1; S.dirty = true; }
  return true;
}
/* one hit, from a ball or from a tap. `v` is the number behind it */
function bossHurt(o, v, h) {
  const A = arena() ? AR() : null, tap = !!h.tap, b = h.b || null;
  lvl.streak++; lvl.streakT = AE.streakT; lvl.streakPop = 1; lvl.hitsB++;
  if (lvl.streak > lvl.streakBest) lvl.streakBest = lvl.streak;
  const crit = Math.random() < AE.crit, guard = o.st === 'block', dizzy = o.stun > 0;
  let k = dmgK() * feverK() * streakK();
  if (crit) k *= AE.critK;
  if (dizzy) k *= AE.dizzyK;
  if (guard) k *= AE.guardK;
  const dmg = Math.min(o.hp, Math.max(1, Math.floor(v * k))), frac = dmg / o.hpMax, kill = dmg >= o.hp;
  const clutch = !!b && lvl.clutchT > 0.3 && b.id === lvl.lead;
  o.hp -= dmg; run.earned = o.hpMax - o.hp; lvl.dmg += dmg;
  if (A) A.c.hp = o.hp > 0 ? o.hp : -1;
  if (dmg > run.bestDunk) run.bestDunk = dmg;
  /* he is knocked back along the blow, harder the more it took off him */
  const push = (tap ? 50 : 90) + 420 * Math.min(1, frac * 6) + (crit ? 120 : 0);
  o.kvx -= h.nx * push; o.kvy -= h.ny * push; o.hurt = 1; o.pulse = 1;
  const px = o.x + h.nx * o.r, py = o.y + h.ny * o.r;
  if (S.fxOn) {
    const big = crit || frac > 0.05, size = (tap ? 12 : 14) + 14 * Math.min(1, frac * 6) + (crit ? 7 : 0);
    hitNum(o.x + h.nx * (o.r + 6) + rnd(-16, 16), o.y + h.ny * (o.r + 6) - 14 + rnd(-10, 6), '-' + fmt(dmg) + (crit ? '!' : ''), crit ? PUNCH : guard ? '#aab4ff' : tap ? PAPER : SUN, size, crit ? 2 : big ? 1 : 0);
    spark(px, py, crit ? PUNCH : SUN, (tap ? 3 : 5) + Math.round(12 * Math.min(1, frac * 5)) + (crit ? 8 : 0), 300 + (crit ? 120 : 0), 0.45);
    if (crit) { ring(px, py, 6, 58, 0.3, PUNCH, 5); popup(o.x, o.y - o.r - 34, 'CHÍ MẠNG', PUNCH, 17, 0.9, 1); }
    else if (!tap && h.last) ring(px, py, 4, 30, 0.22, PAPER, 3);
    shake((tap ? 0.9 : 1.6) + 6 * Math.min(1, frac * 5) + (crit ? 3 : 0));
    /* the heavy ones stop the clock for an instant; not more than a couple of times a second, or the table would crawl */
    if (!kill && (crit || frac > 0.06) && S.rt - lvl.stopT > 0.45) { lvl.stopT = S.rt; slowmo(0.1, crit ? 0.09 : 0.06); }
    S.hpBump = 1; S.hpHold = 0.32;
  }
  Sfx.punch(lvl.streak, crit, tap, guard);
  /* money is a share of the damage: what does not make a whole coin is carried to the next blow, so small taps still pay */
  lvl.payFrac += dmg * (A ? AE.pay : lvl.payK);
  const coins = Math.floor(lvl.payFrac + 1e-9);
  lvl.payFrac -= coins;
  if (A) arenaPay(coins, o.x, o.y, crit || frac > 0.05, tap);
  else if (coins > 0) { const show = crit || frac > 0.05 || lvl.t - lvl.coinT > 0.5; if (show) lvl.coinT = lvl.t; pocket(coins, o.x, o.y, show); }
  if (kill) { if (A) bossDown(o, clutch); else lvBossDown(o, clutch); return dmg; }
  if (guard) { o.guard -= crit ? 2 : 1; o.gflash = 1; if (o.guard <= 0) guardBreak(o); }
  else if (o.st === 'tele' && ++o.cut >= cutNeed(o)) cutMove(o);
  /* the fire line: Đấu Trùm fills its own; on a boss level of the timed mode a blow feeds that mode's fever like any bounce */
  if (!A) comboHit(tap ? 0.5 : crit ? 2 : 1);
  else if (run.feverT <= 0) { run.fever += tap ? AE.tapFever : crit ? 2 : 1; if (run.fever >= run.feverNeed) arenaFever(); }
  if (A) { if (lvl.streak >= 200) { award('astreak200'); if (lvl.streak >= 500) award('astreak500'); } }
  else if (lvl.streak >= 150) award('streak150');
  if (S.fxOn && !S.sim) {
    const n = lvl.streak;
    if (n === 10 || n === 25 || n === 50 || n === 100 || (n > 100 && n % 100 === 0)) { popup(FW / 2, 64, 'LIÊN HOÀN ×' + n + '!', SUN, 22, 1.3, 1); Sfx.tier(Math.min(5, Math.floor(n / 20) + 1)); }
    if (live() && n >= 6 && !fightSeen('streak')) { say('Đánh dồn dập thành LIÊN HOÀN: càng dài, mỗi cú càng mạnh. Hết ' + AE.streakT + ' giây không trúng là mất', 4.5, true); }
  }
  return dmg;
}
/* the guard is beaten down: he reels, cannot act, and everything that lands on him counts double */
function guardBreak(o) {
  o.st = 'idle'; o.guard = 0; o.stun = Math.max(o.stun, AE.dizzy); o.moveT = Math.max(o.moveT, 2.5); o.crack = 1;
  popup(o.x, o.y - o.r - 40, 'PHÁ THỦ!', MINT, 25, 1.4, 1);
  ring(o.x, o.y, o.r, o.r + 60, 0.4, MINT, 6); ring(o.x, o.y, o.r * 0.6, o.r + 100, 0.55, PAPER, 4);
  spark(o.x, o.y - o.r * 0.4, '#aab4ff', 22, 420, 0.7); shake(9); flash(MINT, 0.3); slowmo(0.15, 0.22); Sfx.shatter();
  bossSay(o, 'Ối! Tay ta…', 1.4);
  bump('breaks'); run.breaks = (run.breaks || 0) + 1;
  if (live() && !fightSeen('broke')) { say('PHÁ THỦ: trùm choáng ' + AE.dizzy + ' giây, mọi cú đánh lúc này mạnh gấp đôi', 4.5, true); }
}
/* enough hits while he winds up, and the move never happens */
function cutMove(o) {
  o.st = 'idle'; o.next = ''; o.cuts++; o.cut = 0; o.stun = Math.max(o.stun, AE.cutStun);
  popup(o.x, o.y - o.r - 40, 'NGẮT CHIÊU!', MINT, 21, 1.2, 1);
  ring(o.x, o.y, o.r, o.r + 50, 0.35, MINT, 5); shake(5); Sfx.shatter(1);
  bossSay(o, 'Ơ…?', 1);
  bump('cuts'); run.cuts = (run.cuts || 0) + 1;
  if (live() && !fightSeen('cut')) { say('NGẮT CHIÊU: đánh trúng đủ ' + cutNeed(o) + ' lần lúc trùm hiện dấu ! thì chiêu của hắn hỏng', 4.5, true); }
}
/* the first time the net saves a ball, say what it is and that it comes back */
function arenaNetSaved() {
  const A = AR();
  lvl.netSaves = (lvl.netSaves || 0) + 1;
  if (live() && !A.flags.net) { A.flags.net = 1; S.dirty = true; say('LƯỚI CỨU: lưới dưới tay gạt đỡ một quả bóng rơi, rồi ' + netCooldown() + ' giây sau mới hồi lại. Mua «Lưới hồi nhanh» để hồi sớm hơn', 5, true); }
}
/* kills and courts won before they were counted towards achievements are credited the next time the mode is opened */
function arenaSyncStats() {
  if (!live()) return;
  const A = AR(), st = S.prof.st;
  if ((st.aKills || 0) < A.kills) st.aKills = A.kills;
  if ((st.aCourts || 0) < A.court) st.aCourts = A.court;
  bump('aKills', 0); bump('aCourts', 0);
}
function arenaFever() {
  bump('aFevers');
  run.feverT = run.m.feverDur; run.fever = run.feverNeed; run.fevers++;
  if (!S.sim) banner('BỐC LỬA ×' + run.m.feverMul, 'Đồ cộng gấp đôi, đòn đánh gấp đôi trong ' + run.m.feverDur + ' giây', 1.5);
  flash(PUNCH, 0.4); Sfx.fever();
}
function bossDown(o, clutch) {
  const A = AR(), cd = courtDef(), def = o.def, cups = o.last ? 3 : 1, bounty = Math.floor(o.hpMax * AE.bounty * AE.pay);
  o.st = 'out'; o.stT = 1.5; o.off = true; o.mv0 = o.x; o.stun = 0; o.guard = 0;
  for (const b of balls) if (b.fl) flurryEnd(b);
  A.kills++; A.cups += cups; A.c.boss = o.ix + 1; A.c.hp = -1;
  bump('aKills'); if (o.last) bump('aCourts');
  if (A.flags.manual) bump('handKills');
  ballSave();
  if (o.last) { A.c.won = 1; lvl.courtDone = true; }
  lvl.nextT = 1.9; lvl.clutchT = 0; lvl.ko = 1.5; lvl.koBig = o.last;
  arenaPay(bounty, o.x, o.y, false);
  /* the bounty pours out of him */
  if (S.fxOn) for (let i = 0; i < (o.last ? 4 : 2); i++) coinsFx(o.x + rnd(-30, 30), o.y + rnd(-30, 30), bounty);
  popup(o.x, o.y + o.r + 26, 'THƯỞNG +$' + fmt(bounty), SUN, 18, 1.8, 1);
  if (clutch) popup(o.x, o.y + o.r + 52, 'CÚ CHỐT!', PUNCH, 22, 1.5, 1);
  if (lvl.streak >= 10) popup(o.x, o.y - o.r - 64, 'LIÊN HOÀN ×' + lvl.streak, PAPER, 15, 1.6, 1);
  bossSay(o, def.out, 1.6);
  if (!S.sim) banner(o.last ? 'LẤY LẠI SÂN!' : 'HẠ TRÙM!', def.name + ' · +' + cups + ' cúp', 2.2);
  confetti(o.last ? 110 : 60); slowmo(0.22, 0.75); flash(PAPER, 0.5); shake(12); Sfx.ko(o.last);
  ring(o.x, o.y, o.r, 260, 0.6, PAPER, 8); ring(o.x, o.y, 10, 170, 0.45, SUN, 6); spark(o.x, o.y, SUN, 30, 520, 0.9); spark(o.x, o.y, PAPER, 18, 380, 0.8);
  for (const sk of SKILLS) if (A.kills === sk.need && !S.sim) toast('open', 'Chiêu ' + sk.name, sk.tell);
  S.dirty = true;
  if (!S.sim && S.prof) saveBest();
}
/* the next boss walks on, or the court is won */
function arenaNext() {
  const old = lvl.boss;
  if (old) { const i = lvl.objs.indexOf(old); if (i >= 0) lvl.objs.splice(i, 1); lvl.boss = null; }
  if (lvl.courtDone) { courtComplete(); return; }
  spawnBoss();
}
/* a won court is left as it is and sends trophies from then on; the next one starts from nothing but what the trophies bought */
function courtAdvance() {
  const A = AR();
  A.done.push(Math.round(A.c.t));
  A.court++; A.c = blankCourt(A.court); A.rate = 0;
  const pool = courtDef().pool;
  for (let i = 0, n = Math.min(treeLv('bag'), ARENA_SLOT0); i < n; i++) A.c.gear[i] = [pool[i % Math.min(pool.length, 3)], 1];
  S.dirty = true;
}
function courtComplete() {
  const A = AR(), cd = courtDef(), no = A.court + 1, t = A.c.t;
  courtAdvance();
  if (S.sim) { lvl.simWon = true; return; }
  saveBest();
  storyCard({ cap: 'XONG SÂN ' + no + ' · ' + fmtTime(t), title: cd.name, lines: [cd.outro, 'Sân này từ nay tự góp ' + AE.cupH + ' cúp mỗi giờ, kể cả lúc bạn không mở game.'], btn: 'SANG SÂN MỚI', then: () => { newRun('boss'); } });
}

/* what the boss does on his own */
function bossThink(o, dt) {
  if (o.hurt > 0) o.hurt = Math.max(0, o.hurt - dt * 3.2);
  if (o.crack > 0) o.crack = Math.max(0, o.crack - dt * 1.6);
  if (o.gflash > 0) o.gflash = Math.max(0, o.gflash - dt * 6);
  /* where the blows have pushed him: a spring pulls him back (drawing only; the ball meets him where he stands) */
  o.kvx += (-260 * o.kx - 22 * o.kvx) * dt; o.kvy += (-260 * o.ky - 22 * o.kvy) * dt;
  o.kx = clamp(o.kx + o.kvx * dt, -26, 26); o.ky = clamp(o.ky + o.kvy * dt, -26, 26);
  if (o.talk) { o.talk.t -= dt; if (o.talk.t <= 0) o.talk = null; }
  const up = o.st === 'block' || o.st === 'tele';
  o.arm += ((up ? 1 : 0) - o.arm) * Math.min(1, dt * 10);
  if (o.st === 'in') { o.stT -= dt; if (o.stT <= 0) o.st = 'idle'; return; }
  if (o.st === 'out') { o.stT -= dt; return; }
  if (o.stun > 0) { o.stun -= dt; if (o.st !== 'idle') o.st = 'idle'; return; }
  if (o.st === 'block') { o.stT -= dt; if (o.stT <= 0) o.st = 'idle'; return; }
  if (o.st === 'tele') { o.stT -= dt; if (o.stT <= 0) bossMove(o, o.next); return; }
  const mv = o.def.moves;
  if (!mv || !mv.length) return;
  o.moveT -= dt;
  if (o.moveT > 0) return;
  o.next = mv[o.moveIx++ % mv.length];
  o.st = 'tele'; o.stT = AE.tele; o.cut = 0; o.moveT = o.def.every || 11;
  bossSay(o, MOVES[o.next].call, 1.5);
  if (!S.sim) Sfx.tock(3);
}
function bossMove(o, id) {
  o.st = 'idle';
  const A = arena() ? AR() : null;
  /* the guard is not the block it used to be: players who met the old one are told again */
  const seen = 'mv' + id + (id === 'block' ? '2' : '');
  if (live() && !fightSeen(seen)) say(o.def.name + ' ' + (A ? MOVES[id].tell : MOVES[id].tell.replace(' (hoặc ÚP RỔ)', '')), id === 'block' ? 5 : 4, true);
  if (id === 'block') {
    o.st = 'block'; o.stT = AE.blockT; o.guard = o.guardMax = guardN(o); o.gflash = 1;
    popup(o.x, o.y + o.r + 14, MOVES.block.name, PUNCH, 15, 1.1, 1); ring(o.x, o.y, o.r + 30, o.r + 8, 0.3, '#aab4ff', 5); Sfx.thud();
    return;
  }
  if (id === 'whistle') {
    const list = (lvl.gearAt || []).filter((g) => g && !(g.pen > 0)).sort((p, q) => q.tier - p.tier).slice(0, o.last ? 2 : 1);
    for (const g of list) { g.pen = AE.banT; g.flash = 1; popup(g.x, g.y - g.r - 10, 'PHẠT', PUNCH, 13, 1); ring(g.x, g.y, 8, 40, 0.3, PUNCH, 4); }
    popup(o.x, o.y + o.r + 14, MOVES.whistle.name, PUNCH, 15, 1.1, 1);
    Sfx.whistle();
    return;
  }
  if (id === 'shout') {
    /* blown away from him, harder the closer they are; never straight down the drain */
    for (const b of balls) {
      if (b.launch || b.held || b.flight > 0) continue;
      const dx = b.x - o.x, dy = b.y - o.y, d = Math.hypot(dx, dy) || 1, k = 440 * clamp(1.25 - d / 420, 0.35, 1);
      b.vx += (dx / d) * k + (dx < 0 ? -90 : 90); b.vy += clamp((dy / d) * k, -k, k * 0.6); b.stuckT = 0;
    }
    ring(o.x, o.y, o.r, 240, 0.5, PAPER, 6); shake(7); Sfx.boom();
    popup(o.x, o.y + o.r + 14, MOVES.shout.name, PUNCH, 15, 1.1, 1);
    return;
  }
  if (id === 'heal') {
    /* every bottle is smaller than the one before: he cannot drink his way out of a fight for ever */
    const amt = Math.floor(Math.min(o.hpMax - o.hp, o.hpMax * AE.heal * Math.pow(AE.healK, o.heals)));
    o.heals++;
    if (amt > 0) { o.hp += amt; run.earned = o.hpMax - o.hp; if (A) A.c.hp = o.hp; S.hpGhost = Math.min(S.hpGhost, run.earned / run.target); popup(o.x, o.y - o.r - 12, '+' + fmt(amt) + ' máu', MINT, 14, 1.1); }
    ring(o.x, o.y, o.r, o.r + 26, 0.4, MINT, 5); Sfx.save();
  }
}

/* ---------- the player's skills ---------- */
function skillLeft(sk) { return Math.max(0, (lvl.skill[sk.id] || 0) - lvl.t); }
function useSkill(id) {
  const sk = SKILLS.find((s) => s.id === id), o = lvl.boss;
  if (!sk || !skillOpen(sk) || S.screen !== 'play' || skillLeft(sk) > 0) { Sfx.deny(); return false; }
  if (id === 'dunk') {
    if (bossBusy(o)) { Sfx.deny(); return false; }
    let b = null;
    for (const q of balls) if (!q.dead && !q.launch && !q.held && q.flight <= 0 && (!b || q.v > b.v)) b = q;
    if (!b) { Sfx.deny(); setHint('Chưa có quả bóng nào trên sân để úp', 1.6, true); return false; }
    ring(b.x, b.y, 6, 44, 0.3, PAPER, 4);
    b.x = clamp(o.x + rnd(-8, 8), WL + 40, WR - 40); b.y = Math.max(WT + b.r + 4, o.y - o.r - 70);
    b.vx = 0; b.vy = 880; b.slam = AE.slam; b.bossT = 0; b.noFlip = false; b.stuckT = 0; b.trail.length = 0;
    ring(b.x, b.y, 10, 70, 0.4, SUN, 6); popup(o.x, o.y - o.r - 62, sk.name + '!', SUN, 24, 1.2, 1);
    Sfx.fire();
  } else if (id === 'timeout') {
    if (o && !bossBusy(o)) { o.stun = AE.stun; o.st = 'idle'; }
    for (const g of lvl.gearAt) if (g) g.pen = 0;
    for (const b of balls) { b.saveT = Math.max(b.saveT, AE.stun); b.aid = lvl.t + AE.stun; }
    if (!S.sim) banner(sk.name, 'Trùm choáng ' + AE.stun + ' giây: đòn nào cũng gấp đôi', 1.5);
    flash(MINT, 0.3); Sfx.whistle();
  } else if (id === 'fast') {
    arenaFever();
  }
  lvl.skill[id] = lvl.t + skillCd(sk);
  if (live()) AR().flags['sk' + id] = 1;
  return true;
}

/* ---------- upgrades ---------- */
function buyUp(id) {
  const u = AUPS.find((q) => q.id === id), A = AR();
  if (!u || upLv(id) >= upMax(u)) return false;
  const cost = upCost(u);
  if (run.money < cost) return false;
  arenaSpend(cost);
  A.c.up[id] = upLv(id) + 1;
  arenaApply();
  if (id === 'ball') { run.slots = ballsOwned(); addTile(ballBase()); }
  else if (id === 'base') {
    const v = ballBase();
    for (const t of run.tiles) if (t) { t.v = v; t.pop = 1; }
    for (const g of lvl.gearAt) if (g) labelGear(g);
  }
  return true;
}
function buyTree(id) {
  const u = ATREE.find((q) => q.id === id), A = AR();
  if (!u || treeLv(id) >= u.max) return false;
  const cost = treeCost(u);
  if (A.cups < cost) return false;
  A.cups -= cost; A.tree[id] = treeLv(id) + 1; S.dirty = true;
  arenaApply();
  return true;
}

/* ---------- time away ---------- */
/* What the court made while nobody watched: the rate it was making lately, at a discount, for a capped number of hours;
   and the trophies that finished courts send. Returns null when there is nothing worth telling. */
function arenaAway() {
  const A = AR(), now = Date.now(), gap = A.seen > 0 ? (now - A.seen) / 1000 : 0;
  A.seen = now;
  if (!(gap >= 120)) return null;
  const cap = awayHours() * 3600, sec = Math.min(gap, cap);
  const cash = Math.floor(A.rate * sec * AE.awayK);
  A.frac += (A.court * AE.cupH * sec) / 3600;
  const cups = Math.floor(A.frac);
  A.frac -= cups;
  if (cash <= 0 && cups <= 0) return null;
  A.c.money += cash; A.c.earned += cash; A.cups += cups;
  if (run && arena()) { run.money = A.c.money; run.total = A.c.earned; }
  S.dirty = true;
  return { gap, sec, cash, cups, capped: gap > cap };
}
function awayCard(a) {
  const lines = ['Sân tự chạy trong lúc bạn vắng ' + fmtAway(a.gap) + (a.capped ? ' (chỉ tính ' + awayHours() + ' giờ đầu)' : '') + '.'];
  if (a.cash > 0) lines.push('Tiền thu về: +$' + fmt(a.cash));
  if (a.cups > 0) lines.push('Các sân đã lấy lại gửi: +' + a.cups + ' cúp');
  storyCard({ cap: 'LÚC BẠN VẮNG', title: 'Sân vẫn chạy', lines, btn: 'NHẬN' });
}
function fmtAway(sec) {
  const m = Math.floor(sec / 60), h = Math.floor(m / 60);
  return h > 0 ? h + ' giờ ' + (m % 60) + ' phút' : m + ' phút';
}

/* ---------- each frame ---------- */
function arenaUpdate(dt) {
  const A = AR(), o = lvl.boss;
  A.c.t += dt;
  lvl.incT += dt;
  if (lvl.incT >= 5) {
    const r = lvl.inc / lvl.incT;
    A.rate = A.rate > 0 ? A.rate + (r - A.rate) * 0.15 : r;
    lvl.inc = 0; lvl.incT = 0;
  }
  for (let i = 0; i < lvl.gearAt.length; i++) { const g = lvl.gearAt[i]; if (g && g.pen > 0) { g.pen -= dt; if (g.pen <= 0) { g.pen = 0; g.pulse = 1; } } }
  if (o) bossThink(o, dt);
  flurryStep(o, dt);
  if (lvl.streakT > 0) { lvl.streakT -= dt; if (lvl.streakT <= 0) { lvl.streak = 0; lvl.streakT = 0; } }
  if (lvl.streakPop > 0) lvl.streakPop = Math.max(0, lvl.streakPop - dt * 5);
  if (lvl.ko > 0) lvl.ko = Math.max(0, lvl.ko - dt);
  if (lvl.nextT > 0) { lvl.nextT -= dt; if (lvl.nextT <= 0) arenaNext(); }
  if (S.sim) return;
  /* the clock that time away is measured from; a long gap with the page open (a sleeping phone) counts as away too */
  const now = Date.now();
  if (A.seen > 0 && now - A.seen > 120000) { const a = arenaAway(); if (a) awayCard(a); }
  else if (now - A.seen > 1000) A.seen = now;
}
function arenaLost(b) {
  lvl.lives++;
  if (S.fxOn) popup(clamp(b.x, 60, FW - 60), FH - 40, 'XÌ HƠI', PAPER, 13, 0.9);
}

/* ---------- a few words at the right moment ---------- */
function arenaTutorial() {
  const A = AR(), f = A.flags;
  if (S.rt < S.hintLock || S.drag) return;
  const g = A.c.gear, n = g.filter(Boolean).length;
  if (!f.drew && canDraw()) { setHint('Bấm BỐC ĐỒ: một món đồ rơi vào ô trống trên sân', 0.3, true); return; }
  if (!f.merged && n >= 2) {
    for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++) if (canMergeGear(g[i], g[j])) { setHint('Kéo hai món giống nhau vào nhau để gộp lên cấp', 0.3, true); return; }
  }
  for (const sk of SKILLS) if (skillOpen(sk) && !f['sk' + sk.id] && skillLeft(sk) <= 0 && !bossBusy(lvl.boss)) { setHint('Chiêu ' + sk.name + ' đã sẵn sàng: bấm nút tròn ở góc sân', 0.3, true); return; }
  /* once, to someone who has settled in: the flippers can be taken over */
  if (!f.handTold && f.tapped && A.c.t > 20 && !bossBusy(lvl.boss)) { f.handTold = 1; S.dirty = true; say('Tay gạt đang tự đánh, gõ lên sân chỉ để ném bồi. Muốn tự tay gạt (mọi đòn mạnh gấp rưỡi) thì bấm công tắc AUTO ở trên cùng', 6.5, true); return; }
  /* the lesson about tapping him is offered for a while each visit, not pressed on someone who would rather watch */
  if (!f.tapped && f.drew && !bossBusy(lvl.boss) && A.c.t > 12 && (lvl.cT.tap = (lvl.cT.tap || 0) + S.fdt) < 25) { S.coach = { kind: 'boss' }; setHint(run.m.auto ? 'Gõ lên sân để NÉM BỒI vào trùm: mỗi cú gõ là một đòn, gõ nhanh thì thành liên hoàn' : 'Gõ vào trùm để NÉM BỒI: mỗi cú gõ là một đòn, gõ nhanh thì thành liên hoàn', 0.3, true); return; }
}

/* ---------- a bot plays the mode with no rendering, to balance it (tests only) ---------- */
function arenaSim(opt) {
  opt = opt || {};
  const keep = { fx: S.fxOn, arena: S.prof.arena, bot: S.bot };
  S.sim = true; S.fxOn = false; S.demo = false; S.paused = false;
  S.prof.arena = opt.state ? arenaLoad(opt.state) : blankArena();
  if (opt.tree) Object.assign(S.prof.arena.tree, opt.tree);
  if (opt.ae) Object.assign(AE, opt.ae);
  if (opt.ups) for (const id in opt.ups) Object.assign(AUPS.find((q) => q.id === id), opt.ups[id]);
  S.bot = opt.skill || null;
  newRun('boss');
  const out = [], maxT = opt.maxTime || 3600, active = opt.active !== false;
  let wait = 0, T = 0, last = 0, lives0 = 0, court0 = AR().court, mark = lvl.boss.ix;
  const firstCourt = court0;
  const order = opt.order || ['ball', 'slot', 'base', 'net', 'luck'];
  for (let guard = 0; guard < 4e6 && T < maxT; guard++) {
    wait += 4 * STEP; T += 4 * STEP;
    if (wait > 0.5) {
      wait = 0;
      if (!opt.nobuy) {
        /* merge whatever can be merged, then spend: a draw when there is room, else the cheapest upgrade in the order given */
        const g = AR().c.gear;
        for (let pass = 0; pass < 4; pass++) for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++) if (canMergeGear(g[i], g[j])) moveGear(j, i);
        for (let k = 0; k < 6; k++) {
          let did = false;
          if (canDraw()) { arenaDraw(); did = true; }
          else for (const id of order) {
            const u = AUPS.find((q) => q.id === id);
            if (upLv(id) < upMax(u) && run.money >= upCost(u) && (id !== 'base' || upCost(u) <= drawCost() * 3 || !emptySlots().length)) { buyUp(id); did = true; break; }
          }
          if (!did) break;
        }
      }
      if (!opt.notree) for (const id of opt.treeOrder || ['combo', 'power', 'bag', 'power', 'cheap', 'power', 'cool']) { const u = ATREE.find((q) => q.id === id); if (treeLv(id) < u.max && AR().cups >= treeCost(u)) { buyTree(id); break; } }
      if (active) for (const sk of SKILLS) if (skillOpen(sk) && skillLeft(sk) <= 0 && !bossBusy(lvl.boss)) { if (sk.id !== 'dunk' || lvl.boss.st === 'block' || Math.random() < 0.5) useSkill(sk.id); }
    }
    /* a player who taps the boss `taps` times a second */
    if (opt.taps > 0 && lvl.boss && Math.random() < opt.taps * 4 * STEP) bossTap(lvl.boss.x, lvl.boss.y + 10);
    for (let k = 0; k < 4; k++) tick(STEP);
    updateGame(4 * STEP, 4 * STEP);
    const b = lvl.boss;
    if (lvl.simWon || (b && b.ix !== mark)) {
      const won = !!lvl.simWon;
      /* the state of the court the boss was beaten on; once a court is won the save has already moved on to the next */
      out.push({ court: court0, boss: mark, t: +(T - last).toFixed(1), nudges: run.nudges, lives: lvl.lives - lives0, hits: lvl.hitsB, touches: lvl.touches, streak: lvl.streakBest, fevers: run.fevers, money: Math.floor(run.money), hp: bossHp(court0, mark),
        draws: won ? -1 : AR().c.draws, gear: won ? '' : AR().c.gear.filter(Boolean).map((q) => q[0][0] + q[1]).join(' '), up: won ? '' : Object.keys(AR().c.up).filter((k) => AR().c.up[k]).map((k) => k + AR().c.up[k]).join(' '), rate: +AR().rate.toFixed(1) });
      last = T; lives0 = lvl.lives; lvl.hitsB = 0; lvl.touches = 0; lvl.streakBest = 0; run.fevers = 0;
      if (won) { if (opt.courts && AR().court - firstCourt >= opt.courts) break; court0 = AR().court; newRun('boss'); lives0 = 0; }
      mark = lvl.boss.ix;
    }
  }
  const res = { bosses: out, time: +T.toFixed(0), court: AR().court, boss: AR().c.boss, cups: AR().cups, kills: AR().kills, state: JSON.parse(JSON.stringify(S.prof.arena)), hpLeft: lvl.boss ? lvl.boss.hp / lvl.boss.hpMax : 0 };
  S.sim = false; S.fxOn = keep.fx; S.prof.arena = keep.arena; S.bot = keep.bot;
  return res;
}
