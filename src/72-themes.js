/* ===================== courts: one look for each chapter of the story =====================
   The table itself never changes shape; what changes is the paint. Each look is a floor colour with its darker zones and
   lighter centre circle, the colour of the painted lines, the aprons under the slopes, and a pattern laid faintly on the
   floor (faint, so that nothing on the table is harder to read). The story plays chapter k on look k; the endless mode
   and the joy mode move on to the next look every ten levels and come round again after the fifth. */
const THEMES = [
  { id: 'street', name: 'Phố Rổ', floor: '#2b44e0', dark: '#2238c6', light: '#3d58f2', line: 'rgba(255,248,234,.4)', apron: '#ff3e7f', stripe: 'rgba(16,21,74,.15)', deco: null },
  { id: 'office', name: 'Sở Thuế', floor: '#6a3fd0', dark: '#5731b8', light: '#8156e6', line: 'rgba(255,248,234,.4)', apron: '#1fae82', stripe: 'rgba(16,21,74,.16)',
    /* a ledger: ruled lines, a red margin, a rubber stamp */
    deco(c) {
      c.strokeStyle = 'rgba(255,248,234,.09)'; c.lineWidth = 1.5;
      for (let y = 40; y < FH; y += 26) { c.beginPath(); c.moveTo(0, y); c.lineTo(FW, y); c.stroke(); }
      c.strokeStyle = 'rgba(255,62,127,.3)'; c.lineWidth = 2; c.beginPath(); c.moveTo(62, 0); c.lineTo(62, FH); c.stroke();
      c.save(); c.translate(322, 470); c.rotate(-0.3); c.globalAlpha = 0.24;
      c.strokeStyle = '#ff3e7f'; c.lineWidth = 4; circ(c, 0, 0, 44); c.stroke(); c.lineWidth = 2; circ(c, 0, 0, 36); c.stroke();
      txt(c, 'ĐÃ THU', 0, -3, 15, '#ff3e7f', null, 0, FD, 400); txt(c, '%', 0, 16, 13, '#ff3e7f', null, 0, FD, 400);
      c.restore();
      c.globalAlpha = 0.08; txt(c, '%', 96, 250, 74, PAPER, null, 0, FD, 400); txt(c, '%', 330, 150, 54, PAPER, null, 0, FD, 400); c.globalAlpha = 1;
    } },
  { id: 'floor', name: 'Sàn Chứng Khoán', floor: '#0f7a5c', dark: '#0a664b', light: '#17946f', line: 'rgba(255,248,234,.36)', apron: '#e8404f', stripe: 'rgba(16,21,74,.18)',
    /* the big board: a grid, a row of candles and the line that joins them */
    deco(c) {
      c.strokeStyle = 'rgba(255,248,234,.06)'; c.lineWidth = 1;
      for (let x = 30; x < FW; x += 40) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, FH); c.stroke(); }
      for (let y = 30; y < FH; y += 40) { c.beginPath(); c.moveTo(0, y); c.lineTo(FW, y); c.stroke(); }
      const ys = [470, 440, 455, 410, 428, 380, 396, 350, 372, 330, 300, 322, 270];
      c.globalAlpha = 0.22;
      for (let i = 0; i < ys.length - 1; i++) {
        const x = 34 + i * 31, a = ys[i], b = ys[i + 1], up = b < a;
        c.strokeStyle = c.fillStyle = up ? '#7dffb0' : '#ff5a6e'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(x, Math.min(a, b) - 12); c.lineTo(x, Math.max(a, b) + 12); c.stroke();
        c.fillRect(x - 7, Math.min(a, b), 14, Math.max(6, Math.abs(a - b)));
      }
      c.globalAlpha = 0.2; c.strokeStyle = PAPER; c.lineWidth = 2.5; c.lineJoin = 'round'; c.beginPath();
      for (let i = 0; i < ys.length; i++) { const x = 34 + i * 31 - 15; if (i) c.lineTo(x, ys[i]); else c.moveTo(x, ys[i]); }
      c.stroke(); c.globalAlpha = 1;
    } },
  { id: 'alley', name: 'Ngõ Cầm Đồ', floor: '#93265a', dark: '#7b1c4a', light: '#b03a72', line: 'rgba(255,201,40,.45)', apron: '#232b78', stripe: 'rgba(255,201,40,.2)',
    /* a brick wall by night, and the glow of three lanterns */
    deco(c) {
      c.strokeStyle = 'rgba(16,21,74,.2)'; c.lineWidth = 1.5;
      for (let r = 0, y = 18; y < FH; y += 24, r++) {
        c.beginPath(); c.moveTo(0, y); c.lineTo(FW, y); c.stroke();
        for (let x = (r % 2) * 24 + 6; x < FW; x += 48) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 24); c.stroke(); }
      }
      for (const p of [[88, 210, 86], [330, 130, 72], [300, 430, 96]]) {
        const g = c.createRadialGradient(p[0], p[1], 4, p[0], p[1], p[2]);
        g.addColorStop(0, 'rgba(255,201,40,.3)'); g.addColorStop(1, 'rgba(255,201,40,0)');
        c.fillStyle = g; c.fillRect(p[0] - p[2], p[1] - p[2], p[2] * 2, p[2] * 2);
      }
    } },
  { id: 'palace', name: 'Cung điện Lạm Phát', floor: '#3b3f6b', dark: '#2f3258', light: '#4b5086', line: 'rgba(255,201,40,.5)', apron: '#f2b400', stripe: 'rgba(16,21,74,.2)',
    /* a marble hall: tiles laid cornerwise, and the crown in the middle of the floor */
    deco(c) {
      c.strokeStyle = 'rgba(255,201,40,.1)'; c.lineWidth = 1.5;
      for (let k = -FH; k < FW + FH; k += 46) {
        c.beginPath(); c.moveTo(k, 0); c.lineTo(k + FH, FH); c.stroke();
        c.beginPath(); c.moveTo(k, 0); c.lineTo(k - FH, FH); c.stroke();
      }
      c.save(); c.translate(FW / 2, 338); c.globalAlpha = 0.26; c.fillStyle = SUN;
      c.beginPath(); c.moveTo(-44, 26); c.lineTo(-50, -22); c.lineTo(-24, 2); c.lineTo(0, -34); c.lineTo(24, 2); c.lineTo(50, -22); c.lineTo(44, 26); c.closePath(); c.fill();
      c.fillRect(-44, 32, 88, 8);
      c.restore();
    } },
];
/* which look the table wears now */
function themeIx() {
  if (!run || S.demo || arena()) return 0;
  if (S.themePick !== undefined && S.themePick !== null) return S.themePick % THEMES.length;
  return Math.floor((Math.max(1, run.level) - 1) / 10) % THEMES.length;
}
function theme() { return THEMES[themeIx()]; }
/* ---------- the looks of the story's second part: the big city ---------- */
THEMES.push(
  { id: 'site', name: 'Công Trường Tháp Vàng', floor: '#3f5a78', dark: '#34495f', light: '#527195', line: 'rgba(255,248,234,.42)', apron: '#f2b400', stripe: 'rgba(16,21,74,.5)',
    /* a blueprint: squared paper, a tower drawn in outline, the arm of a crane */
    deco(c) {
      c.strokeStyle = 'rgba(140,220,255,.1)'; c.lineWidth = 1;
      for (let x = 10; x < FW; x += 20) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, FH); c.stroke(); }
      for (let y = 10; y < FH; y += 20) { c.beginPath(); c.moveTo(0, y); c.lineTo(FW, y); c.stroke(); }
      c.strokeStyle = 'rgba(140,220,255,.24)'; c.lineWidth = 2;
      c.strokeRect(286, 232, 70, 250);
      for (let y = 262; y < 482; y += 30) { c.beginPath(); c.moveTo(286, y); c.lineTo(356, y); c.stroke(); }
      c.beginPath(); c.moveTo(72, 500); c.lineTo(72, 190); c.lineTo(210, 190); c.moveTo(72, 190); c.lineTo(46, 216); c.moveTo(72, 190); c.lineTo(120, 232); c.moveTo(190, 190); c.lineTo(190, 236); c.stroke();
      c.strokeRect(180, 236, 20, 16);
    } },
  { id: 'neon', name: 'Phố Biển Hiệu', floor: '#262d86', dark: '#1d2370', light: '#343ca6', line: 'rgba(62,230,193,.55)', apron: '#ff3ea5', stripe: 'rgba(16,21,74,.25)',
    /* signs by night: tubes of light in three colours, and their glow */
    deco(c) {
      const tubes = [[40, 150, 96, 54, '#ff3ea5'], [286, 96, 92, 44, '#ffc928'], [250, 420, 120, 60, '#3ee6c1'], [46, 398, 84, 70, '#ffc928'], [300, 250, 70, 90, '#ff3ea5']];
      for (const q of tubes) {
        const g = c.createRadialGradient(q[0] + q[2] / 2, q[1] + q[3] / 2, 6, q[0] + q[2] / 2, q[1] + q[3] / 2, q[2]);
        g.addColorStop(0, q[4] + '33'); g.addColorStop(1, q[4] + '00');
        c.fillStyle = g; c.fillRect(q[0] - q[2] / 2, q[1] - q[2] / 2, q[2] * 2, q[3] + q[2]);
        c.globalAlpha = 0.34; c.strokeStyle = q[4]; c.lineWidth = 3; rr(c, q[0], q[1], q[2], q[3], 10); c.stroke(); c.globalAlpha = 1;
      }
    } },
  { id: 'casino', name: 'Sòng Bài Nổi', floor: '#5a2382', dark: '#4a1c6c', light: '#6f2f9e', line: 'rgba(255,201,40,.5)', apron: '#d63b3b', stripe: 'rgba(255,201,40,.28)',
    /* a gaming table: the four suits, and the ring of a wheel round the centre circle */
    deco(c) {
      const suits = ['♠', '♥', '♦', '♣'];
      c.globalAlpha = 0.13;
      for (let r = 0, y = 60; y < FH; y += 74, r++) for (let k = 0, x = 40 + (r % 2) * 42; x < FW; x += 84, k++) txt(c, suits[(r + k) % 4], x, y, 30, (r + k) % 2 ? '#ff7a8a' : PAPER, null, 0, FB, 800);
      c.globalAlpha = 0.3; c.strokeStyle = SUN; c.lineWidth = 2;
      circ(c, FW / 2, 332, 96); c.stroke();
      for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU; c.beginPath(); c.moveTo(FW / 2 + Math.cos(a) * 74, 332 + Math.sin(a) * 74); c.lineTo(FW / 2 + Math.cos(a) * 96, 332 + Math.sin(a) * 96); c.stroke(); }
      c.globalAlpha = 1;
    } },
  { id: 'bazaar', name: 'Chợ Tiền Ảo', floor: '#0e5a66', dark: '#0a4954', light: '#157383', line: 'rgba(166,226,46,.5)', apron: '#232b78', stripe: 'rgba(166,226,46,.3)',
    /* a circuit board, and the path of a rocket that goes up and comes down */
    deco(c) {
      const rng = mulberry32(99);
      c.strokeStyle = 'rgba(166,226,46,.16)'; c.fillStyle = 'rgba(166,226,46,.22)'; c.lineWidth = 2;
      for (let i = 0; i < 16; i++) {
        let x = 20 + Math.floor(rng() * 19) * 20, y = 30 + Math.floor(rng() * 28) * 20;
        c.beginPath(); c.moveTo(x, y);
        for (let k = 0; k < 3; k++) { if (k % 2) y += (rng() < 0.5 ? -1 : 1) * 40; else x += (rng() < 0.5 ? -1 : 1) * 60; c.lineTo(x, y); }
        c.stroke(); circ(c, x, y, 3.5); c.fill();
      }
      c.setLineDash([7, 8]); c.strokeStyle = 'rgba(255,248,234,.3)'; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(40, 520); c.quadraticCurveTo(190, -40, 372, 470); c.stroke(); c.setLineDash([]);
    } },
  { id: 'bank', name: 'Tháp Ngân Hàng', floor: '#7d2b22', dark: '#66221b', light: '#963a2e', line: 'rgba(255,201,40,.5)', apron: '#e8e2d0', stripe: 'rgba(16,21,74,.16)',
    /* dark marble with its veins, and the door of the vault let into the floor */
    deco(c) {
      c.strokeStyle = 'rgba(255,233,184,.11)'; c.lineWidth = 2;
      for (let k = 0; k < 7; k++) { c.beginPath(); c.moveTo(-20, 60 + k * 92); c.bezierCurveTo(110, 20 + k * 92, 230, 130 + k * 92, 440, 50 + k * 92); c.stroke(); }
      c.globalAlpha = 0.3; c.strokeStyle = SUN; c.lineWidth = 3;
      circ(c, FW / 2, 332, 60); c.stroke(); circ(c, FW / 2, 332, 22); c.stroke();
      for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; c.beginPath(); c.moveTo(FW / 2 + Math.cos(a) * 22, 332 + Math.sin(a) * 22); c.lineTo(FW / 2 + Math.cos(a) * 50, 332 + Math.sin(a) * 50); c.stroke(); circ(c, FW / 2 + Math.cos(a) * 60, 332 + Math.sin(a) * 60, 4); c.stroke(); }
      c.globalAlpha = 1;
    } },
);
