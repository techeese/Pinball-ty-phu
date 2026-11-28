/* ===================== audio: every sound is synthesised, no files ===================== */
const Sfx = (() => {
  let ac = null, out = null, nbuf = null, muted = false, quiet = null, kickT = -1e9, played = 0;
  let dense = false;
  const last = {};
  const VOL = 0.9;
  const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  /* two seconds of digital silence, built in memory */
  function silentWav() {
    const sr = 8000, n = sr * 2, buf = new ArrayBuffer(44 + n), v = new DataView(buf);
    const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVEfmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, sr, true); v.setUint32(28, sr, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true);
    w(36, 'data'); v.setUint32(40, n, true);
    new Uint8Array(buf, 44).fill(128);
    return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
  }
  /* iPhone and iPad treat Web Audio as "ambient" sound, which the ring/silent switch on the side mutes.
     Asking for the playback session, and keeping a silent <audio> element running for systems without that
     setting, makes the game play like music instead. Turned off again when the player mutes the game. */
  function route(on) {
    try { if (navigator.audioSession) navigator.audioSession.type = on ? 'playback' : 'auto'; } catch (e) { /* optional */ }
    if (!IOS) return;
    try {
      if (on) {
        if (!quiet) { quiet = new Audio(silentWav()); quiet.loop = true; quiet.setAttribute('playsinline', ''); }
        if (quiet.paused) { const p = quiet.play(); if (p && p.catch) p.catch(() => {}); }
      } else if (quiet && !quiet.paused) quiet.pause();
    } catch (e) { /* optional */ }
  }

  /* Call from a tap, click or key press: browsers only let sound start inside one. Safe to call every time. */
  function init() {
    try {
      if (!ac) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ac = new AC();
        const comp = ac.createDynamicsCompressor();
        comp.threshold.value = -14; comp.knee.value = 12; comp.ratio.value = 5;
        comp.attack.value = 0.003; comp.release.value = 0.12;
        out = ac.createGain();
        out.gain.value = muted ? 0 : VOL;
        out.connect(comp); comp.connect(ac.destination);
        const n = Math.floor(ac.sampleRate * 0.6);
        nbuf = ac.createBuffer(1, n, ac.sampleRate);
        const d = nbuf.getChannelData(0);
        for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      }
      if (muted) return;
      route(true);
      if (ac.state !== 'running') {
        /* covers "suspended" and iOS's "interrupted" (after a call, or coming back to the app) */
        kickT = performance.now();
        const p = ac.resume();
        if (p && p.catch) p.catch(() => {});
        const s = ac.createBufferSource();
        s.buffer = ac.createBuffer(1, 1, 22050); s.connect(ac.destination); s.start(0);
      }
    } catch (e) { /* a game without sound still plays */ }
  }

  /* ui = true lets menu sounds through while the attract demo plays silently behind the menu */
  function ok(name, gap, ui) {
    if (!ac || muted || S.sim || (S.demo && !ui)) return false;
    /* right after a tap asked the context to start, sounds may queue up; otherwise only play when it runs */
    if (ac.state !== 'running' && performance.now() - kickT > 700) return false;
    if (gap) {
      /* a table where something is hit many times a second gets a calmer stream of the short sounds */
      if (dense && gap < 0.075) gap = 0.075;
      const t = ac.currentTime;
      if (last[name] !== undefined && t - last[name] < gap) return false;
      last[name] = t;
    }
    return true;
  }

  function tone(f, dur, type, vol, f2, delay) {
    const t = ac.currentTime + (delay || 0);
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(out);
    o.start(t); o.stop(t + dur + 0.03);
    played++;
  }

  function noise(dur, vol, f, q, f2, delay, type) {
    const t = ac.currentTime + (delay || 0);
    const src = ac.createBufferSource(); src.buffer = nbuf; src.loop = true;
    const fl = ac.createBiquadFilter(); fl.type = type || 'bandpass';
    fl.frequency.setValueAtTime(f, t);
    if (f2) fl.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t + dur);
    fl.Q.value = q || 1;
    const g = ac.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(fl); fl.connect(g); g.connect(out);
    src.start(t); src.stop(t + dur + 0.03);
    played++;
  }

  /* bumper hits climb a pentatonic scale with the combo, so a long rally plays a rising tune */
  const PENTA = [0, 2, 4, 7, 9];
  const note = (i) => 261.63 * Math.pow(2, (Math.floor(i / 5) * 12 + PENTA[i % 5]) / 12);

  return {
    init,
    isMuted: () => muted,
    setDense(v) { dense = !!v; },
    setMuted(m) {
      muted = m;
      if (out) out.gain.value = m ? 0 : VOL;
      if (m) route(false); else init();
    },
    /* none: no Web Audio here · muted · idle: not started yet · running · blocked: the browser has not let it start */
    status() {
      if (!(window.AudioContext || window.webkitAudioContext)) return 'none';
      if (muted) return 'muted';
      if (!ac) return 'idle';
      return ac.state === 'running' ? 'running' : 'blocked';
    },
    stats: () => ({ state: ac ? ac.state : 'none', played, ios: IOS, quiet: quiet ? !quiet.paused : null, session: navigator.audioSession ? navigator.audioSession.type : null }),
    /* a clear three-note test, played when the player switches sound on */
    chime() { if (!ok('chime', 0.2, 1)) return; [0, 4, 7, 12].forEach((s, k) => tone(523.25 * Math.pow(2, s / 12), 0.2, 'triangle', 0.22, 0, k * 0.07)); },
    hit(c, ui) { if (!ok('hit', 0.028, ui)) return; const f = note(Math.min(c, 22)); tone(f, 0.12, 'triangle', 0.24); tone(f * 2, 0.06, 'sine', 0.08); },
    peg(c) { if (!ok('peg', 0.028)) return; tone(note(Math.min(c, 22) + 5), 0.07, 'sine', 0.18); },
    mul() { if (!ok('mul', 0.05)) return; tone(784, 0.09, 'square', 0.07); tone(1175, 0.14, 'triangle', 0.16, 0, 0.05); tone(1568, 0.22, 'sine', 0.13, 0, 0.1); },
    /* low thumps carry a higher partial too: a phone speaker cannot reproduce much below 300 Hz */
    thud() { if (!ok('thud', 0.06)) return; tone(120, 0.08, 'sine', 0.2, 60); tone(380, 0.05, 'triangle', 0.1, 240); },
    rim() { if (!ok('rim', 0.08)) return; tone(520, 0.05, 'square', 0.05, 430); noise(0.04, 0.1, 3000, 2); },
    flip() { if (!ok('flip', 0.04)) return; noise(0.045, 0.24, 1200, 0.8, 300); tone(150, 0.06, 'sine', 0.22, 70); tone(620, 0.035, 'triangle', 0.1, 420); },
    launch() { if (!ok('launch', 0.05)) return; tone(180, 0.3, 'sawtooth', 0.1, 900); noise(0.28, 0.11, 500, 0.7, 4000); },
    dunk(big) {
      if (!ok('dunk', 0.06)) return;
      noise(0.3, 0.3, 3000, 0.6, 500);
      const b = big ? 10 : 5;
      for (let k = 0; k < (big ? 5 : 3); k++) tone(note(b + k * 2), 0.18, 'triangle', 0.17, 0, 0.04 + k * 0.055);
    },
    coin() { if (!ok('coin', 0.05)) return; tone(1900 + Math.random() * 500, 0.045, 'square', 0.04); },
    drain() { if (!ok('drain', 0.1)) return; tone(330, 0.45, 'sawtooth', 0.11, 55); tone(220, 0.5, 'sine', 0.15, 40); },
    buy() { if (!ok('buy', 0.03, 1)) return; tone(523, 0.07, 'square', 0.07); tone(784, 0.1, 'square', 0.06, 0, 0.06); },
    merge(r) {
      if (!ok('merge', 0.03, 1)) return;
      const f = note(4 + Math.min(r, 14));
      tone(f, 0.1, 'triangle', 0.2); tone(f * 1.5, 0.16, 'triangle', 0.16, 0, 0.07); noise(0.08, 0.1, 2500, 1);
    },
    deny() { if (!ok('deny', 0.08, 1)) return; tone(170, 0.11, 'square', 0.07, 120); tone(340, 0.09, 'square', 0.05, 240); },
    ui() { if (!ok('ui', 0.03, 1)) return; tone(700, 0.05, 'triangle', 0.14); },
    card() { if (!ok('card', 0.05, 1)) return; [0, 4, 7, 12].forEach((s, k) => tone(392 * Math.pow(2, s / 12), 0.16, 'triangle', 0.15, 0, k * 0.05)); },
    clear() {
      if (!ok('clear', 0.2)) return;
      [0, 4, 7, 12, 16, 19, 24].forEach((s, k) => tone(261.63 * Math.pow(2, s / 12), 0.22, 'square', 0.07, 0, k * 0.07));
      noise(0.6, 0.08, 6000, 0.5, 2000, 0.45);
    },
    fever() {
      if (!ok('fever', 0.2)) return;
      tone(220, 0.5, 'sawtooth', 0.09, 1760);
      for (let k = 0; k < 6; k++) tone(note(8 + k), 0.09, 'square', 0.06, 0, 0.3 + k * 0.05);
    },
    pig() { if (!ok('pig', 0.04)) return; tone(520, 0.06, 'square', 0.08, 380); noise(0.05, 0.12, 4000, 2); },
    pigBreak() {
      if (!ok('pigb', 0.1)) return;
      noise(0.4, 0.35, 1800, 0.5, 200);
      for (let k = 0; k < 6; k++) tone(1400 + Math.random() * 1400, 0.07, 'square', 0.04, 0, 0.05 + k * 0.04);
    },
    charge() { if (!ok('charge', 0.1)) return; tone(160, 0.5, 'sawtooth', 0.07, 1200); },
    fire() { if (!ok('fire', 0.1)) return; noise(0.35, 0.4, 900, 0.5, 120); tone(110, 0.3, 'sine', 0.3, 40); },
    zap() { if (!ok('zap', 0.05)) return; noise(0.1, 0.16, 5000, 3, 1500); tone(1400, 0.08, 'sawtooth', 0.05, 300); },
    /* a blow on the boss: a short thump with a note on top that climbs as the streak grows */
    punch(n, crit, tap, guard) {
      if (!ok('punch', 0.045)) return;
      const f = note(Math.min(n, 24) + (crit ? 5 : 0));
      if (guard) { tone(240, 0.05, 'square', 0.06, 180); noise(0.04, 0.12, 2600, 3); return; }
      noise(tap ? 0.035 : 0.06, tap ? 0.14 : 0.24, tap ? 1400 : 900, 0.9, 260);
      tone(tap ? 300 : 210, tap ? 0.05 : 0.08, 'sine', tap ? 0.14 : 0.24, 90);
      tone(f, 0.09, 'triangle', tap ? 0.1 : 0.15);
      if (crit) { tone(f * 2, 0.16, 'square', 0.06, 0, 0.02); tone(f * 3, 0.2, 'triangle', 0.1, 0, 0.05); noise(0.12, 0.16, 5200, 2, 2400); }
    },
    /* a guard breaking (soft = a move spoilt): glass, then a low drop */
    shatter(soft) {
      if (!ok('shatter', 0.15)) return;
      noise(soft ? 0.16 : 0.32, soft ? 0.2 : 0.32, 5200, 1.2, 1500);
      for (let k = 0; k < (soft ? 3 : 6); k++) tone(1700 + Math.random() * 2200, 0.06, 'triangle', 0.07, 0, k * 0.028);
      tone(soft ? 300 : 220, 0.3, 'sawtooth', 0.1, 70);
    },
    /* a boss goes down: the hit, a crowd, and a short fanfare */
    ko(big) {
      if (!ok('ko', 0.3)) return;
      noise(0.5, 0.42, 700, 0.5, 90); tone(100, 0.4, 'sine', 0.34, 38);
      noise(big ? 1.5 : 1, 0.1, 2400, 0.4, 3400, 0.18);
      const up = big ? [0, 4, 7, 12, 16, 19, 24, 28] : [0, 4, 7, 12, 16];
      up.forEach((s, k) => tone(261.63 * Math.pow(2, s / 12), 0.2, 'square', 0.07, 0, 0.22 + k * 0.075));
      tone(261.63 * Math.pow(2, (up[up.length - 1] + 0) / 12), 0.5, 'triangle', 0.16, 0, 0.22 + up.length * 0.075);
    },
    boom() { if (!ok('boom', 0.1)) return; noise(0.5, 0.45, 700, 0.4, 80); tone(90, 0.4, 'sine', 0.35, 35); },
    spin() { if (!ok('spin', 0.04)) return; tone(1320, 0.04, 'triangle', 0.1); },
    save() { if (!ok('save', 0.1)) return; tone(440, 0.12, 'triangle', 0.15, 880); tone(880, 0.2, 'triangle', 0.13, 1320, 0.1); },
    gate() { if (!ok('gate', 0.1)) return; tone(600, 0.1, 'sine', 0.14, 1200); tone(900, 0.14, 'sine', 0.12, 1800, 0.08); },
    fail() { if (!ok('fail', 0.2, 1)) return; [0, -3, -7, -12].forEach((s, k) => tone(330 * Math.pow(2, s / 12), 0.3, 'triangle', 0.14, 0, k * 0.16)); },
    whistle() { if (!ok('whistle', 0.3, 1)) return; tone(2350, 0.11, 'square', 0.07); tone(2700, 0.2, 'square', 0.07, 0, 0.1); tone(2350, 0.09, 'triangle', 0.08, 0, 0.1); },
    tock(s) { if (!ok('tock', 0.2)) return; tone(s <= 3 ? 1320 : 880, 0.07, 'square', 0.09); },
    buzzer() { if (!ok('buzz', 0.3, 1)) return; tone(196, 0.7, 'sawtooth', 0.16); tone(147, 0.7, 'square', 0.1); },
    /* one note of a tune, by MIDI number: a soft bell. ui = true lets it through on the menu (trying a tune out) */
    mel(m, soft, bright, ui) {
      if (!ok('mel', 0.05, ui)) return;
      const f = 440 * Math.pow(2, (m - 69) / 12), v = soft ? 0.15 : 0.2;
      tone(f, 0.34, 'triangle', v); tone(f * 2, 0.16, 'sine', v * 0.34);
      if (bright) tone(f * 2, 0.22, 'triangle', v * 0.4);
    },
    ach(big) { if (!ok('ach', 0.3, true)) return; const base = big ? 5 : 7; for (let k = 0; k < (big ? 5 : 3); k++) tone(note(base + k * 2), 0.2, 'triangle', 0.17, 0, k * 0.085); tone(note(base + (big ? 12 : 7)), 0.4, 'sine', 0.13, 0, (big ? 5 : 3) * 0.085); },
    clutch() { if (!ok('clutch', 0.5)) return; tone(note(9), 0.12, 'square', 0.07); tone(note(12), 0.12, 'square', 0.07, 0, 0.11); tone(note(14), 0.3, 'triangle', 0.17, 0, 0.22); },
    step() { if (!ok('step', 0.1, true)) return; tone(note(10), 0.09, 'triangle', 0.14); tone(note(13), 0.14, 'triangle', 0.14, 0, 0.08); },
    boing() { if (!ok('boing', 0.07)) return; tone(250, 0.17, 'sine', 0.16, 640); tone(500, 0.1, 'triangle', 0.06, 1100); },
    kick() { if (!ok('kick', 0.06)) return; tone(420, 0.08, 'triangle', 0.15, 800); },
    bat() { if (!ok('bat', 0.06)) return; noise(0.04, 0.2, 1800, 1, 600); tone(330, 0.07, 'triangle', 0.16, 520); },
    warp() { if (!ok('warp', 0.1)) return; tone(1100, 0.13, 'sine', 0.13, 300); tone(300, 0.16, 'sine', 0.13, 1300, 0.09); },
    clash() { if (!ok('clash', 0.07)) return; tone(1500, 0.05, 'triangle', 0.12, 1900); noise(0.03, 0.08, 5000, 2); },
    tap() { if (!ok('tap', 0.08)) return; noise(0.05, 0.16, 500, 0.8, 200); tone(260, 0.06, 'triangle', 0.1, 180); },
    tier(n) { if (!ok('tier', 0.12)) return; for (let k = 0; k < 3; k++) tone(note(7 + Math.min(n, 5) * 2 + k * 2), 0.14, 'triangle', 0.16, 0, k * 0.06); },
    bonus() { if (!ok('bonus', 0.05)) return; tone(988, 0.06, 'square', 0.05); tone(1319, 0.12, 'square', 0.05, 0, 0.06); },
  };
})();
