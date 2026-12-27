# Acceptance tests / QA

## Thiết lập kỹ thuật
- [ ] npm install/build thành công; không TypeScript errors hoặc missing assets; không phụ thuộc endpoint trả phí.
- [ ] npm run dev mở được local, không lỗi nghiêm trọng trong console.
- [ ] Mở ở desktop 1280×720 / 1920×1080, mobile landscape 844×390 và portrait 390×844.
- [ ] Asset manifest match path và dimensions, animation preview chạy đúng frame order, không nền trắng/viền bẩn/pixel blur.
- [ ] Screenshot menu, gameplay, pause, result, leaderboard, hướng dẫn, collection/settings có đối chiếu riêng với concept.

## Gameplay
- [ ] Nhân vật chạy tự động, nhảy/cúi/chưởng/ultimate đúng phím; hỗ trợ touch multi-input.
- [ ] Chưởng trúng từng quái đúng một lần; projectile được thu hồi khỏi pool, không rò entity.
- [ ] Khi trúng đòn mất đúng một tim; hiệu ứng bất tử 1s; 0 tim game over đúng một lần.
- [ ] Có thể vừa nhảy vừa chưởng, thả nút thì thôi bắn; cancel input khi focus mất.
- [ ] Ultimate khóa khi energy < 100; khi đủ, chỉ tiêu đúng 100, mỗi mục tiêu chỉ nhận damage một lần trong cast.
- [ ] Cúi có hitbox thấp, không chui xuyên vật cản mặt đất; không collision với decor.
- [ ] 100 pattern spawn kiểm tra được đường vượt qua với jump equation và speed range; không hazard không thể tránh.
- [ ] Boss HP, telegraph, thắng boss, tiếp tục cuộn & cộng điểm một lần.
- [ ] Pause/resume, mất focus, restart đều đồng bộ physics, timer và âm thanh.
- [ ] Chạy liên tục 10 phút trên test device nếu có; ghi FPS thực, mục tiêu 60fps desktop phổ thông, không tích lũy object.
- [ ] Test ở frame rates khác nhau, không tăng tốc vật lý hay score bất thường.

## Điểm và dữ liệu
- [ ] HSK chỉ cộng khi nhặt, distance/kill/combo không cộng trực tiếp; drop và test cụ thể theo HSK_SCORING.md.
- [ ] Kết quả đúng từ lượt vừa chơi; game over không lưu trùng; restart sạch.
- [ ] Xếp hạng local sắp HSK giảm dần, tie theo timestamp, đúng period.
- [ ] Reload còn records/settings; dữ liệu corrupt/storage denied có fallback.
- [ ] Không score/name minh họa trong bản thật, không khẳng định online khi chưa có backend.
- [ ] Test empty state, nickname quá dài, số âm/NaN, nhiều lượt chơi.

## Giao diện & đồ họa
- [ ] Hashoo là nhân vật tím gốc: hai ụ tai tròn, mắt oval, kính explorer như concept. Không generic slime, SVG blobs, ảnh mascot tĩnh di chuyển.
- [ ] Các monster pixel art riêng biệt, có frame/telegraph. Boss lớn và nổi bật.
- [ ] Menu, HUD, results, ranking, how-to, settings đều có navigation hoạt động; collection không có fake skin/nút chết.
- [ ] Text không clipping, tiếng Việt đủ dấu, số điểm lớn vẫn vừa panel, không che gameplay.
- [ ] Nhạc/SFX chỉ bật khi có file và user interaction theo chính sách trình duyệt; mute/reduced motion hoạt động.
- [ ] Kiểm tra license/provenance của ảnh, âm thanh, font; dùng tài nguyên gốc hoặc hợp lệ.

## Báo cáo cuối
Ghi vào STATUS.md: ngày kiểm tra, môi trường, tests pass/fail/not-run, đường dẫn screenshot, tính năng đã chạy được, thiếu sót art/audio/backend, lệnh chạy thật. Không đánh dấu pass chỉ vì đã viết code.

## Intro
- [ ] Intro 6 shot, 24s, Bỏ qua hoạt động ngay, subtitle đúng.
- [ ] Hashoo và HSK nhận diện đúng, plane hạ cánh khẩn cấp, chuyển cảnh vào gameplay ổn.
- [ ] Replay không ép xem lại intro; menu có Xem lại câu chuyện; không tăng HSK từ intro.
- [ ] Không hiển thị SCORE/coin vàng trong HUD/result/ranking; thử nhặt coin, kill mà không nhặt, boss drop, reload.
