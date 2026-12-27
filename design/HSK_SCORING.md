# HSK collector rules — thay thế hệ thống score cũ

**Giải hành trình sáu màn.** Xếp hạng local dùng cùng tuyến và chuỗi ngẫu nhiên cho đòn boss và lần thử rơi máu. Mỗi boss rơi 25 đồng. Mỗi đồng chỉ cộng khi chạm. Mang tổng HSK qua các cổng và ghi một bản ghi khi hết HP hoặc hoàn thành màn cuối. Dùng `gameVersion: "campaign-six-2"` để lọc giải hiện hành trên schema v2. Lượt cũ vẫn được lưu trên thiết bị. Chơi tự do có bố cục thay đổi theo lượt, hỗ trợ chọn từng màn hoặc đấu riêng và không ghi bảng xếp hạng.
**HSK là điểm collectible mô phỏng trong game**, không phải token thật, không quy đổi tiền, không có giao dịch ví ở MVP.

## Điểm duy nhất
- Mỗi đồng HSK được chạm/nhặt: +1 HSK (nhóm coin có thể biểu diễn tổng N đồng, ghi rõ count nếu cần).
- Đi 1m không cộng HSK. Distance chỉ thống kê/quyết định độ khó/biome/boss.
- Tiêu diệt quái thường tạo 3 collectible HSK, elite 8, boss 25 (giá trị gợi ý, cân bằng sau playtest). **Không cộng HSK trực tiếp vì kill.** Coin rơi vào đường có thể nhặt, despawn khi ra màn hình. HSK bỏ lỡ không tính.
- Combo chỉ là thống kê và phản hồi chiến đấu; không nhân HSK để tránh sinh coin ảo. Combo có thể dùng cho unlock phụ về sau.
- Crystal tím tăng năng lượng, vẫn khác HSK; heart hồi máu và shield như cũ.
- HSK nhận trong game không cộng dồn giữa các run vào bảng xếp hạng; mỗi run bắt đầu 0. Best = lượt thu hồi nhiều nhất. Có thể lưu tổng HSK tích lũy local như stat phụ, không dùng rank.

## UI
HUD top center: icon HSK bạc đen, số lớn 0000, label HSK. Không hiện SCORE. Pickup: +1 HSK hoặc +N HSK đúng coin được nhặt. Kết quả: “HSK thu hồi”, “Kỷ lục HSK mới” nếu có, distance/kills/boss/combo phía dưới. Leaderboard label “HSK” và điểm là số HSK của từng run; không hiển thị USD, tiền tệ hay fake token balance. Tiêu đề kiểu “Bảng xếp hạng HSK”. Khu vực menu có best HSK local nếu đã chơi thật.

## Persistence
Run record v2: id, nickname, hskCollected, distance, kills, bossKills, maxCombo, completedAt, gameVersion, schemaVersion:2.
Chỉ lưu completed run một lần, xếp giảm dần hskCollected, nếu bằng nhau ưu tiên run đạt trước; tab hôm nay/tuần này/all time. Không chuyển score cũ (điểm quãng đường, kill bonus) thành HSK. Giữ bản lưu cũ riêng nếu đã có người chơi, không đưa vào leaderboard HSK.
Sử dụng event id của coin + runId để tránh nhặt lặp; khi restart reset pool và số HSK. Màn local label rõ. Online/bảng pool thưởng là giai đoạn riêng có xác thực và kiểm tra server.

## Test cases
- Chạy 100m không nhặt HSK → 0 HSK.
- Nhặt 5 coin → 5 HSK. Hai overlap cùng coin vẫn +1.
- Giết quái drop 3 coin nhưng không nhặt → không cộng. Nhặt 2 coin → +2.
- Giết boss drop 25 coin; nhặt đủ 25 → +25, không thêm điểm boss.
- Nhặt 3 crystal → năng lượng tăng, HSK không đổi.
- Game over, restart, reload: run cũ lưu đúng một lần; run mới bắt đầu 0, best/ranking đúng.
- Không giả định HSK là tài sản crypto thật. Không fake các score cũ hoặc dữ liệu người chơi.
