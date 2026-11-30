/* ===================== table objects and special-ball effects ===================== */
function mkObj(kind, x, y, opt) {
  const o = { kind, x, y, x0: x, y0: y, r: 19, e: 0.6, kick: 0, k: 1, m: 1.1, cd: 0, cdHit: 0, pulse: 0, flash: 0, off: false, sensor: false, mv: null, label: '' };
  if (opt) Object.assign(o, opt);
  switch (kind) {
    case 'add': o.r = o.k >= 3 ? 26 : o.k >= 2 ? 23 : 19; o.kick = 430; break;
    case 'mul': o.kick = 430; break;
    case 'peg': o.r = 6; o.e = 0.55; break;
    case 'pig': o.r = 22; o.kick = 390; o.hp = 4; o.hpMax = 4; break;
    case 'spin': o.r = 20; o.sensor = true; o.ang = 0.6; o.w = 0; o.ht = 0; o.last = null; o.seen = new Map(); break;
    case 'dup': o.r = 20; o.sensor = true; o.seen = new Map(); break;
    case 'cannon': o.r = 17; o.sensor = true; o.hold = null; o.holdT = 0; o.seen = new Map(); break;
    /* a bar is a slanted kicker (r is only its reach, for spacing); a rotor is a bar that keeps turning */
    case 'bar': o.r = 28; o.hl = 22; o.cr = 6; o.kick = 470; if (o.ang === undefined) o.ang = 0.6; break;
    case 'rotor': o.r = 39; o.len = 32; o.cr = 6; o.kick = 400; o.ang = 0; if (!o.w) o.w = 2.6; break;
    case 'portal': o.r = 17; o.sensor = true; o.pair = null; o.seen = new Map(); break;
  }
  return o;
}
function labelObj(o) {
  /* on a bonus table a "+" is a share of the ball, so that is what it says */
  if (o.kind === 'add' && bonus()) o.label = '+' + Math.round(100 * BON.pct * Math.sqrt(o.k)) + '%';
  else if (o.kind === 'add') o.label = '+' + fmtS(Math.ceil(o.k * addBase() - 1e-9));
  else if (o.kind === 'mul') o.label = '×' + trimNum(o.m + run.m.mulBonus);
}
const OBJ_COL = { add: SUN, mul: MINT, peg: PAPER, pig: '#ffb3cc', bar: CORAL, rotor: PAPER };
const VIOLET = '#b28cff';

function hitObj(b, o) {
  if (o.off || o.pen > 0) return;
  const dx = b.x - o.x, dy = b.y - o.y, rr = b.r + o.r, d2 = dx * dx + dy * dy;
  if (d2 >= rr * rr) return;
  if (o.sensor) { sensorTouch(o, b); return; }
  if (o.kind === 'bar') { hitCapsule(b, o, o.x - Math.cos(o.ang) * o.hl, o.y - Math.sin(o.ang) * o.hl, o.x + Math.cos(o.ang) * o.hl, o.y + Math.sin(o.ang) * o.hl, 0); return; }
  if (o.kind === 'rotor') {
    hitCapsule(b, o, o.x, o.y, o.x + Math.cos(o.ang) * o.len, o.y + Math.sin(o.ang) * o.len, o.w);
    hitCapsule(b, o, o.x, o.y, o.x - Math.cos(o.ang) * o.len, o.y - Math.sin(o.ang) * o.len, o.w);
    return;
  }
  const d = Math.sqrt(d2) || 1e-4, nx = dx / d, ny = dy / d;
  const imp = resolve(b, nx, ny, rr - d, o.e, 0, 0, 0);
  if (imp <= 0) return;
  if (o.kick) {
    const out = b.vx * nx + b.vy * ny;
    if (out < o.kick) { b.vx += (o.kick - out) * nx; b.vy += (o.kick - out) * ny; }
  }
  if (imp > 30 && o.cdHit <= 0) { o.cdHit = 0.05; hitObject(o, b, nx, ny); }
}

/* a thick line that kicks: a slanted bar, or one arm of a rotor turning at w around the object's centre */
function hitCapsule(b, o, x1, y1, x2, y2, w) {
  const dx = x2 - x1, dy = y2 - y1;
  let t = ((b.x - x1) * dx + (b.y - y1) * dy) / (dx * dx + dy * dy);
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  const cx = x1 + dx * t, cy = y1 + dy * t;
  let nx = b.x - cx, ny = b.y - cy;
  const rr = b.r + o.cr, d2 = nx * nx + ny * ny;
  if (d2 >= rr * rr) return;
  const d = Math.sqrt(d2) || 1e-4;
  nx /= d; ny /= d;
  const svx = -w * (cy - o.y), svy = w * (cx - o.x);
  const imp = resolve(b, nx, ny, rr - d, 0.6, svx, svy, 0);
  if (imp <= 0) return;
  const out = (b.vx - svx) * nx + (b.vy - svy) * ny;
  if (out < o.kick) { b.vx += (o.kick - out) * nx; b.vy += (o.kick - out) * ny; }
  if (imp > 30 && o.cdHit <= 0) { o.cdHit = 0.08; hitObject(o, b, nx, ny, cx + nx * o.cr, cy + ny * o.cr); }
}

/* a real, physical touch: the object pays out, then the ball's own power (fire, lightning, bomb) piles on */
function hitObject(o, b, nx, ny, px, py) {
  b.hits++; run.hitN++;
  if (HEAT.on) { const r = heatRec(); if (o.y < 250) r.hitHi++; else r.hitLo++; if (b.shot && !b.shot.first) { b.shot.first = o.y; b.shot.kind = o.kind; } }
  const cx = px !== undefined ? px : o.x + nx * o.r, cy = px !== undefined ? py : o.y + ny * o.r;
  triggerObj(o, b, true);
  if (fxHas(b.type, 'fire') && (o.kind === 'add' || o.kind === 'peg')) { for (let i = 0; i < run.m.fire; i++) triggerObj(o, b, false); spark(cx, cy, '#ff3b30', 6, 240, 0.35); }
  if (fxHas(b.type, 'zap')) zapChain(o, b);
  if (fxHas(b.type, 'bomb') && ++b.bombN >= run.m.bombN) { b.bombN = 0; explode(b); }
  spark(cx, cy, OBJ_COL[o.kind] || PAPER, o.kind === 'peg' ? 4 : 8, 260, 0.4);
  if (o.kind === 'bar' || o.kind === 'rotor') { ring(cx, cy, 4, 24, 0.22, PAPER, 3); shake(1.6); }
  else if (o.kind !== 'peg') { ring(o.x, o.y, o.r + 2, o.r + 17, 0.25, PAPER, 3); shake(o.kind === 'pig' ? 3 : 1.6); }
}
function triggerObj(o, b, primary) {
  o.pulse = 1; o.flash = 1;
  /* (a boss touched from afar, by lightning or a bomb, takes a blow; he only holds a ball that really ran into him) */
  if (o.kind === 'boss') { if (primary || arena()) bossTouch(o, b); else bossZap(o, b); return; }
  if (o.gear) { gearHit(o, b, primary); return; }
  switch (o.kind) {
    case 'add': gainAdd(b, o.k * addBase(), o.x, o.y - o.r - 6); comboHit(1); bounceSfx('hit'); break;
    case 'peg': gainAdd(b, Math.max(1, addBase() * 0.34 * o.k), o.x, o.y - 14, 1); comboHit(1); bounceSfx('peg'); break;
    case 'mul':
      /* joy: a crowded table must not mean fewer multiplications each, so the rest gets shorter as balls are added */
      if (o.cd <= 0) { gainMul(b, o.m + run.m.mulBonus, o.x, o.y - o.r - 6); o.cd = o.cdMax = joy() ? (MUL_CD * 3) / Math.max(3, balls.length) : bonus() ? bonCd(BON.mulCd) : MUL_CD; comboHit(2); Sfx.mul(); }
      else if (primary) Sfx.thud();
      break;
    case 'pig': pigHit(o, b); break;
    case 'bar': gainAdd(b, addBase(), o.x, o.y - 22, 0, 0, run.m.toy); comboHit(1); bounceSfx('hit'); break;
    case 'rotor': gainAdd(b, addBase(), o.x, o.y - 24, 0, 0, run.m.toy); comboHit(1); if (primary) bounceSfx('bat'); else bounceSfx('hit'); break;
  }
}
function pigHit(o, b) {
  o.hp--;
  gainAdd(b, addBase(), o.x, o.y - o.r - 6); comboHit(1); bounceSfx('pig');
  spark(o.x, o.y, SUN, 5, 240, 0.4);
  if (o.hp <= 0) {
    o.off = true; o.cd = o.cdMax = bonus() ? bonCd(BON.pigCd) : 9;
    const pay = Math.floor(b.v * 3 * feverK());
    popup(o.x, o.y - 24, 'HEO VỠ +$' + fmt(pay), SUN, 18, 1.25, 1);
    spark(o.x, o.y, '#ffb3cc', 16, 380, 0.7); spark(o.x, o.y, SUN, 14, 420, 0.7);
    ring(o.x, o.y, 8, 72, 0.35, PAPER, 5); shake(7); Sfx.pigBreak();
    bump('pigs');
    bank(pay, o.x, o.y);
  }
}
function zapChain(o, b) {
  let from = o, n = 0;
  const used = [o];
  for (; n < run.m.zap; n++) {
    let best = null, bd = 210 * 210;
    for (const q of lvl.objs) {
      if (q.off || q.sensor || used.indexOf(q) >= 0 || (q.kind === 'mul' && q.cd > 0)) continue;
      const d = (q.x - from.x) * (q.x - from.x) + (q.y - from.y) * (q.y - from.y);
      if (d < bd) { bd = d; best = q; }
    }
    if (!best) break;
    bolt(from.x, from.y, best.x, best.y);
    triggerObj(best, b, false);
    used.push(best); from = best;
  }
  if (n > 0) Sfx.zap();
}
function explode(b) {
  const R = 135;
  for (const q of lvl.objs) {
    if (q.off || q.sensor) continue;
    if ((q.x - b.x) * (q.x - b.x) + (q.y - b.y) * (q.y - b.y) < R * R) triggerObj(q, b, false);
  }
  ring(b.x, b.y, 10, R, 0.4, CORAL, 6); ring(b.x, b.y, 6, R * 0.7, 0.3, SUN, 4);
  spark(b.x, b.y, SUN, 18, 420, 0.6); shake(7); Sfx.boom();
  popup(b.x, b.y - 26, 'BÙM', CORAL, 19, 0.8, 1);
  b.vy -= 240;
}

function sensorTouch(o, b) {
  const lastT = o.seen.get(b.id);
  o.seen.set(b.id, lvl.t);
  if (lastT !== undefined && lvl.t - lastT < 0.2) return;
  if (o.seen.size > 60) o.seen.clear();
  if (o.kind === 'spin') {
    o.w = (b.vy < 0 ? -1 : 1) * clamp(Math.hypot(b.vx, b.vy) * 0.04, 8, 44);
    o.last = b; o.pulse = 1;
  } else if (o.kind === 'dup') {
    if (o.cd <= 0 && balls.length < ballCap() && S.screen === 'play' && !(bonus() && lvl.bonus.done)) dupBall(o, b);
  } else if (o.kind === 'cannon') {
    if (o.cd <= 0 && !o.hold && b.flight <= 0 && S.screen === 'play') {
      o.hold = b; b.held = o; o.holdT = 0.55; b.vx = 0; b.vy = 0; b.lob = 0;
      Sfx.charge();
    }
  } else if (o.kind === 'portal') {
    const q = o.pair;
    if (!q || b.portCd > 0 || b.flight > 0) return;
    ring(o.x, o.y, 6, 36, 0.25, VIOLET, 4);
    b.x = q.x + (b.x - o.x) * 0.3; b.y = q.y + (b.y - o.y) * 0.3;
    b.portCd = 0.8; b.trail.length = 0; b.stuckT = 0; b.ax = b.x; b.ay = b.y;
    q.seen.set(b.id, lvl.t);
    o.pulse = 1; q.pulse = 1;
    ring(q.x, q.y, 6, 42, 0.3, VIOLET, 4); spark(q.x, q.y, VIOLET, 8, 240, 0.4);
    gainAdd(b, addBase(), q.x, q.y - 26, 0, 0, run.m.toy); comboHit(1); b.hits++; run.hitN++; Sfx.warp();
  }
}
function dupBall(o, b) {
  const c = newBall(null, b.v, b.type);
  c.x = b.x; c.y = b.y; c.vx = -b.vx * 0.85 + rnd(-70, 70); c.vy = b.vy * 0.85 - 90;
  c.launch = false; c.noFlip = false; c.saveT = 0; c.ghost = false; c.base = b.base; c.tier = b.tier;
  /* where balls never fall, a copy would stay for ever: it bursts into cash after a while instead */
  if (soft()) c.life = bonus() ? BON.cloneT : 12;
  balls.push(c);
  o.cd = o.cdMax = bonus() ? bonCd(BON.dupCd) : 12; o.pulse = 1;
  popup(o.x, o.y - 32, 'NHÂN BẢN', PAPER, 15, 0.9);
  ring(o.x, o.y, 10, 56, 0.35, PAPER, 4); Sfx.gate();
}
/* the cannon picks a lob that comes down into the first hoop; the ball ignores bumpers while it flies */
function cannonFire(o) {
  const b = o.hold;
  o.hold = null; b.held = null; o.cd = o.cdMax = bonus() ? 2.5 : 8; o.pulse = 1;
  const hp = lvl.hoops[0], g = gravity(), B = lvl.boss;
  let dx, dy;
  if (B) {
    /* Đấu Trùm: there is no hoop; the lob comes down on the boss's head, where he will be by then */
    dy = B.y - B.r - 4 - o.y;
    const Tb = clamp(Math.sqrt((2 * Math.max(40, 110 - dy)) / g) + 0.4, 0.6, 1.25), m = B.mv;
    dx = (m && m.t === 'h' ? B.x0 + m.a * Math.sin((TAU * (lvl.t + Tb)) / m.p + (m.ph || 0)) : B.x) - o.x;
    b.shotK = o.gear ? GEAR[o.gear].val(o.tier) : 1.5;
  } else if (hp) { dx = hp.bx + hp.dir * hp.w * 0.5 - o.x; dy = hp.y - 26 - o.y; }
  else { dx = FW / 2 - o.x; dy = 120 - o.y; }
  const T = clamp(Math.sqrt((2 * Math.max(40, 110 - dy)) / g) + 0.4, 0.6, 1.25);
  b.x = o.x; b.y = o.y; b.vx = dx / T; b.vy = (dy - 0.5 * g * T * T) / T;
  b.flight = T; b.cannon = T + 0.6; b.noFlip = false; b.stuckT = 0;
  ring(o.x, o.y, 8, 60, 0.35, CORAL, 5); spark(o.x, o.y, SUN, 12, 380, 0.5);
  shake(5); Sfx.fire();
  popup(o.x, o.y - 32, 'ĐẠI BÁC', CORAL, 16, 0.9, 1);
}
function netSave(b) {
  if (HEAT.on) heatPass(b);
  b.vy = -rnd(880, 980); b.vx = rnd(-150, 150); b.y = NET_Y; b.noFlip = true;
  lvl.netCd = netCooldown();
  ring(b.x, NET_Y, 8, 60, 0.35, MINT, 5); spark(b.x, NET_Y, MINT, 12, 300, 0.5);
  shake(4); Sfx.save();
  popup(b.x, NET_Y - 34, 'LƯỚI CỨU', MINT, 15, 0.9);
  if (arena()) arenaNetSaved();
}
/* seconds the net takes to mend after a save, by its level (the timed mode stops at 3, Đấu Trùm goes one further) */
const NET_CD = [0, 20, 13, 8, 5];
function netCooldown() { return NET_CD[Math.min(NET_CD.length - 1, run.m.net)]; }

/* ---- joy mode: nothing falls off the table ---- */
/* the spring pad under the flippers throws a ball back up the middle, never twice the same way */
function padBounce(b) {
  if (HEAT.on) heatPass(b);
  b.y = NET_Y; b.vy = -rnd(960, 1090); b.vx = clamp(b.vx * 0.4 + rnd(-170, 170), -260, 260);
  b.noFlip = true; b.stuckT = 0;
  lvl.tramp = 1;
  ring(b.x, NET_Y + 10, 6, 34, 0.25, MINT, 4); spark(b.x, NET_Y + 8, MINT, 5, 220, 0.3);
  Sfx.boing();
  if (lvl.trampCd > 0) return;
  lvl.trampCd = 0.2;
  gainAdd(b, Math.max(1, addBase() * 0.34), b.x, NET_Y - 20, 1, 0, run.m.toy); comboHit(1); b.hits++; run.hitN++;
}
/* a throw from where the ball is to just above a hoop's rim: of a few arcs, flat and fast to high and slow, the one that
   passes the table's pieces with the most room. Null when every arc is blocked */
const FEED_T = [0.42, 0.52, 0.64, 0.8, 0.98];
function feedShot(b, h) {
  const tx = h.bx + h.dir * h.w * 0.5, ty = h.y - 26, dx = tx - b.x, g = gravity();
  const rimX = h.bx + h.dir * (h.w + 8), os = lvl.objs;
  let best = null, bc = 0;
  feedShot.c = 0;
  for (let i = 0; i < FEED_T.length; i++) {
    const T = (FEED_T[i] * Math.abs(dx)) / 350, vx = dx / T, vy = (ty - b.y - 0.5 * g * T * T) / T;
    /* it has to come over the rim, not into it */
    const tr = (rimX - b.x) / vx;
    if (b.y + vy * tr + 0.5 * g * tr * tr > h.y - b.r - 6) continue;
    let c = 30 - i * 1.5;
    for (let s = 1; s <= 14 && c > 0; s++) {
      const t = (T * s) / 15, x = b.x + vx * t, y = b.y + vy * t + 0.5 * g * t * t;
      c = Math.min(c, y - b.r - WT - 6);
      for (let k = 0; k < os.length; k++) {
        const o = os[k];
        if (o.sensor || o.off) continue;
        if (o.kind === 'bar') {
          /* a bar is a line, not a disc */
          const ux = Math.cos(o.ang), uy = Math.sin(o.ang), q = clamp((x - o.x) * ux + (y - o.y) * uy, -o.hl, o.hl);
          c = Math.min(c, Math.hypot(x - o.x - ux * q, y - o.y - uy * q) - o.cr - b.r);
        } else c = Math.min(c, Math.hypot(x - o.x, y - o.y) - o.r - b.r);
      }
    }
    if (c > bc) { bc = c; best = [vx, vy]; }
  }
  feedShot.c = bc;
  return best;
}
/* a kick pad on a side wall: at the hoop it faces when there is a clear throw, otherwise up and across the table */
function wallKick(b, side) {
  const ps = lvl.wpads;
  for (let i = 0; i < ps.length; i++) {
    const p = ps[i];
    if (p.side !== side || b.y < p.y1 || b.y > p.y2) continue;
    const dir = -side, shot = p.aim ? feedShot(b, p.aim) : null;
    const j = shot ? 0.02 : 0.06, vx = shot ? shot[0] : dir * 560, vy = shot ? shot[1] : -300;
    b.vx = vx * (1 - j + Math.random() * 2 * j); b.vy = vy * (1 - j + Math.random() * 2 * j); b.stuckT = 0;
    p.lit = 1;
    if (p.aim) run.padHits = (run.padHits || 0) + 1;
    if (shot) { b.fed = lvl.t; run.feeds = (run.feeds || 0) + 1; }
    if (p.cd > 0) return true;
    p.cd = 0.25;
    gainAdd(b, Math.max(1, addBase() * 0.5), b.x + dir * 20, b.y - 20, 1, 0, run.m.toy); comboHit(1); b.hits++; run.hitN++;
    spark(b.x - dir * b.r, b.y, SUN, 6, 260, 0.3); bounceSfx('kick');
    return true;
  }
  return false;
}
/* the top stretch of each slope is a kick pad that lobs the ball across the table */
function slopeKick(b, s) {
  const left = s.x1 < FW / 2;
  if (left ? b.x > WL + 74 : b.x < WR - 74) return;
  const nx = (left ? 1 : -1) * Math.sin(FL.rest), ny = -Math.cos(FL.rest);
  const want = 660 + Math.random() * 120, out = b.vx * nx + b.vy * ny;
  if (out < want) { b.vx += (want - out) * nx; b.vy += (want - out) * ny; }
  const i = left ? 0 : 1;
  lvl.pad[i] = 1;
  if (lvl.padCd[i] > 0) return;
  lvl.padCd[i] = 0.25;
  gainAdd(b, Math.max(1, addBase() * 0.5), b.x, b.y - 22, 1, 0, run.m.toy); comboHit(1); b.hits++; run.hitN++;
  spark(b.x, b.y + b.r, SUN, 5, 240, 0.3); bounceSfx('kick');
}
/* a copied ball's time is up: it pays its number and is gone */
function popClone(b) {
  b.dead = true;
  if (S.screen !== 'play') return;
  const pay = Math.floor(b.v);
  popup(b.x, b.y - 18, '+$' + fmt(pay), SUN, 15, 1);
  spark(b.x, b.y, SKIN[fxMain(b.type)].f, 10, 300, 0.5); ring(b.x, b.y, 6, 40, 0.3, PAPER, 3);
  bank(pay, b.x, b.y);
}
/* joy: two balls knocking together both gain a share of the bigger one, so more balls on the table means faster growth
   for all of them, and a ball that has fallen behind (or was only just bought) is pulled back up */
function clash(a, c, x, y) {
  a.clashCd = 0.4; c.clashCd = 0.4;
  const k = comboK() * feverK();
  const amt = bonus() ? Math.ceil(Math.max(a.v, c.v) * BON.clash - 1e-9) : Math.ceil((addBase() * k + Math.max(a.v, c.v) * ECON.jClash * Math.sqrt(k)) * run.m.clash - 1e-9);
  a.v += amt; c.v += amt; a.pop = 1; c.pop = 1;
  popup(x, y - 16, '+' + fmt(amt), PAPER, 12, 0.7);
  comboHit(1); a.hits++; c.hits++; run.hitN++; run.clashN = (run.clashN || 0) + 1;
  spark(x, y, PAPER, 6, 260, 0.35); bounceSfx('clash');
}
function magnetPull(b, h) {
  const hs = lvl.hoops, B = lvl.boss;
  /* a table with a boss has no hoop: the magnet ball is drawn to him instead */
  if (B && !B.off && !arena()) {
    const dx = B.x - b.x, dy = B.y - b.y, d = Math.hypot(dx, dy), far = d - B.r, R = 190 * run.m.mag;
    if (far < R && d > 4) { const a = 1500 * run.m.mag * (1 - Math.max(0, far) / R); b.vx += ((a * dx) / d) * h; b.vy += ((a * dy) / d) * h * 0.45; }
  }
  for (let i = 0; i < hs.length; i++) {
    const hp = hs[i];
    /* only from the open side of a hoop: a ball behind a free-standing backboard would just stick to it */
    if (b.y > hp.y + 6 || (b.x - hp.bx) * hp.dir < 0) continue;
    const dx = hp.bx + hp.dir * hp.w * 0.5 - b.x, dy = hp.y - 30 - b.y, d = Math.hypot(dx, dy), R = 190 * run.m.mag;
    if (d > R || d < 4) continue;
    const a = 1500 * run.m.mag * (1 - d / R);
    b.vx += ((a * dx) / d) * h; b.vy += ((a * dy) / d) * h * 0.45;
  }
}
/* wall-mounted backboards soak up the hit so a bank shot drops into the hoop below */
function boardBank(b, dir) {
  const hs = lvl.hoops;
  for (let i = 0; i < hs.length; i++) {
    const hp = hs[i];
    if (hp.free || hp.dir !== dir) continue;
    if (b.y > hp.y - hp.bh && b.y < hp.y - 2) {
      b.vx *= 0.16; if (b.vy < 0) b.vy *= 0.55;
      hp.flash = 1; Sfx.thud();
    }
  }
}

function updateObjs(h) {
  lvl.t += h;
  if (lvl.tramp > 0) lvl.tramp = Math.max(0, lvl.tramp - h * 5);
  if (lvl.trampCd > 0) lvl.trampCd -= h;
  for (let i = 0; i < lvl.wpads.length; i++) { const p = lvl.wpads[i]; if (p.lit > 0) p.lit = Math.max(0, p.lit - h * 5); if (p.cd > 0) p.cd -= h; }
  for (let i = 0; i < 2; i++) {
    if (lvl.pad[i] > 0) lvl.pad[i] = Math.max(0, lvl.pad[i] - h * 5);
    if (lvl.padCd[i] > 0) lvl.padCd[i] -= h;
  }
  const os = lvl.objs;
  for (let i = 0; i < os.length; i++) {
    const o = os[i];
    if (o.cdHit > 0) o.cdHit -= h;
    if (o.pulse > 0) o.pulse = Math.max(0, o.pulse - h * 4.5);
    if (o.flash > 0) o.flash = Math.max(0, o.flash - h * 7);
    if (o.cd > 0) {
      o.cd -= h;
      if (o.cd <= 0) { o.cd = 0; o.pulse = 1; if (o.kind === 'pig') { o.off = false; o.hp = o.hpMax; } }
    }
    const m = o.mv;
    if (m) {
      const ph = (TAU * lvl.t) / m.p + (m.ph || 0);
      if (m.t === 'h') o.x = o.x0 + m.a * Math.sin(ph);
      else if (m.t === 'v') o.y = o.y0 + m.a * Math.sin(ph);
      else { o.x = m.cx + m.a * Math.cos(ph); o.y = m.cy + m.a * Math.sin(ph); }
    }
    if (o.kind === 'rotor') o.ang += o.w * h;
    else if (o.kind === 'spin') {
      if (o.w !== 0) {
        o.ang += o.w * h; o.w *= 1 - 1.5 * h;
        if (Math.abs(o.w) < 1.5) o.w = 0;
        const ht = Math.floor(Math.abs(o.ang) / Math.PI);
        if (ht !== o.ht) {
          o.ht = ht; o.flash = 1;
          const b = o.last;
          if (bonus()) {
            let any = false;
            for (const q of balls) { const t0 = o.seen.get(q.id); if (q.dead || t0 === undefined || lvl.t - t0 > 1.2) continue; gainAdd(q, addBase() * 0.5, o.x, o.y - 26, 1, q !== b); any = true; }
            if (any) { comboHit(1); Sfx.spin(); }
          } else if (b && !b.dead) { gainAdd(b, Math.max(1, addBase() * 0.5), o.x, o.y - 26, 1); comboHit(1); Sfx.spin(); }
        }
      }
    } else if (o.kind === 'cannon' && o.hold) {
      const b = o.hold;
      if (b.dead) { o.hold = null; continue; }
      o.holdT -= h;
      b.x += (o.x - b.x) * Math.min(1, 16 * h); b.y += (o.y - b.y) * Math.min(1, 16 * h);
      b.rot += 14 * h;
      if (o.holdT <= 0) cannonFire(o);
    }
  }
  const hs = lvl.hoops;
  for (let i = 0; i < hs.length; i++) {
    const hp = hs[i];
    if (hp.mv) hp.y = hp.y0 + hp.mv.a * Math.sin((TAU * lvl.t) / hp.mv.p);
    hp.stv += (-190 * hp.st - 11 * hp.stv) * h; hp.st += hp.stv * h;
    if (hp.flash > 0) hp.flash = Math.max(0, hp.flash - h * 4);
  }
}
