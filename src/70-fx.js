/* ===================== effects: particles, pop-up numbers, flying coins, shake ===================== */
const P = [], POP = [], FLY = [], BOLTS = [];
const MONEY_X = LW - 96, MONEY_Y = 17;
/* a bonus table's coins go to the vault bar instead */
const VAULT_X = LW / 2, VAULT_Y = 38;

function clearFx() { P.length = 0; POP.length = 0; FLY.length = 0; BOLTS.length = 0; S.shake = 0; S.flash = 0; }
function spark(x, y, col, n, sp, life) {
  if (!S.fxOn || P.length > 420) return;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * TAU, v = sp * (0.35 + Math.random() * 0.65);
    P.push({ k: 0, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * 0.2, t: 0, life: life * (0.6 + Math.random() * 0.6), s: 2.5 + Math.random() * 3.5, col, rot: Math.random() * TAU, sq: Math.random() < 0.5 });
  }
}
function ring(x, y, r0, r1, life, col, lw) {
  if (!S.fxOn) return;
  P.push({ k: 1, x, y, r0, r1, t: 0, life, col, lw });
}
function puff(x, y, col, s, life, vx, vy) {
  if (!S.fxOn || P.length > 420) return;
  P.push({ k: 3, x, y, vx: vx || 0, vy: vy || 0, t: 0, life, s, col });
}
function confetti(n) {
  if (!S.fxOn) return;
  if (REDUCE) n = Math.min(n, 14);
  const cols = [SUN, PUNCH, MINT, PAPER, CORAL];
  for (let i = 0; i < n; i++) {
    P.push({ k: 2, x: rnd(20, FW - 20), y: rnd(-70, 30), vx: rnd(-60, 60), vy: rnd(60, 230), t: 0, life: rnd(1.6, 2.6), s: rnd(5, 9), col: pick(cols), rot: rnd(0, TAU), vr: rnd(-8, 8) });
  }
}
function popup(x, y, text, col, size, life, big) {
  if (!S.fxOn) return;
  if (POP.length > 44) POP.shift();
  POP.push({ x, y, text, col, size, life: life || 0.8, t: 0, big: !!big });
}
/* a damage number on the boss: it jumps out bigger than it ends, and drifts off to a side. w: 0 light, 1 heavy, 2 critical */
function hitNum(x, y, text, col, size, w) {
  if (!S.fxOn) return;
  if (POP.length > 44) POP.shift();
  POP.push({ x, y, text, col, size, life: w === 2 ? 1.05 : w ? 0.85 : 0.62, t: 0, big: w > 0, hit: 1 + w, vx: rnd(-34, 34) });
}
/* a small ball thrown from the tray at the boss: a streak of light with the ball at its head (the hit has already landed) */
function shotFx(x0, y0, x1, y1) {
  if (!S.fxOn || BOLTS.length > 12) return;
  BOLTS.push({ shot: 1, pts: [x0, y0, x1, y1], t: 0, life: 0.16 });
}
function bolt(x1, y1, x2, y2) {
  if (!S.fxOn) return;
  const pts = [x1, y1], n = 5;
  for (let i = 1; i < n; i++) { const u = i / n; pts.push(lerp(x1, x2, u) + rnd(-9, 9), lerp(y1, y2, u) + rnd(-9, 9)); }
  pts.push(x2, y2);
  BOLTS.push({ pts, t: 0, life: 0.22 });
}
/* coins leave the scoring spot and home in on the cash counter; x, y are field coordinates */
function coinsFx(x, y, amount, vault) {
  if (!S.fxOn) return;
  /* (a bonus table pays many times a second: a few coins each time are plenty) */
  const n = vault ? 3 : clamp(2 + Math.floor(Math.log10(amount + 1) * 2.2), 2, 12);
  for (let i = 0; i < n; i++) {
    if (FLY.length > 70) break;
    FLY.push({ t: -i * 0.035, dur: rnd(0.5, 0.8), x0: x + rnd(-10, 10), y0: y + HUD_H + rnd(-8, 8), cx: x + rnd(-70, 70), cy: y + HUD_H - rnd(30, 110), x: x, y: y + HUD_H,
      tx: vault ? VAULT_X + rnd(-60, 60) : MONEY_X, ty: vault ? VAULT_Y : MONEY_Y, vault: !!vault });
  }
}
/* joy mode has something hitting something several times a second, so each jolt is gentler there */
function shake(m) { if (!REDUCE && S.fxOn) S.shake = Math.max(S.shake, soft() ? m * 0.5 : m); }
function flash(col, a) { if (!REDUCE && S.fxOn) { S.flash = a; S.flashCol = col; } }
function slowmo(ts, dur) { if (REDUCE || S.sim) return; S.ts = ts; S.slowT = dur; }
function banner(a, b, dur) { if (S.sim) return; S.banner = { a, b, t: 0, dur }; }

/* trails that belong to a special ball */
function ballFx(b, dt) {
  /* Đấu Trùm, BỐC LỬA: every ball burns */
  if (run.feverT > 0 && arena() && Math.random() < dt * 34) puff(b.x + rnd(-6, 6), b.y + rnd(-6, 6), Math.random() < 0.5 ? '#ff3b30' : SUN, rnd(4, 7.5), 0.34, rnd(-20, 20), rnd(-80, -24));
  /* (a ball that carries several effects trails each of them, each a little less often) */
  const fx = b.type.indexOf('+') > 0 ? b.type.split('+') : null, n = fx ? fx.length : 1;
  if (fx) dt /= Math.sqrt(n);
  for (let i = 0; i < n; i++) switch (fx ? fx[i] : b.type) {
    case 'fire': if (Math.random() < dt * 40) puff(b.x + rnd(-5, 5), b.y + rnd(-5, 5), Math.random() < 0.5 ? '#ff3b30' : SUN, rnd(4, 7), 0.35, rnd(-20, 20), rnd(-70, -20)); break;
    case 'gold': if (Math.random() < dt * 14) puff(b.x + rnd(-11, 11), b.y + rnd(-11, 11), PAPER, rnd(2, 3.5), 0.4, 0, 0); break;
    case 'ghost': if (Math.random() < dt * 16) puff(b.x + rnd(-6, 6), b.y + rnd(-6, 6), 'rgba(255,255,255,.7)', rnd(4, 7), 0.5, 0, -20); break;
    case 'zap': if (Math.random() < dt * 10) spark(b.x, b.y, '#35e0ff', 1, 160, 0.25); break;
    case 'bomb': if (Math.random() < dt * 18) puff(b.x, b.y - b.r, CORAL, rnd(2, 3.5), 0.3, rnd(-30, 30), -60); break;
  }
}

/* how full the target bar is. Joy money grows like the balls do, a little for most of the level and nearly all of it at the
   end, so there the bar counts tenfold steps and fills at an even pace instead of sitting empty and then jumping */
function progOf(v) {
  if (!joy()) return Math.min(1, v / run.target);
  const u = unit(run.level);
  return clamp(Math.log(1 + v / u) / Math.log(1 + run.target / u), 0, 1);
}
function updateFx(dt) {
  for (let i = P.length - 1; i >= 0; i--) {
    const p = P[i];
    p.t += dt;
    if (p.t >= p.life) { P[i] = P[P.length - 1]; P.pop(); continue; }
    if (p.k === 0) { p.vy += 700 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += 8 * dt; }
    else if (p.k === 2) { p.vy += 240 * dt; p.vx *= 1 - 0.8 * dt; p.x += p.vx * dt + Math.sin(p.t * 6 + p.rot) * 0.6; p.y += p.vy * dt; p.rot += p.vr * dt; }
    else if (p.k === 3) { p.x += p.vx * dt; p.y += p.vy * dt; }
  }
  for (let i = POP.length - 1; i >= 0; i--) { const p = POP[i]; p.t += dt; if (p.t >= p.life) POP.splice(i, 1); }
  for (let i = BOLTS.length - 1; i >= 0; i--) { const b = BOLTS[i]; b.t += dt; if (b.t >= b.life) BOLTS.splice(i, 1); }
  for (let i = FLY.length - 1; i >= 0; i--) {
    const f = FLY[i];
    f.t += dt;
    if (f.t < 0) continue;
    const u = Math.min(1, f.t / f.dur), e = u * u * (3 - 2 * u), q = 1 - e;
    f.x = q * q * f.x0 + 2 * q * e * f.cx + e * e * f.tx;
    f.y = q * q * f.y0 + 2 * q * e * f.cy + e * e * f.ty;
    if (u >= 1) { FLY.splice(i, 1); if (!f.vault) S.moneyBump = 1; Sfx.coin(); }
  }
  if (S.shake > 0) {
    S.shx = (Math.random() * 2 - 1) * S.shake; S.shy = (Math.random() * 2 - 1) * S.shake;
    S.shake = Math.max(0, S.shake - dt * 30);
    if (S.shake === 0) { S.shx = 0; S.shy = 0; }
  }
  if (S.flash > 0) S.flash = Math.max(0, S.flash - dt * 2.4);
  if (S.moneyBump > 0) S.moneyBump = Math.max(0, S.moneyBump - dt * 5);
  if (S.buyShake > 0) S.buyShake = Math.max(0, S.buyShake - dt * 4);
  if (S.clockBump > 0) S.clockBump = Math.max(0, S.clockBump - dt * 4);
  if (run) {
    const dm = run.money - S.moneyShown;
    S.moneyShown = Math.abs(dm) < 0.5 ? run.money : S.moneyShown + dm * Math.min(1, dt * 10);
    const pf = run.target > 0 && isFinite(run.target) ? progOf(run.earned) : 0;
    S.progShown += (pf - S.progShown) * Math.min(1, dt * 8);
    /* and how far it would jump if the ball to watch went in now */
    const pv = pf > 0 || (lvl && lvl.leadPay > 0) ? (S.screen === 'play' && lvl && lvl.leadPay > 0 && isFinite(run.target) ? progOf(run.earned + lvl.leadPay) : pf) : 0;
    S.prevShown += (pv - S.prevShown) * Math.min(1, dt * 8);
  }
  /* the lit end of the boss's health bar: it waits a moment after a blow, then follows */
  if (S.hpBump > 0) S.hpBump = Math.max(0, S.hpBump - dt * 6);
  if (S.chipBump > 0) S.chipBump = Math.max(0, S.chipBump - dt * 2.5);
  if (S.hpHold > 0) S.hpHold -= dt;
  else S.hpGhost += (S.progShown - S.hpGhost) * Math.min(1, dt * 5);
  if (S.hpGhost > S.progShown) S.hpGhost = S.progShown;
  if (S.banner) { S.banner.t += dt; if (S.banner.t >= S.banner.dur) S.banner = null; }
  if (S.hint) { S.hint.t += dt; S.hint.hold -= dt; if (S.hint.hold <= -0.25) S.hint = null; }
}
