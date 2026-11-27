/* ===================== levels: eight hand-laid tables, then they repeat with more on them ===================== */
const LAYOUTS = [
  { name: 'Khởi động', hoop: { side: 1, y: 352 }, objs: [
    ['add', 128, 172], ['add', 292, 150], ['add', 210, 240], ['mul', 108, 306],
    ['peg', 60, 238], ['peg', 250, 334], ['peg', 176, 372]] },
  { name: 'Rừng chốt', hoop: { side: 1, y: 356 }, objs: [
    ['peg', 78, 112], ['peg', 144, 112], ['peg', 210, 112], ['peg', 276, 112], ['peg', 342, 112],
    ['peg', 111, 162], ['peg', 177, 162], ['peg', 243, 162], ['peg', 309, 162],
    ['peg', 78, 212], ['peg', 144, 212], ['peg', 210, 212], ['peg', 276, 212],
    ['add', 150, 292], ['add', 258, 292], ['mul', 84, 372]] },
  { name: 'Vòng xoay', hoop: { side: 1, y: 362 }, objs: [
    ['mul', 188, 214],
    ['add', 0, 0, { mv: { t: 'o', cx: 188, cy: 214, a: 82, p: 10, ph: 0 } }],
    ['add', 0, 0, { mv: { t: 'o', cx: 188, cy: 214, a: 82, p: 10, ph: TAU / 3 } }],
    ['add', 0, 0, { mv: { t: 'o', cx: 188, cy: 214, a: 82, p: 10, ph: (2 * TAU) / 3 } }],
    ['peg', 70, 380], ['peg', 330, 128], ['peg', 262, 372], ['peg', 60, 120]] },
  { name: 'Sân trái', hoop: { side: -1, y: 344 }, objs: [
    ['add', 212, 146, { k: 2 }], ['add', 300, 222], ['add', 222, 300], ['mul', 318, 326],
    ['peg', 150, 214], ['peg', 352, 150], ['peg', 352, 410], ['peg', 120, 128]] },
  { name: 'Con lắc', hoop: { side: 1, y: 344, mv: { a: 46, p: 7 } }, objs: [
    ['add', 150, 150, { mv: { t: 'h', a: 56, p: 5.5, ph: 0 } }],
    ['add', 226, 246, { mv: { t: 'h', a: 46, p: 6.5, ph: Math.PI } }],
    ['mul', 96, 330], ['peg', 330, 120], ['peg', 60, 230], ['peg', 262, 380], ['peg', 160, 400]] },
  { name: 'Rổ giữa sân', hoop: { side: 0, bx: 296, dir: -1, y: 276 }, objs: [
    ['add', 104, 150], ['add', 352, 130], ['add', 206, 112, { k: 2 }], ['add', 150, 222], ['mul', 92, 292],
    ['peg', 60, 400], ['peg', 352, 330], ['peg', 352, 420], ['peg', 140, 380]] },
  { name: 'Kim cương', hoop: { side: 1, y: 372 }, objs: [
    ['add', 200, 112], ['add', 140, 192], ['add', 260, 192], ['add', 200, 274, { k: 2 }], ['mul', 80, 274], ['mul', 306, 104],
    ['peg', 60, 170], ['peg', 330, 200], ['peg', 130, 360], ['peg', 262, 356]] },
  { name: 'Kho báu', hoop: { side: 1, y: 356 }, objs: [
    ['pig', 120, 186], ['pig', 286, 160], ['add', 204, 118], ['add', 204, 262], ['mul', 92, 330],
    ['peg', 60, 250], ['peg', 250, 350], ['peg', 340, 118]] },
];

function mkHoop(spec, w) {
  const h = { dir: -1, bx: WR, y: spec.y, y0: spec.y, w, bh: 96, free: false, mv: spec.mv || null, st: 0, stv: 0, flash: 0 };
  if (spec.side === 1) { h.bx = WR; h.dir = -1; }
  else if (spec.side === -1) { h.bx = WL; h.dir = 1; }
  else { h.free = true; h.bx = spec.bx; h.dir = spec.dir; h.bh = 100; }
  return h;
}
/* keep the approach above a hoop and the drop below it free of objects */
function inHoopZone(h, x, y, r) {
  const reach = h.w + 46, amp = h.mv ? h.mv.a : 0;
  let x1 = Math.min(h.bx, h.bx + h.dir * reach), x2 = Math.max(h.bx, h.bx + h.dir * reach);
  if (h.free) { if (h.dir < 0) x2 += 22; else x1 -= 22; }
  return x + r > x1 && x - r < x2 && y + r > h.y0 - h.bh - 28 - amp && y - r < h.y0 + 100 + amp;
}
/* distance from a point to the edge of a piece, anywhere along the path it travels */
function distTo(x, y, o) {
  const m = o.mv;
  if (!m) return Math.hypot(x - o.x0, y - o.y0) - o.r;
  if (m.t === 'o') return Math.abs(Math.hypot(x - m.cx, y - m.cy) - m.a) - o.r;
  if (m.t === 'h') return Math.hypot(x - clamp(x, o.x0 - m.a, o.x0 + m.a), y - o.y0) - o.r;
  return Math.hypot(x - o.x0, y - clamp(y, o.y0 - m.a, o.y0 + m.a)) - o.r;
}
const isKick = (k) => k === 'add' || k === 'mul' || k === 'pig' || k === 'bar' || k === 'rotor';
const isSensor = (k) => k === 'spin' || k === 'dup' || k === 'cannon' || k === 'portal';
/* how far apart two pieces must sit: bumpers that kick can crowd together (the ball just rattles between them),
   anything next to a peg needs a full ball-width so nothing wedges, pass-through pieces only need to look separate */
function needGap(a, b) {
  if (isSensor(a) || isSensor(b)) return 8;
  if (isKick(a) && isKick(b)) return 18;
  return 34;
}
/* room to spare for a piece of this kind at (x, y); below zero means it does not fit.
   level 0 keeps the lanes above the flippers open, 1 gives those up, 2 only checks what could trap a ball */
function slackAt(x, y, r, kind, level) {
  const wallNeed = isSensor(kind) ? 10 : 34;
  let s = Math.min(x - r - WL, WR - x - r, y - r - WT);
  if (y < WT + ARC) {
    if (x < WL + ARC) s = Math.min(s, ARC - Math.hypot(x - WL - ARC, y - WT - ARC) - r);
    else if (x > WR - ARC) s = Math.min(s, ARC - Math.hypot(x - WR + ARC, y - WT - ARC) - r);
  }
  s -= wallNeed;
  if (level === 0) {
    if (y + r > 446) return -1;
    if (y > 372 && Math.abs(x - FW / 2) < 80) return -1;
  } else if (y + r > (level === 1 ? 462 : 480)) return -1;
  for (const h of lvl.hoops) if (inHoopZone(h, x, y, r)) return -1;
  for (const o of lvl.objs) s = Math.min(s, distTo(x, y, o) - r - needGap(kind, o.kind));
  return s;
}
function findSpot(o, rng, level) {
  const hp = lvl.hoops[0], kind = o.kind;
  let best = null, bs = -1e9;
  for (let i = 0; i < 260; i++) {
    const x = 44 + rng() * (FW - 88), y = 96 + rng() * 360;
    const sl = slackAt(x, y, o.r, kind, level);
    if (sl < 0) continue;
    let s = Math.min(sl, 50);
    if (kind === 'cannon') s += (y > 280 ? 30 : 0) + Math.min(60, Math.abs(x - hp.bx) * 0.2) + ((x - hp.bx) * hp.dir > 0 ? 40 : -300);
    else if (kind === 'dup') s += (300 - y) * 0.08;
    else if (kind === 'add' || kind === 'mul') s += (320 - y) * 0.05;
    if (s > bs) { bs = s; best = [x, y]; }
  }
  return best;
}
/* drop a piece somewhere it fits; an upgrade the player chose may push a plain peg off the table to make room */
function placeObj(kind, rng, opt) {
  const o = mkObj(kind, 0, 0, opt);
  if (kind === 'bar') o.ang = (rng() < 0.5 ? -1 : 1) * (0.5 + rng() * 0.45);
  else if (kind === 'rotor') o.w = (rng() < 0.5 ? -1 : 1) * 2.6;
  let spot = findSpot(o, rng, 0) || findSpot(o, rng, 1);
  for (let tries = 0; !spot && kind !== 'peg' && tries < 4; tries++) {
    let pi = -1;
    for (let i = lvl.objs.length - 1; i >= 0; i--) if (lvl.objs[i].kind === 'peg') { pi = i; break; }
    if (pi < 0) break;
    lvl.objs.splice(pi, 1);
    spot = findSpot(o, rng, 1);
  }
  if (!spot) return null;
  o.x = o.x0 = Math.round(spot[0]); o.y = o.y0 = Math.round(spot[1]);
  lvl.objs.push(o);
  return o;
}

/* room for a portal: nothing bounces off one, so it only has to stay off the walls, the hoops' boards and nets, and other pieces */
function portalSlack(x, y, r) {
  let s = Math.min(x - r - WL, WR - x - r, y - r - WT);
  if (y < WT + ARC) {
    if (x < WL + ARC) s = Math.min(s, ARC - Math.hypot(x - WL - ARC, y - WT - ARC) - r);
    else if (x > WR - ARC) s = Math.min(s, ARC - Math.hypot(x - WR + ARC, y - WT - ARC) - r);
  }
  s -= 10;
  if (y + r > 462) return -1;
  for (const h of lvl.hoops) {
    const amp = h.mv ? h.mv.a : 0, far = h.bx + h.dir * (h.w + 14);
    if (x + r > Math.min(h.bx, far) - 6 && x - r < Math.max(h.bx, far) + 6 && y + r > h.y0 - h.bh - 8 - amp && y - r < h.y0 + 62 + amp) return -1;
  }
  for (const o of lvl.objs) s = Math.min(s, distTo(x, y, o) - r - 6);
  return s;
}
/* a pair of linked portals, set well apart and best one high, one low: a ball that goes in at the bottom gets the whole table again */
function placePortals(rng) {
  const a = mkObj('portal', 0, 0), b = mkObj('portal', 0, 0);
  let best = null, bs = -1;
  for (let i = 0; i < 400; i++) {
    const x1 = 40 + rng() * (FW - 80), y1 = 104 + rng() * 350, x2 = 40 + rng() * (FW - 80), y2 = 104 + rng() * 350;
    const d = Math.hypot(x1 - x2, y1 - y2);
    if (d < 170) continue;
    const s1 = portalSlack(x1, y1, a.r);
    if (s1 < 0) continue;
    const s2 = portalSlack(x2, y2, b.r);
    if (s2 < 0) continue;
    const s = Math.min(s1, s2, 24) + Math.min(d, 320) * 0.04 + Math.abs(y1 - y2) * 0.05;
    if (s > bs) { bs = s; best = [x1, y1, x2, y2]; }
  }
  if (!best) return null;
  a.x = a.x0 = Math.round(best[0]); a.y = a.y0 = Math.round(best[1]);
  b.x = b.x0 = Math.round(best[2]); b.y = b.y0 = Math.round(best[3]);
  a.pair = b; b.pair = a;
  lvl.objs.push(a, b);
  return a;
}
/* ---- joy tables carry furniture of their own that asks nothing of the player. It sits low on the table, where the
   hand-laid tables keep clear for flipper play, so the pieces a player's cards add still find the room they always had ---- */
function joyRotor(rng) {
  const o = mkObj('rotor', 0, 0);
  o.w = (rng() < 0.5 ? -1 : 1) * 2.6;
  const x = Math.round(FW / 2 + (rng() - 0.5) * 24), y = Math.round(438 + (rng() - 0.5) * 6);
  if (slackAt(x, y, o.r, 'rotor', 2) >= 0) { o.x = o.x0 = x; o.y = o.y0 = y; lvl.objs.push(o); return o; }
  const spot = findSpot(o, rng, 1);
  if (!spot) return null;
  o.x = o.x0 = Math.round(spot[0]); o.y = o.y0 = Math.round(spot[1]); lvl.objs.push(o);
  return o;
}
/* a slanted bar low on the side away from the hoop, tipped so that what lands on it is thrown back towards the middle */
function joyLowBar(rng) {
  const hp = lvl.hoops[0], o = mkObj('bar', 0, 0);
  let side = hp.free ? (rng() < 0.5 ? -1 : 1) : hp.dir < 0 ? -1 : 1;
  let best = null, bs = -1;
  for (let pass = 0; pass < 2 && !best; pass++, side = -side) {
    for (let i = 0; i < 90; i++) {
      const x = (side < 0 ? 66 : 276) + rng() * 78, y = 396 + rng() * 56;
      const sl = Math.min(40, slackAt(x, y, o.r, 'bar', 2));
      if (sl > bs) { bs = sl; best = [x, y, side]; }
    }
  }
  if (!best) return placeObj('bar', rng);
  side = best[2];
  o.x = o.x0 = Math.round(best[0]); o.y = o.y0 = Math.round(best[1]);
  o.ang = -side * (0.45 + rng() * 0.4);
  lvl.objs.push(o);
  return o;
}
/* kick pads on the side walls, clear of any backboard: the one facing a hoop throws the ball at it */
function joyWallPads(rng) {
  lvl.wpads = [];
  const main = lvl.hoops[0], HALF = 36, LO = WT + ARC + HALF + 6, HI = 474;
  for (const side of [-1, 1]) {
    const wx = side < 0 ? WL : WR, blocks = [];
    let aim = null;
    for (const h of lvl.hoops) {
      const amp = h.mv ? h.mv.a : 0;
      if (!h.free && h.bx === wx) blocks.push([h.y0 - h.bh - 30 - amp - HALF, h.y0 + 66 + amp + HALF]);
      else if (!aim && (h.free ? h.dir === side : true)) aim = h;
    }
    let want = aim ? aim.y0 + 14 : main.y0 - main.bh - 84;
    want = clamp(want + (rng() - 0.5) * 24, LO, HI);
    const free = (y) => y >= LO && y <= HI && !blocks.some((bl) => y > bl[0] && y < bl[1]);
    if (aim) {
      /* a pad that faces a hoop goes where the table leaves it the clearest throws (tried from three heights on the pad),
         but not up near the ceiling, where few balls would ever reach it */
      let by = -1, bs = 0;
      for (let y = 236; y <= HI; y += 8) {
        if (!free(y)) continue;
        let s = 0;
        for (let k = -1; k <= 1; k++) { feedShot({ x: wx - side * BALL_R, y: y + k * 24, r: BALL_R }, aim); s += Math.min(18, feedShot.c); }
        s -= Math.abs(y - want) * 0.03;
        if (s > bs) { bs = s; by = y; }
      }
      if (by > 0) want = by;
    }
    /* slide out of any blocked stretch, to whichever side is nearer and still on the wall */
    for (const bl of blocks) {
      if (want <= bl[0] || want >= bl[1]) continue;
      const up = bl[0], dn = bl[1];
      want = dn <= HI && (up < LO || dn - want < want - up) ? dn : up >= LO ? up : -1;
    }
    if (!free(want)) continue;
    lvl.wpads.push({ side, x: wx, y1: want - HALF, y2: want + HALF, aim, lit: 0, cd: 0 });
  }
}
/* the big, awkward pieces go down first while there is still room */
const EXTRA_ORDER = ['cannon', 'dup', 'spin', 'pig', 'bar', 'mul', 'add'];
function buildLevel(L, crowded) {
  const n = LAYOUTS.length, def = LAYOUTS[(L - 1) % n], cyc = Math.floor((L - 1) / n);
  const rng = mulberry32(L * 7919 + 17);
  lvl = { L, name: def.name, objs: [], hoops: [], t: 0, t0: 0, netCd: 0, clearTime: 0, pad: [0, 0], padCd: [0, 0], tramp: 0, trampCd: 0, wpads: [], miss: [], maxV: 0, maxTier: 0, lead: 0, leadPay: 0, clutchT: 0, clutchSaid: false, cT: {} };
  const hw = 66 * run.m.hoopW;
  lvl.hoops.push(mkHoop(def.hoop, hw));
  if (run.m.hoop2) lvl.hoops.push(mkHoop({ side: def.hoop.side === -1 ? 1 : -1, y: 300 }, hw * 0.85));
  /* the table's own bumpers first, then what the player's upgrades add, and plain pegs last: they give way */
  const fixed = (d) => {
    const o = mkObj(d[0], d[1], d[2], d[3]);
    if (o.mv || slackAt(o.x, o.y, o.r, o.kind, 2) >= 0) lvl.objs.push(o);
    else if (o.kind !== 'peg') placeObj(d[0], rng, d[3]);
  };
  for (const d of def.objs) if (d[0] !== 'peg') fixed(d);
  const jm = joy(), jr = jm ? mulberry32(L * 3571 + 5) : null;
  /* joy: the rotor takes its place low in the middle first (the hand-laid tables keep that clear for flipper play).
     Should that cost a piece one of the player's cards put on the table, the table is laid again with the cards first */
  const rotor = jm && L >= 2;
  if (rotor && !crowded) joyRotor(jr);
  const extra = run.m.extra.slice().sort((a, b) => EXTRA_ORDER.indexOf(a) - EXTRA_ORDER.indexOf(b));
  for (const k of extra) if (!placeObj(k, rng)) lvl.miss.push(k);
  if (rotor && !crowded && lvl.miss.length) return buildLevel(L, true);
  if (rotor && !lvl.objs.some((o) => o.kind === 'rotor') && !joyRotor(jr)) lvl.miss.push('rotor');
  for (let i = 0; i < Math.min(2, cyc); i++) placeObj('add', rng);
  /* the rest of the joy furniture comes after everything the player's cards put on the table and takes what room is left:
     a bar low at the side, a second bar wherever it fits, pads on the walls */
  if (jm) {
    if (!joyLowBar(jr)) lvl.miss.push('bar');
    if (!placeObj('bar', jr)) lvl.miss.push('bar2');
    joyWallPads(jr);
  }
  for (const d of def.objs) if (d[0] === 'peg') fixed(d);
  for (let i = 0; i < Math.min(4, cyc * 2) + run.m.pegs * 5; i++) placeObj('peg', rng);
  if (jm && L >= 3 && !placePortals(jr)) lvl.miss.push('portal');
  for (const o of lvl.objs) labelObj(o);
  updateObjs(0);
}

/* test aid: tightest gap on each hand-laid table */
function layoutReport() {
  const out = [];
  for (let L = 1; L <= LAYOUTS.length; L++) {
    buildLevel(L);
    let min = 1e9, who = '';
    const all = lvl.objs.slice();
    for (const o of all) {
      if (o.mv) continue;
      lvl.objs = all.filter((q) => q !== o);
      const g = slackAt(o.x, o.y, o.r, o.kind, 2);
      if (g < min) { min = g; who = o.kind + '@' + o.x + ',' + o.y; }
    }
    lvl.objs = all;
    out.push({ L, name: lvl.name, n: all.length, slack: +min.toFixed(1), who });
  }
  return out;
}
