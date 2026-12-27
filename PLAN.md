# HASHOO RUN — kế hoạch triển khai

Ngày: 2026-12-27. Nguồn chuẩn: toàn bộ `design/`; HSK_SCORING.md ưu tiên hơn mọi quy tắc score/combo cũ. Đã đọc router, game-loop, phaser-core, create-game-assets và imagegen.

## Phân tích reference

- Concept là collage bố cục: menu trên trái, gameplay trên phải, results/ranking/how-to/collection ở giữa. Không cắt collage thành màn game.
- Hashoo gốc có thân bầu tròn tím, hai ụ tai ngắn tròn, mắt oval đen, miệng nhỏ và tay chân ngắn. Explorer thêm kính xanh, balô nâu, áo H. Không chuyển thành thỏ hoặc slime.
- Menu rừng tím có chiều sâu, nhân vật trái, logo trên, nút stack phải; nút chính vàng, panel tím có bevel. Gameplay cần nền dịu để quái, đạn và HSK đọc rõ.
- HSK chính thức mặt đen, viền bạc, biểu tượng trắng; loại bỏ SCORE, coin vàng và điểm minh họa khỏi sản phẩm.
- Nguồn Hashoo hiện có nhiễu màu quanh alpha, frame chưa đăng ký. Mẫu quái tĩnh có nền/glow. Storyboard 3×2 không phải animation hoặc shot 16:9 sẵn dùng.

## Kiến trúc

Phaser **3**, TypeScript, Vite; giữ yêu cầu Phaser 3 của người dùng dù skill đề xuất mặc định Phaser mới hơn. Logical world 480×270, pixelArt true, antialias false, roundPixels true; nearest và integer scale khi vừa màn. UI live text tiếng Việt, không bake nhãn vào art.

- `game/balance.ts`: toàn bộ tốc độ, gravity, HP, cooldown, drop, boss và difficulty cap.
- `game/types.ts`, `systems/HskCollector.ts`, `Storage.ts`: luật thuần độc lập Phaser để test.
- Boot: tải asset đã kiểm định, progress thực, retry rõ; AssetPreview: xem từng frame 1×/3×, animation, nền kiểm alpha, baseline.
- Menu, Intro, Play, HUD, Pause, Result, Leaderboard, HowTo, Settings; Collection và Guardian sau khi core loop ổn.
- Entity Hashoo, Enemy, Guardian tách hitbox khỏi art/VFX. InputController gộp keyboard và nhiều pointer; clear khi blur/pause/shutdown.
- Spawner dùng pattern có seed và khoảng cách đã chứng minh vượt được; Combat quản lý projectile pool, damage và idempotency.
- Audio chỉ tải file có provenance; chưa có file thì giữ im lặng và không đưa nút âm thanh vô tác dụng.

## Vật lý và chiến đấu

World cuộn, Hashoo gần x=100; ground và ba lớp parallax 1 / .6 / .35 / .15. Gravity 600 px/s², jump -265 px/s; speed 105–220 px/s. Fixed step 1/60 với giới hạn catch-up; render tách khỏi simulation. Jump buffer 100ms, coyote 80ms; không double jump. Đỉnh nhảy lý thuyết 58.52px, thời gian bay 0.883s trên cùng cao độ. Pattern phải dành thời gian phản ứng và hồi phục ngoài quãng bay.

3 HP, invulnerability 1s, duck hitbox thấp nhưng vẫn chạm vật cản đất. Z giữ bắn mỗi 350ms, damage 1. X khi đủ 100 energy tiêu đúng 100, damage 5/mục tiêu/lần cast, tối đa 1s; cho phép nhảy và cast đồng thời. Kill thường +10 energy, elite +20; crystal +8, cap 100. Combo chỉ thống kê, không nhân HSK.

## HSK và lưu trữ

Mỗi pickup vật lý +1, chống trùng bằng runId + coinId. Distance/kill/boss/combo không cộng HSK trực tiếp. Kill thường/elite/boss sinh 3/8/25 coin rơi nhặt được, bỏ lỡ không tính. Mỗi run bắt đầu 0; cutscene không cộng HSK.

Record schemaVersion 2: id, nickname, hskCollected, distance, kills, bossKills, maxCombo, completedAt, gameVersion. Chỉ lưu completed run một lần. Rank HSK giảm, hòa ưu tiên timestamp sớm; hôm nay/tuần/toàn thời gian dùng timezone local và ghi rõ. Không migrate score v1 thành HSK; giữ bản cũ riêng. Validate NaN/âm/schema, nickname giới hạn; storage denied/corrupt có fallback và thông báo. Không fake online hoặc người chơi.

## Asset và điều kiện triển khai

Có: ảnh tham chiếu, source art, MP4 animatic, 62 PNG ứng viên MVP đúng đường dẫn và 6 layer intro riêng. Chi tiết nằm trong `ASSET_AUDIT.md` và `assets/review/MVP_ASSET_QA.md`. Có thể bắt đầu tích hợp vertical slice để duyệt animation, nền cuộn và hitbox trong Phaser.

Tạo riêng từng asset theo ASSET_PROMPTS.md, giữ source và prompt/provenance. Bắt đầu sheet Hashoo run; chỉ mở rộng khi identity/grid/alpha/baseline/animation đạt. Không dùng ảnh 3D, cắt concept, duplicate frame để giả animation hoặc hình khối làm final art. Nếu công cụ tạo ảnh không hoạt động hoặc thiếu asset quan trọng không thể khắc phục, dừng tại gate và hỏi người dùng đúng phần cần bổ sung.

## Mốc và nghiệm thu

1. **Phân tích/audit:** kế hoạch, danh sách asset, visual checklist, công cụ thiếu; chưa đánh dấu asset ready.
2. **Pipeline/slice:** preview asset → rừng + Hashoo run/jump/duck/cast + mushroom/slime + HSK + HP/energy. Test pickup trùng, kill không nhặt, distance không cộng, reset và fairness 100 pattern. Chỉ dùng harness nếu ghi rõ thử cơ chế.
3. **Luồng đầy đủ:** menu → intro lần đầu 24s/6 shot, Skip ngay và introSeen local → play/pause/results/local leaderboard/how-to/settings. Replay bỏ intro; menu xem lại. Intro có plane/propeller/cloud/storm/HSK/Hashoo chuyển động riêng, subtitle live.
4. **Mở rộng:** void-eye, boss telegraph/slam/projectile/reward pickup; collection chỉ skin thật và khóa trung thực; biome sau core ổn.
5. **QA:** npm build/test, dev server và browser thực; desktop 1280×720, 1920×1080, mobile 844×390 và 390×844. Chụp menu/play/pause/results/ranking/how-to/settings/collection; kiểm Vietnamese clipping, pixel blur, hitbox, multitouch, blur/pause/restart, empty/corrupt storage. Đo FPS/objects 10 phút nếu môi trường cho phép. Ghi pass/fail/not-run theo bằng chứng.

## Visual checklist

- [ ] Identity Hashoo, kính/balô và silhouette đúng ở 1×.
- [ ] Từng sheet đúng grid, alpha sạch, baseline y=58 (Guardian y=120), anchor và palette nhất quán.
- [ ] Animation xem từng frame và chạy liên tục 1×/3×; không lặp pose để giả đủ frame.
- [ ] Nền tile/parallax nối liền, decor không trùng hazard; không kéo giãn art.
- [ ] HUD HSK bạc–đen giữa trên, tim/năng lượng trái, distance/pause phải.
- [ ] Menu/UI live text, nút có tác dụng, focus/pressed, touch không che chiến đấu.
- [ ] Tất cả screenshot đối chiếu concept riêng; provenance đầy đủ.

## Phụ thuộc chưa xác minh

Đã xác minh Phaser 3.90.0, TypeScript, Vite, sharp và Edge headless qua Playwright. Build preview, test HSK và kiểm tra file MVP đã pass theo `STATUS.md`. Các mục còn mở gồm duyệt asset trong scene, hoàn thiện intro ghép layer, gameplay và 37 asset ngoài phạm vi MVP.
