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
- **Sảng khoái**: bóng không rơi, tay gạt tự đánh, không tính giờ; bắt đầu từ 1 quả bóng. Cũng có bàn thưởng sau
  mỗi 5 màn và màn trùm ở màn 10, 20, 30… Đây là phần thưởng cho người chơi lâu: nó mở khi bạn lên hạng
  **Thần bóng** (204 sao), hạng đầu tiên trên 200 sao. Muốn chơi thử khi chưa đủ sao thì mở game bằng đường dẫn
  có đuôi `#thu-sang-khoai`.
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
- 145 thành tích trong 7 nhóm (mỗi cái 1 đến 6 sao) và 21 hạng, từ Tập sự qua Huyền thoại tới Tối thượng; bảng kỷ
  lục và kỷ lục quả bóng to nhất của từng chế độ. Tất cả lưu ngay trên máy người chơi.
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

### Thẻ nào lấy cũng có tác dụng

Rà lại cả 45 thẻ (lấy từng thẻ lần 1, lần 2... rồi đo đúng chỗ game dùng tới nó) thì có ba thẻ từng lấy xong mà
không được gì:

- **Mưa chốt**: ở chế độ Chơi, chốt mới chỉ được đứng ở nửa trên bàn, hết chỗ là bị bỏ. Với một bộ thẻ thường gặp,
  thẻ thứ hai không thêm chốt nào ở 19 trong 36 bàn và tính trung bình chỉ thêm 0,8 trong 5 chốt đã hứa. Nay chốt hết
  chỗ gộp vào chốt đang đứng (`stackObj('peg')`): chốt đó chuyển màu vàng, ghi số lần tính và trả gấp bấy nhiêu lần.
- **Quà đầu màn**: số tặng cần một ô trống, mà khay thì hầu như lúc nào cũng đầy (bot chơi thử: 68 trong 70 lần đầu
  màn). Nay khay đầy thì số tặng gộp vào số bằng nó; không có thì chế độ Chơi trả tiền bằng giá số đó, Sảng khoái dồn
  vào số nhỏ nhất (`giftTile`).
- **Thêm bumper cộng / nhân** ở Sảng khoái: bàn chật thì bumper mới bị bỏ (tới 18 trong 40 bàn khi đã lấy hết các thẻ
  thêm đồ). Nay nó gộp vào bumper có sẵn như ở chế độ Chơi.

Các thẻ còn lại đều cộng dồn đúng như ghi. Dưới mỗi thẻ có «đang có n/tối đa», và thẻ lấy lần hai ghi luôn con số
sau khi cộng (ví dụ Bảo hiểm «trả 70% thay vì 35%»). `node test/cards.cjs` giữ việc này: mọi bản của mọi thẻ phải đổi
được thứ nó sinh ra để đổi, ở cả hai chế độ, trên mọi bàn, và mọi thẻ hiện ra ở màn chọn thẻ của các lượt ghép ngẫu
nhiên cũng vậy.

### Sảng khoái đi cùng nhịp với chế độ Chơi

- **Mở theo hạng**: `JOY_STARS = 200` trong `src/20-core.js`; hạng đầu tiên có mốc sao lớn hơn số đó là hạng mở chế
  độ này (`joyTier`, hiện là Thần bóng, 204 sao), nên đổi bảng `TIERS` thì chữ trên menu, lời nhắc khi bấm vào ổ
  khoá và phần Luật chơi đổi theo. Không cần chơi Sảng khoái mới đủ sao: 294 trong 343 sao kiếm được ở Chơi và Đấu
  Trùm. Kỷ lục Sảng khoái cũ vẫn còn trong hồ sơ nhưng không giữ cho chế độ mở. Đuôi `#thu-sang-khoai` mở nó cho
  riêng lần vào đó (`S.joyFree`).
- **Bắt đầu từ 1 bóng** thay vì 3. Bot chơi thử: màn 1 dài chừng 30 đến 40 giây và khay đầy trước khi hết màn.
- **Bàn thưởng và màn trùm** như ở chế độ Chơi (`staged()`), với ba chỗ khác. Tiền của rương 1 không tiêu ngay được
  (ở đây tiền tính lại từ $0 mỗi màn) nên được giữ sang màn kế tiếp, vừa đủ mua 3 số đầu ở đó (`run.carry`,
  `joyLadderCash`). Máu trùm bằng 12 lần chỉ tiêu của màn (`LVB.jq`) chứ không theo sức khay, vì bóng ở đây lớn theo
  cấp số nhân suốt cả màn. Không có đồng hồ nên hạ trùm không được hiệp phụ, chỉ được 3 thẻ từ Hiếm trở lên.
  Số đo từ bot (18 lượt, 144 bàn thưởng): màn trùm dài khoảng 50 giây so với khoảng 40 giây của màn thường, tức hơn
  màn thường cùng lượt chừng 15%; rương 2 mở ở khoảng 65% số bàn thưởng và rương 3 ở khoảng 24% (chế độ Chơi: 75% và
  37%). Các lượt chênh nhau nhiều theo bộ thẻ: lượt mạnh mở cả ba rương ở gần hết các bàn và qua màn trong 30 giây,
  lượt yếu thường chỉ tới rương 1 và mất 60 giây một màn. Nhịp các màn thường không đổi so với khi chưa có bàn thưởng
  và màn trùm (trung vị 37 đến 47 giây ở cả hai cách, đo 6 lượt mỗi cách).
- **Thẻ đặt đồ theo cùng một cách**: bumper, heo đất và chốt của thẻ chỉ đứng ở nửa trên bàn, hết chỗ thì gộp
  (`openRule`). Nhờ nửa dưới trống, đồ riêng của bàn Sảng khoái (cối xay, thanh nảy, cổng dịch chuyển) ít bị thiếu
  chỗ hơn hẳn: với bộ thẻ nặng nhất trong `test/joyplace.cjs`, số món bị bỏ trên 32 bàn giảm từ 86 xuống 45, với bộ
  vừa thì từ 19 xuống 1. Thẻ «Hàng xịn» nay có ở cả hai chế độ. Những thẻ Sảng khoái không chia đều là thẻ về
  đồng hồ, bóng rơi và tay gạt, vốn không có ở đây.
- **Mở lại game giữa chừng**: bàn thưởng đang chơi dở thì chơi lại từ đầu bàn đó; rương đã mở rồi mà chưa bấm vào
  màn sau thì vào thẳng màn sau (`run.inBonus`: 1 là đang chơi, 2 là đã mở rương). Trước đây trường hợp sau đưa
  người chơi về màn chọn thẻ thêm một lần nữa, ở cả chế độ Chơi.
- `node test/joymode.cjs` kiểm 26 điều về các phần trên; việc mở theo hạng nằm trong `test/input.cjs`.

### Quả bóng to nhất, hạng và thành tích

- Mỗi lượt chơi nhớ **quả bóng to nhất** của nó qua mọi màn (`run.maxBall`; bàn thưởng không tính vì số ở đó chỉ
  để xem). Ô nhỏ bên phải thanh chỉ tiêu hiện số đó. Nền vàng của ô là quãng đường tới kỷ lục của chế độ đang chơi,
  tính theo số lần nhân mười (`ballGauge` trong `src/80-render.js`); vượt kỷ lục thì cả ô chuyển vàng. Màn tạm
  dừng và màn kết thúc ghi cùng con số đó bằng chữ.
- Kỷ lục bóng giữ riêng cho từng chế độ (`maxBall_normal`, `maxBall_joy`, `maxBall_boss` trong hồ sơ), vì số ở ba
  chế độ không cùng thang: bot chơi thử cho thấy bóng ở chế độ Chơi lên chừng 1M ở màn 13, 1B ở màn 20, 1T ở màn
  25; Sảng khoái lên 1B ở màn 10 và 1No (1 và 30 số không) ở màn 40; còn Đấu Trùm thì sân nào cũng bắt đầu lại từ
  số nhỏ và lên tới vài chục nghìn đến vài trăm nghìn.
- Thành tích nằm trong `ACH` (`src/65-profile.js`). Loại đếm có `stat` và `goal`, tự mở khi `bump` đủ số; loại còn
  lại được `award('id')` ngay chỗ việc đó xảy ra. Nấc bóng to của từng chế độ ở `BALL_ACH`. Mốc nào cũng đặt theo
  số đo từ bot chơi cả lượt, để không có cái nào quá dễ hay không thể đạt.
- Hạng ở `TIERS`: bảy hạng cũ giữ nguyên mốc sao nên không ai bị tụt; sau Huyền thoại cứ 16 đến 19 sao một hạng,
  và hạng cao nhất cần 295 trong 343 sao.
- `node test/ranks.cjs` kiểm 68 điều về ba phần này; `node test/chipshots.cjs` chụp ô bóng to nhất ở mọi chế độ,
  màn kết thúc và hồ sơ (ảnh ra `test/out-chip`).

## Phát triển / Dev

| Đường dẫn | Việc |
|---|---|
| `index.html` | toàn bộ game trong một file; GitHub Pages phục vụ file này từ nhánh `main` |
| `src/` | mã nguồn: `shell.html`, `style.css` và các phần `NN-*.js`, ghép theo thứ tự tên |
| `src/67-arena-data.js` | nội dung Đấu Trùm dạng dữ liệu: sân, dàn trùm, đồ, đòn của trùm, chiêu, nâng cấp |
| `build.sh` | ghép `src/` thành `dist/index.html` rồi chép ra `index.html` |
| `test/` | kịch bản Playwright: `input.cjs`, `arena.cjs`, `stages.cjs` (bàn thưởng, màn trùm, cú bổng, thẻ bóng), `ranks.cjs` (hạng, thành tích, quả bóng to nhất), `cards.cjs` (thẻ nào cũng có tác dụng) và `joymode.cjs` (Sảng khoái: 1 bóng, bàn thưởng, màn trùm) kiểm thử tương tác; `heat.cjs` vẽ heatmap bóng, `tune.cjs` cho bot chơi cả lượt để cân bằng, `autoflip.cjs` đo tay gạt tự động để lọt bao nhiêu bóng; `run.cjs sim`, `joy.cjs`, `arenasim.cjs`, `arenaroad.cjs` cho bot chơi thử để cân bằng; `feelshots.cjs` chụp một trận đấu trùm |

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
