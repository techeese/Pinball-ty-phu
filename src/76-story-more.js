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
   Every name and character is made up: no real person, team or brand. */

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

/* ---------- three more hats ---------- */
const HAT_MORE = {
  /* an admiral's three-cornered hat */
  tricorn(c, r, top, lk) { c.beginPath(); c.moveTo(-r * 0.86, top + 10); c.quadraticCurveTo(-r * 0.5, top - r * 0.5, 0, top - r * 0.34); c.quadraticCurveTo(r * 0.5, top - r * 0.5, r * 0.86, top + 10); c.quadraticCurveTo(0, top - 2, -r * 0.86, top + 10); c.closePath(); c.fillStyle = INK; c.fill(); c.stroke(); c.strokeStyle = lk.trim; c.lineWidth = 3; c.beginPath(); c.moveTo(-r * 0.7, top + 5); c.quadraticCurveTo(0, top - 8, r * 0.7, top + 5); c.stroke(); c.strokeStyle = INK; c.lineWidth = 2.5; },
  /* a stepped pyramid for a head */
  peak(c, r, top, lk) { c.beginPath(); c.moveTo(-r * 0.7, top + 8); c.lineTo(0, top - r * 0.62); c.lineTo(r * 0.7, top + 8); c.closePath(); c.fillStyle = lk.trim; c.fill(); c.stroke(); c.lineWidth = 1.5; for (let i = 1; i < 3; i++) { const y = top + 8 - i * r * 0.22, w = r * 0.7 * (1 - i * 0.32); c.beginPath(); c.moveTo(-w, y); c.lineTo(w, y); c.stroke(); } c.lineWidth = 2.5; },
  /* half a cog */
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
  }
})();
