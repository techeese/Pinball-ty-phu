/* ===================== util ===================== */
const TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[(Math.random() * arr.length) | 0];
const eoc = (t) => 1 - Math.pow(1 - t, 3);
const eob = (t) => { const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SUF = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'];
/* 1234 -> "1.23K" (three significant digits, floored so a price never reads lower than it is) */
function sci(n, digits) {
  const e = Math.floor(Math.log10(n)), m = n / Math.pow(10, e);
  return (digits ? (Math.floor(m * 10) / 10).toFixed(1).replace(/\.0$/, '') : '' + Math.floor(m)) + 'e' + e;
}
function fmt(n) {
  if (!isFinite(n)) return '∞';
  n = Math.floor(n + 1e-6);
  if (n < 1000) return '' + n;
  if (n >= 1e36) return sci(n, 1);
  let i = 0;
  while (n >= 1000 && i < SUF.length - 1) { n /= 1000; i++; }
  const d = n >= 100 ? 0 : n >= 10 ? 1 : 2, p = Math.pow(10, d);
  let s = (Math.floor(n * p + 1e-6) / p).toFixed(d);
  if (d > 0) s = s.replace(/\.?0+$/, '');
  return s + SUF[i];
}
/* shorter form for the number printed on a ball: at most four characters up to the trillions */
function fmtS(n) {
  if (!isFinite(n)) return '∞';
  n = Math.floor(n + 1e-6);
  if (n < 1000) return '' + n;
  if (n >= 1e36) return sci(n, 0);
  let i = 0;
  while (n >= 1000 && i < SUF.length - 1) { n /= 1000; i++; }
  return (n < 10 ? (Math.floor(n * 10 + 1e-6) / 10).toFixed(1).replace(/\.0$/, '') : '' + Math.floor(n)) + SUF[i];
}
const trimNum = (x) => String(+x.toFixed(2));
