/* ===================== profile: what a player keeps between runs — achievements, rank, records, lessons learnt ===================== */
/* Rank comes from stars, and stars only from achievements, so a rank always means something was actually done. */
const TIERS = [
  { n: 'Tập sự', at: 0, col: '#9db0ff' },
  { n: 'Nghiệp dư', at: 4, col: '#7fd6ff' },
  { n: 'Tay chơi', at: 10, col: MINT },
  { n: 'Chuyên nghiệp', at: 18, col: SUN },
  { n: 'Cao thủ', at: 28, col: CORAL },
  { n: 'Bậc thầy', at: 40, col: PUNCH },
  { n: 'Huyền thoại', at: 54, col: '#c9a6ff' },
];
const ACH_GROUP = ['Làm quen', 'Chế độ Chơi', 'Chế độ Sảng khoái', 'Sưu tầm', 'Bền bỉ'];
/* stat + goal: unlocked by a running count kept in the profile; the rest are awarded where the thing happens */
const ACH = [
  { id: 'dunk1', g: 0, pts: 1, name: 'Úp rổ đầu tay', desc: 'Đưa bóng vào rổ lần đầu.', stat: 'dunks', goal: 1 },
  { id: 'buy1', g: 0, pts: 1, name: 'Khách quen', desc: 'Mua thêm một quả bóng.', stat: 'buys', goal: 1 },
  { id: 'merge1', g: 0, pts: 1, name: 'Hai thành một', desc: 'Gộp hai số giống nhau.', stat: 'merges', goal: 1 },
  { id: 'card1', g: 0, pts: 1, name: 'Lên đời', desc: 'Qua một màn và chọn thẻ nâng cấp.', stat: 'cards', goal: 1 },
  { id: 'fever1', g: 0, pts: 1, name: 'Lên cơn Fever', desc: 'Làm đầy thanh hồng để vào Fever.', stat: 'fevers', goal: 1 },
  { id: 'clutch1', g: 0, pts: 1, name: 'Cú chốt', desc: 'Qua màn bằng cú vào rổ của quả bóng đội vương miện.', stat: 'clutch', goal: 1 },

  { id: 'n5', g: 1, pts: 1, name: 'Khởi động xong', desc: 'Tới màn 5.' },
  { id: 'n10', g: 1, pts: 2, name: 'Tay gạt cứng', desc: 'Tới màn 10.' },
  { id: 'n15', g: 1, pts: 2, name: 'Khó nhằn', desc: 'Tới màn 15.' },
  { id: 'n20', g: 1, pts: 3, name: 'Gần chạm trần', desc: 'Tới màn 20.' },
  { id: 'n25', g: 1, pts: 3, name: 'Vượt trần', desc: 'Tới màn 25.' },
  { id: 'm1e6', g: 1, pts: 1, name: 'Triệu phú', desc: 'Kiếm tổng cộng $1M trong một lượt.' },
  { id: 'm1e9', g: 1, pts: 2, name: 'Tỷ phú', desc: 'Kiếm tổng cộng $1B trong một lượt.' },
  { id: 'm1e12', g: 1, pts: 3, name: 'Nghìn tỷ phú', desc: 'Kiếm tổng cộng $1T trong một lượt.' },
  { id: 'buzzer', g: 1, pts: 2, name: 'Buzzer beater', desc: 'Qua màn nhờ tiền bóng trả đúng lúc còi vang.' },
  { id: 'fast', g: 1, pts: 2, name: 'Về sớm', desc: 'Qua một màn từ 12 trở lên khi còn ít nhất nửa thời gian.' },
  { id: 'norevive', g: 1, pts: 2, name: 'Không cần hiệp phụ', desc: 'Tới màn 12 mà chưa dùng hiệp phụ.' },
  { id: 'combo30', g: 1, pts: 1, name: 'Mưa bumper', desc: 'Đạt combo ×30.' },
  { id: 'combo80', g: 1, pts: 2, name: 'Không rơi nhịp', desc: 'Đạt combo ×80.' },
  { id: 'rally10', g: 1, pts: 2, name: 'Bóng lì', desc: 'Một quả bóng vào rổ 10 lần trước khi rơi.' },
  { id: 'bigdunk', g: 1, pts: 2, name: 'Một phát ăn ngay', desc: 'Từ màn 5: một cú vào rổ trả ít nhất nửa chỉ tiêu.' },
  { id: 'boss1', g: 1, pts: 2, name: 'Hạ trùm', desc: 'Hạ ông trùm ở màn 10.' },
  { id: 'boss3', g: 1, pts: 3, name: 'Ba trùm một lượt', desc: 'Hạ 3 ông trùm trong cùng một lượt chơi.' },
  { id: 'vault3', g: 1, pts: 2, name: 'Vét sạch két', desc: 'Mở cả 3 rương ở một bàn thưởng.' },

  { id: 'j10', g: 2, pts: 1, name: 'Dạo chơi', desc: 'Tới màn 10.' },
  { id: 'j20', g: 2, pts: 2, name: 'Không muốn dừng', desc: 'Tới màn 20.' },
  { id: 'j30', g: 2, pts: 3, name: 'Quên cả giờ', desc: 'Tới màn 30.' },
  { id: 'x1k', g: 2, pts: 1, name: 'Gấp nghìn', desc: 'Một quả bóng lớn gấp 1.000 lần số gốc.' },
  { id: 'x1m', g: 2, pts: 2, name: 'Gấp triệu', desc: 'Một quả bóng lớn gấp 1 triệu lần số gốc.' },
  { id: 'x1b', g: 2, pts: 3, name: 'Gấp tỷ', desc: 'Một quả bóng lớn gấp 1 tỷ lần số gốc.' },
  { id: 'crowd', g: 2, pts: 1, name: 'Sân chật', desc: 'Có 8 quả bóng trên sân cùng lúc.' },

  { id: 'balls3', g: 3, pts: 2, name: 'Đội hình đặc biệt', desc: 'Có 3 loại bóng đặc biệt trong khay cùng lúc.' },
  { id: 'toybox', g: 3, pts: 2, name: 'Bàn đầy đồ chơi', desc: 'Có chong chóng, heo đất, đại bác và cổng nhân bản trong một lượt.' },
  { id: 'tile32', g: 3, pts: 2, name: 'Số khủng', desc: 'Gộp ra một số lớn gấp 32 lần số mua.' },
  { id: 'pigs10', g: 3, pts: 1, name: 'Đập heo', desc: 'Đập vỡ 10 heo đất.', stat: 'pigs', goal: 10 },
  { id: 'cannon10', g: 3, pts: 1, name: 'Pháo thủ', desc: 'Ghi 10 cú đại bác vào rổ.', stat: 'cannons', goal: 10 },
  { id: 'song5', g: 3, pts: 1, name: 'Nhạc công', desc: 'Mở 5 bài hát.' },
  { id: 'song15', g: 3, pts: 2, name: 'Dàn nhạc', desc: 'Mở 15 bài hát.' },
  { id: 'song30', g: 3, pts: 3, name: 'Nhạc trưởng', desc: 'Mở 30 bài hát.' },

  { id: 'dunks100', g: 4, pts: 1, name: 'Trăm cú úp', desc: 'Vào rổ 100 lần.', stat: 'dunks', goal: 100 },
  { id: 'dunks1k', g: 4, pts: 2, name: 'Nghìn cú úp', desc: 'Vào rổ 1.000 lần.', stat: 'dunks', goal: 1000 },
  { id: 'dunks10k', g: 4, pts: 3, name: 'Vạn cú úp', desc: 'Vào rổ 10.000 lần.', stat: 'dunks', goal: 10000 },
  { id: 'clutch25', g: 4, pts: 2, name: 'Lạnh như băng', desc: 'Ghi 25 cú chốt.', stat: 'clutch', goal: 25 },
  { id: 'bounce10k', g: 4, pts: 1, name: 'Vạn cú nảy', desc: '10.000 cú nảy ghi điểm ở chế độ Chơi.', stat: 'bounces', goal: 10000 },
  { id: 'bounce100k', g: 4, pts: 2, name: 'Mười vạn cú nảy', desc: '100.000 cú nảy ghi điểm ở chế độ Chơi.', stat: 'bounces', goal: 100000 },
  { id: 'bounce1m', g: 4, pts: 3, name: 'Triệu cú nảy', desc: '1 triệu cú nảy ghi điểm ở chế độ Chơi.', stat: 'bounces', goal: 1000000 },
  { id: 'runs10', g: 4, pts: 1, name: 'Chăm chỉ', desc: 'Chơi 10 lượt.', stat: 'runs', goal: 10 },
  { id: 'record', g: 4, pts: 1, name: 'Vượt chính mình', desc: 'Đi xa hơn kỷ lục cũ của chính bạn.' },
];
const ACH_BY_ID = {}, ACH_BY_STAT = {};
let STAR_MAX = 0;
for (const a of ACH) {
  ACH_BY_ID[a.id] = a; STAR_MAX += a.pts;
  if (a.stat) (ACH_BY_STAT[a.stat] = ACH_BY_STAT[a.stat] || []).push(a);
}

function blankProf() { return { ach: {}, st: {}, hs: { normal: [], joy: [] }, tut: {}, song: { cur: 0, auto: true, on: true }, arena: null }; }
/* nothing a test bot or the menu's background table does counts for the player */
function live() { return !S.sim && !S.demo; }
function stars() { let n = 0; for (const a of ACH) if (S.prof.ach[a.id]) n += a.pts; return n; }
function achCount() { let n = 0; for (const a of ACH) if (S.prof.ach[a.id]) n++; return n; }
function tierIx(n) { let i = 0; for (let k = 0; k < TIERS.length; k++) if (n >= TIERS[k].at) i = k; return i; }

function award(id) {
  if (!live() || S.prof.ach[id]) return false;
  const a = ACH_BY_ID[id];
  if (!a) return false;
  const before = tierIx(stars());
  S.prof.ach[id] = Date.now();
  if (run) (run.newAch = run.newAch || []).push(id);
  toast('ach', a.name, a.desc, a.pts);
  const after = tierIx(stars());
  if (after > before) toast('tier', TIERS[after].n, 'Hạng mới của bạn');
  saveBest();
  return true;
}
/* a count that only goes up */
function bump(stat, n) {
  if (!live()) return;
  const st = S.prof.st;
  st[stat] = (st[stat] || 0) + (n === undefined ? 1 : n);
  S.dirty = true;
  const list = ACH_BY_STAT[stat];
  if (list) for (let i = 0; i < list.length; i++) if (st[stat] >= list[i].goal) award(list[i].id);
}
/* a best-ever value */
function peak(stat, v) {
  if (!live() || !(v > (S.prof.st[stat] || 0))) return;
  S.prof.st[stat] = v; S.dirty = true;
}

/* ---------- records: the best runs of each mode. The run being played is in the list from level 2 on and is kept up to date,
   so a run nobody ends (joy has no end, a tab can be closed) is still on record ---------- */
const HS_MAX = 8;
function hsList(mode) { const h = S.prof.hs; return h[mode] || (h[mode] = []); }
function hsUpsert() {
  if (!live() || !run || !run.rid) return 0;
  const list = hsList(run.mode);
  let e = null;
  for (const x of list) if (x.id === run.rid) e = x;
  if (!e) {
    if (run.level < 2) return 0;
    e = { id: run.rid, l: 0, t: 0, n: 0, d: Date.now() };
    list.push(e);
  }
  e.l = Math.max(e.l, run.level); e.t = Math.max(e.t, Math.floor(run.total) || 0); e.n = run.upList.length;
  list.sort((a, b) => b.l - a.l || b.t - a.t);
  if (list.length > HS_MAX) list.length = HS_MAX;
  S.dirty = true;
  return list.indexOf(e) + 1;
}
function hsRank() {
  if (!run || !run.rid) return 0;
  const list = hsList(run.mode);
  for (let i = 0; i < list.length; i++) if (list[i].id === run.rid) return i + 1;
  return 0;
}
/* the furthest level of any earlier run in this mode: what a new run has to beat. Records carried over from before there
   was a table do not count, because nobody can say which mode they were set in */
function hsBestLevel(mode, notId) {
  let m = 0;
  for (const x of hsList(mode)) if (!x.old && x.id !== notId && x.l > m) m = x.l;
  return m;
}
function hsDate(d) {
  if (!d) return '';
  const t = new Date(d);
  return t.getDate() + '/' + (t.getMonth() + 1);
}

/* called once per level reached */
function onLevel(L) {
  if (!live()) return;
  if (joy()) { if (L >= 10) award('j10'); if (L >= 20) award('j20'); if (L >= 30) award('j30'); }
  else {
    if (L >= 5) award('n5'); if (L >= 10) award('n10'); if (L >= 15) award('n15'); if (L >= 20) award('n20'); if (L >= 25) award('n25');
    if (L >= 12 && !run.usedRevive) award('norevive');
  }
  if (!run.pbBeat && run.pb >= 2 && L > run.pb) {
    run.pbBeat = true;
    toast('rec', 'Màn ' + L, 'Xa hơn mọi lượt ' + (joy() ? 'Sảng khoái' : 'Chơi') + ' trước của bạn');
    award('record');
  }
  hsUpsert();
}
function onMoney() {
  if (joy() || !live()) return;
  if (run.total >= 1e6) award('m1e6');
  if (run.total >= 1e9) award('m1e9');
  if (run.total >= 1e12) award('m1e12');
}
function onCard() {
  bump('cards');
  if (!live()) return;
  const kinds = {};
  let n = 0;
  for (const t of run.tiles) if (t && t.type !== 'norm' && !kinds[t.type]) { kinds[t.type] = 1; n++; }
  if (n >= 3) award('balls3');
  if (run.up.spin && run.up.pig && run.up.cannon && run.up.dup) award('toybox');
}
