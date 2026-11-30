/* ===================== physics: circles against segments, discs, flippers, hoops ===================== */
let SEGS = [];
const GEO = { sy: 0, ex: 0, ey: 0 };

function addSeg(x1, y1, x2, y2, e, fr, tag) {
  const dx = x2 - x1, dy = y2 - y1;
  SEGS.push({ x1, y1, x2, y2, dx, dy, l2: dx * dx + dy * dy, e, fr, tag });
}
function arcSegs(cx, cy, r, a0, a1, n) {
  for (let i = 0; i < n; i++) {
    const p = a0 + ((a1 - a0) * i) / n, q = a0 + ((a1 - a0) * (i + 1)) / n;
    addSeg(cx + Math.cos(p) * r, cy + Math.sin(p) * r, cx + Math.cos(q) * r, cy + Math.sin(q) * r, 0.5, 0.002, 'arc');
  }
}
function buildWalls() {
  SEGS = [];
  const c = Math.cos(FL.rest), s = Math.sin(FL.rest);
  /* the slopes run at the flippers' rest angle and end on top of each pivot, so a ball rolls straight on */
  GEO.ex = FL.lx + s * FL.r0; GEO.ey = FL.y - c * FL.r0;
  GEO.sy = GEO.ey - (GEO.ex - WL) * (s / c);
  const yb = FH + 80;
  addSeg(WL, GEO.sy, WL, WT + ARC, 0.5, 0.002, 'wl');
  arcSegs(WL + ARC, WT + ARC, ARC, Math.PI, 1.5 * Math.PI, 8);
  addSeg(WL + ARC, WT, WR - ARC, WT, 0.5, 0.002, 'top');
  arcSegs(WR - ARC, WT + ARC, ARC, 1.5 * Math.PI, TAU, 8);
  addSeg(WR, WT + ARC, WR, GEO.sy, 0.5, 0.002, 'wr');
  addSeg(WL, GEO.sy, GEO.ex, GEO.ey, 0.2, 0.006, 'slope');
  addSeg(WR, GEO.sy, FW - GEO.ex, GEO.ey, 0.2, 0.006, 'slope');
  addSeg(FL.lx - 5, FL.y + 6, FL.lx - 5, yb, 0.3, 0.002, 'chan');
  addSeg(FL.rx + 5, FL.y + 6, FL.rx + 5, yb, 0.3, 0.002, 'chan');
}

/* push the ball out along n, bounce it off a surface moving at (svx, svy); returns the closing speed */
function resolve(b, nx, ny, pen, e, svx, svy, fr) {
  b.x += nx * pen; b.y += ny * pen;
  const rvx = b.vx - svx, rvy = b.vy - svy;
  const vn = rvx * nx + rvy * ny;
  if (vn >= 0) return 0;
  const j = -(1 + (vn > -60 ? 0 : e)) * vn;
  b.vx += j * nx; b.vy += j * ny;
  if (fr) {
    const tx = -ny, ty = nx, vt = rvx * tx + rvy * ty;
    b.vx -= vt * fr * tx; b.vy -= vt * fr * ty;
  }
  return -vn;
}
function hitSegXY(b, x1, y1, x2, y2, e, fr) {
  const dx = x2 - x1, dy = y2 - y1;
  let t = ((b.x - x1) * dx + (b.y - y1) * dy) / (dx * dx + dy * dy);
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  let nx = b.x - (x1 + dx * t), ny = b.y - (y1 + dy * t);
  const d2 = nx * nx + ny * ny;
  if (d2 >= b.r * b.r) return -1;
  const d = Math.sqrt(d2) || 1e-4;
  return resolve(b, nx / d, ny / d, b.r - d, e, 0, 0, fr);
}
function hitSeg(b, s) {
  let t = ((b.x - s.x1) * s.dx + (b.y - s.y1) * s.dy) / s.l2;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  let nx = b.x - (s.x1 + s.dx * t), ny = b.y - (s.y1 + s.dy * t);
  const d2 = nx * nx + ny * ny;
  if (d2 >= b.r * b.r) return -1;
  const d = Math.sqrt(d2) || 1e-4;
  return resolve(b, nx / d, ny / d, b.r - d, s.e, 0, 0, s.fr);
}
function hitPoint(b, x, y, r, e) {
  let nx = b.x - x, ny = b.y - y;
  const rr = b.r + r, d2 = nx * nx + ny * ny;
  if (d2 >= rr * rr) return -1;
  const d = Math.sqrt(d2) || 1e-4;
  return resolve(b, nx / d, ny / d, rr - d, e, 0, 0, 0.002);
}

function stepFlip(f, h) {
  const down = f.press > 0 || f.auto > 0;
  if (down && !f.down) Sfx.flip();
  f.down = down;
  if (down) {
    if (f.a > -FL.up) { f.w = -FL.wUp; f.a += f.w * h; if (f.a < -FL.up) f.a = -FL.up; } else f.w = 0;
  } else if (f.a < FL.rest) { f.w = FL.wDn; f.a += f.w * h; if (f.a > FL.rest) f.a = FL.rest; } else f.w = 0;
}
/* a flipper is a tapered capsule; the surface speed at the contact point is what throws the ball */
function hitFlip(b, f) {
  const dx = f.side * Math.cos(f.a) * f.len, dy = Math.sin(f.a) * f.len;
  let t = ((b.x - f.px) * dx + (b.y - f.py) * dy) / (f.len * f.len);
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  const cx = f.px + dx * t, cy = f.py + dy * t;
  const rr = FL.r0 + (FL.r1 - FL.r0) * t + b.r;
  let nx = b.x - cx, ny = b.y - cy;
  const d2 = nx * nx + ny * ny;
  if (d2 >= rr * rr) return;
  const d = Math.sqrt(d2) || 1e-4;
  nx /= d; ny /= d;
  const rx = cx - f.px, ry = cy - f.py;
  const imp = resolve(b, nx, ny, rr - d, 0.12, f.w * f.side * -ry, f.w * f.side * rx, 0.004);
  if (HEAT.on) { b.flT = run.time; b.flF = f; }
  if (imp > 320 && f.w < 0) {
    spark(cx + nx * 6, cy + ny * 6, PAPER, 4, 200, 0.25);
    if (arena() ? run.m.auto : bossLv()) aimAtBoss(b);
    if (HEAT.on) { heatShot(b, 'flip'); b.shot = { min: b.y, first: 0 }; autoRec().shots++; }
    if (b.vy < -LOB.v && lobOn()) lobStart(b);
  }
}
/* Đấu Trùm with the flippers on automatic: the ball leaves the flipper towards the boss, the way a player who aims would
   send it, instead of wherever the flipper happened to throw it */
function aimAtBoss(b) {
  const o = lvl.boss;
  if (!o || o.off || b.vy > -420 || (b.aimT || 0) > lvl.t) return;
  b.aimT = lvl.t + 0.3;
  const s = Math.hypot(b.vx, b.vy), dx = o.x - b.x + rnd(-AE.aimErr, AE.aimErr), dy = o.y + o.r * 0.5 - b.y;
  /* the straight shot that gets there at this speed, lifted by what gravity takes off on the way */
  const T = Math.hypot(dx, dy) / s, vx = dx / T, vy = (dy - 0.5 * gravity() * T * T) / T, n = Math.hypot(vx, vy) || 1;
  b.vx += ((vx * s) / n - b.vx) * AE.aim; b.vy += ((vy * s) / n - b.vy) * AE.aim;
}

function hitHoop(b, h, py) {
  const y = h.y, xf = h.bx + h.dir * h.w;
  if (b.y < y - h.bh - 30 || b.y > y + 70) return;
  if (Math.abs(b.x - (h.bx + h.dir * h.w * 0.5)) > h.w * 0.5 + 44) return;
  if (h.free && b.flight <= 0) {
    const imp = hitSegXY(b, h.bx, y - h.bh, h.bx, y + 38, 0.5, 0.002);
    if (imp > 60 && (b.x - h.bx) * h.dir > 0 && b.y < y - 2) { b.vx *= 0.16; if (b.vy < 0) b.vy *= 0.55; h.flash = 1; Sfx.thud(); }
  }
  if (hitPoint(b, xf, y, 4, 0.5) > 90) { spark(xf, y, CORAL, 4, 160, 0.3); Sfx.rim(); }
  hitSegXY(b, xf, y + 3, xf - h.dir * 8, y + 38, 0.15, 0.004);
  if (b.dunkCd <= 0 && b.vy > 0) {
    const line = y + 12;
    if (py < line && b.y >= line) {
      const lo = Math.min(xf, h.bx) + 2, hi = Math.max(xf, h.bx) - 2;
      if (b.x > lo && b.x < hi) doDunk(b, h);
    }
  }
}

function collideBalls(a, c) {
  if (a.launch || c.launch || a.held || c.held || a.flight > 0 || c.flight > 0 || a.dead || c.dead) return;
  const dx = c.x - a.x, dy = c.y - a.y, rr = a.r + c.r, d2 = dx * dx + dy * dy;
  if (d2 >= rr * rr || d2 === 0) return;
  const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, pen = (rr - d) / 2;
  a.x -= nx * pen; a.y -= ny * pen; c.x += nx * pen; c.y += ny * pen;
  const vn = (c.vx - a.vx) * nx + (c.vy - a.vy) * ny;
  if (vn < 0) {
    const j = (-1.9 * vn) / 2;
    a.vx -= j * nx; a.vy -= j * ny; c.vx += j * nx; c.vy += j * ny;
    if (vn < -140 && a.clashCd <= 0 && c.clashCd <= 0 && soft()) clash(a, c, a.x + nx * a.r, a.y + ny * a.r);
  }
}

/* ---------- test aid: where the balls spend their time, and how high a flipper shot gets ----------
   Off unless a test switches it on. One record per level: seconds of ball time in cells of HEAT.cell, and for every
   real flipper shot the highest point it reached and the first piece that stopped it. */
const HEAT = { on: false, cell: 12, lv: {} };
/* ---------- the lob: a solid flipper shot flies over the table ----------
   In the timed mode a ball that leaves a flipper going up faster than LOB.v is in the air until it has slowed to LOB.end
   near the top of its arc. It does not bounce off what stands under it, it skims it: every bumper and peg it passes over
   pays once, as if touched. So nothing a player adds to his table can stand between the flippers and the top of it, and
   a shot through a row of bumpers is worth the whole row. (A boss is too tall to fly over; what a ball passes through
   anyway, like a spinner, is not changed.) */
const LOB = { v: 560, end: 220 };
function lobOn() { return run.mode === 'normal' && !bonus() && !S.noLob; }
function lobStart(b) { b.lob = 1; b.lobSeen = []; b.lobN = 0; }
/* a piece under a lobbed ball: it pays once for this shot and the ball goes on */
function lobPass(b, o) {
  const dx = b.x - o.x, dy = b.y - o.y, rr = b.r + o.r;
  if (o.off || o.pen > 0 || dx * dx + dy * dy >= rr * rr || b.lobSeen.indexOf(o) >= 0) return;
  b.lobSeen.push(o); b.lobN++;
  if (b.lobN > run.maxLob) run.maxLob = b.lobN;
  if (b.lobN >= 6) award('lob6');
  if (o.cdHit > 0) return;
  o.cdHit = 0.05;
  const d = Math.hypot(dx, dy) || 1;
  hitObject(o, b, dx / d, dy / d);
  if (live() && b.lobN === 2 && !(S.prof.tut.lob >= 1)) { learnt('lob'); say('Gạt mạnh thì bóng bay vọt lên: lướt qua bumper nào ăn điểm bumper đó, rơi xuống mới nảy', 5.5, true); }
}
function heatRec() {
  const k = run.level;
  return HEAT.lv[k] || (HEAT.lv[k] = { g: new Float32Array(Math.ceil(FW / HEAT.cell) * Math.ceil(FH / HEAT.cell)), t: 0, shots: [], hitHi: 0, hitLo: 0 });
}
/* a shot is over (the next flip, a basket, the drain): keep how high it got */
function heatShot(b, why) {
  const s = b.shot;
  b.shot = null;
  if (s) heatRec().shots.push([Math.round(s.min), s.first ? Math.round(s.first) : 0, why, s.kind || '']);
}
/* the automatic flippers: how often a ball that comes down to them gets past, and why. A ball can only get past between
   the tips: either it fell straight through the gap ("mid"), or it was on a flipper that let it roll off. For those, what
   that flipper's bot was doing just before says why: it chose to miss, it was resting after a flip, it flipped and the
   ball got past all the same ("late"), or it never saw the ball ("blind") */
function autoRec() { return HEAT.auto || (HEAT.auto = { arr: 0, shots: 0, pass: 0, why: {} }); }
function heatPass(b) {
  const A = autoRec(), now = run.time, f = b.flF;
  A.pass++;
  const why = !(f && now - b.flT < 1.2) ? 'mid' : now - (f.dbgMiss || -9) < 1.2 ? 'miss' : now - (f.dbgUp || -9) < 1.2 ? 'late' : now - (f.dbgCd || -9) < 0.6 ? 'cool' : 'blind';
  A.why[why] = (A.why[why] || 0) + 1;
}
function heatTick(h) {
  const r = heatRec(), cw = Math.ceil(FW / HEAT.cell), ch = Math.ceil(FH / HEAT.cell), A = autoRec();
  for (let i = 0; i < balls.length; i++) {
    const b = balls[i];
    if (b.dead || b.launch) continue;
    /* an arrival: the ball comes down past the line a little above the flippers */
    if (b.y < FL.y - 60) b.above = true; else if (b.above && b.y >= FL.y - 36 && b.vy > 0) { b.above = false; A.arr++; }
    const cx = clamp(Math.floor(b.x / HEAT.cell), 0, cw - 1), cy = clamp(Math.floor(b.y / HEAT.cell), 0, ch - 1);
    r.g[cy * cw + cx] += h; r.t += h;
    if (b.shot && b.y < b.shot.min) b.shot.min = b.y;
  }
}
function tick(h) {
  run.time += h;
  if (HEAT.on) heatTick(h);
  stepFlip(flips[0], h); stepFlip(flips[1], h);
  updateObjs(h);
  const g = gravity(), jm = soft();
  for (let i = 0; i < balls.length; i++) {
    const b = balls[i];
    if (b.dead || b.held) continue;
    b.age += h;
    if (b.dunkCd > 0) b.dunkCd -= h;
    if (b.cannon > 0) b.cannon -= h;
    if (b.clashCd > 0) b.clashCd -= h;
    if (b.portCd > 0) b.portCd -= h;
    if (b.life > 0) { b.life -= h; if (b.life <= 0) { popClone(b); continue; } }
    b.vy += g * h;
    if (fxHas(b.type, 'mag') && !b.launch && b.flight <= 0) magnetPull(b, h);
    const py = b.y;
    b.x += b.vx * h; b.y += b.vy * h;
    b.rot += (b.vx * h) / b.r;
    for (let k = 0; k < SEGS.length; k++) {
      const s = SEGS[k], imp = hitSeg(b, s);
      if (imp <= 0) continue;
      if (s.tag === 'wl' || s.tag === 'wr') {
        if (jm && !b.launch && lvl.wpads.length && wallKick(b, s.tag === 'wl' ? -1 : 1)) continue;
        if (imp > 60) boardBank(b, s.tag === 'wr' ? -1 : 1);
      } else if (jm && !b.launch) {
        /* joy mode: the upper part of each slope is a kick pad, and the ceiling never lets a ball hang */
        if (s.tag === 'slope') slopeKick(b, s);
        else if ((s.tag === 'top' || s.tag === 'arc') && b.vy < 220) b.vy = 220;
      }
    }
    if (b.launch) {
      /* a fresh ball flies up through everything and only joins the table near the top */
      if (b.vy > -220 || b.y < 96) b.launch = false;
    } else {
      if (b.saveT > 0) b.saveT -= h;
      if (b.flight > 0) b.flight -= h;
      else if (b.lob) {
        if (b.vy > -LOB.end) b.lob = 0;
        else { const os = lvl.objs; for (let k = 0; k < os.length; k++) { const o = os[k]; if (o.sensor || o.kind === 'boss') hitObj(b, o); else lobPass(b, o); } }
      }
      else { const os = lvl.objs; for (let k = 0; k < os.length; k++) hitObj(b, os[k]); }
      const hs = lvl.hoops;
      for (let k = 0; k < hs.length; k++) hitHoop(b, hs[k], py);
      if (b.noFlip) { if (b.y < FL.y - 70) b.noFlip = false; }
      else { hitFlip(b, flips[0]); hitFlip(b, flips[1]); }
      if (jm) { if (b.vy > 0 && b.y > NET_Y) padBounce(b); }
      /* (Đấu Trùm: a ball that something else is about to save anyway is left to it, and the net stays whole) */
      else if (run.m.net > 0 && lvl.netCd <= 0 && b.vy > 0 && b.y > NET_Y && b.y < NET_Y + 40 && !(b.saveT > 0 && !b.clone && arena())) netSave(b);
    }
    const s2 = b.vx * b.vx + b.vy * b.vy;
    if (s2 > VMAX * VMAX) { const k = VMAX / Math.sqrt(s2); b.vx *= k; b.vy *= k; }
    if (b.y > FH + 44) drainBall(b);
  }
  for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) collideBalls(balls[i], balls[j]);
  for (let i = balls.length - 1; i >= 0; i--) if (balls[i].dead) balls.splice(i, 1);
}
