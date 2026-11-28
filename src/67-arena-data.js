/* ===================== Đấu Trùm: what the mode is made of =====================
   Courts, bosses, gear, moves, skills and upgrades are plain data. A new chapter of the story is a new entry in COURTS;
   past the last hand-written one, courts are made up from the lists at the bottom, so the road never ends. */

/* ---- gear: what the player draws onto the slots. Tier t is entry t - 1 of each table ---- */
const GEAR_MAX = 7;
const G_ADD = [1, 3, 8, 20, 50, 125, 320];
const GEAR = {
  /* grow: makes the ball's number bigger */
  cone: { name: 'Cọc tập', role: 'grow', kind: 'add', w: 40, col: '#ff8a3d',
    val: (t) => G_ADD[t - 1], tell: (t) => 'bóng chạm vào được cộng ' + G_ADD[t - 1] + ' lần số gốc' },
  board: { name: 'Bảng rổ', role: 'grow', kind: 'mul', w: 24, col: '#fff8ea',
    val: (t) => [1.3, 1.5, 1.75, 2.1, 2.5, 3, 3.6][t - 1], tell: (t) => 'nhân số trên bóng với ' + GEAR.board.val(t) + ', mỗi quả bóng một lần cho tới khi nó rơi' },
  fan: { name: 'Quạt sân', role: 'grow', kind: 'rotor', w: 12, col: '#8fd3ff',
    val: (t) => Math.ceil(G_ADD[t - 1] * 0.6), tell: (t) => 'cánh quạt quay, quật bóng đi và cộng ' + GEAR.fan.val(t) + ' lần số gốc' },
  /* pass: gets the ball to the boss */
  shoe: { name: 'Giày bật', role: 'pass', kind: 'add', w: 22, col: '#3ee6c1',
    val: (t) => Math.ceil(G_ADD[t - 1] * 0.5), rest: 2.5, tell: (t) => 'đá bóng thẳng vào trùm và cộng ' + GEAR.shoe.val(t) + ' lần số gốc, rồi nghỉ ' + GEAR.shoe.rest + ' giây' },
  feed: { name: 'Máy chuyền', role: 'pass', kind: 'cannon', w: 12, col: '#ff6a3d',
    val: (t) => [1.5, 1.9, 2.4, 3, 3.8, 4.8, 6][t - 1], tell: (t) => 'bắt bóng rồi bắn vào đầu trùm, cú đó mạnh gấp ' + GEAR.feed.val(t) + ' (nghỉ 8 giây)' },
  /* keep: keeps the ball alive */
  bottle: { name: 'Bình nước', role: 'keep', kind: 'add', w: 14, col: '#b28cff',
    val: (t) => [4, 5, 6, 7, 8, 10, 12][t - 1], rest: (t) => [12, 11, 10, 9, 8, 7, 6][t - 1],
    tell: (t) => 'tiếp sức: ' + GEAR.bottle.val(t) + ' giây tới bóng rơi sẽ được cứu (nghỉ ' + GEAR.bottle.rest(t) + ' giây)' },
  /* cash */
  pig: { name: 'Heo đất', role: 'cash', kind: 'pig', w: 10, col: '#ffb3cc',
    val: (t) => [3, 5, 8, 12, 18, 27, 40][t - 1], tell: (t) => 'chạm 4 lần thì vỡ, trả tiền bằng ' + GEAR.pig.val(t) + ' lần số trên bóng' },
};
const ROLE_NAME = { grow: 'làm bóng lớn', pass: 'đưa bóng tới trùm', keep: 'giữ mạng bóng', cash: 'kiếm tiền' };

/* ---- where gear can stand: every court has its own pattern around the boss, who stands in the middle of it, so a ball
   that is knocked about among the gear keeps running into him. The first ARENA_SLOT0 entries are open from the start.
   Centres are at least 84 apart, 62 from a wall and 100 from the boss, so a ball always fits between two things ---- */
const BOSS_AT = [210, 214];
const SLOT_SETS = {
  hex: [[158, 304], [262, 304], [106, 214], [314, 214], [210, 394], [158, 124], [262, 124], [106, 394], [314, 394], [210, 480]],
  cols: [[210, 330], [100, 250], [320, 250], [210, 420], [100, 150], [320, 150], [100, 350], [320, 350], [100, 450], [320, 450]],
  ring: [[210, 342], [82, 214], [338, 214], [120, 304], [300, 304], [120, 124], [300, 124], [210, 440], [120, 420], [300, 420]],
};

/* ---- what a boss can do back. `call` is what he shouts while winding up ---- */
const MOVES = {
  block: { name: 'GIƠ TAY THỦ', call: 'Thủ này!', tell: 'giơ tay thủ: đòn đánh chỉ còn một phần năm. Đánh cho hết các vạch khiên (hoặc ÚP RỔ) là PHÁ THỦ' },
  whistle: { name: 'TUÝT CÒI', call: 'Tuýt! Phạm lỗi!', tell: 'thổi phạt: món đồ xịn nhất bị cấm 6 giây (trùm sân phạt hai món)' },
  shout: { name: 'QUÁT', call: 'RA KHỎI SÂN!', tell: 'quát: mọi quả bóng bị thổi bay xuống dưới' },
  heal: { name: 'UỐNG NƯỚC', call: 'Nghỉ uống nước đã.', tell: 'uống nước: hồi lại một ít máu, mỗi lần một ít hơn' },
};

/* ---- skills: the player's own moves, on buttons in the bottom corners. `need` is how many bosses must be beaten ---- */
const SKILLS = [
  { id: 'dunk', name: 'ÚP RỔ', cd: 20, need: 1, tell: 'Quả bóng lớn nhất bay lên úp thẳng xuống đầu trùm: cả loạt đòn mạnh gấp 4, phá luôn thế thủ.' },
  { id: 'timeout', name: 'HỘI Ý', cd: 40, need: 3, tell: 'Trùm choáng 6 giây (ăn đòn gấp đôi), đồ bị phạt được trả lại, mọi quả bóng được cứu nếu rơi.' },
  { id: 'fast', name: 'PHẢN CÔNG', cd: 35, need: 6, tell: 'BỐC LỬA ngay lập tức: 8 giây đồ cộng gấp đôi, đòn đánh gấp đôi.' },
];

/* ---- upgrades bought with the court's own money: they start over on every new court ---- */
const AUPS = [
  { id: 'base', name: 'Bơm căng', max: 60, c0: 120, r: 2.4, tell: () => 'Số gốc của bóng ' + fmt(ballBase()) + ' → ' + fmt(baseAt(upLv('base') + 1)) + '. Đồ trên sân cộng theo số gốc.' },
  { id: 'ball', name: 'Thêm bóng', max: 4, c0: 60, r: 5, tell: () => 'Thêm 1 quả bóng lên sân (đang có ' + ballsOwned() + ').' },
  { id: 'slot', name: 'Mở thêm ô', max: 9, c0: 80, r: 2.3, tell: () => 'Mở thêm 1 ô đặt đồ (đang mở ' + slotsOpen() + '/' + courtDef().slots.length + ').' },
  { id: 'net', name: 'Lưới hồi nhanh', max: 3, c0: 300, r: 6, tell: () => 'Lưới dưới tay gạt cứu bóng rơi rồi phải hồi lại: hồi trong ' + NET_CD[1 + upLv('net')] + (upLv('net') < 3 ? ' → ' + NET_CD[2 + upLv('net')] : '') + ' giây.' },
  { id: 'luck', name: 'Bốc xịn', max: 5, c0: 440, r: 3.2, tell: () => 'Bốc đồ có ' + (upLv('luck') + 1) * 12 + '% ra thẳng đồ cấp 2.' },
];
/* ---- and the ones bought with trophies: these stay for good ---- */
const ATREE = [
  { id: 'power', name: 'Uy tín', max: 60, c0: 2, step: 1, tell: () => 'Bóng đánh trùm mạnh thêm 20% ở mọi sân (đang +' + treeLv('power') * 20 + '%).' },
  { id: 'combo', name: 'Nện nhồi', max: 3, c0: 4, step: 5, tell: () => 'Mỗi lần chạm trùm, bóng nện thêm 1 phát (đang ' + flurryN() + ' phát).' },
  { id: 'bag', name: 'Túi đồ', max: 4, c0: 3, step: 3, tell: () => 'Sân mới có sẵn thêm 1 món đồ (đang ' + treeLv('bag') + ').' },
  { id: 'away', name: 'Quản lý sân', max: 10, c0: 2, step: 2, tell: () => 'Lúc bạn vắng, sân được tính thêm 1 giờ (đang ' + awayHours() + ' giờ).' },
  { id: 'cool', name: 'Thể lực', max: 5, c0: 4, step: 4, tell: () => 'Chiêu hồi nhanh hơn 8% (đang ' + treeLv('cool') * 8 + '%).' },
  { id: 'cheap', name: 'Mặc cả', max: 5, c0: 3, step: 3, tell: () => 'Bốc đồ rẻ hơn 6% (đang ' + treeLv('cheap') * 6 + '%).' },
];

/* ---- the numbers of the mode, in one place for the balance bot to turn ---- */
const AE = {
  /* A boss's health is hp0 * k^i (in the court's money, see `u`), the court's own boss hpLast times that. k is hpK on the
     first court and hpKc times bigger on each one after, which is what makes a later court longer */
  hp0: 37.5, hpK: 4.5, hpKc: 1.06, hpLast: 3.2, cash0: 60,
  /* `u` is the size of the court's money: health, pocket money and every price above are counted in it. A ball starts at
     base0, so u sets how many touches a boss takes */
  u: 40, uC: 1.25, base0: 10,                         /* every court's money is uC times the size of the one before */
  /* money for each point of damage; beating a boss pays this share of his health on top (in money, so times pay as well).
     hp0 and pay move together: when balls stopped being lost so often, bosses got 2.5 times the health and each point of
     it 0.4 of the money, so a boss is worth what he was */
  pay: 0.4, bounty: 0.3,
  draw0: 24, drawR: 1.3,                              /* the price ladder of drawing gear */
  baseR: 1.5,                                         /* what one "Bơm căng" does to the ball's own number */
  awayK: 0.5, awayH: 2, cupH: 1,                      /* time away: half the measured rate, for up to awayH hours; a finished court sends cupH trophies an hour */
  slam: 4, stun: 6, fastT: 8, banT: 6, heal: 0.04, healK: 0.75, coolK: 0.4,
  /* the fight: hits to a touch and the time between them, the same ball's rest, his kick */
  flurry: 3, jab: 0.085, hitCd: 0.14, kick: 400,
  streakT: 2.5, streakK: 0.02, streakMax: 50,         /* hits closer together than streakT build a streak; each adds streakK, up to streakMax of them */
  crit: 0.1, critK: 2.5,
  feverN: 40,                                         /* hits that fill the fire line */
  tapK: 0.2, tapCd: 0.1, tapFever: 0.34,              /* a tap on the boss: this share of the biggest ball, at most every tapCd seconds */
  blockT: 4.5, guard: 5, guardLast: 3, guardK: 0.2, dizzy: 4, dizzyK: 2,   /* his guard: seconds up, hits to break it, what gets through; then how long and how badly he reels */
  tele: 1.1, cut: 4, cutStun: 1.2,                    /* his wind-up, and the hits during it that spoil the move */
  aim: 0.7, aimErr: 44,                               /* flippers on automatic send the ball at him: how much of the correction, and how far off it may be */
  handK: 1.5,                                         /* a player who works the flippers himself hits this much harder */
};

/* ---- the story so far. A look is: body and trim colours, shape (round, box, tall), hat, eyes, and a jersey number or sign ---- */
const COURTS = [
  { name: 'Sân xi măng xóm Đình', set: 'hex', pool: ['cone', 'board', 'shoe'],
    intro: ['Cả xóm chỉ có đúng một quả bóng và một cái sân.', 'Nhưng sân đã có chủ: mấy ông trùm đứng giữ rổ, không cho ai ném.', 'Hạ từng trùm một để lấy lại sân!'],
    outro: 'Sân xóm Đình đã về tay đội bóng. Tin này bay nhanh hơn cả quả bóng.',
    bosses: [
      { name: 'Cột Rổ Lung Lay', look: { body: '#9aa3b8', trim: '#ff6a3d', shape: 'tall', hat: 'board', eye: 'big' },
        in: 'Ném nhẹ thôi… tôi sắp đổ rồi!', out: 'Đổ thật rồi nhé!', moves: [] },
      { name: 'Trọng Tài Tuýt', look: { body: '#f4f4f4', trim: '#10154a', shape: 'round', hat: 'whistle', eye: 'angry', num: '!' },
        in: 'Tuýt! Ai cho phép ném?', out: 'Tuýt… hết giờ của tôi rồi.', moves: ['whistle'], every: 13 },
      { name: 'Thánh Chắn Bóng', look: { body: '#ff3e7f', trim: '#fff8ea', shape: 'tall', hat: 'band', eye: 'angry', num: '0' },
        in: 'Không quả nào qua nổi tay này!', out: 'Tay tôi… mỏi quá.', moves: ['block'], every: 11 },
      { name: 'Máy Bán Nước Nuốt Xu', look: { body: '#3d58f2', trim: '#ffc928', shape: 'box', hat: 'antenna', eye: 'dot', num: '$' },
        in: 'Bỏ xu vào. Không trả lại đâu.', out: 'Lỗi… lỗi… trả hết xu!', moves: ['heal'], every: 12 },
      { name: 'Linh Vật Gà Bông', look: { body: '#ffc928', trim: '#ff6a3d', shape: 'round', hat: 'comb', eye: 'big', num: '1' },
        in: 'Cục ta cục tác! Sân này của đội gà!', out: 'Em chỉ là sinh viên làm thêm thôi mà!', moves: ['shout', 'whistle'], every: 11, sway: 46 },
      { name: 'Vua Sân Xi Măng', look: { body: '#7a4bd6', trim: '#ffc928', shape: 'round', hat: 'crown', eye: 'glasses', num: '10' },
        in: 'Mười năm nay chưa ai úp được rổ sân này.', out: 'Được. Sân này là của các cậu.', moves: ['block', 'whistle'], every: 9 },
    ] },
  { name: 'Nhà thi đấu trường Làng', set: 'cols', pool: ['cone', 'board', 'shoe', 'bottle', 'feed'], fixed: [['peg', 58, 196], ['peg', 362, 196]],
    intro: ['Nhà thi đấu của trường mời đội bóng xóm tới… để dằn mặt.', 'Sàn gỗ bóng loáng, và trùm ở đây khó chịu hơn nhiều.', 'Đồ mới: Bình nước cứu bóng, Máy chuyền bắn thẳng vào trùm.'],
    outro: 'Cả trường đứng trên khán đài vỗ tay. Thầy giám thị cũng lén vỗ theo.',
    bosses: [
      { name: 'Thầy Giám Thị', look: { body: '#6b7a99', trim: '#fff8ea', shape: 'box', hat: 'none', eye: 'glasses', num: '7h' },
        in: 'Trật tự! Giờ này là giờ tự học!', out: 'Thôi được, ra chơi năm phút.', moves: ['whistle'], every: 11 },
      { name: 'Cây Lau Sàn', look: { body: '#3ee6c1', trim: '#10154a', shape: 'tall', hat: 'mop', eye: 'sleepy' },
        in: 'Sàn vừa lau! Cấm vào!', out: 'Lại bẩn mất rồi…', moves: ['shout'], every: 10, sway: 60 },
      { name: 'Bảng Điểm Ăn Gian', look: { body: '#10154a', trim: '#ff3e7f', shape: 'box', hat: 'antenna', eye: 'dot', num: '99' },
        in: 'Tỉ số 99–0, nghiêng về tôi.', out: 'Hết… pin…', moves: ['heal', 'whistle'], every: 10 },
      { name: 'Đội Trưởng Tạo Dáng', look: { body: '#ff6a3d', trim: '#fff8ea', shape: 'tall', hat: 'band', eye: 'sleepy', num: '23' },
        in: 'Chờ chút, để tôi chụp cái ảnh.', out: 'Xấu mặt quá, đừng đăng nhé!', moves: ['block'], every: 9 },
      { name: 'Đồng Hồ 24 Giây', look: { body: '#232b78', trim: '#ffc928', shape: 'round', hat: 'antenna', eye: 'dot', num: '24' },
        in: 'Tích tắc. Các cậu sắp hết giờ.', out: 'Hết… giờ… của tôi.', moves: ['heal', 'block'], every: 8 },
      { name: 'Huấn Luyện Viên Quát', look: { body: '#d63b3b', trim: '#fff8ea', shape: 'round', hat: 'cap', eye: 'angry', num: 'HLV' },
        in: 'CHẠY! CHẠY NỮA! Chưa đủ!', out: '…Giỏi. Mai tập tiếp.', moves: ['shout', 'block', 'whistle'], every: 8, sway: 40 },
    ] },
  { name: 'Sân thượng Chợ Đêm', set: 'ring', pool: ['cone', 'board', 'shoe', 'bottle', 'feed', 'pig', 'fan'], fixed: [['peg', 58, 330], ['peg', 362, 330]],
    intro: ['Trên nóc chợ đêm có một cái sân chỉ sáng đèn sau mười giờ.', 'Ai thắng ở đây thì cả thành phố biết tên.', 'Đồ mới: Heo đất trả tiền, Quạt sân quật bóng.'],
    outro: 'Đèn chợ đêm tắt dần. Sáng mai cả thành phố sẽ nhắc tới đội bóng xóm Đình.',
    bosses: [
      { name: 'Đèn Cao Áp Chập Chờn', look: { body: '#ffe27a', trim: '#10154a', shape: 'tall', hat: 'bulb', eye: 'sleepy' },
        in: 'Tắt… bật… tắt… đố ném trúng.', out: 'Cháy bóng rồi.', moves: ['whistle'], every: 9 },
      { name: 'Xe Kem Lạc Đường', look: { body: '#ffb3cc', trim: '#3d58f2', shape: 'box', hat: 'cap', eye: 'big', num: 'KEM' },
        in: 'Kem đây! Ăn kem thì khỏi chơi bóng nhé.', out: 'Tan chảy mất thôi…', moves: ['heal', 'shout'], every: 9, sway: 70 },
      { name: 'Bình Luận Viên Nói Dai', look: { body: '#2f9e6f', trim: '#fff8ea', shape: 'round', hat: 'antenna', eye: 'glasses', num: 'TV' },
        in: 'Và anh ấy ném… trượt! Tôi đoán trước mà.', out: 'Tôi… hết lời rồi.', moves: ['shout', 'whistle'], every: 8 },
      { name: 'Anh Em Chắn Đôi', look: { body: '#3d58f2', trim: '#ffc928', shape: 'box', hat: 'band', eye: 'angry', num: '2' },
        in: 'Hai chắn một. Công bằng mà!', out: 'Chia nhau mà khóc.', moves: ['block', 'block', 'heal'], every: 7 },
      { name: 'Ông Chủ Bao Sân', look: { body: '#10154a', trim: '#ffc928', shape: 'round', hat: 'cap', eye: 'glasses', num: '$$' },
        in: 'Sân này tôi thuê tới năm 3000.', out: 'Hợp đồng… vô hiệu!', moves: ['whistle', 'heal', 'shout'], every: 7 },
      { name: 'Vua Úp Rổ Chợ Đêm', look: { body: '#ff3e7f', trim: '#ffc928', shape: 'round', hat: 'crown', eye: 'angry', num: '1' },
        in: 'Úp rổ à? Để ta dạy.', out: 'Ngai này… nhường các cậu.', moves: ['block', 'shout', 'heal', 'whistle'], every: 6, sway: 50 },
    ] },
];

/* ---- beyond the written story: courts and bosses put together from parts, the same ones for everybody ---- */
const GEN = {
  place: ['Sân ga đêm', 'Bến cảng', 'Nóc nhà cao tầng', 'Hầm gửi xe', 'Chân cầu vượt', 'Sân bay', 'Đỉnh đèo mù sương', 'Đảo ngoài khơi', 'Trạm không gian', 'Mặt trăng'],
  title: ['Trung Phong', 'Hậu Vệ', 'Trọng Tài', 'Đội Trưởng', 'Linh Vật', 'Cổ Động Viên', 'Bảo Vệ Sân', 'Bình Luận Viên', 'Thủ Quỹ', 'Chủ Tịch Câu Lạc Bộ'],
  nick: ['Ngủ Gật', 'Cáu Kỉnh', 'Tay Dài', 'Hay Dỗi', 'Chân Chì', 'Nói Nhiều', 'Mê Ăn Vặt', 'Sợ Bóng', 'Khoe Giày', 'Đếm Sai', 'Trốn Tập', 'Thích Chụp Ảnh'],
  king: ['Vua', 'Trùm', 'Chúa Tể', 'Ông Hoàng'],
  inL: ['Sân này có chủ rồi nhé.', 'Ném trúng ta thì tính sau.', 'Lại một đội tới nộp bóng à?', 'Ta đứng đây từ sáng rồi đấy.', 'Đừng tưởng dễ.', 'Luật ở đây là do ta đặt.'],
  outL: ['Thôi, ta về ăn cơm.', 'Lần sau ta không nhường đâu!', 'Ai lau mồ hôi giùm với…', 'Bóng gì mà to thế!', 'Ta… cần hội ý.', 'Ghi vào sổ: thua có lý do.'],
  body: ['#ff6a3d', '#3d58f2', '#2f9e6f', '#7a4bd6', '#d63b3b', '#ffc928', '#3ee6c1', '#ffb3cc', '#6b7a99', '#232b78'],
  hat: ['band', 'cap', 'antenna', 'whistle', 'comb', 'mop', 'bulb', 'none', 'board'],
  eye: ['big', 'angry', 'sleepy', 'glasses', 'dot'],
  shape: ['round', 'box', 'tall'],
};
const GEN_CACHE = {};
function genCourt(ix) {
  if (GEN_CACHE[ix]) return GEN_CACHE[ix];
  const rng = mulberry32(ix * 9973 + 131), pk = (a) => a[Math.floor(rng() * a.length)];
  const k = ix - COURTS.length, lap = Math.floor(k / GEN.place.length), place = GEN.place[k % GEN.place.length];
  const bosses = [], moveIds = Object.keys(MOVES);
  for (let i = 0; i < 6; i++) {
    /* one move for the first of a court, up to all four for its own boss; no move twice, so nobody heals without end */
    const last = i === 5, n = Math.min(moveIds.length, 1 + Math.floor(i / 2) + (last ? 1 : 0)), bag = moveIds.slice(), moves = [];
    for (let j = 0; j < n; j++) moves.push(bag.splice(Math.floor(rng() * bag.length), 1)[0]);
    const trim = pk(['#fff8ea', '#ffc928', '#10154a']);
    /* no two of a court share a name */
    let name = last ? pk(GEN.king) + ' ' + place : '';
    for (let tries = 0; !name || bosses.some((q) => q.name === name); tries++) name = pk(GEN.title) + ' ' + pk(GEN.nick) + (tries > 20 ? ' ' + (i + 1) : '');
    bosses.push({
      name,
      look: { body: pk(GEN.body), trim, shape: pk(GEN.shape), hat: last ? 'crown' : pk(GEN.hat), eye: pk(GEN.eye), num: '' + Math.floor(rng() * 100) },
      in: pk(GEN.inL), out: pk(GEN.outL), moves, every: Math.max(7, 11 - Math.floor(k / 3) - (last ? 1 : 0)), sway: rng() < 0.5 ? 0 : 36 + Math.floor(rng() * 40),
    });
  }
  const name = 'Giải ' + place + (lap > 0 ? ' mùa ' + (lap + 1) : '');
  GEN_CACHE[ix] = {
    name, set: ['hex', 'cols', 'ring'][ix % 3], pool: Object.keys(GEAR), bosses, gen: true,
    fixed: ix % 3 === 0 ? [] : ix % 3 === 1 ? [['peg', 58, 196], ['peg', 362, 196]] : [['peg', 58, 330], ['peg', 362, 330]],
    intro: ['Tiếng tăm của đội bóng xóm Đình đã bay tới ' + place + '.', 'Ở đó có một giải đấu mà chưa đội khách nào thắng nổi.'],
    outro: 'Thêm một chiếc cúp nữa. Xe đội lại lên đường.',
  };
  return GEN_CACHE[ix];
}
