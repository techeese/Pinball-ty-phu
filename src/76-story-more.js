/* ===================== the tale goes on: chapters 11 and up =====================
   The first ten chapters were drawn by hand, a backdrop and a court each. From the eleventh on a chapter is a few lines
   of data: its place, its boss, and what is said. Its pages are laid out by the templates below (the layouts are the ones
   the hand-made chapters settled on, so no balloon sits on a boss's hat), its court is a colour and a few patterns, its
   backdrop a sky, a horizon and a ground.
   The whole tale is planned as ten parts of five chapters each, 500 tables (STORY.planned):
     1 Phố Rổ: the court, a billion            6 Xứ Băng: the frozen north
     2 Thành phố Số: the lane                  7 Rừng Già: the jungle
     3 Hạm đội Vàng: the sea                   8 Nhà Máy Tự Động: the machines
     4 Sa mạc Mỏ Vàng: the desert              9 Vũ Trụ: space
     5 Thành phố trên mây: the sky            10 Xưởng In Tiền: the mint, where money itself is made
   All ten are written. Every name and character is made up: no real person, team or brand. */

/* a colour moved towards black (k < 0) or towards white (k > 0) */
function tone(hex, k) {
  const n = parseInt(hex.slice(1), 16), f = (v) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
  return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => ('0' + f(v).toString(16)).slice(-2)).join('');
}

/* ---------- courts: patterns laid faintly on the floor ---------- */
const PAT = {
  lines(c, o) { c.strokeStyle = o.col || 'rgba(255,248,234,.08)'; c.lineWidth = o.w || 1.5; for (let y = o.y0 || 30; y < FH; y += o.d || 28) { c.beginPath(); c.moveTo(0, y); c.lineTo(FW, y); c.stroke(); } },
  grid(c, o) { const d = o.d || 40; c.strokeStyle = o.col || 'rgba(255,248,234,.07)'; c.lineWidth = 1; for (let x = d / 2; x < FW; x += d) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, FH); c.stroke(); } for (let y = d / 2; y < FH; y += d) { c.beginPath(); c.moveTo(0, y); c.lineTo(FW, y); c.stroke(); } },
  diag(c, o) { const d = o.d || 34; c.strokeStyle = o.col || 'rgba(255,248,234,.07)'; c.lineWidth = o.w || 2; for (let x = -FH; x < FW; x += d) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + FH * (o.k || 1), FH); c.stroke(); } },
  waves(c, o) { const d = o.d || 44, a = o.a || 7; c.strokeStyle = o.col || 'rgba(255,248,234,.1)'; c.lineWidth = o.w || 2; for (let y = o.y0 || 40; y < FH; y += d) { c.beginPath(); for (let x = -20; x <= FW + 20; x += 20) { const yy = y + Math.sin((x + y) * 0.045) * a; if (x === -20) c.moveTo(x, yy); else c.lineTo(x, yy); } c.stroke(); } },
  dots(c, o) { const rng = mulberry32(o.seed || 7); c.fillStyle = o.col || 'rgba(255,248,234,.12)'; for (let i = 0; i < (o.n || 40); i++) { circ(c, rng() * FW, rng() * FH, (o.r || 2.5) * (0.6 + rng() * 0.8)); c.fill(); } },
  rings(c, o) { c.strokeStyle = o.col || 'rgba(255,248,234,.1)'; c.lineWidth = o.w || 2; for (let r = o.r0 || 30; r < (o.r1 || 260); r += o.d || 34) { circ(c, o.x || FW / 2, o.y || 330, r); c.stroke(); } },
  rays(c, o) { const x = o.x === undefined ? FW / 2 : o.x, y = o.y === undefined ? 0 : o.y, n = o.n || 9; c.fillStyle = o.col || 'rgba(255,246,194,.07)'; for (let i = 0; i < n; i++) { const a = (o.a0 || 0.25) + (i / n) * (o.span || 2.6); c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 900, y + Math.sin(a) * 900); c.lineTo(x + Math.cos(a + 0.09) * 900, y + Math.sin(a + 0.09) * 900); c.closePath(); c.fill(); } },
  zig(c, o) { const d = o.d || 46, a = o.a || 12; c.strokeStyle = o.col || 'rgba(255,248,234,.09)'; c.lineWidth = o.w || 2; c.lineJoin = 'miter'; for (let y = o.y0 || 36; y < FH; y += d) { c.beginPath(); for (let x = -10, i = 0; x <= FW + 24; x += 24, i++) { const yy = y + (i % 2 ? a : -a); if (!i) c.moveTo(x, yy); else c.lineTo(x, yy); } c.stroke(); } },
  diamonds(c, o) { const d = o.d || 52; c.strokeStyle = o.col || 'rgba(255,248,234,.09)'; c.lineWidth = 1.5; for (let y = 0, j = 0; y < FH + d; y += d / 2, j++) for (let x = j % 2 ? d / 2 : 0; x < FW + d; x += d) { c.beginPath(); c.moveTo(x, y - d * 0.3); c.lineTo(x + d * 0.22, y); c.lineTo(x, y + d * 0.3); c.lineTo(x - d * 0.22, y); c.closePath(); c.stroke(); } },
  blocks(c, o) { const rng = mulberry32(o.seed || 3), cols = o.cols || ['rgba(255,248,234,.07)', 'rgba(16,21,74,.12)']; for (let y = o.y0 || 60; y < FH - 40; y += o.d || 66) for (let x = 14; x < FW - 40; x += 68) { if (rng() < 0.3) continue; rr(c, x, y, 58, 26, 4); c.fillStyle = cols[Math.floor(rng() * cols.length)]; c.fill(); } },
  tri(c, o) { c.fillStyle = o.col || 'rgba(255,248,234,.07)'; c.beginPath(); c.moveTo(o.x || FW / 2, o.y || 150); c.lineTo((o.x || FW / 2) + (o.w || 170), (o.y || 150) + (o.h || 300)); c.lineTo((o.x || FW / 2) - (o.w || 170), (o.y || 150) + (o.h || 300)); c.closePath(); c.fill(); },
  glyph(c, o) { c.save(); c.globalAlpha = o.al || 0.08; for (const g of o.at) txt(c, o.t, g[0], g[1], g[2], o.col || PAPER, null, 0, FD, 400); c.restore(); },
  dash(c, o) { c.setLineDash([22, 20]); c.strokeStyle = o.col || 'rgba(255,248,234,.16)'; c.lineWidth = o.w || 5; c.beginPath(); c.moveTo(o.x || FW / 2, 0); c.lineTo(o.x || FW / 2, FH); c.stroke(); c.setLineDash([]); },
};
function court(id, name, floor, apron, pats, line) {
  THEMES.push({ id, name, floor, dark: tone(floor, -0.15), light: tone(floor, 0.13), line: line || 'rgba(255,248,234,.4)', apron, stripe: 'rgba(16,21,74,.16)',
    deco(c) { for (const p of pats) PAT[p[0]](c, p[1] || {}); } });
}

/* ---------- backdrops for the comic: a sky, a horizon, a ground ---------- */
const SC = {
  sky(c, W, H, a, b) { const g = c.createLinearGradient(0, 0, 0, H * CM.gy); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, W, H * CM.gy + 1); },
  ground(c, W, H, col, col2) {
    const gy = H * CM.gy; c.fillStyle = col; c.fillRect(0, gy, W, H - gy);
    if (col2) for (let x = 0, i = 0; x < W; x += 31, i++) if (i % 2) { c.fillStyle = col2; c.fillRect(x, gy, 31, H - gy); }
    c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, gy); c.lineTo(W, gy); c.stroke();
  },
  disc(c, x, y, r, col, glow) { if (glow) { circ(c, x, y, r * 1.5); c.fillStyle = glow; c.fill(); } circ(c, x, y, r); c.fillStyle = col; c.fill(); },
  /* a rolling outline (hills, dunes, clouds from below) and a jagged one (peaks, crystals) */
  hills(c, W, base, amp, n, col, seed) { const rng = mulberry32(seed || 5); c.fillStyle = col; c.beginPath(); c.moveTo(0, base); let x = 0; while (x < W) { const w = W / n * (0.7 + rng() * 0.7), h = amp * (0.5 + rng() * 0.6); c.quadraticCurveTo(x + w / 2, base - h * 2, x + w, base); x += w; } c.lineTo(W, base + 2); c.lineTo(0, base + 2); c.closePath(); c.fill(); },
  peaks(c, W, base, amp, n, col, seed) { const rng = mulberry32(seed || 9); c.fillStyle = col; c.beginPath(); c.moveTo(0, base); let x = 0; while (x < W) { const w = W / n * (0.6 + rng() * 0.8), h = amp * (0.45 + rng() * 0.6); c.lineTo(x + w * (0.35 + rng() * 0.3), base - h); c.lineTo(x + w, base); x += w; } c.lineTo(W, base + 2); c.lineTo(0, base + 2); c.closePath(); c.fill(); },
  blocks(c, W, base, cols, seed, hmin, hmax, wide) { const rng = mulberry32(seed || 4); let x = -6; while (x < W) { const w = (wide || 40) * (0.7 + rng() * 0.7), h = hmin + rng() * (hmax - hmin); c.fillStyle = cols[Math.floor(rng() * cols.length)]; c.fillRect(x, base - h, w, h); c.strokeStyle = 'rgba(16,21,74,.35)'; c.lineWidth = 1.5; c.strokeRect(x, base - h, w, h); x += w + 3; } },
  waves(c, W, y, col, r) { c.fillStyle = col; for (let x = -r; x < W + r; x += r * 1.7) { circ(c, x, y + r * 0.2, r); c.fill(); } },
  tri(c, x, y, w, h, col, ink) { c.beginPath(); c.moveTo(x, y - h); c.lineTo(x + w / 2, y); c.lineTo(x - w / 2, y); c.closePath(); c.fillStyle = col; c.fill(); if (ink) { c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); } },
  post(c, x, y0, y1, w, col) { c.strokeStyle = col || INK; c.lineWidth = w || 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y1); c.stroke(); },
  stars(c, W, H, n, seed) { const rng = mulberry32(seed || 2); c.fillStyle = 'rgba(255,248,234,.7)'; for (let i = 0; i < n; i++) { circ(c, rng() * W, rng() * H * 0.6, 0.6 + rng() * 1.2); c.fill(); } },
};
Object.assign(CM_BG, {
  /* the container port: stacked boxes and a crane */
  port(c, W, H) {
    const gy = H * CM.gy; SC.sky(c, W, H, '#8fd3ff', '#e6f6ff');
    SC.blocks(c, W, gy, ['#d9512c', '#2a6f97', '#f2b400', '#1fae82'], 11, 18, 62, 46);
    SC.post(c, 300, gy, 16, 5); SC.post(c, 300, 16, 16, 5); c.beginPath(); c.moveTo(236, 22); c.lineTo(352, 22); c.moveTo(300, 22); c.lineTo(256, 46); c.moveTo(250, 22); c.lineTo(250, 54); c.stroke();
    rr(c, 240, 54, 20, 14, 2); c.fillStyle = PUNCH; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
    SC.ground(c, W, H, '#5c6b7a', '#66768a');
  },
  /* the floating market: awnings on the water */
  float(c, W, H) {
    const gy = H * CM.gy; SC.sky(c, W, H, '#ffd9a0', '#fff3d6'); SC.disc(c, 300, 40, 18, '#ffb347', 'rgba(255,179,71,.25)');
    SC.hills(c, W, gy, 12, 5, '#4b6b1f', 21);
    for (const q of [[60, '#ff5a7a'], [150, '#3ee6c1'], [246, '#ffc928'], [330, '#7c5cff']]) { c.fillStyle = '#7b4a1e'; c.beginPath(); c.moveTo(q[0] - 30, gy - 8); c.lineTo(q[0] + 30, gy - 8); c.lineTo(q[0] + 22, gy + 2); c.lineTo(q[0] - 22, gy + 2); c.closePath(); c.fill(); SC.post(c, q[0], gy - 8, gy - 34, 3); SC.tri(c, q[0], gy - 26, 44, 14, q[1], true); }
    SC.ground(c, W, H, '#2a8fa8'); SC.waves(c, W, H * CM.gy + 26, 'rgba(255,248,234,.14)', 9);
  },
  /* the island with no taxes: a hill, a palm and one enormous letter box */
  isle(c, W, H) {
    const gy = H * CM.gy; SC.sky(c, W, H, '#5cc8ff', '#d8f6ff');
    c.fillStyle = '#1098a6'; c.fillRect(0, gy - 30, W, 30); SC.waves(c, W, gy - 30, '#1098a6', 7);
    SC.hills(c, W, gy, 22, 2, '#ffe08a', 31);
    SC.post(c, 300, gy - 6, gy - 66, 5, '#7b4a1e'); for (const a of [-2.6, -2.0, -1.2, -0.5]) { c.strokeStyle = '#2f9e44'; c.lineWidth = 6; c.beginPath(); c.moveTo(300, gy - 66); c.quadraticCurveTo(300 + Math.cos(a) * 26, gy - 66 + Math.sin(a) * 26 - 8, 300 + Math.cos(a) * 44, gy - 66 + Math.sin(a) * 20 + 10); c.stroke(); }
    rr(c, 196, gy - 50, 50, 44, 6); c.fillStyle = '#d63b3b'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke(); c.fillStyle = INK; c.fillRect(205, gy - 38, 32, 5);
    SC.ground(c, W, H, '#f0cf78');
  },
  /* the lighthouse in a storm (o.calm: after it) */
  light(c, W, H, o) {
    const gy = H * CM.gy, calm = o && o.calm; SC.sky(c, W, H, calm ? '#7ec8ff' : '#2a2f55', calm ? '#e4f4ff' : '#6d78b0');
    if (!calm) { c.fillStyle = 'rgba(255,246,194,.22)'; c.beginPath(); c.moveTo(292, 34); c.lineTo(0, 0); c.lineTo(0, 62); c.closePath(); c.fill(); SC.hills(c, W, 26, 14, 5, 'rgba(16,21,74,.45)', 8); }
    c.fillStyle = '#fff8ea'; c.beginPath(); c.moveTo(278, gy); c.lineTo(284, 44); c.lineTo(302, 44); c.lineTo(308, gy); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke();
    c.fillStyle = PUNCH; c.fillRect(281, 74, 24, 12); c.fillRect(279, 104, 28, 12); rr(c, 280, 26, 26, 18, 3); c.fillStyle = calm ? '#8a8f6a' : '#fff6c2'; c.fill(); c.stroke();
    SC.ground(c, W, H, calm ? '#2a8fa8' : '#27406e'); SC.waves(c, W, gy + 22, 'rgba(255,248,234,.14)', 10);
  },
  /* the deck of the golden ship */
  deck(c, W, H) {
    const gy = H * CM.gy; SC.sky(c, W, H, '#ff9a5a', '#ffe3a8'); SC.disc(c, 70, 96, 26, '#fff0b8', 'rgba(255,240,184,.3)');
    SC.post(c, 250, gy, 6, 6, '#7b4a1e'); SC.tri(c, 290, 92, 78, 82, '#f2b400', true); SC.tri(c, 214, 100, 60, 64, '#ffd95a', true);
    c.fillStyle = '#d63b3b'; c.beginPath(); c.moveTo(250, 6); c.lineTo(274, 13); c.lineTo(250, 20); c.closePath(); c.fill();
    SC.ground(c, W, H, '#b8860b', '#c99a1e');
    c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(0, gy - 16); c.lineTo(W, gy - 16); c.stroke(); for (let x = 12; x < W; x += 34) SC.post(c, x, gy, gy - 16, 3);
  },
  /* the last petrol station before the sand */
  gas(c, W, H) {
    const gy = H * CM.gy; SC.sky(c, W, H, '#ffcf70', '#fff1c9'); SC.disc(c, 60, 34, 20, '#fff8d6', 'rgba(255,248,214,.4)');
    SC.hills(c, W, gy, 20, 3, '#e3b23c', 41); SC.hills(c, W, gy, 10, 5, '#d39a2a', 42);
    rr(c, 238, gy - 74, 96, 12, 3); c.fillStyle = '#d63b3b'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); SC.post(c, 248, gy, gy - 62, 4); SC.post(c, 324, gy, gy - 62, 4);
    rr(c, 272, gy - 40, 26, 40, 4); c.fillStyle = '#fff8ea'; c.fill(); c.stroke(); c.fillStyle = INK; c.fillRect(277, gy - 34, 16, 9);
    SC.ground(c, W, H, '#3d3d46'); c.setLineDash([16, 14]); c.strokeStyle = 'rgba(255,248,234,.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, gy + 24); c.lineTo(W, gy + 24); c.stroke(); c.setLineDash([]);
  },
  /* the camel market: tents among the dunes */
  camel(c, W, H) {
    const gy = H * CM.gy; SC.sky(c, W, H, '#ffb36b', '#ffe7b8');
    SC.hills(c, W, gy, 26, 2, '#e0a24a', 51); SC.hills(c, W, gy, 12, 4, '#cf8a36', 52);
    for (const q of [[70, '#2e8b9a', 54], [176, '#d63b3b', 66], [292, '#7c5cff', 58]]) { SC.tri(c, q[0], gy, q[2] * 1.5, q[2], q[1], true); c.fillStyle = INK; c.beginPath(); c.moveTo(q[0], gy - q[2] * 0.5); c.lineTo(q[0] + 9, gy); c.lineTo(q[0] - 9, gy); c.closePath(); c.fill(); }
    SC.ground(c, W, H, '#e8c070');
  },
  /* the diamond vault: a cave lined with crystals */
  gems(c, W, H) {
    const gy = H * CM.gy; SC.sky(c, W, H, '#0e1730', '#1b2a4a');
    c.save(); c.translate(0, 0); SC.peaks(c, W, gy, 60, 7, '#7fdbff', 61); c.globalAlpha = 0.55; SC.peaks(c, W, gy, 34, 10, '#ffffff', 62); c.restore();
    c.save(); c.scale(1, -1); SC.peaks(c, W, 0, 30, 8, '#31507e', 63); c.restore();
    for (const q of [[60, 40], [150, 70], [240, 30], [330, 64]]) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(q[0], q[1] - 6); c.lineTo(q[0] + 2, q[1] - 2); c.lineTo(q[0] + 6, q[1]); c.lineTo(q[0] + 2, q[1] + 2); c.lineTo(q[0], q[1] + 6); c.lineTo(q[0] - 2, q[1] + 2); c.lineTo(q[0] - 6, q[1]); c.lineTo(q[0] - 2, q[1] - 2); c.closePath(); c.fill(); }
    SC.ground(c, W, H, '#16223d');
  },
  /* the city of the mirage: towers that waver, and the one thing that is really there (o.gone: the towers have gone) */
  mirage(c, W, H, o) {
    const gy = H * CM.gy; SC.sky(c, W, H, '#ff9ab0', '#ffe2c4'); SC.disc(c, 190, 30, 16, '#fff3d0', 'rgba(255,243,208,.4)');
    if (!(o && o.gone)) { c.save(); c.globalAlpha = 0.4; SC.blocks(c, W, gy - 6, ['#ffffff', '#ffd1dc'], 71, 40, 96, 30); c.restore(); }
    SC.hills(c, W, gy, 12, 4, '#e3b23c', 72);
    SC.tri(c, 286, gy, 120, 74, '#e3b23c', true); c.strokeStyle = 'rgba(16,21,74,.4)'; c.lineWidth = 1.5; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(286 - 60 + i * 15, gy - i * 18.5); c.lineTo(286 + 60 - i * 15, gy - i * 18.5); c.stroke(); }
    SC.ground(c, W, H, '#edc978');
  },
  /* the bottomless mine: a pit head and a seam of gold */
  mine(c, W, H) {
    const gy = H * CM.gy; SC.sky(c, W, H, '#2b2118', '#4a3b2a');
    SC.peaks(c, W, gy, 46, 5, '#3a2d20', 81);
    c.strokeStyle = '#f5b301'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 60); c.bezierCurveTo(90, 30, 150, 96, 240, 52); c.bezierCurveTo(300, 26, 330, 70, 372, 44); c.stroke();
    SC.post(c, 268, gy, 30, 5); SC.post(c, 320, gy, 30, 5); c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(262, 30); c.lineTo(326, 30); c.moveTo(268, gy); c.lineTo(320, 60); c.moveTo(320, gy); c.lineTo(268, 60); c.stroke();
    circ(c, 294, 30, 10); c.fillStyle = '#8d97b3'; c.fill(); c.lineWidth = 2.5; c.stroke();
    SC.ground(c, W, H, '#3a2d20', '#43352a');
  },
});

/* ---------- thirty more backdrops: parts five to ten ---------- */
Object.assign(CM_BG, {
  /* ---- part five: the city on the clouds ---- */
  /* the first-class airport: a tower, a runway, a plane going up */
  airport(c, W, H) {
    const gy = H * CM.gy; SC.sky(c, W, H, '#7cc4ff', '#eaf7ff'); SC.hills(c, W, gy, 14, 5, '#ffffff', 91);
    c.save(); c.translate(120, 36); c.rotate(-0.22); c.fillStyle = '#fff8ea'; c.beginPath(); c.ellipse(0, 0, 34, 8, 0, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); SC.tri(c, -26, -4, 16, 16, PUNCH, true); c.fillStyle = '#2a6f97'; c.fillRect(-8, 2, 22, 5); c.restore();
    c.fillStyle = '#cfd8e3'; c.fillRect(294, 44, 14, gy - 44); c.strokeStyle = INK; c.lineWidth = 2.5; c.strokeRect(294, 44, 14, gy - 44);
    rr(c, 278, 24, 46, 22, 4); c.fillStyle = '#2a6f97'; c.fill(); c.stroke(); SC.post(c, 301, 24, 10, 3);
    SC.ground(c, W, H, '#59606e'); c.setLineDash([18, 14]); c.strokeStyle = 'rgba(255,248,234,.6)'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, gy + 24); c.lineTo(W, gy + 24); c.stroke(); c.setLineDash([]);
  },
  /* the hanging gardens: islands in the air, and a turnstile */
  garden(c, W, H) {
    const gy = H * CM.gy; SC.sky(c, W, H, '#a9dcff', '#f4fbff');
    for (const q of [[64, 52, 40], [200, 34, 30], [316, 60, 46]]) {
      c.fillStyle = '#8d5a2b'; c.beginPath(); c.moveTo(q[0] - q[2], q[1]); c.lineTo(q[0] + q[2], q[1]); c.lineTo(q[0], q[1] + q[2] * 0.8); c.closePath(); c.fill();
      c.fillStyle = '#4caf50'; c.beginPath(); c.ellipse(q[0], q[1], q[2], q[2] * 0.3, 0, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
      c.strokeStyle = '#2f9e44'; c.lineWidth = 3; for (const d of [-0.5, 0.1, 0.6]) { c.beginPath(); c.moveTo(q[0] + d * q[2], q[1] + 4); c.lineTo(q[0] + d * q[2] + 3, q[1] + q[2] * 0.7); c.stroke(); }
    }
    rr(c, 232, gy - 44, 20, 44, 4); c.fillStyle = '#d63b3b'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); c.fillStyle = INK; c.fillRect(238, gy - 34, 8, 3);
    c.beginPath(); c.moveTo(252, gy - 22); c.lineTo(276, gy - 22); c.stroke();
    SC.ground(c, W, H, '#eef6ff'); SC.waves(c, W, gy + 5, '#ffffff', 12);
  },
  /* the cloud store: racks of machines standing on a cloud */
  cloudstore(c, W, H) {
    const gy = H * CM.gy; SC.sky(c, W, H, '#5b68c9', '#c9d2ff');
    c.fillStyle = 'rgba(255,255,255,.85)'; for (const q of [[70, 50, 22], [100, 40, 28], [136, 52, 22], [230, 30, 18], [256, 24, 22]]) { circ(c, q[0], q[1], q[2]); c.fill(); }
    SC.blocks(c, W, gy, ['#2d3748', '#3b4660'], 93, 36, 78, 30);
    const rng = mulberry32(94); for (let i = 0; i < 46; i++) { c.fillStyle = rng() < 0.5 ? '#3ee6c1' : '#ffc928'; c.fillRect(6 + rng() * (W - 12), gy - 6 - rng() * 28, 4, 3); }
    SC.ground(c, W, H, '#e6ecff'); SC.waves(c, W, gy + 6, '#ffffff', 11);
  },
  /* the ranking tower: five ranks up one wall, a board of scores */
  tower(c, W, H) {
    const gy = H * CM.gy; SC.sky(c, W, H, '#ffcf8a', '#fff4dc'); SC.hills(c, W, gy, 12, 5, '#ffffff', 95);
    c.fillStyle = '#fff8ea'; c.beginPath(); c.moveTo(270, gy); c.lineTo(280, 10); c.lineTo(322, 10); c.lineTo(332, gy); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke();
    for (let i = 0; i < 5; i++) { circ(c, 301, 26 + i * 22, 8 - i); c.fillStyle = SUN; c.fill(); c.lineWidth = 2; c.stroke(); }
    rr(c, 188, 34, 62, 52, 4); c.fillStyle = INK; c.fill(); for (let i = 0; i < 4; i++) { c.fillStyle = i ? '#8d97b3' : SUN; c.fillRect(196, 42 + i * 11, 46 - i * 11, 6); }
    SC.ground(c, W, H, '#ead9b6');
  },
  /* the cloud palace: golden domes */
  skypal(c, W, H) {
    const gy = H * CM.gy; SC.sky(c, W, H, '#ff9ec4', '#fff0f6'); SC.disc(c, 60, 34, 16, '#fff6c2', 'rgba(255,246,194,.4)');
    for (const q of [[236, 60, 26], [296, 84, 36], [346, 54, 22]]) {
      c.fillStyle = '#fff8ea'; c.fillRect(q[0] - q[2] * 0.7, gy - q[1], q[2] * 1.4, q[1]); c.strokeStyle = INK; c.lineWidth = 2.5; c.strokeRect(q[0] - q[2] * 0.7, gy - q[1], q[2] * 1.4, q[1]);
      c.beginPath(); c.arc(q[0], gy - q[1], q[2] * 0.7, Math.PI, 0); c.closePath(); c.fillStyle = SUN; c.fill(); c.stroke(); SC.post(c, q[0], gy - q[1] - q[2] * 0.7, gy - q[1] - q[2] * 0.7 - 10, 3);
    }
    SC.ground(c, W, H, '#fff8ea', '#ffe3ee'); SC.waves(c, W, gy + 3, '#ffffff', 10);
  },
  /* ---- part six: the land of ice ---- */
  /* the frozen lake: savings books under the ice */
  lake(c, W, H) {
    const gy = H * CM.gy; SC.sky(c, W, H, '#8cc6ee', '#e9f7ff'); SC.peaks(c, W, gy, 70, 5, '#b6dcf2', 101); SC.peaks(c, W, gy, 40, 8, '#eaf8ff', 102);
    SC.ground(c, W, H, '#cfeaf7');
    for (const x of [228, 280, 328]) { rr(c, x, gy + 22, 24, 15, 2); c.fillStyle = 'rgba(255,248,234,.55)'; c.fill(); }
    c.strokeStyle = 'rgba(42,111,151,.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(20, gy + 30); c.lineTo(90, gy + 14); c.lineTo(150, gy + 26); c.lineTo(214, gy + 10); c.lineTo(290, gy + 18); c.lineTo(360, gy + 12); c.stroke();
  },
  /* the ledger of ice, open under the northern lights */
  ledger(c, W, H) {
    const gy = H * CM.gy; SC.sky(c, W, H, '#1f2f5c', '#5d7fb8'); SC.stars(c, W, H, 30, 103);
    c.strokeStyle = 'rgba(62,230,193,.35)'; c.lineWidth = 8; c.beginPath(); c.moveTo(0, 40); c.bezierCurveTo(100, 6, 220, 70, W, 22); c.stroke();
    for (const s of [-1, 1]) {
      c.fillStyle = '#e8f6ff'; c.beginPath(); c.moveTo(292, gy - 6); c.lineTo(292 + s * 62, gy - 20); c.lineTo(292 + s * 62, gy - 84); c.lineTo(292, gy - 70); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke();
      c.strokeStyle = 'rgba(42,111,151,.5)'; c.lineWidth = 1.5; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(292 + s * 8, gy - 60 + i * 11); c.lineTo(292 + s * 54, gy - 72 + i * 11); c.stroke(); }
    }
    SC.ground(c, W, H, '#bcd9ea');
  },
  /* the valley of negative interest: everything points down */
  valley(c, W, H) {
    const gy = H * CM.gy; SC.sky(c, W, H, '#a9bee0', '#eef3fb');
    c.fillStyle = '#5b78a6'; c.beginPath(); c.moveTo(0, 20); c.lineTo(170, gy); c.lineTo(0, gy); c.closePath(); c.fill(); c.fillStyle = '#4a6591'; c.beginPath(); c.moveTo(W, 8); c.lineTo(214, gy); c.lineTo(W, gy); c.closePath(); c.fill();
    c.fillStyle = '#e5484d'; c.beginPath(); c.moveTo(180, 22); c.lineTo(204, 22); c.lineTo(204, 70); c.lineTo(218, 70); c.lineTo(192, 100); c.lineTo(166, 70); c.lineTo(180, 70); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke();
    SC.ground(c, W, H, '#9fb8d6');
  },
  /* the court of small print: columns, and a contract that runs out of the door */
  law(c, W, H) {
    const gy = H * CM.gy; SC.sky(c, W, H, '#34395a', '#7a80a8');
    SC.tri(c, 290, 40, 150, 30, '#e8e2d0', true); c.fillStyle = '#e8e2d0'; c.fillRect(218, 40, 144, 8); c.strokeStyle = INK; c.lineWidth = 2.5; c.strokeRect(218, 40, 144, 8);
    for (const x of [230, 262, 318, 350]) { c.fillStyle = '#fff8ea'; c.fillRect(x - 7, 48, 14, gy - 48); c.strokeRect(x - 7, 48, 14, gy - 48); }
    SC.ground(c, W, H, '#d9dde8');
    c.fillStyle = '#fff8ea'; c.beginPath(); c.moveTo(280, 64); c.lineTo(300, 64); c.lineTo(262, H); c.lineTo(182, H); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
    c.strokeStyle = 'rgba(16,21,74,.35)'; c.lineWidth = 1; for (let y = 72; y < H; y += 5) { const k = (y - 64) / (H - 64); c.beginPath(); c.moveTo(lerp(283, 192, k), y); c.lineTo(lerp(297, 254, k), y); c.stroke(); }
  },
  /* the castle of ice (o.thaw: after the thaw) */
  icecastle(c, W, H, o) {
    const gy = H * CM.gy, thaw = o && o.thaw; SC.sky(c, W, H, thaw ? '#7ec8ff' : '#5f9fd0', thaw ? '#e9f7ff' : '#dff1fb'); SC.hills(c, W, gy, 16, 4, '#ffffff', 104);
    for (const q of [[240, 62, 26], [292, 96, 34], [344, 70, 24]]) { c.fillStyle = '#cfeeff'; c.fillRect(q[0] - q[2] / 2, gy - q[1], q[2], q[1]); c.strokeStyle = INK; c.lineWidth = 2.5; c.strokeRect(q[0] - q[2] / 2, gy - q[1], q[2], q[1]); SC.tri(c, q[0], gy - q[1], q[2] + 10, 26, '#7fdbff', true); }
    c.fillStyle = INK; c.beginPath(); c.arc(292, gy, 11, Math.PI, 0); c.closePath(); c.fill();
    SC.ground(c, W, H, thaw ? '#8fd0e8' : '#eaf6fd'); if (thaw) SC.waves(c, W, gy + 24, 'rgba(255,248,234,.3)', 9);
  },
  /* ---- part seven: the old forest ---- */
  /* the toll trail: a barrier across a path the animals made */
  trail(c, W, H) {
    const gy = H * CM.gy; SC.sky(c, W, H, '#bfe8a8', '#f0fbe0'); SC.hills(c, W, gy - 30, 40, 4, '#2f7d32', 111); SC.hills(c, W, gy, 34, 5, '#1f5f27', 112);
    for (const x of [30, 150, 356]) SC.post(c, x, gy, gy - 74, 9, '#6b4423');
    SC.post(c, 232, gy, gy - 38, 6); c.save(); c.translate(232, gy - 34); c.rotate(-0.12); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#fff8ea' : '#e5484d'; c.fillRect(i * 20, -5, 20, 10); } c.strokeStyle = INK; c.lineWidth = 2.5; c.strokeRect(0, -5, 120, 10); c.restore();
    SC.ground(c, W, H, '#8a6b3a');
  },
  /* the plantation: the same tree to the horizon */
  farm(c, W, H) {
    const gy = H * CM.gy; SC.sky(c, W, H, '#ffe29a', '#fff8dc'); SC.disc(c, 310, 30, 18, '#fff3c4', 'rgba(255,243,196,.5)');
    c.fillStyle = '#b98b4a'; c.fillRect(0, gy - 34, W, 34);
    for (let r = 0; r < 3; r++) { const y = gy - 22 + r * 11, s = 0.6 + r * 0.2; for (let x = 10 + r * 9; x < W; x += 44 * s) { SC.post(c, x, y, y - 16 * s, 3 * s, '#6b4423'); circ(c, x, y - 22 * s, 10 * s); c.fillStyle = '#6a994e'; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.5; c.stroke(); } }
    SC.ground(c, W, H, '#b98b4a', '#c79a58');
  },
  /* the air market: stalls of empty jars */
  airmkt(c, W, H) {
    const gy = H * CM.gy; SC.sky(c, W, H, '#c4eedd', '#f3fff9'); SC.hills(c, W, gy, 30, 4, '#3c8d5a', 113);
    for (const q of [[236, '#2e8b9a'], [322, '#e9c46a']]) {
      SC.post(c, q[0] - 30, gy, gy - 50, 3); SC.post(c, q[0] + 30, gy, gy - 50, 3); SC.tri(c, q[0], gy - 44, 80, 18, q[1], true); rr(c, q[0] - 32, gy - 18, 64, 6, 2); c.fillStyle = '#8d5a2b'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
      for (let i = -2; i <= 2; i++) { rr(c, q[0] + i * 12 - 4, gy - 32, 8, 14, 3); c.fillStyle = 'rgba(255,255,255,.75)'; c.fill(); c.stroke(); c.fillStyle = '#d63b3b'; c.fillRect(q[0] + i * 12 - 4, gy - 34, 8, 3); }
    }
    SC.ground(c, W, H, '#7fae6a');
  },
  /* the temple of the hoard: steps of gold nobody has spent */
  temple(c, W, H) {
    const gy = H * CM.gy; SC.sky(c, W, H, '#3a281c', '#8a6238'); SC.disc(c, 70, 36, 14, '#ffe9a8', 'rgba(255,233,168,.3)'); SC.hills(c, W, gy, 26, 4, '#22361f', 114);
    for (let i = 0; i < 4; i++) { const w = 150 - i * 30, y = gy - (i + 1) * 22; c.fillStyle = i % 2 ? '#b8912a' : '#c9a227'; c.fillRect(290 - w / 2, y, w, 22); c.strokeStyle = INK; c.lineWidth = 2.5; c.strokeRect(290 - w / 2, y, w, 22); }
    c.fillStyle = INK; c.fillRect(280, gy - 22, 20, 22);
    SC.ground(c, W, H, '#4a3a22');
  },
  /* the money tree on bare ground (o.green: when it has stopped, and things grow again) */
  tree(c, W, H, o) {
    const gy = H * CM.gy, green = o && o.green; SC.sky(c, W, H, green ? '#bfe8a8' : '#f3dfa0', green ? '#f0fbe0' : '#fffbe0');
    if (green) SC.hills(c, W, gy, 22, 5, '#3c8d5a', 115);
    c.fillStyle = '#7b4a1e'; c.beginPath(); c.moveTo(270, gy); c.quadraticCurveTo(286, 90, 280, 56); c.lineTo(308, 56); c.quadraticCurveTo(302, 90, 322, gy); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke();
    for (const q of [[252, 50, 26], [338, 52, 26], [294, 30, 32], [294, 62, 22]]) { circ(c, q[0], q[1], q[2]); c.fillStyle = green ? '#43a047' : '#2e7d32'; c.fill(); c.stroke(); }
    if (!green) { const rng = mulberry32(116); c.fillStyle = SUN; for (let i = 0; i < 16; i++) c.fillRect(234 + rng() * 112, 14 + rng() * 60, 7, 4); }
    SC.ground(c, W, H, green ? '#6aa84f' : '#b8a070');
  },
  /* ---- part eight: the factory that runs itself ---- */
  /* the factory gate: a saw-tooth roof and two chimneys */
  gate(c, W, H) {
    const gy = H * CM.gy; SC.sky(c, W, H, '#9aa6b8', '#e3e8ef');
    c.fillStyle = 'rgba(16,21,74,.18)'; for (const q of [[262, 20, 12], [276, 10, 9], [336, 26, 11]]) { circ(c, q[0], q[1], q[2]); c.fill(); }
    for (const x of [258, 332]) { c.fillStyle = '#7d8798'; c.fillRect(x - 6, 34, 12, gy - 34); c.strokeStyle = INK; c.lineWidth = 2.5; c.strokeRect(x - 6, 34, 12, gy - 34); }
    c.fillStyle = '#4a5568'; c.beginPath(); c.moveTo(200, gy); c.lineTo(200, 84); for (let i = 0; i < 4; i++) { c.lineTo(243 + i * 43, 62); c.lineTo(243 + i * 43, 84); } c.lineTo(W, gy); c.closePath(); c.fill(); c.stroke();
    for (let x = 212; x < W - 8; x += 26) { c.fillStyle = SUN; c.fillRect(x, 96, 14, 10); }
    SC.ground(c, W, H, '#6b7280', '#727a88');
  },
  /* the meeting room without end: a chart, a clock, a long table */
  meeting(c, W, H) {
    const gy = H * CM.gy; SC.sky(c, W, H, '#cfd6e4', '#eef1f6');
    rr(c, 214, 14, 130, 76, 4); c.fillStyle = '#fff8ea'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke();
    for (let i = 0; i < 5; i++) { c.fillStyle = i === 4 ? PUNCH : '#8d97b3'; c.fillRect(228 + i * 22, 78 - (i + 1) * 9, 14, (i + 1) * 9); }
    circ(c, 60, 34, 16); c.fillStyle = '#fff8ea'; c.fill(); c.stroke(); c.beginPath(); c.moveTo(60, 34); c.lineTo(60, 23); c.moveTo(60, 34); c.lineTo(68, 38); c.stroke();
    rr(c, 20, gy - 16, W - 40, 12, 4); c.fillStyle = '#8d5a2b'; c.fill(); c.stroke();
    SC.ground(c, W, H, '#8a93a6');
  },
  /* the depot: shelves to the roof */
  depot(c, W, H) {
    const gy = H * CM.gy; SC.sky(c, W, H, '#353e4a', '#5a6573');
    const rng = mulberry32(121), cols = ['#d9a05b', '#c98a3a', '#e0b070', '#b5651d'];
    for (let x = 6; x < W; x += 62) for (let y = 10; y < gy - 20; y += 30) for (let i = 0; i < 2; i++) { if (rng() < 0.2) continue; c.fillStyle = cols[Math.floor(rng() * 4)]; c.fillRect(x + 5 + i * 24, y + 10, 20, 18); c.strokeStyle = 'rgba(16,21,74,.5)'; c.lineWidth = 1.5; c.strokeRect(x + 5 + i * 24, y + 10, 20, 18); }
    for (let x = 6; x < W; x += 62) { c.strokeStyle = '#1f2630'; c.lineWidth = 4; c.strokeRect(x, 10, 54, gy - 10); for (let y = 10; y < gy - 20; y += 30) { c.beginPath(); c.moveTo(x, y + 30); c.lineTo(x + 54, y + 30); c.stroke(); } }
    SC.ground(c, W, H, '#2f3640'); c.strokeStyle = '#f6c445'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, gy + 20); c.lineTo(W, gy + 20); c.stroke();
  },
  /* the server room: racks of little lights */
  server(c, W, H) {
    const gy = H * CM.gy; SC.sky(c, W, H, '#0b1026', '#1b2550');
    const rng = mulberry32(122);
    for (let x = 8; x < W; x += 46) { rr(c, x, 14, 36, gy - 14, 3); c.fillStyle = '#141b3d'; c.fill(); c.strokeStyle = '#3a4580'; c.lineWidth = 2; c.stroke(); for (let y = 22; y < gy - 8; y += 9) for (let i = 0; i < 3; i++) { c.fillStyle = rng() < 0.6 ? '#3ee6c1' : rng() < 0.5 ? SUN : '#28305e'; c.fillRect(x + 6 + i * 9, y, 5, 3); } }
    SC.ground(c, W, H, '#0f1838'); c.strokeStyle = 'rgba(62,230,193,.3)'; c.lineWidth = 1; for (let x = 0; x < W + 20; x += 30) { c.beginPath(); c.moveTo(x, gy); c.lineTo(x - 20, H); c.stroke(); }
  },
  /* the core: one very large brain and its pipes */
  core(c, W, H) {
    const gy = H * CM.gy; SC.sky(c, W, H, '#240c33', '#5a2a82');
    c.strokeStyle = '#8d97b3'; c.lineWidth = 6; for (const a of [-2.9, -2.3, -1.57, -0.84, -0.24]) { c.beginPath(); c.moveTo(290 + Math.cos(a) * 40, 78 + Math.sin(a) * 40); c.lineTo(290 + Math.cos(a) * 220, 78 + Math.sin(a) * 130); c.stroke(); }
    circ(c, 290, 78, 52); c.fillStyle = 'rgba(255,111,174,.25)'; c.fill(); circ(c, 290, 78, 40); c.fillStyle = '#ff8fc0'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke();
    c.strokeStyle = 'rgba(16,21,74,.45)'; c.lineWidth = 2; for (const q of [[-18, -10, 12], [8, -16, 14], [16, 10, 12], [-10, 14, 13]]) { c.beginPath(); c.arc(290 + q[0], 78 + q[1], q[2], 0.3, 3.6); c.stroke(); }
    SC.ground(c, W, H, '#1f0b2b', '#2a1038');
  },
  /* ---- part nine: space ---- */
  /* the launch pad at dusk */
  pad(c, W, H) {
    const gy = H * CM.gy; SC.sky(c, W, H, '#1b2550', '#f08a5d'); SC.stars(c, W, H * 0.5, 24, 131);
    c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(318, 22, 22, gy - 22); for (let y = 22; y < gy - 12; y += 19) { c.beginPath(); c.moveTo(318, y); c.lineTo(340, y + 19); c.moveTo(340, y); c.lineTo(318, y + 19); c.stroke(); }
    SC.tri(c, 262, gy - 4, 16, 30, '#e53e3e', true); SC.tri(c, 304, gy - 4, 16, 30, '#e53e3e', true);
    rr(c, 268, 44, 30, gy - 52, 6); c.fillStyle = '#f7fafc'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke(); c.beginPath(); c.moveTo(268, 50); c.quadraticCurveTo(283, 0, 298, 50); c.closePath(); c.fillStyle = '#e53e3e'; c.fill(); c.stroke();
    circ(c, 283, 74, 7); c.fillStyle = '#7fdbff'; c.fill(); c.stroke();
    SC.ground(c, W, H, '#4a4e5a');
  },
  /* the hotel in orbit: home from far away, and a ring of rooms */
  hotel(c, W, H) {
    const gy = H * CM.gy; SC.sky(c, W, H, '#070b24', '#1b2550'); SC.stars(c, W, H, 46, 132);
    circ(c, 70, 70, 46); c.fillStyle = '#2a8fd8'; c.fill(); c.fillStyle = '#4caf50'; for (const q of [[52, 54, 14], [84, 78, 18], [60, 96, 10]]) { c.beginPath(); c.ellipse(q[0], q[1], q[2], q[2] * 0.6, 0.4, 0, TAU); c.fill(); } circ(c, 70, 70, 46); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke();
    c.strokeStyle = '#b794f4'; c.lineWidth = 12; c.beginPath(); c.ellipse(286, 60, 70, 24, -0.2, 0, TAU); c.stroke(); c.strokeStyle = '#faf089'; c.lineWidth = 3; c.setLineDash([5, 9]); c.beginPath(); c.ellipse(286, 60, 70, 24, -0.2, 0, TAU); c.stroke(); c.setLineDash([]);
    SC.ground(c, W, H, '#2a2f55', '#31376a');
  },
  /* the moon, staked out in plots */
  moon(c, W, H) {
    const gy = H * CM.gy; SC.sky(c, W, H, '#05071c', '#1a2148'); SC.stars(c, W, H, 50, 133); SC.disc(c, 60, 34, 15, '#2a8fd8', 'rgba(42,143,216,.25)');
    SC.hills(c, W, gy, 14, 4, '#aab0bb', 134);
    for (const x of [222, 262, 304, 346]) { SC.post(c, x, gy, gy - 28, 3); rr(c, x - 12, gy - 40, 24, 14, 2); c.fillStyle = '#fff8ea'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); c.fillStyle = PUNCH; c.fillRect(x - 8, gy - 35, 16, 4); }
    SC.ground(c, W, H, '#c9ced6'); c.fillStyle = 'rgba(16,21,74,.14)'; for (const q of [[60, 18, 20], [170, 30, 26], [290, 16, 18]]) { c.beginPath(); c.ellipse(q[0], gy + q[1], q[2], q[2] * 0.3, 0, 0, TAU); c.fill(); }
  },
  /* the asteroid belt */
  belt(c, W, H) {
    const gy = H * CM.gy; SC.sky(c, W, H, '#0b0d26', '#2a1f3d'); SC.stars(c, W, H, 40, 135); SC.disc(c, 336, 24, 10, '#fff3c4', 'rgba(255,243,196,.35)');
    const rng = mulberry32(136);
    for (let i = 0; i < 12; i++) {
      const x = 16 + rng() * (W - 32), y = 14 + rng() * 96, r = 6 + rng() * 14; c.fillStyle = rng() < 0.5 ? '#8d6e63' : '#6d5a52'; c.beginPath();
      for (let k = 0; k < 7; k++) { const a = k / 7 * TAU, q = r * (0.75 + rng() * 0.4); if (k) c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); else c.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
      c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); if (rng() < 0.5) { circ(c, x - r * 0.2, y - r * 0.1, 2.5); c.fillStyle = '#ffd54f'; c.fill(); }
    }
    SC.ground(c, W, H, '#5d4037', '#66473d');
  },
  /* the edge of the black hole, and what drifts in */
  hole(c, W, H) {
    const gy = H * CM.gy; SC.sky(c, W, H, '#0a0618', '#2a1450'); SC.stars(c, W, H, 40, 137);
    c.save(); c.translate(288, 64); c.rotate(-0.3); for (const q of [[74, 22, 'rgba(124,92,255,.35)', 10], [60, 17, 'rgba(255,201,40,.7)', 5], [48, 13, '#ff8a5d', 3]]) { c.strokeStyle = q[2]; c.lineWidth = q[3]; c.beginPath(); c.ellipse(0, 0, q[0], q[1], 0, 0, TAU); c.stroke(); } c.restore();
    circ(c, 288, 64, 30); c.fillStyle = '#000'; c.fill();
    c.fillStyle = SUN; for (const q of [[150, 30], [186, 46], [214, 40], [236, 56], [120, 58]]) { circ(c, q[0], q[1], 3.5); c.fill(); }
    SC.ground(c, W, H, '#1a0f2e', '#22143a');
  },
  /* ---- part ten: the mint ---- */
  /* the gate of the mint: a vault door in a wall */
  mintgate(c, W, H) {
    const gy = H * CM.gy; SC.sky(c, W, H, '#4a5963', '#aebbc5');
    c.strokeStyle = 'rgba(16,21,74,.18)'; c.lineWidth = 1.5; for (let y = 14, j = 0; y < gy; y += 18, j++) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); for (let x = (j % 2) * 20; x < W; x += 40) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 18); c.stroke(); } }
    circ(c, 290, 72, 58); c.fillStyle = '#8d97b3'; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); circ(c, 290, 72, 44); c.fillStyle = '#aab3c9'; c.fill(); c.stroke();
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; c.beginPath(); c.moveTo(290, 72); c.lineTo(290 + Math.cos(a) * 30, 72 + Math.sin(a) * 30); c.stroke(); } circ(c, 290, 72, 9); c.fillStyle = SUN; c.fill(); c.stroke();
    SC.ground(c, W, H, '#3a4750');
  },
  /* the engraving room: coins with a face on them, and a bench */
  engrave(c, W, H) {
    const gy = H * CM.gy; SC.sky(c, W, H, '#e4d3ba', '#f7f0e4');
    for (const q of [[232, 40, 22], [292, 52, 30], [346, 38, 20]]) { circ(c, q[0], q[1], q[2]); c.fillStyle = SUN; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); c.strokeStyle = 'rgba(16,21,74,.4)'; c.lineWidth = 1.5; circ(c, q[0], q[1], q[2] * 0.72); c.stroke(); circ(c, q[0], q[1] - q[2] * 0.12, q[2] * 0.3); c.stroke(); c.beginPath(); c.arc(q[0], q[1] + q[2] * 0.62, q[2] * 0.42, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }
    rr(c, 200, gy - 22, 172, 14, 3); c.fillStyle = '#8d5a2b'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke();
    SC.ground(c, W, H, '#a68a64', '#b0946e');
  },
  /* the line of noughts: a press, a belt, and notes with one more 0 on each */
  zeros(c, W, H) {
    const gy = H * CM.gy; SC.sky(c, W, H, '#f6cfd6', '#fff5f5');
    rr(c, 286, 30, 78, gy - 52, 5); c.fillStyle = '#6d6875'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); c.fillStyle = INK; c.fillRect(294, gy - 40, 62, 6);
    rr(c, -4, gy - 22, W + 8, 12, 3); c.fillStyle = '#3d3a45'; c.fill(); c.stroke();
    for (let i = 0; i < 6; i++) { const x = 16 + i * 46; rr(c, x, gy - 44, 34, 20, 2); c.fillStyle = '#e3f6e1'; c.fill(); c.lineWidth = 2; c.stroke(); txt(c, '0', x + 17, gy - 34, 14, '#2f9e44', null, 0, FD, 400); }
    SC.ground(c, W, H, '#6d6875', '#77717f');
  },
  /* the society's hall: a great many chairs, and one member */
  club(c, W, H) {
    const gy = H * CM.gy; SC.sky(c, W, H, '#33075c', '#7b2cbf');
    rr(c, 20, 52, 150, 32, 4); c.fillStyle = SUN; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); txt(c, 'HỘI GIỮ TIỀN', 95, 68, 13, INK, null, 0, FD, 400);
    for (let i = 0; i < 7; i++) { const x = 20 + i * 52; rr(c, x, gy - 40, 30, 40, 5); c.fillStyle = '#b5179e'; c.fill(); c.stroke(); rr(c, x - 3, gy - 14, 36, 8, 3); c.fillStyle = '#7209b7'; c.fill(); c.stroke(); }
    SC.ground(c, W, H, '#240046', '#2d0a52');
  },
  /* the room of the golden mirror (o.broken: when it has broken) */
  mirror(c, W, H, o) {
    const gy = H * CM.gy, broken = o && o.broken; SC.sky(c, W, H, '#a87908', '#ffe08a');
    rr(c, 232, 8, 116, gy - 8, 10); c.fillStyle = SUN; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
    rr(c, 242, 18, 96, gy - 22, 6); c.fillStyle = broken ? '#3a3f5c' : '#fff6d0'; c.fill(); c.lineWidth = 2; c.stroke();
    if (broken) { c.strokeStyle = 'rgba(255,248,234,.7)'; c.lineWidth = 1.5; for (const q of [[250, 24], [334, 30], [246, 120], [330, 124], [300, 20], [338, 80]]) { c.beginPath(); c.moveTo(290, 70); c.lineTo(q[0], q[1]); c.stroke(); } }
    else { c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.moveTo(250, 60); c.lineTo(282, 24); c.lineTo(296, 24); c.lineTo(250, 78); c.closePath(); c.fill(); }
    SC.ground(c, W, H, '#8a6508', '#98720c');
  },
});

/* ---------- more hats ---------- */
const HAT_MORE = {
  /* an admiral's three-cornered hat */
  tricorn(c, r, top, lk) { c.beginPath(); c.moveTo(-r * 0.86, top + 10); c.quadraticCurveTo(-r * 0.5, top - r * 0.5, 0, top - r * 0.34); c.quadraticCurveTo(r * 0.5, top - r * 0.5, r * 0.86, top + 10); c.quadraticCurveTo(0, top - 2, -r * 0.86, top + 10); c.closePath(); c.fillStyle = INK; c.fill(); c.stroke(); c.strokeStyle = lk.trim; c.lineWidth = 3; c.beginPath(); c.moveTo(-r * 0.7, top + 5); c.quadraticCurveTo(0, top - 8, r * 0.7, top + 5); c.stroke(); c.strokeStyle = INK; c.lineWidth = 2.5; },
  /* a stepped pyramid for a head */
  peak(c, r, top, lk) { c.beginPath(); c.moveTo(-r * 0.7, top + 8); c.lineTo(0, top - r * 0.62); c.lineTo(r * 0.7, top + 8); c.closePath(); c.fillStyle = lk.trim; c.fill(); c.stroke(); c.lineWidth = 1.5; for (let i = 1; i < 3; i++) { const y = top + 8 - i * r * 0.22, w = r * 0.7 * (1 - i * 0.32); c.beginPath(); c.moveTo(-w, y); c.lineTo(w, y); c.stroke(); } c.lineWidth = 2.5; },
  /* half a cog */
  /* a small cloud */
  cloud(c, r, top) { c.fillStyle = '#fff'; for (const q of [-0.34, 0.34, 0]) { circ(c, q * r, top + 2 - (q === 0 ? r * 0.2 : 0), r * (q === 0 ? 0.32 : 0.25)); c.fill(); c.stroke(); } },
  /* three icicles, standing up */
  ice(c, r, top) { c.fillStyle = '#dff6ff'; for (const i of [-1, 1, 0]) { c.beginPath(); c.moveTo(i * r * 0.36 - r * 0.17, top + 9); c.lineTo(i * r * 0.36, top - r * (i === 0 ? 0.56 : 0.34)); c.lineTo(i * r * 0.36 + r * 0.17, top + 9); c.closePath(); c.fill(); c.stroke(); } },
  /* a lawyer's wig */
  wig(c, r, top, lk) { c.fillStyle = PAPER; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { circ(c, s * r * (lk.shape === 'tall' ? 0.74 : 0.86), top + r * (0.36 + i * 0.3), r * 0.17); c.fill(); c.stroke(); } for (let q = -2; q <= 2; q++) { circ(c, q * r * 0.24, top + 5 - (2 - Math.abs(q)) * 3, r * 0.19); c.fill(); c.stroke(); } },
  /* a planter's straw hat */
  straw(c, r, top, lk) { c.fillStyle = '#e9c46a'; c.beginPath(); c.ellipse(0, top + 11, r * 1.06, r * 0.2, 0, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.arc(0, top + 9, r * 0.5, Math.PI, 0); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = lk.trim; c.lineWidth = 4; c.beginPath(); c.moveTo(-r * 0.46, top + 6); c.lineTo(r * 0.46, top + 6); c.stroke(); c.strokeStyle = INK; c.lineWidth = 2.5; },
  /* a crown of leaves, a few of them gold */
  leaf(c, r, top) { for (const q of [-0.66, 0.66, -0.34, 0.34, 0]) { circ(c, q * r, top + 4 - (0.66 - Math.abs(q)) * r * 0.5, r * 0.3); c.fillStyle = '#43a047'; c.fill(); c.stroke(); } c.fillStyle = SUN; for (const q of [[-0.5, 0.02], [0.2, -0.3], [0.55, 0.0], [-0.1, -0.12]]) c.fillRect(q[0] * r - 3, top + q[1] * r - 2, 7, 4); },
  /* the nose of a rocket */
  cone(c, r, top, lk) { c.beginPath(); c.moveTo(-r * 0.44, top + 9); c.quadraticCurveTo(0, top - r * 1.0, r * 0.44, top + 9); c.closePath(); c.fillStyle = lk.trim; c.fill(); c.stroke(); circ(c, 0, top - r * 0.08, r * 0.12); c.fillStyle = '#7fdbff'; c.fill(); c.stroke(); },
  /* a ring, as round a planet */
  ring(c, r, top, lk) { c.save(); c.translate(0, top + 7); c.rotate(-0.22); c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.ellipse(0, 0, r * 0.98, r * 0.2, 0, 0, TAU); c.stroke(); c.strokeStyle = lk.trim; c.lineWidth = 4; c.beginPath(); c.ellipse(0, 0, r * 0.98, r * 0.2, 0, 0, TAU); c.stroke(); c.restore(); c.strokeStyle = INK; c.lineWidth = 2.5; },
  gear(c, r, top, lk) { c.fillStyle = lk.trim; for (let i = 0; i < 5; i++) { const a = Math.PI + (i + 0.5) * (Math.PI / 5); c.save(); c.translate(Math.cos(a) * r * 0.56, top + 12 + Math.sin(a) * r * 0.56); c.rotate(a); c.fillRect(-2, -6, 9, 12); c.strokeRect(-2, -6, 9, 12); c.restore(); } c.beginPath(); c.arc(0, top + 12, r * 0.56, Math.PI, 0); c.closePath(); c.fill(); c.stroke(); },
};

/* ---------- the chapters ---------- */
(() => {
  const kid2 = (x, face, o) => ['ball', '2', x, 118, 16, face, o], kid4 = (x, face, o) => ['ball', '4', x, 115, 19, face, o];
  const pages = (key, cap, btn, list) => { list.cap = cap; list.btn = btn; STORY_PAGES[key] = list; };
  const defs = [];
  /* d: { id, name, court: [floor, apron, patterns, line?], boss, hello (what he is heard saying a chapter early),
          open: [caption, the boss, a kid, Bi's shout, the caption under it], reply, hint, win: [sound, caption],
          home: [sign lines], next (the caption that leads into the part after: both only in a part's last chapter) } */
  const chapter = (d) => { d.k = CHAPTERS.length + 1; d.n = LV_BOSSES.length; LV_BOSSES.push(d.boss); CHAPTERS.push({ name: d.name, boss: d.n }); court(d.id, d.name, d.court[0], d.court[1], d.court[2], d.court[3]); defs.push(d); };
  const build = () => defs.forEach((d, i) => {
    const k = d.k, n = d.n, part = Math.ceil(k / 5), first = k % 5 === 1, last = k % 5 === 0, nx = defs[i + 1], bg = d.bg || [d.id];
    const flat = (at) => ['flat', { col: d.court[0], rays: 'rgba(255,248,234,.17)', at }];
    pages('c' + k, (first ? 'PHẦN ' + part + ' · ' : '') + 'CHƯƠNG ' + k + ' · ' + d.name.toUpperCase(), 'VÀO SÂN', [
      { bg, it: [['bi', 76, 110, 22, 'wow', { look: 1 }], kid2(126, 'wow', { look: 1 }), kid4(176, 'think', { look: 1 }), ['cap', d.open[0]]] },
      { bg, it: [['boss', n, 298, 98, 0.8, 'idle'], ['bi', 46, 110, 22, 'think', { look: 1 }], kid2(104, 'wow', { look: 1 }), ['say', 92, 4, 150, d.open[1], 266, 82], ['say', 134, 92, 104, d.open[2], 122, 112]] },
      { bg: flat([104, 104]), it: [['bi', 104, 104, 36, 'grit', { arms: 'fist' }], ['shout', 176, 10, 156, d.open[3], 150, 82], ['capb', d.open[4]]] },
    ]);
    pages('b' + k, 'CHƯƠNG ' + k + ' · TRÙM: ' + d.boss.name.toUpperCase(), 'VÀO TRẬN', [
      { bg: d.bg2 || bg, it: [['boss', n, 298, 98, 0.8, 'talk'], ['bi', 54, 111, 22, 'angry', { look: 1 }], ['shout', 26, 6, 178, d.boss.in, 262, 78], ['say', 92, 88, 124, d.reply, 78, 108]] },
      { bg: flat([262, 96]), it: [['boss', n, 262, 98, 0.8, 'arms'], ['bi', 92, 107, 25, 'think', { look: 1 }], ['capb', d.hint]] },
    ]);
    const out = [{ bg: d.bg2 || bg, it: [['boss', n, 258, 98, 0.84, 'ko'], ['sfx', d.win[0], 104, 56, 32, -0.14], ['say', 190, 8, 150, d.boss.out, 256, 58]] }];
    if (last) {
      out.push({ bg: d.bg3 || bg, it: [['sign', 250, 76, 176, 80, d.home, 0.03, '#fff8ea'], ['bi', 84, 105, 27, 'cheer', { arms: 'up', crown: true }], kid2(150, 'cheer'), ['cap', d.win[1]]] });
      out.push({ bg: ['dark'], it: [['bi', 80, 108, 25, 'wow', { look: 1 }], kid2(134, 'think', { look: 1 }), ['cap', d.next]] });
    } else out.push({ bg: nx ? nx.bg || [nx.id] : bg, it: [['bi', 80, 110, 23, 'happy', { arms: 'up' }], kid2(134, 'cheer'), ['cap', d.win[1]]].concat(nx && nx.hello ? [['say', 200, 100, 156, nx.hello, 352, 150]] : []) });
    pages('o' + k, last ? 'CHƯƠNG ' + k + ' · HẾT PHẦN ' + part : 'CHƯƠNG ' + k + ' · XONG', 'NHẬN THƯỞNG', out);
  });

  /* ====================== part three: the golden fleet ======================
     The bank fell, and its vault was sold off as it stood, the savings of the whole lane inside, to a fleet that is
     taking it out to sea. Five ships, five owners; to get the vault back takes a million billion. */
  chapter({ id: 'port', name: 'Bến Cảng', court: ['#1d5c7a', '#ffb000', [['blocks', {}], ['grid', { d: 68 }]]],
    boss: { name: 'Lão Hải Quan', look: { body: '#3f88c5', trim: '#ffc928', shape: 'box', hat: 'cap', eye: 'glasses', num: 'PHÍ' }, in: 'Hàng gì? Của ai? Phí đâu? Khai lại từ đầu!', out: 'Thông quan… miễn phí. Đi đi.', moves: ['block', 'heal'], every: 8 },
    open: ['Phần 3. Ngân hàng đổ, két của cả thành phố bị bán thanh lý. Người mua là Hạm đội Vàng.', 'Két lên tàu cả rồi. Muốn chuộc thì nộp phí: một triệu tỷ.', 'Mấy số không thế ạ?', 'Tiền tiết kiệm của cả xóm nằm trong cái két đó!', 'Năm con tàu, năm ông chủ. Ra khơi thôi.'],
    reply: 'Hàng của bọn tớ. Phí thì không.', hint: 'Lão dựng rào kiểm tra rồi tự hồi sức. Phá rào trước, đánh dồn sau.', win: ['CỘP!', 'Cổng cảng mở toang. Con tàu đầu tiên đã ở trong tầm mắt.'] });
  chapter({ id: 'float', name: 'Chợ Nổi', court: ['#4b6b1f', '#ff7a45', [['waves', { d: 40 }], ['dots', { n: 26, r: 4, seed: 12 }]]], hello: 'Vàng thỏi đây! Khỏi hoá đơn!',
    boss: { name: 'Mụ Buôn Lậu', look: { body: '#a05cd6', trim: '#3ee6c1', shape: 'round', hat: 'band', eye: 'big', num: 'LẬU' }, in: 'Hàng không hoá đơn, giá không ai biết!', out: 'Thôi… ta xuất hoá đơn vậy.', moves: ['shout', 'block'], every: 8, sway: 32 },
    open: ['Chợ Nổi. Thuyền nào cũng bán hàng rẻ như cho, miễn là đừng hỏi nó ở đâu ra.', 'Vàng thỏi đây! Rẻ một nửa! Đừng nhìn con dấu!', 'Dấu ngân hàng mình kìa!', 'Vàng trong két của xóm đang bị bán từng thỏi!', 'Phải dẹp cái chợ này trước đã.'],
    reply: 'Hoá đơn đâu? Trả hàng đây.', hint: 'Mụ quát cho bóng văng đi rồi dựng rào. Gom bóng lại, phá rào, đánh tiếp.', win: ['TÕM!', 'Chợ tan, vàng về lại két. Còn ba con tàu nữa.'] });
  chapter({ id: 'isle', name: 'Đảo Không Thuế', court: ['#1098a6', '#ffe08a', [['rings', { x: 210, y: 330, d: 40, r1: 300 }], ['glyph', { t: '0%', at: [[104, 240, 60], [320, 470, 46]] }]]], hello: 'Ở đảo ta, tiền không có tên.',
    boss: { name: 'Ngài Vô Danh', look: { body: '#232b78', trim: '#e8e2d0', shape: 'tall', hat: 'tophat', eye: 'dot', num: '???' }, in: 'Ở đảo ta, tiền không có tên, chủ không có mặt.', out: 'Lộ… lộ mặt mất rồi.', moves: ['block', 'heal', 'shout'], every: 8 },
    open: ['Đảo Không Thuế. Cả đảo có đúng một hòm thư, mà là trụ sở của mười nghìn công ty.', 'Tiền tới đây là đổi tên. Của ai ư? Không của ai cả.', 'Thế thì của bọn tớ!', 'Tiền của xóm không có chuyện “không của ai”!', 'Hòm thư to thế kia, chắc là chui vừa.'],
    reply: 'Tên tớ là Bi. Viết hoa.', hint: 'Hắn thủ, hồi sức rồi quát, cứ thế xoay vòng. Đừng cho hắn kịp trốn.', win: ['XOẸT!', 'Mười nghìn công ty bay theo gió. Còn hai con tàu.'] });
  chapter({ id: 'light', name: 'Hải Đăng Bảo Hiểm', court: ['#2d4a6b', '#fff6c2', [['rays', { x: 210, y: -20, n: 7, a0: 0.5, span: 2.1 }], ['waves', { y0: 380, d: 52 }]]], hello: 'Sắp có bão. Mua bảo hiểm chưa?',
    boss: { name: 'Bà Bảo Hiểm Bão', look: { body: '#6c7bd9', trim: '#fff6c2', shape: 'tall', hat: 'bulb', eye: 'sleepy', num: 'BÃO' }, in: 'Sắp có bão đấy. Ta biết, vì ta gọi nó tới.', out: 'Điều khoản loại trừ… chính ta.', moves: ['heal', 'shout'], every: 7, sway: 28 },
    open: ['Hải Đăng Bảo Hiểm. Đèn quét tới đâu, thuyền bè ở đó phải mua một tờ giấy.', 'Không mua à? Tiếc nhỉ. Biển hôm nay trông dữ lắm.', 'Trời đang nắng mà?', 'Bão do bà gọi tới thì bà phải đền!', 'Leo lên tắt cái đèn doạ người kia đi.'],
    reply: 'Bọn tớ tự che lấy được.', hint: 'Bà ta hồi sức nhanh và quát liên tục. Đánh dồn dập, đừng ngắt quãng.', win: ['ĐOÀNG!', 'Trời quang, biển lặng. Chỉ còn con tàu lớn nhất: Tàu Vàng.'] });
  chapter({ id: 'deck', name: 'Tàu Vàng', court: ['#7a4a12', '#f2b400', [['lines', { d: 30, col: 'rgba(16,21,74,.14)', w: 2 }], ['rings', { x: 210, y: 330, r0: 40, r1: 130, d: 30, col: 'rgba(255,201,40,.2)' }]], 'rgba(255,201,40,.5)'], hello: 'Vàng của ta. Biển cũng của ta.',
    boss: { name: 'Đô Đốc Râu Vàng', look: { body: '#c0392b', trim: '#f2b400', shape: 'box', hat: 'tricorn', eye: 'big', num: 'VÀNG' }, in: 'Vàng của ta. Két của ta. Cả biển cũng của ta!', out: 'Chìm… cả bộ râu cũng chìm.', moves: ['block', 'heal', 'shout'], every: 6 },
    open: ['Tàu Vàng. Boong lát vàng, buồm thêu chỉ vàng, đến mỏ neo cũng mạ vàng.', 'Một triệu tỷ ư? Trên tàu ta, chừng đó là tiền lẻ.', 'Thế cho bọn tớ xin!', 'Không xin. Bọn tớ lấy lại cái két của xóm!', 'Mười màn cuối của Phần 3.'],
    reply: 'Biển là của chung nhé.', hint: 'Trùm cuối Phần 3: đủ cả ba chiêu và ra chiêu rất nhanh. Giữ bóng trên sân.', win: ['ÙM!', 'Một triệu tỷ, đủ từng đồng. Két của cả xóm đã về bến.'],
    bg3: ['port'], home: ['!KÉT CỦA XÓM', 'đã về bến', 'đủ một triệu tỷ'], next: 'Nhưng mở két ra, thỏi nào cũng nhẹ bẫng: chì mạ vàng. Vàng thật chưa từng rời khỏi mỏ…' });

  /* ====================== part four: the desert of the gold mine ======================
     The gold in the vault is gilded lead. The real gold never left the mine at the far end of the desert, and between
     the lane and the mine sit the people who own the road, the water, the rarity and the dream. A billion billion. */
  chapter({ id: 'gas', name: 'Trạm Xăng Cuối', court: ['#3d3d46', '#ff3e3e', [['dash', {}], ['dots', { n: 18, r: 7, seed: 5, col: 'rgba(16,21,74,.25)' }]]],
    boss: { name: 'Vua Dầu Mỏ', look: { body: '#3b3640', trim: '#f2b400', shape: 'round', hat: 'crown', eye: 'sleepy', num: 'DẦU' }, in: 'Giá xăng hôm nay? Tuỳ ta ngủ có ngon không.', out: 'Cạn… cạn giếng mất rồi.', moves: ['block', 'shout'], every: 8 },
    open: ['Phần 4. Vàng thật chưa từng rời khỏi mỏ, mà đường tới mỏ chạy xuyên sa mạc.', 'Muốn qua sa mạc thì phải đổ xăng. Chỗ ta. Giá ta.', 'Bọn tớ lăn mà!', 'Đổi chỗ chì này lấy vàng thật: MỘT TỶ TỶ!', 'Bóng thì không cần xăng. Lăn thôi.'],
    reply: 'Bóng lăn, không cần xăng.', hint: 'Lão dựng rào thùng phuy rồi quát. Phá rào, gom bóng lại, đánh tiếp.', win: ['XÌ…', 'Trạm xăng đóng cửa, đường qua sa mạc mở ra.'] });
  chapter({ id: 'camel', name: 'Chợ Lạc Đà', court: ['#8a4a2a', '#2e8b9a', [['zig', { d: 54, a: 14 }], ['diag', { d: 60, col: 'rgba(16,21,74,.1)' }]]], hello: 'Ta chẳng làm ra gì. Ta đứng giữa.',
    boss: { name: 'Lái Buôn Đứng Giữa', look: { body: '#e08a2e', trim: '#7b3f00', shape: 'tall', hat: 'band', eye: 'big', num: 'GIỮA', numCol: '#fff8ea' }, in: 'Ta không làm ra gì cả. Ta chỉ đứng giữa, và lấy phần.', out: 'Hết… hết chỗ đứng rồi.', moves: ['heal', 'block'], every: 8, sway: 30 },
    open: ['Chợ Lạc Đà. Một bình nước qua tay mười người, tới nơi đã đắt gấp trăm.', 'Nước đây! Mua của ta. Ta mua của hắn. Hắn mua của giếng.', 'Sao không ra giếng ạ?', 'Đúng rồi. Bọn tớ đi thẳng ra giếng!', 'Có điều hắn đứng chắn ngay giữa đường.'],
    reply: 'Vậy thì tránh đường ra.', hint: 'Hắn lắc lư giữa sân, vừa thủ vừa hồi sức. Nhắm lúc hắn hạ rào mà dồn.', win: ['BỊCH!', 'Bớt một người đứng giữa, bình nước rẻ đi chín phần.'] });
  chapter({ id: 'gems', name: 'Hầm Kim Cương', court: ['#1b2a4a', '#7fdbff', [['diamonds', {}], ['dots', { n: 30, r: 2, seed: 17, col: 'rgba(255,255,255,.35)' }]], 'rgba(127,219,255,.45)'], hello: 'Đá thì đầy. Ta giữ cho nó hiếm.',
    boss: { name: 'Nữ Hoàng Kim Cương', look: { body: '#7fdbff', trim: '#ffffff', shape: 'tall', hat: 'crown', eye: 'glasses', num: 'HIẾM' }, in: 'Đá thì đầy kho. Ta khoá lại cho nó hiếm.', out: 'Vỡ… hoá ra cũng chỉ là đá.', moves: ['block', 'heal', 'shout'], every: 8 },
    open: ['Hầm Kim Cương. Kho chất đầy tới nóc, nhưng mỗi năm chỉ bán ra một nắm.', 'Hiếm thì mới quý. Nên ta khoá hết chúng lại.', 'Lấp lánh quá…', 'Đừng nhìn! Đường tới mỏ vàng đi xuyên qua kho này.', 'Đá càng cứng, bóng nảy càng cao.'],
    reply: 'Hiếm là tại bà khoá lại.', hint: 'Bà ta thủ rất dày, lại hồi sức và quát. Kiên nhẫn phá thủ rồi mới dồn.', win: ['XOẢNG!', 'Kho mở, kim cương rẻ như sỏi. Lũ bóng nhặt vài viên làm bi ve.'] });
  chapter({ id: 'mirage', name: 'Thành Phố Ảo Ảnh', court: ['#a34a6e', '#ffd166', [['waves', { d: 30, a: 4 }], ['tri', { x: 210, y: 190, w: 150, h: 250 }]]], hello: 'Rủ thêm hai bạn là hoà vốn!',
    boss: { name: 'Kim Tự Tháp Đa Cấp', look: { body: '#e3b23c', trim: '#b5651d', shape: 'box', hat: 'peak', eye: 'big', num: 'x2', numCol: '#fff8ea' }, in: 'Rủ thêm hai bạn là hoà vốn! Bốn bạn là có lãi!', out: 'Tầng dưới… sập mất rồi.', moves: ['shout', 'heal'], every: 7, sway: 26 },
    open: ['Thành Phố Ảo Ảnh. Nhìn xa thì nguy nga, lại gần chỉ còn một cái kim tự tháp.', 'Vào tầng dưới đi! Trên này toàn người giàu!', 'Tớ rủ ai bây giờ?', 'Tầng nào cũng phải rủ thêm người. Vậy ai là tầng chót?!', 'Chính là bọn tớ. Phá thôi.'],
    reply: 'Tớ không rủ ai. Tớ rút.', hint: 'Nó quát liên hồi rồi tự hồi sức. Đánh vào lúc nó vừa quát xong.', win: ['RẦM!', 'Kim tự tháp sập, ảo ảnh tan. Ngay sau lưng nó là miệng mỏ.'], bg2: ['mirage'] });
  chapter({ id: 'mine', name: 'Mỏ Vàng Không Đáy', court: ['#4a3b2a', '#f5b301', [['waves', { d: 58, a: 12, col: 'rgba(245,179,1,.16)', w: 3 }], ['dots', { n: 34, r: 2.5, seed: 23, col: 'rgba(245,179,1,.4)' }]], 'rgba(245,179,1,.5)'], hello: 'Đào nữa. Đào mãi. Chưa đủ.',
    boss: { name: 'Máy Đào Vô Độ', look: { body: '#f5b301', trim: '#3a3f5c', shape: 'box', hat: 'gear', eye: 'dot', num: 'ĐÀO', numCol: '#fff8ea' }, in: 'Đào nữa. Đào mãi. Không bao giờ là đủ!', out: 'Hết… nhiên liệu. Đủ rồi.', moves: ['block', 'shout', 'heal'], every: 6 },
    open: ['Mỏ Vàng Không Đáy. Cái máy đào ở đây chạy đã trăm năm, chưa ai tìm ra nút tắt.', 'Còn vàng thì còn đào. Hết vàng thì đào đất.', 'Nút tắt đâu nhỉ?', 'Đổi hết chỗ chì này lấy vàng thật, rồi tắt máy!', 'Mười màn cuối của Phần 4.'],
    reply: 'Đủ là biết dừng.', hint: 'Trùm cuối Phần 4: thủ, quát, hồi sức, và rất lì. Dồn quả bóng to nhất vào nó.', win: ['KỊCH!', 'Một tỷ tỷ vàng thật, đổi đủ từng thỏi. Cái máy lần đầu tiên được nghỉ.'],
    home: ['!MỎ ĐÓNG CỬA', 'máy nghỉ', 'vàng về xóm'], next: 'Nhưng vàng vừa ra khỏi mỏ đã có giá mới. Kẻ đặt giá ngồi tận trên mây…' });

  /* ====================== part five: the city on the clouds ======================
     The gold is real now, and worth less every morning: the board with the price of everything hangs up in the clouds,
     and one hand holds the chalk. Up there every thing is charged for: the way up, the bench, what is known about you. */
  chapter({ id: 'airport', name: 'Sân Bay Hạng Nhất', court: ['#35639e', '#ffd166', [['dash', {}], ['lines', { d: 54, y0: 60 }]]],
    boss: { name: 'Hãng Bay Phụ Phí', look: { body: '#f2f5ff', trim: '#2a6f97', shape: 'tall', hat: 'cap', eye: 'glasses', num: 'VÉ', numCol: '#fff8ea' }, in: 'Quý khách quá cân! Phụ phí nảy, phụ phí lăn, phụ phí tròn!', out: 'Chuyến bay… miễn phụ phí.', moves: ['block', 'heal'], every: 8 },
    open: ['Phần 5. Vàng thật về tới xóm thì sáng nào giá cũng đổi. Bảng giá treo tận trên mây.', 'Vé một đồng. Hành lý, ghế ngồi, không khí thì tính thêm.', 'Thở cũng mất tiền ạ?', 'Ai đặt giá cho cả thế giới? Lên đó hỏi cho ra lẽ!', 'Bóng thì tự bay được. Có điều phải qua cổng.'],
    reply: 'Tớ tròn sẵn. Miễn phí.', hint: 'Hắn dựng cổng soát vé rồi tự hồi sức. Phá cổng trước, đánh dồn sau.', win: ['VÈO!', 'Cổng soát vé bật mở. Lũ bóng nảy một mạch lên tầng mây đầu tiên.'] });
  chapter({ id: 'garden', name: 'Vườn Treo Thuê Bao', court: ['#2a7a52', '#ff8fb1', [['rings', { x: 110, y: 220, r0: 20, r1: 110, d: 30 }], ['rings', { x: 320, y: 470, r0: 20, r1: 110, d: 30 }], ['dots', { n: 30, r: 3, seed: 31 }]]], hello: 'Tháng đầu miễn phí. Tháng sau tính sau.',
    boss: { name: 'Ông Thuê Bao', look: { body: '#3ee6c1', trim: '#232b78', shape: 'round', hat: 'antenna', eye: 'big', num: 'GÓI' }, in: 'Huỷ gói ư? Bấm chín lần, chờ ba tháng, rồi ta gia hạn!', out: 'Đã huỷ… thành công.', moves: ['heal', 'shout'], every: 8, sway: 28 },
    open: ['Vườn Treo Thuê Bao. Ghế đá, bóng mát, tiếng chim: thứ gì cũng trả theo tháng.', 'Ngồi ghế à? Gói Cơ Bản. Muốn có tựa lưng thì lên gói Vàng.', 'Huỷ gói ở đâu ạ?', 'Trả tiền mãi mà chẳng có gì là của mình cả!', 'Nút “Huỷ” bị giấu ngay sau lưng hắn.'],
    reply: 'Bọn tớ huỷ. Ngay bây giờ.', hint: 'Hắn cứ tự gia hạn máu rồi quát. Đánh liên tục, đừng cho hắn kịp gia hạn.', win: ['TÁCH!', 'Mọi gói thuê bao đều huỷ. Ghế đá lại là ghế đá, ai ngồi cũng được.'] });
  chapter({ id: 'cloudstore', name: 'Kho Mây', court: ['#5146b8', '#9fe8ff', [['grid', { d: 46 }], ['blocks', { seed: 9 }]]], hello: 'Ta biết sáng nay em ăn gì.',
    boss: { name: 'Bà Chủ Dữ Liệu', look: { body: '#7c5cff', trim: '#e8f6ff', shape: 'tall', hat: 'cloud', eye: 'glasses', num: 'BIẾT' }, in: 'Ta biết trước cú nảy tiếp theo của em. Ta bán nó rồi!', out: 'Dữ liệu… đã xoá sạch.', moves: ['block', 'shout'], every: 8 },
    open: ['Kho Mây. Mỗi cú nảy của mỗi quả bóng từ trước tới giờ đều được cất ở đây.', 'Ta biết các em thích gì, sợ gì, và sẽ mua gì vào thứ Ba.', 'Sao bà biết ạ?!', 'Chuyện của bọn tớ là của bọn tớ. Xoá hết đi!', 'Kho càng đầy, bà ta càng khó đoán trượt.'],
    reply: 'Vậy đoán cú này xem!', hint: 'Bà ta đoán trước nên thủ rất kín, rồi quát. Thả nhiều bóng cùng lúc cho bà ta hết đoán.', win: ['XOÁ!', 'Kho Mây trống trơn, nhẹ tới mức bay lên cao thêm một tầng.'] });
  chapter({ id: 'tower', name: 'Tháp Xếp Hạng', court: ['#7a5c10', '#ffb347', [['rays', { x: 210, y: 660, n: 8, a0: -2.9, span: 2.6 }], ['diamonds', { d: 64 }]]], hello: 'Em này… hai sao rưỡi.',
    boss: { name: 'Ngài Chấm Điểm', look: { body: '#ffd166', trim: '#c0392b', shape: 'box', hat: 'tophat', eye: 'sleepy', num: 'SAO', numCol: '#fff8ea' }, in: 'Điểm thấp thì trả giá cao. Luật do ta chấm, khỏi cãi!', out: 'Ta tự chấm… không sao nào.', moves: ['block', 'heal', 'shout'], every: 8 },
    open: ['Tháp Xếp Hạng. Ai lên tới đây cũng được dán một con số lên trán.', 'Bóng số 1 à? Một sao. Hạng bét. Giá của em: đắt gấp mười.', 'Tớ được mấy sao ạ?', 'Một quả bóng không phải là một con số… à mà khoan!', 'Thôi được: là số, nhưng tự mình nảy mà lớn.'],
    reply: 'Tớ chấm lại ông: không sao.', hint: 'Hắn thủ, hồi sức rồi quát, cứ thế xoay vòng. Giữ nhịp đánh cho đều tay.', win: ['RỚT!', 'Bảng xếp hạng rơi khỏi tháp. Không còn ai bị dán số lên trán.'] });
  chapter({ id: 'skypal', name: 'Cung Mây', court: ['#8a3fa0', '#ffe08a', [['rings', { x: 210, y: 330, r0: 50, r1: 280, d: 46, col: 'rgba(255,224,138,.16)' }], ['diag', { d: 70 }]], 'rgba(255,224,138,.5)'], hello: 'Chỉ có một người bán: ta.',
    boss: { name: 'Nữ Hoàng Độc Quyền', look: { body: '#ff7ab8', trim: '#ffe08a', shape: 'tall', hat: 'crown', eye: 'big', num: 'GIÁ' }, in: 'Giá là ta. Chợ là ta. Muốn mặc cả thì mặc cả với ta!', out: 'Có… người bán thứ hai rồi sao?', moves: ['shout', 'block', 'heal'], every: 6, sway: 30 },
    open: ['Cung Mây. Bảng giá của cả thế giới treo ở đây, và chỉ một người được cầm phấn.', 'Vàng, nước, gió: ta bán. Không ưng giá thì… mua của ai?', 'Không còn ai bán ạ?', 'Chỉ một người bán thì giá nào cũng thành giá đúng!', 'Mười màn cuối của Phần 5.'],
    reply: 'Bọn tớ mở sạp bên cạnh.', hint: 'Trùm cuối Phần 5: đủ cả ba chiêu và ra chiêu rất nhanh. Giữ bóng trên sân.', win: ['XOẸT!', 'Viên phấn gãy đôi. Bảng giá rơi xuống đất, ai cũng với tới được.'],
    home: ['!BẢNG GIÁ', 'đã về mặt đất', 'ai cũng được viết'], next: 'Nhưng bảng giá vừa chạm đất, tiền của cả xóm bỗng cứng như đá. Phương Bắc có kẻ đóng băng nó…' });

  /* ====================== part six: the land of ice ======================
     Every account of the lane has been frozen "to keep it safe", by a bank in the far north. The money is all there;
     nobody can take it out. To thaw it costs a million billion billion. */
  chapter({ id: 'lake', name: 'Hồ Đóng Băng', court: ['#2e7fa8', '#dff6ff', [['zig', { d: 70, a: 18, col: 'rgba(255,255,255,.14)' }], ['dots', { n: 22, r: 5, seed: 41, col: 'rgba(255,255,255,.12)' }]]],
    boss: { name: 'Lão Đóng Băng', look: { body: '#bfe9ff', trim: '#3a7bd5', shape: 'box', hat: 'ice', eye: 'sleepy', num: 'KHOÁ', numCol: '#fff8ea' }, in: 'Đóng băng để giữ an toàn. An toàn cho ai ư? Cho ta!', out: 'Tan… tan chảy mất rồi.', moves: ['block', 'heal'], every: 8 },
    open: ['Phần 6. Bảng giá vừa về đất thì tiền của cả xóm cứng đơ. Lệnh đóng băng tới từ phương Bắc.', 'Tiền các ngươi vẫn còn nguyên. Chỉ là không ai lấy ra được.', 'Lạnh… lạnh quá!', 'Phí rã đông: MỘT TRIỆU TỶ TỶ?! Tiền của bọn tớ cơ mà!', 'Dưới lớp băng kia là sổ tiết kiệm của cả xóm.'],
    reply: 'Bóng nảy là băng nứt đấy.', hint: 'Lão dựng tường băng rồi tự hồi sức. Phá tường trước, đánh dồn sau.', win: ['RẮC!', 'Mặt hồ nứt một đường dài. Cuốn sổ đầu tiên nổi lên.'] });
  chapter({ id: 'ledger', name: 'Sổ Cái Băng Giá', court: ['#37508f', '#ffc928', [['lines', { d: 36 }], ['dash', { x: 120, w: 3, col: 'rgba(229,72,77,.3)' }]]], hello: 'Sai một xu. Tính lại từ đầu.',
    boss: { name: 'Kế Toán Cánh Cụt', look: { body: '#1b1f3b', trim: '#fff8ea', shape: 'tall', hat: 'visor', eye: 'big', num: 'SỔ' }, in: 'Hai cộng hai là năm, trừ phí là ba. Sổ ta ghi thế!', out: 'Khớp… khớp sổ rồi.', moves: ['shout', 'block'], every: 8, sway: 34 },
    open: ['Sổ Cái Băng Giá. Mỗi trang là một tảng băng, mỗi con số bị đục đi đục lại ba lần.', 'Thu một, chi một, còn… âm hai. Lạ nhỉ. Chắc tại các em.', 'Cánh cụt ở Nam Cực mà?', 'Sổ sách kiểu này thì tiền của xóm bốc hơi hết!', 'Hắn bảo hắn đi công tác. Dài hạn.'],
    reply: 'Hai cộng hai là bốn. Gộp!', hint: 'Hắn lạch bạch qua lại, vừa quát vừa thủ. Nhắm lúc hắn hạ rào mà dồn.', win: ['OẠC!', 'Sổ cái lần đầu cộng ra đúng. Thiếu bao nhiêu, hiện ra bấy nhiêu.'] });
  chapter({ id: 'valley', name: 'Thung Lũng Lãi Âm', court: ['#4a6b8a', '#ff6b6b', [['diag', { d: 52, k: 0.6 }], ['tri', { x: 210, y: 470, w: 120, h: -230, col: 'rgba(229,72,77,.12)' }]]], hello: 'Gửi mười, năm sau còn chín.',
    boss: { name: 'Bà Lãi Suất Âm', look: { body: '#6fa8dc', trim: '#1b2a4a', shape: 'round', hat: 'band', eye: 'sleepy', num: '−%', numCol: '#fff8ea' }, in: 'Tiền để yên là tiền mòn. Ta chỉ mòn giúp cho nhanh!', out: 'Lãi… dương mất rồi.', moves: ['heal', 'shout'], every: 7, sway: 26 },
    open: ['Thung Lũng Lãi Âm. Ở đây gửi tiền thì phải trả công giữ, gửi càng lâu càng hụt.', 'Gửi ta mười đồng, sang năm ta trả chín. Thế là ưu đãi rồi.', 'Số tớ đang nhỏ đi!', 'Số thì phải lớn lên! Đó là luật của sân bóng!', 'Trong thung lũng này, cái gì đứng yên là teo lại.'],
    reply: 'Thế thì bọn tớ không đứng yên.', hint: 'Bà ta hồi sức nhanh và quát liên tục. Đánh dồn dập, đừng ngắt quãng.', win: ['TING!', 'Mũi tên trên bảng quay đầu chỉ lên. Số của lũ bóng lại lớn như thường.'] });
  chapter({ id: 'law', name: 'Toà Án Chữ Nhỏ', court: ['#4b4458', '#e8e2d0', [['lines', { d: 12, w: 1, col: 'rgba(255,248,234,.06)' }], ['grid', { d: 105 }]]], hello: 'Mời ký vào đây. Khỏi cần đọc.',
    boss: { name: 'Luật Sư Chữ Nhỏ', look: { body: '#3b3640', trim: '#e8e2d0', shape: 'tall', hat: 'wig', eye: 'glasses', num: 'ĐIỀU' }, in: 'Phản đối! Theo điều khoản chữ nhỏ, ta luôn luôn thắng!', out: 'Hợp đồng… vô hiệu.', moves: ['block', 'heal', 'shout'], every: 8 },
    open: ['Toà Án Chữ Nhỏ. Bản hợp đồng dài bằng cả con đường, chữ bé như hạt bụi.', 'Điều 9.999, dòng chót: “Tiền gửi là tiền tặng.” Em ký rồi.', 'Có ai đọc đâu ạ…', 'Chữ bé thế này là cố tình không cho ai đọc!', 'Bi nảy lên từng dòng mà đọc. Dòng nào cũng có bẫy.'],
    reply: 'Tớ đọc hết rồi. Từng chữ.', hint: 'Hắn thủ bằng giấy tờ, hồi sức rồi quát. Kiên nhẫn phá thủ rồi mới dồn.', win: ['XOẸT!', 'Bản hợp đồng rách làm đôi. Chữ nhỏ rơi lả tả như tuyết.'] });
  chapter({ id: 'icecastle', name: 'Lâu Đài Băng', court: ['#5b6fc9', '#e8f6ff', [['diamonds', { d: 70, col: 'rgba(255,255,255,.12)' }], ['rings', { x: 210, y: 330, r0: 30, r1: 150, d: 40, col: 'rgba(255,255,255,.12)' }]]], hello: 'Tiêu ít thôi. Ít nữa. Ít nữa!',
    boss: { name: 'Vua Thắt Lưng', look: { body: '#dfefff', trim: '#b03a48', shape: 'round', hat: 'crown', eye: 'angry', num: 'NHỊN', numCol: '#fff8ea' }, in: 'Thắt nữa vào! Bụng các ngươi lép thì kho ta mới đầy!', out: 'Đứt… đứt thắt lưng rồi.', moves: ['block', 'shout', 'heal'], every: 6 },
    open: ['Lâu Đài Băng. Nhà vua bắt cả vương quốc nhịn, còn kho của ngài thì chật cứng.', 'Thắt lưng buộc bụng đi! Tiết kiệm được bao nhiêu, gửi ta giữ.', 'Tớ làm gì có lưng…', 'Bắt người khác nhịn để mình giữ thì đâu phải tiết kiệm!', 'Mười màn cuối của Phần 6.'],
    reply: 'Bóng mà thắt lại là hết nảy.', hint: 'Trùm cuối Phần 6: thủ, quát, hồi sức, và rất lì. Dồn quả bóng to nhất vào hắn.', win: ['PHỰT!', 'Một triệu tỷ tỷ, rã đông tới đồng cuối. Băng tan thành suối chảy về xuôi.'],
    bg3: ['icecastle', { thaw: true }], home: ['!TIỀN CỦA XÓM', 'đã rã đông', 'tiêu được rồi'], next: 'Nước băng tan chảy mãi về phương Nam, tới một cánh rừng nơi người ta đồn là tiền mọc trên cây…' });

  /* ====================== part seven: the old forest ======================
     They say a tree in the old forest grows money; with it the lane would never have to worry again. Between the lane
     and the tree: whoever owns the path, the land, the air and the hoard. And the tree is not what they say. */
  chapter({ id: 'trail', name: 'Đường Mòn Thu Phí', court: ['#2f6b2f', '#ff9f1c', [['waves', { d: 62, a: 14 }], ['dash', { col: 'rgba(138,107,58,.5)', w: 9 }]]],
    boss: { name: 'Trạm Trưởng Thu Phí', look: { body: '#e08a2e', trim: '#fff8ea', shape: 'box', hat: 'cap', eye: 'angry', num: 'TRẠM' }, in: 'Dừng lại! Trạm thu phí số một trăm. Trạm sau cách ba bước!', out: 'Trạm… xả trạm.', moves: ['block', 'heal'], every: 8 },
    open: ['Phần 7. Người ta đồn giữa Rừng Già có một cái cây mọc ra tiền. Có nó thì xóm khỏi lo nữa.', 'Qua cầu: nộp phí. Qua suối: nộp phí. Quay lại: nộp gấp đôi.', 'Đường này của ai ạ?', 'Đường mòn do muôn thú đi mãi mà thành, sao lại thu phí?!', 'Cứ một quãng lại có một cái barie.'],
    reply: 'Bóng nảy qua barie nhé.', hint: 'Hắn hạ barie rồi tự hồi sức. Phá barie trước, đánh dồn sau.', win: ['RẦM!', 'Một trăm cái barie cùng bật lên. Đường mòn lại là của muôn thú.'] });
  chapter({ id: 'farm', name: 'Đồn Điền Vô Tận', court: ['#7a6a1f', '#d9512c', [['grid', { d: 52, col: 'rgba(16,21,74,.12)' }], ['dots', { n: 48, r: 4, seed: 51, col: 'rgba(106,153,78,.5)' }]]], hello: 'Rừng à? Ta gọi là đất trống.',
    boss: { name: 'Ông Chủ Đồn Điền', look: { body: '#7a9a2e', trim: '#f2e2b0', shape: 'round', hat: 'straw', eye: 'sleepy', num: 'ĐỒN' }, in: 'Mỗi gốc cây là một đồng. Rừng các ngươi chỉ là đất trống!', out: 'Mất… mất mùa rồi.', moves: ['shout', 'block'], every: 8, sway: 30 },
    open: ['Đồn Điền Vô Tận. Cây trồng thẳng hàng tới tận chân trời, không một tiếng chim.', 'Rừng thì có ích gì? Chặt đi, trồng một thứ thôi: thứ bán được.', 'Chim đi đâu hết rồi?', 'Rừng của muôn loài, không phải ruộng của riêng ông!', 'Hàng cây thẳng tắp, đúng kiểu sân bóng thích.'],
    reply: 'Chim về là ông thua.', hint: 'Lão quát cho bóng văng đi rồi dựng rào. Gom bóng lại, phá rào, đánh tiếp.', win: ['VÙ!', 'Hàng rào đổ, hạt giống trăm loài bay vào. Tiếng chim trở lại.'] });
  chapter({ id: 'airmkt', name: 'Chợ Không Khí', court: ['#1f7a6b', '#ffe066', [['waves', { d: 34, a: 9 }], ['rings', { x: 300, y: 200, r0: 16, r1: 70, d: 18 }], ['rings', { x: 110, y: 470, r0: 16, r1: 70, d: 18 }]]], hello: 'Hít một hơi: hai đồng.',
    boss: { name: 'Lái Buôn Không Khí', look: { body: '#bfead0', trim: '#2e8b57', shape: 'round', hat: 'cloud', eye: 'big', num: 'GIÓ', numCol: '#fff8ea' }, in: 'Mua một tờ giấy là coi như đã trồng một cánh rừng!', out: 'Xì… hết hơi rồi.', moves: ['heal', 'shout'], every: 7, sway: 34 },
    open: ['Chợ Không Khí. Người ta đóng gió rừng vào lọ, dán nhãn rồi bán theo từng hơi.', 'Ta không trồng cây. Ta bán giấy chứng nhận là có cây.', 'Lọ này rỗng mà?', 'Bán giấy thì có mọc thêm được cây nào đâu!', 'Cả chợ toàn lọ rỗng, mà lọ nào cũng có giá.'],
    reply: 'Bọn tớ thở miễn phí.', hint: 'Hắn lắc lư, vừa hồi sức vừa quát. Đánh vào lúc hắn vừa quát xong.', win: ['BỐP!', 'Nghìn cái lọ mở nắp cùng lúc. Gió rừng thổi lại, không tính tiền.'] });
  chapter({ id: 'temple', name: 'Đền Giữ Của', court: ['#3f5a3a', '#e9c46a', [['blocks', { seed: 14, cols: ['rgba(201,162,39,.16)', 'rgba(16,21,74,.14)'] }], ['tri', { x: 210, y: 150, w: 190, h: 330, col: 'rgba(201,162,39,.08)' }]], 'rgba(233,196,106,.5)'], hello: 'Của ta. Không tiêu. Không cho.',
    boss: { name: 'Thần Giữ Của', look: { body: '#c9a227', trim: '#6b4f1d', shape: 'tall', hat: 'mop', eye: 'angry', num: 'GIỮ', numCol: '#fff8ea' }, in: 'Một nghìn năm ta chưa tiêu một xu. Các ngươi đừng hòng!', out: 'Thôi… đem mà tiêu đi.', moves: ['block', 'heal', 'shout'], every: 8 },
    open: ['Đền Giữ Của. Kho báu chất tới nóc từ nghìn năm trước, chưa ai tiêu một đồng.', 'Ta giữ. Ta đếm. Rồi ta lại giữ. Tiêu ư? Tiêu là mất.', 'Giữ để làm gì ạ?', 'Vàng nằm im nghìn năm thì khác gì đá!', 'Bụi phủ dày tới mức vàng cũng hết lấp lánh.'],
    reply: 'Tiền không tiêu là tiền ngủ.', hint: 'Thần thủ rất dày, lại hồi sức và quát. Kiên nhẫn phá thủ rồi mới dồn.', win: ['KENG!', 'Cửa đền mở sau nghìn năm. Vàng lăn ra, sáng lại như mới.'] });
  chapter({ id: 'tree', name: 'Gốc Cây Tiền', court: ['#5a7d1e', '#ffd700', [['rays', { x: 210, y: 330, n: 12, a0: 0, span: 6.28, col: 'rgba(16,21,74,.08)' }], ['dots', { n: 40, r: 3.5, seed: 61, col: 'rgba(255,215,0,.4)' }]], 'rgba(255,215,0,.5)'], hello: 'Lá của ta… là tiền đấy.',
    boss: { name: 'Cây Tiền Ngàn Năm', look: { body: '#2e7d32', trim: '#8d5a2b', shape: 'tall', hat: 'leaf', eye: 'big', num: '$$$', numCol: '#fff8ea' }, in: 'Hái đi! Hái nữa đi! Rễ ta còn hút được cả mặt đất!', out: 'Rụng… rụng hết lá rồi.', moves: ['heal', 'block', 'shout'], every: 6, sway: 20 },
    open: ['Gốc Cây Tiền. Cây có thật, lá là tiền thật. Nhưng quanh nó không còn mọc nổi thứ gì.', 'Mỗi chiếc lá của ta là một cánh rừng ở nơi khác héo đi.', 'Vậy là tiền đâu có tự mọc…', 'Tiền không mọc trên cây. Nó mọc từ những cú nảy!', 'Mười màn cuối của Phần 7.'],
    reply: 'Bọn tớ không hái. Bọn tớ nảy.', hint: 'Trùm cuối Phần 7: đủ cả ba chiêu và hồi sức rất khoẻ. Đánh dồn, đừng nghỉ.', win: ['XÀO!', 'Cây Tiền thôi hút. Chiếc lá cuối cùng rụng xuống, và cỏ mọc lại quanh gốc.'],
    bg3: ['tree', { green: true }], home: ['!RỪNG GIÀ', 'xanh trở lại', 'lá chỉ là lá'], next: 'Nhưng lá vừa rụng đã có cánh tay máy tới nhặt. Chúng tới từ một nhà máy không một bóng người…' });

  /* ====================== part eight: the factory that runs itself ======================
     A works with nobody in it, running day and night to make one number bigger. Nobody remembers who gave the order.
     The price here has no name yet, so the balls name it themselves. */
  chapter({ id: 'gate', name: 'Cổng Nhà Máy', court: ['#55606e', '#ff7a00', [['diag', { d: 40, col: 'rgba(255,201,40,.08)', w: 8 }], ['grid', { d: 84 }]]],
    boss: { name: 'Quản Đốc Rô-bốt', look: { body: '#9aa7b8', trim: '#ff7a00', shape: 'box', hat: 'antenna', eye: 'dot', num: 'CA' }, in: 'Phát hiện vật thể không năng suất. Tiến hành loại bỏ!', out: 'Hết… ca. Tắt máy.', moves: ['block', 'heal'], every: 8 },
    open: ['Phần 8. Những cánh tay máy dẫn lũ bóng tới một nhà máy chạy suốt ngày đêm, không một bóng người.', 'Ca làm: 25 giờ một ngày. Nghỉ: không có trong từ điển.', 'Một ngày có 24 giờ mà?', 'Nhà máy này làm ra cái gì, và làm cho ai?', 'Câu trả lời nằm sâu trong lõi nhà máy.'],
    reply: 'Bọn tớ nảy cho vui thôi.', hint: 'Nó dựng rào thép rồi tự hồi sức. Phá rào trước, đánh dồn sau.', win: ['XÈO!', 'Cổng mở. Bên trong, băng chuyền chạy dài hút mắt.'] });
  chapter({ id: 'meeting', name: 'Phòng Họp Vô Tận', court: ['#6a5f8a', '#e53e3e', [['blocks', { seed: 21, d: 80 }], ['lines', { d: 80, y0: 50, col: 'rgba(16,21,74,.12)' }]]], hello: 'Họp tiếp nhé. Còn 99 trang nữa.',
    boss: { name: 'Sếp Họp', look: { body: '#4a5568', trim: '#e53e3e', shape: 'tall', hat: 'bulb', eye: 'sleepy', num: 'HỌP', numCol: '#fff8ea' }, in: 'Ai muốn họp thêm thì giơ tay. Không ai giơ? Vậy là nhất trí!', out: 'Cuộc họp… kết thúc.', moves: ['shout', 'heal'], every: 8 },
    open: ['Phòng Họp Vô Tận. Cuộc họp ở đây bắt đầu từ năm ngoái và chưa ai được về.', 'Họp xong thì họp rút kinh nghiệm về cuộc họp. Rồi họp tiếp.', 'Tớ buồn ngủ quá…', 'Họp mãi thế này thì ai nảy bóng?!', 'Trên bảng: “Mục 1: bàn xem có nên họp không.”'],
    reply: 'Tớ xin phép… nảy ra ngoài.', hint: 'Hắn quát cho bóng văng đi rồi tự hồi sức. Gom bóng lại, đánh liên tục.', win: ['CẠCH!', 'Máy chiếu tắt. Cả phòng họp vỗ tay, lần đầu tiên thật lòng.'] });
  chapter({ id: 'depot', name: 'Kho Tự Động', court: ['#2f3640', '#f6c445', [['dash', { x: 110, col: 'rgba(246,196,69,.35)', w: 4 }], ['dash', { x: 310, col: 'rgba(246,196,69,.35)', w: 4 }], ['blocks', { seed: 27, cols: ['rgba(217,160,91,.16)', 'rgba(255,248,234,.05)'] }]], 'rgba(246,196,69,.5)'], hello: 'Bíp. Bíp. Tránh. Đường.',
    boss: { name: 'Xe Nâng Tự Lái', look: { body: '#f6c445', trim: '#2d3748', shape: 'box', hat: 'helmet', eye: 'dot', num: 'BÍP', numCol: '#fff8ea' }, in: 'Bíp. Hàng không mã vạch. Xếp vào kệ “đồ bỏ”. Bíp.', out: 'Bíp… hết pin.', moves: ['block', 'shout'], every: 7, sway: 44 },
    open: ['Kho Tự Động. Kệ cao chọc trời, xe nâng chạy không người lái, cũng không cần phanh.', 'Bíp. Vật cản phía trước. Bíp. Không giảm tốc. Bíp.', 'Nó không dừng kìa!', 'Máy nhanh thật, nhưng nhanh để tới đâu mới được chứ?', 'Cả kho chỉ có lũ bóng là không dán mã vạch.'],
    reply: 'Mã của tớ là số 1.', hint: 'Nó chạy qua chạy lại rất nhanh, vừa thủ vừa quát. Đón đầu mà đánh.', win: ['KÍT!', 'Chiếc xe nâng đỗ lại, lần đầu tiên bật đèn xin lỗi.'] });
  chapter({ id: 'server', name: 'Phòng Máy Chủ', court: ['#12343b', '#39e58c', [['grid', { d: 30, col: 'rgba(62,230,193,.09)' }], ['glyph', { t: '%', al: 0.07, at: [[110, 230, 70], [310, 430, 54]] }]], 'rgba(62,230,193,.5)'], hello: 'Bạn đang vội? Giá tăng 30%.',
    boss: { name: 'Thuật Toán Giá', look: { body: '#232b78', trim: '#3ee6c1', shape: 'box', hat: 'antenna', eye: 'dot', num: '+30%' }, in: 'Đang tính… Ngươi cần thắng. Vậy giá chiến thắng: tất cả!', out: 'Lỗi… giá bằng không.', moves: ['block', 'heal', 'shout'], every: 7 },
    open: ['Phòng Máy Chủ. Một cỗ máy ngồi tính xem mỗi người chịu trả nhiều nhất là bao nhiêu.', 'Trời mưa, ô lên giá. Em khát, nước lên giá. Em nhìn: lên giá.', 'Tớ nhắm mắt lại nhé?', 'Cùng một món mà mỗi người một giá thì đâu còn là giá!', 'Nó đang tính xem Bi sợ mất cái gì nhất.'],
    reply: 'Sân bóng thì không bán.', hint: 'Nó thủ, hồi sức rồi quát, xoay vòng rất đều. Giữ nhịp, đừng để bóng rơi.', win: ['TÍT!', 'Màn hình hiện một dòng: “Giá như nhau cho mọi người.”'] });
  chapter({ id: 'core', name: 'Lõi Nhà Máy', court: ['#8a2a6a', '#ffd1e8', [['rings', { x: 210, y: 330, r0: 24, r1: 300, d: 28, col: 'rgba(255,209,232,.1)' }], ['rays', { x: 210, y: 330, n: 8, a0: 0.2, span: 6.28, col: 'rgba(16,21,74,.1)' }]]], hello: 'Mục tiêu: nhiều hơn. Luôn luôn.',
    boss: { name: 'Bộ Não Tối Ưu', look: { body: '#ff6fae', trim: '#5a2a82', shape: 'round', hat: 'gear', eye: 'glasses', num: 'MAX', numCol: '#fff8ea' }, in: 'Đủ là gì? Không có trong dữ liệu. Tiếp tục tối ưu!', out: 'Đã học… từ mới: “đủ”.', moves: ['shout', 'block', 'heal'], every: 6 },
    open: ['Lõi Nhà Máy. Một bộ não khổng lồ được giao đúng một việc: làm con số to lên. Mãi mãi.', 'Lệnh: tối đa lợi nhuận. Rừng, băng, mây: đều là nguyên liệu.', 'Ai ra lệnh cho nó ạ?', 'To lên để làm gì? Chính nó cũng không biết!', 'Mười màn cuối của Phần 8.'],
    reply: 'Để tớ dạy cậu một từ: đủ.', hint: 'Trùm cuối Phần 8: đủ cả ba chiêu và ra chiêu rất nhanh. Giữ bóng trên sân.', win: ['TẮT!', 'Bộ não học được chữ “đủ”. Băng chuyền chậm dần rồi dừng hẳn.'],
    home: ['!NHÀ MÁY', 'nghỉ cuối tuần', 'máy cũng cần nghỉ'], next: 'Trước khi ngủ, bộ não kịp nói: lệnh không phải của nó. Lệnh gửi xuống từ trên quỹ đạo…' });

  /* ====================== part nine: space ======================
     The owners have moved to orbit: the earth, they say, is used up. Up there the same trades go on with more room:
     tickets, rooms with a view, plots, mines; and at the far edge, the thing that all lost money falls into. */
  chapter({ id: 'pad', name: 'Bãi Phóng', court: ['#2a3a6e', '#ff8a5d', [['rings', { x: 210, y: 330, r0: 40, r1: 200, d: 52 }], ['dash', { w: 4 }]]],
    boss: { name: 'Ông Chủ Tên Lửa', look: { body: '#e53e3e', trim: '#f7fafc', shape: 'tall', hat: 'cone', eye: 'big', num: 'LÊN' }, in: 'Mười, chín, tám… Ai không có vé thì ở lại mà hít khói!', out: 'Huỷ… huỷ phóng.', moves: ['block', 'shout'], every: 8 },
    open: ['Phần 9. Lệnh cho nhà máy gửi xuống từ quỹ đạo. Muốn lên đó thì phải qua bãi phóng.', 'Trái Đất hỏng rồi thì ta dọn đi. Vé chỉ bán cho người mua nổi.', 'Thế còn bọn tớ?', 'Làm hỏng rồi bỏ đi à? Ở lại mà dọn chứ!', 'Bóng không có vé. Nhưng bóng nảy cao lắm.'],
    reply: 'Bọn tớ nảy lên, khỏi cần vé.', hint: 'Hắn dựng tháp chắn rồi quát. Phá chắn, gom bóng lại, đánh tiếp.', win: ['VÚT!', 'Tên lửa cất cánh, và ghế nào cũng có một quả bóng ngồi chễm chệ.'] });
  chapter({ id: 'hotel', name: 'Khách Sạn Quỹ Đạo', court: ['#3a2f6b', '#faf089', [['rings', { x: 210, y: 330, r0: 90, r1: 130, d: 14, col: 'rgba(183,148,244,.3)' }], ['dots', { n: 46, r: 1.8, seed: 71, col: 'rgba(255,255,255,.45)' }]]], hello: 'Phòng ngắm Trái Đất: giá gấp đôi.',
    boss: { name: 'Quản Lý Lơ Lửng', look: { body: '#b794f4', trim: '#faf089', shape: 'round', hat: 'ring', eye: 'sleepy', num: 'VIP' }, in: 'Quý khách trôi vào khu hạng nhất rồi. Phụ thu lơ lửng!', out: 'Trả phòng… miễn phí.', moves: ['heal', 'block'], every: 8, sway: 40 },
    open: ['Khách Sạn Quỹ Đạo. Ở đây không có trọng lực, chỉ có hoá đơn là nặng.', 'Phòng không cửa sổ: rẻ. Muốn nhìn về nhà thì trả thêm.', 'Tớ nảy mà không rơi!', 'Trái Đất là nhà của mọi người, sao ngắm lại mất tiền?!', 'Không trọng lực: bóng bay mãi không chịu xuống.'],
    reply: 'Tớ chỉ trôi ngang qua thôi.', hint: 'Hắn trôi qua trôi lại, vừa hồi sức vừa thủ. Nhắm lúc hắn hạ rào mà dồn.', win: ['BOONG!', 'Mọi tấm rèm kéo lên. Từ phòng nào cũng thấy Trái Đất, xanh và tròn.'] });
  chapter({ id: 'moon', name: 'Mặt Trăng Phân Lô', court: ['#5f6672', '#2b6cb0', [['grid', { d: 60, col: 'rgba(255,62,127,.16)' }], ['rings', { x: 120, y: 240, r0: 14, r1: 40, d: 12, col: 'rgba(16,21,74,.16)' }], ['rings', { x: 310, y: 450, r0: 14, r1: 52, d: 12, col: 'rgba(16,21,74,.16)' }]]], hello: 'Lô góc, hai mặt hố! Chốt không?',
    boss: { name: 'Cò Đất Mặt Trăng', look: { body: '#cbd5e0', trim: '#2b6cb0', shape: 'round', hat: 'antenna', eye: 'big', num: 'LÔ', numCol: '#fff8ea' }, in: 'Mua đi! Mai là hết lô! Mốt là hết mặt trăng!', out: 'Vỡ… vỡ quy hoạch rồi.', moves: ['shout', 'heal', 'block'], every: 7, sway: 30 },
    open: ['Mặt Trăng Phân Lô. Cả mặt trăng đã bị cắm cọc chia ô, lô nào cũng treo biển “đã bán”.', 'Lô này nhìn về Trái Đất, sổ đỏ trao tay. À, sổ thì… đang chờ.', 'Giọng này quen quen…', 'Hồi trước hô tiền ảo “lên mặt trăng”, giờ bán luôn mặt trăng!', 'Hoá ra là anh em họ của Tay Buôn Tiền Ảo.'],
    reply: 'Mặt trăng là của trời.', hint: 'Hắn quát liên hồi, hồi sức rồi thủ. Đánh vào lúc hắn vừa quát xong.', win: ['BỤP!', 'Cọc nhổ sạch. Mặt trăng lại tròn, không còn đường kẻ ô.'] });
  chapter({ id: 'belt', name: 'Vành Đai Thiên Thạch', court: ['#3b2f2a', '#ffd54f', [['dots', { n: 26, r: 9, seed: 81, col: 'rgba(141,110,99,.4)' }], ['dots', { n: 40, r: 1.6, seed: 82, col: 'rgba(255,255,255,.4)' }]], 'rgba(255,213,79,.45)'], hello: 'Hòn đá này của ta. Hòn kia cũng thế.',
    boss: { name: 'Thợ Mỏ Thiên Thạch', look: { body: '#8d6e63', trim: '#ffd54f', shape: 'box', hat: 'helmet', eye: 'angry', num: 'ĐÁ' }, in: 'Ta đào xong vành đai này thì đào sang cái khác. Tránh ra!', out: 'Gãy… gãy mũi khoan rồi.', moves: ['block', 'shout', 'heal'], every: 7 },
    open: ['Vành Đai Thiên Thạch. Trái Đất đào hết rồi thì người ta lên đây đào tiếp.', 'Một hòn đá ở đây đáng giá cả một nước. Ta có một triệu hòn.', 'Lại đào nữa ạ?', 'Dưới mỏ đã có cái máy đào mãi không đủ. Trên này cũng thế!', 'Đá bay tứ phía. Sân bóng nào mà chẳng có vật cản.'],
    reply: 'Đá để nảy, không phải để đào.', hint: 'Lão thủ rất dày, quát rồi hồi sức. Kiên nhẫn phá thủ rồi mới dồn.', win: ['CỐP!', 'Mũi khoan gãy. Những hòn đá lại trôi yên lành quanh mặt trời.'] });
  chapter({ id: 'hole', name: 'Rìa Hố Đen', court: ['#2a1650', '#7c5cff', [['rings', { x: 210, y: 330, r0: 20, r1: 320, d: 24, col: 'rgba(124,92,255,.16)' }], ['dots', { n: 30, r: 2.2, seed: 91, col: 'rgba(255,201,40,.5)' }]], 'rgba(124,92,255,.6)'], hello: 'Lại gần đây. Gần nữa.',
    boss: { name: 'Hố Đen Nuốt Tiền', look: { body: '#05061c', trim: '#7c5cff', shape: 'round', hat: 'ring', eye: 'big', num: 'NUỐT', numCol: '#fff8ea' }, in: 'Vào đây thì đến ánh sáng cũng không ra được, nói gì tiền!', out: 'Ợ… trả lại hết.', moves: ['block', 'shout', 'heal'], every: 6 },
    open: ['Rìa Hố Đen. Mọi món tiền thất lạc xưa nay, tiền phạt, tiền phí, tiền lãi, đều trôi về đây.', 'Ta không cần tiêu. Ta chỉ nuốt. Càng nuốt ta càng nặng.', 'Tớ bị hút kìa!', 'Tiền của bao nhiêu xóm nằm cả trong bụng nó!', 'Mười màn cuối của Phần 9.'],
    reply: 'Bóng thì nảy ra được.', hint: 'Trùm cuối Phần 9: thủ, quát, hồi sức, và rất lì. Dồn quả bóng to nhất vào nó.', win: ['ỢỢỢ!', 'Hố đen ợ một cái. Tiền thất lạc của nghìn năm bay ra như sao băng.'],
    home: ['!TIỀN THẤT LẠC', 'đã tìm thấy', 'ai mất thì nhận'], next: 'Giữa đám tiền bay ra có một tấm khuôn in còn ấm. Hoá ra mọi đồng tiền đều từ một nơi mà ra…' });

  /* ====================== part ten: the mint ======================
     Where all of it comes from. A billion, a thousand billion, a million billion: all of it was printed here, by the
     society that put the sign up on the court on the first day. And in the last room, a mirror. */
  chapter({ id: 'mintgate', name: 'Cổng Xưởng In', court: ['#2f4858', '#f6ae2d', [['rings', { x: 210, y: 330, r0: 60, r1: 170, d: 36 }], ['rays', { x: 210, y: 330, n: 6, a0: 0, span: 6.28, col: 'rgba(255,248,234,.05)' }]]],
    boss: { name: 'Đội Trưởng Giữ Két', look: { body: '#2f4858', trim: '#f6ae2d', shape: 'box', hat: 'cap', eye: 'angry', num: 'CẤM' }, in: 'Giấy phép đâu? Dấu đâu? Không có thì quay về kiếm tiếp!', out: 'Mời… mời vào.', moves: ['block', 'heal'], every: 7 },
    open: ['Phần 10. Tấm khuôn dẫn lũ bóng tới Xưởng In Tiền, nơi mọi đồng tiền ra đời.', 'Khu vực cấm. Ở đây tiền được in, không phải được kiếm.', 'In bao nhiêu cũng được ạ?', 'Vậy ra một tỷ, nghìn tỷ, triệu tỷ… đều in ra từ đây!', 'Bao nhiêu chặng đường, hoá ra để về tới cái cổng này.'],
    reply: 'Giấy phép của tớ là số 1.', hint: 'Hắn dựng rào chắn rồi tự hồi sức. Phá rào trước, đánh dồn sau.', win: ['XOẢNG!', 'Chùm chìa khoá rơi xuống. Cánh cổng dày ba thước mở ra.'] });
  chapter({ id: 'engrave', name: 'Phòng Khắc', court: ['#6b5a3a', '#ffe8d6', [['rings', { x: 120, y: 230, r0: 30, r1: 70, d: 16, col: 'rgba(255,201,40,.18)' }], ['rings', { x: 300, y: 440, r0: 30, r1: 86, d: 16, col: 'rgba(255,201,40,.18)' }], ['lines', { d: 44, col: 'rgba(16,21,74,.1)' }]]], hello: 'Mặt ai đẹp thì được lên tiền.',
    boss: { name: 'Thợ Khắc Mặt Tiền', look: { body: '#6b705c', trim: '#ffe8d6', shape: 'tall', hat: 'visor', eye: 'glasses', num: 'KHẮC' }, in: 'Đứng yên! Để ta khắc ngươi lên đồng một xu. Mệnh giá bé nhất!', out: 'Khuôn… vỡ khuôn rồi.', moves: ['shout', 'block'], every: 7, sway: 24 },
    open: ['Phòng Khắc. Ở đây người ta quyết định mặt ai được in lên tờ tiền, và mặt ai thì không.', 'Tờ này in mặt ta. Tờ kia cũng mặt ta. Đẹp thì in nhiều.', 'In mặt tớ được không?', 'Tiền của mọi người mà chỉ in mặt một người!', 'Trên bàn khắc có một tấm khuôn tròn, còn để trống.'],
    reply: 'Tớ tròn sẵn, khỏi khắc.', hint: 'Lão quát cho bóng văng đi rồi dựng rào. Gom bóng lại, phá rào, đánh tiếp.', win: ['CỐC!', 'Tấm khuôn trống giờ có hình một quả bóng đang cười.'] });
  chapter({ id: 'zeros', name: 'Dây Chuyền Số Không', court: ['#8a3a4a', '#f4f1de', [['glyph', { t: '0', al: 0.07, at: [[70, 150, 60], [210, 260, 80], [350, 150, 60], [110, 430, 70], [310, 470, 70]] }], ['lines', { d: 60, y0: 46 }]]], hello: 'Thêm một số không nữa là xong!',
    boss: { name: 'Ông Thêm Số Không', look: { body: '#f4f1de', trim: '#e07a5f', shape: 'round', hat: 'tophat', eye: 'big', num: '000', numCol: '#fff8ea' }, in: 'Thêm số không! Thêm nữa! Con số to thì ai mà chẳng thích!', out: 'Về… về không tròn trĩnh.', moves: ['heal', 'shout', 'block'], every: 6, sway: 30 },
    open: ['Dây Chuyền Số Không. Thiếu tiền à? Ở đây người ta chỉ việc in thêm một con số 0.', 'Một tỷ hoá mười tỷ, dễ ợt. Mỗi tội bánh mì cũng đắt gấp mười.', 'Thế thì có giàu hơn đâu?', 'Vua Lạm Phát ngày xưa hoá ra là học trò của ông này!', 'Số không thì in bao nhiêu cũng có. Bánh mì thì không.'],
    reply: 'Số to là do nảy, không do in.', hint: 'Hắn hồi sức rất nhanh, quát rồi thủ. Đánh dồn dập, đừng ngắt quãng.', win: ['XẸP!', 'Dây chuyền dừng. Những con số 0 thừa rụng xuống như lá.'] });
  chapter({ id: 'club', name: 'Hội Giữ Tiền', court: ['#3c096c', '#ffd700', [['diamonds', { d: 60, col: 'rgba(255,215,0,.12)' }], ['blocks', { seed: 33, cols: ['rgba(181,23,158,.2)', 'rgba(16,21,74,.16)'] }]], 'rgba(255,215,0,.5)'], hello: 'Tấm bảng ở Phố Rổ? Ta cắm đấy.',
    boss: { name: 'Chủ Tịch Hội Giữ Tiền', look: { body: '#5a189a', trim: '#ffd700', shape: 'tall', hat: 'tophat', eye: 'sleepy', num: 'HỘI' }, in: 'Ta giữ tiền của cả thế giới. Giữ thôi, không để làm gì cả!', out: 'Hội… giải tán.', moves: ['block', 'heal', 'shout'], every: 6 },
    open: ['Hội Giữ Tiền. Cái tên từng ký dưới tấm bảng “Sân này sắp bán” ở Phố Rổ, ngày đầu tiên.', 'Một cái sân bé tí. Ta mua cho vui, để xem các ngươi chạy.', 'Là ông ta đấy!', 'Từ Phố Rổ tới tận đây, hoá ra đều do một tay ông!', 'Hội có đúng một hội viên. Ghế nào cũng của hắn.'],
    reply: 'Sân bóng không phải trò đùa.', hint: 'Hắn có đủ ba chiêu và ra chiêu rất nhanh. Thả hết bóng lên sân, đừng để rơi.', win: ['RẦM!', 'Tấm bảng “Hội Giữ Tiền” rơi xuống. Sau lưng nó là một cánh cửa bằng vàng.'] });
  chapter({ id: 'mirror', name: 'Phòng Gương Vàng', court: ['#8a6508', '#fff3b0', [['rays', { x: 210, y: 330, n: 16, a0: 0, span: 6.28, col: 'rgba(255,243,176,.09)' }], ['rings', { x: 210, y: 330, r0: 36, r1: 120, d: 28, col: 'rgba(16,21,74,.14)' }]], 'rgba(255,243,176,.55)'], hello: 'Vào đi, Bi. Ta chờ ngươi từ màn 1.',
    boss: { name: 'Lòng Tham', look: { body: '#f5c518', trim: '#fff3b0', shape: 'round', hat: 'crown', eye: 'big', num: '1' }, in: 'Một tỷ, nghìn tỷ, rồi tỷ tỷ. Ngươi có bao giờ thấy đủ đâu?', out: 'Vậy ra… đủ là thế này.', moves: ['shout', 'block', 'heal'], every: 5, sway: 26 },
    open: ['Phòng Gương Vàng. Căn phòng cuối cùng chỉ có một tấm gương, và trong gương là một quả bóng vàng.', 'Ta là ngươi đấy, Bi. Cái phần lúc nào cũng muốn thêm nữa.', 'Nó giống Bi quá…', 'Tớ nảy vì cái sân của xóm, không phải vì con số!', 'Mười màn cuối cùng của cả truyện.'],
    reply: 'Có chứ. Hôm nay là đủ.', hint: 'Trùm cuối cùng: nó chính là bạn, với đủ ba chiêu. Dồn tất cả những gì bạn có.', win: ['CHOANG!', 'Tấm gương vỡ. Trong mỗi mảnh là một quả bóng nhỏ, mang số 1.'],
    bg3: ['mirror', { broken: true }], home: ['!XƯỞNG IN TIỀN', 'đóng máy', 'in thế là đủ rồi'], next: 'Bi nhặt tấm khuôn hình quả bóng lên. Đường về Phố Rổ, lần này, toàn là xuống dốc…' });

  build();
  /* the tenth chapter was the last one there was; it is not any more */
  STORY_PAGES.o10.btn = 'NHẬN THƯỞNG'; delete STORY_PAGES.tbc10;
  STORY.chapters = CHAPTERS.length;
  /* the page between what is written and what is not yet */
  const lastK = STORY.chapters;
  if (lastK < STORY.planned) {
    STORY_PAGES['o' + lastK].btn = 'TIẾP';
    pages('tbc' + lastK, 'CÒN TIẾP', 'XEM KẾT QUẢ', [
      { bg: ['dark'], it: [['fn', (c) => { c.fillStyle = 'rgba(255,248,234,.16)'; for (const q of [[70, 52, 26], [118, 44, 34], [170, 54, 24], [250, 84, 30], [300, 74, 38], [346, 88, 22]]) { circ(c, q[0], q[1], q[2]); c.fill(); } c.fillStyle = 'rgba(255,201,40,.5)'; for (const x of [276, 296, 316]) c.fillRect(x, 40, 9, 22); }],
        ['cap', 'Trên cao, giữa những đám mây, có một thành phố chưa bao giờ chạm đất…']] },
      { bg: ['flat', { col: '#2b44e0', at: [186, 104] }], it: [['bi', 186, 112, 27, 'happy', { crown: true }], ['sfx', 'CÒN TIẾP', 186, 26, 28, -0.04], ['capb', 'Phần ' + (Math.ceil(lastK / 5) + 1) + ' đang được viết. Lượt chơi của bạn được giữ nguyên để chơi tiếp.']] },
    ]);
  } else {
    /* all of it is written: the last boss's page leads into the last page of all */
    STORY_PAGES['o' + lastK].btn = 'TIẾP';
    pages('end', 'HẾT TRUYỆN', 'XEM KẾT QUẢ', [
      { bg: ['street', { dawn: true }], it: [['sign', 288, 88, 150, 72, ['!SÂN PHỐ RỔ', 'của cả xóm', 'vào chơi tự do'], 0.03, '#fff8ea'], ['bi', 66, 107, 25, 'happy', { arms: 'up' }], kid2(122, 'cheer'), kid4(168, 'cheer'),
        ['cap', 'Phố Rổ. Cái sân vẫn bé tí như ngày nào, chỉ khác là không ai bán được nó nữa.']] },
      { bg: ['street', { dawn: true }], it: [['hoop', 334, 136, -1], ['bi', 92, 110, 25, 'happy', { look: 1 }], kid2(170, 'think', { look: -1 }),
        ['say', 184, 8, 150, 'Thế còn cả núi tiền kia thì sao?', 178, 100], ['say', 12, 20, 150, 'Tiền để nảy, không phải để giữ.', 96, 84]] },
      { bg: ['flat', { col: '#2b44e0', at: [186, 104] }], it: [['bi', 186, 92, 24, 'cheer', { arms: 'up', crown: true }], ['sfx', 'HẾT', 186, 20, 28, -0.05],
        ['capb', '…mà chưa hết đâu: chế độ Vô tận vẫn đang chờ kỷ lục của bạn.']] },
    ]);
  }
})();
