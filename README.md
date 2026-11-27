# Pinball Tỷ Phú

**▶️ Chơi ngay / Play now: https://techeese.github.io/Pinball-ty-phu/**

Pinball lai gộp số. Thả những quả bóng mang số, cho nảy vào bumper để số lớn lên, úp rổ để đổi
số thành tiền, rồi mua thêm bóng và gộp hai số giống nhau. Chơi trên trình duyệt của điện thoại
hoặc máy tính, không cần cài gì.

A pinball × number-merge game for the browser (Vietnamese UI). Balls carry numbers, bumpers grow
them, the hoop banks them as money; buy more balls and merge equal numbers.

## Hai chế độ / Two modes

- **Chơi**: mỗi màn 60 giây, 3 bóng cùng lúc, tự tay gạt. Đủ chỉ tiêu thì qua màn và chọn 1 trong
  3 nâng cấp.
- **Sảng khoái**: bóng không rơi, tay gạt tự đánh, không tính giờ. Mở khi bạn tới màn 5 ở chế độ
  Chơi.

## Có gì trong game

- Nâng cấp, bóng đặc biệt và đồ chơi trên sân; mỗi màn một cách bày bàn khác.
- 45 thành tích, 7 hạng từ Tập sự tới Huyền thoại, bảng kỷ lục. Tất cả lưu ngay trên máy người chơi.
- Mỗi cú nảy phát một nốt nhạc: 58 bài dân ca và nhạc cổ điển đã thuộc về công chúng, mở dần theo
  số cú nảy ở chế độ Chơi. Tắt được trong Cài đặt.
- Chỉ dẫn ngay lúc chơi cho việc mua bóng, gộp số và bán số.
- Hình vẽ bằng Canvas, âm thanh tổng hợp bằng WebAudio: không có file ảnh hay file âm thanh nào.

## Phát triển / Dev

| Đường dẫn | Việc |
|---|---|
| `index.html` | toàn bộ game trong một file; GitHub Pages phục vụ file này từ nhánh `main` |
| `src/` | mã nguồn: `shell.html`, `style.css` và các phần `NN-*.js`, ghép theo thứ tự tên |
| `build.sh` | ghép `src/` thành `dist/index.html` rồi chép ra `index.html` |
| `test/` | kịch bản Playwright: `input.cjs` kiểm thử tương tác, `run.cjs sim` và `joy.cjs` cho bot chơi thử để cân bằng |

```bash
./build.sh                                   # cần bash, node và python3
cd test && npm install && npm install playwright
node input.cjs                               # các kịch bản dùng Chrome ở /usr/bin/google-chrome
```

Sửa gì trong `src/` thì chạy lại `./build.sh` rồi commit cả `index.html`.
Thêm `#dev` vào cuối địa chỉ trang để có `window.__pb`, cửa cho các kịch bản kiểm thử.
