/* ===================== the comic: pages of panels drawn by the game's own pen =====================
   A page of the tale is a few panels, shown one tap at a time. A panel is data: a backdrop and a list of things to draw
   on it (the hero, other balls, a boss, props, speech), in stage units on a sheet CM.w by CM.h. Everything is drawn with
   the shapes the table itself is made of, so the comic looks like the game: flat colour, ink outlines, hard shadows. */
const CM = { w: 372, h: 184, k: 3, per: 3, gy: 0.74 };
/* show these panels, then go on (a test bot does not read) */
function comic(panels, then) {
  if (S.sim || !panels || !panels.length) { if (then) then(); return; }
  storyCard({ comic: panels, cap: panels.cap || '', btn: panels.btn || '', then });
}
function comicOpen(card) {
  S.paused = true; releaseAll();
  S.cm = { card, n: 0, at: 0 };
  $('cmCap').textContent = card.cap || '';
  $('cmPage').textContent = '';
  uiShow('comic');
  comicNext(true);
}
/* the next panel; a full page turns; after the last one the game goes on */
function comicNext(first) {
  const cm = S.cm;
  if (!cm) return;
  const ps = cm.card.comic, box = $('cmPage');
  if (cm.n >= ps.length) { comicEnd(); return; }
  if (cm.n - cm.at >= CM.per) { box.textContent = ''; cm.at = cm.n; }
  /* (the page keeps room for all the panels it will hold, so they come in from the top down and nothing jumps) */
  if (cm.n === cm.at) { let hh = 0, k = 0; for (let j = cm.at; j < ps.length && k < CM.per; j++, k++) hh += (ps[j].h || CM.h) + (k ? 10 : 0); box.style.minHeight = hh + 'px'; }
  const p = ps[cm.n], cvs = document.createElement('canvas'), i = cm.n - cm.at;
  cm.n++;
  cvs.width = CM.w * CM.k; cvs.height = (p.h || CM.h) * CM.k;
  cvs.className = 'cmp' + (REDUCE ? '' : ' in');
  cvs.style.height = (p.h || CM.h) + 'px';
  cvs.style.setProperty('--r', [-0.9, 0.8, -0.5][i % 3] + 'deg');
  cvs.setAttribute('role', 'img'); cvs.setAttribute('aria-label', panelText(p));
  try { drawPanel(cvs.getContext('2d'), p); } catch (e) { /* a panel that cannot be drawn is a blank one; the tale goes on */ }
  box.append(cvs);
  $('bComic').textContent = cm.n >= ps.length ? cm.card.btn || 'TIẾP TỤC' : 'TIẾP';
  S.uiLock = performance.now() + (first ? 400 : 220);
  if (!first) Sfx.ui();
}
function comicEnd() { S.cm = null; $('cmPage').textContent = ''; cardOk(); }
/* what a panel says, for a reader who cannot see it */
function panelText(p) {
  const out = [];
  for (const it of p.it || []) {
    if (it[0] === 'cap' || it[0] === 'capb') out.push(it[1]);
    else if (it[0] === 'say' || it[0] === 'shout' || it[0] === 'think') out.push(it[4]);
    else if (it[0] === 'sign' || it[0] === 'note') out.push(it[5].map((t) => t.replace(/^!/, '')).join(' '));
  }
  return out.join(' ');
}

/* ---------- lettering ---------- */
function wrapOnce(c, text, maxW) {
  const lines = [];
  let cur = '';
  for (const w of text.split(' ')) {
    const t = cur ? cur + ' ' + w : w;
    if (cur && c.measureText(t).width > maxW) { lines.push(cur); cur = w; } else cur = t;
  }
  lines.push(cur);
  return lines;
}
/* break the text into lines no wider than maxW, and of about the same length: the narrowest setting that needs no more lines */
function wrapLines(c, text, maxW) {
  let best = wrapOnce(c, text, maxW);
  if (best.length < 2) return best;
  for (let w = maxW - 8; w > maxW * 0.45; w -= 8) {
    const t = wrapOnce(c, text, w);
    if (t.length > best.length) break;
    best = t;
  }
  return best;
}
/* a balloon with its text, and a tail to whoever is speaking (tx, ty). x, y: its top left; w: the widest a line may be */
function bubble(c, kind, x, y, w, text, tx, ty) {
  const shout = kind === 'shout', px = shout ? 13 : 13.5, lh = px * 1.2;
  c.font = shout ? '400 ' + px + 'px ' + FD : '800 ' + px + 'px ' + FB;
  const lines = wrapLines(c, text, w);
  let tw = 0;
  for (const l of lines) tw = Math.max(tw, c.measureText(l).width);
  const bw = tw + (shout ? 30 : 20), bh = lines.length * lh + (shout ? 22 : 12);
  /* (kept on the sheet, whatever the data asks) */
  x = clamp(x, shout ? 8 : 4, CM.w - bw - (shout ? 8 : 4)); y = clamp(y, shout ? 7 : 4, cmH - bh - (shout ? 7 : 4));
  const cx = x + bw / 2, cy = y + bh / 2;
  c.save();
  c.lineJoin = 'round'; c.lineWidth = 2.5; c.strokeStyle = INK; c.fillStyle = PAPER;
  /* the tail leaves the balloon where the line from its middle to the speaker crosses its edge */
  let ax = cx, ay = cy, ux = 0, uy = 1;
  if (tx !== undefined) {
    const d = Math.hypot(tx - cx, ty - cy) || 1;
    ux = (tx - cx) / d; uy = (ty - cy) / d;
    const k = shout ? 1 / Math.sqrt((ux * ux) / ((bw * bw) / 4) + (uy * uy) / ((bh * bh) / 4)) : Math.min((bw / 2 - 3) / Math.abs(ux || 1e-6), (bh / 2 - 3) / Math.abs(uy || 1e-6));
    ax = cx + ux * Math.min(k, d - 6); ay = cy + uy * Math.min(k, d - 6);
  }
  const fillC = shout ? '#fff3c4' : PAPER, wx = -uy * 7.5, wy = ux * 7.5;
  c.fillStyle = fillC;
  if (kind === 'think') {
    if (tx !== undefined) for (let i = 1; i <= 3; i++) { const u = i / 3.6; circ(c, lerp(ax, tx, u), lerp(ay, ty, u), 6 - i * 1.4); c.fill(); c.stroke(); }
  } else if (tx !== undefined) {
    c.beginPath(); c.moveTo(ax + wx, ay + wy); c.lineTo(tx, ty); c.lineTo(ax - wx, ay - wy); c.closePath(); c.fill(); c.stroke();
  }
  if (shout) {
    /* a balloon with teeth */
    const n = 18;
    c.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const a = (i / (n * 2)) * TAU, k = i % 2 ? 1 : 1.16;
      const px2 = cx + Math.cos(a) * (bw / 2) * k, py2 = cy + Math.sin(a) * (bh / 2) * k;
      if (i) c.lineTo(px2, py2); else c.moveTo(px2, py2);
    }
    c.closePath(); c.fill(); c.stroke();
  } else { rr(c, x, y, bw, bh, kind === 'think' ? 16 : 12); c.fill(); c.stroke(); }
  /* (and the frame is wiped away where the tail joins) */
  if (tx !== undefined && kind !== 'think') {
    const q = 0.72;
    c.beginPath(); c.moveTo(ax + wx * q - ux * 5, ay + wy * q - uy * 5); c.lineTo(ax - wx * q - ux * 5, ay - wy * q - uy * 5); c.lineTo(ax - wx * q * 0.6 + ux * 5, ay - wy * q * 0.6 + uy * 5); c.lineTo(ax + wx * q * 0.6 + ux * 5, ay + wy * q * 0.6 + uy * 5); c.closePath(); c.fill();
  }
  for (let i = 0; i < lines.length; i++) txt(c, lines[i], cx, y + (shout ? 11 : 6) + lh * (i + 0.5), px, INK, null, 0, shout ? FD : FB, shout ? 400 : 800);
  c.restore();
}
/* the narrator's box, along the top of the panel or along the bottom */
function caption(c, text, W, H, bottom) {
  c.save();
  c.font = '800 12.5px ' + FB;
  const lines = wrapLines(c, text, W - 30), lh = 15, bh = lines.length * lh + 9;
  let tw = 0;
  for (const l of lines) tw = Math.max(tw, c.measureText(l).width);
  const bw = tw + 16, x = 6, y = bottom ? H - bh - 6 : 6;
  c.fillStyle = SHADOW; rr(c, x + 2, y + 3, bw, bh, 5); c.fill();
  rr(c, x, y, bw, bh, 5); c.fillStyle = SUN; c.fill(); c.lineWidth = 2.2; c.strokeStyle = INK; c.stroke();
  c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = INK;
  for (let i = 0; i < lines.length; i++) c.fillText(lines[i], x + 8, y + 5.5 + lh * (i + 0.5));
  c.restore();
}

/* ---------- the cast ---------- */
/* a ball with a face: the hero is the one with a 1 on him. face: smile, happy, cheer, wow, sad, angry, grit, think.
   o: skin, num, look (-1..1), arms ('up', 'down', 'point', 'none'), crown, tilt, feet (false for a ball in the air) */
function toon(c, x, y, r, face, o) {
  o = o || {};
  const air = o.feet === false;
  c.save();
  c.translate(x, y);
  c.lineCap = 'round'; c.lineJoin = 'round';
  if (!air) { c.fillStyle = 'rgba(16,21,74,.28)'; c.beginPath(); c.ellipse(0, r + 5, r * 0.82, r * 0.17, 0, 0, TAU); c.fill(); }
  if (o.tilt) c.rotate(o.tilt);
  const sk = SKIN[o.skin] || SKIN.norm, limb = (x1, y1, x2, y2, hand) => {
    c.strokeStyle = INK; c.lineWidth = r * 0.2; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    c.strokeStyle = sk.f; c.lineWidth = r * 0.1; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    circ(c, x2, y2, hand); c.fillStyle = PAPER; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
  };
  if (!air) for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * r * 0.42, r * 1.02, r * 0.26, r * 0.14, 0, 0, TAU); c.fillStyle = PAPER; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); }
  const arms = o.arms || 'down';
  if (arms === 'up') { limb(-r * 0.78, -r * 0.1, -r * 1.28, -r * 0.92, r * 0.17); limb(r * 0.78, -r * 0.1, r * 1.28, -r * 0.92, r * 0.17); }
  else if (arms === 'point') { limb(-r * 0.8, r * 0.1, -r * 1.2, r * 0.5, r * 0.17); limb(r * 0.78, -r * 0.05, r * 1.5, -r * 0.3, r * 0.17); }
  else if (arms === 'fist') { limb(-r * 0.8, r * 0.1, -r * 1.2, r * 0.5, r * 0.17); limb(r * 0.7, -r * 0.3, r * 1.02, -r * 1.2, r * 0.2); }
  else if (arms !== 'none') { limb(-r * 0.8, r * 0.1, -r * 1.22, r * 0.52, r * 0.17); limb(r * 0.8, r * 0.1, r * 1.22, r * 0.52, r * 0.17); }
  drawBall(c, 0, 0, r, o.skin || 'norm', '', 0.3, 1);
  /* face */
  const ex = r * 0.36, ey = -r * 0.14, er = r * 0.21, lk = (o.look || 0) * er * 0.4;
  const shut = face === 'happy' || face === 'cheer';
  c.strokeStyle = INK; c.lineWidth = Math.max(2, r * 0.085);
  for (const s of [-1, 1]) {
    const cx = s * ex;
    if (shut) { c.beginPath(); c.arc(cx, ey + er * 0.5, er, Math.PI * 1.12, Math.PI * 1.88); c.stroke(); continue; }
    const big = face === 'wow' ? 1.25 : 1;
    c.beginPath(); c.ellipse(cx, ey, er * big, er * 1.22 * big, 0, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.stroke();
    circ(c, cx + lk, ey + (face === 'think' ? -er * 0.4 : face === 'sad' ? er * 0.3 : 0), er * (face === 'wow' ? 0.34 : 0.5)); c.fillStyle = INK; c.fill();
    if (face === 'angry' || face === 'grit') { c.lineWidth = Math.max(2.6, r * 0.11); c.beginPath(); c.moveTo(cx - s * er * 1.4, ey - er * 1.9); c.lineTo(cx + s * er * 0.9, ey - er * 1.05); c.stroke(); c.lineWidth = Math.max(2, r * 0.085); }
    if (face === 'sad') {
      c.beginPath(); c.moveTo(cx - s * er * 1.2, ey - er * 1.2); c.lineTo(cx + s * er * 0.9, ey - er * 1.8); c.stroke();
      c.fillStyle = '#9fe3ff'; c.beginPath(); c.ellipse(cx + s * er * 0.5, ey + er * 2.1, er * 0.42, er * 0.66, 0, 0, TAU); c.fill(); c.lineWidth = 1.5; c.stroke(); c.lineWidth = Math.max(2, r * 0.085);
    }
  }
  const my = r * 0.36;
  c.strokeStyle = INK; c.lineWidth = Math.max(2, r * 0.085);
  if (face === 'cheer' || face === 'wow') { c.beginPath(); c.ellipse(0, my + (face === 'wow' ? r * 0.04 : 0), r * (face === 'wow' ? 0.13 : 0.22), r * (face === 'wow' ? 0.17 : 0.18), 0, 0, TAU); c.fillStyle = INK; c.fill(); if (face === 'cheer') { c.fillStyle = PUNCH; c.beginPath(); c.ellipse(0, my + r * 0.08, r * 0.12, r * 0.07, 0, 0, TAU); c.fill(); } }
  else if (face === 'sad') { c.beginPath(); c.arc(0, my + r * 0.2, r * 0.2, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }
  else if (face === 'grit') { rr(c, -r * 0.24, my - r * 0.09, r * 0.48, r * 0.2, 3); c.fillStyle = '#fff'; c.fill(); c.stroke(); c.lineWidth = 1.4; c.beginPath(); c.moveTo(-r * 0.08, my - r * 0.09); c.lineTo(-r * 0.08, my + r * 0.11); c.moveTo(r * 0.08, my - r * 0.09); c.lineTo(r * 0.08, my + r * 0.11); c.stroke(); }
  else if (face === 'angry' || face === 'think') { c.beginPath(); c.moveTo(-r * 0.16, my + r * 0.03); c.lineTo(r * 0.16, my - r * 0.01); c.stroke(); }
  else { c.beginPath(); c.arc(0, my - r * 0.12, r * 0.24, Math.PI * 0.14, Math.PI * 0.86); c.stroke(); }
  /* his number, worn like a badge */
  if (o.num !== '') {
    const n = o.num || '1', bx = -r * 0.62, by = r * 0.6, br = r * (n.length > 1 ? 0.4 : 0.33);
    circ(c, bx, by, br); c.fillStyle = PAPER; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
    txt(c, n, bx, by, br * (n.length > 2 ? 0.85 : n.length > 1 ? 1.05 : 1.35), INK, null, 0, FD, 400);
  }
  if (o.crown) drawCrown(c, 0, -r - 1, r / 10);
  c.restore();
}
/* one of the five bosses, as the table draws him. mood: idle, talk, arms, hurt, worry, ko */
function bossFig(c, n, x, y, s, mood) {
  const o = { def: LV_BOSSES[n], r: BOSS_R, x: 0, y: 0, kx: 0, ky: 0, hpMax: 1, hp: mood === 'worry' ? 0.2 : mood === 'hurt' ? 0.5 : 1, stT: 1.5,
    st: mood === 'ko' ? 'out' : mood === 'talk' ? 'tele' : 'idle', hurt: mood === 'hurt' ? 0.7 : 0, stun: 0, arm: mood === 'arms' ? 1 : mood === 'talk' ? 0.55 : 0, guardMax: 0 };
  c.save();
  c.translate(x, y); c.scale(s, s);
  if (mood === 'ko') { c.fillStyle = 'rgba(16,21,74,.28)'; c.beginPath(); c.ellipse(0, BOSS_R + 4, BOSS_R * 0.8, 8, 0, 0, TAU); c.fill(); c.rotate(0.22); }
  drawBoss(c, o);
  c.restore();
}

/* ---------- props ---------- */
function cmSign(c, x, y, w, h, lines, rot, col) {
  c.save();
  c.translate(x, y); c.rotate(rot || 0);
  c.strokeStyle = INK; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, h / 2 - 2); c.lineTo(0, h / 2 + 30); c.stroke();
  c.strokeStyle = '#b07a3c'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(0, h / 2 - 2); c.lineTo(0, h / 2 + 30); c.stroke();
  c.fillStyle = SHADOW; rr(c, -w / 2 + 3, -h / 2 + 4, w, h, 6); c.fill();
  rr(c, -w / 2, -h / 2, w, h, 6); c.fillStyle = col || '#ffe9b8'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
  const lh = Math.min(15, (h - 10) / lines.length);
  for (let i = 0; i < lines.length; i++) {
    const big = lines[i].charAt(0) === '!', s = big ? lines[i].slice(1) : lines[i];
    txt(c, s, 0, -((lines.length - 1) * lh) / 2 + i * lh, big ? lh * 0.95 : lh * 0.78, big ? PUNCH : INK, null, 0, big ? FD : FB, big ? 400 : 800);
  }
  c.restore();
}
/* a sheet of paper with a few words on it: a letter, a form, a notice */
function cmNote(c, x, y, w, h, lines, rot) {
  c.save();
  c.translate(x, y); c.rotate(rot || 0);
  c.fillStyle = SHADOW; rr(c, -w / 2 + 3, -h / 2 + 4, w, h, 3); c.fill();
  rr(c, -w / 2, -h / 2, w, h, 3); c.fillStyle = '#fffdf5'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
  const lh = Math.min(15, (h - 10) / lines.length);
  for (let i = 0; i < lines.length; i++) {
    const big = lines[i].charAt(0) === '!', t = big ? lines[i].slice(1) : lines[i];
    txt(c, t, 0, -((lines.length - 1) * lh) / 2 + i * lh, big ? lh * 0.95 : lh * 0.78, big ? PUNCH : INK, null, 0, big ? FD : FB, big ? 400 : 800);
  }
  c.restore();
}
function cmCoins(c, x, y, n, spread, seed) {
  const rng = mulberry32(seed || 7);
  for (let i = 0; i < n; i++) {
    const cx = x + (rng() - 0.5) * spread * 2, cy = y + (rng() - 0.5) * spread * 1.2, r = 6 + rng() * 3;
    circ(c, cx + 1, cy + 2, r); c.fillStyle = SHADOW; c.fill();
    circ(c, cx, cy, r); c.fillStyle = SUN; c.fill(); c.lineWidth = 1.8; c.strokeStyle = INK; c.stroke();
    txt(c, '$', cx, cy, r * 1.25, INK, null, 0, FD, 400);
  }
}
/* a hoop on its post, seen from the side (dir: which way it faces) */
function cmHoop(c, x, gy, dir) {
  c.save();
  c.translate(x, gy); c.scale(dir || 1, 1);
  c.lineCap = 'round';
  c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -86); c.stroke();
  c.strokeStyle = '#8d97b3'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -86); c.stroke();
  rr(c, 2, -112, 9, 44, 3); c.fillStyle = PAPER; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
  c.strokeStyle = 'rgba(255,248,234,.9)'; c.lineWidth = 1.4;
  c.beginPath(); for (let i = 0; i <= 4; i++) { c.moveTo(12 + i * 7, -78); c.lineTo(15 + i * 5, -56); } c.moveTo(13, -70); c.lineTo(39, -70); c.moveTo(14, -62); c.lineTo(37, -62); c.stroke();
  c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.moveTo(11, -78); c.lineTo(42, -78); c.stroke();
  c.strokeStyle = CORAL; c.lineWidth = 3.5; c.beginPath(); c.moveTo(11, -78); c.lineTo(42, -78); c.stroke();
  c.restore();
}
function cmBumper(c, x, y, r, label, col) {
  circ(c, x + 2, y + 4, r); c.fillStyle = SHADOW; c.fill();
  circ(c, x, y, r); c.fillStyle = col || SUN; c.fill(); c.lineWidth = 2.6; c.strokeStyle = INK; c.stroke();
  circ(c, x, y, r - 4.5); c.lineWidth = 1.6; c.strokeStyle = PAPER; c.stroke();
  txt(c, label, x, y, r * 0.72, INK, null, 0, FD, 400);
}
/* lines flying out from a point, and a star for something that hits */
function cmRays(c, x, y, W, H, col, n) {
  c.save(); c.fillStyle = col;
  const R = Math.hypot(W, H);
  for (let i = 0; i < (n || 22); i++) {
    const a = (i / (n || 22)) * TAU + 0.07, da = 0.045 + (i % 3) * 0.014;
    c.beginPath(); c.moveTo(x + Math.cos(a) * 46, y + Math.sin(a) * 46); c.lineTo(x + Math.cos(a - da) * R, y + Math.sin(a - da) * R); c.lineTo(x + Math.cos(a + da) * R, y + Math.sin(a + da) * R); c.closePath(); c.fill();
  }
  c.restore();
}
function cmStar(c, x, y, r, col) {
  c.save(); c.translate(x, y);
  c.beginPath();
  for (let i = 0; i < 20; i++) { const a = (i / 20) * TAU, k = i % 2 ? r * 0.58 : r; if (i) c.lineTo(Math.cos(a) * k, Math.sin(a) * k); else c.moveTo(Math.cos(a) * k, Math.sin(a) * k); }
  c.closePath(); c.fillStyle = col || PAPER; c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke();
  c.restore();
}
function cmDots(c, W, H, col) {
  c.save(); c.fillStyle = col;
  for (let y = 0; y < H; y += 9) for (let x = (y / 9) % 2 ? 4.5 : 0; x < W; x += 9) {
    const u = clamp((x / W + (1 - y / H)) - 0.9, 0, 1);
    if (u > 0.02) { circ(c, x, y, 3.4 * u); c.fill(); }
  }
  c.restore();
}

/* ---------- backdrops ---------- */
const CM_BG = {
  /* the alley and its little court: dusk, or (o.dawn) the morning after */
  street(c, W, H, o) {
    const gy = H * CM.gy, dawn = o && o.dawn, g = c.createLinearGradient(0, 0, 0, gy);
    g.addColorStop(0, dawn ? '#6ec3ff' : '#3a2a8c'); g.addColorStop(1, dawn ? '#ffe7a8' : '#ff8a5c');
    c.fillStyle = g; c.fillRect(0, 0, W, gy);
    circ(c, dawn ? 300 : 66, dawn ? gy - 8 : 38, dawn ? 30 : 17); c.fillStyle = dawn ? '#fff3c4' : '#ffe9b8'; c.fill();
    const hs = [52, 78, 44, 88, 60, 82, 48, 70];
    let x = -12;
    for (let i = 0; x < W; i++) {
      const w = 40 + ((i * 17) % 24), h = hs[i % hs.length];
      c.fillStyle = dawn ? (i % 2 ? '#5566cc' : '#6b7be0') : i % 2 ? '#1b1f6b' : '#232b78';
      c.fillRect(x, gy - h, w, h);
      c.fillStyle = dawn ? 'rgba(255,248,234,.5)' : 'rgba(255,201,40,.85)';
      for (let wy = gy - h + 9; wy < gy - 14; wy += 17) for (let wx = x + 7; wx < x + w - 10; wx += 14) if ((wx * 7 + wy * 3 + i) % 5 > 1) c.fillRect(wx, wy, 7, 9);
      x += w + 3;
    }
    c.fillStyle = COURT; c.fillRect(0, gy, W, H - gy);
    c.strokeStyle = 'rgba(255,248,234,.45)'; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(0, gy + 13); c.lineTo(W, gy + 13); c.stroke();
    c.beginPath(); c.ellipse(W / 2, H + 6, 90, 26, 0, Math.PI, TAU); c.stroke();
    c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, gy); c.lineTo(W, gy); c.stroke();
  },
  /* down on the table itself, in the paint of look o.t */
  court(c, W, H, o) {
    const T = THEMES[(o && o.t) || 0];
    c.fillStyle = T.floor; c.fillRect(0, 0, W, H);
    c.fillStyle = T.dark; rr(c, W / 2 - 70, -20, 140, 74, 14); c.fill();
    c.fillStyle = T.light; circ(c, W / 2, H + 30, 96); c.fill();
    c.strokeStyle = T.line; c.lineWidth = 2.5; rr(c, W / 2 - 70, -20, 140, 74, 14); c.stroke(); circ(c, W / 2, H + 30, 96); c.stroke();
    cmDots(c, W, H, 'rgba(16,21,74,.16)');
  },
  /* the tax office: a wall of ledgers */
  office(c, W, H) {
    const gy = H * CM.gy;
    c.fillStyle = '#5731b8'; c.fillRect(0, 0, W, gy);
    c.fillStyle = '#3d2390'; c.fillRect(0, gy, W, H - gy);
    const cols = ['#1fae82', '#ffc928', '#ff6a3d', '#fff8ea', '#8156e6', '#ff3e7f'];
    for (let r = 0; r < 3; r++) {
      const y0 = 14 + r * 36;
      c.fillStyle = '#2d1a70'; c.fillRect(8, y0 + 28, W - 16, 5);
      for (let x = 12, i = r * 3; x < W - 22; i++) { const w = 9 + ((i * 5) % 8), h = 20 + ((i * 7) % 8); c.fillStyle = cols[i % cols.length]; c.globalAlpha = 0.5; c.fillRect(x, y0 + 28 - h, w, h); c.globalAlpha = 1; x += w + 2; }
    }
    c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, gy); c.lineTo(W, gy); c.stroke();
  },
  /* the exchange: the big board */
  exchange(c, W, H, o) {
    const gy = H * CM.gy, red = o && o.red;
    c.fillStyle = '#0a4f3c'; c.fillRect(0, 0, W, gy);
    c.fillStyle = '#073b2d'; c.fillRect(0, gy, W, H - gy);
    rr(c, 14, 10, W - 28, gy - 30, 8); c.fillStyle = '#06241c'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
    const rng = mulberry32(red ? 5 : 11);
    for (let r = 0; r < 4; r++) for (let k = 0; k < 9; k++) {
      const up = red ? rng() < 0.08 : rng() < 0.62, x = 26 + k * 37, y = 22 + r * ((gy - 52) / 4);
      c.fillStyle = up ? '#7dffb0' : '#ff5a6e';
      c.beginPath(); if (up) { c.moveTo(x, y + 8); c.lineTo(x + 5, y); c.lineTo(x + 10, y + 8); } else { c.moveTo(x, y); c.lineTo(x + 5, y + 8); c.lineTo(x + 10, y); } c.closePath(); c.fill();
      c.globalAlpha = 0.75; c.fillRect(x + 13, y + 2, 14 + rng() * 6, 4); c.globalAlpha = 1;
    }
    c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, gy); c.lineTo(W, gy); c.stroke();
  },
  /* the pawnbrokers' alley by night */
  alley(c, W, H) {
    const gy = H * CM.gy;
    c.fillStyle = '#7b1c4a'; c.fillRect(0, 0, W, gy);
    c.strokeStyle = 'rgba(16,21,74,.3)'; c.lineWidth = 1.5;
    for (let r = 0, y = 10; y < gy; y += 16, r++) {
      c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke();
      for (let x = (r % 2) * 18 + 4; x < W; x += 36) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 16); c.stroke(); }
    }
    c.fillStyle = '#2a1238'; c.fillRect(0, gy, W, H - gy);
    for (const lx of [60, 316]) {
      const g = c.createRadialGradient(lx, 30, 3, lx, 30, 70);
      g.addColorStop(0, 'rgba(255,201,40,.55)'); g.addColorStop(1, 'rgba(255,201,40,0)');
      c.fillStyle = g; c.fillRect(lx - 70, -40, 140, 140);
      c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(lx, 0); c.lineTo(lx, 18); c.stroke();
      rr(c, lx - 9, 18, 18, 24, 6); c.fillStyle = '#ffd866'; c.fill(); c.stroke();
    }
    c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, gy); c.lineTo(W, gy); c.stroke();
  },
  /* the palace: pillars, banners, a chequered floor */
  palace(c, W, H) {
    const gy = H * CM.gy;
    c.fillStyle = '#3b3f6b'; c.fillRect(0, 0, W, gy);
    for (let x = 20; x < W; x += 84) {
      c.fillStyle = '#f2b400'; c.fillRect(x, 0, 16, gy); c.fillStyle = 'rgba(16,21,74,.25)'; c.fillRect(x + 10, 0, 6, gy);
      c.fillStyle = '#d63b3b'; c.beginPath(); c.moveTo(x + 30, 0); c.lineTo(x + 62, 0); c.lineTo(x + 62, 52); c.lineTo(x + 46, 40); c.lineTo(x + 30, 52); c.closePath(); c.fill();
      c.fillStyle = SUN; circ(c, x + 46, 20, 6); c.fill();
    }
    for (let i = 0, x = 0; x < W; x += 31, i++) { c.fillStyle = i % 2 ? '#2f3258' : '#4b5086'; c.fillRect(x, gy, 31, H - gy); }
    c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, gy); c.lineTo(W, gy); c.stroke();
  },
  /* a building site: a tower going up, a crane, a fence of warning stripes */
  site(c, W, H) {
    const gy = H * CM.gy, g = c.createLinearGradient(0, 0, 0, gy);
    g.addColorStop(0, '#7ec8ff'); g.addColorStop(1, '#e4f4ff');
    c.fillStyle = g; c.fillRect(0, 0, W, gy);
    c.strokeStyle = '#34495f'; c.lineWidth = 3;
    for (let y = gy; y > 8; y -= 26) { c.strokeRect(236, y - 26, 104, 26); c.beginPath(); c.moveTo(236, y); c.lineTo(288, y - 26); c.lineTo(340, y); c.stroke(); }
    c.strokeStyle = INK; c.lineWidth = 4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(58, gy); c.lineTo(58, 18); c.lineTo(190, 18); c.moveTo(58, 18); c.lineTo(30, 40); c.moveTo(58, 18); c.lineTo(100, 52); c.moveTo(164, 18); c.lineTo(164, 60); c.stroke();
    rr(c, 152, 60, 24, 16, 3); c.fillStyle = SUN; c.fill(); c.lineWidth = 2.5; c.stroke();
    c.fillStyle = '#c98a4b'; c.fillRect(0, gy, W, H - gy);
    for (let x = -10, i = 0; x < W; x += 22, i++) { c.fillStyle = i % 2 ? INK : SUN; c.beginPath(); c.moveTo(x, gy); c.lineTo(x + 22, gy); c.lineTo(x + 12, gy + 12); c.lineTo(x - 10, gy + 12); c.closePath(); c.fill(); }
    c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, gy); c.lineTo(W, gy); c.stroke();
  },
  /* the street of signs by night */
  neon(c, W, H, o) {
    const gy = H * CM.gy, g = c.createLinearGradient(0, 0, 0, gy);
    g.addColorStop(0, '#0b0e36'); g.addColorStop(1, '#262d86');
    c.fillStyle = g; c.fillRect(0, 0, W, gy);
    const off = o && o.off, cols = ['#ff3ea5', '#ffc928', '#3ee6c1', '#ff6a3d'];
    let x = -8;
    for (let i = 0; x < W; i++) {
      const w = 46 + ((i * 13) % 26), h = 70 + ((i * 29) % 52);
      c.fillStyle = '#10154a'; c.fillRect(x, gy - h, w, h);
      const col = cols[i % cols.length];
      if (!off) { const q = c.createRadialGradient(x + w / 2, gy - h + 26, 4, x + w / 2, gy - h + 26, 40); q.addColorStop(0, col + '66'); q.addColorStop(1, col + '00'); c.fillStyle = q; c.fillRect(x - 20, gy - h - 20, w + 40, 90); }
      c.strokeStyle = off ? '#3a4080' : col; c.lineWidth = 3; rr(c, x + 6, gy - h + 10, w - 12, 30, 6); c.stroke();
      c.lineWidth = 2; c.beginPath(); c.moveTo(x + 13, gy - h + 21); c.lineTo(x + w - 13, gy - h + 21); c.moveTo(x + 13, gy - h + 30); c.lineTo(x + w - 20, gy - h + 30); c.stroke();
      x += w + 4;
    }
    c.fillStyle = '#171c58'; c.fillRect(0, gy, W, H - gy);
    if (!off) for (let i = 0; i < 7; i++) { const q = c.createLinearGradient(0, gy, 0, H); q.addColorStop(0, cols[i % cols.length] + '70'); q.addColorStop(1, cols[i % cols.length] + '00'); c.fillStyle = q; c.fillRect(14 + i * 54, gy + 2, 22, H - gy - 2); }
    c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, gy); c.lineTo(W, gy); c.stroke();
  },
  /* the gaming hall: curtains, a row of bulbs, a carpet of diamonds */
  casino(c, W, H) {
    const gy = H * CM.gy;
    for (let i = 0, x = 0; x < W; x += 31, i++) { c.fillStyle = i % 2 ? '#6e1626' : '#851c30'; c.fillRect(x, 0, 31, gy); }
    c.fillStyle = '#10154a'; c.fillRect(0, 0, W, 16);
    for (let x = 12; x < W; x += 24) { circ(c, x, 8, 5); c.fillStyle = (x / 24) % 2 < 1 ? SUN : '#fff6c2'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = INK; c.stroke(); }
    c.fillStyle = '#4a1c6c'; c.fillRect(0, gy, W, H - gy);
    c.fillStyle = 'rgba(255,201,40,.3)';
    for (let x = 14; x < W; x += 36) { c.beginPath(); c.moveTo(x, gy + 6); c.lineTo(x + 12, gy + 24); c.lineTo(x, gy + 42); c.lineTo(x - 12, gy + 24); c.closePath(); c.fill(); }
    c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, gy); c.lineTo(W, gy); c.stroke();
  },
  /* the market of money that is not there: a wall of screens (o.down: every line on them falling) */
  bazaar(c, W, H, o) {
    const gy = H * CM.gy, down = o && o.down, rng = mulberry32(down ? 8 : 21);
    c.fillStyle = '#0a3a44'; c.fillRect(0, 0, W, gy);
    for (let k = 0; k < 5; k++) {
      const x = 10 + k * 72, y = 12 + (k % 2) * 14, w = 62, h = 50;
      rr(c, x, y, w, h, 5); c.fillStyle = '#04181d'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
      c.strokeStyle = down ? '#ff5a6e' : '#a6e22e'; c.lineWidth = 2.5; c.lineJoin = 'round'; c.beginPath();
      let yy = y + (down ? 12 : h - 12);
      for (let i = 0; i <= 6; i++) { const xx = x + 6 + i * ((w - 12) / 6); yy = clamp(yy + (down ? 1 : -1) * (2 + rng() * 7) + (rng() - 0.5) * 6, y + 6, y + h - 6); if (i) c.lineTo(xx, yy); else c.moveTo(xx, yy); }
      c.stroke();
    }
    c.strokeStyle = 'rgba(166,226,46,.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 86); c.bezierCurveTo(90, 112, 190, 78, 372, 104); c.stroke();
    c.fillStyle = '#06262d'; c.fillRect(0, gy, W, H - gy);
    c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, gy); c.lineTo(W, gy); c.stroke();
  },
  /* the bank: fluted columns, and the round door of the vault */
  bank(c, W, H) {
    const gy = H * CM.gy;
    c.fillStyle = '#e8e2d0'; c.fillRect(0, 0, W, gy);
    for (let x = 14; x < W; x += 92) {
      c.fillStyle = '#cfc7ae'; c.fillRect(x, 10, 26, gy - 10);
      c.strokeStyle = 'rgba(16,21,74,.25)'; c.lineWidth = 1.5; for (let q = 6; q < 26; q += 7) { c.beginPath(); c.moveTo(x + q, 14); c.lineTo(x + q, gy); c.stroke(); }
      c.fillStyle = '#f2b400'; c.fillRect(x - 4, 4, 34, 8);
    }
    circ(c, 300, 74, 44); c.fillStyle = '#8d97b3'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
    circ(c, 300, 74, 30); c.stroke(); circ(c, 300, 74, 8); c.fillStyle = SUN; c.fill(); c.stroke();
    for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.4; c.beginPath(); c.moveTo(300 + Math.cos(a) * 8, 74 + Math.sin(a) * 8); c.lineTo(300 + Math.cos(a) * 28, 74 + Math.sin(a) * 28); c.stroke(); }
    for (let i = 0, x = 0; x < W; x += 31, i++) { c.fillStyle = i % 2 ? '#963a2e' : '#7d2b22'; c.fillRect(x, gy, 31, H - gy); }
    c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, gy); c.lineTo(W, gy); c.stroke();
  },
  /* one flat colour with rays: for the moment something happens. o: col, rays, at */
  flat(c, W, H, o) {
    c.fillStyle = (o && o.col) || PUNCH; c.fillRect(0, 0, W, H);
    const at = (o && o.at) || [W / 2, H / 2];
    cmRays(c, at[0], at[1], W, H, (o && o.rays) || 'rgba(255,248,234,.2)');
    cmDots(c, W, H, 'rgba(16,21,74,.14)');
  },
  /* the dark, for someone who has not stepped into the light yet */
  dark(c, W, H) {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0b0e36'); g.addColorStop(1, '#232b78');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    cmDots(c, W, H, 'rgba(255,248,234,.07)');
  },
};

/* ---------- a panel ---------- */
let cmH = CM.h;
function drawPanel(c, p) {
  const W = CM.w, H = p.h || CM.h;
  cmH = H;
  c.setTransform(CM.k, 0, 0, CM.k, 0, 0);
  c.clearRect(0, 0, W, H);
  const bg = p.bg || ['flat'];
  (CM_BG[bg[0]] || CM_BG.flat)(c, W, H, bg[1]);
  for (const it of p.it || []) {
    switch (it[0]) {
      case 'bi': toon(c, it[1], it[2], it[3], it[4], it[5]); break;
      case 'ball': toon(c, it[2], it[3], it[4], it[5], Object.assign({ num: it[1], arms: 'none' }, it[6])); break;
      case 'boss': bossFig(c, it[1], it[2], it[3], it[4], it[5]); break;
      case 'say': case 'shout': case 'think': bubble(c, it[0], it[1], it[2], it[3], it[4], it[5], it[6]); break;
      case 'cap': caption(c, it[1], W, H, false); break;
      case 'capb': caption(c, it[1], W, H, true); break;
      case 'sfx': c.save(); c.translate(it[2], it[3]); c.rotate(it[5] || 0); txt(c, it[1], 0, 0, it[4] || 26, it[6] || SUN, INK, (it[4] || 26) * 0.26, FD, 400); c.restore(); break;
      case 'sign': cmSign(c, it[1], it[2], it[3], it[4], it[5], it[6], it[7]); break;
      case 'note': cmNote(c, it[1], it[2], it[3], it[4], it[5], it[6]); break;
      case 'coins': cmCoins(c, it[1], it[2], it[3], it[4], it[5]); break;
      case 'hoop': cmHoop(c, it[1], it[2], it[3]); break;
      case 'bump': cmBumper(c, it[1], it[2], it[3], it[4], it[5]); break;
      case 'star': cmStar(c, it[1], it[2], it[3], it[4]); break;
      case 'fn': it[1](c, W, H); break;
    }
  }
}
