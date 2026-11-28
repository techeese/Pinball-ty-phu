/* ===================== songs: every bounce plays the next note of a tune =====================
   Only melodies old enough to belong to everyone: folk tunes and classical pieces first published before 1929.
   A new tune goes at the END of the list, with a `need` of its own if it should open among the early ones: the list is
   put in order of need below, and a tune without one keeps the need that its place in this list gives it.
   A tune is written as pitches only (C D E F G A B, # or b, ' up an octave, a comma down one); the bounces supply the
   rhythm. New tunes open as the player's bounces add up, counted in notes so that a long tune is worth as much as a short one. */
const SONGS = [
  { id: 'twinkle', name: 'Lấp lánh ngôi sao nhỏ', by: 'Giai điệu Pháp, 1761', n: "C C G G A A G F F E E D D C G G F F E E D G G F F E E D C C G G A A G F F E E D D C" },
  { id: 'frere', name: 'Kìa con bướm vàng', by: 'Dân ca Pháp (Frère Jacques)', n: "C D E C C D E C E F G E F G G A G F E C G A G F E C C G, C C G, C" },
  { id: 'birthday', name: 'Chúc mừng sinh nhật', by: 'M. và P. Hill, 1893', n: "G, G, A, G, C B, G, G, A, G, D C G, G, G E C B, A, F F E C D C" },
  { id: 'jingle', name: 'Jingle Bells', by: 'J. Pierpont, 1857', n: "E E E E E E E G C D E F F F F F E E E E E D D E D G E E E E E E E G C D E F F F F F E E E E G G F D C" },
  { id: 'ode', name: 'Khúc hoan ca', by: 'Beethoven, 1824', n: "E E F G G F E D C C D E E D D E E F G G F E D C C D E D C C D D E C D E F E C D E F E D C D G, E E F G G F E D C C D E D C C" },
  { id: 'mary', name: 'Mary có chú cừu con', by: 'Bài hát thiếu nhi Mỹ, 1830', n: "E D C D E E E D D D E G G E D C D E E E E D D E D C" },
  { id: 'elise', name: 'Thư gửi Elise', by: 'Beethoven, 1810', n: "E' D#' E' D#' E' B D' C' A C E A B E G# B C' E E' D#' E' D#' E' B D' C' A C E A B E C' B A B C' D' E' G F' E' D' F E' D' C' E D' C' B E' D#' E' D#' E' B D' C' A C E A B E C' B A" },
  { id: 'london', name: 'Cầu London', by: 'Đồng dao Anh', n: "G A G F E F G D E F E F G G A G F E F G D G E C" },
  { id: 'korobeiniki', name: 'Korobeiniki', by: 'Dân ca Nga, 1861', n: "E' B C' D' C' B A A C' E' D' C' B C' D' E' C' A A D' F' A' G' F' E' C' E' D' C' B B C' D' E' C' A A" },
  { id: 'row', name: 'Chèo thuyền', by: 'Đồng dao Mỹ, 1852', n: "C C C D E E D E F G C' C' C' G G G E E E C C C G F E D C" },
  { id: 'canon', name: 'Canon cung Rê trưởng', by: 'Pachelbel, khoảng 1680', n: "F#' E' D' C#' B A B C#' D' C#' B A G F# G E D F# A G F# D F# E D B, D A G B A G A' F#' G' A' F#' G' A' A B C#' D' E' F#' G' F#' D' E' F#' F# G A B A G A F# G A G B A G F# E F# E D E F# G A B G B A B C#' D' A B C#' D' E' F#' G' A'" },
  { id: 'oldmac', name: 'Nông trại của bác MacDonald', by: 'Đồng dao Anh-Mỹ', n: "C C C G, A, A, G, E E D D C G, C C C G, A, A, G, E E D D C" },
  { id: 'turkish', name: 'Hành khúc Thổ Nhĩ Kỳ', by: 'Mozart, 1784', n: "B A G# A C' D' C' B C' E' F' E' D#' E' B' A' G#' A' B' A' G#' A' C'' A' C'' B' A' G' A' B' A' G' A' B' A' G' F#' E' E' F' G' G' A' G' F' E' D' E' F' G' G' A' G' F' E' D' C' D' E' E' F' E' D' C' B C' D' E' E' F' E' D' C' B" },
  { id: 'molihua', name: 'Hoa nhài', by: 'Dân ca Trung Hoa, thế kỷ 18', n: "E E G A C' C' A G G A G E E G A C' C' A G G A G G G G E G A A G E D E G E D C C D C E D C E D E G A C' G D E G D E C A, G, A, C D E C D C A, G," },
  { id: 'cancan', name: 'Can-can', by: 'Offenbach, 1858', n: "C C D F E D G G A E F D D D F E D C C' B A G F E D C C D F E D G G A E F D D D F E D C G D E C" },
  { id: 'clementine', name: 'Clementine', by: 'Dân ca Mỹ, 1884', n: "C C C G, E E E C C E G G F E D D E F F E D E C C E D G, B, D C" },
  { id: 'nacht', name: 'Khúc nhạc đêm', by: 'Mozart, 1787', n: "G D G D G D G B D' C' A C' A C' A F# A D G G B A G G F# F# A C' F# A G G B A G G F# F# A C' F# G G" },
  { id: 'sakura', name: 'Hoa anh đào', by: 'Dân ca Nhật', n: "A A B A A B A B C' B A B A F E C E F E E C B, A B C' B A B A F E C E F E E C B, A A B A A B E F B A F E" },
  { id: 'entertainer', name: 'The Entertainer', by: 'Scott Joplin, 1902', n: "D D# E C' E C' E C' C' D' D#' E' C' D' E' B D' C' D D# E C' E C' E C' A G F# A C' E' D' C' A D' D D# E C' E C' E C' C' D' D#' E' C' D' E' B D' C' C' D' E' C' D' E' C' D' C' E' C' D' E' C' D' C' E' C' D' E' B D' C'" },
  { id: 'auclair', name: 'Dưới ánh trăng', by: 'Dân ca Pháp, thế kỷ 18', n: "C C C D E D C E D D C C C C D E D C E D D C D D D D A, A, D C B, A, G, C C C D E D C E D D C" },
  { id: 'mountain', name: 'Trong hang Vua Núi', by: 'Grieg, 1875', n: "A, B, C D E C E D# B, D# D Bb, D A, B, C D E C E A G E C E G A B C' D' E' C' E' D#' B D#' D' Bb D' A B C' D' E' C' E' A' G' E' C' E' G'" },
  { id: 'susanna', name: 'Oh! Susanna', by: 'S. Foster, 1848', n: "C D E G G A G E C D E E D C D C D E G G A G E C D E E D D C F F A A A G G E C D C D E G G A G E C D E E D D C" },
  { id: 'spring', name: 'Mùa xuân', by: 'Vivaldi, 1725', n: "C E E E D C G G F E E E D C G G F E F G F E D B, G," },
  { id: 'auld', name: 'Auld Lang Syne', by: 'Dân ca Scotland', n: "G, C C C E D C D E C C E G A A G E E C D C D E C A, A, G, C A G E E C D C D A G E E G A C' G E E C D C D E C A, A, G, C" },
  { id: 'danube', name: 'Sông Danube xanh', by: 'J. Strauss, 1866', n: "C C E G G G' G' E' E' C C E G G G' G' F' F' B, B, D A A A' A' F' F' B, B, D A A A' A' E' E'" },
  { id: 'cucaracha', name: 'La Cucaracha', by: 'Dân ca Mexico', n: "C C C F A C C C F A F F E E D D C C C C E G C C C E G C' D' C' Bb A G F" },
  { id: 'prelude', name: 'Khúc dạo đầu Đô trưởng', by: 'Bach, 1722', n: "C E G C' E' G C' E' C D A D' F' A D' F' B, D G D' F' G D' F' C E G C' E' G C' E' C E A E' A' A E' A' C D F# A D' F# A D' B, D G D' G' G D' G' B, C E G C' E G C'" },
  { id: 'hans', name: 'Chú bé Hans', by: 'Dân ca Đức', n: "G E E F D D C D E F G G G G E E F D D C E G G E E E D D D D D E F E E E E E F G G E E F D D C E G G C C C" },
  { id: 'mozart40', name: 'Giao hưởng số 40', by: 'Mozart, 1788', n: "Eb' D' D' Eb' D' D' Eb' D' D' Bb' Bb' A' G' G' F' Eb' Eb' D' C' C' D' C' C' D' C' C' D' C' C' A' A' G' F#' F#' Eb' D' D' C' Bb Bb" },
  { id: 'saints', name: 'When the Saints', by: 'Thánh ca Mỹ', n: "C E F G C E F G C E F G E C E D E E D C C E G G F E F G E C D C" },
  { id: 'brahms', name: 'Bài hát ru', by: 'Brahms, 1868', n: "E E G E E G E G C' B A A G D E F D D E F D F B A G B C' C C C' A F G E C F G A G C C C' A F G E C F E D C" },
  { id: 'yankee', name: 'Yankee Doodle', by: 'Dân ca Mỹ, thế kỷ 18', n: "C C D E C E D G, C C D E C B, C C D E F E D C B, G, A, B, C C" },
  { id: 'minuet', name: 'Minuet cung Sol trưởng', by: 'Petzold, 1725', n: "D' G A B C' D' G G E' C' D' E' F#' G' G G C' D' C' B A B C' B A G F# G A B G B A D' G A B C' D' G G E' C' D' E' F#' G' G G C' D' C' B A B C' B A G A B A G F# G" },
  { id: 'alouette', name: 'Alouette', by: 'Dân ca Canada gốc Pháp', n: "C D E E D C D E C G, C D E E D C D E C" },
  { id: 'bridal', name: 'Khúc nhạc cưới', by: 'Wagner, 1850', n: "G, C C C G, D B, C G, C F F E D C B, C D G, C C C G, D B, C G, C E G E C A, D E C" },
  { id: 'greensleeves', name: 'Greensleeves', by: 'Dân ca Anh, thế kỷ 16', n: "A C' D' E' F' E' D' B G A B C' A A G# A B G# E A C' D' E' F' E' D' B G A B C' B A G# F# G# A A G' G' F#' E' D' B G A B C' A A G# A B G# E G' G' F#' E' D' B G A B C' B A G# F# G# A A" },
  { id: 'morning', name: 'Buổi sáng', by: 'Grieg, 1875', n: "G E D C D E G E D C D E G E G A E A G E D C" },
  { id: 'toccata', name: 'Toccata cung Rê thứ', by: 'Bach, khoảng 1704', n: "A' G' A' G' F' E' D' C#' D' A G A E F C# D A, G, A, G, F, E, D, C#, D," },
  { id: 'silent', name: 'Đêm thánh vô cùng', by: 'F. Gruber, 1818', n: "G A G E G A G E D' D' B C' C' G A A C' B A G A G E A A C' B A G A G E D' D' F' D' B C' E' C' G E G F D C" },
  { id: 'tannenbaum', name: 'Cây thông Noel', by: 'Dân ca Đức (O Tannenbaum)', n: "G, C C C D E E E E D E F B, D C G G E A G G F F F F D G F F E E G, C C C D E E E E D E F B, D C" },
  { id: 'wewish', name: 'Chúc mừng Giáng sinh', by: 'Dân ca Anh', n: "G, C C D C B, A, A, A, D D E D C B, G, G, E E F E D C A, G, G, A, D B, C" },
  { id: 'deck', name: 'Deck the Halls', by: 'Dân ca xứ Wales', n: "G F E D C D E C D E F D E D C B, C G F E D C D E C D E F D E D C B, C D E F D E F G D E F# G A B C' B A G G F E D C D E C A A A A G F E D C" },
  { id: 'joyworld', name: 'Joy to the World', by: 'L. Mason, 1839', n: "C' B A G F E D C G A A B B C' C' C' B A G G F E C' C' B A G G F E E E E E E F G F E D D D D E F E D C C' A G F E F E D C" },
  { id: 'daisy', name: 'Daisy Bell', by: 'H. Dacre, 1892', n: "G' E' C' G A B C' A C' G D' G' E' C' A B C' D' E' D' E' F' E' D' G' E' D' C' D' E' C' A C' A G G C' E' D' G C' E' D' E' F' G' E' C' D' G C'" },
  { id: 'sailor', name: 'Gã thuỷ thủ say', by: 'Hò biển Anh', n: "A A A A A A A D F A G G G G G G G C E G A A A A A A A B C' D' C' A G E D D" },
  { id: 'camptown', name: 'Camptown Races', by: 'S. Foster, 1850', n: "G G E G A G E E D E D G G E G A G E D E D C" },
  { id: 'swanee', name: 'Sông Swanee', by: 'S. Foster, 1851', n: "E D C E D C C' A C' G E C D E D C E D C C' A C' G E C D D C" },
  { id: 'bonnie', name: 'My Bonnie', by: 'Dân ca Scotland', n: "G, E D C D C A, G, E, G, E D C C B, C D G, E D C D C A, G, E, G, A, D C B, A, B, C" },
  { id: 'auralee', name: 'Aura Lee', by: 'G. Poulton, 1861', n: "G, C B, C D A, D C B, A, B, C G, C B, C D A, D C B, A, B, C E E E E E E E D C D E E E F E D A, D C B, A, B, C" },
  { id: 'weasel', name: 'Pop Goes the Weasel', by: 'Đồng dao Anh', n: "C C D D E G E C G, C C D D E C G, C C D D E G E C A D F E C" },
  { id: 'spider', name: 'Chú nhện con', by: 'Đồng dao Mỹ', n: "G, C C C D E E E D C D E C E E F G G F E F G E C C D E E D C D E C G, G, C C C D E E E D C D E C" },
  /* the far-off ones: each asks for a number of bounces that takes a very long time in the timed mode */
  { id: 'promenade', need: 250000, name: 'Dạo bước, Tranh ở triển lãm', by: 'Mussorgsky, 1874', n: "G F Bb C' F' D' C' F' D' Bb C' G F G F Bb C' F' D' C' F' D' Bb C' G F" },
  { id: 'paganini', need: 500000, name: 'Caprice số 24', by: 'Paganini, 1820', n: "A A A C' B A E' E E G# F# E A A A C' B A E' E E G# F# E" },
  { id: 'largo', need: 1000000, name: 'Largo, giao hưởng Thế giới mới', by: 'Dvořák, 1893', n: "E G G E D C D E G E D E G G E D C D E D C C A C' C' B G A A C' B G A E G G E D C D E G E D E G G E D C D E D C C" },
  { id: 'fifth', need: 2000000, name: 'Giao hưởng số 5 «Định mệnh»', by: 'Beethoven, 1808', n: "G G G Eb F F F D G G G Eb Ab Ab Ab G Eb' Eb' Eb' C' G G G D Ab Ab Ab G F' F' F' D'" },
  { id: 'jesu', need: 3000000, name: 'Jesu, niềm vui của nhân loại', by: 'Bach, 1723', n: "G A B D' C' C' E' D' D' G' F#' G' D' B G A B C' D' E' D' C' B A B G F# G A D F# A C' B A B G A B D' C' C' E' D' D' G' F#' G' D' B G A B E D' C' B A G D G F# G" },
  { id: 'cello', need: 4000000, name: 'Khúc dạo đầu cho cello', by: 'Bach, khoảng 1720', n: "G, D B A B D B D G, D B A B D B D G, E C' B C' E C' E G, E C' B C' E C' E G, F# C' B C' F# C' F# G, F# C' B C' F# C' F# G, G B A B G B G G, G B A B G B F#" },
  { id: 'moonlight', need: 5000000, name: 'Sonata Ánh trăng', by: 'Beethoven, 1801', n: "G#, C# E G#, C# E G#, C# E G#, C# E G#, C# E G#, C# E G#, C# E G#, C# E A, C# E A, C# E A, D F# A, D F# G#, C F# G#, C# E G#, C# D# F#, C D# G#, C# E G#, C# E" },
  /* Việt Nam: làn điệu dân gian truyền từ đời này sang đời khác, không có tác giả. They open early, between the first tunes */
  { id: 'trongcom', vn: 1, need: 60, name: 'Trống cơm', by: 'Dân ca quan họ Bắc Ninh', n: "G G C' C' C' G G G C' C' C' C' G F G G C' C' G F G G C' C' D' C' D' E' C' C' D' C' D' E' E' E' G A G A G A C' C' C' G F G A F A C' A G G G C' C' G A G A C' G G C' C' G A G A C'" },
  { id: 'lycaybong', vn: 1, need: 240, name: 'Lý cây bông', by: 'Dân ca Nam Bộ', n: "D' C' D' D' C' D' F' A C' A C' D' C' A C' D' D' D' C' F C' A C' D' C' A C' D' G A C' A G F D F C D F G A G G A C' A G F D F C D F G A G" },
  { id: 'cola', vn: 1, need: 480, name: 'Cò lả', by: 'Dân ca đồng bằng Bắc Bộ', n: "C' G G C' G C' D' C' G C' C' A G A A G F F C C G C' A A G A G A C' F F G C' A G A G C' F G F F G A G F G C F G A G C' A G F C F G A G C' A G F" },
  { id: 'xoehoa', vn: 1, need: 800, name: 'Xoè hoa', by: 'Dân ca Thái, Tây Bắc', n: "C F A G G G A D F F G A G F D C C G A D F G F D G A G F D C F" },
  { id: 'lynguao', vn: 1, need: 1200, name: 'Lý ngựa ô', by: 'Dân ca Nam Bộ', n: "E' D' C' G A C' D' E' D' C' G A C' D' A C' D' E' G' E' G' A C' D' E' D' C' E' D' D' D' E' G' A C' A A C' G D' D' E' G' A C' C' C' A G E' G' D' C' A G G D A D' C' A G D A G D A G F C G D A D' C' A G D A G D A G F C G" },
  { id: 'inhlaoi', vn: 1, need: 1650, name: 'Inh lả ơi', by: 'Dân ca Thái, Tây Bắc', n: "A E G A G E D A E D E A A G E G D E A E G G E D A E G A G G E G" },
  { id: 'lycayda', vn: 1, need: 2200, name: 'Lý cây đa', by: 'Dân ca quan họ Bắc Ninh', n: "C' D' D' C' D' E' D' C' D' E' E' D' C' D' C' C' D' C' D' E' E' D' C' D' C' C' D' C' D' E' G' E' D' C' D' C' C' E' D' C' E' D' C' G G C' C' G G C' G C' A G F F A G A C' C' A G A G G A G A C' C' A G A G" },
  { id: 'quacau', vn: 1, need: 2800, name: 'Qua cầu gió bay', by: 'Dân ca quan họ Bắc Ninh', n: "G' G' F' G' A' G' F' G' A' G' F' D' C' D' D' C' D' F' G' F' D' D' G' F' G' A' G' C' D' F' D' C' D' F' G G G G D' C' D' F' D' G G G D' C' D' F' D'" },
  { id: 'trucxinh', vn: 1, need: 3400, name: 'Cây trúc xinh', by: 'Dân ca quan họ Bắc Ninh', n: "D' F' D' D' D' C' A A C' D' D' C' A D' F' F' D' A F' D' C' D' A D' D' D' C' A A A B A D' D' B A D A D' E' B A G A D' D' B A D A D' E' B A G A" },
];
/* note names to MIDI numbers, then moved by whole octaves so that every tune sits in the same bright register */
function parseNotes(s) {
  const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, out = [];
  const re = /([A-G])([#b]?)([',]*)/g;
  let m, sum = 0;
  while ((m = re.exec(s))) {
    let v = 60 + SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
    for (let i = 0; i < m[3].length; i++) v += m[3].charAt(i) === "'" ? 12 : -12;
    out.push(v); sum += v;
  }
  const shift = Math.round((77 - sum / out.length) / 12) * 12;
  for (let i = 0; i < out.length; i++) out[i] += shift;
  return out;
}
/* the list as it stood when a save could only name its tune by number */
const SONG_OLD = SONGS.slice(0, 58).map((sg) => sg.id);
/* scoring bounces needed in all before a tune opens: a gentle curve for most, a fixed figure for the far-off last few and
   for the ones slipped in later. Then the list is put in the order the tunes open */
for (let i = 0; i < SONGS.length; i++) { const sg = SONGS[i]; if (!sg.need) sg.need = 35 * i * (i + 3); sg.notes = parseNotes(sg.n); }
SONGS.sort((a, b) => a.need - b.need);
function songNeed(i) { const sg = SONGS[i]; return sg ? sg.need : Infinity; }
/* which tune a save means: by its id, or (older saves) by its number in the list of that time */
function songFromSave(sg) {
  const id = typeof sg.id === 'string' ? sg.id : sg.cur > 0 ? SONG_OLD[sg.cur | 0] : '';
  const i = SONGS.findIndex((q) => q.id === id);
  return i > 0 ? i : 0;
}
function songState() {
  const p = S.prof;
  if (!p.song || typeof p.song !== 'object') p.song = { cur: 0, auto: true, on: true };
  if (!SONGS[p.song.cur]) p.song.cur = 0;
  p.song.id = SONGS[p.song.cur].id;
  return p.song;
}
function songPick(i) { const st = songState(); st.cur = i; st.id = SONGS[i].id; S.dirty = true; }
/* the count that opens tunes: scoring bounces made in the timed mode */
function bounces() { return Math.floor(S.prof.st.bounces || 0); }
function songsOpen() {
  const n = bounces();
  let k = 1;
  while (k < SONGS.length && n >= songNeed(k)) k++;
  return k;
}
/* the tune being played; null when the player has switched tunes off and wants the plain bounce sounds */
function songCur() {
  const st = songState();
  if (st.on === false) return null;
  return SONGS[st.cur >= 0 && st.cur < songsOpen() ? st.cur : 0];
}
/* One scoring bounce. In the timed mode it counts towards new tunes, tune switched on or not; joy bounces never count,
   because that table bounces all day by itself. With a tune on, it then plays the next note unless the last one was only
   an instant ago (a crowded table would turn a tune into a smear). False when tunes are off: the caller then makes its
   plain sound */
function bounceNote(soft) {
  if (!live()) return false;
  const st = songState();
  if (run.mode === 'normal' && !bonus()) {
    const before = songsOpen();
    bump('bounces');
    const after = songsOpen();
    if (after > before) {
      const ns = SONGS[after - 1];
      toast('song', ns.name, ns.by);
      if (after >= 5) award('song5');
      if (after >= 15) award('song15');
      if (after >= 30) award('song30');
      if (after >= 45) award('song45');
      if (after >= 60) award('song60');
    }
  }
  const sg = songCur();
  if (!sg) return false;
  if (S.rt - S.melT < (joy() || bonus() ? 0.19 : arena() ? 0.16 : 0.12)) return true;
  S.melT = S.rt;
  if (S.melPos >= sg.notes.length) S.melPos = 0;
  Sfx.mel(sg.notes[S.melPos], soft, run.feverT > 0);
  S.melPos++;
  if (S.melPos >= sg.notes.length) {
    /* end of the tune: the next one that is open takes over, unless the player wants this one on repeat */
    const open = songsOpen();
    S.melPos = 0;
    if (st.auto !== false && open > 1) { songPick(((st.cur < open ? st.cur : 0) + 1) % open); nowPlaying(); }
  }
  return true;
}
function nowPlaying() {
  const sg = songCur();
  if (sg && live() && S.screen === 'play') popup(FW / 2, 40, '♪ ' + sg.name, PAPER, 13, 2.6);
}
/* the sound of a scoring bounce: the tune's next note, or the plain sound of that piece when no tune is chosen */
function bounceSfx(kind) {
  if (bounceNote(kind === 'peg')) return;
  if (kind === 'peg') Sfx.peg(hitTone());
  else if (kind === 'kick') Sfx.kick();
  else if (kind === 'bat') Sfx.bat();
  else if (kind === 'clash') Sfx.clash();
  else if (kind === 'pig') Sfx.pig();
  else Sfx.hit(hitTone());
}
