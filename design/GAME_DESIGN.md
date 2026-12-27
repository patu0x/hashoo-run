# Game design — Hashoo Run: The Lost HSK
**Version**: v0.2 (MVP target, cân bằng khi playtest)

## Hướng thử nghiệm sau vertical slice

**Tín hiệu trước đòn.** HUD boss chỉ hiện tên và thanh HP. Dùng tư thế và ánh sáng trên boss để phân biệt đòn, dấu tia nhỏ trên mặt đất cho đá hoặc lửa trồi và tiếng lấy đà chung khi có âm thanh. Thời điểm ra đòn và cửa sổ phản công vẫn theo thông số từng chiêu.

**Hành trình sáu màn hiện hành.** Rừng cổ → Tàn tích Hoàng hôn → Hang Pha Lê → Đầm Sương → Lò Rèn Tro → Đài Thiên Văn. Ba boss chặn cổng ở màn 3, 5 và 6. Độ khó của quái thường tăng đến màn 3. Chơi tự do có thể chọn từng màn, đấu riêng với từng boss hoặc đi cả hành trình. Qua cổng giữ nguyên HP, HSK và năng lượng. Luật lưu điểm hiện hành nằm trong [HSK_SCORING.md](HSK_SCORING.md).

**Giáp Lửa và Giám Tinh.** Ba cột lửa của Giáp Lửa báo trước 1,28 giây. Hai vùng trúng liền kề cách nhau đủ để Hashoo đứng giữa. Sau đòn, giáp hở 2,3 giây. Giám Tinh dùng Song tuyến, đạn cao đi trước và sóng đất theo sau 0,53 giây. Mỗi boss rơi 25 HSK vật lý sau khi bị hạ. Các đoạn về hành trình ba màn bên dưới mô tả bản thử trước.

**Guardian và HP.** Hashoo có 100 HP. Nấm, slime và Void Eye có sát thương cơ sở 12, 17 và 16. Qua mỗi màn, quái tăng 5 HP, 3 sát thương và rút 0,04 giây báo đòn. Khe các màn sau rộng 96 px, rơi trừ 35 HP. Qua cổng giữ nguyên HP. Mỗi quái bị hạ có 18% cơ hội rơi một vật phẩm hồi 20 HP. Đánh gần gây 18, chưởng 26, tuyệt chiêu 64. Guardian có 280 HP và giảm 75% sát thương khi đóng giáp. Boss chọn ngẫu nhiên giữa sóng đất (26), tinh thể bay ngang (22), đấm cận chiến (32) và đá trồi ở vị trí đã đánh dấu (28). Một đòn có thể lặp hai lần liên tiếp. Thời gian báo đòn phụ thuộc từng chiêu, sau đó hở giáp 1,72 giây. Cổng mở sau khi boss bị hạ và 25 HSK rơi trên đường ra.

**Quy tắc hiện hành cho hành trình ba màn.** Rừng cổ → Tàn tích Hoàng hôn → Hang Pha Lê, tổng HSK và năng lượng đi theo lượt. Chế độ Xếp hạng dùng một tuyến cố định chung, chế độ tự do sinh bố cục mới ngoài bảng. Quái thường luôn rơi 3 HSK, cứ hai quái bị hạ rơi một viên năng lượng. Đánh gần trúng quái cộng 4, nhặt viên cộng 25, X tiêu 25 và C tiêu 100 trên cùng thanh. Những ghi chú về lượt chưởng hoặc seed hiển thị trong phần thử nghiệm cũ đã được thay thế.

Đoạn rừng thử dùng điều khiển trái/phải và kết thúc ở cổng pha lê. Ưu tiên đánh gần, tầm đòn 64 px logic. Chưởng có tối đa ba lượt và bắt đầu ở 0. Quái bị hạ có 45% cơ hội rơi một viên năng lượng, với một viên bảo đảm ở quái thứ ba nếu hai quái trước không rơi. Nhặt một viên nạp một lượt chưởng, còn tuyệt chiêu dùng thanh năng lượng riêng. Luật HSK vẫn theo HSK_SCORING.md. Các mục về tự chạy, chưởng không giới hạn và endless bên dưới ghi lại thiết kế trước khi thử hướng này.

Bốn khe yêu cầu nhảy. Bục gỗ và đá chia tuyến đất với tuyến cao, nơi có thêm HSK. Khi rơi, Hashoo mất một tim và quay lại mốc an toàn đã đi qua. Nấm đi tuần, slime nhún rồi lao, Void Eye đổi hướng trên tuyến bay. Mặt đất hoặc sàn của bục xác định vị trí chân quái. Sprite và hitbox có điểm neo riêng. Mỗi lượt hoàn tất giữ nguyên tên người chơi. Mỗi tab xếp hạng hiển thị lượt tốt nhất của từng tên trong khoảng đã chọn.

Đoạn hướng dẫn cố định mở đầu chặng. Ba đoạn phía sau chọn theo seed từ bốn mẫu không lặp trong cùng lượt. Mỗi mẫu có một khe 64 hoặc 96 px, tuyến dưới đi được, ba bục nối tuyến cao, bảy HSK đặt sẵn, một tim, một quái mặt đất và một quái bay. Thứ tự mẫu thay đổi nhưng ngân sách này giữ nguyên giữa các seed. Thử lại cùng mã dựng lại bố cục và chuỗi rơi đồ theo thứ tự hạ quái.

## 1. Ý tưởng
Hashoo bị lạc trong khu rừng cổ sau vụ máy bay hạ cánh khẩn cấp và thất lạc rương HSK. Nhân vật tự chạy qua rừng, di tích và hang pha lê để thu hồi HSK; vượt vật cản, bắn chưởng tím, đánh quái và Guardian. Mục tiêu phá kỷ lục HSK thu hồi mỗi lượt. Đọc INTRO_STORY.md và HSK_SCORING.md — hai file này là nguồn quy tắc mới nhất. HSK là collectible mô phỏng; không blockchain, ví, tài khoản hoặc phần thưởng tiền ở MVP.

## 2. Core loop
Menu → Chơi ngay → Intro (lần đầu, skip được) → chạy & chiến đấu, nhặt HSK → mất hết 3 tim → kết quả → lưu số HSK thật trong game → chơi lại hoặc xem xếp hạng.
Game tạm dừng khi mở Pause hoặc trình duyệt mất focus. Rematch phải reset toàn bộ trạng thái lượt chơi, không mất kỷ lục HSK/settings.

## 3. Điều khiển
| Hành động | PC | Mobile |
|---|---|---|
| Nhảy | Space / ↑ | nút nhảy |
| Cúi/né | ↓ giữ, nhả để đứng | giữ nút cúi |
| Chưởng | Z, giữ để bắn theo cooldown | nút chưởng |
| Tuyệt chiêu | X khi đầy năng lượng | nút kỹ năng |
| Tạm dừng | Esc | nút pause |

Cho phép nhảy và bắn đồng thời. Không nhảy trên không lần hai ở MVP. Nút touch hỗ trợ multitouch, không scroll trang khi chơi. Đảm bảo thả nút khi focus mất. Không tự động bắn mặc định.

## 4. Vật lý và độ khó
Giá trị khởi tạo để thử nghiệm trong config, không phải thông số cố định:
- Canvas nội bộ 480×270 pixel (16:9), game world cuộn ngang, nhân vật ở khoảng 18–23% chiều ngang.
- Tốc độ cuộn 105 px/s khởi đầu, tăng từ từ tối đa 220 px/s; gravity 600 px/s², jump velocity -265 px/s. Dùng delta/fixed step phù hợp, không gắn tốc độ với FPS.
- Coyote time 80 ms, jump buffer 100 ms. Điều chỉnh hitbox nhỏ hơn silhouette. Hiệu ứng và animation không thay đổi hitbox ngoài trạng thái crouch.
- Spawn theo mẫu đã kiểm thử. Khoảng cách tối thiểu dựa trên tốc độ & quỹ đạo nhảy; đừng đặt hai yêu cầu không thể thực hiện đồng thời. Cảnh báo cho quái lao/đạn.
- Bản đồ loop liền mạch, không nhìn thấy seam. Từng biome có palette riêng nhưng lối đi tương phản rõ.
- Chạm quái/vật nguy hiểm mất 1 tim, bất tử tạm thời 1000 ms; không gây mất nhiều tim vì cùng một contact. Nền tối, decor không phải hitbox.

## 5. Chiến đấu
3 tim, thanh năng lượng 0–100.
- Chưởng thường: cooldown 350 ms, damage 1 đơn vị; đạn bay phải, có muzzle flash, trail và impact. Không tiêu năng lượng. Không bắn xuyên nhiều quái trừ khi có tuyệt chiêu.
- Tiêu diệt quái +10 năng lượng (elite +20); nhặt pha lê +8; cap 100.
- X kích hoạt khi đầy: hao 100 năng lượng, xuyên quái tối đa 1.0s, damage 5 mỗi mục tiêu một lần; không khóa người chơi đứng yên quá lâu. Không tự nạp vô hạn.
- Hiển thị damage, sprite hit flash ngắn, particle pixel, shake nhẹ (có setting reduced motion).
- Combo tăng khi tiêu diệt quái liên tiếp trong 3 giây, reset khi trúng đòn/hết thời gian; hệ số thưởng tối đa ×3.

## 6. Quái & boss
| ID | Hành vi | Máu gợi ý | Độ ưu tiên |
|---|---|---:|---|
| mushroom | Nấm đỏ mặt đất, di chuyển chậm | 1 | MVP |
| slime | Slime xanh nảy, dễ đọc quỹ đạo | 1 | MVP |
| void-eye | Quái dơi một mắt, bay thấp/cao, đạn có cảnh báo | 2 | MVP |
| imp | Tiểu quỷ tím có sừng, lao sau telegraph | 3 | mở rộng |
| crystal-golem | Golem tím nhiều máu, đánh chậm | 5 | mở rộng |
| ancient-guardian | Boss đá pha lê, tay nặng, phát sáng mắt | 20 | MVP sau slice |

Boss gặp theo mốc quãng đường (gợi ý 1000m và mỗi 1000m tiếp). Tạm ngừng spawn quái thường, giảm tốc cuộn, boss đứng bên phải và có thanh máu. Các đòn phóng tinh thể/đập tạo shockwave có cảnh báo rõ; luôn để khoảng trống né. Thắng boss tiếp tục chạy, rơi nhóm HSK để người chơi nhặt và mở khóa skin theo tiến trình. Nếu chưa đủ asset, làm slice không boss trước rồi bổ sung boss; không tuyên bố bản cuối đã đủ.

## 7. Thu hồi HSK (thay cho hệ thống điểm cũ)
- Mỗi HSK được nhặt = +1. Quãng đường chỉ là thống kê, không cộng điểm.
- Quái thường / elite / boss thả lần lượt 3 / 8 / 25 collectible HSK khi bị đánh bại; chỉ ghi nhận những đồng thật sự được nhặt.
- Combo là phản hồi/stat, không nhân HSK. Crystal tăng năng lượng, heart hồi tối đa 3 tim, shield hấp thụ một đòn.
- HSK là collectible mô phỏng trong game, không phải tài sản on-chain. Chi tiết và schema lưu trữ đọc HSK_SCORING.md.

## 8. Hệ thống màn hình
- Boot / Loading: tải asset có tiến độ thực, lỗi tải và nút thử lại.
- Main Menu: Hashoo explorer đứng trên bục rừng, logo riêng, Chơi ngay, Xếp hạng, Hướng dẫn, Bộ sưu tập, settings, âm thanh.
- Intro: 6 cảnh trong 24 giây, có Bỏ qua; xem INTRO_STORY.md.
- Gameplay: HUD 3 tim, năng lượng, biểu tượng và số HSK thu hồi, distance, pause; boss HP khi cần, combo/damage text gọn.
- Pause: Tiếp tục, Chơi lại (xác nhận), Về menu (xác nhận), âm thanh.
- Results: HSK thu hồi, kỷ lục HSK mới nếu thật, distance, kills, boss, combo max; Chơi lại, Về menu, Xếp hạng, chia sẻ thành tích nếu API chia sẻ/copy có sẵn.
- Leaderboard: Toàn thời gian, Tuần này, Hôm nay. MVP là **Kỷ lục trên thiết bị này**, từ các lượt hoàn tất. Hiển thị empty state trung thực. Có thể nhập nickname local, lọc theo thời gian, sắp giảm dần theo HSK thu hồi, nếu hòa ưu tiên lượt đạt trước. Tránh chèn điểm mẫu. Không dùng avatar/username của người thật.
- How to Play: minh họa động nhỏ theo sprite và phím/nút thật; chưởng và tuyệt chiêu.
- Collection: explorer mặc định, skin Noel/pháp sư/phi hành gia/vương miện là mục mở rộng; card khóa rõ, tiêu chí unlock ghi trước, không có mua bán/tiền thật. Nếu chỉ có skin mặc định, hiển thị các mục chưa ra mắt đúng sự thật, không tạo nút giả.
- Settings: music, SFX, reduced motion, điều khiển; lưu local. Nếu chưa có audio, ẩn tùy chọn không có tác dụng.

## 9. Lưu dữ liệu & xếp hạng online
MVP dùng LocalStorage (schema version, best HSK, completed runs, unlocked skins, settings). Run record: id, nickname, hskCollected, distance, kills, bossKills, maxCombo, completedAt ISO, gameVersion, schemaVersion:2. Handle storage denied/corrupt gracefully. Giới hạn dữ liệu cục bộ hợp lý. Chỉ lưu run hoàn tất một lần.
Online phase sau: frontend gọi backend riêng, xác thực danh tính, HSK count validation/replay checks, rate limits, name sanitization, pagination, period UTC hoặc công bố rõ timezone. Không tin HSK count API gửi từ client. Supabase chỉ thêm khi được chấp thuận và có cấu hình thật; không đưa secret vào client. Local và global phải phân biệt rõ.

## 10. Giai đoạn xây dựng
A: asset audit, sprite preview; B: vertical slice chạy/nhảy/bắn và 2 loại quái; C: menu/pause/results/ranking/how-to/settings; D: biome, boss, collection; E: visual polish, performance/QA và deploy local build. Tất cả thông số trên là đề xuất ban đầu, điều chỉnh trong playtest nếu cần.
