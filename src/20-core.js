/* ===================== core: constants, state, economy, run flow ===================== */
const LW = 420, HUD_H = 58, FH = 648, TRAY_H = 84, LH = HUD_H + FH + TRAY_H;
const FW = LW, STEP = 1 / 240, G0 = 900, BALL_R = 14, VMAX = 1250, MAXB = 16;
const WL = 12, WR = FW - 12, WT = 12, ARC = 64;
const FL = { y: 576, lx: 118, rx: FW - 118, len: 76, r0: 9, r1: 6, rest: (26 * Math.PI) / 180, up: (26 * Math.PI) / 180, wUp: 15.5, wDn: 9 };
const NET_Y = 628, MUL_CD = 3, COOL_T = 2.5;
/* Everything doubles each level (INFL) so the numbers keep climbing. On top of that a level is D times harder
   than the last: a bump right after the gentle opening levels, then a slow creep, so a run always meets its wall. */
const ECON = { T1: 12, INFL: 2, D: 1.1, creep: 0.03, bump: 0.45, bumpK: 0.78, costK: 0.2, costR: 1.4, timeBonus: 0.3, time: 60,
  /* a bought number is never less than the biggest number the tray held when the table began, divided by buyDiv (the
     timed modes; 0: never more than the level's own number). buyLock 0 would measure it against the tray as it stands,
     purchase by purchase: see buyVal for why not. An extra period lasts reviveT seconds, and the balls that were up at
     the buzzer come back into it with reviveKeep of the number they had reached */
  buyDiv: 32, buyDivMin: 16, buyLock: 1, reviveT: 45, reviveKeep: 0.5,
  /* how many effects one ball may carry (see fxJoin; 1: as it was, the number dropped onto keeps its own), and
     whether the brothers of a twin ball carry its other effects too. They do not: a brother that is a copy of a ball
     with seven effects pays like one, and bots that took every ball card drove their targets some twenty times higher
     by table 100 that way; with brothers that are plain twins, as they always were, a run that stacks effects is about
     as strong as one that could not (see README) */
  fxMax: 7, fxTwin: 0,
  /* the no-lose "joy" mode has its own, much taller targets: balls never fall there, so a level is one long climb */
  jT1: 5000, jD: 2.2, jCreep: 0,
  /* there every touch also grows a ball by a share of itself (jPct per unit of the usual "+"), and two balls knocking
     together each gain jClash of the bigger one. Money then grows like the balls do, so prices are a ladder of jRungs
     steps from jC0 units up to jTop of the target: one more purchase comes within reach every few seconds all level long */
  jPct: 0.04, jClash: 0.05, jC0: 10, jTop: 0.3, jRungs: 7 };
const INK = '#10154a', PAPER = '#fff8ea', SUN = '#ffc928', PUNCH = '#ff3e7f', MINT = '#3ee6c1', CORAL = '#ff6a3d';
const COURT = '#2b44e0', COURT_D = '#2238c6', COURT_L = '#3d58f2';
const REDUCE = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const BALL_NAME = { norm: 'Bóng thường', fire: 'Bóng Lửa', gold: 'Bóng Vàng', ghost: 'Bóng Ma', zap: 'Bóng Sét', bomb: 'Bóng Bom', twin: 'Bóng Đôi', mag: 'Bóng Nam Châm' };
/* A ball's effects. A number has one kind ('norm': none) until it is merged with another special one; then it carries
   the effects of both, written 'gold+fire' in the order they came (the first is the one it had). Merging used to keep
   the effect of the number that was dropped onto and throw the other away without a word: over a story of a hundred
   tables a bot took 27 ball cards and lost 22 of their effects that way. */
const FX_SHORT = { fire: 'Lửa', gold: 'Vàng', ghost: 'Ma', zap: 'Sét', bomb: 'Bom', twin: 'Đôi', mag: 'Nam châm' };
function fxList(type) { return !type || type === 'norm' ? [] : type.split('+'); }
function fxHas(type, k) { return type === k || (type.length > k.length && ('+' + type + '+').indexOf('+' + k + '+') >= 0); }
function fxMain(type) { const i = type.indexOf('+'); return i < 0 ? type : type.slice(0, i); }
function fxJoin(a, b) {
  const out = fxList(a);
  for (const k of fxList(b)) if (out.indexOf(k) < 0 && out.length < Math.max(1, ECON.fxMax)) out.push(k);
  return out.length ? out.join('+') : 'norm';
}
/* what to call such a ball in a word or three: 'BÓNG LỬA', 'VÀNG + LỬA', 'VÀNG + LỬA + MA +2' */
function fxName(type) {
  const l = fxList(type);
  if (l.length <= 1) return (BALL_NAME[type] || '').toUpperCase();
  return (l.slice(0, 3).map((k) => FX_SHORT[k] || k).join(' + ') + (l.length > 3 ? ' +' + (l.length - 3) : '')).toUpperCase();
}
const SAVE_KEY = 'pinball-ty-phu-v1';

const S = {
  screen: 'play', demo: true, sim: false, bot: null, fxOn: true, paused: false,
  rt: 0, ts: 1, slowT: 0, shake: 0, shx: 0, shy: 0, flash: 0, flashCol: '#fff',
  moneyShown: 0, moneyBump: 0, progShown: 0, buyShake: 0, clockBump: 0,
  clearT: 0, clearStage: 0, bonusT: 0, endT: 0, idleT: 0,
  hint: null, banner: null, offer: null, rerollN: 0, drag: null, uiLock: 0, helpFrom: 'menu', joyFree: false, lockT: 0,
  best: { level: 0, total: 0, joy: 0 }, autoT: 0, nudgeT: -9,
  prof: null, dirty: false, saveT: 0, coach: null, hintLock: 0, prevShown: 0, fdt: 0, melT: -9, melPos: 0,
  hpGhost: 0, hpHold: 0, hpBump: 0, chipBump: 0,
};
let run = null, lvl = null, ballSeq = 1;
const balls = [], pend = [];
const flips = [mkFlip(1), mkFlip(-1)];
/* the one-hand setting: a touch anywhere on the court, or either flipper key, works both flippers at once */
function oneHand() { return !!(S.prof && S.prof.one); }
function mkFlip(side) {
  return { side, px: side > 0 ? FL.lx : FL.rx, py: FL.y, len: FL.len, a: FL.rest, w: 0, press: 0, auto: 0, down: false, botCd: 0, botDelay: 0 };
}

const unit = (L) => Math.pow(ECON.INFL, L - 1);
function nice(n) {
  if (n < 100) return Math.max(5, Math.round(n / 5) * 5);
  const e = Math.pow(10, Math.floor(Math.log10(n)) - 1);
  return Math.round(n / e) * e;
}
function targetFor(L) {
  if (joy()) {
    let j = ECON.jT1;
    for (let i = 2; i <= L; i++) j *= ECON.INFL * (ECON.jD + ECON.jCreep * (i - 2));
    return nice(j);
  }
  let t = ECON.T1;
  /* (the story has targets of its own; see 71-story.js) */
  if (story()) return nice(storyTarget(L));
  for (let i = 2; i <= L; i++) t *= ECON.INFL * (ECON.D + ECON.bump * Math.pow(ECON.bumpK, i - 2) + ECON.creep * (i - 2));
  return nice(t);
}
function addBase() { return unit(run.level) * run.m.add; }
/* which note a hit plays. Normally it climbs with the combo; in joy the combo never breaks, so there the hits run up a
   little five-note figure that sits higher the further the balls have grown this level */
function hitTone() { return soft() ? (run.hitN % 5) + Math.min(16, lvl.maxTier * 2) : run.combo; }
function comboK() { return 1 + run.m.comboAdd * Math.min(run.combo, soft() ? 15 : 40); }
function feverK() { return run.feverT > 0 ? run.m.feverMul : 1; }
function gravity() { return run.m.lowG ? G0 * 0.8 : G0; }
/* two modes: 'normal' is the timed challenge, 'joy' cannot be lost (balls never fall, flippers play themselves) */
const joy = () => !!run && run.mode === 'joy';
/* The mode that plays itself is a prize for the long haul: it opens at the first rank that asks for more than JOY_STARS
   stars, for everyone (it once opened at level 5 of the timed mode; having played it then does not keep it open now).
   The stars for that rank can all be had without it: the timed mode and Đấu Trùm hold 294 of them.
   joyFree opens it without the rank: the tests use it, and so does a visit by a link ending in #thu-sang-khoai, which
   lets the mode be tried for that visit. */
const JOY_STARS = 200;
function joyTier() { for (const t of TIERS) if (t.at > JOY_STARS) return t; return TIERS[TIERS.length - 1]; }
function joyOpen() { return !!S.joyFree || stars() >= joyTier().at; }
/* level 1 is a practice level with no clock; a bonus table keeps its own */
function timed() { return run.mode === 'normal' && !S.demo && run.level > 1 && !bonus(); }
/* ---------- two kinds of stage that are not ordinary levels (both modes have them; the rules are in 69-stages.js) ----------
   After every BON.every-th level a bonus table is played before the next level: it cannot be lost, every touch grows a
   ball by a share of itself, and what is banked there fills a vault with chests. Every BOSS_EVERY-th level has a boss
   standing where the hoop would be, and beating him is what clears it. */
const BON = { every: 5, T: 25, pct: 0.04, clash: 0.03, mulCd: 1, pigCd: 2.5, dupCd: 3, cloneT: 7, cash: 0.5, maxB: 24 };
/* on a bonus table the things balls have to share (a multiplier's rest, a piggy bank's return, a copy gate's rest) come
   back faster the more balls the tray sent up, so a full tray is not worse off there than a small one */
function bonCd(t) { return (t * 4) / Math.max(4, lvl.bonus.n); }
function ballCap() { return bonus() ? BON.maxB : MAXB; }
const BOSS_EVERY = 10;
function bonus() { return !!lvl && !!lvl.bonus; }
/* balls never fall and launch themselves: the joy mode, and a bonus table */
function soft() { return joy() || bonus(); }
function staged() { return !!run && (run.mode === 'normal' || run.mode === 'joy') && !S.demo && !S.noStages; }
function bonusAfter(L) { return staged() && L >= BON.every && L % BON.every === 0; }
function isBossLevel(L) { return !S.noStages && L >= BOSS_EVERY && L % BOSS_EVERY === 0; }
function bossLv() { return !!lvl && !!lvl.bossLv; }
/* the money a level is about: its target, which on a boss level is not the boss's health */
function lvCash() { return bossLv() ? lvl.cashT : run.target; }
/* balls the player launched that are still up (clones made on the table do not count against the limit) */
function inPlay() {
  let n = pend.length;
  for (const b of balls) if (!b.clone && !b.dead) n++;
  return n;
}

function loadBest() {
  S.prof = blankProf();
  try {
    const d = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
    if (d) {
      S.best.level = d.level | 0; S.best.total = +d.total || 0; S.best.joy = d.joy | 0; if (d.muted) Sfx.setMuted(true);
      const p = d.prof;
      if (p && typeof p === 'object') {
        const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
        const rows = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object' && x.l > 0).slice(0, HS_MAX) : []);
        S.prof.ach = obj(p.ach); S.prof.st = obj(p.st); S.prof.tut = obj(p.tut); S.prof.one = p.one === true;
        /* earlier saves counted notes inside the song record and used tune -1 for "no tune" */
        const sg = obj(p.song);
        const ci = songFromSave(sg);
        S.prof.song = { cur: ci, id: SONGS[ci].id, auto: sg.auto !== false, on: sg.on !== false && !(sg.cur < 0) };
        if (sg.n > (S.prof.st.bounces || 0)) S.prof.st.bounces = Math.floor(sg.n);
        S.prof.hs = { normal: rows(obj(p.hs).normal), joy: rows(obj(p.hs).joy) };
        S.prof.arena = p.arena ? arenaLoad(p.arena) : null;
        S.prof.story = storyFromSave(p.story);
      } else {
        /* a save from before there was a table: keep its records, marked as old */
        if (S.best.level > 1) S.prof.hs.normal.push({ id: 1, l: S.best.level, t: S.best.total, n: 0, d: 0, old: 1 });
        if (S.best.joy > 1) S.prof.hs.joy.push({ id: 2, l: S.best.joy, t: 0, n: 0, d: 0, old: 1 });
      }
    }
  } catch (e) { /* storage is optional */ }
}
function saveBest() {
  S.dirty = false;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({ level: S.best.level, total: S.best.total, joy: S.best.joy, muted: Sfx.isMuted(), prof: S.prof })); } catch (e) { /* optional */ }
}

/* ---------- run ---------- */
function blankRun(mode) {
  return {
    mode, level: 0, money: 0, total: 0, earned: 0, target: 1, buys: 0, slots: 6,
    tiles: [null, null, null, null, null, null, null, null], nid: 1,
    revives: mode === 'normal' ? 1 : 0, maxBall: 0, maxGrow: 1, maxFold: 1, maxLob: 0, ballPb: 0, ballAch: 0, ballNext: Infinity, ballBeat: false, timeLeft: 60, timeMax: 60, clockOn: false, lastSec: -1,
    combo: 0, comboT: 0, maxCombo: 0, bestDunk: 0, dunks: 0,
    fever: 0, feverT: 0, feverNeed: mode === 'joy' ? 110 : 60, fevers: 0,
    up: {}, upList: [],
    m: { add: 1, mulBonus: 0, hoopMul: 1, hoopW: 1, feverMul: 2, feverDur: 7, cost: 1, free: 0, bonus: 1, insure: 0, net: 1, comboAdd: 0, auto: mode !== 'normal', lowG: false, hoop2: false, extra: [], pegs: 0, zap: 1, bombN: 6, fire: 1, gold: 2, ghost: 1, twin: 1, mag: 1, tier: 0, dunkGrow: 0.2, maxBalls: 3, timeAdd: 0, coolK: 1, clash: 1, toy: 1 },
    tut: {}, time: 0, launches: 0, drains: 0, mile: 0, hitN: 0, ageSum: 0, nudges: 0,
  };
}
function newRun(mode, tale) {
  run = blankRun(mode);
  /* (a run of the story is a timed run that carries this) */
  if (tale) run.story = { t0: Date.now() };
  ballBegin();
  if (mode !== 'boss') retroAwards();
  balls.length = 0; pend.length = 0;
  /* Đấu Trùm is not a run that starts over: it picks up the court that is kept in the save */
  if (mode === 'boss') {
    S.melPos = 0; S.hint = null; S.banner = null; S.drag = null; S.coach = null; S.hintLock = 0;
    clearFx();
    arenaBegin();
    return;
  }
  if (live()) { run.rid = Date.now(); run.pb = hsBestLevel(mode, run.rid); bump('runs'); S.melPos = 0; }
  /* the timed mode starts with three balls; the joy mode with one, and builds its tray up from there */
  addTile(1);
  if (mode !== 'joy' || S.demo) { addTile(1); addTile(1); }   /* (the show behind the menu keeps its three) */
  S.moneyShown = 0; S.progShown = 0; S.prevShown = 0; S.hint = null; S.banner = null; S.drag = null; S.coach = null; S.hintLock = 0;
  clearFx();
  startLevel(1);
}

function startLevel(L) {
  const first = run.level === 0;
  if (story()) storyPace(L);
  run.level = L; run.earned = 0; run.buys = 0; run.inBonus = 0;
  Sfx.setDense(joy());
  /* joy: money is counted per level (what is left over can only be spent on swapping cards), so buying has a rhythm again */
  if (joy() && !first) { run.money = run.carry || 0; run.carry = 0; S.moneyShown = 0; }
  run.target = S.demo ? Infinity : targetFor(L);
  run.timeMax = ECON.time + run.m.timeAdd; run.timeLeft = run.timeMax; run.clockOn = false; run.lastSec = -1;
  run.combo = 0; run.comboT = 0;
  if (!first) for (const t of run.tiles) if (t) { t.v *= ECON.INFL; t.st = 'ready'; t.cool = 0; t.pop = 1; }
  /* what a purchase is worth in this table is measured against the tray as it is now (see buyVal) */
  run.buyTop = topTile();
  balls.length = 0; pend.length = 0;
  lvl = null; S.gift = null;
  for (let i = 0; i < run.m.free; i++) giftTile();
  for (const f of flips) { f.press = 0; f.auto = 0; }
  buildLevel(L);
  lvl.t0 = run.time;
  S.screen = 'play'; S.paused = false; S.ts = 1; S.slowT = 0; S.idleT = 0; S.progShown = 0; S.prevShown = 0; S.autoT = 0;
  if (!S.demo) {
    if (!S.sim) {
      if (joy()) { if (L > S.best.joy) { S.best.joy = L; saveBest(); } }
      else if (!story() && L > S.best.level) { S.best.level = L; saveBest(); }
    }
    if (lvl.boss) banner('MÀN ' + L + ' · TRÙM', lvl.boss.def.name, 2.2);
    else banner('MÀN ' + L, lvl.name + ' · chỉ tiêu $' + fmt(run.target) + (story() ? storyPaceNote() : ''), story() && storyPaceNote() ? 2.6 : 2);
    onLevel(L);
    /* a free number that found the tray full: say where it went */
    const G = S.gift;
    if (G && (G.fuse || G.cash) && !S.sim) popup(FW / 2, FH - 44, 'QUÀ ĐẦU MÀN' + (G.fuse ? ': gộp vào khay' : '') + (G.cash ? (G.fuse ? ' và' : ':') + ' +$' + fmt(G.cash) : ''), SUN, 14, 2.4);
    if (lvl.boss) lvBossIntro();
    /* the first time the story raised a target because the table before went fast */
    else if (live() && story() && storyPaceNote() && !(S.prof.tut.pace >= 1)) { learnt('pace'); say('Bạn qua màn trước nhanh nên chỉ tiêu màn này tăng thêm. Chậm lại thì nó lùi dần về mức thường', 6.5, true); }
    /* the first time a card's bumper found no room in the upper table and was folded into another */
    else if (live() && lvl.stacked && !(S.prof.tut.stack >= 1)) { learnt('stack'); say('Nửa trên bàn đã kín: bumper mới gộp vào bumper cũ cho mạnh hơn, để chừa đường cho bóng lên', 5.5, true); }
    else if (live() && lvl.pegStacked && !(S.prof.tut.pegStack >= 1)) { learnt('pegStack'); say('Hết chỗ cho chốt mới: chúng gộp vào chốt có sẵn. Chốt có số là chốt tính nhiều lần', 5.5, true); }
    /* the little gauge in the top bar: what it is, and once there is a record to measure against, what its gold means */
    else if (live() && L >= 3 && run.ballPb > 0 && !(S.prof.tut.chip2 >= 1)) { learnt('chip2'); learnt('chip'); say('Ô bên phải: quả bóng to nhất của lượt này. Nền vàng đầy dần khi nó tiến gần kỷ lục của bạn', 6, true); }
    else if (live() && L >= 3 && !(run.ballPb > 0) && !(S.prof.tut.chip >= 1)) { learnt('chip'); say('Ô bên phải: quả bóng to nhất của lượt này. Từ lượt sau, nền vàng cho biết nó đã gần kỷ lục chưa', 6, true); }
  }
  if (story()) storyOnLevel(L);
}

/* ---------- tray ---------- */
function freeSlot() { for (let i = 0; i < run.slots; i++) if (!run.tiles[i]) return i; return -1; }
function addTile(v, type) {
  const i = freeSlot();
  if (i < 0) return null;
  const t = { id: run.nid++, v, type: type || 'norm', st: 'ready', cool: 0, coolMax: 1, pop: 1, shk: 0 };
  run.tiles[i] = t;
  return t;
}
/* The free number a card gives at the start of every level. With a full tray it used to be lost, which made the card
   worth nothing for most of a long run. Now it goes into a number equal to it, as a bought one would; in the joy mode
   into the smallest number in the tray; and where the timed mode has no equal number, the player is paid what the
   number would have cost. S.gift keeps what was given, for the level's opening to say so */
function giftTile() {
  const v = buyVal(), G = S.gift || (S.gift = { n: 0, slot: 0, fuse: 0, cash: 0 });
  G.n++;
  if (addTile(v)) { G.slot++; return 'slot'; }
  let host = -1;
  for (let i = 0; i < run.slots; i++) { const t = run.tiles[i]; if (t && t.v === v) { host = i; break; } }
  if (host < 0 && joy()) host = smallestTile();
  if (host >= 0) {
    const t = run.tiles[host];
    t.v += v; t.pop = 1; G.fuse++;
    return 'fuse';
  }
  const cash = buyBase();
  run.money += cash; G.cash += cash;
  return 'cash';
}
/* what the tray itself can show: every slot of the widest tray taken, four numbers alike */
function trayFeats() {
  let n = 0, same = 0;
  for (const t of run.tiles) {
    if (!t) continue;
    n++;
    let k = 0;
    for (const q of run.tiles) if (q && q.v === t.v) k++;
    if (k > same) same = k;
  }
  if (n >= 8) award('fullhouse');
  if (same >= 4) award('quads');
}
function tileById(id) { for (const t of run.tiles) if (t && t.id === id) return t; return null; }
function hasPair() {
  for (let i = 0; i < run.slots; i++) for (let j = i + 1; j < run.slots; j++) if (canMerge(run.tiles[i], run.tiles[j])) return [i, j];
  return null;
}
/* the level's own number: what a bought number is worth at the least, and the measure of how far a number has been merged */
function baseVal() { return unit(run.level) * Math.pow(2, run.m.tier); }
function topTile() { let m = 0; for (let i = 0; i < run.slots; i++) { const t = run.tiles[i]; if (t && t.v > m) m = t.v; } return m; }
/* What a purchase is worth. It used to be the level's own number and nothing else, while the biggest number in the tray
   was 64 or 256 of those after a dozen levels: nothing bought could ever reach it again, the tray filled up with numbers
   that were each half the next (so nothing could be bought at all) and one ball did all the work. Now, in the timed
   modes, a purchase keeps pace with the tray: at least the biggest number over buyDiv, so that buyDiv purchases, merged
   up, make one more of the biggest. The card that doubles what is bought halves that divisor too (down to buyDivMin), so
   it goes on counting when the tray has outgrown the level's own number.
   The biggest number is the one the tray held when the table began (run.buyTop), not the one it holds now. Measured
   against the tray as it stood, purchases fed on themselves: a few of them merged up doubled the biggest number, which
   doubled the next purchase, in the same table; with the cards that make purchases bigger and cheaper a run bought forty
   numbers a table and cleared four tables in ten with a single basket. So what a purchase is worth is settled once a
   table, and the divisors are 32 and 16 where they were 16, 8 and 4.
   (The joy mode has its own prices and its own way with a full tray.) */
function buyDiv() { return Math.max(ECON.buyDivMin, ECON.buyDiv / Math.pow(2, run.m.tier)); }
function buyTop() { return ECON.buyLock && run.buyTop > 0 ? run.buyTop : topTile(); }
function buyVal() {
  const b = baseVal();
  if (!ECON.buyDiv || run.mode !== 'normal' || S.demo) return b;
  const u = unit(run.level), k = Math.floor(Math.log2(buyTop() / buyDiv() / u) + 1e-9);
  return Math.max(b, u * Math.pow(2, Math.max(0, k)));
}
function buyBase() { return Math.max(1, Math.ceil((joy() ? ECON.jC0 * unit(run.level) : lvCash() * ECON.costK) * run.m.cost)); }
function joyRatio() { return Math.pow(Math.max(8, (lvCash() * ECON.jTop) / (ECON.jC0 * unit(run.level))), 1 / ECON.jRungs); }
/* what the first n numbers of joy level L cost: the measure of a money prize there */
function joyLadderCash(L, n) {
  const base = Math.max(1, Math.ceil(ECON.jC0 * unit(L) * run.m.cost)), r = Math.pow(Math.max(8, (targetFor(L) * ECON.jTop) / (ECON.jC0 * unit(L))), 1 / ECON.jRungs);
  let s = 0;
  for (let i = 0; i < n; i++) s += Math.max(1, Math.ceil(base * Math.pow(r, i)));
  return s;
}
function buyCost() { return Math.max(1, Math.ceil(buyBase() * Math.pow(joy() ? joyRatio() : ECON.costR, run.buys))); }
/* 0 cannot · 1 into a free slot · 2 tray full, the new number fuses straight into an equal one
   · 3 (joy only) tray full, two equal numbers already there are merged to make room · 4 (joy only) poured into the smallest
   · 5 (timed modes) tray full, the new number takes the place of a smaller one, which is sold */
function buyMode() {
  if (freeSlot() >= 0) return 1;
  const v = buyVal(), jm = joy();
  for (let i = 0; i < run.slots; i++) { const t = run.tiles[i]; if (t && t.v === v && (t.st === 'ready' || jm)) return 2; }
  if (!jm) return swapSlot(v) >= 0 ? 5 : 0;
  return pairAny() ? 3 : 4;
}
/* the smallest plain number waiting in the tray, if a new number would be bigger than it (a special ball is never
   given up this way: a card put it there) */
function swapSlot(v) {
  let bi = -1;
  for (let i = 0; i < run.slots; i++) { const t = run.tiles[i]; if (t && t.st === 'ready' && t.type === 'norm' && t.v < v && (bi < 0 || t.v < run.tiles[bi].v)) bi = i; }
  return bi;
}
/* the two smallest equal numbers in the tray, whatever they are doing. Two special balls are never a pair here:
   folding them would cost the player one of the balls a card gave them, and nobody asked */
function pairAny() {
  let best = null;
  for (let i = 0; i < run.slots; i++) for (let j = i + 1; j < run.slots; j++) {
    const a = run.tiles[i], b = run.tiles[j];
    if (a && b && a.v === b.v && (a.type === 'norm' || b.type === 'norm') && (!best || a.v < run.tiles[best[0]].v)) best = [i, j];
  }
  return best;
}
function smallestTile() {
  let bi = -1;
  for (let i = 0; i < run.slots; i++) { const t = run.tiles[i]; if (t && (bi < 0 || t.v < run.tiles[bi].v)) bi = i; }
  return bi;
}
/* add a number to a tile and to the ball that carries it */
function pourInto(i, v) {
  const t = run.tiles[i];
  if (!t) return;
  t.v += v; t.pop = 1; trayBurst(i);
  const b = ballOf(t);
  if (b) { b.v += v; b.base += v; b.pop = 1; popup(b.x, b.y - 22, '+' + fmt(v), SUN, 14, 0.8); ring(b.x, b.y, 6, 34, 0.3, SUN, 3); }
}
function ballOf(t) { for (const b of balls) if (!b.dead && !b.clone && b.tile === t.id) return b; return null; }
function canBuy() { return run.money >= buyCost() && buyMode() > 0; }
function doBuy() {
  const mode = buyMode(), cost = buyCost();
  if (bonus()) { Sfx.deny(); S.buyShake = 1; setHint('Bàn thưởng không mua bán: cứ để bóng tự kiếm', 1.6, true); return false; }
  if (!mode || run.money < cost || S.screen !== 'play') {
    Sfx.deny(); S.buyShake = 1;
    if (!mode && S.screen === 'play') setHint(hasPair() ? 'Khay đầy: kéo hai số giống nhau vào nhau để gộp' : 'Khay đầy: kéo một số vào nút mua để bán, rồi mua số mới', 2.4, balls.length > 0);
    return false;
  }
  run.money -= cost; run.buys++; run.tut.bought = true;
  bump('buys');
  if (live() && !(S.prof.tut.buy > 0)) say(joy() ? 'Bóng mới tự vào sân. Càng nhiều bóng, số tăng càng nhanh' : 'Số mới đã vào khay. Mỗi số là một quả bóng: chạm để thả', 3.2, balls.length > 0);
  learnt('buy');
  const v = buyVal(), jm = joy();
  if (mode === 1) addTile(v);
  else if (mode === 2) {
    for (let i = 0; i < run.slots; i++) {
      const t = run.tiles[i];
      if (!t || t.v !== v || !(t.st === 'ready' || jm)) continue;
      if (jm) pourInto(i, v); else { t.v *= 2; t.pop = 1; trayBurst(i); }
      if (t.v === 2048) award('n2048');
      break;
    }
  } else if (mode === 3) {
    /* fold the second of the pair into the first: on the table the two balls become one that carries both numbers */
    const pr = pairAny();
    /* keep the one that is already out on the table */
    if (!ballOf(run.tiles[pr[0]]) && ballOf(run.tiles[pr[1]])) pr.reverse();
    const keep = run.tiles[pr[0]], gone = run.tiles[pr[1]];
    const bk = ballOf(keep), bg = ballOf(gone);
    keep.v *= 2; keep.pop = 1; keep.type = fxJoin(keep.type, gone.type);
    if (bk && bg) {
      bolt(bg.x, bg.y, bk.x, bk.y); ring(bk.x, bk.y, 8, 46, 0.35, SUN, 4);
      bk.v += bg.v; bk.base += bg.base; bk.type = keep.type; bk.pop = 1; bg.dead = true;
    } else {
      if (bg) bg.dead = true;
      if (bk) { bk.v += gone.v; bk.base += gone.v; bk.pop = 1; }
    }
    for (let i = pend.length - 1; i >= 0; i--) if (pend[i].tile === gone) pend.splice(i, 1);
    run.tiles[pr[1]] = null; trayBurst(pr[0]); Sfx.merge(3);
    addTile(v);
    bump('merges');
    if (keep.v >= v * 32) award('tile32');
    if (keep.v >= v * 1024) award('tile1k');
    if (keep.v === 2048) award('n2048');
    if (keep.v / v > run.maxFold) run.maxFold = keep.v / v;
    if (live() && !S.prof.tut.fold) { learnt('fold'); say('Khay đầy: hai số giống nhau tự gộp lại, bóng mới vào sân', 3.2, true); }
  } else if (mode === 5) {
    const i = swapSlot(v), old = run.tiles[i];
    run.money += sellValue(old); run.tiles[i] = null; trayBurst(i);
    addTile(v);
    if (live() && !(S.prof.tut.swap >= 1)) { learnt('swap'); say('Khay đầy: số mới thế chỗ số nhỏ nhất, số đó được bán đi', 3.6, balls.length > 0); }
  } else pourInto(smallestTile(), v);
  /* the first purchase that is bigger than the level's own number says why */
  if (live() && mode !== 5 && !jm && v > baseVal() && !(S.prof.tut.buyBig >= 1)) { learnt('buyBig'); say('Số mua mới lớn theo khay: bằng 1/' + buyDiv() + ' số to nhất trong khay lúc màn bắt đầu', 5, balls.length > 0); }
  Sfx.buy();
  return true;
}
function canMerge(a, b) { return !!a && !!b && a !== b && a.v === b.v && a.st === 'ready' && b.st === 'ready'; }
function doMerge(i, j) {
  const a = run.tiles[i], b = run.tiles[j];
  if (!canMerge(a, b)) return false;
  /* two special numbers: the new one carries the effects of both (an effect they both had counts once) */
  const mixed = a.type !== 'norm' && b.type !== 'norm', was = b.type;
  b.v *= 2; b.type = fxJoin(b.type, a.type);
  b.pop = 1; run.tiles[i] = null; run.tut.merged = true;
  bump('merges');
  if (mixed && live()) {
    const g = trayGeom(), r = slotRect(j, g);
    popup(clamp(r.x + r.w / 2, 70, FW - 70), FH - 22, b.type === was ? 'ĐÃ CÓ ' + fxName(a.type).replace(/^BÓNG /, '') : fxName(b.type), SKIN[fxMain(b.type)].f, 14, 1.5);
    if (b.type !== was && !(S.prof.tut.mix >= 1)) { learnt('mix'); say('Hai bóng đặc biệt gộp lại: quả mới mang hiệu ứng của cả hai, mỗi màu một hiệu ứng', 5.5, balls.length > 0); }
  }
  if (b.v >= baseVal() * 32) award('tile32');
  if (b.v >= baseVal() * 1024) award('tile1k');
  if (b.v === 2048) award('n2048');
  if (b.v / baseVal() > run.maxFold) run.maxFold = b.v / baseVal();
  if (live() && !(S.prof.tut.merge > 0)) say('Gộp xong: quả ' + fmtS(b.v) + ' xuất phát lớn hơn, vào rổ được nhiều tiền hơn', 3.6, balls.length > 0);
  learnt('merge');
  trayBurst(j);
  Sfx.merge(Math.round(Math.log2(b.v / unit(run.level))) + 1);
  return true;
}
function sellValue(t) { return Math.max(1, Math.floor(buyBase() * 0.25 * clamp(t.v / buyVal(), 0.25, 8))); }
function doSell(i) {
  const t = run.tiles[i];
  if (!t || t.st === 'play' || S.screen !== 'play' || bonus()) return false;
  run.money += sellValue(t); run.tiles[i] = null;
  learnt('sell');
  Sfx.buy();
  return true;
}
function trayBurst(i) {
  if (!S.fxOn) return;
  const r = slotRect(i, trayGeom());
  spark(r.x + r.w / 2, r.y + r.h / 2 - HUD_H, SUN, 12, 240, 0.45);
  ring(r.x + r.w / 2, r.y + r.h / 2 - HUD_H, 8, 40, 0.3, PAPER, 4);
}

/* ---------- balls ---------- */
function newBall(tile, v, type) {
  const ty = tile ? tile.type : type || 'norm';
  return {
    id: ballSeq++, x: 0, y: 0, vx: 0, vy: 0, r: BALL_R, v: tile ? tile.v : v, type: ty, tile: tile ? tile.id : 0, clone: !tile,
    rot: 0, pop: 0, age: 0, hits: 0, launch: true, noFlip: true, saveT: 3.2, ghost: fxHas(ty, 'ghost') ? run.m.ghost : 0, dunkCd: 0, dunks: 0, bombN: 0,
    trail: [], flight: 0, cannon: 0, held: null, stuckT: 0, ax: 0, ay: 0, dead: false,
    base: tile ? tile.v : v, tier: 0, clashCd: 0, portCd: 0, life: 0,
  };
}
function shoot(b) {
  b.x = FW / 2 + rnd(-5, 5); b.y = FH - 4; b.vx = rnd(-110, 110); b.vy = -rnd(1070, 1110);
  b.launch = true; b.noFlip = true; b.lob = 0; b.trail.length = 0;
}
function launchTile(i) {
  const t = run.tiles[i];
  if (!t || S.screen !== 'play' || (bonus() && lvl.bonus.done)) return false;
  if (t.st !== 'ready') { t.shk = 1; if (!bonus()) Sfx.deny(); return false; }
  if ((!soft() && inPlay() >= run.m.maxBalls) || balls.length + pend.length >= ballCap()) {
    t.shk = 1; Sfx.deny();
    if (!soft()) setHint('Tối đa ' + run.m.maxBalls + ' bóng cùng lúc', 1.4, true);
    return false;
  }
  t.st = 'play'; run.launches++; run.tut.launched = true; S.idleT = 0; run.clockOn = true;
  if (inPlay() >= 1) run.tut.multi = true;
  const r = slotRect(i, trayGeom());
  pend.push({ tile: t, t: 0, dur: 0.16, x: r.x + r.w / 2, y: r.y + r.h / 2 });
  Sfx.launch();
  return true;
}
function spawnBall(t) {
  const b = newBall(t);
  shoot(b); balls.push(b);
  spark(b.x, FH - 12, PAPER, 8, 260, 0.35);
  if (t.type !== 'norm') popup(FW / 2, FH - 76, fxName(t.type), SKIN[fxMain(t.type)].f, 15, 1.1);
  if (fxHas(t.type, 'twin')) {
    /* one brother, or more with the card that goes with this ball (a brother is a plain twin: see ECON.fxTwin) */
    for (let i = 0; i < run.m.twin && balls.length < ballCap(); i++) {
      const c = newBall(null, b.v, ECON.fxTwin ? t.type : 'twin');
      shoot(c); c.vx = i ? rnd(-160, 160) : -b.vx; c.saveT = 0; c.base = b.base; balls.push(c);
    }
  }
  return b;
}

function gainAdd(b, amt, x, y, small, quiet, mul) {
  if (bonus()) {
    /* a bonus table: every touch is worth a share of the ball itself, the same for every build (a piece that would add
       twice as much gives about 1.4 times the share). Small touches come many to a second there: not each one is written out */
    amt = Math.ceil(b.v * BON.pct * Math.sqrt(amt / addBase()) - 1e-9);
    b.v += amt; b.pop = 1;
    if (!quiet && !(small && Math.random() < 0.7)) popup(x, y, '+' + fmt(amt), small ? PAPER : SUN, small ? 11 : 14, 0.6);
    return amt;
  }
  const k = comboK() * feverK();
  /* joy: balls live for the whole level, so a flat "+1" would soon be invisible; every touch is worth a share of the ball
     too. The share grows with the square root of everything that strengthens a "+", so stacking cards speeds a ball up
     without making a level last only seconds */
  const share = joy() ? b.v * ECON.jPct * Math.sqrt((amt / unit(run.level)) * k) : 0;
  amt = Math.ceil((amt * k + share) * (mul || 1) - 1e-9);
  b.v += amt; b.pop = 1;
  if (!quiet) popup(x, y, '+' + fmt(amt), small ? PAPER : SUN, small ? 11 : 14, 0.7);
  return amt;
}
/* a ball that has grown 10, 100, 1000... times past its starting number gets a bigger, hotter look */
function tierUp(b, tr) {
  b.tier = tr;
  if (b.launch || S.screen !== 'play') return;
  const k = Math.min(tr, 6);
  ring(b.x, b.y, 10, 44 + k * 6, 0.4, tr >= 3 ? PUNCH : SUN, 4);
  /* only the first ball to get this far in the level is announced, or the table would be all announcements */
  if (tr <= lvl.maxTier) return;
  lvl.maxTier = tr;
  popup(b.x, b.y - 30, 'GẤP ' + fmt(Math.pow(10, tr)), tr >= 3 ? PUNCH : SUN, 15 + Math.min(tr, 4) * 2, 1.1, 1);
  if (joy() && !bonus()) { if (tr >= 3) award('x1k'); if (tr >= 6) award('x1m'); if (tr >= 9) award('x1b'); if (tr >= 12) award('x1t'); if (tr >= 15) award('x1qa'); }
  if (bonus()) { if (tr >= 4) award('bonusX10k'); if (tr >= 6) award('bonusX1m'); }
  spark(b.x, b.y, SUN, 8 + k * 3, 300, 0.5);
  Sfx.tier(tr);
}
function gainMul(b, m, x, y) {
  b.v = Math.ceil(b.v * m - 1e-9); b.pop = 1;
  popup(x, y, '×' + trimNum(m), MINT, 16, 0.85);
}
function comboHit(w) {
  run.combo++; run.comboT = 1.6;
  /* a bonus table rattles by itself: its combos are a show, not a record, and they do not feed the fever */
  if (bonus()) return;
  if (run.combo > run.maxCombo) {
    run.maxCombo = run.combo;
    if (!joy()) { if (run.combo === 30) award('combo30'); else if (run.combo === 80) award('combo80'); }
  }
  if (run.feverT <= 0 && !S.demo && S.screen === 'play' && !arena()) {
    run.fever += w;
    if (run.fever >= run.feverNeed) startFever();
  }
}
function startFever() {
  run.feverT = run.m.feverDur; run.fever = run.feverNeed; run.fevers++;
  bump('fevers');
  lvl.fevers = (lvl.fevers || 0) + 1;
  if (run.mode === 'normal' && !bonus() && lvl.fevers >= 5) award('fever5');
  run.feverNeed = joy() ? Math.min(320, run.feverNeed + 25) : Math.min(150, run.feverNeed + 12);
  banner('FEVER ×' + run.m.feverMul, 'Bumper và rổ nhân ' + run.m.feverMul + ' trong ' + run.m.feverDur + ' giây', 1.5);
  flash(PUNCH, 0.45); Sfx.fever();
}

const MILES = [[1e3, 'NGHÌN ĐÔ ĐẦU TIÊN'], [1e6, 'TRIỆU PHÚ'], [1e9, 'TỶ PHÚ']];
function bank(amount, x, y) {
  amount = Math.floor(amount);
  if (!(amount > 0)) return 0;
  if (arena()) return arenaPay(amount, x, y, true);
  /* a bonus table pays into its vault, not into the pocket: what the vault is worth is settled when the table ends */
  if (bonus()) return bonusBank(amount, x, y);
  pocket(amount, x, y, true);
  /* on a boss level money is only money: the level is cleared by the boss's health, which bossHurt keeps in run.earned */
  if (S.screen === 'play' && !bossLv()) {
    run.earned += amount;
    if (run.earned >= run.target) levelClear();
  }
  return amount;
}
/* money into the pocket and onto the run's total, with the coins and the milestones that go with it */
function pocket(amount, x, y, show) {
  run.money += amount; run.total += amount;
  if (show) coinsFx(x, y, amount);
  if (!S.demo) {
    while (run.mile < MILES.length && run.total >= MILES[run.mile][0]) {
      banner(MILES[run.mile][1], 'Tổng thu nhập vượt $' + fmt(MILES[run.mile][0]), 2.2);
      confetti(60); Sfx.clear(); run.mile++;
    }
    onMoney();
  }
}

function doDunk(b, h) {
  if (HEAT.on) heatShot(b, 'dunk');
  b.dunkCd = 0.45; b.dunks++; run.dunks++; run.tut.dunked = true;
  if (b.fed > 0 && lvl.t - b.fed < 1.6) run.fedDunks = (run.fedDunks || 0) + 1;
  b.fed = 0;
  let pay = b.v * run.m.hoopMul * feverK();
  let tag = '';
  if (fxHas(b.type, 'gold')) { pay *= run.m.gold; tag = 'VÀNG ×' + run.m.gold; }
  if (b.cannon > 0) { pay *= 1.5; b.cannon = 0; tag = 'ĐẠI BÁC ×1.5'; }
  pay = Math.floor(pay);
  /* the cú chốt: the crowned ball going in when its number covered everything the level still needed */
  const bon = bonus();
  const clutch = !bon && S.screen === 'play' && lvl.clutchT > 0.3 && b.id === lvl.lead && pay >= run.target - run.earned;
  bump('dunks'); if (!bon) peak('maxDunk', pay);
  if (tag.charAt(0) === 'Đ') bump('cannons');
  if (!soft()) {
    if (b.dunks >= 10) award('rally10');
    if (run.level >= 5 && pay >= run.target * 0.5) award('bigdunk');
  }
  b.vx *= 0.3; b.vy = clamp(b.vy * 0.4, 90, 260);
  h.stv = 10; h.flash = 1;
  const x = h.bx + h.dir * h.w * 0.5, y = h.y;
  /* (a bonus table's numbers are far past any target: there a basket is a small event among many) */
  const frac = bon ? 0.1 : Math.min(1, pay / run.target);
  if (pay > run.bestDunk && !bon) run.bestDunk = pay;
  popup(x + h.dir * 14, y - 30, '+$' + fmt(pay), SUN, 18 + 14 * Math.min(1, frac * 4), 1.25, 1);
  if (tag) popup(x + h.dir * 14, y - 56, tag, PAPER, 12, 1.1);
  if (clutch) { popup(x + h.dir * 14, y - 84, 'CÚ CHỐT!', PUNCH, 24, 1.6, 1); bump('clutch'); run.clutches = (run.clutches || 0) + 1; }
  ring(x, y + 8, 10, 46 + 30 * frac, 0.35, PAPER, 5);
  spark(x, y + 10, SUN, 10 + Math.round(10 * frac), 320, 0.55);
  shake(3 + 7 * Math.min(1, frac * 3));
  Sfx.dunk(frac > 0.15);
  if (frac > 0.2) slowmo(0.3, 0.28);
  comboHit(4);
  /* every basket also makes the ball itself bigger, so a long rally snowballs */
  b.v = Math.ceil(b.v * (1 + run.m.dunkGrow) - 1e-9); b.pop = 1;
  bank(pay, x, y);
}

function drainBall(b) {
  if (b.dead) return;
  if (HEAT.on) { heatShot(b, 'drain'); heatPass(b); }
  if (soft()) { shoot(b); return; }
  if (b.ghost > 0) {
    b.ghost--; b.x = rnd(150, 270); b.y = 64; b.vx = rnd(-60, 60); b.vy = 40;
    b.launch = false; b.noFlip = false; b.trail.length = 0;
    ring(b.x, b.y, 8, 50, 0.4, PAPER, 4); popup(b.x, b.y + 36, 'HỒI SINH', PAPER, 15, 1); Sfx.save();
    return;
  }
  if (b.saveT > 0 && !b.clone) {
    b.saveT = 0; shoot(b);
    popup(FW / 2, FH - 64, 'CỨU BÓNG', MINT, 16, 1); Sfx.save();
    return;
  }
  b.dead = true; run.drains++; run.ageSum += b.age;
  shake(4); Sfx.drain();
  if (arena()) arenaLost(b);
  spark(clamp(b.x, FL.lx, FL.rx), FH - 8, SKIN[fxMain(b.type)].f, 10, 260, 0.5);
  if (run.m.insure > 0) {
    const pay = Math.floor(b.v * run.m.insure);
    if (pay > 0) { popup(FW / 2, FH - 52, 'BẢO HIỂM +$' + fmt(pay), MINT, 14, 1.1); bank(pay, FW / 2, FH - 40); }
  }
  const t = b.clone ? null : tileById(b.tile);
  if (t && t.st === 'play') { t.st = 'cool'; t.coolMax = COOL_T * run.m.coolK; t.cool = t.coolMax; t.shk = 1; }
}

/* ---------- level end, time up, upgrade ---------- */
function levelClear() {
  S.screen = 'clear'; S.clearT = 0; S.clearStage = 0;
  lvl.clearTime = timed() ? run.timeMax - run.timeLeft : run.time - lvl.t0;
  lvl.clutchT = 0; S.coach = null;
  bump('clears'); ballSave(); if (!joy()) peak('maxCombo', run.maxCombo);
  if (run.mode === 'normal' && !bossLv()) {
    /* levels in a row, from the eighth on, cleared without a ball lost; and a level won by one ball alone */
    run.cleanRow = run.level >= 8 && run.drains === lvl.drain0 ? (run.cleanRow || 0) + 1 : 0;
    if (run.cleanRow >= 1) award('nodrain');
    if (run.cleanRow >= 3) award('nodrain3');
    if (run.level >= 10 && run.launches - lvl.launch0 === 1) award('oneball');
  }
  if (lvl.revived) { award('comeback'); run.revWon = (run.revWon || 0) + 1; }
  if (story()) storyCleared();
  if (timed() && run.level >= 12 && run.timeLeft >= run.timeMax / 2) award('fast');
  /* (a boss level is cleared by lvBossDown, which has made its own noise) */
  if (bossLv()) return;
  slowmo(0.3, 0.6); flash(PAPER, 0.5); shake(8);
  banner('QUA MÀN ' + run.level, joy() ? 'Bóng lớn nhất màn này: ' + fmt(lvl.maxV) : 'Đạt chỉ tiêu $' + fmt(run.target), 2.6);
  confetti(70); Sfx.clear();
}
/* pay out every ball still on the table at k times its number, then clear the table */
function cashOut(k) {
  for (const b of balls) {
    if (b.dead) continue;
    if (b.held) { b.held.hold = null; b.held = null; }
    const pay = Math.floor(b.v * k);
    popup(b.x, b.y - 18, '+$' + fmt(pay), SUN, 15, 1);
    spark(b.x, b.y, SKIN[fxMain(b.type)].f, 10, 300, 0.5); ring(b.x, b.y, 6, 40, 0.3, PAPER, 3);
    b.dead = true;
    bank(pay, b.x, b.y);
  }
  balls.length = 0; pend.length = 0;
  for (const t of run.tiles) if (t && t.st !== 'ready') { t.st = 'ready'; t.cool = 0; }
}
function updateClear(rdt) {
  S.clearT += rdt;
  if (S.clearStage === 0 && S.clearT > 0.6) {
    S.clearStage = 1; S.ts = 1; S.slowT = 0; S.bonusT = 0.35;
    cashOut(1);
  } else if (S.clearStage === 1) {
    S.bonusT -= rdt;
    if (S.bonusT <= 0) {
      if (timed() && run.timeLeft > 0.5) {
        const pay = Math.max(1, Math.floor(lvCash() * ECON.timeBonus * (run.timeLeft / run.timeMax) * run.m.bonus));
        popup(FW / 2, 318, 'CÒN ' + Math.ceil(run.timeLeft) + ' GIÂY +$' + fmt(pay), SUN, 19, 1.5, 1);
        bank(pay, FW / 2, -30); Sfx.bonus();
      }
      S.clearStage = 2; S.endT = 1.1;
    }
  } else if (S.clearStage === 2) {
    S.endT -= rdt;
    if (S.endT <= 0) { S.clearStage = 3; if (story() && bossLv()) storyBossDown(); else openUpgrade(); }
  }
}
/* the buzzer: balls still up pay half their number, and that last payout can still clear the level */
function timeUp() {
  run.timeLeft = 0; run.clockOn = false;
  Sfx.buzzer(); shake(6); flash(PUNCH, 0.35);
  /* (remembered, for the extra period there may be) */
  lvl.left = [];
  for (const b of balls) if (!b.dead && !b.clone && b.tile) lvl.left.push({ id: b.tile, v: b.v });
  /* against a boss the balls still up land one last blow of half their number instead of paying it */
  if (bossLv()) lvBossBuzzer(); else cashOut(0.5);
  if (S.screen === 'clear') { banner('BUZZER BEATER', bossLv() ? 'Hạ trùm đúng lúc còi vang' : 'Qua màn đúng lúc còi vang', 2.6); award('buzzer'); if (bossLv()) award('bossBuzz'); return; }
  failLevel();
}
/* whoever beat a boss picks from better cards */
function offerRare() { return staged() && isBossLevel(run.level); }
function openUpgrade() {
  S.screen = 'upgrade'; S.rerollN = 0; S.offer = rollOffer(3, offerRare());
  /* a run long enough to have taken every card there is gets money for the card it cannot choose, and goes on */
  if (!S.offer.length) {
    const gift = buyBase() * 3;
    S.offer = null; run.money += gift;
    if (bonusAfter(run.level)) startBonus(); else startLevel(run.level + 1);
    /* (said after the next table is laid, or the table's own banner would take its place) */
    banner('HẾT THẺ', 'Không còn thẻ nào để chọn: nhận $' + fmt(gift) + ' thay cho thẻ', 2.6);
    return;
  }
  if (run.total > S.best.total && !S.sim && !joy() && !story()) S.best.total = run.total;
  if (live()) { hsUpsert(); saveBest(); }
  /* (the story remembers that this table is won, so a player who leaves now comes back to its cards) */
  if (story()) storyAutoSave();
  uiShow('up');
}
function chooseUpgrade(i) {
  const u = S.offer && S.offer[i];
  if (!u || S.screen !== 'upgrade') return;
  applyUp(u); Sfx.card();
  onCard();
  S.offer = null; uiHide();
  /* the story's card for a new try at a chapter: the chapter begins again with it */
  if (story() && run.story.boost) { storyBoosted(); return; }
  /* after every few levels a bonus table comes first; it starts the next level itself when it is over */
  if (bonusAfter(run.level)) startBonus(); else startLevel(run.level + 1);
}
function rerollCost() { return Math.ceil(targetFor(run.level + 1) * 0.06 * Math.pow(2, S.rerollN)); }
function doReroll() {
  const c = rerollCost();
  if (run.money < c || S.screen !== 'upgrade') { Sfx.deny(); return false; }
  run.money -= c; S.rerollN++; S.offer = rollOffer(3, offerRare());
  Sfx.ui(); uiShow('up');
  return true;
}
function failLevel() {
  Sfx.fail();
  if (run.revives > 0) { S.screen = 'revive'; uiShow('revive'); } else gameOver();
}
function doRevive() {
  if (S.screen !== 'revive' || run.revives <= 0) return;
  run.revives--; run.usedRevive = true; lvl.revived = true; run.revN = (run.revN || 0) + 1;
  run.timeLeft = ECON.reviveT; run.clockOn = false; run.lastSec = -1;
  S.screen = 'play'; uiHide();
  /* The balls that were up when the buzzer went come back at once, each with a share of the number it had reached.
     A level's money is made late, by balls that have been growing for a while: an extra period that started every ball
     from its tray number again was thirty seconds of the weakest part of a level. Measured with bots: they come to the
     buzzer about 35% short of the target, and such a period made 16% of a target and saved one level in three. With
     the balls back at half their number it makes 22%, with 45 seconds instead of 30 it makes 21%, with both 27%, and
     it saves more than half */
  let back = 0;
  if (ECON.reviveKeep > 0) {
    for (const q of lvl.left || []) {
      const t = tileById(q.id);
      if (!t || t.st !== 'ready' || inPlay() >= run.m.maxBalls) continue;
      t.st = 'play';
      const b = spawnBall(t);
      b.v = Math.max(b.v, Math.floor(q.v * ECON.reviveKeep));
      back++;
    }
    if (back) run.clockOn = true;
  }
  lvl.left = null;
  banner('HIỆP PHỤ', back ? 'Thêm ' + ECON.reviveT + ' giây · bóng trở lại với ' + Math.round(ECON.reviveKeep * 100) + '% số lúc còi vang' : 'Thêm ' + ECON.reviveT + ' giây cho màn này', back ? 2.4 : 1.8); Sfx.save();
}
function gameOver() {
  S.screen = 'over'; S.coach = null;
  if (story()) { storyFail(); uiShow('over'); return; }
  if (!S.sim) { if (run.total > S.best.total) S.best.total = run.total; ballSave(); peak('maxCombo', run.maxCombo); run.rank = hsUpsert(); saveBest(); }
  uiShow('over');
}

/* ---------- the ball to watch ---------- */
/* what a ball would pay if it went in right now */
function payOf(b) {
  /* Đấu Trùm: what the ball's next touch on the boss takes off him, a whole flurry of it */
  if (arena()) return Math.floor(b.v * dmgK() * feverK() * streakK()) * flurryN();
  if (lvl.boss) return Math.floor(b.v * dmgK() * feverK() * streakK() * (fxHas(b.type, 'gold') ? run.m.gold : 1)) * flurryN();
  return Math.floor(b.v * run.m.hoopMul * feverK() * (fxHas(b.type, 'gold') ? run.m.gold : 1));
}
/* Finds the ball whose next basket is worth the most. The target bar shows that amount as a pale stretch ahead of what is
   banked, and when it reaches the end of the bar the level hangs on one shot: ball and hoops light up (the cú chốt) */
function scanLead(dt) {
  let lead = null, pay = 0;
  for (let i = 0; i < balls.length; i++) {
    const b = balls[i];
    if (b.dead) continue;
    const p = payOf(b);
    if (p > pay) { pay = p; lead = b; }
  }
  lvl.lead = lead ? lead.id : 0; lvl.leadPay = pay;
  const need = run.target - run.earned;
  if (lead && S.screen === 'play' && !S.demo && !bonus() && need > 0 && pay >= need) {
    if (lvl.clutchT <= 0 && !lvl.clutchSaid && !lead.launch) {
      lvl.clutchSaid = true;
      popup(lead.x, lead.y - 34, lvl.boss ? 'MỘT CÚ NỮA LÀ HẠ' : 'VÀO RỔ LÀ QUA MÀN', SUN, 15, 1.5, 1);
      ring(lead.x, lead.y, 10, 70, 0.5, SUN, 5);
      Sfx.clutch();
      if (!lvl.boss && live() && !(S.prof.tut.clutch >= 2)) { learnt('clutch'); say('Quả đội vương miện đã lớn hơn số tiền còn thiếu: vào rổ là qua màn', 3.4, true); }
    }
    lvl.clutchT += dt;
  } else lvl.clutchT = 0;
}

/* ---------- per-frame game update ---------- */
/* The flippers on automatic, wherever a player gets them (the joy mode, a bonus table, the auto-flipper card, Đấu Trùm
   on AUTO): they do not miss on purpose, they swing as the ball arrives, they are ready again at once, they let a slow
   ball roll out to where a flipper throws hard, and they close the gap together for a ball coming down the middle.
   Measured with test/autoflip.cjs: the older, looser set that everything but Đấu Trùm used let 15 to 21 balls in a
   hundred get past (7 lost a minute with the card); this one lets 1 to 3 past. */
const AUTO_SK = { react: 1, delay: 0.012, cd: 0.05, roll: 0.42, mid: 1 }, DEMO_SK = { react: 1, delay: 0.02 };
/* Đấu Trùm: a lost ball costs everything it had grown to, so its automatic flippers are not allowed the off moments the
   others have. They react every time, are ready again at once for the next ball, wait for a rolling ball to reach the
   strong part of the flipper, and swing both tips at a ball that comes straight down the middle */
const ARENA_SK = AUTO_SK;
/* the joy mode has a floor that throws every ball back up, so there the flippers need not wait for the hard throw: they
   flip a ball as soon as it is on them, which keeps that mode as quick as it was */
const JOY_SK = { react: 1, delay: 0.012, cd: 0.05, mid: 1 };
function updateGame(dt, rdt) {
  for (let i = pend.length - 1; i >= 0; i--) {
    const p = pend[i];
    p.t += dt;
    if (p.t >= p.dur) { pend.splice(i, 1); spawnBall(p.tile); }
  }
  for (const t of run.tiles) {
    if (!t) continue;
    if (t.pop > 0) t.pop = Math.max(0, t.pop - rdt * 3.5);
    if (t.shk > 0) t.shk = Math.max(0, t.shk - rdt * 3.5);
    if (t.st === 'cool') { t.cool -= dt; if (t.cool <= 0) { t.st = 'ready'; t.pop = 1; } }
  }
  if (run.comboT > 0) { run.comboT -= dt; if (run.comboT <= 0) run.combo = 0; }
  if (run.feverT > 0) { run.feverT -= dt; if (run.feverT <= 0) { run.feverT = 0; run.fever = 0; } }
  if (lvl.netCd > 0) lvl.netCd -= dt;

  for (const b of balls) {
    if (b.pop > 0) b.pop = Math.max(0, b.pop - rdt * 5);
    if (S.fxOn) {
      b.trail.push(b.x, b.y);
      if (b.trail.length > 18) b.trail.splice(0, 2);
      ballFx(b, rdt);
    }
    if (b.v > lvl.maxV) lvl.maxV = b.v;
    /* the biggest ball of the run (a bonus table's numbers are a show and are left out) */
    if (b.v > run.maxBall && !bonus()) { run.maxBall = b.v; if (!(b.v < run.ballNext)) onBall(b.v); }
    if (!bonus() && b.base > 0 && b.v > b.base * run.maxGrow) { run.maxGrow = b.v / b.base; if (run.mode === 'normal' && run.maxGrow >= 100) { award('nx100'); if (run.maxGrow >= 1000) award('nx1k'); } }
    if ((soft() || arena()) && b.v >= b.base * 10) { const tr = Math.min(60, Math.floor(Math.log10(b.v / b.base) + 1e-9)); if (tr > b.tier) tierUp(b, tr); }
    if (b.held) continue;
    if (Math.abs(b.x - b.ax) + Math.abs(b.y - b.ay) > 8) { b.ax = b.x; b.ay = b.y; b.stuckT = 0; }
    else {
      b.stuckT += dt;
      const cradle = b.y > FL.y - 80 && (flips[0].down || flips[1].down);
      if (b.stuckT > (cradle ? 6 : 1.8)) { b.vx += rnd(-240, 240); b.vy -= rnd(280, 440); b.stuckT = 0; run.nudges++; }
    }
  }

  scanLead(dt);
  if (live()) {
    S.prof.st.time = (S.prof.st.time || 0) + dt;
    if (joy() && !bonus() && balls.length >= 8) { award('crowd'); if (balls.length >= 12) award('crowd12'); }
    if (run.mode === 'normal' && !bonus() && balls.length >= 6) award('ncrowd6');
    if (S.prof.st.time >= 18000) { award('time5h'); if (S.prof.st.time >= 72000) award('time20h'); }
    if (!arena() && !(S.prof.ach.quads && S.prof.ach.fullhouse)) trayFeats();
  }
  /* (on a bonus table the flippers play themselves for everybody; a finger can still work them as well) */
  /* (flippers that are on automatic play the same whoever is watching: a test bot's own skill only stands in for a hand) */
  const sk = S.demo ? DEMO_SK : run.m.auto || bonus() || bossLv() ? S.autoSk || (joy() ? JOY_SK : AUTO_SK) : S.bot || null;
  if (sk) botThink(dt, sk);
  if (soft() || arena()) autoLaunch(dt); else if (S.demo) demoThink(dt);
  if (arena()) arenaUpdate(dt);
  else if (bonus()) bonusUpdate(dt, rdt);
  else if (lvl.boss) lvBossUpdate(dt);
  if (S.demo && run.time > 50) newRun(run.mode);
  if (S.screen === 'clear') updateClear(rdt);
  else if (S.screen === 'play' && run.clockOn && timed()) {
    run.timeLeft -= dt;
    const sec = Math.ceil(run.timeLeft);
    if (sec !== run.lastSec) {
      run.lastSec = sec;
      if (sec <= 10 && sec > 0) { Sfx.tock(sec); S.clockBump = 1; }
    }
    if (run.timeLeft <= 0) timeUp();
  }
  tutorial(rdt);
}

function botThink(dt, sk) {
  const c = Math.cos(FL.rest), s = Math.sin(FL.rest);
  for (const f of flips) {
    if (f.auto > 0) { f.auto -= dt; continue; }
    if (f.botCd > 0) { f.botCd -= dt; if (HEAT.on) f.dbgCd = run.time; continue; }
    if (f.botDelay > 0) {
      f.botDelay -= dt;
      if (f.botDelay <= 0) { f.auto = 0.13; f.botCd = sk.cd || 0.2; if (HEAT.on) f.dbgUp = run.time; }
      continue;
    }
    const dx = f.side * c * f.len, dy = s * f.len;
    let want = false;
    for (const b of balls) {
      if (b.launch || b.noFlip || b.held) continue;
      const t = ((b.x - f.px) * dx + (b.y - f.py) * dy) / (f.len * f.len);
      if (t < 0.14 || t > 1.04) continue;
      const cx = f.px + dx * t, cy = f.py + dy * t;
      if (!(b.y < cy && Math.hypot(b.x - cx, b.y - cy) < b.r + 15 && b.vy > -140)) continue;
      /* a ball that is only rolling down the flipper is left to roll until it is far enough out to be thrown hard */
      if (sk.roll && t < sk.roll && b.vx * b.vx + b.vy * b.vy < 190 * 190 && (b.vx * dx + b.vy * dy) > 0) continue;
      want = true; break;
    }
    if (want) {
      if (Math.random() < sk.react) f.botDelay = 0.001 + Math.random() * sk.delay; else { f.botCd = 0.4; if (HEAT.on) f.dbgMiss = run.time; }
    }
  }
  if (sk.mid) botMiddle();
}
/* a ball falling between the two flippers is out of reach while they rest; swung, the tips close the gap for an instant.
   The swing is started so that a flipper is level just as the ball comes past. Each flipper reaches a little beyond the
   middle, so one that is free saves a ball on its own half even while the other is busy with another ball (it used to
   take both, and with several balls up one of them was often busy) */
function botMiddle() {
  const T = FL.rest / FL.wUp, tip = FL.len * Math.cos(FL.rest), x0 = FL.lx + tip - 4, x1 = FL.rx - tip + 4;
  for (const b of balls) {
    if (b.launch || b.noFlip || b.held || b.vy < 40 || b.x < x0 || b.x > x1) continue;
    const y = b.y + b.vy * T;
    if (y < FL.y - 8 || b.y > FL.y + 12) continue;
    for (let i = 0; i < 2; i++) {
      const f = flips[i];
      if (f.auto > 0 || f.down || (i ? b.x < FW / 2 - 5 : b.x > FW / 2 + 5)) continue;
      f.auto = 0.13; f.botCd = 0.05; f.botDelay = 0;
      if (HEAT.on) f.dbgUp = run.time;
    }
  }
}
/* joy mode: every number in the tray goes onto the table by itself */
function autoLaunch(dt) {
  if (S.screen !== 'play') { S.autoT = 0; return; }
  S.autoT += dt;
  if (S.autoT < (bonus() ? 0.2 : 0.38)) return;
  let bi = -1;
  for (let i = 0; i < run.slots; i++) { const t = run.tiles[i]; if (t && t.st === 'ready' && (bi < 0 || t.v > run.tiles[bi].v)) bi = i; }
  if (bi >= 0 && launchTile(bi)) S.autoT = 0;
}
/* joy mode: a tap on the table knocks the balls near it away, a little upward */
function nudgeAt(x, y) {
  if (S.rt - S.nudgeT < 0.16) return;
  S.nudgeT = S.rt;
  let any = false;
  for (const b of balls) {
    if (b.launch || b.held || b.flight > 0) continue;
    const dx = b.x - x, dy = b.y - y, d = Math.hypot(dx, dy);
    if (d > 120) continue;
    const k = 1 - d / 120, nx = d > 1 ? dx / d : 0, ny = d > 1 ? dy / d : -1;
    b.vx += nx * 380 * k; b.vy += ny * 380 * k - 170 * k; b.stuckT = 0;
    any = true;
  }
  ring(x, y, 6, any ? 76 : 40, 0.3, PAPER, 3);
  if (any) { spark(x, y, PAPER, 6, 220, 0.3); Sfx.tap(); run.tut.nudged = true; }
}
function demoThink(dt) {
  if (balls.length + pend.length < 2) {
    S.idleT += dt;
    if (S.idleT > 0.8) {
      S.idleT = 0;
      for (let i = 0; i < run.slots; i++) { const t = run.tiles[i]; if (t && t.st === 'ready') { launchTile(i); break; } }
    }
  }
}

/* something the player has now done for real: the lesson for it can stop */
function learnt(k) { if (live()) { S.prof.tut[k] = (S.prof.tut[k] || 0) + 1; S.dirty = true; } }
/* a line that explains what just happened: it stays up for its whole time, whatever the coach would say next */
function say(text, dur, top) {
  if (!live()) return;
  S.hint = { text, t: 0, hold: dur, top: !!top };
  S.hintLock = S.rt + dur;
}
function setHint(text, hold, top) {
  if (S.hint && S.hint.text === text) { S.hint.hold = Math.max(S.hint.hold, hold || 0.25); return; }
  S.hint = { text, t: 0, hold: hold || 0.25, top: !!top };
}
/* ---------- the coach: one lesson at a time, pointed at where the finger should go ----------
   A lesson is taught until the player has done the thing a couple of times (kept in the profile, so it is not repeated
   every run). S.coach tells the renderer what to point at; the line of text goes above the table while balls are up,
   so it never hides the flippers */
function coach(kind, text, i, j, always) {
  /* a lesson the player is ignoring goes quiet after a while and tries again next level */
  const used = (lvl.cT[kind] = (lvl.cT[kind] || 0) + S.fdt);
  if (!always && used > 16) return;
  S.coach = { kind, i, j };
  setHint(text, 0.25, balls.length + pend.length > 0);
}
function tutorial(rdt) {
  S.coach = null; S.fdt = rdt;
  if (S.demo || S.sim || S.screen !== 'play') return;
  const tu = run.tut, pt = S.prof.tut, idle = balls.length === 0 && pend.length === 0;
  if (idle) S.idleT += rdt; else S.idleT = 0;
  if (arena()) { arenaTutorial(); return; }
  if (bonus()) return;
  if (S.rt < S.hintLock || (S.drag && S.drag.drag)) return;
  if (joy()) {
    if (!(pt.buy >= 2) && canBuy()) coach('buy', 'Đủ tiền rồi: bấm nút vàng để thêm bóng vào sân');
    else if (run.level === 1 && !tu.nudged && run.time > 2 && run.time < 20) setHint('Bóng tự chơi. Chạm vào sân để đẩy bóng ở gần', 0.25, true);
    return;
  }
  let first = -1, small = -1, count = 0;
  for (let i = 0; i < run.slots; i++) {
    const t = run.tiles[i];
    if (!t) continue;
    count++;
    if (t.st !== 'ready') continue;
    if (first < 0) first = i;
    if (small < 0 || t.v < run.tiles[small].v) small = i;
  }
  if (run.level === 1 && !tu.launched) { if (first >= 0) coach('tap', 'Chạm vào một số để thả bóng', first, 0, true); return; }
  if (run.level === 1 && !tu.flipped && !idle) { setHint(oneHand() ? 'Chạm vào sân để gạt cả hai tay' : 'Chạm TRÁI hoặc PHẢI màn hình để gạt', 0.25, true); return; }
  if (!(pt.buy >= 2) && canBuy()) { coach('buy', 'Đủ tiền rồi: bấm nút vàng để mua thêm 1 bóng'); return; }
  /* merging: whenever the tray is full, and in a quiet moment once there are more numbers than can be up at once */
  const full = freeSlot() < 0, pair = hasPair();
  if (pair && !(pt.merge >= 2) && (full || (idle && count > run.m.maxBalls))) {
    coach('merge', (full ? 'Khay đầy: kéo' : 'Kéo') + ' số này vào số giống nó để gộp thành ' + fmtS(run.tiles[pair[0]].v * 2), pair[0], pair[1]);
    return;
  }
  if (full && !pair && small >= 0 && !(pt.sell >= 1) && buyMode() === 0 && run.money >= buyCost()) {
    coach('sell', 'Khay đầy mà không có hai số giống nhau: kéo số nhỏ vào nút mua để bán', small);
    return;
  }
  if (!run.clockOn && idle && timed() && run.level <= 2 && S.idleT > 1.5) { setHint('Đồng hồ chỉ chạy khi bạn thả quả đầu tiên'); return; }
  if (run.level === 1 && !tu.dunked && !idle && run.time > 14) { setHint('Gạt bóng lên rổ: vào rổ là nhận tiền bằng số trên bóng', 0.25, true); return; }
  if (run.level <= 3 && !tu.multi && first >= 0 && balls.length === 1 && balls[0].age > 4) { coach('tap', 'Thả thêm đi: được ' + run.m.maxBalls + ' quả cùng lúc', first); return; }
  if (idle && first >= 0 && S.idleT > 2.5) coach('tap', 'Chạm vào một số để thả bóng', first, 0, true);
}
