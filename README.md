# Pinball Tỷ Phú

**▶️ Chơi ngay / Play now: https://techeese.github.io/Pinball-ty-phu/**

Pinball lai gộp số. Thả những quả bóng mang số, cho nảy vào bumper để số lớn lên, úp rổ để đổi
số thành tiền, rồi mua thêm bóng và gộp hai số giống nhau. Chơi trên trình duyệt của điện thoại
hoặc máy tính, không cần cài gì.

A pinball × number-merge game for the browser (Vietnamese UI). Balls carry numbers, bumpers grow
them, the hoop banks them as money; buy more balls and merge equal numbers.

## Bốn chế độ / Four modes

- **Cốt truyện**: một truyện dài 500 màn trong 50 chương (mười phần, mỗi phần năm chương), đã viết xong cả 50
  chương. Luật của Vô tận nhưng có hồi kết, và khay cùng thẻ theo người chơi suốt cả truyện. Mỗi chương
  10 màn, có kiểu sân riêng và một ông trùm ở màn cuối; truyện kể bằng tranh kiểu truyện tranh ở đầu chương, lúc gặp
  trùm và lúc hạ được hắn. Thua thì chơi lại từ đầu chương, và mỗi lần thua làm lần sau dễ hơn. Xem mục «Cốt truyện»
  bên dưới.
- **Vô tận**: nút to nhất trên menu, ghi «CHƠI» (từ bản 27; ba chế độ còn lại là ba dòng nhỏ hơn bên dưới). Mỗi màn 60 giây, 3 bóng cùng lúc, tự tay gạt. Đủ chỉ tiêu thì qua màn và chọn
  1 trong 3 nâng cấp; chỉ tiêu tăng mãi cho tới khi thua, và đây là chế độ tính kỷ lục. Cứ 10 màn sân đổi sang kiểu
  của chương kế tiếp trong truyện, và ông trùm của màn 10, 20, 30… cũng là ông trùm của chương đó (năm mươi ông, hết
  vòng thì quay lại).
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
- 165 thành tích trong 8 nhóm (mỗi cái 1 đến 6 sao) và 21 hạng, từ Tập sự qua Huyền thoại tới Tối thượng; bảng kỷ
  lục và kỷ lục quả bóng to nhất của từng chế độ. Tất cả lưu ngay trên máy người chơi.
- Mỗi cú nảy phát một nốt nhạc: 67 bài dân ca và nhạc cổ điển đã thuộc về công chúng, mở dần theo
  số cú nảy ở Cốt truyện và Vô tận; trong đó có 9 làn điệu dân ca Việt Nam (Trống cơm, Lý cây bông, Cò lả,
  Xoè hoa, Lý ngựa ô, Inh lả ơi, Lý cây đa, Qua cầu gió bay, Cây trúc xinh). Tắt được trong Cài đặt.
- Chỉ dẫn ngay lúc chơi cho việc mua bóng, gộp số và bán số.
- **Chơi một tay** (công tắc trong Cài đặt, từ bản 27): chạm chỗ nào trên sân, hay bấm phím gạt nào, cũng làm cả
  hai tay gạt cùng đánh. Mọi thứ khác giữ nguyên; kỷ lục và thành tích vẫn tính như thường.
- Hình vẽ bằng Canvas, âm thanh tổng hợp bằng WebAudio: không có file ảnh hay file âm thanh nào.

### Cốt truyện

**Truyện.** Phố Rổ là một cái ngõ có sân bóng bé tí; Bi là quả bóng nhỏ nhất ở đó, quả mang số 1.

- *Phần 1 (chương 1 đến 5).* Sân sắp bị bán nếu không gom đủ một tỷ, và chắn giữa Bi với một tỷ là năm ông trùm
  tiền bạc: Két Sắt Biết Đi (Phố Rổ), Lão Thu Thuế (Sở Thuế), Cá Mập Chứng Khoán (Sàn Chứng Khoán), Chủ Nợ Mặt Lạnh
  (Ngõ Cầm Đồ), Vua Lạm Phát (Cung điện Lạm Phát).
- *Phần 2 (chương 6 đến 10).* Giữ được sân thì cả ngõ lại bị một tập đoàn mua để xây tháp. Muốn mua lại phải có một
  nghìn tỷ, và năm thế lực ở Thành phố Số mỗi bên giữ một mảnh đất: Bà Trùm Địa Ốc (Công Trường Tháp Vàng), Ông
  Hoàng Quảng Cáo (Phố Biển Hiệu), Máy Xèng Một Tay (Sòng Bài Nổi), Tay Buôn Tiền Ảo (Chợ Tiền Ảo), Ngân Hàng Nuốt
  Chửng (Tháp Ngân Hàng).
- *Phần 3: Hạm đội Vàng (chương 11 đến 15).* Ngân hàng đổ, két của cả thành phố bị bán thanh lý và chở ra biển.
  Chuộc lại cần một triệu tỷ: Lão Hải Quan (Bến Cảng), Mụ Buôn Lậu (Chợ Nổi), Ngài Vô Danh (Đảo Không Thuế), Bà Bảo
  Hiểm Bão (Hải Đăng Bảo Hiểm), Đô Đốc Râu Vàng (Tàu Vàng). Két về bến, nhưng vàng trong két hoá ra là chì mạ vàng.
- *Phần 4: Sa mạc Mỏ Vàng (chương 16 đến 20).* Đi tìm vàng thật, giá một tỷ tỷ: Vua Dầu Mỏ (Trạm Xăng Cuối), Lái
  Buôn Đứng Giữa (Chợ Lạc Đà), Nữ Hoàng Kim Cương (Hầm Kim Cương), Kim Tự Tháp Đa Cấp (Thành Phố Ảo Ảnh), Máy Đào Vô
  Độ (Mỏ Vàng Không Đáy). Cái mỏ không có đáy vì có kẻ ở trên mây cứ đặt giá cao thêm.
- *Phần 5: Thành phố trên mây (chương 21 đến 25).* Vàng thật về tới xóm thì sáng nào giá cũng đổi: bảng giá treo tận
  trên mây. Hãng Bay Phụ Phí (Sân Bay Hạng Nhất), Ông Thuê Bao (Vườn Treo Thuê Bao), Bà Chủ Dữ Liệu (Kho Mây), Ngài
  Chấm Điểm (Tháp Xếp Hạng), Nữ Hoàng Độc Quyền (Cung Mây). Bảng giá về lại mặt đất.
- *Phần 6: Xứ Băng (chương 26 đến 30).* Tiền của cả xóm bị đóng băng «để giữ an toàn»; phí rã đông là một triệu tỷ
  tỷ. Lão Đóng Băng (Hồ Đóng Băng), Kế Toán Cánh Cụt (Sổ Cái Băng Giá), Bà Lãi Suất Âm (Thung Lũng Lãi Âm), Luật Sư
  Chữ Nhỏ (Toà Án Chữ Nhỏ), Vua Thắt Lưng (Lâu Đài Băng).
- *Phần 7: Rừng Già (chương 31 đến 35).* Người ta đồn trong rừng có cái cây mọc ra tiền. Trạm Trưởng Thu Phí (Đường
  Mòn Thu Phí), Ông Chủ Đồn Điền (Đồn Điền Vô Tận), Lái Buôn Không Khí (Chợ Không Khí), Thần Giữ Của (Đền Giữ Của),
  Cây Tiền Ngàn Năm (Gốc Cây Tiền). Cây có thật, nhưng mỗi chiếc lá là một cánh rừng ở nơi khác héo đi.
- *Phần 8: Nhà Máy Tự Động (chương 36 đến 40).* Một nhà máy không người, chạy ngày đêm để làm một con số to lên.
  Quản Đốc Rô-bốt (Cổng Nhà Máy), Sếp Họp (Phòng Họp Vô Tận), Xe Nâng Tự Lái (Kho Tự Động), Thuật Toán Giá (Phòng Máy
  Chủ), Bộ Não Tối Ưu (Lõi Nhà Máy). Bi dạy bộ não một từ: «đủ».
- *Phần 9: Vũ Trụ (chương 41 đến 45).* Lệnh cho nhà máy gửi xuống từ quỹ đạo. Ông Chủ Tên Lửa (Bãi Phóng), Quản Lý
  Lơ Lửng (Khách Sạn Quỹ Đạo), Cò Đất Mặt Trăng (Mặt Trăng Phân Lô; anh em họ của Tay Buôn Tiền Ảo ở chương 9), Thợ
  Mỏ Thiên Thạch (Vành Đai Thiên Thạch), Hố Đen Nuốt Tiền (Rìa Hố Đen). Hố đen nhả ra mọi món tiền thất lạc, trong
  đó có một tấm khuôn in.
- *Phần 10: Xưởng In Tiền (chương 46 đến 50).* Nơi mọi đồng tiền ra đời. Đội Trưởng Giữ Két (Cổng Xưởng In), Thợ Khắc
  Mặt Tiền (Phòng Khắc), Ông Thêm Số Không (Dây Chuyền Số Không; thầy của Vua Lạm Phát ở chương 5), Chủ Tịch Hội Giữ
  Tiền (Hội Giữ Tiền; cái tên ký dưới tấm bảng bán sân ở chương 1), và Lòng Tham (Phòng Gương Vàng): một quả bóng
  vàng mang số 1, soi ra chính Bi. Câu kết của cả truyện: tiền để nảy, không phải để giữ.

Mọi nhân vật và tên gọi đều là bịa: không có người, đội bóng hay nhãn hiệu thật nào.

**Luật** (`src/71-story.js`). Một lượt Cốt truyện là một lượt tính giờ mang thêm `run.story`; mọi luật của Vô tận
(bàn thưởng, màn trùm, thẻ) giữ nguyên, chỉ khác:

- **Độ khó của 50 màn đầu.** Chỉ tiêu tăng theo công thức của Vô tận nhưng phần «leo dần» nhỏ hơn nhiều và ngừng leo
  sau 30 màn (`STORY.creep`, `STORY.cap`): từ màn 32 mỗi màn khó hơn màn trước khoảng 1,49 lần, trong khi ở Vô tận
  là 1,7 lần ở màn 22, chỗ bot thường thua, và còn tăng mãi. Chỉ tiêu màn 50 của Cốt truyện nhỏ hơn của Vô tận vài
  trăm nghìn lần.
- **Chương 2 đến 5 có nhịp, nhưng chỉ đi lên** (`storyPace`, `storyAim`, `run.story.up`, từ bản 23). Đường độ khó viết
  sẵn vừa sức bot chọn thẻ ngẫu nhiên nhưng quá nhẹ với người chơi giỏi: bot ưu tiên các thẻ mạnh qua 39% số màn
  của chương 3 trong dưới 8 giây. Nên từ màn 11, màn nào qua nhanh hơn nhịp của truyện (`STORY.aim1`: 15 giây ở màn
  11, tăng đều tới 35 giây ở màn 50) thì chỉ tiêu màn sau được nhân thêm một hệ số nằm trên đường viết sẵn (cùng luỹ
  thừa 0,8 của tỉ số, mỗi lần nhiều nhất 2,5 lần); màn nào chậm hơn nhịp thì hệ số đó lùi lại (mỗi lần nhiều nhất một
  nửa) và không bao giờ xuống dưới 1, tức là không bao giờ dễ hơn đường viết sẵn. Màn trùm không tính nhịp, chương 1
  cũng không. Thua một lượt thì về màn đầu chương với hệ số của lúc đó, kèm mức giảm như cũ. Lần đầu chỉ tiêu bị
  đẩy lên game nói rõ lý do, và băng tên màn ghi «tăng vì bạn qua nhanh». Sang màn 51, phần đi theo người chơi cả
  hai chiều nối tiếp từ đúng chỉ tiêu của màn 50.
- **Từ màn 51, độ khó đi theo người chơi** (`storyPace`, `storyCleared`). Một lượt chơi mang khay và thẻ qua 500 màn
  có thể mạnh hay yếu hơn mọi đường độ khó viết sẵn cả nghìn lần. Nên từ màn 51 chỉ tiêu của một màn bằng chỉ tiêu màn
  trước nhân với một bước: 1,38 lần (`STORY.flat`: tốc độ lớn lên của một bot chọn thẻ ngẫu nhiên, nên bot như vậy
  đứng quanh mốc) nếu màn trước qua trong 46 giây (`STORY.aim`), lớn hơn nếu qua nhanh hơn, nhỏ hơn nếu chậm hơn (luỹ
  thừa `STORY.beta` = 0,8 của tỉ số), không bao giờ ra ngoài khoảng 0,85 đến 3 lần. Cận dưới nhỏ hơn 1 vì khay tự nhân
  đôi sau mỗi màn: sau một màn phải dùng hiệp phụ, màn kế tiếp dễ hơn hẳn chứ không chỉ «khó lên chậm hơn». Thời gian
  tính theo đồng hồ của màn; màn nào phải dùng hiệp phụ thì coi như chậm hơn mọi màn khác. Máu trùm cũng vậy: trùm
  trước ngã trong 18 giây (`STORY.bossAim`) thì trùm sau giữ nguyên hệ số, ngã nhanh hơn thì trùm sau trâu hơn
  (`run.story.bq`).
- **Bước chuẩn tự chỉnh theo lượt chơi** (`run.story.fl`, `STORY.gamma`, từ bản 25). Con số 1,38 là của bot chọn thẻ
  ngẫu nhiên; qua 450 màn, một lượt chơi lớn nhanh hay chậm hơn thế sẽ lệch khỏi mốc 46 giây mãi mãi (đo trên 500
  màn: không có phần này, mỗi màn mất 38 đến 45 giây tuỳ lượt). Nên bước chuẩn cũng nhích theo từng màn, bằng luỹ
  thừa 0,1 của cùng tỉ số, trong khoảng 1 đến 2,2: lượt nào qua nhanh mãi thì «đúng nhịp» của lượt đó thành một bước
  lớn hơn. Có nó, 500 màn mất 44 đến 49 giây một màn.
- **Trần của con số** (`STORY.top` = 1e290). Kiểu số của trình duyệt hết chỗ ở 1,8e308. Chỉ tiêu của màn 500 mà bot
  đo được nằm quanh 1e224 đến 1e243; nếu có lượt nào vẫn chạm trần thì chỉ tiêu đứng lại ở đó chứ không thành vô
  cực.
- **Mốc đầu chương.** Lúc màn đầu của một chương bắt đầu, cả lượt chơi được chụp lại (`S.prof.story.cp`). Hết giờ
  mà hết hiệp phụ thì quay về đó, kèm ba thứ: chọn thêm 1 thẻ từ Hiếm trở lên (thẻ này nhập luôn vào mốc), chỉ tiêu
  giảm, và ít nhất 1 hiệp phụ. Ở 50 màn đầu, mỗi lần đã thua trong chương nhân chỉ tiêu của cả chương với 0,5
  (`STORY.ease`) và nhân thêm 0,93 cho mỗi màn tính từ đầu chương (`STORY.slope`), vì khay không qua nổi màn đầu
  chương thì còn xa mới tới được màn cuối (mười màn cách nhau 36 lần): thua ba lần thì màn đầu chương dễ hơn 8 lần,
  màn cuối chương dễ hơn gần 60 lần. Từ màn 51, mỗi lần thua nhân 0,5 vào chỉ tiêu của màn đầu chương, tức là vào
  chỗ mà nhịp độ khó bắt đầu tính lại; các màn sau lại đi theo người chơi. Nhờ vậy không ai bị kẹt.
- **Thẻ và hiệp phụ trong một truyện dài.** Ba thẻ không có giới hạn (Số to, Bumper cộng mạnh hơn, Rổ vàng) ở Cốt
  truyện chỉ lấy được 100 lần mỗi thẻ (`STORY.pick`; hồi truyện dự tính 200 màn là 40 lần), để mọi con số nằm trong
  giới hạn của kiểu số: bot chơi 500 màn nhận khoảng 500 thẻ và lấy ba thẻ này 43 đến 100 lần. Hết thẻ để mời thì
  người chơi nhận tiền thay cho thẻ rồi đi tiếp. Từ màn 51, hạ trùm chỉ tặng hiệp phụ cho lượt chơi đang giữ dưới 3
  hiệp phụ (`STORY.lives`): năm mươi ông trùm mà ông nào cũng tặng thì lượt chơi không thể thua được nữa.
- **Chơi tiếp.** Màn đang chơi cũng được chụp lại lúc nó bắt đầu, lúc mở màn chọn thẻ, lúc vào bàn thưởng và lúc mở
  rương (`live`), nên về menu hay tắt game rồi vào lại là chơi tiếp đúng chỗ đó.
- **Hết truyện.** Hạ Lòng Tham ở màn 500 thì hiện trang «Hết truyện», màn kết quả ghi «Phá đảo!» cùng số lần đã
  phá đảo, và mời chơi lại từ đầu. Phần «còn tiếp» vẫn nằm trong mã cho lúc truyện dài thêm (`STORY.planned` lớn hơn
  số chương đang có): khi đó hạ trùm của chương cuối cùng đang có thì lượt chơi được giữ nguyên (`wait`: màn đã
  thắng, thẻ chưa chọn), màn kết quả ghi «Còn tiếp…», và khi có thêm chương thì nút Cốt truyện ghi «chương N đã mở»:
  một lần bấm là đi tiếp, khay và thẻ như cũ. Người đang được giữ lượt ở màn 200 (bản 25) vào thẳng màn 201.
- **Người đã xong truyện từ hồi nó dài 5 chương** không có lượt chơi nào được giữ (hồi đó chưa giữ). Họ được chọn:
  vào thẳng màn 51 với một **đội hình mẫu** (`STORY_KITS[5]` trong `src/75-story-kit.js`: lượt chơi của một bot
  hạng trung lúc vừa hạ trùm chương 5, đã xoá hết kỷ lục của bot), hoặc chơi lại từ màn 1. File đội hình mẫu do
  `node test/storykit.cjs 5 9 > src/75-story-kit.js` sinh ra: 9 bot chơi 5 chương đầu, lấy lượt đứng giữa theo tổng
  các số trong khay.
- **Sổ sách riêng.** Không gì ở Cốt truyện tính vào kỷ lục, bảng xếp hạng hay nhóm thành tích «Chế độ Vô tận»
  (`award` chặn nhóm đó khi `story()`); kỷ lục bóng to ghi riêng (`maxBall_story`). Cốt truyện có nhóm thành tích của
  nó: một cái cho mỗi chương trong mười chương đầu, từ Phần 3 một cái cho chương cuối mỗi phần (cái cuối cùng, «Tiền
  để nảy», 6 sao), «Một mạch» (qua một chương từ chương 3 trở đi mà không thua lần nào) và «Không vấp lần
  nào» (trọn Phần 1 mà không thua).

Số đo từ bot chơi trọn 100 màn đầu, với luật mua của bản 22 và nhịp của bản 23. Bot chọn thẻ ngẫu nhiên thua
khoảng 2 lần ở Phần 1 (24 lượt; cũng là con số lúc chưa có nhịp, 42 lượt), gần hết ở chương 4 và 5, chỗ dốc nhất của
đường viết sẵn, và 0,4 lần ở Phần 2. Bot vụng tay hơn thua khoảng 3 lần ở Phần 1 và 0,1 lần ở Phần 2 (10 lượt). Bot
ưu tiên các thẻ mạnh (10 lượt) thua 0,4 lần trong cả 100 màn; với nó một màn của chương 2 / 3 / 4 / 5 mất 15 / 24 /
26 / 35 giây (trung vị), và số màn qua trong dưới 8 giây là 18% / 1% / 3% / 0% (lúc chưa có nhịp, chương 3 / 4 / 5:
39% / 27% / 14%). Ở Phần 2 một màn mất trung bình 40 đến 53 giây trên đồng hồ 60 giây tuỳ lượt, trùm ngã sau 7 đến
33 giây. Một trăm màn dài khoảng 55 đến 90 phút theo đồng hồ của game. Xuất phát từ đội hình mẫu, 6 bot chơi chương 6
đến 10 không thua lần nào. (Cận dưới 0,85 của bước độ khó ở Phần 2 là do các số này: ở 1,12 bot vụng thua 1,9 lần
trong 50 màn của Phần 2.)

Bản 25, bot chơi trọn 200 màn đang có (4 lượt chọn thẻ ngẫu nhiên, 3 lượt vụng tay hơn, 3 lượt ưu tiên thẻ mạnh):
cả 10 lượt tới hết chương 20, mất 150 đến 170 phút theo đồng hồ của game. Ở màn 101 đến 200 một màn mất trung bình
45 đến 49 giây, 8 trên 10 lượt không thua lần nào và 2 lượt thua đúng 1 lần; chỉ tiêu của màn 200 nằm quanh 1e89
đến 1e97. Một lượt ưu tiên thẻ mạnh thua 12 lần ở Phần 2 (màn 51 đến 100); đo lại 10 lượt như vậy trên 100 màn đầu
thì thua 1,1 lần một lượt khi có bước chuẩn tự chỉnh và 1,7 lần khi không có, nên đó là một lượt xui chứ không phải
do luật mới. Khung 500 màn đo trên các chương giữ chỗ (lặp lại hai mươi ông trùm đang có): bot đi hết 500 màn trong
khoảng 400 phút, không thua lần nào sau màn 50.

Bản 26, bot chơi trọn 500 màn thật (2 lượt chọn thẻ ngẫu nhiên, 2 lượt vụng tay hơn, 2 lượt ưu tiên thẻ mạnh): cả 6
lượt tới hết chương 50, mất 406 đến 416 phút theo đồng hồ của game. Cả 6 lượt chỉ thua đúng 1 lần (ở màn 34), không
lần nào sau màn 50. Từ màn 51 tới màn 500, trung bình của mỗi chặng 50 màn nằm trong 44 đến 49 giây một màn, mỗi chặng
có 0 đến 8 màn phải dùng tới hiệp phụ. Chỉ tiêu ở màn 499 nằm giữa 1e224 và 1e242 (trần là 1e290); bot ưu tiên thẻ
mạnh lấy hết 100 lần của hai trong ba thẻ không giới hạn. Đây là bot: người chơi thật chưa ai đi hết 500 màn.

**Truyện tranh** (`src/73-comic.js`, nội dung ở `src/74-story-data.js`). Một trang là tối đa ba khung, mỗi lần chạm
hiện thêm một khung. Một khung là dữ liệu: một phông nền (`CM_BG`: phố, mặt sân, sở thuế, sàn chứng khoán, ngõ, cung
điện, công trường, phố biển hiệu, sòng bài, chợ tiền ảo, ngân hàng, nền phẳng có tia, bóng tối) và một danh sách thứ
cần vẽ theo thứ tự: `bi` và `ball` (quả bóng có mặt mũi, tay chân, số đeo như huy hiệu), `boss` (vẽ bằng đúng hàm vẽ
trùm trên sân), `say` / `shout` / `think` (bong bóng thoại tự xuống dòng, đuôi chỉ về người nói), `cap` / `capb` (lời
dẫn), `sfx`, `sign`, `note` (tờ giấy: lá thư, mẫu đơn), `coins`, `hoop`, `bump`, `star`, và `fn` cho thứ gì chưa có
sẵn. Mỗi khung có chữ thay thế cho trình đọc màn hình. Thêm một trang: thêm một mục vào `STORY_PAGES` (khoá `c`k:
mở chương, `b`k: gặp trùm, `o`k: hạ trùm, `tbc`k: trang «Còn tiếp» sau chương k khi truyện chưa viết xong, `end`:
trang cuối của cả truyện). Mười chương đầu vẽ tay từng trang; từ chương 11 các trang dựng theo khuôn từ dữ liệu của
chương (xem «Thêm một đợt chương»), với bốn mươi phông nền nữa, mỗi chương một cái: từ bến cảng, chợ nổi, hải đăng
trong bão, qua sân bay, hồ băng, đền vàng trong rừng, phòng máy chủ, tới mặt trăng cắm cọc phân lô, rìa hố đen và
căn phòng có tấm gương vàng. Mười ông trùm trong số đó đội mũ vẽ riêng (`HAT_MORE`).

**Sân theo chương** (`src/72-themes.js`, từ chương 11: `court()` trong `src/76-story-more.js`, ghép từ 13 hoạ tiết
`PAT`). Mười sân đầu là bảng màu kèm hoạ tiết mờ trên mặt sân: sổ kẻ dòng và con dấu, bảng
nến chứng khoán, tường gạch và đèn lồng, đá lát chéo và vương miện, bản vẽ và cần cẩu, ống đèn neon, chất bài và
vòng quay, mạch điện và đường tên lửa, vân đá và cửa két. Cốt truyện dùng sân của chương; Vô tận và Sảng khoái đổi
sân mỗi 10 màn (`themeIx`). Thêm một kiểu sân: thêm một mục vào `THEMES`.

**Thêm một đợt chương** (`src/76-story-more.js`). Từ chương 11, một chương là một lần gọi `chapter({...})`: `id` và
`name`; `court` (màu mặt sân, màu viền, các hoạ tiết); `boss` (tên, hình dáng `look`, câu lúc bước ra `in`, câu lúc
thua `out`, các chiêu); `hello` (câu của ông trùm nghe được từ cuối chương trước); `open` (năm câu của trang mở
chương); `reply` và `hint` (trang gặp trùm); `win` (trang hạ trùm). Chương cuối của một phần có thêm `home` (tấm biển)
và `next` (lời dẫn sang phần sau). Hàm đó tự thêm ông trùm vào `LV_BOSSES`, sân vào `THEMES`, tên vào `CHAPTERS` và
dựng ba trang `c`k / `b`k / `o`k; trang «Còn tiếp» tự dời về sau chương cuối cùng đang có. Việc còn lại: một phông
nền trong `CM_BG` nếu chương cần cảnh mới, một cái mũ trong `HAT_MORE` nếu ông trùm cần, thành tích `st`k cho chương
cuối mỗi phần. `STORY.chapters` tự lấy theo `CHAPTERS`, và người đã xong các chương cũ đi tiếp bằng lượt chơi được
giữ. Tăng `BUILD` (số «bản» ở cuối menu) mỗi lần phát hành.

**Menu và chơi một tay (bản 27).** Menu có một nút lớn `#bPlay` («CHƠI», vào Vô tận) và danh sách `.modes` gồm ba
nút `.mode` (Cốt truyện, Đấu Trùm, Sảng khoái), mỗi nút một dòng: tên bên trái, tình trạng bên phải. Nhãn «MỚI» của
Cốt truyện tắt khi người chơi đã bắt đầu truyện. Chơi một tay là `S.prof.one` (lưu cùng hồ sơ), đọc qua
`oneHand()`: trong `onDown` và `onKey` (`src/90-ui.js`) nó đổi «bên trái/bên phải» thành «cả hai», và các lời chỉ
dẫn nói về việc gạt đổi chữ theo. Đổi công tắc thì mọi phím và ngón tay đang giữ được coi như đã thả, để không tay
gạt nào bị kẹt ở trên. `test/input.cjs` kiểm phần này (111 điều cả thảy), `test/fit.cjs` đo thêm menu của lần mở
đầu tiên, lúc nó cao nhất.

`node test/story.cjs` kiểm 94 điều về cả phần này (trong đó một bot chơi trọn 500 màn, mất vài phút); `node test/comicshots.cjs` chụp mọi trang truyện và mọi kiểu sân
(ảnh ra `test/out-comic`).

### Late game: số mua lớn theo khay, hiệp phụ không gây dựng lại từ đầu

Hai luật của các chế độ tính giờ (Cốt truyện và Vô tận), sửa sau khi người chơi tới màn 40 báo lại rằng về sau
chỉ còn quả bóng ở ô đầu làm ra tiền và hiệp phụ gần như vô dụng. `node test/late.cjs` kiểm 22 điều về chúng.

- **Số mua mới lớn theo khay, chốt ở đầu màn** (`buyVal`, `run.buyTop`, `ECON.buyDiv`). Trước đây một lần mua luôn
  cho đúng «số gốc» của màn, trong khi sau mươi màn số to nhất trong khay đã bằng 64 đến 256 số gốc: không gì mua thêm
  còn với tới nó. Bot cho thấy khay điển hình ở màn 20 là 256, 64, 16, 8, 4, 2 (tính bằng số gốc): quả to nhất chiếm
  73% tổng ba quả được thả, và khay kín toàn số lệch nhau nên có tiền cũng không mua được gì. Nay một lần mua cho ít
  nhất 1/32 số to nhất **trong khay lúc màn bắt đầu**; thẻ «Hàng xịn» (lấy được 1 lần) đưa lên 1/16. Con số đó giữ
  nguyên suốt màn dù người chơi gộp ra số to hơn, sang màn sau mới tính lại. Số gốc (`baseVal`) vẫn là thước đo cho các
  thành tích «gộp ra số gấp 32 / 1.024 lần».
- **Khay đầy vẫn mua được** (`buyMode` 5, `swapSlot`). Khay đầy mà số mới không bằng số nào thì nó thế chỗ số
  thường nhỏ nhất đang chờ trong khay, nếu số đó nhỏ hơn nó; số bị thế được bán. Bóng đặc biệt và bóng đang trên sân
  không bao giờ bị thế.
- **Hiệp phụ** (`doRevive`, `ECON.reviveT`, `ECON.reviveKeep`). Tiền của một màn đến muộn, từ những quả bóng đã lớn
  một lúc lâu; hiệp phụ cũ bắt mọi quả bóng lớn lại từ số trong khay nên 30 giây đó là phần yếu nhất của một màn. Bot
  tới lúc còi vang thường còn thiếu khoảng 35% chỉ tiêu, và một hiệp phụ cũ chỉ làm ra 16% chỉ tiêu, cứu được 1
  trong 3 màn. Cho bóng trở lại với nửa số lúc còi vang: 22%; kéo dài lên 45 giây: 21%; cả hai: 27%, cứu được hơn
  một nửa (mỗi cách 40 đến 46 hiệp phụ của bot). Nay dùng cả hai.

Kết quả đo với bot chọn thẻ ngẫu nhiên ở Vô tận, 12 lượt mỗi luật, lần lượt cho luật gốc (mua số gốc), bản đầu của
luật mới (1/16 số to nhất đang có) và luật hiện tại: màn tới được có trung vị 21 / 24 / 23; quả to nhất chiếm 73% /
40% / 57% tổng ba quả được thả; hiệp phụ cứu được 12 trên 39 / 23 trên 44 / 25 trên 42 màn.

**Vì sao chốt ở đầu màn (bản 22).** Bản đầu của luật này đo theo số to nhất *đang có*, và «Hàng xịn» lấy được hai lần
(1/8 rồi 1/4). Như thế việc mua tự nuôi chính nó: vài lần mua gộp lên là số to nhất nhân đôi, lần mua sau liền to gấp
đôi, ngay trong một màn. Bot chọn thẻ ngẫu nhiên không lộ ra điều đó (dưới 10% số màn qua bằng một lần vào rổ), nhưng
người chơi thì báo «nhiều bàn chỉ một lần qua rổ là ăn» và đề xuất chốt số mua theo đầu màn. Bot ưu tiên các thẻ mua
(Hàng xịn, Giảm giá, Số to) xác nhận: ở Cốt truyện, màn 21 đến 50, nó qua 38 đến 44% số màn bằng một lần vào rổ, mỗi
màn mất 5 giây và mua 11 đến 32 số một màn. Riêng việc chốt theo đầu màn chưa đủ: với Hàng xịn hai lần, bốn lần mua
là thêm một số bằng số to nhất, và bot đó vẫn qua 40% số màn 31 đến 50 bằng một lần vào rổ (10 lượt). Chốt, cộng với
1/32 và Hàng xịn chỉ tới 1/16: còn 6 đến 11%, mỗi màn mất 11 đến 25 giây, mua 6 số một màn (12 lượt). Ở Vô tận, cũng
bot đó từ màn 11 trở đi không còn màn nào qua bằng một lần vào rổ (8 lượt, trung vị tới màn 23).

Việc mua yếu đi làm bot lớn chậm hơn giữa hai màn, nên bước độ khó của Cốt truyện từ màn 51 đổi theo (`STORY.flat`
từ 1,49 xuống 1,38, `STORY.gmin` từ 1,12 xuống 0,85) và đội hình mẫu được sinh lại. Đường độ khó viết sẵn của 50 màn
đầu giữ nguyên. Phần còn lại của lời phàn nàn «dễ quá» (đường đó nhẹ với người chơi giỏi) do nhịp của chương 2 đến
5 lo, từ bản 23: xem mục «Cốt truyện».

### Bàn nhiều đồ không chắn đường bóng

Ở Cốt truyện và Vô tận, bumper, heo đất và chốt mà thẻ (hay vòng lặp sau) thêm vào chỉ đứng ở nửa trên bàn, cách nhau
đủ một quả bóng; hết chỗ thì bumper mới gộp vào bumper có sẵn (`stackObj` trong `src/50-levels.js`). Cú gạt mạnh
là một cú **bổng** (`LOB` trong `src/30-physics.js`): bóng bay qua đầu mọi thứ, lướt qua món nào ăn điểm món đó.
Lý do và số đo: `node test/heat.cjs` cho bot chơi và vẽ heatmap vị trí bóng (ảnh ra `test/out-heat`). Trước khi
sửa, bàn chật chỉ còn 2 đến 17% cú gạt lên được một phần ba trên của bàn (bàn trống: 31 đến 47%); sau khi sửa
là 34 đến 66%.

Mỗi loại bóng đặc biệt có một thẻ riêng (Sét lan, Lửa lớn, Vàng ròng, Ma lì, Ngòi ngắn, Thêm anh em, Nam châm
mạnh), chỉ chia cho khay đang có loại bóng đó: xem cuối danh sách `UPS` trong `src/60-upgrades.js`.

### Gộp hai bóng đặc biệt: quả mới mang hiệu ứng của cả hai

Trước bản 24, một số trong khay chỉ có một hiệu ứng. Gộp hai bóng đặc biệt thì quả nằm yên giữ hiệu ứng của nó, còn
hiệu ứng của quả được kéo sang biến mất mà không báo gì: kéo Lửa vào Vàng ra Vàng, kéo ngược lại ra Lửa. Đếm bằng bot
trên 100 màn Cốt truyện: mỗi lượt lấy trung bình 27 thẻ bóng đặc biệt và mất 22 hiệu ứng trong số đó vì gộp (8 lượt).

Nay quả gộp mang hiệu ứng của cả hai, và cứ thế cộng thêm khi gộp tiếp, tới đủ cả bảy (`fxJoin`, `ECON.fxMax`). Loại
của một số là một chuỗi như `gold+fire`, theo thứ tự hiệu ứng đến; mọi chỗ từng hỏi «bóng này có phải bóng X» giờ
hỏi `fxHas(type, 'X')`. Hiệu ứng mà cả hai cùng có chỉ tính một lần.

- **Nhìn là biết.** Quả bóng mang nhiều hiệu ứng được tô thành từng múi, mỗi múi một màu của một hiệu ứng (`drawBall`).
  Lúc đang kéo một bóng đặc biệt lên một bóng đặc biệt khác, phía trên ngón tay hiện sẵn kết quả («= VÀNG + LỬA», hoặc
  «ĐÃ CÓ VÀNG» khi không thêm được gì). Gộp xong có dòng chữ tên quả mới, và lần đầu có một câu giải thích.
- **Bản sao của Bóng Đôi vẫn chỉ là bóng Đôi** (`ECON.fxTwin`). Đây là chỗ sức mạnh nhân lên: một bản sao của quả bóng
  bảy hiệu ứng trả tiền như một quả bảy hiệu ứng. Đo bằng bot ưu tiên thẻ bóng đặc biệt chơi 100 màn Cốt truyện, nơi
  chỉ tiêu bám theo sức người chơi nên chỉ tiêu tới được cho biết lượt chơi mạnh tới đâu: nếu bản sao mang đủ hiệu
  ứng, chỉ tiêu ở màn 99 cao hơn khoảng 25 lần so với luật cũ (14 lượt); bản sao là bóng Đôi thường thì chênh chưa
  tới 2 lần, nằm trong sai số của phép đo (8 lượt).
- **Độ khó.** Ở Vô tận, bot chọn thẻ ngẫu nhiên tới màn 24 như trước (trung vị, 12 lượt mỗi luật). Bot ưu tiên thẻ
  bóng đặc biệt tới màn 25 thay vì 21 (10 lượt): trước đây dồn thẻ vào bóng đặc biệt còn thua chọn bừa, vì gộp cứ
  làm mất hiệu ứng. Ở Cốt truyện, chỉ tiêu bám theo sức người chơi nên mạnh lên bao nhiêu thì chỉ tiêu lên bấy nhiêu:
  với cả hai luật, bot đó không có màn nào sau màn 20 qua bằng một lần vào rổ, và một màn mất khoảng 38 giây. Bot chọn
  thẻ ngẫu nhiên thua ở Phần 1 khoảng 1,1 lần mỗi truyện thay vì 2 (20 lượt), ở Phần 2 vẫn 0,2 lần.

`node test/fx.cjs` kiểm 16 điều về phần này.

### Thẻ nào lấy cũng có tác dụng

Rà lại cả 45 thẻ (lấy từng thẻ lần 1, lần 2... rồi đo đúng chỗ game dùng tới nó) thì có ba thẻ từng lấy xong mà
không được gì:

- **Mưa chốt**: ở chế độ Vô tận, chốt mới chỉ được đứng ở nửa trên bàn, hết chỗ là bị bỏ. Với một bộ thẻ thường gặp,
  thẻ thứ hai không thêm chốt nào ở 19 trong 36 bàn và tính trung bình chỉ thêm 0,8 trong 5 chốt đã hứa. Nay chốt hết
  chỗ gộp vào chốt đang đứng (`stackObj('peg')`): chốt đó chuyển màu vàng, ghi số lần tính và trả gấp bấy nhiêu lần.
- **Quà đầu màn**: số tặng cần một ô trống, mà khay thì hầu như lúc nào cũng đầy (bot chơi thử: 68 trong 70 lần đầu
  màn). Nay khay đầy thì số tặng gộp vào số bằng nó; không có thì chế độ Vô tận trả tiền bằng giá số đó, Sảng khoái dồn
  vào số nhỏ nhất (`giftTile`).
- **Thêm bumper cộng / nhân** ở Sảng khoái: bàn chật thì bumper mới bị bỏ (tới 18 trong 40 bàn khi đã lấy hết các thẻ
  thêm đồ). Nay nó gộp vào bumper có sẵn như ở chế độ Vô tận.

Các thẻ còn lại đều cộng dồn đúng như ghi. Dưới mỗi thẻ có «đang có n/tối đa», và thẻ lấy lần hai ghi luôn con số
sau khi cộng (ví dụ Bảo hiểm «trả 70% thay vì 35%»). `node test/cards.cjs` giữ việc này: mọi bản của mọi thẻ phải đổi
được thứ nó sinh ra để đổi, ở cả hai chế độ, trên mọi bàn, và mọi thẻ hiện ra ở màn chọn thẻ của các lượt ghép ngẫu
nhiên cũng vậy.

### Sảng khoái đi cùng nhịp với chế độ Vô tận

- **Mở theo hạng**: `JOY_STARS = 200` trong `src/20-core.js`; hạng đầu tiên có mốc sao lớn hơn số đó là hạng mở chế
  độ này (`joyTier`, hiện là Thần bóng, 204 sao), nên đổi bảng `TIERS` thì chữ trên menu, lời nhắc khi bấm vào ổ
  khoá và phần Luật chơi đổi theo. Không cần chơi Sảng khoái mới đủ sao: 326 trong 375 sao kiếm được ở Cốt truyện, Vô tận và Đấu
  Trùm. Kỷ lục Sảng khoái cũ vẫn còn trong hồ sơ nhưng không giữ cho chế độ mở. Đuôi `#thu-sang-khoai` mở nó cho
  riêng lần vào đó (`S.joyFree`).
- **Bắt đầu từ 1 bóng** thay vì 3. Bot chơi thử: màn 1 dài chừng 30 đến 40 giây và khay đầy trước khi hết màn.
- **Bàn thưởng và màn trùm** như ở chế độ Vô tận (`staged()`), với ba chỗ khác. Tiền của rương 1 không tiêu ngay được
  (ở đây tiền tính lại từ $0 mỗi màn) nên được giữ sang màn kế tiếp, vừa đủ mua 3 số đầu ở đó (`run.carry`,
  `joyLadderCash`). Máu trùm bằng 12 lần chỉ tiêu của màn (`LVB.jq`) chứ không theo sức khay, vì bóng ở đây lớn theo
  cấp số nhân suốt cả màn. Không có đồng hồ nên hạ trùm không được hiệp phụ, chỉ được 3 thẻ từ Hiếm trở lên.
  Số đo từ bot (18 lượt, 144 bàn thưởng): màn trùm dài khoảng 50 giây so với khoảng 40 giây của màn thường, tức hơn
  màn thường cùng lượt chừng 15%; rương 2 mở ở khoảng 65% số bàn thưởng và rương 3 ở khoảng 24% (chế độ Vô tận: 75% và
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
  người chơi về màn chọn thẻ thêm một lần nữa, ở cả chế độ Vô tận.
- `node test/joymode.cjs` kiểm 26 điều về các phần trên; việc mở theo hạng nằm trong `test/input.cjs`.

### Quả bóng to nhất, hạng và thành tích

- Mỗi lượt chơi nhớ **quả bóng to nhất** của nó qua mọi màn (`run.maxBall`; bàn thưởng không tính vì số ở đó chỉ
  để xem). Ô nhỏ bên phải thanh chỉ tiêu hiện số đó. Nền vàng của ô là quãng đường tới kỷ lục của chế độ đang chơi,
  tính theo số lần nhân mười (`ballGauge` trong `src/80-render.js`); vượt kỷ lục thì cả ô chuyển vàng. Màn tạm
  dừng và màn kết thúc ghi cùng con số đó bằng chữ.
- Kỷ lục bóng giữ riêng cho từng chế độ (`maxBall_normal`, `maxBall_joy`, `maxBall_boss` trong hồ sơ), vì số ở ba
  chế độ không cùng thang: bot chơi thử cho thấy bóng ở chế độ Vô tận lên chừng 1M ở màn 13, 1B ở màn 20, 1T ở màn
  25; Sảng khoái lên 1B ở màn 10 và 1No (1 và 30 số không) ở màn 40; còn Đấu Trùm thì sân nào cũng bắt đầu lại từ
  số nhỏ và lên tới vài chục nghìn đến vài trăm nghìn.
- Thành tích nằm trong `ACH` (`src/65-profile.js`). Loại đếm có `stat` và `goal`, tự mở khi `bump` đủ số; loại còn
  lại được `award('id')` ngay chỗ việc đó xảy ra. Nấc bóng to của từng chế độ ở `BALL_ACH`. Mốc nào cũng đặt theo
  số đo từ bot chơi cả lượt, để không có cái nào quá dễ hay không thể đạt.
- Hạng ở `TIERS`: bảy hạng cũ giữ nguyên mốc sao nên không ai bị tụt; sau Huyền thoại cứ 16 đến 19 sao một hạng,
  và hạng cao nhất cần 295 trong 361 sao.
- `node test/ranks.cjs` kiểm 68 điều về ba phần này; `node test/chipshots.cjs` chụp ô bóng to nhất ở mọi chế độ,
  màn kết thúc và hồ sơ (ảnh ra `test/out-chip`).

## Phát triển / Dev

| Đường dẫn | Việc |
|---|---|
| `index.html` | toàn bộ game trong một file; GitHub Pages phục vụ file này từ nhánh `main` |
| `src/` | mã nguồn: `shell.html`, `style.css` và các phần `NN-*.js`, ghép theo thứ tự tên |
| `src/71-story.js` … `76-story-more.js` | Cốt truyện: luật, tiến độ và số «bản» (`71`), mười kiểu sân đầu (`72`), bút vẽ truyện tranh (`73`), nội dung chương 1 đến 10 (`74`), đội hình mẫu do `test/storykit.cjs` sinh ra (`75`), chương 11 trở đi viết bằng dữ liệu: trùm, sân, phông nền, trang truyện theo khuôn (`76`) |
| `src/67-arena-data.js` | nội dung Đấu Trùm dạng dữ liệu: sân, dàn trùm, đồ, đòn của trùm, chiêu, nâng cấp |
| `build.sh` | ghép `src/` thành `dist/index.html` rồi chép ra `index.html` |
| `test/` | kịch bản Playwright: `input.cjs`, `arena.cjs`, `stages.cjs` (bàn thưởng, màn trùm, cú bổng, thẻ bóng), `ranks.cjs` (hạng, thành tích, quả bóng to nhất), `cards.cjs` (thẻ nào cũng có tác dụng), `joymode.cjs` (Sảng khoái: 1 bóng, bàn thưởng, màn trùm), `story.cjs` (Cốt truyện, truyện tranh, sân theo chương), `late.cjs` (số mua lớn theo khay, hiệp phụ) và `fx.cjs` (bóng mang nhiều hiệu ứng) kiểm thử tương tác; `storykit.cjs` sinh đội hình mẫu của Cốt truyện; `heat.cjs` vẽ heatmap bóng, `tune.cjs` cho bot chơi cả lượt để cân bằng, `autoflip.cjs` đo tay gạt tự động để lọt bao nhiêu bóng; `run.cjs sim`, `joy.cjs`, `arenasim.cjs`, `arenaroad.cjs` cho bot chơi thử để cân bằng; `feelshots.cjs` chụp một trận đấu trùm |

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
