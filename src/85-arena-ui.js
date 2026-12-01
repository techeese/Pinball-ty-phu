/* ===================== Đấu Trùm: what it looks like and how it is touched ===================== */
const SKILL_POS = [[36, 608], [FW - 36, 608], [36, 556]], SKILL_R = 23;
const ROLE_COL = { grow: SUN, pass: MINT, keep: VIOLET, cash: '#ffb3cc' };

/* the bottom bar: the balls the player owns, the locker-room button, the draw button */
function arenaTrayGeom() {
  const pad = 8, h = 62, y = HUD_H + FH + (TRAY_H - h) / 2;
  const buy = { x: LW - pad - 88, y, w: 88, h }, upg = { x: buy.x - 6 - 70, y, w: 70, h };
  const n = Math.max(1, run.slots), availW = upg.x - 8 - pad, gap = 4;
  const w = Math.min(46, (availW - gap * (n - 1)) / n), x0 = pad + (availW - (w * n + gap * (n - 1))) / 2;
  return { n, w, h, y, x0, gap, buy, upg };
}
function drawCup(c, x, y, s, col) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = col || SUN; c.strokeStyle = INK; c.lineWidth = 1.6; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(-6, -7); c.lineTo(6, -7); c.quadraticCurveTo(6, 3, 0, 4); c.quadraticCurveTo(-6, 3, -6, -7); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.arc(-6.5, -3.5, 3, Math.PI * 0.5, Math.PI * 1.5); c.stroke();
  c.beginPath(); c.arc(6.5, -3.5, 3, -Math.PI * 0.5, Math.PI * 0.5); c.stroke();
  c.fillRect(-1.2, 4, 2.4, 3); c.beginPath(); c.rect(-4.5, 7, 9, 2.4); c.fill(); c.stroke();
  c.restore();
}
function anyUpAffordable() {
  for (const u of AUPS) if (upLv(u.id) < upMax(u) && run.money >= upCost(u)) return true;
  for (const u of ATREE) if (treeLv(u.id) < u.max && AR().cups >= treeCost(u)) return true;
  return false;
}
function drawArenaTray(c) {
  const g = arenaTrayGeom(), y0 = HUD_H + FH, A = AR();
  c.fillStyle = INK; c.fillRect(0, y0, LW, TRAY_H + 2);
  c.fillStyle = 'rgba(255,248,234,.14)'; c.fillRect(0, y0, LW, 2);
  for (let i = 0; i < g.n; i++) {
    const r = slotRect(i, g), t = run.tiles[i];
    rr(c, r.x, r.y, r.w, r.h, 12); c.fillStyle = '#1b2167'; c.fill();
    if (!t) continue;
    const br = Math.min(19, r.w / 2 - 3), cx = r.x + r.w / 2, cy = r.y + r.h / 2 - 1;
    const sc = 1 + 0.32 * Math.sin(Math.min(1, t.pop) * Math.PI) * t.pop;
    if (t.st === 'cool') {
      /* a ball that fell is being pumped up again */
      drawBall(c, cx, cy, br, t.type, fmtS(t.v), 0.35, sc, 0.3);
      c.save(); c.translate(cx, cy); arcProg(c, br + 3, 1 - t.cool / (t.coolMax || 1), MINT, 3); c.restore();
    } else {
      const ob = t.st === 'play' ? ballOf(t) : null;
      drawBall(c, cx, cy, br - (ob ? 2 : 0), t.type, fmtS(ob ? ob.v : t.v), 0.35, sc + (ob ? 0.12 * ob.pop : 0));
      if (ob && ob.id === lvl.lead && (lvl.clutchT > 0 || balls.length > 1)) drawCrown(c, cx, cy - br + 1, 0.82);
    }
  }
  /* the locker room: upgrades, trophies, the road so far */
  const u = g.upg, hot = anyUpAffordable();
  c.fillStyle = 'rgba(0,0,0,.4)'; rr(c, u.x, u.y + 4, u.w, u.h, 14); c.fill();
  rr(c, u.x, u.y, u.w, u.h, 14); c.fillStyle = '#232b78'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = hot ? SUN : 'rgba(255,248,234,.55)'; c.stroke();
  txt(c, 'NÂNG CẤP', u.x + u.w / 2, u.y + 21, 11.5, PAPER);
  drawCup(c, u.x + u.w / 2 - 13, u.y + 43, 1);
  c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = '800 13px ' + FB; c.fillStyle = SUN; c.fillText(fmtS(A.cups), u.x + u.w / 2 - 2, u.y + 44);
  if (hot && !REDUCE) { c.fillStyle = PUNCH; circ(c, u.x + u.w - 7, u.y + 7, 5 + Math.sin(S.rt * 6)); c.fill(); c.lineWidth = 2; c.strokeStyle = PAPER; c.stroke(); }
  /* draw a piece, or sell the one being dragged */
  const b = g.buy, d = S.drag && S.drag.drag && S.drag.gear !== undefined ? A.c.gear[S.drag.gear] : null;
  const sx = S.buyShake > 0 ? Math.sin(S.buyShake * 40) * 4 * S.buyShake : 0;
  c.save(); c.translate(b.x + sx, b.y);
  if (d) {
    c.fillStyle = 'rgba(0,0,0,.4)'; rr(c, 0, 4, b.w, b.h, 14); c.fill();
    rr(c, 0, 0, b.w, b.h, 14); c.fillStyle = PUNCH; c.fill(); c.lineWidth = 2.5; c.strokeStyle = PAPER; c.stroke();
    txt(c, 'BÁN', b.w / 2, 22, 17, PAPER, INK, 4, FD, 400);
    txt(c, '+$' + fmt(gearRefund(d)), b.w / 2, 44, 13.5, PAPER, INK, 3);
    c.restore(); return;
  }
  const room = emptySlots().length > 0, cost = drawCost(), can = room && run.money >= cost;
  const pulse = can && !REDUCE ? 1 + 0.03 * Math.sin(S.rt * 7) : 1;
  c.translate(b.w / 2, b.h / 2); c.scale(pulse, pulse); c.translate(-b.w / 2, -b.h / 2);
  c.fillStyle = can ? PUNCH : 'rgba(0,0,0,.4)'; rr(c, 0, 4, b.w, b.h, 14); c.fill();
  rr(c, 0, 0, b.w, b.h, 14); c.fillStyle = can ? SUN : '#565d99'; c.fill();
  c.lineWidth = 2.5; c.strokeStyle = can ? PAPER : 'rgba(255,248,234,.35)'; c.stroke();
  const ink = can ? INK : 'rgba(255,248,234,.7)';
  if (!room) { txt(c, 'ĐẦY Ô', b.w / 2, 22, 15, ink, null, 0, FD, 400); txt(c, 'gộp hoặc bán', b.w / 2, 44, 11.5, ink); }
  else {
    txt(c, 'BỐC ĐỒ', b.w / 2, 21, 15, ink, null, 0, FD, 400);
    txt(c, '$' + fmt(cost), b.w / 2, 44, 14, ink);
    if (!can) {
      const k = clamp(run.money / cost, 0, 1);
      c.fillStyle = 'rgba(255,248,234,.18)'; rr(c, 8, b.h - 8, b.w - 16, 4, 2); c.fill();
      if (k > 0.02) { c.fillStyle = SUN; rr(c, 8, b.h - 8, (b.w - 16) * k, 4, 2); c.fill(); }
    }
  }
  c.restore();
}

function drawArenaHUD(c) {
  const A = AR(), cd = courtDef(), o = lvl.boss;
  c.fillStyle = INK; c.fillRect(0, 0, LW, HUD_H);
  c.textAlign = 'left'; c.textBaseline = 'middle';
  c.font = '400 16px ' + FD; c.fillStyle = PAPER;
  const lv = 'SÂN ' + (A.court + 1);
  c.fillText(lv, 12, 18);
  const lw = c.measureText(lv).width;
  c.font = '800 12px ' + FB; c.fillStyle = MINT;
  const bl = 'TRÙM ' + Math.min(A.c.boss + 1, cd.bosses.length) + '/' + cd.bosses.length;
  c.fillText(bl, 20 + lw, 19);
  /* who works the flippers: a small switch up here, out of the way of fingers that are busy on the court */
  const man = !run.m.auto, hl = man ? 'TỰ GẠT ×' + trimNum(AE.handK) : 'AUTO', hx = 30 + lw + c.measureText(bl).width;
  c.font = '800 10.5px ' + FB;
  const hb = { x: hx, y: 7, w: Math.ceil(c.measureText(hl).width) + 37, h: 22 }, cy = hb.y + hb.h / 2;
  rr(c, hb.x, hb.y, hb.w, hb.h, 11); c.fillStyle = man ? PAPER : '#232b78'; c.fill();
  c.lineWidth = 1.6; c.strokeStyle = man ? MINT : 'rgba(255,248,234,.5)'; c.stroke();
  rr(c, hb.x + 7, cy - 5, 18, 10, 5); c.fillStyle = man ? '#aab0d6' : MINT; c.fill();
  circ(c, hb.x + (man ? 12 : 20), cy, 3.8); c.fillStyle = man ? INK : PAPER; c.fill();
  c.fillStyle = man ? INK : PAPER; c.fillText(hl, hb.x + 30, cy + 1);
  lvl.handBtn = hb;
  /* money, sound, pause: where every mode has them */
  c.save();
  c.translate(BTN_SND.x - 8, 18);
  const sc = 1 + 0.22 * S.moneyBump;
  c.scale(sc, sc);
  c.textAlign = 'right'; c.font = '400 18px ' + FD; c.fillStyle = SUN;
  c.fillText('$' + fmt(S.moneyShown), 0, 0.5);
  c.restore();
  for (const b of [BTN_SND, BTN_PAUSE]) { rr(c, b.x, b.y, b.w, b.h, 8); c.fillStyle = '#232b78'; c.fill(); }
  c.fillStyle = PAPER; c.strokeStyle = PAPER; c.lineWidth = 2; c.lineCap = 'round';
  let x = BTN_PAUSE.x + BTN_PAUSE.w / 2, y = BTN_PAUSE.y + BTN_PAUSE.h / 2;
  c.fillRect(x - 5.5, y - 6, 4, 12); c.fillRect(x + 1.5, y - 6, 4, 12);
  x = BTN_SND.x + BTN_SND.w / 2; y = BTN_SND.y + BTN_SND.h / 2;
  c.beginPath(); c.moveTo(x - 8, y - 3); c.lineTo(x - 4, y - 3); c.lineTo(x + 1, y - 7); c.lineTo(x + 1, y + 7); c.lineTo(x - 4, y + 3); c.lineTo(x - 8, y + 3); c.closePath(); c.fill();
  if (Sfx.isMuted()) { c.strokeStyle = PUNCH; c.beginPath(); c.moveTo(x + 4, y - 4); c.lineTo(x + 9, y + 4); c.moveTo(x + 9, y - 4); c.lineTo(x + 4, y + 4); c.stroke(); }
  else { c.beginPath(); c.arc(x + 2, y, 5, -0.9, 0.9); c.stroke(); }

  drawHpBar(c, o, cd.name, LW - 24 - CHIP_W - 6);
  drawBallChip(c);
  /* the fire line under it: hits fill it, a full line is BỐC LỬA, which then burns down */
  const pw = LW - 24, fy = 50, fh = 4.5, fx0 = 12;
  rr(c, fx0, fy, pw, fh, 2.2); c.fillStyle = '#232b78'; c.fill();
  if (run.feverT > 0) { rr(c, fx0, fy, pw * clamp(run.feverT / run.m.feverDur, 0, 1), fh, 2.2); c.fillStyle = Math.sin(S.rt * 20) > 0 ? SUN : PUNCH; c.fill(); }
  else if (run.fever > 0.5) { rr(c, fx0, fy, pw * clamp(run.fever / run.feverNeed, 0, 1), fh, 2.2); c.fillStyle = CORAL; c.fill(); }
}
/* a boss's health: it empties from the right; the pale end is what the ball to watch would take off now. `idle` is what
   the bar says while no boss is standing */
function drawHpBar(c, o, idle, w) {
  const bump = REDUCE ? 0 : S.hpBump, px = 12 + (bump > 0.3 ? Math.sin(S.rt * 70) * 2 * bump : 0), py = 31 - bump * 1.2, pw = w || LW - 24, ph = 15 + bump * 2.4;
  rr(c, px, py, pw, ph, 7.5); c.fillStyle = '#232b78'; c.fill();
  const gone = clamp(S.progShown, 0, 1), left = 1 - gone, next = clamp(S.prevShown, gone, 1) - gone;
  const hot = !!o && lvl.clutchT > 0 && S.screen === 'play';
  c.save(); rr(c, px, py, pw, ph, 7.5); c.clip();
  /* what the last blows took: it stays lit for a moment before it drains away */
  const was = 1 - clamp(S.hpGhost, 0, gone);
  if (o && was - left > 0.003) { c.fillStyle = SUN; c.fillRect(px + pw * left, py, pw * (was - left), ph); }
  if (o && left > 0.002) {
    c.fillStyle = PUNCH; c.fillRect(px, py, pw * left, ph);
    c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(px, py + 2, pw * left, 3);
    if (next > 0.004) { c.fillStyle = hot ? 'rgba(255,248,234,.75)' : 'rgba(255,248,234,.45)'; c.fillRect(px + pw * Math.max(0, left - next), py, pw * Math.min(left, next), ph); }
  }
  c.restore();
  const beat = hot && !REDUCE ? 0.5 + 0.5 * Math.sin(S.rt * 10) : 0;
  rr(c, px, py, pw, ph, 7.5); c.lineWidth = hot ? 2.5 + beat : 2; c.strokeStyle = hot && beat > 0.5 ? SUN : PAPER; c.stroke();
  const label = !o ? idle : hot ? 'MỘT CÚ NỮA LÀ HẠ' : o.def.name + ' · ' + fmt(Math.max(0, o.hp)) + ' / ' + fmt(o.hpMax);
  txt(c, label, px + pw / 2, py + ph / 2, 11.5, PAPER, INK, 3.2);
}

/* the slots: empty ones are a dashed ring; while a piece is carried, every place it can go lights up */
function drawArenaSlots(c) {
  const A = AR(), n = slotsOpen(), d = S.drag && S.drag.drag && S.drag.gear !== undefined ? S.drag : null, dg = d ? A.c.gear[d.gear] : null;
  for (let i = 0; i < lvl.slots.length; i++) {
    const p = lvl.slots[i], g = A.c.gear[i];
    if (i >= n) {
      if (i !== n) continue;
      /* the next slot money can open */
      c.globalAlpha = 0.5; c.setLineDash([2, 6]); c.lineWidth = 2; c.strokeStyle = PAPER; circ(c, p[0], p[1], GEAR_R - 2); c.stroke(); c.setLineDash([]);
      c.fillStyle = PAPER; rr(c, p[0] - 5, p[1] - 2, 10, 8, 2); c.fill();
      c.lineWidth = 2; c.beginPath(); c.arc(p[0], p[1] - 3, 3.2, Math.PI, 0); c.stroke();
      c.globalAlpha = 1;
      continue;
    }
    if (g && !(d && d.gear === i)) {
      if (d) { c.lineWidth = 3.5; c.strokeStyle = canMergeGear(dg, g) ? SUN : 'rgba(255,248,234,.4)'; circ(c, p[0], p[1], (lvl.gearAt[i] ? lvl.gearAt[i].r : GEAR_R) + 6 + (canMergeGear(dg, g) && !REDUCE ? Math.sin(S.rt * 9) * 1.5 : 0)); c.stroke(); }
      continue;
    }
    c.setLineDash([5, 6]); c.lineWidth = 2; c.strokeStyle = d ? MINT : 'rgba(255,248,234,.3)'; circ(c, p[0], p[1], GEAR_R - 1); c.stroke(); c.setLineDash([]);
    if (!d) { c.strokeStyle = 'rgba(255,248,234,.3)'; c.beginPath(); c.moveTo(p[0] - 5, p[1]); c.lineTo(p[0] + 5, p[1]); c.moveTo(p[0], p[1] - 5); c.lineTo(p[0], p[1] + 5); c.stroke(); }
  }
}

/* one piece of gear: its picture on a round plate, its tier, what it gives, and whether it is resting or banned */
function gearArt(c, key, r) {
  c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 2;
  if (key === 'cone') {
    c.fillStyle = '#ff6a3d';
    c.beginPath(); c.moveTo(0, -13); c.lineTo(9, 7); c.lineTo(-9, 7); c.closePath(); c.fill(); c.stroke();
    rr(c, -12, 7, 24, 5, 2); c.fill(); c.stroke();
    c.strokeStyle = PAPER; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-3.6, -4); c.lineTo(3.6, -4); c.moveTo(-6.2, 2); c.lineTo(6.2, 2); c.stroke();
  } else if (key === 'board') {
    rr(c, -13, -12, 26, 18, 3); c.fillStyle = '#fff'; c.fill(); c.stroke();
    c.strokeStyle = PUNCH; c.lineWidth = 2; c.strokeRect(-5, -6, 10, 8);
    c.strokeStyle = '#ff6a3d'; c.lineWidth = 3; c.beginPath(); c.moveTo(-7, 8); c.lineTo(7, 8); c.stroke();
    c.strokeStyle = INK; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-6, 9); c.lineTo(-3, 14); c.moveTo(0, 9); c.lineTo(0, 14); c.moveTo(6, 9); c.lineTo(3, 14); c.stroke();
  } else if (key === 'shoe') {
    c.fillStyle = '#fff';
    c.beginPath(); c.moveTo(-12, 6); c.lineTo(-12, -6); c.quadraticCurveTo(-8, -11, -4, -7); c.lineTo(0, -1); c.quadraticCurveTo(9, 0, 13, 5); c.lineTo(13, 6); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = PUNCH; rr(c, -13, 6, 27, 4.5, 2); c.fill(); c.stroke();
    c.lineWidth = 1.6; c.beginPath(); c.moveTo(-5, -5); c.lineTo(-1.5, -7.5); c.moveTo(-2.5, -1.5); c.lineTo(1, -4); c.stroke();
    /* which way it sends the ball */
    c.strokeStyle = INK; c.lineWidth = 2.2; c.beginPath(); c.moveTo(6, -6); c.lineTo(6, -14); c.moveTo(2.5, -10.5); c.lineTo(6, -14); c.lineTo(9.5, -10.5); c.stroke();
  } else if (key === 'bottle') {
    c.fillStyle = '#8fd3ff'; rr(c, -7, -7, 14, 21, 4); c.fill(); c.stroke();
    c.fillStyle = '#fff'; rr(c, -4, -12, 8, 6, 2); c.fill(); c.stroke();
    c.fillStyle = PUNCH; rr(c, -5, -15.5, 10, 4, 1.5); c.fill(); c.stroke();
    c.fillStyle = '#fff'; c.fillRect(-7, 1, 14, 6); c.lineWidth = 1.4; c.strokeRect(-7, 1, 14, 6);
    c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(-4.5, -5, 2.4, 5);
  }
}
function drawGear(c, o) {
  const d = S.drag, lifted = !!d && d.drag && d.gear === o.slot, pen = o.pen > 0, g = GEAR[o.gear];
  c.save();
  if (lifted) c.globalAlpha = 0.28;
  if (o.gear === 'pig' || o.gear === 'fan' || o.gear === 'feed') {
    /* the game's own piggy bank, rotor and cannon */
    if (o.gear === 'feed' && lvl.boss) o.aim = Math.atan2(lvl.boss.y - o.y, lvl.boss.x - o.x);
    drawObj(c, o, true);
    c.translate(o.x, o.y);
  } else {
    c.translate(o.x, o.y);
    const spent = o.gear === 'board' && balls.length > 0 && balls.every((b) => b.brd && b.brd[o.uid]);
    const rest = o.cd > 0 || spent, s = rest ? 0.88 : 1 + 0.26 * o.pulse * o.pulse;
    c.save(); c.scale(s, s);
    c.fillStyle = SHADOW; circ(c, 2, 4, o.r); c.fill();
    c.fillStyle = rest ? '#9aa0c8' : ROLE_COL[g.role]; circ(c, 0, 0, o.r); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2.5; circ(c, 0, 0, o.r - 4.5); c.stroke();
    c.lineWidth = 2.5; c.strokeStyle = INK; circ(c, 0, 0, o.r); c.stroke();
    c.save(); c.scale(0.86, 0.86); gearArt(c, o.gear, o.r); c.restore();
    if (o.flash > 0) { c.globalAlpha = (lifted ? 0.28 : 1) * o.flash * 0.8; c.fillStyle = '#fff'; circ(c, 0, 0, o.r); c.fill(); c.globalAlpha = lifted ? 0.28 : 1; }
    c.restore();
    if (o.cd > 0) arcProg(c, o.r + 4.5, 1 - o.cd / (o.cdMax || 1), PAPER, 3);
  }
  const rr0 = Math.min(o.r, 22);
  if (pen) {
    c.fillStyle = 'rgba(16,21,74,.66)'; circ(c, 0, 0, rr0 + 2); c.fill();
    txt(c, 'PHẠT', 0, 0, 11, PUNCH, INK, 3);
    arcProg(c, rr0 + 5, o.pen / AE.banT, PUNCH, 3);
  }
  /* tier, top right; what it gives, underneath */
  if (o.tier > 1) {
    circ(c, rr0 * 0.78, -rr0 * 0.78, 8); c.fillStyle = INK; c.fill(); c.lineWidth = 1.6; c.strokeStyle = PAPER; c.stroke();
    txt(c, '' + o.tier, rr0 * 0.78, -rr0 * 0.78, 10.5, SUN);
  }
  if (!pen) txt(c, o.label, 0, rr0 + 10, 10.5, PAPER, INK, 3);
  c.restore();
}

/* the boss: one funny fellow put together from a look. He watches the ball, flinches when hit, raises his hands to block,
   gets plasters as his health goes, and flies off when it is gone */
function drawBoss(c, o) {
  const lk = o.def.look, r = o.r, t = S.rt, hpf = clamp(o.hp / o.hpMax, 0, 1);
  let ox = 0, oy = REDUCE ? 0 : Math.sin(t * 2.2) * 2, rot = 0, sx = 1, sy = 1, alpha = 1;
  if (o.st === 'in') { const u = clamp(o.stT / 1, 0, 1); oy -= u * u * 230; }
  else if (o.st === 'out') { const u = 1 - clamp(o.stT / 1.5, 0, 1); ox = u * 250; oy = -u * 330 + u * u * 120; rot = u * 9; sx = sy = 1 - u * 0.5; alpha = 1 - Math.max(0, u - 0.7) / 0.3; }
  else if (o.hurt > 0) { sx = 1 + 0.17 * o.hurt; sy = 1 - 0.15 * o.hurt; ox = REDUCE ? 0 : Math.sin(t * 60) * 3 * o.hurt; }
  if (o.st === 'tele' && !REDUCE) ox += Math.sin(t * 46) * 2.2;
  /* reeling: he sways on his feet */
  if (o.stun > 0 && o.st !== 'out' && !REDUCE) rot = Math.sin(t * 5) * 0.12;
  if (o.st !== 'in' && o.st !== 'out' && !REDUCE) { ox += o.kx || 0; oy += o.ky || 0; }
  c.save();
  c.translate(o.x + ox, o.y + oy);
  c.globalAlpha = alpha;
  if (o.st !== 'out') { c.fillStyle = SHADOW; c.beginPath(); c.ellipse(3, r + 3 - oy * 0.4, r * 0.86, 9, 0, 0, TAU); c.fill(); }
  c.rotate(rot); c.scale(sx, sy);
  c.lineJoin = 'round'; c.lineCap = 'round';
  /* arms: hands down by the sides, up and open when he blocks */
  const a = o.arm || 0;
  for (const s of [-1, 1]) {
    const hx = s * lerp(r + 7, r * 0.72, a), hy = lerp(10, -r - 8, a), hr = lerp(10, 13, a);
    c.strokeStyle = INK; c.lineWidth = 9; c.beginPath(); c.moveTo(s * r * 0.7, 2); c.lineTo(hx, hy); c.stroke();
    c.strokeStyle = lk.body; c.lineWidth = 5; c.beginPath(); c.moveTo(s * r * 0.7, 2); c.lineTo(hx, hy); c.stroke();
    circ(c, hx, hy, hr); c.fillStyle = lk.trim === INK ? PAPER : lk.trim; c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
  }
  /* body */
  const body = () => {
    if (lk.shape === 'box') rr(c, -r * 0.9, -r * 0.92, r * 1.8, r * 1.86, 13);
    else if (lk.shape === 'tall') { c.beginPath(); c.ellipse(0, 0, r * 0.8, r * 1.02, 0, 0, TAU); }
    else circ(c, 0, 0, r);
  };
  body(); c.fillStyle = lk.body; c.fill();
  c.save(); body(); c.clip();
  c.fillStyle = lk.trim; c.fillRect(-r, r * 0.34, r * 2, r * 0.9);
  c.fillStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.ellipse(-r * 0.36, -r * 0.5, r * 0.34, r * 0.2, -0.5, 0, TAU); c.fill();
  if (o.hurt > 0.05) { c.globalAlpha = alpha * o.hurt * 0.7; c.fillStyle = '#fff'; c.fillRect(-r, -r * 1.1, r * 2, r * 2.2); c.globalAlpha = alpha; }
  c.restore();
  body(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
  if (lk.num) txt(c, lk.num, 0, r * 0.64, lk.num.length > 2 ? 12 : 15, lk.numCol || (lk.trim === INK || lk.trim === '#232b78' ? PAPER : INK), null, 0, FD, 400);

  /* hat */
  c.strokeStyle = INK; c.lineWidth = 2.5;
  const top = lk.shape === 'tall' ? -r * 1.02 : lk.shape === 'box' ? -r * 0.92 : -r;
  switch (lk.hat) {
    case 'band': c.strokeStyle = INK; c.lineWidth = 9; c.beginPath(); c.arc(0, 0, r * (lk.shape === 'round' ? 0.94 : 0.78), Math.PI * 1.2, Math.PI * 1.8); c.stroke();
      c.strokeStyle = lk.trim === INK ? PAPER : lk.trim; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, r * (lk.shape === 'round' ? 0.94 : 0.78), Math.PI * 1.2, Math.PI * 1.8); c.stroke(); break;
    case 'cap': case 'whistle':
      c.beginPath(); c.arc(0, top + 13, r * 0.62, Math.PI, 0); c.closePath(); c.fillStyle = lk.hat === 'whistle' ? INK : lk.trim === PAPER ? PUNCH : lk.trim; c.fill(); c.stroke();
      rr(c, 0, top + 9, r * 0.82, 6, 3); c.fill(); c.stroke(); break;
    case 'crown':
      c.beginPath(); c.moveTo(-20, top + 8); c.lineTo(-22, top - 14); c.lineTo(-10, top - 3); c.lineTo(0, top - 18); c.lineTo(10, top - 3); c.lineTo(22, top - 14); c.lineTo(20, top + 8); c.closePath();
      c.fillStyle = SUN; c.fill(); c.stroke(); c.fillStyle = PUNCH; circ(c, 0, top - 1, 3); c.fill(); break;
    case 'helmet':      /* a builder's hard hat */
      c.beginPath(); c.arc(0, top + 10, r * 0.6, Math.PI, 0); c.closePath(); c.fillStyle = SUN; c.fill(); c.stroke();
      rr(c, -r * 0.74, top + 7, r * 1.48, 7, 3); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(0, top + 10 - r * 0.6); c.lineTo(0, top + 7); c.stroke(); break;
    case 'tophat':      /* a banker's top hat */
      rr(c, -r * 0.4, top - r * 0.52, r * 0.8, r * 0.62, 3); c.fillStyle = INK; c.fill(); c.stroke();
      c.fillStyle = lk.trim; c.fillRect(-r * 0.4 + 1.5, top - r * 0.06, r * 0.8 - 3, r * 0.12);
      rr(c, -r * 0.66, top + r * 0.08, r * 1.32, 7, 3); c.fillStyle = INK; c.fill(); c.stroke(); break;
    case 'visor':       /* a dealer's green eyeshade */
      c.beginPath(); c.ellipse(0, top + 14, r * 0.8, r * 0.22, 0, Math.PI, 0); c.closePath(); c.fillStyle = '#1fae82'; c.fill(); c.stroke();
      rr(c, -r * 0.5, top + 6, r, 7, 3); c.fillStyle = lk.trim; c.fill(); c.stroke(); break;
    case 'comb':
      c.fillStyle = '#ff3b30';
      for (const q of [-10, 0, 10]) { circ(c, q, top - 2 - (q === 0 ? 4 : 0), 7); c.fill(); c.stroke(); }
      break;
    case 'antenna':
      c.beginPath(); c.moveTo(0, top); c.lineTo(0, top - 15); c.stroke();
      circ(c, 0, top - 18, 4.5); c.fillStyle = Math.sin(t * 6) > 0 ? PUNCH : SUN; c.fill(); c.stroke(); break;
    case 'bulb':
      circ(c, 0, top - 6, 11); c.fillStyle = Math.sin(t * 9) > -0.3 ? '#fff6c2' : '#8a8f6a'; c.fill(); c.stroke(); break;
    case 'mop':
      c.strokeStyle = INK; c.lineWidth = 6;
      for (let q = -3; q <= 3; q++) { c.beginPath(); c.moveTo(q * 6, top + 6); c.quadraticCurveTo(q * 8, top - 8, q * 9 + Math.sin(t * 3 + q) * 2, top + 14); c.stroke(); }
      c.strokeStyle = PAPER; c.lineWidth = 3;
      for (let q = -3; q <= 3; q++) { c.beginPath(); c.moveTo(q * 6, top + 6); c.quadraticCurveTo(q * 8, top - 8, q * 9 + Math.sin(t * 3 + q) * 2, top + 14); c.stroke(); }
      break;
    case 'board':
      /* a hoop that grew a face: the backboard is the hat */
      rr(c, -24, top - 26, 48, 30, 4); c.fillStyle = '#fff'; c.fill(); c.stroke();
      c.strokeStyle = PUNCH; c.lineWidth = 2; c.strokeRect(-9, top - 16, 18, 13);
      c.strokeStyle = '#ff6a3d'; c.lineWidth = 4; c.beginPath(); c.moveTo(-13, top + 5); c.lineTo(13, top + 5); c.stroke();
      break;
    default: if (HAT_MORE[lk.hat]) HAT_MORE[lk.hat](c, r, top, lk);     /* (the hats of the later chapters: 76-story-more.js) */
  }

  /* face */
  const out = o.st === 'out', ouch = o.hurt > 0.45, stun = o.stun > 0, ey = -r * 0.2, ex = r * 0.34, er = lk.eye === 'dot' ? 4 : 9.5;
  let lx = 0, ly = 0;
  if (!out && !ouch) {
    /* he keeps an eye on the nearest ball */
    let best = null, bd = 1e9;
    for (const b of balls) { const d = Math.hypot(b.x - o.x, b.y - o.y); if (d < bd) { bd = d; best = b; } }
    if (best) { const d = Math.hypot(best.x - o.x, best.y - o.y) || 1; lx = ((best.x - o.x) / d) * 3.4; ly = ((best.y - o.y) / d) * 3.4; }
  }
  c.strokeStyle = INK; c.lineWidth = 2.2;
  for (const s of [-1, 1]) {
    const cx = s * ex;
    if (out || stun) { c.lineWidth = 3; c.beginPath(); c.moveTo(cx - 5, ey - 5); c.lineTo(cx + 5, ey + 5); c.moveTo(cx + 5, ey - 5); c.lineTo(cx - 5, ey + 5); c.stroke(); c.lineWidth = 2.2; continue; }
    /* screwed shut: > < */
    if (ouch) { c.lineWidth = 3; c.beginPath(); c.moveTo(cx + s * 6, ey - 5); c.lineTo(cx - s * 4, ey); c.lineTo(cx + s * 6, ey + 5); c.stroke(); c.lineWidth = 2.2; continue; }
    if (lk.eye === 'dot') { circ(c, cx + lx * 0.5, ey + ly * 0.5, er); c.fillStyle = lk.body === INK || lk.body === '#232b78' ? SUN : INK; c.fill(); continue; }
    circ(c, cx, ey, er); c.fillStyle = '#fff'; c.fill(); c.stroke();
    circ(c, cx + lx, ey + ly, 4); c.fillStyle = INK; c.fill();
    if (lk.eye === 'sleepy') { c.fillStyle = lk.body; c.beginPath(); c.arc(cx, ey, er + 0.5, Math.PI, 0); c.closePath(); c.fill(); c.beginPath(); c.moveTo(cx - er, ey); c.lineTo(cx + er, ey); c.stroke(); }
    if (lk.eye === 'angry' || o.st === 'block' || o.st === 'tele') { c.lineWidth = 3.2; c.beginPath(); c.moveTo(cx - s * 11, ey - 14); c.lineTo(cx + s * 7, ey - 8); c.stroke(); c.lineWidth = 2.2; }
    if (lk.eye === 'glasses') { c.lineWidth = 2.8; circ(c, cx, ey, er + 3); c.stroke(); c.lineWidth = 2.2; }
  }
  if (lk.eye === 'glasses' && !out && !ouch && !stun) { c.lineWidth = 2.8; c.beginPath(); c.moveTo(-ex + er + 3, ey); c.lineTo(ex - er - 3, ey); c.stroke(); }
  /* mouth */
  const my = r * 0.14;
  c.lineWidth = 2.6; c.strokeStyle = INK;
  if (out) { c.beginPath(); c.moveTo(-9, my + 6); c.quadraticCurveTo(0, my - 4, 9, my + 6); c.stroke(); }
  else if (ouch) { c.beginPath(); c.ellipse(0, my + 3, 7, 9, 0, 0, TAU); c.fillStyle = INK; c.fill(); }
  else if (o.st === 'block') { rr(c, -11, my - 2, 22, 10, 3); c.fillStyle = '#fff'; c.fill(); c.stroke(); c.lineWidth = 1.4; c.beginPath(); c.moveTo(-4, my - 2); c.lineTo(-4, my + 8); c.moveTo(4, my - 2); c.lineTo(4, my + 8); c.stroke(); }
  else if (o.st === 'tele' || (o.talk && Math.sin(t * 16) > 0)) { c.beginPath(); c.ellipse(0, my + 3, 6, 5, 0, 0, TAU); c.fillStyle = INK; c.fill(); }
  else if (hpf < 0.3) { c.beginPath(); c.moveTo(-10, my + 4); c.quadraticCurveTo(-5, my - 2, 0, my + 4); c.quadraticCurveTo(5, my + 10, 10, my + 4); c.stroke(); }
  else { c.beginPath(); c.moveTo(-10, my); c.quadraticCurveTo(0, my + 9, 11, my - 2); c.stroke(); }
  if (lk.hat === 'whistle' && !out) { rr(c, 6, my - 1, 13, 8, 3); c.fillStyle = SUN; c.fill(); c.lineWidth = 2; c.stroke(); }
  /* the worse it goes for him, the more plasters and sweat */
  if (hpf < 0.6 && !out) {
    c.save(); c.translate(-r * 0.5, -r * 0.62); c.rotate(-0.5);
    rr(c, -9, -3.5, 18, 7, 3); c.fillStyle = '#f6d7b0'; c.fill(); c.lineWidth = 1.6; c.stroke();
    if (hpf < 0.3) { c.rotate(1.4); rr(c, -9, -3.5, 18, 7, 3); c.fill(); c.stroke(); }
    c.restore();
  }
  if (hpf < 0.3 && !out && !REDUCE) {
    c.fillStyle = '#9fe3ff'; c.lineWidth = 1.5;
    for (const q of [0, 1]) { const u = (t * 1.3 + q * 0.5) % 1; c.globalAlpha = alpha * (1 - u); c.beginPath(); c.ellipse((q ? 1 : -1) * (r * 0.9 + u * 6), -r * 0.4 + u * 22, 3, 4.5, 0, 0, TAU); c.fill(); c.stroke(); }
    c.globalAlpha = alpha;
  }
  /* on guard: a shield round him, one bright stretch for every hit it can still take */
  if (o.st === 'block') {
    const n = Math.max(1, o.guardMax | 0), gap = 0.1, seg = TAU / n, gf = o.gflash || 0, R = r + 13 + gf * 3;
    c.save();
    c.rotate(REDUCE ? 0 : t * 0.5);
    c.globalAlpha = alpha * (0.16 + 0.2 * gf); c.fillStyle = '#aab4ff'; circ(c, 0, 0, R); c.fill();
    c.globalAlpha = alpha; c.lineCap = 'butt';
    for (let i = 0; i < n; i++) {
      const on = i < o.guard;
      c.strokeStyle = INK; c.lineWidth = 9; c.beginPath(); c.arc(0, 0, R, i * seg + gap, (i + 1) * seg - gap); c.stroke();
      c.strokeStyle = on ? (gf > 0.5 ? '#fff' : '#aab4ff') : '#3a4391'; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, R, i * seg + gap, (i + 1) * seg - gap); c.stroke();
    }
    c.restore();
  }
  if (stun && !REDUCE) { c.fillStyle = SUN; for (let q = 0; q < 3; q++) { const an = t * 5 + (q * TAU) / 3; circ(c, Math.cos(an) * 24, top - 10 + Math.sin(an) * 6, 4); c.fill(); c.lineWidth = 1.5; c.strokeStyle = INK; c.stroke(); } }
  c.restore();
  /* an exclamation mark while he winds up, and how many more hits would spoil the move */
  if (o.st === 'tele') {
    const k = 1 + 0.2 * Math.sin(t * 20), need = cutNeed(o);
    txt(c, '!', o.x + r + 14, o.y - r - 2, 30 * k, PUNCH, PAPER, 5, FD, 400);
    for (let i = 0; i < need; i++) { circ(c, o.x - (need - 1) * 6 + i * 12, o.y + r + 13, 4); c.fillStyle = i < o.cut ? MINT : 'rgba(16,21,74,.55)'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = PAPER; c.stroke(); }
  }
  if (o.st === 'block') txt(c, 'PHÁ THỦ: ' + Math.max(0, o.guard), o.x, o.y + r + 30, 12.5, PAPER, INK, 4, FB, 800);
  else if (o.stun > 0 && o.st !== 'out') txt(c, 'CHOÁNG ×' + AE.dizzyK + ' · ' + Math.ceil(o.stun) + 's', o.x, o.y + r + 16, 12.5, MINT, INK, 4, FB, 800);
}
/* the running streak, in the top left corner of the court: the count jumps with every hit, the bar under it is the time left to land the next one */
function drawStreak(c) {
  const n = lvl.streak | 0;
  if (n < 3 || S.demo || S.screen !== 'play') return;
  const pop = REDUCE ? 0 : lvl.streakPop, left = clamp(lvl.streakT / AE.streakT, 0, 1), col = n >= 50 ? PUNCH : n >= 10 ? SUN : PAPER;
  c.save();
  c.translate(52, 106); c.rotate(-0.1);
  c.globalAlpha = Math.min(1, lvl.streakT / 0.25);
  txt(c, 'LIÊN HOÀN', 0, -25, 10.5, PAPER, INK, 3.5, FB, 800);
  c.save(); c.scale(1 + 0.4 * pop, 1 + 0.4 * pop); txt(c, '' + n, 0, 0, n >= 100 ? 26 : 33, col, INK, 7, FD, 400); c.restore();
  txt(c, '+' + Math.round((streakK() - 1) * 100) + '%', 0, 23, 12, MINT, INK, 3.5, FB, 800);
  rr(c, -22, 33, 44, 5, 2.5); c.fillStyle = 'rgba(16,21,74,.7)'; c.fill();
  if (left > 0.02) { rr(c, -22, 33, 44 * left, 5, 2.5); c.fillStyle = left < 0.3 ? PUNCH : PAPER; c.fill(); }
  c.restore();
}
/* a boss has just gone down: the stamp lands on the spot where he stood */
function drawKO(c) {
  if (!(lvl.ko > 0) || S.demo) return;
  const u = 1 - lvl.ko / 1.5, at = arena() ? courtDef().boss || BOSS_AT : BOSS_AT;
  const sc = REDUCE ? 1 : 1 + 2.4 * Math.max(0, 1 - u / 0.13), a = u > 0.72 ? Math.max(0, 1 - (u - 0.72) / 0.28) : Math.min(1, u / 0.05);
  c.save();
  c.globalAlpha = a;
  c.translate(at[0], at[1] + 4); c.rotate(-0.14); c.scale(sc, sc);
  /* a burst behind the letters */
  c.fillStyle = SUN; c.strokeStyle = INK; c.lineWidth = 3; c.lineJoin = 'round';
  c.beginPath();
  for (let i = 0; i < 24; i++) { const an = (i * TAU) / 24 + (REDUCE ? 0 : S.rt * 0.6), rad = i % 2 ? 62 : 92; if (i) c.lineTo(Math.cos(an) * rad, Math.sin(an) * rad * 0.72); else c.moveTo(Math.cos(an) * rad, Math.sin(an) * rad * 0.72); }
  c.closePath(); c.fill(); c.stroke();
  txt(c, 'K.O.!', 3, 5, lvl.koBig ? 62 : 54, INK, INK, 10, FD, 400);
  txt(c, 'K.O.!', 0, 0, lvl.koBig ? 62 : 54, PUNCH, PAPER, 9, FD, 400);
  c.restore();
}
function wrapText(c, s, maxW) {
  const words = s.split(' '), out = [];
  let line = '';
  for (const w of words) {
    const tr = line ? line + ' ' + w : w;
    if (line && c.measureText(tr).width > maxW) { out.push(line); line = w; } else line = tr;
  }
  if (line) out.push(line);
  return out;
}
function drawBossTalk(c, o) {
  const tk = o.talk;
  if (!tk) return;
  const right = o.x <= FW / 2, maxW = 128;
  c.font = '800 12.5px ' + FB;
  const lines = wrapText(c, tk.text, maxW).slice(0, 4);
  let w = 0;
  for (const l of lines) w = Math.max(w, c.measureText(l).width);
  w += 18;
  const h = lines.length * 15 + 12, bx = clamp(right ? o.x + o.r + 16 : o.x - o.r - 16 - w, WL + 6, WR - 6 - w), by = clamp(o.y - o.r - 4, WT + 6, 200);
  const a = clamp(Math.min(tk.t, tk.d - tk.t) * 6, 0, 1);
  c.save(); c.globalAlpha = a;
  c.fillStyle = PAPER; c.strokeStyle = INK; c.lineWidth = 2.5; c.lineJoin = 'round';
  rr(c, bx, by, w, h, 10); c.fill(); c.stroke();
  const tx = right ? bx : bx + w, ty = by + Math.min(h - 10, 22);
  c.beginPath(); c.moveTo(tx, ty - 6); c.lineTo(tx + (right ? -11 : 11), ty + 2); c.lineTo(tx, ty + 6); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(tx, ty - 6); c.lineTo(tx + (right ? -11 : 11), ty + 2); c.lineTo(tx, ty + 6); c.stroke();
  c.fillStyle = INK; c.textAlign = 'left'; c.textBaseline = 'middle';
  for (let i = 0; i < lines.length; i++) c.fillText(lines[i], bx + 9, by + 14 + i * 15);
  c.restore();
}
/* the skill buttons in the two bottom corners, outside the slopes */
function drawSkills(c) {
  for (let i = 0; i < SKILLS.length; i++) {
    const sk = SKILLS[i], p = SKILL_POS[i];
    if (!skillOpen(sk)) continue;
    const left = skillLeft(sk), rdy = left <= 0, k = rdy && !REDUCE ? 1 + 0.04 * Math.sin(S.rt * 6 + i) : 1;
    c.save(); c.translate(p[0], p[1]); c.scale(k, k);
    c.fillStyle = 'rgba(0,0,0,.35)'; circ(c, 0, 3, SKILL_R); c.fill();
    circ(c, 0, 0, SKILL_R); c.fillStyle = rdy ? (i === 0 ? SUN : i === 1 ? MINT : PUNCH) : '#3a4391'; c.fill();
    c.lineWidth = 2.5; c.strokeStyle = rdy ? PAPER : 'rgba(255,248,234,.4)'; c.stroke();
    c.strokeStyle = rdy ? INK : 'rgba(255,248,234,.6)'; c.fillStyle = c.strokeStyle; c.lineWidth = 2.6; c.lineCap = 'round'; c.lineJoin = 'round';
    if (sk.id === 'dunk') {
      /* a ball coming down through a rim */
      c.beginPath(); c.ellipse(0, 7, 11, 4, 0, 0, TAU); c.stroke();
      circ(c, 0, -5, 6.5); c.stroke();
      c.beginPath(); c.moveTo(-12, -9); c.lineTo(-12, -2); c.moveTo(12, -9); c.lineTo(12, -2); c.stroke();
    } else if (sk.id === 'timeout') {
      /* the referee's T */
      c.lineWidth = 4; c.beginPath(); c.moveTo(-10, -7); c.lineTo(10, -7); c.moveTo(0, -7); c.lineTo(0, 10); c.stroke();
    } else {
      c.beginPath(); c.moveTo(-10, -8); c.lineTo(-1, 0); c.lineTo(-10, 8); c.moveTo(1, -8); c.lineTo(10, 0); c.lineTo(1, 8); c.stroke();
    }
    if (!rdy) { arcProg(c, SKILL_R + 0.5, 1 - left / skillCd(sk), PAPER, 3.5); txt(c, '' + Math.ceil(left), 0, 0, 15, PAPER, INK, 4, FD, 400); }
    c.restore();
  }
}
function drawArenaOver(c) {
  if (S.demo) return;
  drawSkills(c);
  if (lvl.boss) drawBossTalk(c, lvl.boss);
  drawKO(c);
  /* the lesson about tapping him: a ring that closes on him and a fingertip */
  const k = S.coach, o = lvl.boss;
  if (k && k.kind === 'boss' && o && S.screen === 'play' && !S.paused) {
    const u = REDUCE ? 0.5 : (S.rt * 1.6) % 1;
    c.save();
    c.globalAlpha = 1 - u; c.strokeStyle = SUN; c.lineWidth = 4; circ(c, o.x, o.y, o.r + 30 - 22 * u); c.stroke();
    c.globalAlpha = 1; c.translate(o.x + 26, o.y + 30 + (u < 0.5 ? 0 : 5));
    c.fillStyle = 'rgba(16,21,74,.35)'; circ(c, 1.5, 3, 10.5); c.fill();
    c.fillStyle = PAPER; circ(c, 0, 0, u < 0.5 ? 8.5 : 10.5); c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
    c.restore();
  }
}
/* the piece being carried, a little above the finger */
function drawArenaDrag(c) {
  const d = S.drag;
  if (!d || !d.drag || d.gear === undefined) return;
  const o = lvl.gearAt[d.gear];
  if (!o) return;
  const ghost = Object.assign({}, o, { x: d.x, y: d.y - HUD_H - 30, slot: -1, pulse: 0.6, pen: 0, cd: 0 });
  c.save(); c.translate(0, HUD_H);
  drawGear(c, ghost);
  c.restore();
}

/* ---------- touch ---------- */
/* true when the press was for the bar, a skill or a piece of gear; false lets it through to the flippers */
/* a press on free ground. With the flippers on automatic it is never a flipper press: it is a throw at the boss, wherever
   on the court or the tray the finger lands. With the player working the flippers it flips, and only a tap on the boss
   himself is a throw */
function courtTap(x, y) {
  const B = lvl.boss;
  if (S.screen !== 'play' || !B || bossBusy(B)) return;
  bossTap(x, y); ring(x, Math.min(y, FH - 6), 4, 24, 0.2, PAPER, 3);
}
function arenaFlip(e, p) {
  const side = p.x < LW / 2 ? 0 : 1;
  flips[side].press++;
  ptrs.set(e.pointerId, { kind: 'flip', side });
  try { cv.setPointerCapture(e.pointerId); } catch (err) { /* not fatal */ }
}
function arenaDown(e, p) {
  const auto = run.m.auto;
  if (p.y >= HUD_H + FH) {
    const g = arenaTrayGeom();
    if (hitRect(g.buy, p, 3)) arenaDraw();
    else if (hitRect(g.upg, p, 3)) openSheet();
    else if (auto) courtTap(p.x, FH - 2);
    else arenaFlip(e, p);
    return true;
  }
  const fx = p.x, fy = p.y - HUD_H;
  if (lvl.handBtn && hitRect(lvl.handBtn, p, 7)) { if (S.screen === 'play') { Sfx.ui(); setHand(auto); } return true; }
  for (let i = 0; i < SKILLS.length; i++) {
    if (!skillOpen(SKILLS[i])) continue;
    const q = SKILL_POS[i];
    if (Math.hypot(fx - q[0], fy - q[1]) <= SKILL_R + 6) { useSkill(SKILLS[i].id); return true; }
  }
  let best = -1, bd = 1e9;
  for (let i = 0; i < lvl.gearAt.length; i++) {
    const o = lvl.gearAt[i];
    if (!o) continue;
    const d = Math.hypot(fx - o.x, fy - o.y);
    if (d <= Math.max(o.r, GEAR_R) + 10 && d < bd) { bd = d; best = i; }
  }
  /* the boss himself: every tap on him is a quick extra throw */
  const B = lvl.boss;
  if (B && !bossBusy(B) && Math.hypot(fx - B.x, fy - B.y) <= B.r + 12 && (best < 0 || bd > Math.hypot(fx - B.x, fy - B.y) - B.r)) {
    if (S.screen === 'play') { bossTap(fx, fy); ring(fx, fy, 4, 24, 0.2, PAPER, 3); }
    return true;
  }
  if (best < 0) {
    if (!auto) return false;
    courtTap(fx, fy);
    return true;
  }
  ptrs.set(e.pointerId, { kind: 'gear', i: best, sx: p.x, sy: p.y });
  S.drag = { gear: best, x: p.x, y: p.y, drag: false };
  try { cv.setPointerCapture(e.pointerId); } catch (err) { /* not fatal */ }
  return true;
}
function arenaDrop(i, d, p) {
  const g = AR().c.gear[i];
  if (!g) return;
  if (!d.drag) { say(gearTell(g), 3.4, true); Sfx.ui(); return; }
  if (p.y >= HUD_H + FH - 4) { if (hitRect(arenaTrayGeom().buy, p, 12)) sellGear(i); return; }
  /* it lands where the picture is, not under the finger */
  const fx = p.x, fy = p.y - HUD_H - 30;
  let best = -1, bd = 48;
  for (let j = 0, n = slotsOpen(); j < n; j++) { const q = lvl.slots[j], dd = Math.hypot(fx - q[0], fy - q[1]); if (dd < bd) { bd = dd; best = j; } }
  if (best >= 0 && best !== i) moveGear(i, best);
}

/* ---------- the locker room: upgrades, trophies, the road ---------- */
function openSheet(tab) {
  if (S.sim || S.demo) return;
  S.paused = true; releaseAll();
  if (tab) S.arTab = tab;
  Sfx.ui();
  uiShow('arena');
}
function closeSheet() {
  uiHide(); S.paused = false;
  if (S.dirty) saveBest();
}
function renderArena(tab) {
  tab = tab || S.arTab || 'up';
  S.arTab = tab;
  const A = AR(), cd = courtDef(), body = $('arBody'), keep = body.scrollTop;
  for (const b of document.querySelectorAll('#ovArena .tab')) b.classList.toggle('on', b.dataset.t === tab);
  /* what the court makes while nobody plays: the rate it has been making lately, at the discount for time away */
  const perH = Math.floor(A.rate * 3600 * AE.awayK);
  $('arHead').textContent = 'Tiền sân này $' + fmt(run.money) + ' · ' + A.cups + ' cúp' + (perH > 0 ? ' · vắng mặt kiếm khoảng $' + fmt(perH) + '/giờ' : '');
  body.textContent = '';
  const row = (lv, max, title, desc, price, can, onBuy, id) => {
    const full = lv >= max, r = el(full || !can ? 'div' : 'button', 'sg' + (full || !can ? ' off' : '')), tx = el('span', 'tx');
    tx.append(el('b', '', title), el('span', '', desc));
    r.append(el('span', 'no', lv + '/' + max), tx, el('span', 'tg', full ? 'tối đa' : price));
    if (!full && can) { r.type = 'button'; r.addEventListener('click', () => { if (onBuy()) { Sfx.buy(); renderArena(tab); } else Sfx.deny(); }); }
    r.id = id;
    body.append(r);
  };
  if (tab === 'up') {
    body.append(el('p', 'empty', 'Mua bằng tiền của sân này. Sang sân mới, tiền và các nâng cấp này tính lại từ đầu; chỉ cúp là giữ mãi.'));
    for (const u of AUPS) { const lv = upLv(u.id), cost = upCost(u); row(lv, upMax(u), u.name, u.tell(), '$' + fmt(cost), run.money >= cost, () => buyUp(u.id), 'au-' + u.id); }
  } else if (tab === 'cup') {
    body.append(el('p', 'empty', 'Hạ mỗi trùm được 1 cúp, trùm sân 3 cúp. Mỗi sân đã lấy lại tự góp ' + AE.cupH + ' cúp một giờ' + (A.court > 0 ? ' (đang có ' + A.court + ' sân).' : '.') + ' Những gì mua bằng cúp là của bạn mãi mãi.'));
    for (const u of ATREE) { const lv = treeLv(u.id), cost = treeCost(u); row(lv, u.max, u.name, u.tell(), cost + ' cúp', A.cups >= cost, () => buyTree(u.id), 'at-' + u.id); }
  } else {
    body.append(el('h3', '', 'Các sân'));
    const line = (no, name, note, cls) => { const r = el('div', 'sg' + (cls || '')), tx = el('span', 'tx'); tx.append(el('b', '', name), el('span', '', note)); r.append(el('span', 'no', no), tx); body.append(r); };
    for (let i = Math.max(0, A.court - 4); i < A.court; i++) line('' + (i + 1), courtDef(i).name, 'Đã lấy lại' + (A.done[i] ? ' sau ' + fmtTime(A.done[i]) : '') + ' · góp ' + AE.cupH + ' cúp/giờ');
    line('' + (A.court + 1), cd.name, 'Đang đấu trùm ' + Math.min(A.c.boss + 1, cd.bosses.length) + '/' + cd.bosses.length + ': ' + cd.bosses[Math.min(A.c.boss, cd.bosses.length - 1)].name, ' me');
    line('' + (A.court + 2), '???', 'Hạ trùm sân này để mở', ' off');
    body.append(el('h3', '', 'Chiêu'));
    for (const sk of SKILLS) line(skillOpen(sk) ? '✓' : 'khoá', sk.name, skillOpen(sk) ? sk.tell + ' Hồi ' + Math.round(skillCd(sk)) + ' giây.' : 'Mở khi đã hạ ' + sk.need + ' trùm (đang ' + A.kills + ').', skillOpen(sk) ? '' : ' off');
    body.append(el('h3', '', 'Đồ ở sân này'));
    for (const k of cd.pool) line('', GEAR[k].name, 'Để ' + ROLE_NAME[GEAR[k].role] + '. Cấp 1: ' + GEAR[k].tell(1) + '.');
    body.append(el('h3', '', 'Trùm có thể'));
    for (const k in MOVES) line('', MOVES[k].name, MOVES[k].tell.charAt(0).toUpperCase() + MOVES[k].tell.slice(1) + '.');
  }
  body.scrollTop = keep;
}

/* ---------- story cards: a chapter opening, a court won, what happened while away. One at a time, in order ---------- */
const cardQ = [];
function storyCard(card) {
  if (S.sim) { if (card.then) card.then(); return; }
  cardQ.push(card);
  if (cardQ.length === 1) showCard();
}
function showCard() {
  const cdx = cardQ[0];
  if (!cdx) return;
  /* a page of the story's comic takes the place of the card */
  if (cdx.comic) { comicOpen(cdx); return; }
  S.paused = true; releaseAll();
  $('stCap').textContent = cdx.cap || '';
  $('stTitle').textContent = cdx.title || '';
  const box = $('stBody');
  box.textContent = '';
  for (const l of cdx.lines || []) box.append(el('p', '', l));
  $('bStory').textContent = cdx.btn || 'TIẾP';
  $('bStoryAlt').hidden = !cdx.alt; $('bStoryAlt').textContent = cdx.alt || '';
  uiShow('story');
}
function cardOk(other) {
  const cdx = cardQ.shift();
  uiHide(); S.paused = false;
  const go = cdx && (other ? cdx.thenAlt : cdx.then);
  if (go) go();
  if (cardQ.length && !$('ovStory').classList.contains('on') && !$('ovComic').classList.contains('on')) showCard();
  if (S.dirty) saveBest();
}
