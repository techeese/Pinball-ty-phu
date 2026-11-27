/* ===================== upgrades: one of three after every level ===================== */
const RAR = ['Thường', 'Hiếm', 'Cực hiếm', 'Huyền thoại'];
const RAR_W = [10, 6, 3, 1.3];
function cnt(id) { return run.up[id] || 0; }
function plainTile() {
  let best = null;
  for (const t of run.tiles) if (t && t.type === 'norm' && (!best || t.v > best.v)) best = t;
  return best;
}
function imbue(type) { const t = plainTile(); if (t) { t.type = type; t.pop = 1; } }
const ballUp = (type, what) => ({
  id: type, rar: 1, name: BALL_NAME[type], ic: ['ball', type],
  desc: 'Số thường lớn nhất trong khay hoá ' + BALL_NAME[type] + '. ' + what,
  ok: () => !!plainTile() && !(type === 'ghost' && joy()), apply: () => imbue(type),
});

const UPS = [
  ballUp('fire', 'Bumper cộng và chốt tính 2 lần.'),
  ballUp('gold', 'Vào rổ nhận gấp đôi tiền.'),
  ballUp('ghost', 'Rơi xuống hố lần đầu sẽ hồi sinh từ trên cao.'),
  ballUp('zap', 'Mỗi cú chạm giật sét sang bumper gần nhất.'),
  ballUp('bomb', 'Cứ 6 cú chạm lại nổ, kích hoạt mọi thứ xung quanh.'),
  ballUp('twin', 'Mỗi lần thả tách thành 2 quả.'),
  ballUp('mag', 'Bay gần rổ sẽ bị hút vào.'),

  { id: 'xadd', rar: 0, max: 3, name: 'Thêm bumper cộng', desc: 'Từ màn sau, mỗi màn có thêm 1 bumper cộng.', ic: ['obj', 'add'], apply: () => run.m.extra.push('add') },
  { id: 'xmul', rar: 1, max: 2, name: 'Thêm bumper nhân', desc: 'Từ màn sau, mỗi màn có thêm 1 bumper nhân.', ic: ['obj', 'mul'], apply: () => run.m.extra.push('mul') },
  { id: 'spin', rar: 1, max: 1, name: 'Chong chóng', desc: 'Bóng lướt qua làm nó quay tít, mỗi nửa vòng cộng thêm vào bóng.', ic: ['obj', 'spin'], apply: () => run.m.extra.push('spin') },
  { id: 'dup', rar: 2, max: 1, name: 'Cổng nhân bản', desc: 'Bóng đi qua sẽ tách thêm 1 quả y hệt. Hồi 12 giây.', ic: ['obj', 'dup'], apply: () => run.m.extra.push('dup') },
  { id: 'pig', rar: 1, max: 2, name: 'Heo đất', desc: 'Đập 4 lần thì vỡ, trả ngay 3 lần số trên bóng.', ic: ['obj', 'pig'], apply: () => run.m.extra.push('pig') },
  { id: 'cannon', rar: 2, max: 1, name: 'Đại bác', desc: 'Hút bóng rồi bắn thẳng vào rổ, cú đó nhận ×1.5 tiền.', ic: ['obj', 'cannon'], apply: () => run.m.extra.push('cannon') },
  { id: 'pegs', rar: 0, max: 2, name: 'Mưa chốt', desc: 'Từ màn sau, mỗi màn có thêm 5 chốt nhỏ.', ic: ['pegs'], apply: () => run.m.pegs++ },

  { id: 'addUp', rar: 0, name: 'Bumper cộng mạnh hơn', desc: () => (joy() ? 'Bumper cộng, chốt và chong chóng mạnh lên: mỗi cú chạm làm bóng lớn thêm khoảng 20% so với trước.' : 'Bumper cộng, chốt và chong chóng cho thêm 50%.'), ic: ['tok', SUN, '×1.5'], apply: () => { run.m.add *= 1.5; } },
  { id: 'mulUp', rar: 1, max: 5, name: 'Bumper nhân mạnh hơn', desc: 'Mọi bumper nhân tăng thêm 0.1.', ic: ['tok', MINT, '+0.1'], apply: () => { run.m.mulBonus = +(run.m.mulBonus + 0.1).toFixed(2); } },
  { id: 'hoopW', rar: 0, max: 3, name: 'Rổ rộng hơn', desc: 'Vành rổ rộng thêm 18%.', ic: ['hoop', 'RỘNG'], apply: () => { run.m.hoopW += 0.18; } },
  { id: 'hoopMul', rar: 0, name: 'Rổ vàng', desc: 'Tiền mỗi lần vào rổ tăng thêm 40%.', ic: ['hoop', '$'], apply: () => { run.m.hoopMul += 0.4; } },
  { id: 'hoop2', rar: 2, max: 1, name: 'Rổ thứ hai', desc: 'Thêm một rổ ở tường đối diện.', ic: ['hoop', '×2'], apply: () => { run.m.hoop2 = true; } },
  { id: 'tier', rar: 1, name: 'Số to', desc: 'Nhân đôi mọi số đang có trong khay.', ic: ['ballx', '×2'], apply: () => { for (const t of run.tiles) if (t) { t.v *= 2; t.pop = 1; } } },
  { id: 'buyUp', rar: 1, max: 3, name: 'Hàng xịn', desc: 'Số mua mới to gấp đôi, giá không đổi.', ic: ['ballx', 'MUA'], ok: () => !joy(), apply: () => { run.m.tier++; } },
  { id: 'slot', rar: 0, max: 2, name: 'Thêm ô chứa', desc: 'Khay có thêm 1 ô để chứa bóng.', ic: ['tok', '#9db0ff', '+1 Ô'], apply: () => { run.slots++; } },
  { id: 'cheap', rar: 0, max: 3, name: 'Giảm giá', desc: 'Giá mua số giảm 30%.', ic: ['tok', PUNCH, '−30%'], apply: () => { run.m.cost *= 0.7; } },
  { id: 'free', rar: 1, max: 2, name: 'Quà đầu màn', desc: 'Mỗi màn được tặng 1 số mới nếu khay còn chỗ.', ic: ['ballx', '$0'], apply: () => { run.m.free++; } },
  { id: 'maxb', rar: 2, max: 2, name: 'Thêm bóng trên sân', desc: 'Được thả thêm 1 quả cùng lúc.', ic: ['ballx', '+1'], ok: () => !joy(), apply: () => { run.m.maxBalls++; } },
  { id: 'cool', rar: 0, max: 2, name: 'Hồi bóng nhanh', desc: 'Bóng rơi xuống hố quay lại khay nhanh gấp đôi.', ic: ['tok', MINT, 'HỒI'], ok: () => !joy(), apply: () => { run.m.coolK *= 0.5; } },
  { id: 'dunkUp', rar: 1, max: 4, name: 'Rổ nuôi bóng', desc: 'Mỗi lần vào rổ, bóng lớn thêm 10% nữa.', ic: ['hoop', '+10%'], apply: () => { run.m.dunkGrow = +(run.m.dunkGrow + 0.1).toFixed(2); } },
  { id: 'time', rar: 0, max: 3, name: 'Thêm giờ', desc: 'Mỗi màn dài thêm 8 giây.', ic: ['tok', '#9db0ff', '+8 S'], ok: () => !joy(), apply: () => { run.m.timeAdd += 8; } },
  { id: 'net', rar: 1, max: 2, name: 'Lưới hồi nhanh', desc: () => 'Lưới cứu bóng dưới tay gạt hồi trong ' + [13, 8][Math.min(1, cnt('net'))] + ' giây thay vì ' + [20, 13][Math.min(1, cnt('net'))] + '.', ic: ['net'], ok: () => !joy(), apply: () => { run.m.net++; } },
  { id: 'insure', rar: 0, max: 2, name: 'Bảo hiểm', desc: 'Bóng rơi xuống hố vẫn trả 35% số trên bóng.', ic: ['tok', MINT, '35%'], ok: () => !joy(), apply: () => { run.m.insure += 0.35; } },
  { id: 'feverUp', rar: 1, max: 2, name: 'Fever cuồng nhiệt', desc: 'Fever nhân thêm 1 bậc và dài thêm 2 giây.', ic: ['tok', PUNCH, 'FEVER'], apply: () => { run.m.feverMul++; run.m.feverDur += 2; } },
  { id: 'revive', rar: 1, max: 9, name: 'Hiệp phụ', desc: 'Thêm 1 lần được cộng 30 giây khi hết giờ mà chưa đạt chỉ tiêu.', ic: ['heart'], ok: () => !joy(), apply: () => { run.revives++; } },
  { id: 'comboAdd', rar: 1, max: 3, name: 'Combo bốc lửa', desc: () => (joy() ? 'Combo cao làm mọi cú chạm cộng nhiều hơn, mỗi thẻ thêm khoảng 15 đến 25%.' : 'Mỗi nấc combo làm bumper cộng mạnh thêm 4%.'), ic: ['tok', SUN, 'COMBO'], apply: () => { run.m.comboAdd += 0.04; } },
  { id: 'lowG', rar: 1, max: 1, name: 'Trọng lực mặt trăng', desc: 'Bóng rơi chậm hơn 20%, dễ canh gạt hơn.', ic: ['moon'], ok: () => !joy(), apply: () => { run.m.lowG = true; } },
  { id: 'bonus', rar: 0, max: 2, name: 'Thưởng giờ', desc: 'Qua màn, tiền thưởng cho số giây còn dư tăng gấp đôi.', ic: ['tok', '#9db0ff', 'GIỜ ×2'], ok: () => !joy(), apply: () => { run.m.bonus *= 2; } },
  { id: 'zapUp', rar: 1, max: 2, name: 'Sét lan', desc: 'Bóng Sét giật thêm 1 bumper nữa mỗi cú chạm.', ic: ['tok', '#35e0ff', '+1'], ok: () => run.tiles.some((t) => t && t.type === 'zap'), apply: () => { run.m.zap++; } },
  { id: 'auto', rar: 3, max: 1, name: 'Tay gạt tự động', desc: 'Tay gạt tự đánh khi bóng tới. Bạn vẫn gạt tay được.', ic: ['flip'], ok: () => !joy(), apply: () => { run.m.auto = true; } },

  /* only in joy mode, where a wilder table cannot cost you a ball */
  { id: 'toy', rar: 0, max: 3, name: 'Đồ chơi xịn', desc: 'Cối xay, thanh nảy, cổng dịch chuyển, đệm lò xo và các bàn đạp cộng thêm 50% mỗi lần chạm.', ic: ['obj', 'rotor'], ok: joy, apply: () => { run.m.toy *= 1.5; } },
  { id: 'clash', rar: 0, max: 3, name: 'Bóng chọi bóng', desc: 'Hai bóng chạm nhau: phần cộng cho mỗi quả tăng thêm 50%.', ic: ['clash'], ok: joy, apply: () => { run.m.clash *= 1.5; } },
];
const UP_BY_ID = {};
for (const u of UPS) UP_BY_ID[u.id] = u;

function rollOffer(n) {
  const pool = UPS.filter((u) => (u.max === undefined || cnt(u.id) < u.max) && (!u.ok || u.ok()) && (u.rar < 3 || run.level >= 3));
  const out = [];
  while (out.length < n && pool.length) {
    let tot = 0;
    for (const u of pool) tot += RAR_W[u.rar];
    let r = Math.random() * tot, k = 0;
    for (; k < pool.length - 1; k++) { r -= RAR_W[pool[k].rar]; if (r <= 0) break; }
    out.push(pool.splice(k, 1)[0]);
  }
  return out;
}
function applyUp(u) {
  u.apply();
  run.up[u.id] = cnt(u.id) + 1;
  run.upList.push(u.id);
}
function upDesc(u) { return typeof u.desc === 'function' ? u.desc() : u.desc; }
