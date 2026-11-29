/* ===================== the tale =====================
   Phố Rổ is a lane with a little ball court; Bi is its smallest ball, the one with a 1 on him. The court is to be sold
   unless a billion is found, and five money men stand between Bi and the billion: the five bosses of the timed mode, one
   to a chapter. Pages are keyed c1..c5 (a chapter opens; c1 is also the prologue), b1..b5 (its boss steps in), o1..o5
   (he is beaten) and end. A panel is { bg: [backdrop, options], it: [things to draw, in order] }; see 73-comic.js.
   Sheet: 372 by 184, the ground at y 136; a ball of radius 26 stands at y 107, a boss at scale .78 at y 97. */
const CHAPTERS = [
  { name: 'Phố Rổ', boss: 0 },
  { name: 'Sở Thuế', boss: 1 },
  { name: 'Sàn Chứng Khoán', boss: 2 },
  { name: 'Ngõ Cầm Đồ', boss: 3 },
  { name: 'Cung điện Lạm Phát', boss: 4 },
  { name: 'Công Trường Tháp Vàng', boss: 5 },
  { name: 'Phố Biển Hiệu', boss: 6 },
  { name: 'Sòng Bài Nổi', boss: 7 },
  { name: 'Chợ Tiền Ảo', boss: 8 },
  { name: 'Tháp Ngân Hàng', boss: 9 },
];
STORY.chapters = CHAPTERS.length;
const STORY_PAGES = (() => {
  const P = {};
  const pages = (key, cap, btn, list) => { list.cap = cap; list.btn = btn; P[key] = list; };
  const kid2 = (x, face, o) => ['ball', '2', x, 118, 16, face, o], kid4 = (x, face, o) => ['ball', '4', x, 115, 19, face, o];

  /* ---------- prologue and chapter 1 ---------- */
  pages('c1', 'MỞ ĐẦU · PHỐ RỔ', 'VÀO SÂN', [
    { bg: ['street'], it: [['hoop', 334, 136, -1], ['bi', 112, 107, 26, 'happy', { arms: 'up' }], kid2(190, 'happy'), kid4(244, 'cheer'),
      ['cap', 'Phố Rổ. Cái sân bóng bé tí giữa ngõ là cả thế giới của lũ bóng.']] },
    { bg: ['street'], it: [['sign', 262, 78, 168, 78, ['!SÂN NÀY SẮP BÁN', 'Giá: 1 TỶ', '— Hội Giữ Tiền —'], 0.04], ['bi', 74, 107, 26, 'wow', { look: 1 }], kid2(138, 'sad', { look: 1 }),
      ['cap', 'Rồi một sáng, tấm bảng này mọc lên giữa sân.']] },
    { bg: ['flat', { col: '#ff6a3d', at: [104, 104] }], it: [['bi', 104, 104, 40, 'grit', { arms: 'fist' }], ['ball', '2', 322, 150, 15, 'think', { look: -1 }],
      ['shout', 176, 12, 150, 'Một tỷ thì một tỷ! Tớ sẽ nảy cho tới khi thành TỶ PHÚ!', 152, 84],
      ['say', 196, 112, 110, 'Cậu mới là số 1 thôi mà…', 312, 140]] },
    { bg: ['court', { t: 0 }], it: [['bump', 70, 132, 21, '+1'], ['bump', 150, 100, 21, '+1'], ['bump', 236, 138, 21, '×1.1', MINT],
      ['fn', (c) => { c.setLineDash([5, 6]); c.strokeStyle = 'rgba(255,248,234,.75)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(92, 124); c.lineTo(132, 108); c.moveTo(170, 106); c.lineTo(216, 128); c.moveTo(256, 128); c.lineTo(292, 104); c.stroke(); c.setLineDash([]); }],
      ['bi', 312, 92, 23, 'cheer', { feet: false, arms: 'up', tilt: 0.25, num: '8' }], ['sfx', '+1', 108, 96, 17, -0.2], ['sfx', '+1', 190, 78, 17, 0.15], ['sfx', '×1.1', 268, 158, 15, -0.1, MINT],
      ['cap', 'Luật của sân: chạm bumper thì số trên bóng lớn lên. Vào rổ thì số ấy đổi thành tiền.']] },
    { bg: ['street'], it: [['boss', 0, 268, 97, 0.78, 'idle'], ['coins', 322, 146, 5, 26, 3], ['bi', 82, 107, 25, 'angry', { arms: 'point', look: 1 }],
      ['cap', 'Còn quỹ của cả xóm thì nằm trong bụng một cái két… biết đi.'], ['say', 20, 52, 96, 'Này! Đứng lại!', 78, 84]] },
  ]);
  pages('b1', 'CHƯƠNG 1 · TRÙM: KÉT SẮT BIẾT ĐI', 'VÀO TRẬN', [
    { bg: ['street'], it: [['boss', 0, 250, 97, 0.82, 'talk'], ['bi', 84, 107, 26, 'angry', { look: 1 }],
      ['shout', 196, 8, 130, 'Mật mã ư? Còn lâu mới nói!', 244, 58], ['say', 14, 28, 132, 'Khỏi cần mật mã. Tớ gõ tới khi cậu tự mở!', 84, 82]] },
    { bg: ['flat', { col: '#2b44e0', at: [248, 100] }], it: [['star', 228, 96, 34, SUN], ['boss', 0, 268, 100, 0.74, 'hurt'], ['bi', 196, 92, 22, 'grit', { feet: false, tilt: -0.3, num: '64' }], ['sfx', 'CỐP!', 150, 60, 30, -0.18], kid2(40, 'cheer'), kid4(86, 'cheer'),
      ['capb', 'Màn trùm không có rổ: cứ nện vào hắn tới khi cạn máu.']] },
  ]);
  pages('o1', 'CHƯƠNG 1 · XONG', 'NHẬN THƯỞNG', [
    { bg: ['flat', { col: '#8d97b3', at: [250, 96] }], it: [['boss', 0, 250, 98, 0.84, 'ko'], ['coins', 150, 120, 9, 62, 5], ['sfx', 'CẠCH!', 96, 44, 32, -0.14],
      ['say', 214, 10, 136, 'Cạch… mở toang mất rồi!', 256, 60]] },
    { bg: ['dark'], it: [['bi', 84, 107, 25, 'happy', { arms: 'up' }], ['coins', 84, 150, 6, 40, 9],
      ['fn', (c) => { c.save(); c.globalAlpha = 0.5; c.translate(286, 97); c.scale(0.78, 0.78); c.fillStyle = '#05061c'; c.beginPath(); c.ellipse(0, 0, 37, 47, 0, 0, TAU); c.fill(); c.restore(); circ(c, 274, 88, 7); c.fillStyle = PAPER; c.fill(); circ(c, 298, 88, 7); c.fill(); }],
      ['cap', 'Quỹ của xóm đã về. Nhưng một tỷ thì còn xa, và có người đang đếm từng đồng…'], ['say', 214, 138, 150, 'Kiếm nhiều thế, đã nộp thuế chưa?', 286, 132]] },
  ]);

  /* ---------- chapter 2: the tax office ---------- */
  pages('c2', 'CHƯƠNG 2 · SỞ THUẾ', 'VÀO SÂN', [
    { bg: ['office'], it: [['bi', 70, 112, 21, 'wow', { look: 1 }], ['sign', 262, 70, 150, 60, ['!SỞ THUẾ', 'Lấy số. Chờ. Nộp.'], -0.03, '#fff8ea'],
      ['cap', 'Có tiền là có giấy mời. Sở Thuế: tầng nào cũng toàn sổ với sách.']] },
    { bg: ['office'], it: [['boss', 1, 262, 97, 0.8, 'idle'], ['bi', 80, 107, 25, 'think', { look: 1 }],
      ['say', 176, 8, 150, 'Mỗi cú vào rổ, nộp ta vài phần trăm.', 252, 54], ['say', 12, 44, 104, 'Vài là bao nhiêu ạ?', 78, 82], ['say', 236, 150, 100, 'Là… tuỳ ta.', 262, 140]] },
    { bg: ['flat', { col: '#6a3fd0', at: [110, 100] }], it: [['bi', 110, 104, 36, 'grit', { arms: 'fist' }], ['shout', 180, 20, 150, 'Vậy thì tớ kiếm nhanh hơn ông thu!', 150, 80],
      ['capb', 'Mười màn nữa. Cuối đường là bàn giấy của lão.']] },
  ]);
  pages('b2', 'CHƯƠNG 2 · TRÙM: LÃO THU THUẾ', 'VÀO TRẬN', [
    { bg: ['office'], it: [['boss', 1, 252, 97, 0.82, 'talk'], ['bi', 82, 107, 26, 'angry', { look: 1 }], ['sfx', 'CỘP!', 330, 36, 24, 0.2, PUNCH],
      ['shout', 150, 8, 138, 'Kiếm nhiều thế, đã nộp thuế chưa?', 246, 56], ['say', 12, 50, 100, 'Nộp đòn thì có!', 82, 82]] },
    { bg: ['flat', { col: '#1fae82', at: [262, 96] }], it: [['boss', 1, 262, 98, 0.8, 'arms'],
      ['fn', (c) => { c.save(); c.translate(318, 112); c.rotate(0.2); rr(c, -11, -9, 22, 18, 4); c.fillStyle = PAPER; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); c.beginPath(); c.arc(11, 0, 6, -1.2, 1.2); c.stroke(); c.restore(); c.strokeStyle = 'rgba(255,248,234,.8)'; c.lineWidth = 2; c.beginPath(); c.moveTo(312, 96); c.quadraticCurveTo(316, 88, 312, 80); c.moveTo(322, 96); c.quadraticCurveTo(326, 88, 322, 80); c.stroke(); }],
      ['bi', 92, 107, 25, 'think', { look: 1 }], ['capb', 'Coi chừng: lão vừa giơ tay đỡ đòn, vừa nhấp trà cho hồi máu.']] },
  ]);
  pages('o2', 'CHƯƠNG 2 · XONG', 'NHẬN THƯỞNG', [
    { bg: ['office'], it: [['boss', 1, 258, 100, 0.8, 'worry'], ['sign', 92, 88, 124, 56, ['!MIỄN THUẾ', 'cả năm nay'], -0.08, '#fff8ea'], ['sfx', 'CỘP!', 166, 150, 24, 0.12, PUNCH],
      ['say', 176, 6, 176, 'Thôi được… năm nay miễn thuế.', 256, 60]] },
    { bg: ['dark'], it: [['bi', 86, 107, 25, 'think', { look: 1 }], ['coins', 60, 150, 7, 44, 4],
      ['fn', (c) => { c.fillStyle = '#3d58f2'; c.beginPath(); c.moveTo(262, 136); c.quadraticCurveTo(280, 60, 316, 92); c.quadraticCurveTo(300, 112, 322, 136); c.closePath(); c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke(); c.strokeStyle = 'rgba(255,248,234,.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(232, 140); c.quadraticCurveTo(250, 132, 268, 140); c.moveTo(310, 140); c.quadraticCurveTo(330, 132, 350, 140); c.stroke(); }],
      ['think', 14, 34, 132, 'Giờ làm sao cho tiền đẻ ra tiền nhỉ?', 80, 80], ['say', 212, 20, 140, 'Lại đây, chú chỉ cho…', 290, 76]] },
  ]);

  /* ---------- chapter 3: the exchange ---------- */
  pages('c3', 'CHƯƠNG 3 · SÀN CHỨNG KHOÁN', 'VÀO SÂN', [
    { bg: ['exchange'], it: [['bi', 76, 110, 22, 'wow', { look: 1 }], kid2(126, 'wow', { look: 1 }),
      ['capb', 'Sàn Chứng Khoán. Ở đây con số nhảy còn nhanh hơn bóng.']] },
    { bg: ['exchange'], it: [['boss', 2, 262, 97, 0.8, 'idle'], kid2(70, 'happy', { look: 1 }), kid4(120, 'think', { look: 1 }), ['coins', 176, 138, 4, 22, 2],
      ['say', 150, 8, 170, 'Đưa tiền đây, mai chú trả gấp đôi.', 252, 56], ['say', 14, 56, 94, 'Thật không đấy?', 116, 94]] },
    { bg: ['exchange', { red: true }], it: [['boss', 2, 276, 100, 0.74, 'talk'], kid2(60, 'sad'), kid4(112, 'sad'), ['sfx', 'ĐỎ LỬA!', 150, 46, 26, -0.1, '#ff5a6e'],
      ['say', 12, 62, 110, 'Tiền của tụi em!', 70, 100], ['say', 150, 150, 190, 'Thị trường mà, các cháu.', 268, 138]] },
  ]);
  pages('b3', 'CHƯƠNG 3 · TRÙM: CÁ MẬP CHỨNG KHOÁN', 'VÀO TRẬN', [
    { bg: ['exchange', { red: true }], it: [['boss', 2, 256, 97, 0.82, 'talk'], ['bi', 82, 107, 26, 'angry', { look: 1, arms: 'point' }],
      ['shout', 150, 6, 150, 'Hôm nay bảng điện đỏ lửa nhé!', 250, 54], ['say', 10, 46, 118, 'Trả tiền cho tụi nhỏ!', 82, 80]] },
    { bg: ['flat', { col: '#17946f', at: [276, 104] }], it: [['boss', 2, 276, 108, 0.78, 'talk'], ['sfx', 'GRÀO!', 160, 86, 30, -0.15, PAPER],
      ['bi', 62, 118, 20, 'wow', { feet: false, tilt: -0.5 }], ['ball', '4', 136, 150, 15, 'wow', { feet: false, tilt: 0.6 }],
      ['cap', 'Hắn quát một tiếng là bóng bay tứ tung. Giữ nhịp, đánh dồn dập.']] },
  ]);
  pages('o3', 'CHƯƠNG 3 · XONG', 'NHẬN THƯỞNG', [
    { bg: ['exchange'], it: [['boss', 2, 262, 98, 0.84, 'ko'], ['coins', 120, 128, 8, 56, 8], kid2(60, 'cheer'), kid4(124, 'cheer'),
      ['say', 190, 8, 150, 'Cháy… cháy tài khoản rồi!', 262, 56]] },
    { bg: ['dark'], it: [['bi', 78, 107, 25, 'smile', { look: 1 }], kid2(132, 'happy'),
      ['fn', (c) => { c.save(); c.globalAlpha = 0.6; c.fillStyle = '#05061c'; c.beginPath(); c.ellipse(292, 96, 29, 38, 0, 0, TAU); c.fill(); c.restore(); c.strokeStyle = SUN; c.lineWidth = 2.5; c.beginPath(); c.moveTo(277, 90); c.lineTo(289, 90); c.moveTo(297, 90); c.lineTo(309, 90); c.stroke(); }],
      ['cap', 'Tiền đã về túi tụi nhỏ. Nhưng cả xóm vẫn còn một món nợ cũ.'], ['say', 214, 146, 140, 'Lãi mẹ đẻ lãi con…', 292, 138]] },
  ]);

  /* ---------- chapter 4: the pawnbrokers' alley ---------- */
  pages('c4', 'CHƯƠNG 4 · NGÕ CẦM ĐỒ', 'VÀO SÂN', [
    { bg: ['alley'], it: [['sign', 268, 84, 130, 54, ['!CẦM ĐỒ', 'Lãi tính theo giờ'], 0.05, '#ffe9b8'], ['bi', 84, 110, 22, 'think', { look: 1 }],
      ['cap', 'Ngõ Cầm Đồ, nửa đêm. Năm xưa cả xóm vay tiền ở đây để dựng cái sân.']] },
    { bg: ['alley'], it: [['boss', 3, 266, 97, 0.8, 'idle'],
      ['fn', (c) => { c.save(); c.translate(196, 96); c.rotate(-0.06); rr(c, -17, -34, 34, 78, 4); c.fillStyle = PAPER; c.fill(); c.lineWidth = 2.2; c.strokeStyle = INK; c.stroke(); c.lineWidth = 1.6; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(-11, -26 + i * 9); c.lineTo(11 - (i % 3) * 4, -26 + i * 9); c.stroke(); } c.restore(); }],
      ['bi', 78, 107, 25, 'wow', { look: 1 }], ['say', 170, 6, 150, 'Vay một. Giờ là một nghìn.', 258, 54], ['shout', 6, 30, 86, 'Một NGHÌN?!', 76, 82]] },
    { bg: ['flat', { col: '#93265a', at: [104, 104] }], it: [['bi', 104, 104, 36, 'grit', { arms: 'fist' }], ['ball', '2', 318, 150, 15, 'think', { look: -1 }],
      ['say', 204, 104, 112, 'Hay mình bán cái rổ?', 310, 138], ['shout', 180, 10, 150, 'Không bán gì hết. Mình trả bằng điểm số!', 150, 82]] },
  ]);
  pages('b4', 'CHƯƠNG 4 · TRÙM: CHỦ NỢ MẶT LẠNH', 'VÀO TRẬN', [
    { bg: ['alley'], it: [['boss', 3, 256, 97, 0.82, 'talk'], ['bi', 82, 107, 26, 'angry', { look: 1 }],
      ['shout', 160, 6, 140, 'Lãi mẹ đẻ lãi con. Trả đi.', 250, 54], ['say', 8, 34, 128, 'Trả ngay đây. Bằng một cú úp rổ!', 82, 82]] },
    { bg: ['flat', { col: '#b03a72', at: [262, 96] }], it: [['boss', 3, 262, 98, 0.8, 'arms'], ['bi', 92, 107, 25, 'think', { look: 1 }],
      ['capb', 'Hắn có đủ ba chiêu: thủ, hồi máu, quát. Đánh vỡ thế thủ là hắn choáng.']] },
  ]);
  pages('o4', 'CHƯƠNG 4 · XONG', 'NHẬN THƯỞNG', [
    { bg: ['alley'], it: [['boss', 3, 258, 98, 0.84, 'ko'],
      ['fn', (c) => { for (const q of [[150, 92, -0.4], [182, 122, 0.5]]) { c.save(); c.translate(q[0], q[1]); c.rotate(q[2]); rr(c, -15, -18, 30, 36, 3); c.fillStyle = PAPER; c.fill(); c.lineWidth = 2.2; c.strokeStyle = INK; c.stroke(); c.lineWidth = 1.5; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-9, -10 + i * 9); c.lineTo(9, -10 + i * 9); c.stroke(); } c.restore(); } }],
      ['sfx', 'XOẸT!', 100, 52, 28, -0.16, PAPER], ['say', 190, 8, 150, 'Xoá nợ. Coi như chưa gặp.', 258, 56]] },
    { bg: ['street'], it: [['sign', 262, 78, 168, 78, ['!SÂN NÀY SẮP BÁN', 'Giá: 2 TỶ', '— Hội Giữ Tiền —'], 0.04], ['bi', 76, 107, 26, 'wow', { look: 1 }],
      ['cap', 'Hết nợ, tiền đầy khay. Thế mà sáng ra…'], ['say', 8, 34, 124, 'Hôm qua là 1 tỷ cơ mà?!', 70, 84]] },
  ]);

  /* ---------- chapter 5: the palace ---------- */
  pages('c5', 'CHƯƠNG 5 · CUNG ĐIỆN LẠM PHÁT', 'VÀO SÂN', [
    { bg: ['palace'], it: [['bi', 76, 111, 21, 'wow', { look: 1 }], kid2(124, 'wow', { look: 1 }),
      ['cap', 'Cung điện Lạm Phát. Ở đây ngày nào con số cũng phồng lên, chỉ có giá trị là xẹp đi.']] },
    { bg: ['palace'], it: [['boss', 4, 258, 94, 0.86, 'idle'], ['sfx', '×2', 150, 60, 24, -0.2, SUN], ['sfx', '×2', 338, 46, 20, 0.2, SUN], ['sfx', '×2', 186, 112, 17, 0.1, SUN],
      ['say', 124, 8, 176, 'Ta in thêm một ít. Rồi thêm ít nữa. Vui mà!', 250, 48], ['bi', 70, 110, 22, 'angry', { look: 1 }]] },
    { bg: ['flat', { col: '#3b3f6b', rays: 'rgba(255,201,40,.22)', at: [104, 104] }], it: [['bi', 104, 104, 36, 'grit', { arms: 'fist' }],
      ['shout', 178, 14, 150, 'Số của ông chỉ phồng lên. Số của tớ là tự kiếm!', 150, 82], ['capb', 'Mười màn cuối của Phần 1.']] },
  ]);
  pages('b5', 'CHƯƠNG 5 · TRÙM: VUA LẠM PHÁT', 'VÀO TRẬN', [
    { bg: ['palace'], it: [['boss', 4, 258, 94, 0.88, 'talk'], ['bi', 96, 107, 26, 'angry', { look: 1 }], kid2(38, 'angry', { look: 1 }), kid4(150, 'angry', { look: 1 }),
      ['shout', 140, 4, 170, 'Tiền của các ngươi, mai chỉ còn một nửa!', 250, 46]] },
    { bg: ['flat', { col: '#d63b3b', rays: 'rgba(255,201,40,.25)', at: [186, 100] }], it: [['bi', 186, 100, 34, 'grit', { arms: 'fist' }], ['ball', '2', 82, 120, 20, 'grit'], ['ball', '4', 292, 118, 23, 'grit'],
      ['shout', 96, 6, 190, 'Còn bọn tớ thì hôm nay đông gấp đôi!', 186, 62], ['capb', 'Trận cuối của Phần 1. Đánh hết sức!']] },
  ]);
  pages('o5', 'CHƯƠNG 5 · HẾT PHẦN 1', 'NHẬN THƯỞNG', [
    { bg: ['palace'], it: [['boss', 4, 252, 102, 0.7, 'ko'], ['sfx', 'XÌIII…', 120, 56, 30, -0.12, PAPER], ['say', 196, 8, 140, 'Ta… xẹp mất rồi…', 254, 60]] },
    { bg: ['street'], it: [['sign', 268, 76, 168, 80, ['Giá: 1 TỶ', '!ĐÃ THANH TOÁN'], -0.04], ['bi', 84, 107, 27, 'cheer', { arms: 'up', crown: true }], ['coins', 150, 150, 9, 60, 6],
      ['cap', 'Giá sân trở về một tỷ. Và lần này thì Bi có đủ.']] },
    { bg: ['street', { dawn: true }], it: [['hoop', 44, 136, 1], ['sign', 232, 76, 190, 80, ['!SÂN PHỐ RỔ', 'của cả xóm', 'mở cửa suốt đêm'], 0.03, '#fff8ea'],
      ['cap', 'Sáng hôm sau, tấm bảng cũ được thay bằng tấm mới.']] },
    { bg: ['street', { dawn: true }], it: [kid2(60, 'think', { look: 1 }), kid4(112, 'happy', { look: 1 }), ['bi', 266, 105, 28, 'happy', { crown: true, num: '1B', look: -1 }],
      ['say', 8, 8, 150, 'Thành tỷ phú rồi, giờ cậu làm gì?', 96, 94], ['say', 196, 16, 150, 'Làm gì à? Nảy tiếp chứ!', 258, 62]] },
    { bg: ['flat', { col: '#2b44e0', at: [116, 104] }], it: [['bi', 116, 108, 30, 'wow', { crown: true, num: '1B', look: 1 }], ['note', 268, 92, 130, 86, ['!THÔNG BÁO', 'Cả ngõ Phố Rổ', 'đã có chủ mới', '— Tháp Vàng —'], 0.06],
      ['cap', 'Hết Phần 1. Nhưng ngay sáng hôm ấy, cả ngõ nhận được cùng một lá thư…']] },
  ]);

  /* a boss page's first panel in part two: the boss on the right says his line, Bi answers from the left
     (the balloons are kept off the boss's hat) */
  const faceOff = (bg, n, line, reply, o) => ({ bg, it: [['boss', n, 298, 98, 0.8, 'talk'], ['bi', 54, 111, 22, 'angry', Object.assign({ look: 1 }, o)],
    ['shout', 26, 6, 178, line, 262, 78], ['say', 92, 88, 124, reply, 78, 108]] });

  /* ====================== part two: the big city ======================
     The court is saved, but the whole lane has been bought to build a tower on. To buy it back takes a thousand
     billion, and five powers of the city hold a piece of the land each. */

  /* ---------- chapter 6: the building site ---------- */
  pages('c6', 'PHẦN 2 · CHƯƠNG 6 · CÔNG TRƯỜNG THÁP VÀNG', 'VÀO SÂN', [
    { bg: ['site'], it: [['bi', 78, 110, 22, 'wow', { look: 1 }], kid2(128, 'sad', { look: 1 }),
      ['cap', 'Thành phố Số. Nhìn đâu cũng thấy công trường của Tập đoàn Tháp Vàng.']] },
    { bg: ['site'], it: [['sign', 250, 84, 176, 70, ['!THÁP VÀNG 99 TẦNG', 'xây trên ngõ Phố Rổ', 'Khởi công: tuần sau'], -0.03], ['bi', 76, 107, 25, 'angry', { look: 1 }],
      ['say', 8, 34, 120, 'Trên ngõ của bọn tớ á?!', 72, 84]] },
    { bg: ['flat', { col: '#3f5a78', rays: 'rgba(255,201,40,.2)', at: [104, 104] }], it: [['bi', 104, 104, 36, 'grit', { arms: 'fist' }],
      ['shout', 176, 10, 156, 'Một tỷ cứu được cái sân. Cứu cả ngõ thì cần MỘT NGHÌN TỶ!', 150, 82], ['capb', 'Năm mảnh đất, năm ông chủ. Lại nảy thôi.']] },
  ]);
  pages('b6', 'CHƯƠNG 6 · TRÙM: BÀ TRÙM ĐỊA ỐC', 'VÀO TRẬN', [
    faceOff(['site'], 5, 'Đất này của ta. Sân của các ngươi chỉ là ô đỗ xe!', 'Sân bóng không phải chỗ đỗ xe!'),
    { bg: ['flat', { col: '#f2b400', rays: 'rgba(16,21,74,.14)', at: [262, 96] }], it: [['boss', 5, 262, 98, 0.8, 'arms'], ['bi', 92, 107, 25, 'think', { look: 1 }],
      ['capb', 'Bà ta dựng rào chắn rồi tự vá lại. Phá thế thủ trước, đánh dồn sau.']] },
  ]);
  pages('o6', 'CHƯƠNG 6 · XONG', 'NHẬN THƯỞNG', [
    { bg: ['site'], it: [['boss', 5, 256, 98, 0.84, 'ko'], ['sfx', 'RẦM!', 104, 56, 32, -0.14], ['note', 150, 124, 78, 44, ['!SỔ ĐỎ', 'mảnh 1'], -0.2],
      ['say', 190, 8, 150, 'Thôi… ta bán lại, giá gốc.', 256, 58]] },
    { bg: ['neon'], it: [['bi', 80, 110, 23, 'happy', { arms: 'up' }], kid2(134, 'cheer'),
      ['cap', 'Mảnh đất đầu tiên đã về. Còn bốn mảnh, mỗi mảnh một ông chủ.'], ['shout', 196, 132, 150, 'Mua đi! Mua nữa đi!', 330, 120]] },
  ]);

  /* ---------- chapter 7: the street of signs ---------- */
  pages('c7', 'CHƯƠNG 7 · PHỐ BIỂN HIỆU', 'VÀO SÂN', [
    { bg: ['neon'], it: [['bi', 76, 110, 22, 'wow', { look: 1 }], kid2(126, 'wow', { look: 1 }), kid4(176, 'happy', { look: 1 }),
      ['capb', 'Phố Biển Hiệu. Ở đây đèn không bao giờ tắt, còn ví thì không bao giờ đầy.']] },
    { bg: ['neon'], it: [['boss', 6, 298, 98, 0.8, 'idle'], kid2(44, 'cheer', { look: 1 }), ['bi', 104, 109, 23, 'think', { look: 1 }],
      ['say', 96, 6, 150, 'Bóng mới! Bóng xịn! Trả góp không đồng!', 266, 80], ['say', 6, 62, 70, 'Tớ muốn!', 44, 100]] },
    { bg: ['neon'], it: [kid2(58, 'sad'), kid4(110, 'sad'), ['bi', 262, 107, 26, 'angry', { look: -1, arms: 'point' }],
      ['cap', 'Tới tối, cả bọn hết sạch tiền mà chẳng nhớ nổi đã mua gì.'], ['say', 176, 46, 150, 'Phải tắt cái biển to nhất kia đi.', 262, 80]] },
  ]);
  pages('b7', 'CHƯƠNG 7 · TRÙM: ÔNG HOÀNG QUẢNG CÁO', 'VÀO TRẬN', [
    faceOff(['neon'], 6, 'Mua đi! Mua nữa đi! Không cần cũng mua!', 'Tớ chỉ cần cái ngõ của tớ.'),
    { bg: ['flat', { col: '#ff3ea5', at: [272, 104] }], it: [['boss', 6, 272, 106, 0.78, 'talk'], ['sfx', 'SALE!!!', 150, 92, 28, -0.14, SUN],
      ['bi', 60, 122, 20, 'wow', { feet: false, tilt: -0.5 }], ['cap', 'Hắn quát rất to. Bóng văng ra thì gom lại rồi đánh tiếp.']] },
  ]);
  pages('o7', 'CHƯƠNG 7 · XONG', 'NHẬN THƯỞNG', [
    { bg: ['neon', { off: true }], it: [['boss', 6, 258, 98, 0.84, 'ko'], ['sfx', 'TẮT!', 104, 60, 32, -0.14, PAPER],
      ['say', 180, 8, 170, 'Hết… hết ngân sách quảng cáo rồi.', 258, 58]] },
    { bg: ['neon', { off: true }], it: [['bi', 78, 110, 23, 'happy'], kid2(130, 'happy'), kid4(180, 'happy'), ['coins', 300, 150, 5, 30, 4],
      ['cap', 'Đèn tắt, cả phố ngủ được một giấc. Mảnh đất thứ hai đã về.'], ['say', 204, 104, 150, 'Quay thêm ván nữa là gỡ ngay!', 352, 150]] },
  ]);

  /* ---------- chapter 8: the casino boat ---------- */
  pages('c8', 'CHƯƠNG 8 · SÒNG BÀI NỔI', 'VÀO SÂN', [
    { bg: ['casino'], it: [['bi', 76, 110, 22, 'think', { look: 1 }], kid2(126, 'wow', { look: 1 }),
      ['cap', 'Sòng Bài Nổi: một con tàu đậu giữa sông, không có đồng hồ và không có cửa sổ.']] },
    { bg: ['casino'], it: [['boss', 7, 298, 98, 0.8, 'idle'], kid2(66, 'cheer', { look: 1 }), ['coins', 126, 140, 5, 26, 2],
      ['say', 100, 26, 150, 'Ván đầu ta cho thắng. Thấy dễ chưa?', 264, 84], ['say', 6, 70, 70, 'Dễ thật!', 64, 100]] },
    { bg: ['casino'], it: [kid2(60, 'sad'), ['bi', 250, 107, 26, 'angry', { look: -1 }],
      ['cap', 'Tới ván thứ mười thì không còn dễ nữa.'], ['say', 150, 40, 176, 'Máy này chỉ thua một kiểu: mình không chơi theo luật của nó.', 250, 80]] },
  ]);
  pages('b8', 'CHƯƠNG 8 · TRÙM: MÁY XÈNG MỘT TAY', 'VÀO TRẬN', [
    faceOff(['casino'], 7, 'Quay thêm ván nữa là gỡ ngay!', 'Tớ không quay. Tớ nện.'),
    { bg: ['flat', { col: '#5a2382', rays: 'rgba(255,201,40,.22)', at: [262, 96] }], it: [['boss', 7, 262, 98, 0.8, 'arms'], ['bi', 92, 107, 25, 'think', { look: 1 }], ['sfx', '7 7 ?', 150, 60, 26, -0.1, SUN],
      ['capb', 'Nó vừa hồi máu vừa quát. Đánh dồn dập, đừng để nó kịp quay đủ ba hình.']] },
  ]);
  pages('o8', 'CHƯƠNG 8 · XONG', 'NHẬN THƯỞNG', [
    { bg: ['casino'], it: [['boss', 7, 258, 98, 0.84, 'ko'], ['coins', 130, 110, 12, 80, 12], ['sfx', 'KENG!', 96, 50, 32, -0.14],
      ['say', 190, 22, 150, 'Nổ hũ… mà là hũ của ngươi.', 258, 62]] },
    { bg: ['bazaar'], it: [['bi', 78, 110, 23, 'happy', { arms: 'up' }], kid2(132, 'cheer'), ['coins', 100, 152, 6, 44, 7],
      ['capb', 'Tiền thua của cả phố rơi ra như mưa. Mảnh đất thứ ba đã về.'], ['say', 190, 92, 150, 'Lên mặt trăng nào, các bạn nhỏ!', 340, 80]] },
  ]);

  /* ---------- chapter 9: the market of money that is not there ---------- */
  pages('c9', 'CHƯƠNG 9 · CHỢ TIỀN ẢO', 'VÀO SÂN', [
    { bg: ['bazaar'], it: [['bi', 76, 110, 22, 'wow', { look: 1 }], kid4(128, 'think', { look: 1 }),
      ['capb', 'Chợ Tiền Ảo. Hàng ở đây không sờ được, còn giá thì đổi theo từng phút.']] },
    { bg: ['bazaar'], it: [['boss', 8, 298, 98, 0.8, 'idle'], ['bi', 46, 110, 22, 'think', { look: 1 }], kid2(104, 'think', { look: 1 }),
      ['say', 92, 4, 150, 'Đồng Ảo sắp lên mặt trăng! Mua trước khi quá muộn!', 266, 82], ['say', 134, 92, 104, 'Mặt trăng có xa không ạ?', 122, 112]] },
    { bg: ['bazaar', { down: true }], it: [kid2(58, 'wow'), kid4(110, 'sad'), ['bi', 258, 107, 26, 'angry', { look: -1 }], ['sfx', 'RƠI!', 96, 82, 26, 0.16, '#ff5a6e'],
      ['capb', 'Hoá ra mặt trăng là một con dốc.'], ['say', 190, 62, 150, 'Số thật thì phải tự nảy mà ra.', 258, 82]] },
  ]);
  pages('b9', 'CHƯƠNG 9 · TRÙM: TAY BUÔN TIỀN ẢO', 'VÀO TRẬN', [
    faceOff(['bazaar', { down: true }], 8, 'Lên mặt trăng! Bám chắc vào!', 'Xuống đất nói chuyện đã!', { arms: 'point' }),
    { bg: ['flat', { col: '#0e5a66', rays: 'rgba(166,226,46,.25)', at: [262, 96] }], it: [['boss', 8, 262, 98, 0.8, 'arms'], ['bi', 92, 107, 25, 'think', { look: 1 }],
      ['capb', 'Hắn đủ cả ba chiêu và ra chiêu nhanh. Giữ bóng trên sân càng lâu càng tốt.']] },
  ]);
  pages('o9', 'CHƯƠNG 9 · XONG', 'NHẬN THƯỞNG', [
    { bg: ['bazaar', { down: true }], it: [['boss', 8, 262, 100, 0.84, 'ko'], ['sfx', 'XẸT!', 96, 100, 32, -0.14, PAPER], ['say', 60, 8, 150, 'Về… về không rồi.', 232, 78]] },
    { bg: ['dark'], it: [['bi', 78, 107, 25, 'smile', { look: 1 }], kid2(132, 'happy'),
      ['fn', (c) => { c.save(); c.globalAlpha = 0.62; c.fillStyle = '#05061c'; c.fillRect(244, 20, 96, 116); c.fillRect(262, 4, 60, 18); c.restore(); c.fillStyle = SUN; c.fillRect(264, 60, 20, 8); c.fillRect(300, 60, 20, 8); }],
      ['cap', 'Mảnh đất thứ tư đã về. Chỉ còn toà tháp cao nhất thành phố.'], ['say', 190, 146, 170, 'Ta to quá, không ai dám để ta đổ.', 292, 132]] },
  ]);

  /* ---------- chapter 10: the bank tower ---------- */
  pages('c10', 'CHƯƠNG 10 · THÁP NGÂN HÀNG', 'VÀO SÂN', [
    { bg: ['bank'], it: [['bi', 76, 111, 21, 'wow', { look: 1 }], kid2(124, 'wow', { look: 1 }),
      ['cap', 'Tháp Ngân Hàng. Tiền của cả thành phố nằm trong này, kể cả tiền của Phố Rổ.']] },
    { bg: ['bank'], it: [['boss', 9, 298, 98, 0.8, 'idle'], ['note', 204, 110, 50, 66, ['MẪU', '70', 'trang'], -0.1], ['bi', 74, 108, 24, 'wow', { look: 1 }],
      ['say', 92, 4, 150, 'Gửi thì dễ. Rút thì… điền mẫu này đã.', 264, 82], ['say', 6, 52, 124, 'Bảy mươi trang?!', 72, 84]] },
    { bg: ['flat', { col: '#7d2b22', rays: 'rgba(255,201,40,.22)', at: [186, 100] }], it: [['bi', 186, 100, 34, 'grit', { arms: 'fist' }], ['ball', '2', 82, 120, 20, 'grit'], ['ball', '4', 292, 118, 23, 'grit'],
      ['shout', 100, 6, 180, 'Vậy thì bọn tớ rút bằng tay gạt!', 186, 62], ['capb', 'Mười màn cuối của Phần 2.']] },
  ]);
  pages('b10', 'CHƯƠNG 10 · TRÙM: NGÂN HÀNG NUỐT CHỬNG', 'VÀO TRẬN', [
    faceOff(['bank'], 9, 'Ta to quá rồi, không ai dám để ta đổ!', 'Tớ dám.'),
    { bg: ['flat', { col: '#963a2e', rays: 'rgba(255,248,234,.2)', at: [262, 96] }], it: [['boss', 9, 262, 98, 0.8, 'arms'], ['bi', 92, 107, 25, 'grit', { look: 1, arms: 'fist' }],
      ['capb', 'Trùm cuối Phần 2: thủ, hồi máu, quát, đủ cả, và ra chiêu rất nhanh.']] },
  ]);
  pages('o10', 'CHƯƠNG 10 · HẾT PHẦN 2', 'TIẾP', [
    { bg: ['bank'], it: [['boss', 9, 250, 100, 0.84, 'ko'], ['coins', 120, 120, 12, 80, 15], ['sfx', 'ẦM!', 100, 50, 34, -0.14],
      ['say', 176, 4, 170, 'Đổ… thật rồi. Cứu trợ đâu?!', 250, 56]] },
    { bg: ['street', { dawn: true }], it: [['sign', 250, 76, 176, 80, ['!NGÕ PHỐ RỔ', 'của cả xóm', 'không bán'], 0.03, '#fff8ea'], ['bi', 84, 105, 27, 'cheer', { arms: 'up', crown: true, num: '1T' }], kid2(150, 'cheer'),
      ['cap', 'Một nghìn tỷ, đủ từng đồng. Cả ngõ đã về tay cả xóm.']] },
  ]);
  /* shown after the last chapter there is yet, while the story is not all written */
  pages('tbc10', 'CÒN TIẾP', 'XEM KẾT QUẢ', [
    { bg: ['dark'], it: [['fn', (c) => { circ(c, 300, 62, 30); c.fillStyle = 'rgba(255,246,194,.2)'; c.fill(); circ(c, 300, 62, 22); c.fillStyle = '#fff6c2'; c.fill(); c.save(); c.globalAlpha = 0.9; c.fillStyle = '#05061c'; c.beginPath(); c.moveTo(190, 118); c.lineTo(340, 118); c.lineTo(318, 146); c.lineTo(208, 146); c.closePath(); c.fill(); c.fillRect(258, 44, 6, 76); c.beginPath(); c.moveTo(264, 48); c.lineTo(318, 78); c.lineTo(264, 100); c.closePath(); c.fill(); c.restore(); c.strokeStyle = 'rgba(255,248,234,.4)'; c.lineWidth = 2.5; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(20 + i * 96, 156 + (i % 2) * 6); c.quadraticCurveTo(50 + i * 96, 146 + (i % 2) * 6, 80 + i * 96, 156 + (i % 2) * 6); c.stroke(); } }], ['coins', 264, 112, 7, 44, 31],
      ['cap', 'Đêm ấy, ngoài khơi có một con tàu chở đầy vàng đổi hướng về phía thành phố…']] },
    { bg: ['flat', { col: '#2b44e0', at: [186, 104] }], it: [['bi', 186, 112, 27, 'happy', { crown: true, num: '1T' }], ['sfx', 'CÒN TIẾP', 186, 26, 28, -0.04],
      ['capb', 'Phần 3 đang được viết. Lượt chơi của bạn được giữ nguyên để chơi tiếp.']] },
  ]);
  /* (the last page of all, for when the twentieth chapter is written) */
  pages('end', 'HẾT TRUYỆN', 'XEM KẾT QUẢ', [
    { bg: ['flat', { col: '#2b44e0', at: [186, 104] }], it: [['bi', 186, 112, 27, 'cheer', { arms: 'up', crown: true, num: '∞' }], ['sfx', 'HẾT', 186, 24, 30, -0.05],
      ['capb', '…mà chưa hết đâu: chế độ Vô tận vẫn đang chờ kỷ lục của bạn.']] },
  ]);
  return P;
})();
