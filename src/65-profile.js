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
  /* past Legend: a long ladder for those who keep playing, a rung every 16 to 19 stars. The top one leaves room to
     skip about fifty stars: the levels past 40 of the timed mode and the longest hauls are not asked of anybody */
  { n: 'Siêu sao', at: 70, col: '#ff9ad5' },
  { n: 'Quái kiệt', at: 86, col: '#ffd76a' },
  { n: 'Bất bại', at: 102, col: '#8affc1' },
  { n: 'Đại gia', at: 118, col: '#7ee0ff' },
  { n: 'Tài phiệt', at: 135, col: '#ffb37a' },
  { n: 'Trùm sân', at: 152, col: '#b4a0ff' },
  { n: 'Vua bumper', at: 169, col: '#ff7a7a' },
  { n: 'Thánh gạt', at: 186, col: '#6affea' },
  { n: 'Thần bóng', at: 204, col: '#ffe14a' },
  { n: 'Bất tử', at: 222, col: '#ff6ad5' },
  { n: 'Thiên hà', at: 240, col: '#9dff6a' },
  { n: 'Vũ trụ', at: 258, col: '#6aa8ff' },
  { n: 'Đa vũ trụ', at: 276, col: '#ffffff' },
  { n: 'Tối thượng', at: 295, col: '#ffd700' },
];
const ACH_GROUP = ['Làm quen', 'Chế độ Vô tận', 'Chế độ Sảng khoái', 'Sưu tầm', 'Bền bỉ', 'Bóng to', 'Đấu Trùm', 'Cốt truyện'];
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
  { id: 'n30', g: 1, pts: 4, name: 'Tầng thượng', desc: 'Tới màn 30.' },
  { id: 'n35', g: 1, pts: 4, name: 'Trên mây', desc: 'Tới màn 35.' },
  { id: 'n40', g: 1, pts: 5, name: 'Ra ngoài khí quyển', desc: 'Tới màn 40.' },
  { id: 'n50', g: 1, pts: 6, name: 'Không còn giới hạn', desc: 'Tới màn 50.' },
  { id: 'm1e15', g: 1, pts: 3, name: 'Triệu tỷ phú', desc: 'Kiếm tổng cộng $1Qa trong một lượt.' },
  { id: 'm1e18', g: 1, pts: 4, name: 'Tỷ tỷ phú', desc: 'Kiếm tổng cộng $1Qi trong một lượt.' },
  { id: 'm1e21', g: 1, pts: 5, name: 'Giàu hơn ngân hàng', desc: 'Kiếm tổng cộng $1Sx trong một lượt.' },
  { id: 'boss4', g: 1, pts: 4, name: 'Bốn trùm một lượt', desc: 'Hạ 4 ông trùm trong cùng một lượt chơi.' },
  { id: 'bossQuick', g: 1, pts: 2, name: 'Chớp nhoáng', desc: 'Hạ một ông trùm trong vòng 12 giây.' },
  { id: 'bossBuzz', g: 1, pts: 3, name: 'Đòn cuối lúc còi vang', desc: 'Hạ trùm bằng đòn của những quả bóng còn trên sân lúc hết giờ.' },
  { id: 'bossNoTap', g: 1, pts: 2, name: 'Khoanh tay đứng nhìn', desc: 'Hạ một ông trùm mà không gõ ném bồi lần nào.' },
  { id: 'cannonBoss', g: 1, pts: 2, name: 'Bắn tỉa', desc: 'Đại bác bắn trúng một ông trùm.' },
  { id: 'streak150', g: 1, pts: 2, name: 'Liên hoàn 150', desc: 'Nối 150 đòn liên hoàn lên một ông trùm ở chế độ Vô tận.' },
  { id: 'vault9', g: 1, pts: 2, name: 'Chìa khoá vạn năng', desc: 'Mở tổng cộng 9 rương trong một lượt.' },
  { id: 'bonusX10k', g: 1, pts: 1, name: 'Phình to', desc: 'Ở bàn thưởng, một quả bóng lớn gấp 10.000 lần số lúc vào sân.' },
  { id: 'bonusX1m', g: 1, pts: 3, name: 'Phình quá cỡ', desc: 'Ở bàn thưởng, một quả bóng lớn gấp 1 triệu lần số lúc vào sân.' },
  { id: 'lob6', g: 1, pts: 2, name: 'Một mũi tên sáu đích', desc: 'Một cú gạt bổng lướt qua 6 món trên bàn.' },
  { id: 'nodrain', g: 1, pts: 1, name: 'Sạch lưới', desc: 'Qua một màn từ 8 trở lên mà không rơi quả bóng nào.' },
  { id: 'nodrain3', g: 1, pts: 3, name: 'Ba màn sạch lưới', desc: 'Qua 3 màn liền, từ màn 8 trở lên, mà không rơi quả bóng nào.' },
  { id: 'oneball', g: 1, pts: 3, name: 'Một mình một ngựa', desc: 'Qua một màn từ 10 trở lên mà chỉ thả đúng một quả bóng.' },
  { id: 'comeback', g: 1, pts: 2, name: 'Lội ngược dòng', desc: 'Qua màn trong hiệp phụ.' },
  { id: 'fever5', g: 1, pts: 2, name: 'Sốt cao', desc: 'Lên Fever 5 lần trong một màn.' },
  { id: 'ncrowd6', g: 1, pts: 2, name: 'Sáu bóng một lúc', desc: 'Có 6 quả bóng trên sân cùng lúc ở một màn thường.' },
  { id: 'rare4', g: 1, pts: 3, name: 'Vận đỏ', desc: 'Có 4 thẻ Cực hiếm hoặc Huyền thoại trong một lượt.' },

  { id: 'j10', g: 2, pts: 1, name: 'Dạo chơi', desc: 'Tới màn 10.' },
  { id: 'j20', g: 2, pts: 2, name: 'Không muốn dừng', desc: 'Tới màn 20.' },
  { id: 'j30', g: 2, pts: 3, name: 'Quên cả giờ', desc: 'Tới màn 30.' },
  { id: 'x1k', g: 2, pts: 1, name: 'Gấp nghìn', desc: 'Một quả bóng lớn gấp 1.000 lần số gốc.' },
  { id: 'x1m', g: 2, pts: 2, name: 'Gấp triệu', desc: 'Một quả bóng lớn gấp 1 triệu lần số gốc.' },
  { id: 'x1b', g: 2, pts: 3, name: 'Gấp tỷ', desc: 'Một quả bóng lớn gấp 1 tỷ lần số gốc.' },
  { id: 'crowd', g: 2, pts: 1, name: 'Sân chật', desc: 'Có 8 quả bóng trên sân cùng lúc.' },
  { id: 'crowd12', g: 2, pts: 2, name: 'Hết chỗ đứng', desc: 'Có 12 quả bóng trên sân cùng lúc.' },
  { id: 'j40', g: 2, pts: 4, name: 'Thiền định', desc: 'Tới màn 40.' },
  { id: 'j50', g: 2, pts: 5, name: 'Vô tận', desc: 'Tới màn 50.' },
  { id: 'x1t', g: 2, pts: 4, name: 'Gấp nghìn tỷ', desc: 'Một quả bóng lớn gấp 1 nghìn tỷ lần số gốc.' },
  { id: 'x1qa', g: 2, pts: 5, name: 'Gấp triệu tỷ', desc: 'Một quả bóng lớn gấp 1 triệu tỷ lần số gốc.' },

  { id: 'balls3', g: 3, pts: 2, name: 'Đội hình đặc biệt', desc: 'Có 3 loại bóng đặc biệt trong khay cùng lúc.' },
  { id: 'toybox', g: 3, pts: 2, name: 'Bàn đầy đồ chơi', desc: 'Có chong chóng, heo đất, đại bác và cổng nhân bản trong một lượt.' },
  { id: 'tile32', g: 3, pts: 2, name: 'Số khủng', desc: 'Gộp ra một số lớn gấp 32 lần số nhỏ nhất mua được ở màn đó.' },
  { id: 'pigs10', g: 3, pts: 1, name: 'Đập heo', desc: 'Đập vỡ 10 heo đất.', stat: 'pigs', goal: 10 },
  { id: 'cannon10', g: 3, pts: 1, name: 'Pháo thủ', desc: 'Ghi 10 cú đại bác vào rổ.', stat: 'cannons', goal: 10 },
  { id: 'song5', g: 3, pts: 1, name: 'Nhạc công', desc: 'Mở 5 bài hát.' },
  { id: 'song15', g: 3, pts: 2, name: 'Dàn nhạc', desc: 'Mở 15 bài hát.' },
  { id: 'song30', g: 3, pts: 3, name: 'Nhạc trưởng', desc: 'Mở 30 bài hát.' },
  { id: 'song45', g: 3, pts: 3, name: 'Nhạc viện', desc: 'Mở 45 bài hát.' },
  { id: 'song60', g: 3, pts: 3, name: 'Dàn nhạc giao hưởng', desc: 'Mở 60 bài hát.' },
  { id: 'quads', g: 3, pts: 1, name: 'Tứ quý', desc: 'Có 4 số giống hệt nhau trong khay.' },
  { id: 'n2048', g: 3, pts: 1, name: '2048', desc: 'Gộp ra đúng số 2048.' },
  { id: 'fullhouse', g: 3, pts: 1, name: 'Kín khay', desc: 'Có 8 quả bóng trong khay.' },
  { id: 'tile1k', g: 3, pts: 3, name: 'Số khổng lồ', desc: 'Gộp ra một số lớn gấp 1.024 lần số nhỏ nhất mua được ở màn đó.' },
  { id: 'balls5', g: 3, pts: 3, name: 'Đội hình trong mơ', desc: 'Có 5 loại bóng đặc biệt trong khay cùng lúc.' },
  { id: 'allballs', g: 3, pts: 4, name: 'Đủ bộ bảy', desc: 'Có cả 7 loại bóng đặc biệt trong khay cùng lúc.' },
  { id: 'ballMax', g: 3, pts: 2, name: 'Chuyên một môn', desc: 'Lấy đủ 2 thẻ riêng của một loại bóng đặc biệt.' },
  { id: 'bZap', g: 3, pts: 3, name: 'Bão điện', desc: 'Một lượt có Bóng Sét, 2 thẻ Sét lan và 2 thẻ Thêm bumper nhân.' },
  { id: 'bFire', g: 3, pts: 3, name: 'Lò lửa', desc: 'Một lượt có Bóng Lửa, 2 thẻ Lửa lớn và 3 thẻ Thêm bumper cộng.' },
  { id: 'bGold', g: 3, pts: 3, name: 'Mỏ vàng', desc: 'Một lượt có Bóng Vàng, 2 thẻ Vàng ròng và 3 thẻ Rổ vàng.' },
  { id: 'bHoop', g: 3, pts: 3, name: 'Vua rổ', desc: 'Một lượt có 3 thẻ Rổ rộng hơn, 4 thẻ Rổ nuôi bóng và Rổ thứ hai.' },
  { id: 'pigs100', g: 3, pts: 2, name: 'Đại gia heo đất', desc: 'Đập vỡ 100 heo đất.', stat: 'pigs', goal: 100 },
  { id: 'cannon100', g: 3, pts: 2, name: 'Pháo binh', desc: 'Ghi 100 cú đại bác.', stat: 'cannons', goal: 100 },
  { id: 'chests50', g: 3, pts: 2, name: 'Thợ mở rương', desc: 'Mở 50 rương ở các bàn thưởng.', stat: 'chests', goal: 50 },
  { id: 'chests200', g: 3, pts: 3, name: 'Vua mở rương', desc: 'Mở 200 rương ở các bàn thưởng.', stat: 'chests', goal: 200 },

  { id: 'dunks100', g: 4, pts: 1, name: 'Trăm cú úp', desc: 'Vào rổ 100 lần.', stat: 'dunks', goal: 100 },
  { id: 'dunks1k', g: 4, pts: 2, name: 'Nghìn cú úp', desc: 'Vào rổ 1.000 lần.', stat: 'dunks', goal: 1000 },
  { id: 'dunks10k', g: 4, pts: 3, name: 'Vạn cú úp', desc: 'Vào rổ 10.000 lần.', stat: 'dunks', goal: 10000 },
  { id: 'clutch25', g: 4, pts: 2, name: 'Lạnh như băng', desc: 'Ghi 25 cú chốt.', stat: 'clutch', goal: 25 },
  { id: 'bounce10k', g: 4, pts: 1, name: 'Vạn cú nảy', desc: '10.000 cú nảy ghi điểm ở Cốt truyện và Vô tận.', stat: 'bounces', goal: 10000 },
  { id: 'bounce100k', g: 4, pts: 2, name: 'Mười vạn cú nảy', desc: '100.000 cú nảy ghi điểm ở Cốt truyện và Vô tận.', stat: 'bounces', goal: 100000 },
  { id: 'bounce1m', g: 4, pts: 3, name: 'Triệu cú nảy', desc: '1 triệu cú nảy ghi điểm ở Cốt truyện và Vô tận.', stat: 'bounces', goal: 1000000 },
  { id: 'runs10', g: 4, pts: 1, name: 'Chăm chỉ', desc: 'Chơi 10 lượt.', stat: 'runs', goal: 10 },
  { id: 'record', g: 4, pts: 1, name: 'Vượt chính mình', desc: 'Đi xa hơn kỷ lục cũ của chính bạn.' },
  { id: 'runs50', g: 4, pts: 2, name: 'Khách ruột', desc: 'Chơi 50 lượt.', stat: 'runs', goal: 50 },
  { id: 'runs200', g: 4, pts: 3, name: 'Người nhà', desc: 'Chơi 200 lượt.', stat: 'runs', goal: 200 },
  { id: 'time5h', g: 4, pts: 3, name: 'Năm giờ trên sân', desc: 'Tổng thời gian trên sân đạt 5 giờ.' },
  { id: 'time20h', g: 4, pts: 4, name: 'Hai mươi giờ trên sân', desc: 'Tổng thời gian trên sân đạt 20 giờ.' },
  { id: 'dunks30k', g: 4, pts: 3, name: 'Ba vạn cú úp', desc: 'Vào rổ 30.000 lần.', stat: 'dunks', goal: 30000 },
  { id: 'clutch100', g: 4, pts: 3, name: 'Sát thủ phút chót', desc: 'Ghi 100 cú chốt.', stat: 'clutch', goal: 100 },
  { id: 'fevers500', g: 4, pts: 2, name: 'Hay lên cơn', desc: 'Lên Fever 500 lần.', stat: 'fevers', goal: 500 },
  { id: 'merges500', g: 4, pts: 2, name: 'Thợ gộp', desc: 'Gộp số 500 lần.', stat: 'merges', goal: 500 },
  { id: 'buys1k', g: 4, pts: 2, name: 'Khách sộp', desc: 'Mua 1.000 quả bóng.', stat: 'buys', goal: 1000 },
  { id: 'lvBoss10', g: 4, pts: 2, name: 'Thợ săn trùm', desc: 'Hạ 10 ông trùm ở Cốt truyện và Vô tận.', stat: 'lvBoss', goal: 10 },
  { id: 'lvBoss50', g: 4, pts: 3, name: 'Khắc tinh của trùm', desc: 'Hạ 50 ông trùm ở Cốt truyện và Vô tận.', stat: 'lvBoss', goal: 50 },
  { id: 'bonus20', g: 4, pts: 2, name: 'Khách quen của két', desc: 'Chơi 20 bàn thưởng.', stat: 'bonus', goal: 20 },
  { id: 'bonus100', g: 4, pts: 3, name: 'Ở luôn trong két', desc: 'Chơi 100 bàn thưởng.', stat: 'bonus', goal: 100 },

  /* the biggest ball: the ladder of each mode is BALL_ACH below, whose entries are added to this list */
  { id: 'nx100', g: 5, pts: 2, name: 'Nuôi lớn', desc: 'Cốt truyện và Vô tận: trong một màn, một quả bóng lớn gấp 100 lần số lúc thả.' },
  { id: 'nx1k', g: 5, pts: 4, name: 'Nuôi khổng lồ', desc: 'Cốt truyện và Vô tận: trong một màn, một quả bóng lớn gấp 1.000 lần số lúc thả.' },
  { id: 'pbBall', g: 5, pts: 1, name: 'Lớn hơn hôm qua', desc: 'Có quả bóng to hơn kỷ lục bóng cũ của bạn ở chế độ đang chơi.' },
  { id: 'pbBall10', g: 5, pts: 2, name: 'Gấp mười hôm qua', desc: 'Có quả bóng to gấp 10 lần kỷ lục bóng cũ của bạn ở chế độ đang chơi.' },

  { id: 'akill1', g: 6, pts: 1, name: 'Trùm đầu tiên', desc: 'Hạ một ông trùm ở Đấu Trùm.', stat: 'aKills', goal: 1 },
  { id: 'akill50', g: 6, pts: 2, name: 'Dẹp loạn', desc: 'Hạ 50 ông trùm ở Đấu Trùm.', stat: 'aKills', goal: 50 },
  { id: 'akill250', g: 6, pts: 3, name: 'Trùm của các trùm', desc: 'Hạ 250 ông trùm ở Đấu Trùm.', stat: 'aKills', goal: 250 },
  { id: 'acup1', g: 6, pts: 1, name: 'Lấy lại sân đầu tiên', desc: 'Hạ trùm cuối của một sân.', stat: 'aCourts', goal: 1 },
  { id: 'acup5', g: 6, pts: 2, name: 'Năm sân', desc: 'Lấy lại 5 sân.', stat: 'aCourts', goal: 5 },
  { id: 'acup10', g: 6, pts: 3, name: 'Mười sân', desc: 'Lấy lại 10 sân.', stat: 'aCourts', goal: 10 },
  { id: 'acup25', g: 6, pts: 4, name: 'Chủ giải đấu', desc: 'Lấy lại 25 sân.', stat: 'aCourts', goal: 25 },
  { id: 'acup50', g: 6, pts: 5, name: 'Vô địch tuyệt đối', desc: 'Lấy lại 50 sân.', stat: 'aCourts', goal: 50 },
  { id: 'abreak1', g: 6, pts: 1, name: 'Phá thủ', desc: 'Phá thủ của một ông trùm.', stat: 'breaks', goal: 1 },
  { id: 'abreak10', g: 6, pts: 2, name: 'Thợ phá khiên', desc: 'Phá thủ của trùm 10 lần.', stat: 'breaks', goal: 10 },
  { id: 'acut1', g: 6, pts: 1, name: 'Ngắt chiêu', desc: 'Ngắt một chiêu của trùm.', stat: 'cuts', goal: 1 },
  { id: 'acut50', g: 6, pts: 2, name: 'Chặn họng', desc: 'Ngắt chiêu của trùm 50 lần.', stat: 'cuts', goal: 50 },
  { id: 'ataps1k', g: 6, pts: 1, name: 'Tay ném', desc: 'Ném bồi 1.000 lần.', stat: 'taps', goal: 1000 },
  { id: 'ataps10k', g: 6, pts: 2, name: 'Máy ném', desc: 'Ném bồi 10.000 lần.', stat: 'taps', goal: 10000 },
  { id: 'astreak200', g: 6, pts: 1, name: 'Mưa đòn', desc: 'Nối 200 đòn liên hoàn ở Đấu Trùm.' },
  { id: 'astreak500', g: 6, pts: 3, name: 'Bão đòn', desc: 'Nối 500 đòn liên hoàn ở Đấu Trùm.' },
  { id: 'ahand10', g: 6, pts: 2, name: 'Tự tay hạ trùm', desc: 'Hạ 10 ông trùm ở Đấu Trùm khi đang TỰ GẠT.', stat: 'handKills', goal: 10 },
  { id: 'afire100', g: 6, pts: 2, name: 'Người bốc lửa', desc: 'Vào BỐC LỬA 100 lần ở Đấu Trùm.', stat: 'aFevers', goal: 100 },

  /* the biggest ball: each mode has its own scale of numbers, so each has its own ladder (BALL_ACH below) */

];
const MODE_NAME = { normal: 'Vô tận', joy: 'Sảng khoái', boss: 'Đấu Trùm', story: 'Cốt truyện' };
/* the ladder of big-ball achievements of each mode, smallest first: [number, id, stars, name]. The modes do not share a
   scale: a ball of the timed mode gains about a tenfold step every two or three levels, one of the joy mode two every
   three levels, and in Đấu Trùm every court starts small again */
const BALL_ACH = {
  normal: [[1e3, 'nb1e3', 1, 'Bóng nghìn'], [1e6, 'nb1e6', 1, 'Bóng triệu'], [1e9, 'nb1e9', 2, 'Bóng tỷ'], [1e12, 'nb1e12', 3, 'Bóng nghìn tỷ'],
    [1e15, 'nb1e15', 4, 'Bóng triệu tỷ'], [1e18, 'nb1e18', 5, 'Bóng tỷ tỷ'], [1e21, 'nb1e21', 6, 'Quả bóng không tưởng']],
  joy: [[1e6, 'jb1e6', 1, 'Bong bóng triệu'], [1e12, 'jb1e12', 1, 'Bong bóng nghìn tỷ'], [1e18, 'jb1e18', 2, 'Bong bóng tỷ tỷ'],
    [1e24, 'jb1e24', 3, 'Khinh khí cầu'], [1e30, 'jb1e30', 4, 'Mặt trăng'], [1e36, 'jb1e36', 5, 'Mặt trời']],
  boss: [[1e4, 'ab1e4', 1, 'Bóng vạn'], [1e5, 'ab1e5', 2, 'Bóng mười vạn'], [1e6, 'ab1e6', 3, 'Bóng triệu sân trùm']],
};
{
  const add = [];
  for (const mode of ['normal', 'joy', 'boss']) for (const q of BALL_ACH[mode]) add.push({ id: q[1], g: 5, pts: q[2], name: q[3], desc: (mode === 'normal' ? 'Chế độ Vô tận' : MODE_NAME[mode]) + ': một quả bóng đạt ' + fmt(q[0]) + '.' });
  ACH.splice.apply(ACH, [ACH.findIndex((a) => a.id === 'nx100'), 0].concat(add));
}
/* the story: a chapter each, the whole of it, and two for doing it well */
ACH.push(
  { id: 'st1', g: 7, pts: 1, name: 'Mở két', desc: 'Cốt truyện: qua chương 1, hạ Két Sắt Biết Đi.' },
  { id: 'st2', g: 7, pts: 2, name: 'Miễn thuế', desc: 'Cốt truyện: qua chương 2, hạ Lão Thu Thuế.' },
  { id: 'st3', g: 7, pts: 2, name: 'Bắt cá mập', desc: 'Cốt truyện: qua chương 3, hạ Cá Mập Chứng Khoán.' },
  { id: 'st4', g: 7, pts: 3, name: 'Xoá nợ', desc: 'Cốt truyện: qua chương 4, hạ Chủ Nợ Mặt Lạnh.' },
  { id: 'st5', g: 7, pts: 4, name: 'Tỷ phú Phố Rổ', desc: 'Cốt truyện: qua chương 5, hạ Vua Lạm Phát. Hết Phần 1.' },
  { id: 'stClean', g: 7, pts: 2, name: 'Một mạch', desc: 'Cốt truyện: qua một chương từ chương 3 trở đi mà không thua lần nào trong chương đó.' },
  { id: 'stFlawless', g: 7, pts: 4, name: 'Không vấp lần nào', desc: 'Qua trọn Phần 1 của Cốt truyện (chương 1 đến 5) mà không phải chơi lại chương nào.' },
  { id: 'st6', g: 7, pts: 2, name: 'Chủ đất mới', desc: 'Cốt truyện: qua chương 6, hạ Bà Trùm Địa Ốc.' },
  { id: 'st7', g: 7, pts: 2, name: 'Tắt đèn', desc: 'Cốt truyện: qua chương 7, hạ Ông Hoàng Quảng Cáo.' },
  { id: 'st8', g: 7, pts: 3, name: 'Nổ hũ', desc: 'Cốt truyện: qua chương 8, hạ Máy Xèng Một Tay.' },
  { id: 'st9', g: 7, pts: 3, name: 'Về mặt đất', desc: 'Cốt truyện: qua chương 9, hạ Tay Buôn Tiền Ảo.' },
  { id: 'st10', g: 7, pts: 4, name: 'Cả ngõ về tay', desc: 'Cốt truyện: qua chương 10, hạ Ngân Hàng Nuốt Chửng. Hết Phần 2.' },
  /* (from here on one for each part of five chapters) */
  { id: 'st15', g: 7, pts: 4, name: 'Két về bến', desc: 'Cốt truyện: qua chương 15, hạ Đô Đốc Râu Vàng. Hết Phần 3.' },
  { id: 'st20', g: 7, pts: 4, name: 'Vàng thật', desc: 'Cốt truyện: qua chương 20, hạ Máy Đào Vô Độ. Hết Phần 4.' },
  { id: 'st25', g: 7, pts: 4, name: 'Bảng giá về đất', desc: 'Cốt truyện: qua chương 25, hạ Nữ Hoàng Độc Quyền. Hết Phần 5.' },
  { id: 'st30', g: 7, pts: 4, name: 'Rã đông', desc: 'Cốt truyện: qua chương 30, hạ Vua Thắt Lưng. Hết Phần 6.' },
  { id: 'st35', g: 7, pts: 4, name: 'Rừng xanh trở lại', desc: 'Cốt truyện: qua chương 35, hạ Cây Tiền Ngàn Năm. Hết Phần 7.' },
  { id: 'st40', g: 7, pts: 4, name: 'Dạy máy chữ «đủ»', desc: 'Cốt truyện: qua chương 40, hạ Bộ Não Tối Ưu. Hết Phần 8.' },
  { id: 'st45', g: 7, pts: 4, name: 'Tiền thất lạc', desc: 'Cốt truyện: qua chương 45, hạ Hố Đen Nuốt Tiền. Hết Phần 9.' },
  { id: 'st50', g: 7, pts: 6, name: 'Tiền để nảy', desc: 'Cốt truyện: qua chương 50, hạ Lòng Tham. Hết cả truyện, 500 màn.' },
);
const ACH_BY_ID = {}, ACH_BY_STAT = {};
let STAR_MAX = 0;
for (const a of ACH) {
  ACH_BY_ID[a.id] = a; STAR_MAX += a.pts;
  if (a.stat) (ACH_BY_STAT[a.stat] = ACH_BY_STAT[a.stat] || []).push(a);
}

function blankProf() { return { ach: {}, st: {}, hs: { normal: [], joy: [] }, tut: {}, one: false, song: { cur: 0, auto: true, on: true }, arena: null, story: blankStory() }; }
/* nothing a test bot or the menu's background table does counts for the player */
function live() { return !S.sim && !S.demo; }
function stars() { let n = 0; for (const a of ACH) if (S.prof.ach[a.id]) n += a.pts; return n; }
function achCount() { let n = 0; for (const a of ACH) if (S.prof.ach[a.id]) n++; return n; }
function tierIx(n) { let i = 0; for (let k = 0; k < TIERS.length; k++) if (n >= TIERS[k].at) i = k; return i; }

function award(id) {
  if (!live() || S.prof.ach[id]) return false;
  const a = ACH_BY_ID[id];
  if (!a) return false;
  /* what the endless mode asks for is earned in the endless mode: the story is an easier road */
  if (story() && a.g === 1) return false;
  const before = tierIx(stars()), locked = !joyOpen();
  S.prof.ach[id] = Date.now();
  if (run) (run.newAch = run.newAch || []).push(id);
  toast('ach', a.name, a.desc, a.pts);
  const after = tierIx(stars());
  if (after > before) toast('tier', TIERS[after].n, 'Hạng mới của bạn');
  /* the rank that opens the joy mode */
  if (locked && joyOpen()) toast('open', 'Chế độ Sảng khoái', 'Đã mở ở menu chính: bóng không rơi, tay gạt tự đánh');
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
  if (!live() || !run || !run.rid || story()) return 0;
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

/* ---------- the biggest ball ----------
   run.maxBall is the biggest number any ball has reached in the run being played, over all its levels (bonus tables
   aside: their numbers are a show). Each mode keeps its own best ever, because their numbers are not on one scale; a run
   starts knowing the best there was before it (run.ballPb), which is what the little gauge in the top bar measures
   against. run.ballNext is the next number at which something happens, so the game only asks once it is passed. */
function ballRec(mode) { return S.prof.st['maxBall_' + (mode || recMode())] || 0; }
function ballBegin() {
  /* (a run a test bot started stays a bot's run after the bot has left: nothing of it goes on record) */
  run.real = live();
  run.maxBall = 0; run.ballAch = 0; run.ballBeat = false;
  run.ballPb = live() ? ballRec() : 0;
  run.ballNext = 0;
  onBall(0);
}
function onBall(v) {
  const list = BALL_ACH[recMode()] || [], pb = run.ballPb;
  if (live() && run.real) {
    while (run.ballAch < list.length && v >= list[run.ballAch][0]) award(list[run.ballAch++][1]);
    if (!run.ballBeat && pb > 0 && v > pb) {
      run.ballBeat = true; S.chipBump = 1;
      toast('rec', 'Bóng ' + fmt(v), 'To hơn mọi quả bóng trước đây của bạn ở chế độ ' + MODE_NAME[recMode()]);
      award('pbBall');
    }
    if (pb > 0 && v >= pb * 10) award('pbBall10');
  }
  /* the next number at which there is something to do: the next rung of the ladder, the old best, ten times the old best */
  let next = run.ballAch < list.length ? list[run.ballAch][0] : Infinity;
  if (pb > 0) { if (!run.ballBeat) next = Math.min(next, pb); else if (v < pb * 10) next = Math.min(next, pb * 10); }
  run.ballNext = next;
}
/* a run read back from the save keeps its biggest ball and the record it set out against */
function ballResume() {
  run.real = true;
  run.maxBall = Math.max(0, +run.maxBall || 0); run.ballPb = Math.max(0, +run.ballPb || 0); run.ballBeat = !!run.ballBeat;
  const list = BALL_ACH[recMode()] || [];
  run.ballAch = 0;
  while (run.ballAch < list.length && S.prof.ach[list[run.ballAch][1]]) run.ballAch++;
  onBall(run.maxBall);
}
/* what the saved records already prove is credited when a run starts (levels reached before these achievements existed) */
function retroAwards() {
  if (!live() || arena()) return;
  const best = Math.max(hsBestLevel(run.mode, run.rid), (joy() ? S.best.joy : S.best.level) || 0);
  if (joy()) { if (best >= 40) award('j40'); if (best >= 50) award('j50'); }
  else { if (best >= 30) award('n30'); if (best >= 35) award('n35'); if (best >= 40) award('n40'); if (best >= 50) award('n50'); }
  for (const s of ['pigs', 'cannons', 'chests', 'runs', 'dunks', 'clutch', 'bounces', 'fevers', 'merges', 'buys', 'lvBoss', 'bonus']) bump(s, 0);
  if (songsOpen() >= 45) award('song45');
  if (songsOpen() >= 60) award('song60');
}
/* put the run's biggest ball on record (asked for whenever a level ends, a boss falls or the player leaves) */
function ballSave() {
  if (!live() || !run || !run.real || !(run.maxBall > 0)) return;
  peak('maxBall_' + recMode(), run.maxBall); peak('maxBall', run.maxBall);
}
/* called once per level reached */
function onLevel(L) {
  if (!live() || story()) return;
  if (joy()) { if (L >= 10) award('j10'); if (L >= 20) award('j20'); if (L >= 30) award('j30'); if (L >= 40) award('j40'); if (L >= 50) award('j50'); }
  else {
    if (L >= 5) award('n5'); if (L >= 10) award('n10'); if (L >= 15) award('n15'); if (L >= 20) award('n20'); if (L >= 25) award('n25');
    if (L >= 30) award('n30'); if (L >= 35) award('n35'); if (L >= 40) award('n40'); if (L >= 50) award('n50');
    if (L >= 12 && !run.usedRevive) award('norevive');
  }
  if (!run.pbBeat && run.pb >= 2 && L > run.pb) {
    run.pbBeat = true;
    toast('rec', 'Màn ' + L, 'Xa hơn mọi lượt ' + (joy() ? 'Sảng khoái' : 'Vô tận') + ' trước của bạn');
    award('record');
  }
  hsUpsert();
}
function onMoney() {
  if (joy() || story() || !live()) return;
  if (run.total >= 1e6) award('m1e6');
  if (run.total >= 1e9) award('m1e9');
  if (run.total >= 1e12) award('m1e12');
  if (run.total >= 1e15) award('m1e15');
  if (run.total >= 1e18) award('m1e18');
  if (run.total >= 1e21) award('m1e21');
}
function onCard() {
  bump('cards');
  if (!live()) return;
  const kinds = {};
  let n = 0;
  for (const t of run.tiles) if (t) for (const k of fxList(t.type)) if (!kinds[k]) { kinds[k] = 1; n++; }
  if (n >= 3) award('balls3');
  if (n >= 5) award('balls5');
  if (n >= 7) award('allballs');
  if (run.up.spin && run.up.pig && run.up.cannon && run.up.dup) award('toybox');
  let rare = 0;
  for (const id of run.upList) if (UP_BY_ID[id] && UP_BY_ID[id].rar >= 2) rare++;
  if (rare >= 4) award('rare4');
  const u = run.up;
  for (const id of ['zapUp', 'fireUp', 'goldUp', 'ghostUp', 'bombUp', 'twinUp', 'magUp']) if (u[id] >= 2) award('ballMax');
  /* builds: a ball, its own cards and the furniture that suits it */
  if (u.zap && u.zapUp >= 2 && u.xmul >= 2) award('bZap');
  if (u.fire && u.fireUp >= 2 && u.xadd >= 3) award('bFire');
  if (u.gold && u.goldUp >= 2 && u.hoopMul >= 3) award('bGold');
  if (u.hoopW >= 3 && u.dunkUp >= 4 && u.hoop2) award('bHoop');
}
