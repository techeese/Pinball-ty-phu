# Pinball Tỷ Phú

**▶️ Chơi ngay / Play now: https://techeese.github.io/Pinball-ty-phu/**

Pinball lai gộp số. Thả những quả bóng mang số, cho nảy vào bumper để số lớn lên, úp rổ để đổi
số thành tiền, rồi mua thêm bóng và gộp hai số giống nhau. Chơi trên trình duyệt của điện thoại
hoặc máy tính, không cần cài gì.

A pinball × number-merge game for the browser (Vietnamese UI). Balls carry numbers, bumpers grow
them, the hoop banks them as money; buy more balls and merge equal numbers.

## Ba chế độ / Three modes

- **Chơi**: mỗi màn 60 giây, 3 bóng cùng lúc, tự tay gạt. Đủ chỉ tiêu thì qua màn và chọn 1 trong
  3 nâng cấp.
  Sau mỗi 5 màn có một **bàn thưởng** 25 giây không thể thua (toàn chong chóng, sân lò xo, trại heo đất,
  mưa bóng): tiền bóng kiếm được đổ vào két, két đầy tới đâu mở rương tới đó (tiền, thêm một quả bóng to,
  nhân đôi cả khay). Màn 10, 20, 30… là **màn trùm**: không có rổ, hạ ông trùm đứng giữa sân là qua màn,
  được thêm 1 hiệp phụ và chọn thẻ từ Hiếm trở lên. Ở màn trùm tay gạt tự đánh, chạm đâu trên sân cũng là
  ném bồi, và máu trùm tính theo sức khay của người chơi (`LVB` trong `src/69-stages.js`) chứ không theo chỉ tiêu.
- **Sảng khoái**: bóng không rơi, tay gạt tự đánh, không tính giờ. Mở khi bạn tới màn 5 ở chế độ
  Chơi.
- **Đấu Trùm** (thử nghiệm): kiểu idle/merge. Một cái sân được giữ lại mãi, ông trùm đứng ngay
  giữa sân và đồ xếp quanh hắn. Bóng tự chơi, lớn dần nhờ đồ trên sân; chạm trùm là nện liền mấy
  phát, mỗi phát trừ máu bằng số trên bóng. Rơi xuống là về số gốc; dưới tay gạt có lưới cứu một
  quả rồi tự hồi lại. Bốc đồ vào các ô đặt sẵn, kéo
  để đổi chỗ, gộp hai món giống nhau lên cấp. Tay gạt tự đánh (công tắc AUTO ở trên cùng), khi
  đó gõ chỗ nào trên sân cũng là ném bồi vào trùm; gạt công tắc sang TỰ GẠT thì bạn tự tay gạt
  và mọi đòn mạnh gấp rưỡi. Đòn nối nhau thành liên
  hoàn, có chí mạng, BỐC LỬA, phá thủ và ngắt chiêu. Có chiêu bấm tay, nâng cấp, cúp giữ mãi, và
  sân vẫn kiếm tiền lúc bạn không mở game.

## Có gì trong game

- Nâng cấp, bóng đặc biệt và đồ chơi trên sân; mỗi màn một cách bày bàn khác.
- 45 thành tích, 7 hạng từ Tập sự tới Huyền thoại, bảng kỷ lục. Tất cả lưu ngay trên máy người chơi.
- Mỗi cú nảy phát một nốt nhạc: 67 bài dân ca và nhạc cổ điển đã thuộc về công chúng, mở dần theo
  số cú nảy ở chế độ Chơi; trong đó có 9 làn điệu dân ca Việt Nam (Trống cơm, Lý cây bông, Cò lả,
  Xoè hoa, Lý ngựa ô, Inh lả ơi, Lý cây đa, Qua cầu gió bay, Cây trúc xinh). Tắt được trong Cài đặt.
- Chỉ dẫn ngay lúc chơi cho việc mua bóng, gộp số và bán số.
- Hình vẽ bằng Canvas, âm thanh tổng hợp bằng WebAudio: không có file ảnh hay file âm thanh nào.

### Bàn nhiều đồ không chắn đường bóng

Ở chế độ Chơi, bumper, heo đất và chốt mà thẻ (hay vòng lặp sau) thêm vào chỉ đứng ở nửa trên bàn, cách nhau
đủ một quả bóng; hết chỗ thì bumper mới gộp vào bumper có sẵn (`stackObj` trong `src/50-levels.js`). Cú gạt mạnh
là một cú **bổng** (`LOB` trong `src/30-physics.js`): bóng bay qua đầu mọi thứ, lướt qua món nào ăn điểm món đó.
Lý do và số đo: `node test/heat.cjs` cho bot chơi và vẽ heatmap vị trí bóng (ảnh ra `test/out-heat`). Trước khi
sửa, bàn chật chỉ còn 2 đến 17% cú gạt lên được một phần ba trên của bàn (bàn trống: 31 đến 47%); sau khi sửa
là 34 đến 66%.

Mỗi loại bóng đặc biệt có một thẻ riêng (Sét lan, Lửa lớn, Vàng ròng, Ma lì, Ngòi ngắn, Thêm anh em, Nam châm
mạnh), chỉ chia cho khay đang có loại bóng đó: xem cuối danh sách `UPS` trong `src/60-upgrades.js`.

## Phát triển / Dev

| Đường dẫn | Việc |
|---|---|
| `index.html` | toàn bộ game trong một file; GitHub Pages phục vụ file này từ nhánh `main` |
| `src/` | mã nguồn: `shell.html`, `style.css` và các phần `NN-*.js`, ghép theo thứ tự tên |
| `src/67-arena-data.js` | nội dung Đấu Trùm dạng dữ liệu: sân, dàn trùm, đồ, đòn của trùm, chiêu, nâng cấp |
| `build.sh` | ghép `src/` thành `dist/index.html` rồi chép ra `index.html` |
| `test/` | kịch bản Playwright: `input.cjs`, `arena.cjs` và `stages.cjs` (bàn thưởng, màn trùm, cú bổng, thẻ bóng) kiểm thử tương tác; `heat.cjs` vẽ heatmap bóng, `tune.cjs` cho bot chơi cả lượt để cân bằng, `autoflip.cjs` đo tay gạt tự động để lọt bao nhiêu bóng; `run.cjs sim`, `joy.cjs`, `arenasim.cjs`, `arenaroad.cjs` cho bot chơi thử để cân bằng; `feelshots.cjs` chụp một trận đấu trùm |

```bash
./build.sh                                   # cần bash, node và python3
cd test && npm install && npm install playwright
node input.cjs                               # các kịch bản dùng Chrome ở /usr/bin/google-chrome
```

### Thêm một chương cho Đấu Trùm

Mỗi sân là một mục trong `COURTS` (`src/67-arena-data.js`): tên, lời mở và lời kết, kiểu xếp ô
(`SLOT_SETS`), những món đồ bốc được ở sân đó, và dàn trùm. Mỗi trùm có tên, hình dáng (`look`),
câu chào, câu thua và các đòn lấy từ `MOVES`. Sau sân viết tay cuối cùng, game tự ghép sân và trùm
từ các danh sách trong `GEN`, nên đường đi không bao giờ hết. Đồ mới thêm vào `GEAR`, chiêu mới
vào `SKILLS`; luật của chúng nằm ở `gearHit` và `useSkill` trong `src/68-arena.js`. Trùm đứng ở
`BOSS_AT` (một sân có thể ghi `boss: [x, y]` của riêng nó); mọi con số của trận đấu (số phát mỗi
lần chạm, liên hoàn, chí mạng, thủ, giá cả theo từng sân) nằm trong `AE`.

### Thêm một bài hát

Thêm một mục vào CUỐI danh sách `SONGS` (`src/66-songs.js`): tên, xuất xứ và các nốt (C D E F G A B,
`#`/`b`, dấu `'` lên một quãng tám, dấu `,` xuống một quãng tám). Ghi `need` nếu muốn bài mở ở một
mốc riêng. Chỉ dùng giai điệu dân gian hoặc đã công bố trước năm 1929.

Sửa gì trong `src/` thì chạy lại `./build.sh` rồi commit cả `index.html`.
Thêm `#dev` vào cuối địa chỉ trang để có `window.__pb`, cửa cho các kịch bản kiểm thử.
