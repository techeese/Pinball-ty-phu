/* ===================== render: flat painted-court look, ink outlines, hard shadows ===================== */
const FD = '"Bungee", "Baloo 2", ui-rounded, system-ui, sans-serif';
const FB = '"Baloo 2", ui-rounded, "Segoe UI", system-ui, sans-serif';
const SHADOW = 'rgba(16,21,74,.32)';
const SKIN = {
  norm: { f: '#ff8f1f', s: '#a84300', t: '#fff' },
  fire: { f: '#ff3b30', s: '#ffd60a', t: '#fff' },
  gold: { f: '#ffd60a', s: '#b07c00', t: '#fff' },
  ghost: { f: '#f2fbff', s: '#8fcfe6', t: INK, ts: '#fff' },
  zap: { f: '#35e0ff', s: '#0b6fb8', t: '#fff' },
  bomb: { f: '#2a2f55', s: '#ff3b30', t: '#fff', o: PAPER },
  twin: { f: '#d84dff', s: '#7a1fa8', t: '#fff' },
  mag: { f: '#7c5cff', s: '#ff3e7f', t: '#fff' },
};
let cv = null, ctx = null, stCv = null, stKey = 0, stLook = -1;
const view = { k: 1, s: 1 };
const BTN_PAUSE = { x: LW - 38, y: 4, w: 28, h: 26 }, BTN_SND = { x: LW - 70, y: 4, w: 28, h: 26 };

function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, TAU); }
function rr(c, x, y, w, h, r) {
  c.beginPath();
  if (c.roundRect) { c.roundRect(x, y, w, h, r); return; }
  r = Math.min(r, w / 2, h / 2);
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function txt(c, s, x, y, px, fill, stroke, lw, font, wt) {
  c.font = (wt || 800) + ' ' + px + 'px ' + (font || FB);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  y += px * (font === FD ? 0.03 : 0.07);
  if (stroke) { c.lineJoin = 'round'; c.lineWidth = lw || 3; c.strokeStyle = stroke; c.strokeText(s, x, y); }
  c.fillStyle = fill; c.fillText(s, x, y);
}
function arcProg(c, r, f, col, lw) {
  c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round';
  c.beginPath(); c.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(f, 0.001, 1)); c.stroke();
}

/* ---------- static court ---------- */
function wallPath(c, close) {
  c.beginPath();
  c.moveTo(FL.lx - 5, FH + 2);
  c.lineTo(FL.lx - 5, FL.y + 6);
  c.lineTo(GEO.ex, GEO.ey);
  c.lineTo(WL, GEO.sy);
  c.lineTo(WL, WT + ARC);
  c.arc(WL + ARC, WT + ARC, ARC, Math.PI, 1.5 * Math.PI);
  c.lineTo(WR - ARC, WT);
  c.arc(WR - ARC, WT + ARC, ARC, 1.5 * Math.PI, TAU);
  c.lineTo(WR, GEO.sy);
  c.lineTo(FW - GEO.ex, GEO.ey);
  c.lineTo(FL.rx + 5, FL.y + 6);
  c.lineTo(FL.rx + 5, FH + 2);
  if (close) c.closePath();
}
function buildStatic() {
  const k = view.k;
  if (!stCv) stCv = document.createElement('canvas');
  stCv.width = Math.ceil(FW * k); stCv.height = Math.ceil(FH * k);
  stKey = k; stLook = themeIx();
  const T = THEMES[stLook];
  const c = stCv.getContext('2d');
  c.setTransform(k, 0, 0, k, 0, 0);
  c.clearRect(0, 0, FW, FH);
  /* aprons under the slopes */
  for (const sd of [1, -1]) {
    c.save();
    if (sd < 0) { c.translate(FW, 0); c.scale(-1, 1); }
    c.beginPath();
    c.moveTo(0, GEO.sy - 6); c.lineTo(WL, GEO.sy); c.lineTo(GEO.ex, GEO.ey);
    c.lineTo(FL.lx - 5, FL.y + 6); c.lineTo(FL.lx - 5, FH); c.lineTo(0, FH); c.closePath();
    c.fillStyle = T.apron; c.fill();
    c.save(); c.clip();
    c.strokeStyle = T.stripe; c.lineWidth = 8;
    for (let x = -220; x < 160; x += 22) { c.beginPath(); c.moveTo(x, FH); c.lineTo(x + 170, FH - 170); c.stroke(); }
    c.restore();
    c.restore();
  }
  /* the court: one floor in the colour of its look, darker key and three-point zone, lighter centre circle, the
     look's own pattern laid faintly over them, and the painted lines on top */
  wallPath(c, true); c.fillStyle = T.floor; c.fill();
  c.save(); wallPath(c, true); c.clip();
  c.fillStyle = T.dark; rr(c, 142, -30, 136, 206, 18); c.fill();
  c.beginPath(); c.arc(FW / 2, 770, 262, 0, TAU); c.fill();
  c.fillStyle = T.light; circ(c, FW / 2, 332, 72); c.fill();
  if (T.deco) { c.save(); T.deco(c); c.restore(); }
  c.strokeStyle = T.line; c.lineWidth = 3;
  rr(c, 142, -30, 136, 206, 18); c.stroke();
  c.beginPath(); c.arc(FW / 2, 176, 68, 0, Math.PI); c.stroke();
  circ(c, FW / 2, 332, 72); c.stroke();
  c.beginPath(); c.moveTo(WL, 332); c.lineTo(FW / 2 - 72, 332); c.moveTo(FW / 2 + 72, 332); c.lineTo(WR, 332); c.stroke();
  c.beginPath(); c.arc(FW / 2, 770, 262, 0, TAU); c.stroke();
  const g = c.createLinearGradient(0, FL.y - 10, 0, FH);
  g.addColorStop(0, 'rgba(16,21,74,0)'); g.addColorStop(1, 'rgba(16,21,74,.92)');
  c.fillStyle = g; c.fillRect(FL.lx - 5, FL.y - 10, FL.rx - FL.lx + 10, FH - FL.y + 10);
  c.restore();
  wallPath(c, false); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 7; c.stroke();
  wallPath(c, false); c.strokeStyle = PAPER; c.lineWidth = 2.5; c.stroke();
}

/* ---------- balls ---------- */
/* (a ball that carries several effects is painted in as many wedges, one in the colour of each) */
const SKIN_MIX = { s: 'rgba(16,21,74,.42)', t: '#fff' };
function drawBall(c, x, y, r, type, label, rot, sc, alpha) {
  const mix = type && type.indexOf('+') > 0 ? type.split('+') : null;
  const sk = mix ? SKIN_MIX : SKIN[type] || SKIN.norm;
  c.save();
  c.translate(x, y);
  if (sc && sc !== 1) c.scale(sc, sc);
  if (alpha !== undefined && alpha < 1) c.globalAlpha = alpha;
  c.fillStyle = SHADOW; circ(c, 1.5, 3, r); c.fill();
  if (mix) {
    const n = mix.length, a0 = (rot || 0) - Math.PI / 2 - Math.PI / n;
    for (let i = 0; i < n; i++) {
      c.fillStyle = (SKIN[mix[i]] || SKIN.norm).f;
      c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, a0 + (i / n) * TAU, a0 + ((i + 1) / n) * TAU + 0.03); c.closePath(); c.fill();
    }
  } else { c.fillStyle = sk.f; circ(c, 0, 0, r); c.fill(); }
  c.save();
  circ(c, 0, 0, r - 0.5); c.clip();
  c.rotate(rot || 0);
  c.strokeStyle = sk.s; c.lineWidth = Math.max(1.1, r * 0.09);
  c.beginPath(); c.moveTo(-r, 0); c.lineTo(r, 0); c.moveTo(0, -r); c.lineTo(0, r); c.stroke();
  c.beginPath(); c.arc(-r * 1.3, 0, r * 0.95, -1, 1); c.stroke();
  c.beginPath(); c.arc(r * 1.3, 0, r * 0.95, Math.PI - 1, Math.PI + 1); c.stroke();
  c.restore();
  c.fillStyle = 'rgba(255,255,255,.34)';
  c.beginPath(); c.ellipse(-r * 0.36, -r * 0.44, r * 0.3, r * 0.16, -0.6, 0, TAU); c.fill();
  c.lineWidth = Math.max(1.6, r * 0.13); c.strokeStyle = sk.o || INK; circ(c, 0, 0, r); c.stroke();
  if (label) {
    const n = label.length;
    const px = r * (n <= 1 ? 1.3 : n === 2 ? 1.14 : n === 3 ? 0.92 : n === 4 ? 0.76 : 0.62);
    txt(c, label, 0, 0, px, sk.t, sk.ts || INK, Math.max(2.4, r * 0.2));
  }
  c.restore();
}
function drawTrail(c, b) {
  const tr = b.trail, n = tr.length;
  if (n < 4) return;
  c.fillStyle = (SKIN[fxMain(b.type)] || SKIN.norm).f;
  for (let i = 0; i < n - 2; i += 2) {
    const u = i / n;
    c.globalAlpha = 0.04 + 0.22 * u;
    circ(c, tr[i], tr[i + 1], b.r * (0.3 + 0.6 * u)); c.fill();
  }
  c.globalAlpha = 1;
}

/* ---------- table pieces ---------- */
function drawFlip(c, f) {
  const L = f.len, r0 = FL.r0, r1 = FL.r1;
  const path = () => {
    c.beginPath();
    c.arc(0, 0, r0, Math.PI / 2, -Math.PI / 2);
    c.lineTo(L, -r1);
    c.arc(L, 0, r1, -Math.PI / 2, Math.PI / 2);
    c.closePath();
  };
  c.save();
  c.translate(f.px, f.py); c.scale(f.side, 1); c.rotate(f.a);
  c.save(); c.translate(1.5, 4); path(); c.fillStyle = SHADOW; c.fill(); c.restore();
  path(); c.fillStyle = f.down ? SUN : PAPER; c.fill();
  c.lineWidth = 2.5; c.lineJoin = 'round'; c.strokeStyle = INK; c.stroke();
  c.fillStyle = PUNCH; circ(c, 0, 0, 3.6); c.fill(); c.lineWidth = 1.6; c.stroke();
  c.restore();
}
function drawBoard(c, h) {
  const th = 8, top = h.y - h.bh, bot = h.y + 10;
  const x = h.free ? h.bx - th / 2 : h.bx - th / 2 + (h.dir < 0 ? 1 : -1);
  c.fillStyle = SHADOW; rr(c, x + 1.5, top + 3, th, bot - top, 3); c.fill();
  rr(c, x, top, th, bot - top, 3); c.fillStyle = h.flash > 0.3 ? SUN : PAPER; c.fill();
  c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
  c.fillStyle = CORAL; c.fillRect(x + 2.5, h.y - Math.min(46, h.bh * 0.6), th - 5, Math.min(30, h.bh * 0.35));
}
function drawHoopFront(c, h) {
  const x0 = h.bx, x1 = h.bx + h.dir * h.w, y = h.y;
  const nl = 40 + 16 * clamp(h.st, -0.5, 1.2), n = 6;
  c.save();
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = 'rgba(255,248,234,.92)'; c.lineWidth = 1.5;
  const xb = (u) => lerp(x1 - h.dir * 9, x0 + h.dir * 3, u), xt = (u) => lerp(x1, x0, u);
  c.beginPath();
  for (let i = 0; i <= n; i++) { const u = i / n; c.moveTo(xt(u), y); c.lineTo(xb(u), y + nl); }
  for (let j = 1; j <= 3; j++) {
    const v = j / 3.3, yy = y + nl * v;
    for (let i = 0; i <= n; i++) {
      const u = i / n, xx = lerp(xt(u), xb(u), v), zy = yy + (i % 2 ? 4 : -4);
      if (i === 0) c.moveTo(xx, zy); else c.lineTo(xx, zy);
    }
  }
  c.stroke();
  c.strokeStyle = INK; c.lineWidth = 9; c.beginPath(); c.moveTo(x1, y); c.lineTo(x0, y); c.stroke();
  c.strokeStyle = h.flash > 0.3 ? SUN : CORAL; c.lineWidth = 5; c.beginPath(); c.moveTo(x1, y); c.lineTo(x0, y); c.stroke();
  c.restore();
}

function drawObj(c, o, raw) {
  if (!raw) {
    if (o.kind === 'boss') { drawBoss(c, o); return; }
    if (o.gear) { drawGear(c, o); return; }
  }
  c.save();
  c.translate(o.x, o.y);
  const p = o.pulse, sc = 1 + 0.26 * p * p;
  switch (o.kind) {
    case 'add':
    case 'mul': {
      const rdy = o.kind === 'add' || o.cd <= 0;
      const s = rdy ? sc : 0.84;
      c.scale(s, s);
      const col = o.kind === 'add' ? SUN : rdy ? MINT : '#86a9a4';
      c.fillStyle = SHADOW; circ(c, 2, 4 + 3 * Math.min(3, o.stack || 0), o.r); c.fill();
      /* a bumper that others were folded into stands on a pile of them */
      for (let i = Math.min(3, o.stack || 0); i >= 1; i--) { c.fillStyle = o.kind === 'add' ? '#e0a400' : '#27b895'; circ(c, 0, 3 * i, o.r); c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); }
      c.fillStyle = col; circ(c, 0, 0, o.r); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2.5; circ(c, 0, 0, o.r - 5); c.stroke();
      if (o.flash > 0) { c.globalAlpha = o.flash; c.fillStyle = '#fff'; circ(c, 0, 0, o.r); c.fill(); c.globalAlpha = 1; }
      c.lineWidth = 2.5; c.strokeStyle = INK; circ(c, 0, 0, o.r); c.stroke();
      const n = o.label.length;
      txt(c, o.label, 0, 0, (n > 4 ? 10.5 : n > 3 ? 12.5 : n > 2 ? 14 : 16) * (o.r / 19), INK);
      if (!rdy) arcProg(c, o.r + 5.5, 1 - o.cd / (o.cdMax || MUL_CD), PAPER, 3);
      break;
    }
    case 'peg':
      c.scale(sc, sc);
      c.fillStyle = SHADOW; circ(c, 1, 2.5 + (o.k > 1 ? 2 : 0), o.r); c.fill();
      /* a peg that counts more than once: gold, on a second disc, with its count on it */
      if (o.k > 1) { circ(c, 0, 2.5, o.r); c.fillStyle = '#e0a400'; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); }
      circ(c, 0, 0, o.r); c.fillStyle = o.flash > 0.2 ? (o.k > 1 ? '#fff' : SUN) : o.k > 1 ? SUN : PAPER; c.fill();
      c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
      if (o.k > 1) txt(c, '' + o.k, 0, 0.5, o.k > 9 ? o.r * 1.05 : o.r * 1.35, INK);
      break;
    case 'pig': {
      if (o.off) {
        c.globalAlpha = 0.6;
        c.setLineDash([4, 5]); c.strokeStyle = PAPER; c.lineWidth = 2; circ(c, 0, 0, o.r); c.stroke(); c.setLineDash([]);
        arcProg(c, o.r - 6, 1 - o.cd / (o.cdMax || 9), '#ffb3cc', 3.5);
        break;
      }
      c.scale(sc, sc);
      c.fillStyle = SHADOW; circ(c, 2, 4, o.r); c.fill();
      c.strokeStyle = INK; c.lineWidth = 2; c.lineJoin = 'round';
      c.fillStyle = PUNCH;
      for (const s of [-1, 1]) {
        c.beginPath(); c.moveTo(s * 7, -o.r + 5); c.lineTo(s * 17, -o.r - 5); c.lineTo(s * 20, -o.r + 11); c.closePath(); c.fill(); c.stroke();
      }
      circ(c, 0, 0, o.r); c.fillStyle = '#ffb3cc'; c.fill(); c.lineWidth = 2.5; c.stroke();
      c.lineCap = 'round'; c.beginPath(); c.moveTo(-5, -o.r + 7); c.lineTo(5, -o.r + 7); c.stroke();
      c.fillStyle = INK; circ(c, -8, -4, 2.3); c.fill(); circ(c, 8, -4, 2.3); c.fill();
      c.beginPath(); c.ellipse(0, 7, 9, 6.5, 0, 0, TAU); c.fillStyle = PUNCH; c.fill(); c.lineWidth = 2; c.stroke();
      c.fillStyle = INK; circ(c, -3.2, 7, 1.5); c.fill(); circ(c, 3.2, 7, 1.5); c.fill();
      const dmg = o.hpMax - o.hp;
      if (dmg > 0) {
        c.lineWidth = 1.6; c.beginPath();
        c.moveTo(-15, -11); c.lineTo(-9, -9); c.lineTo(-13, -2);
        if (dmg > 1) { c.moveTo(14, -12); c.lineTo(10, -6); c.lineTo(16, -1); }
        if (dmg > 2) { c.moveTo(-8, 17); c.lineTo(-13, 12); c.lineTo(-17, 15); }
        c.stroke();
      }
      if (o.flash > 0) { c.globalAlpha = o.flash * 0.8; c.fillStyle = '#fff'; circ(c, 0, 0, o.r); c.fill(); c.globalAlpha = 1; }
      break;
    }
    case 'spin': {
      const cs = Math.cos(o.ang), hgt = Math.abs(cs) * 13 + 2, w2 = o.r - 2;
      c.strokeStyle = INK; c.lineWidth = 3; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-o.r - 3, 0); c.lineTo(o.r + 3, 0); c.stroke();
      c.fillStyle = SHADOW; rr(c, -w2 + 2, -hgt + 3.5, w2 * 2, hgt * 2, 3); c.fill();
      rr(c, -w2, -hgt, w2 * 2, hgt * 2, 3); c.fillStyle = cs >= 0 ? CORAL : PAPER; c.fill();
      c.lineWidth = 2.2; c.stroke();
      if (hgt > 7) { c.fillStyle = cs >= 0 ? PAPER : CORAL; c.fillRect(-w2 + 5, -1.6, w2 * 2 - 10, 3.2); }
      c.fillStyle = PAPER; circ(c, -o.r - 3, 0, 3.4); c.fill(); c.lineWidth = 1.8; c.stroke();
      circ(c, o.r + 3, 0, 3.4); c.fill(); c.stroke();
      break;
    }
    case 'dup': {
      const rdy = o.cd <= 0;
      c.scale(sc, sc);
      if (!rdy) c.globalAlpha = 0.5;
      c.lineWidth = 8.5; c.strokeStyle = INK; circ(c, 0, 0, o.r - 2); c.stroke();
      c.lineWidth = 4.5; c.strokeStyle = PAPER; c.setLineDash([9, 5.2]); c.lineDashOffset = REDUCE ? 0 : -S.rt * 18;
      circ(c, 0, 0, o.r - 2); c.stroke(); c.setLineDash([]);
      c.strokeStyle = INK; c.lineWidth = 1.6; c.fillStyle = SKIN.norm.f;
      circ(c, -4.5, 2, 5.5); c.fill(); c.stroke(); circ(c, 4.5, -2, 5.5); c.fill(); c.stroke();
      c.globalAlpha = 1;
      if (!rdy) arcProg(c, o.r + 5, 1 - o.cd / (o.cdMax || 12), PAPER, 3);
      break;
    }
    case 'cannon': {
      const hp = lvl && lvl.hoops[0], rdy = o.cd <= 0;
      const aim = o.aim !== undefined ? o.aim : hp ? Math.atan2(hp.y - 150 - o.y, hp.bx + hp.dir * hp.w * 0.5 - o.x) : -1;
      c.fillStyle = SHADOW; circ(c, 2, 4, o.r + 2); c.fill();
      c.save(); c.rotate(aim);
      const kick = p * 7;
      c.strokeStyle = INK; c.lineWidth = 2.5; c.lineJoin = 'round';
      rr(c, 2 - kick, -8, 30, 16, 4); c.fillStyle = rdy ? PAPER : '#b9bfd6'; c.fill(); c.stroke();
      rr(c, 27 - kick, -10, 7, 20, 3); c.fillStyle = CORAL; c.fill(); c.stroke();
      c.restore();
      circ(c, 0, 0, o.r); c.fillStyle = INK; c.fill(); c.lineWidth = 2.5; c.strokeStyle = PAPER; c.stroke();
      c.fillStyle = o.hold ? SUN : rdy ? CORAL : '#565b85';
      circ(c, 0, 0, o.r - 7 + (o.hold ? Math.sin(S.rt * 34) * 2 : 0)); c.fill();
      if (!rdy) arcProg(c, o.r + 5, 1 - o.cd / (o.cdMax || 8), PAPER, 3);
      break;
    }
    case 'bar': {
      const L = o.hl;
      c.scale(sc, sc); c.rotate(o.ang); c.lineCap = 'round';
      c.strokeStyle = SHADOW; c.lineWidth = 16; c.beginPath(); c.moveTo(-L + 2, 4); c.lineTo(L + 2, 4); c.stroke();
      c.strokeStyle = INK; c.lineWidth = 17; c.beginPath(); c.moveTo(-L, 0); c.lineTo(L, 0); c.stroke();
      c.strokeStyle = o.flash > 0.25 ? '#fff' : CORAL; c.lineWidth = 12; c.beginPath(); c.moveTo(-L, 0); c.lineTo(L, 0); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-L + 3, -3); c.lineTo(L - 3, -3); c.stroke();
      break;
    }
    case 'rotor': {
      const L = o.len;
      c.save(); c.rotate(o.ang); c.lineCap = 'round';
      c.strokeStyle = SHADOW; c.lineWidth = 16; c.beginPath(); c.moveTo(-L + 2, 4); c.lineTo(L + 2, 4); c.stroke();
      c.strokeStyle = INK; c.lineWidth = 17; c.beginPath(); c.moveTo(-L, 0); c.lineTo(L, 0); c.stroke();
      c.strokeStyle = o.flash > 0.25 ? SUN : PAPER; c.lineWidth = 12; c.beginPath(); c.moveTo(-L, 0); c.lineTo(L, 0); c.stroke();
      c.fillStyle = PUNCH; circ(c, -L, 0, 3.6); c.fill(); circ(c, L, 0, 3.6); c.fill();
      c.restore();
      circ(c, 0, 0, 10); c.fillStyle = INK; c.fill();
      circ(c, 0, 0, 5.5); c.fillStyle = MINT; c.fill();
      break;
    }
    case 'portal': {
      const rot = REDUCE ? 0 : S.rt * 3;
      c.scale(sc, sc);
      c.fillStyle = SHADOW; circ(c, 2, 4, o.r); c.fill();
      circ(c, 0, 0, o.r); c.fillStyle = INK; c.fill();
      c.strokeStyle = VIOLET; c.lineWidth = 4; c.setLineDash([8, 6]); c.lineDashOffset = -rot * 6; circ(c, 0, 0, o.r - 3); c.stroke();
      c.strokeStyle = MINT; c.lineWidth = 3; c.setLineDash([5, 7]); c.lineDashOffset = rot * 5; circ(c, 0, 0, o.r - 9.5); c.stroke();
      c.setLineDash([]);
      c.fillStyle = o.pulse > 0.3 ? '#fff' : VIOLET; circ(c, 0, 0, 3.5); c.fill();
      break;
    }
  }
  c.restore();
}

/* joy mode: the spring pad that closes the drain, and the kick pads on the slopes */
function drawJoyFloor(c) {
  const x1 = FL.lx + 8, x2 = FL.rx - 8, y = NET_Y + 13 + lvl.tramp * 7;
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = 'rgba(255,248,234,.5)'; c.lineWidth = 2.5;
  for (const x of [x1 + 22, FW / 2, x2 - 22]) {
    c.beginPath(); c.moveTo(x, y + 5);
    const n = 3, hgt = FH - y - 5;
    for (let i = 1; i <= n * 2; i++) c.lineTo(x + (i % 2 ? 7 : -7), y + 5 + (hgt * i) / (n * 2));
    c.stroke();
  }
  c.strokeStyle = INK; c.lineWidth = 14; c.beginPath(); c.moveTo(x1, y); c.lineTo(x2, y); c.stroke();
  c.strokeStyle = lvl.tramp > 0.35 ? '#fff' : MINT; c.lineWidth = 9; c.beginPath(); c.moveTo(x1, y); c.lineTo(x2, y); c.stroke();
  for (const p of lvl.wpads) {
    const x = p.x - p.side * (4 + p.lit * 5);
    c.strokeStyle = INK; c.lineWidth = 13; c.beginPath(); c.moveTo(x, p.y1 + 6); c.lineTo(x, p.y2 - 6); c.stroke();
    c.strokeStyle = p.lit > 0.35 ? '#fff' : p.aim ? CORAL : SUN; c.lineWidth = 8; c.beginPath(); c.moveTo(x, p.y1 + 6); c.lineTo(x, p.y2 - 6); c.stroke();
  }
  const cs = Math.cos(FL.rest), sn = Math.sin(FL.rest);
  for (let i = 0; i < 2; i++) {
    const sg = i ? -1 : 1, ox = i ? WR : WL, lift = 2 + lvl.pad[i] * 5;
    const px = (d) => ox + sg * (d * cs + lift * sn), py = (d) => GEO.sy + d * sn - lift * cs;
    c.strokeStyle = INK; c.lineWidth = 13; c.beginPath(); c.moveTo(px(8), py(8)); c.lineTo(px(64), py(64)); c.stroke();
    c.strokeStyle = lvl.pad[i] > 0.35 ? '#fff' : SUN; c.lineWidth = 8; c.beginPath(); c.moveTo(px(8), py(8)); c.lineTo(px(64), py(64)); c.stroke();
  }
  c.restore();
}
function leadBall() {
  const id = lvl && lvl.lead;
  if (!id) return null;
  for (let i = 0; i < balls.length; i++) if (balls[i].id === id && !balls[i].dead) return balls[i];
  return null;
}
function drawCrown(c, x, y, s) {
  c.save();
  c.translate(x, y); c.scale(s, s);
  c.beginPath(); c.moveTo(-8, 0); c.lineTo(-9.5, -8); c.lineTo(-4.5, -4.5); c.lineTo(0, -10.5); c.lineTo(4.5, -4.5); c.lineTo(9.5, -8); c.lineTo(8, 0); c.closePath();
  c.fillStyle = SUN; c.fill(); c.lineWidth = 1.8; c.lineJoin = 'round'; c.strokeStyle = INK; c.stroke();
  c.restore();
}
function drawClutchGlow(c, b) {
  const p = REDUCE ? 0.5 : 0.5 + 0.5 * Math.sin(S.rt * 10);
  c.save();
  c.globalAlpha = 0.3 + 0.3 * p; c.fillStyle = SUN; circ(c, b.x, b.y, b.r + 10 + p * 5); c.fill();
  c.globalAlpha = 1; c.lineWidth = 3; c.strokeStyle = PAPER; circ(c, b.x, b.y, b.r + 5 + p * 2.5); c.stroke();
  c.restore();
}
/* a hoop that is asking for the ball: glowing rim, arrows dropping into it */
function drawHoopCall(c, h) {
  const p = REDUCE ? 0.5 : 0.5 + 0.5 * Math.sin(S.rt * 10), x0 = h.bx, x1 = h.bx + h.dir * h.w, y = h.y, xm = (x0 + x1) / 2;
  c.save();
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.globalAlpha = 0.28 + 0.3 * p; c.strokeStyle = SUN; c.lineWidth = 17; c.beginPath(); c.moveTo(x1, y); c.lineTo(x0, y); c.stroke();
  c.globalAlpha = 1; c.strokeStyle = INK; c.lineWidth = 9; c.beginPath(); c.moveTo(x1, y); c.lineTo(x0, y); c.stroke();
  c.strokeStyle = p > 0.5 ? PAPER : SUN; c.lineWidth = 5; c.beginPath(); c.moveTo(x1, y); c.lineTo(x0, y); c.stroke();
  const drop = REDUCE ? 0 : (S.rt * 30) % 15;
  for (let i = 0; i < 2; i++) {
    const yy = y - 52 + i * 15 + drop;
    c.globalAlpha = i === 0 ? drop / 15 : 1 - (drop / 15) * 0.6;
    c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.moveTo(xm - 12, yy - 8); c.lineTo(xm, yy); c.lineTo(xm + 12, yy - 8); c.stroke();
    c.strokeStyle = SUN; c.lineWidth = 4.5; c.beginPath(); c.moveTo(xm - 12, yy - 8); c.lineTo(xm, yy); c.lineTo(xm + 12, yy - 8); c.stroke();
  }
  c.restore();
}
/* a spiky halo behind a ball that has outgrown its starting number: more points and more reach per tier */
const TIER_COL = ['', SUN, CORAL, PUNCH, VIOLET, MINT, '#fff'];
function drawAura(c, b) {
  const t = Math.min(b.tier, 6);
  if (!t || b.launch) return;
  const n = 7 + t, r0 = b.r + 1, r1 = b.r + 5 + t * 2 + (REDUCE ? 0 : Math.sin(S.rt * 9 + b.id) * 1.5);
  const rot = REDUCE ? 0 : S.rt * (1.2 + t * 0.3) + b.id;
  c.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const a = rot + (i * Math.PI) / n, r = i % 2 ? r0 : r1;
    if (i) c.lineTo(b.x + Math.cos(a) * r, b.y + Math.sin(a) * r); else c.moveTo(b.x + Math.cos(a) * r, b.y + Math.sin(a) * r);
  }
  c.closePath();
  c.fillStyle = TIER_COL[t]; c.fill();
  c.lineWidth = 1.5; c.strokeStyle = INK; c.stroke();
}

function drawNet(c) {
  const rdy = lvl.netCd <= 0, x1 = FL.lx + 2, x2 = FL.rx - 2, y = NET_Y + 14;
  c.save(); c.lineCap = 'round';
  if (rdy) {
    c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.moveTo(x1, y); c.lineTo(x2, y); c.stroke();
    c.strokeStyle = MINT; c.lineWidth = 4; c.setLineDash([10, 8]); c.lineDashOffset = REDUCE ? 0 : -S.rt * 30;
    c.beginPath(); c.moveTo(x1, y); c.lineTo(x2, y); c.stroke();
  } else {
    c.strokeStyle = 'rgba(255,248,234,.25)'; c.lineWidth = 3; c.setLineDash([3, 8]);
    c.beginPath(); c.moveTo(x1, y); c.lineTo(x2, y); c.stroke(); c.setLineDash([]);
    c.strokeStyle = MINT; c.lineWidth = 3;
    c.beginPath(); c.moveTo(x1, y); c.lineTo(lerp(x1, x2, 1 - lvl.netCd / netCooldown()), y); c.stroke();
  }
  c.restore();
}
function drawBolts(c) {
  if (!BOLTS.length) return;
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  for (const b of BOLTS) {
    if (b.shot) {
      /* the thrown ball: it is at the far end almost at once, the streak behind it fades */
      const u = Math.min(1, b.t / (b.life * 0.45)), x = lerp(b.pts[0], b.pts[2], u), y = lerp(b.pts[1], b.pts[3], u);
      const tx = lerp(b.pts[0], b.pts[2], Math.max(0, u - 0.4)), ty = lerp(b.pts[1], b.pts[3], Math.max(0, u - 0.4));
      c.globalAlpha = 0.75 * (1 - b.t / b.life);
      c.strokeStyle = PAPER; c.lineWidth = 5; c.beginPath(); c.moveTo(tx, ty); c.lineTo(x, y); c.stroke();
      c.globalAlpha = 1 - Math.max(0, b.t / b.life - 0.6) / 0.4;
      circ(c, x, y, 7); c.fillStyle = CORAL; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
      continue;
    }
    c.globalAlpha = 1 - b.t / b.life;
    for (let pass = 0; pass < 2; pass++) {
      c.strokeStyle = pass ? '#d9fbff' : INK; c.lineWidth = pass ? 3 : 7;
      c.beginPath(); c.moveTo(b.pts[0], b.pts[1]);
      for (let i = 2; i < b.pts.length; i += 2) c.lineTo(b.pts[i], b.pts[i + 1]);
      c.stroke();
    }
  }
  c.restore();
}
function drawFever(c) {
  c.save(); wallPath(c, true); c.clip();
  const a = Math.min(1, run.feverT / 0.4);
  c.globalAlpha = a * 0.5; c.fillStyle = PUNCH; c.fillRect(0, 0, FW, FH);
  c.globalAlpha = a * 0.2; c.fillStyle = SUN;
  const n = 12, rot = REDUCE ? 0 : S.rt * 0.5;
  for (let i = 0; i < n; i++) {
    const a0 = rot + (i * TAU) / n;
    c.beginPath(); c.moveTo(FW / 2, 332); c.arc(FW / 2, 332, 640, a0, a0 + TAU / n / 2); c.closePath(); c.fill();
  }
  c.restore();
}
function drawBonusGlow(c) {
  c.save(); wallPath(c, true); c.clip();
  c.globalAlpha = 0.34; c.fillStyle = '#7a3fd0'; c.fillRect(0, 0, FW, FH);
  c.globalAlpha = 0.16; c.fillStyle = SUN;
  const n = 14, rot = REDUCE ? 0 : S.rt * 0.35;
  for (let i = 0; i < n; i++) {
    const a0 = rot + (i * TAU) / n;
    c.beginPath(); c.moveTo(FW / 2, 300); c.arc(FW / 2, 300, 640, a0, a0 + TAU / n / 2); c.closePath(); c.fill();
  }
  c.restore();
}
function drawTapZones(c) {
  const a = 0.16 + 0.1 * Math.sin(S.rt * 5);
  c.save();
  if (oneHand()) {
    const x = WL + 8, w = FW - 2 * WL - 16;
    c.globalAlpha = a; rr(c, x, 388, w, 110, 16); c.fillStyle = PAPER; c.fill();
    c.globalAlpha = 0.9; txt(c, 'CHẠM ĐỂ GẠT', x + w / 2, 443, 22, PAPER, INK, 5, FD, 400);
    c.restore(); return;
  }
  for (const s of [0, 1]) {
    const x = s ? FW / 2 + 6 : WL + 8, w = FW / 2 - WL - 14;
    c.globalAlpha = a; rr(c, x, 388, w, 110, 16); c.fillStyle = PAPER; c.fill();
    c.globalAlpha = 0.9; txt(c, s ? 'PHẢI' : 'TRÁI', x + w / 2, 443, 22, PAPER, INK, 5, FD, 400);
  }
  c.restore();
}

function drawField(c) {
  if (!stCv || stKey !== view.k || stLook !== themeIx()) buildStatic();
  c.drawImage(stCv, 0, 0, stCv.width, stCv.height, 0, 0, stCv.width / view.k, stCv.height / view.k);
  if (bonus()) drawBonusGlow(c); else if (run.feverT > 0) drawFever(c);
  if (!S.demo && run.mode === 'normal' && run.level === 1 && run.tut.launched && !run.tut.flipped && balls.length) drawTapZones(c);
  if (arena()) drawArenaSlots(c);
  for (const h of lvl.hoops) drawBoard(c, h);
  for (const o of lvl.objs) drawObj(c, o);
  if (soft()) drawJoyFloor(c); else if (run.m.net > 0) drawNet(c);
  drawBolts(c);
  drawFlip(c, flips[0]); drawFlip(c, flips[1]);
  for (const b of balls) drawTrail(c, b);
  for (const b of balls) drawAura(c, b);
  /* the ball to watch wears a crown once there is more than one up; when its next basket would clear the level it and
     the hoops light up */
  const lb = S.demo || S.screen !== 'play' ? null : leadBall(), hot = !!lb && lvl.clutchT > 0;
  if (hot && !lb.launch) drawClutchGlow(c, lb);
  /* Đấu Trùm: a fresh ball is thrown high over the boss and the gear, so it is drawn nearer the eye, with its shadow on the court */
  const lob = arena() || bossLv();
  for (const b of balls) {
    if (lob && b.launch) { c.fillStyle = 'rgba(8,10,40,.26)'; c.beginPath(); c.ellipse(b.x + 10, b.y + 20, b.r * 0.95, b.r * 0.55, 0, 0, TAU); c.fill(); }
    else if (b.lob) { c.fillStyle = 'rgba(8,10,40,.24)'; c.beginPath(); c.ellipse(b.x + 7, b.y + 15, b.r * 0.95, b.r * 0.6, 0, 0, TAU); c.fill(); }
    drawBall(c, b.x, b.y, b.r, b.type, fmtS(b.v), b.rot, 1 + 0.3 * b.pop + 0.045 * Math.min(b.tier, 4) + (lob && b.launch ? 0.26 : b.lob ? 0.16 : 0), b.launch && !lob ? 0.8 : 1);
  }
  if (lb && !lb.launch && (hot || balls.length > 1)) drawCrown(c, lb.x, lb.y - lb.r * (1 + 0.045 * Math.min(lb.tier, 4)) - (hot ? 7 : 5), hot ? 1.25 : 1);
  for (const h of lvl.hoops) drawHoopFront(c, h);
  if (hot) for (const h of lvl.hoops) drawHoopCall(c, h);
  if (arena()) drawArenaOver(c);
  else if (lvl.boss && !S.demo) { drawBossTalk(c, lvl.boss); drawKO(c); }
  if (timed() && run.clockOn && run.timeLeft <= 5 && S.screen === 'play' && !REDUCE) {
    c.save();
    c.globalAlpha = 0.55 * (run.timeLeft - Math.floor(run.timeLeft));
    wallPath(c, false); c.strokeStyle = PUNCH; c.lineWidth = 12; c.lineJoin = 'round'; c.stroke();
    c.restore();
  }
}

/* ---------- effects ---------- */
function drawParticles(c) {
  for (const p of P) {
    const u = p.t / p.life;
    if (p.k === 1) {
      c.globalAlpha = 1 - u; c.strokeStyle = p.col; c.lineWidth = p.lw * (1 - u * 0.7);
      circ(c, p.x, p.y, lerp(p.r0, p.r1, eoc(u))); c.stroke();
    } else if (p.k === 3) {
      c.globalAlpha = 1 - u; c.fillStyle = p.col; circ(c, p.x, p.y, p.s * (1 - u * 0.6)); c.fill();
    } else {
      c.globalAlpha = p.k === 2 ? Math.min(1, (1 - u) * 3) : 1 - u * u;
      c.fillStyle = p.col;
      const s = p.k === 2 ? p.s : p.s * (1 - u * 0.5);
      if (p.k === 2 || p.sq) {
        c.save(); c.translate(p.x, p.y); c.rotate(p.rot);
        c.fillRect(-s / 2, -s / 2 * (p.k === 2 ? 0.6 : 1), s, s * (p.k === 2 ? 0.6 : 1));
        c.restore();
      } else { circ(c, p.x, p.y, s / 2); c.fill(); }
    }
  }
  c.globalAlpha = 1;
}
function drawPopups(c) {
  for (const p of POP) {
    const u = p.t / p.life, a = u > 0.7 ? 1 - (u - 0.7) / 0.3 : 1;
    /* a blow on the boss lands big and shrinks to its size; other numbers grow into theirs */
    const sc = p.hit ? 1 + (0.5 + 0.35 * p.hit) * Math.max(0, 1 - u / 0.22) : u < 0.14 ? eob(u / 0.14) : 1;
    const half = p.text.length * p.size * 0.33;
    c.save();
    c.globalAlpha = a;
    c.translate(clamp(p.x + (p.vx || 0) * eoc(u), half + 6, FW - half - 6), p.y - (p.hit ? 38 + 10 * p.hit : 30) * eoc(u));
    if (p.hit === 3 && !REDUCE) c.rotate(Math.sin(p.t * 40) * 0.08 * Math.max(0, 1 - u * 3));
    c.scale(sc, sc);
    txt(c, p.text, 0, 0, p.size, p.col, INK, p.size * 0.28 + 2, p.big ? FD : FB, p.big ? 400 : 800);
    c.restore();
  }
}
function drawCombo(c) {
  if (run.combo < 3 || S.demo) return;
  const s = 15 + Math.min(11, run.combo * 0.35);
  c.save();
  c.globalAlpha = Math.min(1, run.comboT / 0.3);
  c.translate(FW / 2, 46); c.rotate(-0.04 + (REDUCE ? 0 : Math.sin(S.rt * 9) * 0.02));
  txt(c, 'COMBO ×' + run.combo, 0, 0, s, SUN, INK, 5, FD, 400);
  c.restore();
}

/* ---------- HUD and tray ---------- */
function drawHUD(c) {
  if (arena()) { drawArenaHUD(c); return; }
  c.fillStyle = INK; c.fillRect(0, 0, LW, HUD_H);
  c.textAlign = 'left'; c.textBaseline = 'middle';
  c.font = '400 16px ' + FD; c.fillStyle = bonus() ? SUN : PAPER;
  const lv = bonus() ? 'BÀN THƯỞNG' : 'MÀN ' + run.level + (story() ? '/' + storyLast() : '');
  c.fillText(lv, 12, 18);
  const lw = c.measureText(lv).width;
  c.font = '800 12px ' + FB;
  if (bonus()) {
    /* its own clock, where the level clock would be */
    const B = lvl.bonus, tl = Math.max(0, B.t), low = tl <= 5 && !B.done, col = low ? PUNCH : PAPER;
    c.save();
    c.translate(Math.max(190, 44 + lw), 18);
    const cs = 1 + 0.3 * S.clockBump;
    c.scale(cs, cs);
    c.strokeStyle = col; c.lineWidth = 2; c.lineCap = 'round';
    circ(c, -12, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(-12, -4); c.lineTo(-12, 0); c.lineTo(-9, 2); c.stroke();
    c.textAlign = 'left'; c.font = '400 18px ' + FD; c.fillStyle = col;
    c.fillText('' + Math.ceil(tl), 0, 0.5);
    c.restore();
  } else if (joy()) {
    /* no clock here: the middle of the bar follows the biggest number on the table instead */
    c.fillStyle = MINT; c.fillText('SẢNG KHOÁI', 20 + lw, 19);
    if (lvl.maxV > 0 && !S.demo) {
      /* it takes the room between the mode tag and the money, and steps aside when the money needs it */
      const x1 = 28 + lw + c.measureText('SẢNG KHOÁI').width;
      c.font = '400 18px ' + FD;
      const x2 = BTN_SND.x - 16 - c.measureText('$' + fmt(S.moneyShown)).width;
      c.font = '400 15px ' + FD;
      const bt = fmt(lvl.maxV), bw = 20 + c.measureText(bt).width;
      if (bw <= x2 - x1) {
        const bx = clamp(196, x1, x2 - bw);
        drawBall(c, bx + 8, 17, 8, 'norm', '', 0.4, 1);
        c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = '400 15px ' + FD; c.fillStyle = PAPER;
        c.fillText(bt, bx + 20, 18.5);
      }
    }
  } else if (run.revives > 0) { c.fillStyle = PUNCH; c.fillText('♥ ' + run.revives, 20 + lw, 19); }

  if (!timed() && !bonus() && run.mode === 'normal' && !S.demo) {
    c.font = '800 12px ' + FB; c.fillStyle = MINT; c.textAlign = 'center';
    c.fillText('MÀN TẬP · KHÔNG TÍNH GIỜ', 206, 19);
    c.textAlign = 'left';
  }
  if (timed()) {
    const tl = Math.max(0, run.timeLeft), low = run.clockOn && tl <= 10, col = low ? PUNCH : PAPER;
    c.save();
    c.translate(190, 18);
    const cs = 1 + 0.3 * S.clockBump;
    c.scale(cs, cs);
    c.globalAlpha = run.clockOn ? 1 : 0.6;
    c.strokeStyle = col; c.lineWidth = 2; c.lineCap = 'round';
    circ(c, -12, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(-12, -4); c.lineTo(-12, 0); c.lineTo(-9, 2); c.stroke();
    c.textAlign = 'left'; c.font = '400 18px ' + FD; c.fillStyle = col;
    c.fillText('' + Math.ceil(tl), 0, 0.5);
    c.restore();
  }

  c.save();
  c.translate(BTN_SND.x - 8, 18);
  const sc = 1 + 0.22 * S.moneyBump;
  c.scale(sc, sc);
  c.textAlign = 'right'; c.font = '400 18px ' + FD; c.fillStyle = SUN;
  c.fillText('$' + fmt(S.moneyShown), 0, 0.5);
  c.restore();

  /* sound and pause buttons */
  for (const b of [BTN_SND, BTN_PAUSE]) { rr(c, b.x, b.y, b.w, b.h, 8); c.fillStyle = '#232b78'; c.fill(); }
  c.fillStyle = PAPER; c.strokeStyle = PAPER; c.lineWidth = 2; c.lineCap = 'round';
  let x = BTN_PAUSE.x + BTN_PAUSE.w / 2, y = BTN_PAUSE.y + BTN_PAUSE.h / 2;
  c.fillRect(x - 5.5, y - 6, 4, 12); c.fillRect(x + 1.5, y - 6, 4, 12);
  x = BTN_SND.x + BTN_SND.w / 2; y = BTN_SND.y + BTN_SND.h / 2;
  c.beginPath(); c.moveTo(x - 8, y - 3); c.lineTo(x - 4, y - 3); c.lineTo(x + 1, y - 7); c.lineTo(x + 1, y + 7); c.lineTo(x - 4, y + 3); c.lineTo(x - 8, y + 3); c.closePath(); c.fill();
  if (Sfx.isMuted()) { c.strokeStyle = PUNCH; c.beginPath(); c.moveTo(x + 4, y - 4); c.lineTo(x + 9, y + 4); c.moveTo(x + 9, y - 4); c.lineTo(x + 4, y + 4); c.stroke(); }
  else { c.beginPath(); c.arc(x + 2, y, 5, -0.9, 0.9); c.stroke(); }

  /* a bonus table shows its vault here, a boss level the boss's health */
  if (bonus()) { drawVault(c); return; }
  /* the biggest ball of the run has a gauge at the right end of the bar, which is that much shorter */
  const chip = !S.demo, cw = chip ? CHIP_W + 6 : 0;
  if (chip) drawBallChip(c);
  if (lvl.boss) { drawHpBar(c, lvl.boss, '', LW - 24 - cw); drawFeverLine(c); return; }
  /* progress to the level target */
  const px = 12, py = 31, pw = LW - 24 - cw, ph = 15;
  rr(c, px, py, pw, ph, 7.5); c.fillStyle = '#232b78'; c.fill();
  const f = clamp(S.progShown, 0, 1), fp = clamp(S.prevShown, f, 1);
  const lb = S.screen === 'play' && !S.demo ? leadBall() : null, hot = !!lb && lvl.clutchT > 0;
  c.save(); rr(c, px, py, pw, ph, 7.5); c.clip();
  if (lb && fp > f + 0.004) {
    /* the pale stretch: what the ball to watch would add if it went in now */
    c.fillStyle = hot ? 'rgba(255,201,40,.6)' : 'rgba(255,201,40,.32)'; c.fillRect(px + pw * f, py, pw * (fp - f), ph);
    c.save();
    c.beginPath(); c.rect(px + pw * f, py, pw * (fp - f), ph); c.clip();
    c.strokeStyle = 'rgba(255,248,234,.3)'; c.lineWidth = 2;
    for (let x = px + pw * f - ph - 8 + (REDUCE ? 0 : (S.rt * 16) % 8); x < px + pw * fp; x += 8) { c.beginPath(); c.moveTo(x, py + ph); c.lineTo(x + ph, py); c.stroke(); }
    c.restore();
  }
  if (f > 0.004) {
    c.fillStyle = SUN; c.fillRect(px, py, pw * f, ph);
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(px, py + 2, pw * f, 3);
  }
  c.restore();
  if (joy() && isFinite(run.target)) {
    /* a notch at every tenfold step */
    c.fillStyle = 'rgba(255,248,234,.3)';
    for (let v = unit(run.level) * 10; v < run.target * 0.95; v *= 10) c.fillRect(px + pw * progOf(v) - 0.75, py + 3, 1.5, ph - 6);
  }
  const beat = hot && !REDUCE ? 0.5 + 0.5 * Math.sin(S.rt * 10) : 0;
  rr(c, px, py, pw, ph, 7.5); c.lineWidth = hot ? 2.5 + beat : 2; c.strokeStyle = hot && beat > 0.5 ? SUN : PAPER; c.stroke();
  txt(c, hot ? 'VÀO RỔ LÀ QUA MÀN' : '$' + fmt(run.earned) + ' / $' + fmt(run.target), px + pw / 2, py + ph / 2, 11.5, PAPER, INK, 3.2);
  /* the crown of the ball to watch sits on the bar where that ball would take it */
  if (lb && fp > f + 0.004) drawCrown(c, clamp(px + pw * fp, px + 9, px + pw - 9), py + 2.5, 0.92 + 0.22 * beat);

  drawFeverLine(c);
}
/* The biggest ball of this run, at the right end of the bar: a little ball and its number. The gold behind it shows
   how far that is on the way to the biggest ball the player ever had in this mode before this run, counted in
   tenfold steps (numbers here grow by multiplying), and the whole gauge turns gold once the old best is beaten. */
const CHIP_W = 88;
function ballGauge() {
  const v = run.maxBall || 0, pb = run.ballPb || 0, beat = pb > 0 && v > pb;
  return { v, pb, beat, f: beat ? 1 : pb > 0 && v > 0 ? clamp(Math.log10(1 + v) / Math.log10(1 + pb), 0.04, 1) : 0 };
}
function drawBallChip(c) {
  const x = LW - 12 - CHIP_W, y = 31, h = 15, g = ballGauge(), v = g.v, beat = g.beat, f = g.f;
  const pop = REDUCE ? 0 : S.chipBump || 0;
  c.save();
  if (pop > 0) { c.translate(x + CHIP_W / 2, y + h / 2); c.scale(1 + 0.18 * pop, 1 + 0.18 * pop); c.translate(-x - CHIP_W / 2, -y - h / 2); }
  rr(c, x, y, CHIP_W, h, 7.5); c.fillStyle = '#232b78'; c.fill();
  if (f > 0) {
    c.save(); rr(c, x, y, CHIP_W, h, 7.5); c.clip();
    c.fillStyle = beat ? SUN : 'rgba(255,201,40,.42)'; c.fillRect(x, y, CHIP_W * f, h);
    c.restore();
  }
  rr(c, x, y, CHIP_W, h, 7.5); c.lineWidth = 2; c.strokeStyle = beat ? SUN : PAPER; c.stroke();
  drawBall(c, x + 10, y + h / 2, 5.5, 'norm', '', 0.4, 1);
  txt(c, v > 0 ? fmt(v) : '·', x + 18 + (CHIP_W - 22) / 2, y + h / 2, 11.5, beat ? INK : PAPER, beat ? null : INK, 3.2);
  c.restore();
}
/* fever charge */
function drawFeverLine(c) {
  const px = 12, pw = LW - 24, fy = 50, fh = 4.5;
  rr(c, px, fy, pw, fh, 2.2); c.fillStyle = '#232b78'; c.fill();
  const fev = run.feverT > 0, ff = fev ? run.feverT / run.m.feverDur : run.fever / run.feverNeed;
  if (ff > 0.01) { rr(c, px, fy, pw * clamp(ff, 0, 1), fh, 2.2); c.fillStyle = fev && Math.sin(S.rt * 20) > 0 ? SUN : PUNCH; c.fill(); }
}
/* a small treasure chest: shut and dim, or open with its lid back */
function drawChest(c, x, y, s, open, pop) {
  c.save(); c.translate(x, y); c.scale(s * (1 + 0.5 * pop), s * (1 + 0.5 * pop));
  c.lineJoin = 'round'; c.lineWidth = 1.6; c.strokeStyle = INK;
  rr(c, -8, -2, 16, 9, 2); c.fillStyle = open ? '#c9772e' : '#6f6a8f'; c.fill(); c.stroke();
  if (open) {
    c.fillStyle = SUN; c.beginPath(); c.moveTo(-6, -2); c.lineTo(-4, -6); c.lineTo(0, -3.5); c.lineTo(4, -7); c.lineTo(6, -2); c.closePath(); c.fill(); c.stroke();
    c.save(); c.translate(-8, -2); c.rotate(-0.9); rr(c, 0, -5, 16, 5, 2); c.fillStyle = '#e39a47'; c.fill(); c.stroke(); c.restore();
  } else { rr(c, -8, -7, 16, 6, 3); c.fillStyle = '#8a86a8'; c.fill(); c.stroke(); }
  c.fillStyle = open ? PAPER : '#c8c5dc'; c.fillRect(-1.5, 0, 3, 3.5);
  c.restore();
}
/* the vault of a bonus table: it fills towards three chests, and each one opens as the gold reaches it */
function drawVault(c) {
  const B = lvl.bonus, bump = REDUCE ? 0 : B.bump, px = 12, py = 31 - bump * 0.8, pw = LW - 24, ph = 15 + bump * 1.6;
  rr(c, px, py, pw, ph, 7.5); c.fillStyle = '#232b78'; c.fill();
  /* solid gold is what has been banked; the paler stretch after it is what the balls on the table will add when they pay */
  B.shown = (B.shown || 0) + (bonusFrac() - (B.shown || 0)) * 0.2;
  B.shownIn = (B.shownIn || 0) + (bonusFrac(true) - (B.shownIn || 0)) * 0.2;
  const f = clamp(B.shown, 0, 1), fi = clamp(B.shownIn, 0, f);
  c.save(); rr(c, px, py, pw, ph, 7.5); c.clip();
  if (f > 0.004) {
    c.fillStyle = 'rgba(255,201,40,.5)'; c.fillRect(px, py, pw * f, ph);
    c.fillStyle = SUN; c.fillRect(px, py, pw * fi, ph);
    c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(px, py + 2, pw * f, 3);
  }
  c.restore();
  rr(c, px, py, pw, ph, 7.5); c.lineWidth = 2; c.strokeStyle = PAPER; c.stroke();
  txt(c, 'KÉT $' + fmt(B.score + bonusUp()), px + pw * 0.15, py + ph / 2, 11.5, PAPER, INK, 3.2);
  for (let i = 0; i < B.marks.length; i++) {
    const x = px + pw * CHEST_AT[i], got = i < B.got;
    c.fillStyle = got ? 'rgba(16,21,74,.5)' : 'rgba(255,248,234,.5)'; c.fillRect(x - 1, py + 2, 2, ph - 4);
    drawChest(c, x, py + ph / 2 - 1, 1.15, got, REDUCE ? 0 : B.open[i]);
  }
  /* what the chests are, under the bar */
  c.font = '800 9px ' + FB; c.textBaseline = 'middle'; c.textAlign = 'center';
  const names = ['TIỀN', '+1 BÓNG', 'KHAY ×2'];
  for (let i = 0; i < B.marks.length; i++) { c.fillStyle = i < B.got ? SUN : 'rgba(255,248,234,.6)'; c.fillText(names[i], px + pw * CHEST_AT[i], 53); }
  c.textAlign = 'left';
}

function trayGeom() {
  if (arena()) return arenaTrayGeom();
  const n = run.slots, pad = 8, buyW = 76, gap = 5;
  const availW = LW - pad * 2 - buyW - 8;
  const w = Math.min(54, (availW - gap * (n - 1)) / n), h = 62;
  const x0 = pad + (availW - (w * n + gap * (n - 1))) / 2, y = HUD_H + FH + (TRAY_H - h) / 2;
  return { n, w, h, y, x0, gap, buy: { x: LW - pad - buyW, y, w: buyW, h } };
}
function slotRect(i, g) { return { x: g.x0 + i * (g.w + g.gap), y: g.y, w: g.w, h: g.h }; }

function drawTray(c) {
  if (arena()) { drawArenaTray(c); return; }
  const g = trayGeom(), y0 = HUD_H + FH;
  c.fillStyle = INK; c.fillRect(0, y0, LW, TRAY_H + 2);
  c.fillStyle = 'rgba(255,248,234,.14)'; c.fillRect(0, y0, LW, 2);
  const d = S.drag && S.drag.drag ? S.drag : null, dt = d ? run.tiles[d.i] : null;
  const idle = !S.demo && S.screen === 'play' && balls.length === 0 && pend.length === 0;
  for (let i = 0; i < g.n; i++) {
    const r = slotRect(i, g), t = run.tiles[i];
    const target = d && d.i !== i && canMerge(dt, t);
    rr(c, r.x, r.y, r.w, r.h, 12); c.fillStyle = target ? '#3b4bd8' : '#1b2167'; c.fill();
    if (target) { c.lineWidth = 3; c.strokeStyle = SUN; c.stroke(); }
    if (!t || (d && d.i === i)) {
      c.setLineDash([4, 5]); c.lineWidth = 1.6; c.strokeStyle = 'rgba(255,248,234,.22)';
      rr(c, r.x + 5, r.y + 5, r.w - 10, r.h - 10, 9); c.stroke(); c.setLineDash([]);
      continue;
    }
    const br = Math.min(22, r.w / 2 - 3);
    const cx = r.x + r.w / 2 + (t.shk > 0 ? Math.sin(t.shk * 30) * 4 * t.shk : 0), cy = r.y + r.h / 2 - 1;
    const sc = 1 + 0.32 * Math.sin(Math.min(1, t.pop) * Math.PI) * t.pop;
    if (t.st === 'ready') {
      const bob = idle ? Math.sin(S.rt * 5 + i) * 2.2 : 0;
      drawBall(c, cx, cy + bob, br, t.type, fmtS(t.v), 0.35, sc);
    } else if (t.st === 'play') {
      /* a number that is out on the table: its slot follows the ball and shows what it is worth right now.
         Joy rings it in its heat colour; otherwise a dashed ring says "this one is up" */
      const ob = ballOf(t), tr = ob && soft() ? Math.min(ob.tier, 6) : 0;
      if (tr) { c.lineWidth = 3; c.strokeStyle = TIER_COL[tr]; circ(c, cx, cy, br + 1.5); c.stroke(); }
      else if (!soft()) { c.setLineDash([3, 4]); c.lineWidth = 2; c.strokeStyle = SKIN[fxMain(t.type)].f; circ(c, cx, cy, br + 1); c.stroke(); c.setLineDash([]); }
      if (ob || soft()) drawBall(c, cx, cy, br - (soft() ? 2 : 4), t.type, fmtS(ob ? ob.v : t.v), 0.35, sc + (ob ? 0.12 * ob.pop : 0));
      if (ob && ob.id === lvl.lead && S.screen === 'play' && (lvl.clutchT > 0 || balls.length > 1)) drawCrown(c, cx, cy - br + 1, 0.82);
    } else {
      drawBall(c, cx, cy, br, t.type, fmtS(t.v), 0.35, sc, 0.3);
      c.save(); c.translate(cx, cy); arcProg(c, br + 3, 1 - t.cool / (t.coolMax || 1), MINT, 3); c.restore();
    }
  }
  drawBuy(c, g, d, dt);
}
function drawBuy(c, g, d, dt) {
  const b = g.buy, mode = buyMode(), cost = buyCost(), can = mode > 0 && run.money >= cost && !bonus();
  const sx = S.buyShake > 0 ? Math.sin(S.buyShake * 40) * 4 * S.buyShake : 0;
  c.save();
  c.translate(b.x + sx, b.y);
  if (bonus()) {
    /* nothing is bought or sold on a bonus table: the button says what the table is for */
    c.fillStyle = 'rgba(0,0,0,.4)'; rr(c, 0, 4, b.w, b.h, 14); c.fill();
    rr(c, 0, 0, b.w, b.h, 14); c.fillStyle = '#3a2f86'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = SUN; c.stroke();
    txt(c, 'KÉT', b.w / 2, 20, 16, SUN, null, 0, FD, 400);
    txt(c, lvl.bonus.got + '/' + lvl.bonus.marks.length + ' rương', b.w / 2, 44, 12.5, PAPER);
    c.restore(); return;
  }
  if (d && dt && dt.st !== 'play') {
    c.fillStyle = 'rgba(0,0,0,.4)'; rr(c, 0, 4, b.w, b.h, 14); c.fill();
    rr(c, 0, 0, b.w, b.h, 14); c.fillStyle = PUNCH; c.fill(); c.lineWidth = 2.5; c.strokeStyle = PAPER; c.stroke();
    txt(c, 'BÁN', b.w / 2, 22, 17, PAPER, INK, 4, FD, 400);
    txt(c, '+$' + fmt(sellValue(dt)), b.w / 2, 44, 13.5, PAPER, INK, 3);
    c.restore(); return;
  }
  const pulse = can && !REDUCE ? 1 + 0.03 * Math.sin(S.rt * 7) : 1;
  c.translate(b.w / 2, b.h / 2); c.scale(pulse, pulse); c.translate(-b.w / 2, -b.h / 2);
  c.fillStyle = can ? PUNCH : 'rgba(0,0,0,.4)'; rr(c, 0, 4, b.w, b.h, 14); c.fill();
  rr(c, 0, 0, b.w, b.h, 14); c.fillStyle = can ? SUN : '#565d99'; c.fill();
  c.lineWidth = 2.5; c.strokeStyle = can ? PAPER : 'rgba(255,248,234,.35)'; c.stroke();
  const ink = can ? INK : 'rgba(255,248,234,.7)';
  if (mode === 0) {
    txt(c, 'ĐẦY', b.w / 2, 22, 15, ink, null, 0, FD, 400);
    txt(c, 'gộp bớt số', b.w / 2, 44, 11.5, ink);
  } else {
    txt(c, '+', 17, 21, 22, ink, null, 0, FD, 400);
    drawBall(c, 48, 21, 13, 'norm', fmtS(buyVal()), 0.35, 1, can ? 1 : 0.6);
    txt(c, '$' + fmt(cost), b.w / 2, 47, 14, ink);
    if (joy() && !can && S.screen === 'play') {
      /* how close the next one is */
      const k = clamp(run.money / cost, 0, 1);
      c.fillStyle = 'rgba(255,248,234,.18)'; rr(c, 8, b.h - 8, b.w - 16, 4, 2); c.fill();
      if (k > 0.02) { c.fillStyle = SUN; rr(c, 8, b.h - 8, (b.w - 16) * k, 4, 2); c.fill(); }
    }
  }
  c.restore();
}
function drawPend(c) {
  for (const p of pend) {
    const u = eoc(Math.min(1, p.t / p.dur));
    drawBall(c, lerp(p.x, LW / 2, u), lerp(p.y, HUD_H + FH - 4, u), lerp(20, BALL_R, u), p.tile.type, fmtS(p.tile.v), 0, 1);
  }
}
function drawFly(c) {
  if (!FLY.length) return;
  c.lineWidth = 1.5; c.strokeStyle = INK;
  for (const f of FLY) {
    if (f.t < 0) continue;
    circ(c, f.x, f.y, 4.6); c.fillStyle = SUN; c.fill(); c.stroke();
    c.fillStyle = PAPER; circ(c, f.x - 1.2, f.y - 1.4, 1.5); c.fill();
  }
}
function drawDrag(c) {
  if (arena()) { drawArenaDrag(c); return; }
  const d = S.drag;
  if (!d || !d.drag) return;
  const t = run.tiles[d.i];
  if (!t) return;
  drawBall(c, d.x, d.y - 30, 25, t.type, fmtS(t.v), 0.35, 1, t.st === 'ready' ? 1 : 0.55);
  /* held over a number it can merge with: what the new ball will carry, when that is more than either has now */
  const g = trayGeom();
  for (let j = 0; j < g.n; j++) {
    const o = run.tiles[j];
    if (j === d.i || !o || !canMerge(t, o) || !hitRect(slotRect(j, g), d, 3)) continue;
    const res = fxJoin(o.type, t.type);
    if (res === 'norm' || (t.type !== 'norm' && o.type !== 'norm') === false) break;
    const label = res === o.type ? 'ĐÃ CÓ ' + fxName(t.type).replace(/^BÓNG /, '') : '= ' + fxName(res);
    const px = 12.5, w = Math.min(LW - 16, label.length * px * 0.62 + 22), x = clamp(d.x, w / 2 + 8, LW - w / 2 - 8), y = d.y - 30 - 25 - 16;
    rr(c, x - w / 2, y - 11, w, 22, 11); c.fillStyle = INK; c.fill(); c.lineWidth = 2; c.strokeStyle = SKIN[fxMain(res)].f; c.stroke();
    txt(c, label, x, y, px, PAPER, null, 0, FB, 800);
    break;
  }
}
function drawBanner(c) {
  const b = S.banner;
  if (!b) return;
  const tin = Math.min(1, b.t / 0.25), tout = clamp((b.t - (b.dur - 0.3)) / 0.3, 0, 1);
  const sc = (REDUCE ? 1 : eob(tin)) * (1 - tout * 0.15);
  const size = b.a.length > 14 ? 25 : b.a.length > 9 ? 32 : 44;
  c.save();
  c.globalAlpha = Math.min(1, tin * 2) * (1 - tout);
  /* in Đấu Trùm the boss stands in the middle of the court: the banner goes above his head */
  c.translate(LW / 2, HUD_H + (arena() || bossLv() ? 82 : 232)); c.rotate(-0.05); c.scale(sc, sc);
  txt(c, b.a, 3, 5, size, PUNCH, PUNCH, 9, FD, 400);
  txt(c, b.a, 0, 0, size, PAPER, INK, 9, FD, 400);
  if (b.b) {
    c.font = '800 14px ' + FB;
    const w = c.measureText(b.b).width + 28, y = size * 0.62 + 6;
    rr(c, -w / 2, y, w, 27, 13.5); c.fillStyle = INK; c.fill(); c.lineWidth = 2; c.strokeStyle = PAPER; c.stroke();
    txt(c, b.b, 0, y + 13.5, 14, PAPER);
  }
  c.restore();
}
function drawHint(c) {
  const h = S.hint;
  if (!h) return;
  const a = clamp(Math.min(h.t / 0.2, (h.hold + 0.25) / 0.25), 0, 1);
  if (a <= 0) return;
  c.save();
  c.globalAlpha = a;
  c.font = '800 14px ' + FB;
  /* a line too long for the table breaks in two at the space nearest its middle */
  let lines = [h.text];
  if (c.measureText(h.text).width > LW - 46) {
    const mid = h.text.length / 2;
    let bi = -1, bd = 1e9;
    for (let i = 0; i < h.text.length; i++) if (h.text.charAt(i) === ' ' && Math.abs(i - mid) < bd) { bd = Math.abs(i - mid); bi = i; }
    if (bi > 0) lines = [h.text.slice(0, bi), h.text.slice(bi + 1)];
  }
  let tw = 0;
  for (const ln of lines) tw = Math.max(tw, c.measureText(ln).width);
  const two = lines.length > 1, w = Math.min(LW - 10, tw + 30), hh = two ? 46 : 29;
  /* top lines sit clear of the toast that may be showing under the score bar */
  /* in Đấu Trùm the boss stands where a top line would go: there it sits above his head */
  const y = HUD_H + (h.top ? (arena() || bossLv() ? (two ? 42 : 34) : two ? 110 : 102) : FH - (S.coach ? 33 : 24) - (two ? 9 : 0)) + (REDUCE ? 0 : Math.sin(S.rt * 4) * 2);
  c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, LW / 2 - w / 2, y - hh / 2 + 3.5, w, hh, 14.5); c.fill();
  rr(c, LW / 2 - w / 2, y - hh / 2 - 0.5, w, hh, 14.5); c.fillStyle = PAPER; c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
  if (two) { txt(c, lines[0], LW / 2, y - 9, 14, INK); txt(c, lines[1], LW / 2, y + 8, 14, INK); }
  else txt(c, lines[0], LW / 2, y - 0.5, 14, INK);
  c.restore();
}

/* ---------- the coach's pointing finger: an arrow over the thing to tap, or a ghost of the drag to make ---------- */
function drawCoach(c) {
  const k = S.coach;
  if (!k || S.demo || S.paused || S.screen !== 'play') return;
  const g = trayGeom(), bob = REDUCE ? 0 : Math.sin(S.rt * 7) * 3;
  const glow = (r, rad) => {
    c.save();
    c.globalAlpha = REDUCE ? 1 : 0.55 + 0.45 * Math.sin(S.rt * 7);
    rr(c, r.x - 3, r.y - 3, r.w + 6, r.h + 6, rad + 3); c.lineWidth = 3.5; c.strokeStyle = SUN; c.stroke();
    c.restore();
  };
  const arrow = (x, y) => {
    c.save(); c.translate(x, y + bob);
    c.beginPath(); c.moveTo(0, 0); c.lineTo(-10, -10); c.lineTo(-4, -10); c.lineTo(-4, -17); c.lineTo(4, -17); c.lineTo(4, -10); c.lineTo(10, -10); c.closePath();
    c.fillStyle = SUN; c.fill(); c.lineWidth = 2.5; c.lineJoin = 'round'; c.strokeStyle = INK; c.stroke();
    c.restore();
  };
  if (k.kind === 'buy') { glow(g.buy, 14); arrow(g.buy.x + g.buy.w / 2, g.buy.y - 1); return; }
  const a = slotRect(k.i, g), t = run.tiles[k.i];
  if (!t) return;
  if (k.kind === 'tap') { glow(a, 12); arrow(a.x + a.w / 2, a.y - 1); return; }
  const to = k.kind === 'sell' ? g.buy : slotRect(k.j, g);
  glow(a, 12); glow(to, k.kind === 'sell' ? 14 : 12);
  /* a fingertip shows the drag, over and over: press, carry across, let go */
  const u = REDUCE ? 0.44 : (S.rt % 2.2) / 2.2, mv = clamp((u - 0.18) / 0.5, 0, 1), e = mv * mv * (3 - 2 * mv);
  const x0 = a.x + a.w / 2, y0 = a.y + a.h / 2, x1 = to.x + to.w / 2, y1 = to.y + to.h / 2;
  const x = lerp(x0, x1, e), y = lerp(y0, y1, e) - Math.sin(e * Math.PI) * 24;
  const al = u < 0.08 ? u / 0.08 : u > 0.88 ? Math.max(0, 1 - (u - 0.88) / 0.1) : 1, press = u > 0.12 && u < 0.76;
  if (u > 0.16 && u < 0.78) drawBall(c, x, y - 3, 19, t.type, fmtS(t.v), 0.35, 1, 0.92);
  if (k.kind === 'merge' && u >= 0.76) {
    /* what comes out */
    const pop = 1 + 0.25 * Math.sin(clamp((u - 0.76) / 0.12, 0, 1) * Math.PI);
    drawBall(c, x1, y1 - 3, 20, t.type, fmtS(t.v * 2), 0.35, pop, al);
  }
  c.save();
  c.globalAlpha = al;
  c.translate(x + 10, y + 13);
  c.fillStyle = 'rgba(16,21,74,.35)'; circ(c, 1.5, 3, press ? 8.5 : 10.5); c.fill();
  c.fillStyle = PAPER; circ(c, 0, 0, press ? 8.5 : 10.5); c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
  if (press) { c.globalAlpha = al * 0.7; c.lineWidth = 2; c.strokeStyle = PAPER; circ(c, 0, 0, 13.5); c.stroke(); }
  c.restore();
}

function render() {
  const c = ctx, k = view.k;
  c.setTransform(k, 0, 0, k, 0, 0);
  c.globalAlpha = 1;
  c.fillStyle = INK; c.fillRect(0, 0, LW, LH);
  c.save();
  c.translate(S.shx, HUD_H + S.shy);
  drawField(c);
  c.restore();
  drawHUD(c);
  drawTray(c);
  c.save();
  c.translate(S.shx, HUD_H + S.shy);
  drawParticles(c); drawPopups(c); if (arena() || bossLv()) drawStreak(c); else drawCombo(c);
  c.restore();
  drawPend(c); drawFly(c); drawCoach(c); drawDrag(c); drawBanner(c); drawHint(c);
  if (S.flash > 0) { c.globalAlpha = S.flash; c.fillStyle = S.flashCol; c.fillRect(0, HUD_H, LW, FH); c.globalAlpha = 1; }
}

/* ---------- icons for upgrade cards, drawn with the game's own art ---------- */
function drawIcon(c, ic) {
  const k = ic[0];
  const tok = (col, label) => {
    c.fillStyle = SHADOW; circ(c, 2, 4, 23); c.fill();
    c.fillStyle = col; circ(c, 0, 0, 23); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2.5; circ(c, 0, 0, 18); c.stroke();
    c.lineWidth = 2.5; c.strokeStyle = INK; circ(c, 0, 0, 23); c.stroke();
    const n = label.length;
    txt(c, label, 0, 0, n > 5 ? 8.5 : n > 4 ? 9.5 : n > 3 ? 11.5 : 14, INK, null, 0, FD, 400);
  };
  const badge = (x, y, label) => {
    c.font = '400 10px ' + FD;
    const w = c.measureText(label).width + 10;
    rr(c, x - w / 2, y - 8, w, 16, 8); c.fillStyle = SUN; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
    txt(c, label, x, y, 10, INK, null, 0, FD, 400);
  };
  if (k === 'ball') { drawBall(c, ic[2] ? -3 : 0, ic[2] ? 3 : 0, ic[2] ? 18 : 21, ic[1], '', 0.5, 1); if (ic[2]) badge(10, -16, ic[2]); }
  else if (k === 'num') drawBall(c, 0, 0, 23, ic[1], ic[2], 0.35, 1);
  else if (k === 'buybtn') {
    c.fillStyle = PUNCH; rr(c, -26, -15, 52, 36, 10); c.fill();
    rr(c, -26, -19, 52, 36, 10); c.fillStyle = SUN; c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
    txt(c, '+ $', 0, -1, 17, INK, null, 0, FD, 400);
  }
  else if (k === 'ballx') { drawBall(c, -3, 3, 18, 'norm', '', 0.5, 1); badge(10, -16, ic[1]); }
  else if (k === 'tok') tok(ic[1], ic[2]);
  else if (k === 'obj') {
    const o = mkObj(ic[1], 0, 0);
    o.label = ic[1] === 'add' ? '+' : '×';
    if (ic[1] === 'cannon') { o.aim = -0.8; c.translate(-5, 5); }
    if (ic[1] === 'bar') o.ang = -0.6; else if (ic[1] === 'rotor') o.ang = 0.5;
    const isc = ic[1] === 'rotor' ? 0.72 : ic[1] === 'bar' ? 0.95 : 1.12;
    c.save(); c.scale(isc, isc); drawObj(c, o); c.restore();
  } else if (k === 'clash') {
    drawBall(c, -11, 6, 12, 'norm', '', 0.4, 1); drawBall(c, 12, -5, 12, 'zap', '', 0.9, 1);
    c.fillStyle = SUN; c.strokeStyle = INK; c.lineWidth = 1.6; c.lineJoin = 'round';
    c.beginPath();
    for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - 0.3, r = i % 2 ? 4 : 10; if (i) c.lineTo(1 + Math.cos(a) * r, 1 + Math.sin(a) * r); else c.moveTo(1 + Math.cos(a) * r, 1 + Math.sin(a) * r); }
    c.closePath(); c.fill(); c.stroke();
  } else if (k === 'pegs') {
    for (const q of [[-14, -10], [8, -14], [-4, 4], [16, 6], [-16, 14], [4, 18]]) { const o = mkObj('peg', q[0], q[1]); drawObj(c, o); }
  } else if (k === 'hoop') {
    const h = { bx: 26, dir: -1, y: -6, w: 44, bh: 24, st: 0, flash: 0, free: false };
    c.save(); c.translate(0, 2); c.scale(0.8, 0.8); drawBoard(c, h); drawHoopFront(c, h); c.restore();
    badge(-6, -19, ic[1]);
  } else if (k === 'net') {
    c.lineCap = 'round';
    c.strokeStyle = INK; c.lineWidth = 9; c.beginPath(); c.moveTo(-22, 6); c.lineTo(22, 6); c.stroke();
    c.strokeStyle = MINT; c.lineWidth = 5; c.setLineDash([9, 7]); c.beginPath(); c.moveTo(-22, 6); c.lineTo(22, 6); c.stroke(); c.setLineDash([]);
    drawBall(c, 0, -12, 10, 'norm', '', 0.5, 1);
  } else if (k === 'heart') {
    c.beginPath(); c.moveTo(0, 18);
    c.bezierCurveTo(-30, -2, -18, -24, 0, -9); c.bezierCurveTo(18, -24, 30, -2, 0, 18); c.closePath();
    c.fillStyle = PUNCH; c.fill(); c.lineWidth = 2.8; c.lineJoin = 'round'; c.strokeStyle = INK; c.stroke();
  } else if (k === 'flip') {
    const f = { px: -22, py: 6, side: 1, a: -0.35, len: 44, down: true };
    drawFlip(c, f); badge(8, -16, 'AUTO');
  } else if (k === 'moon') {
    c.fillStyle = SHADOW; circ(c, 2, 4, 21); c.fill();
    c.fillStyle = PAPER; circ(c, 0, 0, 21); c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
    c.fillStyle = '#d8d2c0'; circ(c, -7, -6, 5); c.fill(); circ(c, 8, 4, 6.5); c.fill(); circ(c, -5, 10, 3.5); c.fill();
  }
}
