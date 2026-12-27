# HUD boss và tích hợp âm thanh — 27/12/2026

- HUD của ba boss chỉ hiện tên và máu. Đã bỏ tên chiêu, hướng dẫn né, đồng hồ đếm ngược và dải vùng báo đòn lớn. Boss đổi tư thế và ánh sáng khi lấy đà, chỉ còn tia nhỏ trên đất ở các vị trí sắp trồi đá hoặc lửa. Điểm HSK và sát thương giữ nguyên theo luật hiện hành.
- Đã nối trình phát Web Audio vào menu, intro, gameplay và trận boss, cùng các sự kiện nhảy, vung đòn, trúng đòn, nhặt đồ, chưởng, tuyệt chiêu và báo lấy đà. Tùy chỉnh âm lượng nhạc, hiệu ứng và tắt tiếng chỉ hiện sau khi có WAV trong dự án.
- Sound đã tạo các bản âm thanh nguồn. Phiên Codex này thiếu công cụ tải tệp Sound về workspace nên các WAV vẫn thiếu và bản build hiện im lặng. Chưa kiểm âm lượng hay độ liền mạch của vòng nhạc. [Danh sách tệp](assets/audio/README.md).
- Build và 27 test logic đạt. Edge thử lại cả ba trận đấu riêng với HUD rút gọn, mỗi trận hạ boss và nhặt đủ 25 HSK. Ca kiểm tra hiệu ứng đánh gần ở Lò Rèn cũng đạt. [Báo cáo](artifacts/six-chapters/report.json).

# Khung hình và điều khiển mobile — 27/12/2026

- Sửa vệt chém và hiệu ứng va chạm ở Lò Rèn Tro. Sprite hiệu ứng tự hết hạn ngay cả khi hoạt ảnh bị ngắt. Tạm dừng và chuyển màn dọn các hiệu ứng đang hiện. Bài kiểm tra Edge đã tái hiện vệt bị giữ khi tạm dừng và kiểm tra lại bằng phím thật. [Sau đòn đánh](artifacts/combat-effects/forge-after.png).
- Tách tán hoa và di tích từ lớp gần của Rừng cổ. Tán bám mép trên, phần di tích bám cao độ mặt đất và cả hai cuộn ngang. Gợi ý gameplay chỉ hiện khi cả dòng nằm trong khung. Thông báo HSK nhặt liên tiếp gộp số đồng thực sự thu hồi vào một dòng.
- Mobile ngang dùng toàn vùng hiển thị. Camera mở rộng theo chiều ngang và giữ cao độ cùng tỷ lệ sprite. Khung desktop giữ 16:9 theo chiều rộng hoặc chiều cao khả dụng. Điện thoại dựng dọc thấy yêu cầu xoay ngang. Khi xoay dọc giữa lượt, game tạm dừng. Nút toàn màn hình gốc hiện khi trình duyệt hỗ trợ API.
- Nút cảm ứng bán trong suốt và hiện trạng thái giữ. Tay trái điều khiển di chuyển và cúi. Tay phải điều khiển đánh, nhảy và chiêu. Hỗ trợ hai ngón đồng thời và chuyển nút khi trượt trong cùng cụm.
- 27 test logic đạt và build thành công. Edge mô phỏng 844×390 đã lấp khung ở cả sáu màn, trượt đổi hướng và vượt khe bằng hai ngón với 100 HP. Đã thử mở và thoát toàn màn hình, cùng màn nhắc xoay và tạm dừng ở 390×844. Chưa thử thao tác trên điện thoại thật. [Ảnh và báo cáo](artifacts/mobile-layout/report.json).

# Giao diện và intro — 27/12/2026

- Menu dùng nền rừng riêng, hoạt ảnh đứng của Hashoo, nút Xếp hạng vàng, chọn màn tự do, bảng xếp hạng local, hướng dẫn, bộ sưu tập trang phục hiện dùng và cài đặt giảm chuyển động. HUD đặt HP và năng lượng cạnh avatar, HSK ở giữa, quãng đường và tạm dừng bên phải. Cảnh báo đòn nằm cùng thanh máu boss. Màn kết quả dùng HSK làm số chính và hiện riêng quãng đường, quái, boss và combo.
- Intro có sáu cảnh, mỗi cảnh 4 giây. Cánh quạt, mây, bão, HSK rơi, camera và bước chạy của Hashoo dùng các lớp ảnh riêng. Lần đầu vào Xếp hạng xem intro, Bỏ qua bắt đầu với 0 HSK, các lượt kế tiếp vào game trực tiếp. Xem lại câu chuyện đưa người chơi về menu khi hết intro.
- Đã đối chiếu ảnh menu, HUD boss, kết quả và các cảnh intro trên Edge ở 1280×720. Bản mô phỏng điện thoại ngang 844×390 vào được Chơi tự do bằng cảm ứng và hiện đủ cụm điều khiển. [Ảnh và báo cáo](artifacts/interface/report.json).
- Build thành công với cảnh báo kích thước gói Phaser. 27 bài kiểm tra logic đạt và 74/74 file asset MVP qua kiểm tra kích thước. Intro hiện chưa ghép âm thanh, hình ảnh kết hợp storyboard và các lớp chuyển động.

# Hành trình sáu màn và cân bằng Giáp Lửa — 27/12/2026

- Bản chơi thử có sáu màn và ba boss. **Chơi tự do** mở từng màn hoặc từng đấu trường từ menu. **Xếp hạng** chạy cả hành trình và dùng phiên bản `campaign-six-2`. Các kỷ lục cũ vẫn lưu trên thiết bị.
- Ba cột lửa của Giáp Lửa báo trước 1,28 giây. Cảnh báo phủ đúng khoảng cách tính va chạm và có lối đứng giữa cột. Giáp Lửa hở giáp 2,3 giây để Hashoo áp sát. Sát thương của chiêu và tỷ lệ rơi hồi máu giữ nguyên.
- 27 bài kiểm tra logic đạt, gồm né vào giữa hai cột và phản công trong cửa sổ hở giáp. Build thành công với cảnh báo kích thước gói Phaser. Kiểm tra tiêu đề PNG tìm đủ 73 asset MVP. Các strip hoạt hình boss đầy đủ và âm thanh vẫn thuộc phần hoàn thiện sau.
- Edge đã mở cả sáu màn từ menu. Cả ba trận đấu riêng đều thắng bằng thao tác bàn phím, nhặt đủ 25 HSK và qua cổng. Kết quả Chơi tự do không ghi bảng xếp hạng. Màn Đầm Sương ở 844×390 không tràn ngang. Hành trình xếp hạng liền sáu màn chưa được xác nhận thắng từ đầu đến cuối. [Báo cáo Edge](artifacts/six-chapters/report.json).

# Guardian mở rộng và tăng độ khó — 27/12/2026

- Guardian có 280 HP, chọn ngẫu nhiên có seed giữa sóng đất, đạn cao, đấm tầm gần và đập làm đá trồi ở hai vị trí đã báo. Không lặp một đòn quá hai lần liền. Vùng đấm và vị trí đá có vạch cảnh báo riêng. Cửa sổ phản công còn 1,72 giây. Hạ Guardian vẫn rơi đúng 25 HSK vật lý.
- Qua cổng giữ nguyên HP. Mỗi quái bị hạ có 18% cơ hội rơi vật phẩm hồi 20 HP. Không có máu đặt sẵn. Bảng xếp hạng `campaign-guardian-2` dùng chung tuyến và chuỗi ngẫu nhiên, lưu riêng so với cân bằng cũ.
- Tàn tích và Hang Pha Lê có khe 96 px. Quái ở mỗi màn sau tăng HP, sát thương và giảm thời gian báo đòn. Các bục có cột, chân đỡ và gờ bám nền. Trụ là hình nền trước để đường dưới vẫn đi xuyên được. Mặt bục giữ va chạm một chiều.
- Build thành công. 25 test đạt, gồm kiểm tra tính tái lập và cả bốn đòn Guardian, giới hạn lặp đòn, vị trí đá giữ nguyên khi Hashoo di chuyển, máu rơi khác theo seed và khả năng thắng chỉ bằng né và đánh gần. Hình địa hình Tàn tích đã được đối chiếu trên Edge.
- Hai lượt thử riêng đấu trường trên Edge đều thắng với 100 HP và nhặt đúng 25 HSK bằng thao tác thật, tổng cộng gặp đủ bốn đòn. Kiểm thử khởi động ở lối vào đấu trường để tách khỏi cân bằng tuyến dài. Lượt tự động trọn ba màn chưa đạt ở độ khó mới, kết thúc trong Tàn tích ở lần chạy cuối. [Cảnh báo đá](artifacts/guardian-hard/guardian-rock-warning.png) · [Báo cáo đòn đấm và đạn](artifacts/guardian-alternate/report.json) · [Ảnh trụ đỡ](artifacts/campaign/ruins-entry.png).

# Lịch sử Guardian và chiến đấu bằng HP — 27/12/2026

- Hashoo có 100 HP với thanh và số hiện tại. Đánh gần, chưởng và tuyệt chiêu lần lượt gây 18, 26 và 64 sát thương. Các đòn của nấm, slime và Void Eye lần lượt gây 12, 17 và 16 sau cảnh báo. Sóng đất và đạn tinh thể của Guardian gây 26 và 22. Vật phẩm hồi và chuyển màn hồi tối đa 30 HP.
- Guardian 240 HP chặn cổng cuối Hang Pha Lê. Luân phiên cảnh báo sóng đất (nhảy) và đạn cao (cúi), sau đó hở giáp 2,1 giây. Giáp giảm 75% sát thương. Khi thua, boss mở cổng và sinh đúng 25 HSK vật lý để người chơi nhặt. Lượt có Guardian ghi vào bảng xếp hạng `campaign-guardian-1` riêng.
- Build thành công, 23/23 test đạt. Test mô hình thắng trận bằng nhảy, cúi và đánh gần mà không hao HP, xác nhận 25 đồng chỉ cộng khi nhặt. Asset MVP qua kiểm tra file 65/65. Guardian đang dùng sheet ứng viên sáu tư thế riêng theo trạng thái, chưa có đủ sáu strip animation đầy đủ trong manifest.
- Edge chạy trọn ba màn và đánh bại Guardian bằng điều khiển bàn phím. Sau boss Hashoo vẫn còn 100 HP. HSK giữ 93 khi boss ngã, rồi lên 118 khi đi nhặt qua cổng. Lượt ghi một boss vào bảng xếp hạng. Mobile ngang mô phỏng đã thử di chuyển và nhảy đồng thời. [Báo cáo](artifacts/campaign/report.json) · [Guardian báo đòn](artifacts/campaign/guardian.png) · [Boss bị hạ](artifacts/campaign/guardian-defeat.png).

# Lịch sử hành trình ba màn — 27/12/2026

- Rừng cổ → Tàn tích Hoàng hôn → Hang Pha Lê. Hai màn mới có cấu trúc đoạn đầu, nền pixel art và bảng màu atlas riêng. Qua cổng mang HSK và năng lượng sang màn kế tiếp, hồi một tim. Bố cục sau đoạn đầu vẫn được ghép theo seed. Giao diện hiển thị tên và số thứ tự màn.
- **Xếp hạng** chạy cùng tuyến ba màn và cùng vị trí vật phẩm cho mọi lượt. **Chơi tự do** tạo biến thể và không ghi vào bảng. Mỗi quái thường rơi đúng 3 HSK, chỉ cộng khi nhặt. Bảng hiện tại lọc bản ghi `campaign-1`, các lượt cũ vẫn nằm trong dữ liệu thiết bị. Không hiện mã bản đồ trong giao diện.
- Một thanh năng lượng duy nhất. X tiêu 25, C tiêu 100. Mỗi hai quái bị hạ rơi một viên năng lượng cho 25, và đánh gần trúng quái cho 4. Đã loại bỏ bộ đếm lượt chưởng riêng.
- Build thành công và 20 test đạt, có test dòng năng lượng 100 → X → 75 → C bị khóa, test ngăn trùng HSK giữa màn, test tuyến cố định và vật lý qua các khe của cả ba màn. Hai nền và atlas mới là asset ứng viên. Boss, intro 24 giây và các lớp parallax trung/cận riêng của hai màn mới chưa có.
- Edge đi hết ba màn với 33 → 65 → 99 HSK, dùng chưởng trừ đúng 25 năng lượng trong từng màn và lưu một kết quả vào bảng xếp hạng. Mobile ngang mô phỏng đã kiểm tra giữ nút di chuyển và nhảy cùng lúc ở chế độ tự do. [Báo cáo](artifacts/campaign/report.json) · [Tàn tích](artifacts/campaign/ruins-entry.png) · [Hang Pha Lê](artifacts/campaign/cave-entry.png) · [Bảng xếp hạng](artifacts/campaign/ranked.png).

# Lịch sử chặng rừng sinh theo mã bản đồ — 27/12/2026

Đoạn đầu giữ cố định với biển nhắc nhảy qua khe và đánh gần. Phần còn lại chọn ba mẫu khác nhau trong bốn mẫu rừng. Có tối đa 24 thứ tự ghép, cộng biến thể vị trí HSK trên bục. Các lượt giữ cùng số khe, HSK đặt sẵn và số quái. Lượt mới ở địa chỉ thường đổi bố cục. Mã trên màn kết quả có thể mở lại qua `?map=...`.

- Build thành công, 19/19 test đạt. Quét 100 seed với vật lý thật của mô hình qua bốn khe và lên các bục cao. Kiểm tra thêm vùng tuần tra có mặt đỡ và cổng nằm trên nền.
- Edge desktop đi hết tuyến `80A462D1` với 34 HSK và 5 quái. Edge mobile ngang mô phỏng kiểm tra giữ sang phải và nhảy cùng lúc, rồi chơi lại nhận bố cục khác. Không có lỗi console hoặc HTTP trong lần chạy đạt. [Báo cáo](artifacts/generated-forest/report.json) · [Đoạn sinh](artifacts/generated-forest/generated-section.png) · [Cổng](artifacts/generated-forest/exit-gate.png) · [Mobile](artifacts/generated-forest/mobile-jump.png).
- Phạm vi sinh tự động hiện là bố cục rừng trong một chặng có cổng. Hình nền và loại địa hình vẫn dùng bộ art rừng hiện có. Chưa có biome khác, intro 24 giây, boss hoặc kiểm thử trên điện thoại thật.

# Lịch sử chặng rừng mở rộng — 27/12/2026

- Tầm đánh gần tăng từ 51 lên 64 pixel logic. Vệt chém rộng hơn và vươn ra cùng hướng đánh. Chưởng bắt đầu ở 0 lượt, trữ tối đa 3. Quái có 45% cơ hội rơi viên năng lượng, với một viên bảo đảm ở quái thứ ba nếu hai quái trước không rơi. Cần chạm viên năng lượng để nạp một lượt. Viên năng lượng và đòn đánh không cộng HSK.
- Chặng có chiều dài 3072 pixel logic, tăng từ 1664, với bốn khe, các bục cao và thêm quái tuần tra. Sau khi thử lại nhịp tiếp đất, đã lùi slime khỏi mép khe thứ ba và thêm ba tim hồi ở các đoạn nghỉ. Cổng pha lê mới dùng hình pixel art tạo riêng, có hiệu ứng Hashoo đi vào trước khi hiện kết quả. Asset cổng đang ở trạng thái ứng viên. Nguồn, prompt và cách nhập ghi trong `assets/PROVENANCE.md`.
- Chọn tên trước khi chơi hoặc dùng **Đổi tên** sau một lượt. Bảng xếp hạng cục bộ hiển thị kỷ lục của từng tên trong tab thời gian đang chọn. Lượt cũ giữ nguyên tên và dữ liệu.
- `npm test` đạt 17/17, gồm cả mô phỏng bốn khe, tim hồi, tầm đánh mới, nhặt và tiêu lượt chưởng, bảo đảm rơi năng lượng và xếp hạng theo tên. Build thành công và kiểm tra file MVP đạt 64/64. Edge desktop đã hoàn tất cả chặng với 35 HSK dưới tên Linh, kiểm tra nhặt và dùng lượt chưởng, rồi thấy hai dòng tên Linh và Minh trên bảng xếp hạng. Đã thử di chuyển và nhảy đồng thời trên mobile ngang mô phỏng. [Báo cáo](artifacts/extended-forest/report.json) · [Cổng](artifacts/extended-forest/exit-gate.png) · [Xếp hạng](artifacts/extended-forest/rankings.png) · [Mobile](artifacts/extended-forest/mobile-jump.png).
- Intro, boss và các chặng tiếp theo chưa triển khai. Bản cổng mới vẫn là asset ứng viên và mobile chưa được kiểm tra trên thiết bị thật.

# Lịch sử bản chơi thử điều khiển hai chiều — 27/12/2026

Trang chính đã chuyển sang một đoạn phiêu lưu có lối ra. Hashoo di chuyển theo điều khiển trái/phải. Tuyến rừng có hai khe, đường dưới và tuyến bục cao có thêm HSK. Rơi khe đưa Hashoo về mốc an toàn sau khi trừ tim. Các lượt kết thúc do hết tim hoặc tới lối ra đều có kết quả và bản ghi HSK local.

- Có sheet đánh gần mới gồm 6 ô 64×64, baseline 58, thử trong game với vệt chém riêng. Chưởng tiêu một lượt, pha lê nạp lại một lượt. Đánh gần trúng quái góp năng lượng cho tuyệt chiêu. Nguồn và prompt ở `assets/source/`, danh mục ghi trong `assets/PROVENANCE.md`.
- Nấm và slime tuần tra trên mặt đất hoặc bục. Slime nhún theo nhịp. Void Eye bay qua lại và có thể cúi để né. Chân nấm và slime bám sàn theo baseline 42, tách khỏi tâm hitbox. Đã bù 7 pixel trong suốt ở mép trên của tile bục gỗ để khớp mặt sàn nhìn thấy.
- `npm test` đạt 14/14. `npm run build` thành công. Kiểm tra kỹ thuật MVP đạt 63/63. Test mô phỏng bao gồm đứng yên, đi lùi, vượt cả hai khe, tuyến cao, đánh gần, lượng chưởng, tuần tra và hoàn thành chặng. Edge desktop 1280×720 đã thử rơi xuống khe và hoàn thành một lượt khác với 19 HSK, 3 quái. Edge mô phỏng mobile ngang 844×390 đã thử giữ di chuyển cùng lúc với nhảy. Báo cáo và ảnh ở `artifacts/forest-stage/`. Chưa kiểm thử lượt này trên điện thoại thật.
- Đây là đoạn thử cơ chế với một bản đồ ngắn. Chưa có boss, intro 24 giây hoặc nhiều chặng. Sheet đánh gần và các asset khác đang ở trạng thái ứng viên.

# Lịch sử bản chơi thử tự chạy — 27/12/2026

Trang chính đã chạy được vòng chơi **chạy → chiến đấu → nhặt HSK → kết quả → chơi lại**. Trang kiểm định sprite ở `/asset-preview.html`. Xem cách chạy và điều khiển trong [README](README.md).

- Thế giới 480×270 với ba lớp rừng cuộn và nền đất. Có nấm, slime và Void Eye bay thấp. Nhảy tránh quái đất, cúi tránh Void Eye. Vật lý bước cố định 60 Hz, tốc độ cuộn 105–220 px/s. Vùng va chạm độc lập với frame, mỗi lần trúng mất một tim rồi bất tử tạm thời một giây.
- Có chưởng giữ nút, nhảy kết hợp chưởng, tuyệt chiêu tốn 100 năng lượng, và tạm dừng khi mất tiêu điểm. Crystal tăng năng lượng. Quái thường rơi ba HSK, chỉ cộng khi chạm đồng. Leaderboard lấy lượt hoàn tất lưu local và lọc theo hôm nay, tuần này hoặc toàn thời gian. Nickname mặc định ở mốc này là Hashoo.
- `npm test` đạt 10/10, gồm 100 mẫu tốc độ để thử nhảy và cúi qua từng loại quái, va chạm đồng thời và chưởng rơi HSK. Kiểm tra file MVP đạt 62/62. `npm run build` thành công với cảnh báo kích thước bundle Phaser.
- Edge trên desktop 1280×720 và mô phỏng mobile 844×390, 390×844. Hai lượt desktop lần lượt lưu 8 HSK với 0 kill và 18 HSK với 2 kill. Đã kiểm tra tạm dừng, danh sách trống, chơi lại về 0, lọc hôm nay và tải lại giữ lượt. Ảnh mobile cho thấy nhảy và chưởng cùng lúc. [Báo cáo](artifacts/runner/report.json) · [Gameplay](artifacts/runner/gameplay-desktop.png) · [Kết quả](artifacts/runner/result-desktop.png) · [Xếp hạng](artifacts/runner/ranking-desktop.png) · [Mobile ngang](artifacts/runner/gameplay-mobile-landscape.png).
- Ảnh cho thấy Hashoo, HUD HSK bạc và đạn tím đọc rõ. Nền rừng vẫn để lộ bố cục đối xứng của asset ứng viên. Màn bắt đầu, kết quả và xếp hạng đang dùng panel trên cảnh rừng, còn bố cục riêng theo concept thuộc mốc UI tiếp theo.

Menu chính, intro động 24 giây, hướng dẫn, cài đặt, bộ sưu tập, Guardian và âm thanh chưa triển khai. Void Eye hiện là quái bay va chạm, chưa có đòn bắn. Chưa đo FPS 10 phút trên thiết bị thật, chưa kiểm frame rate trên nhiều thiết bị, và asset vẫn ở trạng thái ứng viên.

# Lịch sử bàn giao asset MVP — 27/12/2026

**Đã đủ 62/62 PNG ứng viên MVP trong production paths, gate kỹ thuật PASS. Gate art/gameplay chưa nghiệm thu. Mã nguồn giữ nguyên; vẫn chỉ có asset preview, CHƯA có game chơi được.**

- Bổ sung 11 Hashoo, 10 quái, 5 world/terrain, 7 VFX, 4 pickup, 19 UI, 6 intro. Ngoài manifest có 6 layer intro riêng và metadata.
- `npm run audit:assets`: 62 exists-unreviewed, 37 missing ngoài MVP, 0 invalid.
- `npm run check:assets`: Found 62, Missing 0, Invalid 0, exit 0.
- QA decoded pixel: 62 ảnh có nội dung, alpha và kích thước hợp lệ; baseline Hashoo gameplay y=58, ba forest layer khớp hai biên. Bốn sheet pickup/VFX có nhịp lặp frame; xem report.
- Lượt kiểm tra lại: `node tools/check-assets.mjs mvp` PASS, `npm test` PASS 7/7, `npm run build` PASS với cảnh báo kích thước bundle Phaser. Đã xem contact sheet Hashoo, quái, world và sáu shot intro. Chưa chạy browser lại trong lượt này.
- Manifest MVP chuyển `missing` → `candidate` (không đánh dấu ready). Đọc `assets/review/MVP_ASSET_QA.md` để biết asset cần nghiệm thu, provenance và checkpoint. `technical-report.json`, contact sheets và log audit/test là bằng chứng.
- Bước tiếp theo: duyệt animation/tiles/parallax trong preview hoặc vertical slice, hoàn thiện intro layer compositing và gameplay theo PLAN.md; không nhập collage gốc. Cài lại dependency Windows bằng `npm.cmd ci`; chạy `npm.cmd run dev`.

---

## Lịch sử trạng thái trước khi bổ sung 62 asset
Các thống kê thiếu asset ở phần lịch sử bên dưới mô tả phiên trước, không phải kết quả hiện tại.

# HASHOO RUN — trạng thái thực tế 2026-12-27

## Mốc đạt được

**Phân tích, audit và pipeline kiểm định asset; CHƯA có game chơi được.** Dừng trước vertical slice vì thiếu production art quan trọng, theo bước 5 trong yêu cầu người dùng. Không đánh dấu MVP hoàn thiện.

- Đã đọc AGENTS.md, router gamedev đã cài, các skill game-loop/phaser-core/create-game-assets/imagegen/web-game-playtest và toàn bộ Markdown + manifest trong design/.
- Đã mở và đối chiếu concept.png, character-original.png, hsk-reference.webp, cả ba source PNG; giữ nhận diện Hashoo explorer và HSK bạc–đen.
- Đã viết PLAN.md và ASSET_AUDIT.md; script tools/audit-assets.mjs sinh thêm assets/audit-report.json từ filesystem thật.
- Tạo package.json/lockfile, Phaser 3.90.0 + TypeScript + Vite. Scene hiện có duy nhất: AssetPreviewScene. Trang mặc định ghi rõ bản kiểm định, không giả làm menu/game.
- Tạo source mới 8 pose chạy bằng image_gen tích hợp; đã sao chép vào assets/source/hashoo-run-generated-v1.png, lưu prompt/provenance. Không sử dụng API key, dịch vụ trả phí hoặc đăng nhập khác.
- Chuẩn hóa ứng viên 512×64, grid 8×1, ô 64×64, baseline 58, nearest và alpha nhị phân; report cạnh file. Không ghi vào production path, không thay status manifest thành ready.
- Preview xem 1×/3×, tám frame, play/pause, trước/sau, FPS và nền checker/sáng/tối. Các nút đã kiểm bằng browser thực.
- Module luật thuần HskCollector + Storage: pickup idempotent/run isolation, drop 3/8/25, crystal/ultimate energy, completed run bất biến, schema v2, ranking theo HSK/timestamp/period local, fallback storage. Giữ tối đa 500 best + 500 gần nhất (gộp ID), không đọc/ghi đè score v1. **Chưa tích hợp gameplay.**

## Kiểm tra đã chạy

Môi trường Windows, PowerShell, Node v24.22.1, npm 11.19.1; Edge headless 159.0.4402.78 qua Playwright. Ngày local 2026-12-27; timestamp JSON UTC có thể là 2026-12-26.

| Kiểm tra | Kết quả | Phạm vi / bằng chứng |
|---|---|---|
| npm install | PASS | Dependency cục bộ, package-lock.json |
| npm run prepare:run | PASS kỹ thuật | Source 2172×724, 8 pose tách được, không chạm biên ô; assets/review/hashoo-run-report.json |
| npm test | PASS 7/7 | Pickup trùng, sai run, 100m không HSK, kill chỉ drop, boss 25 pickup, energy, completion/reload, ranking/period, corrupt/denied storage, bảo toàn best khi >1000 lượt |
| npm run build | PASS | TypeScript + Vite; chỉ preview/mã luật, không chứng minh gameplay |
| npm run test:browser | PASS 4 viewport | 1280×720, 1920×1080, 844×390, 390×844; pause/frame/FPS/background/resume/overflow; report.json không lỗi |
| npm audit | PASS tại thời điểm kiểm tra | 0 vulnerability sau nâng sharp lên 0.35.6 |
| node tools/check-assets.mjs mvp | FAIL / gate chưa đạt | Found 0, Missing 62, Invalid 0; exit 1 |
| Audit toàn manifest | CHƯA ĐẠT | 99 production asset thiếu; candidate review không được tính là production |
| Gameplay, combat, physics, 100 pattern, boss, controls touch đồng thời | NOT RUN | Chưa triển khai |
| Menu/intro/pause/results/leaderboard/settings/how-to/collection | NOT RUN | Chưa có scene tương ứng |
| Screenshot các scene game so concept | NOT RUN | Chỉ có screenshot preview asset |
| 10 phút/FPS/mobile thiết bị thật | NOT RUN | Chưa có gameplay, mobile chỉ là browser emulation |

Build còn cảnh báo bundle Phaser khoảng 1.49MB chưa gzip; chưa tối ưu tải/chunk. Lần QA đầu phát hiện favicon 404 và scale desktop lẻ; đã sửa, chạy lại bốn viewport không còn lỗi. Lần build đầu bị chặn vì sheet chưa được chuẩn hóa; build sau khi tạo candidate đã pass. Không bỏ qua lỗi để báo pass.

## Bằng chứng hình ảnh và hạn chế art

- artifacts/asset-preview/report.json: test input và lỗi browser.
- artifacts/asset-preview/desktop.png, desktop-large.png, mobile-landscape.png, mobile-portrait.png: viewport thực.
- Các file `*-full.png` là trang cuộn đầy đủ; `*-light.png` dùng nền sáng kiểm viền alpha.
- Đã mở trực tiếp screenshot desktop, mobile landscape/portrait và sheet ứng viên. Text tiếng Việt/controls HTML đọc được, không overflow ngang; canvas mobile portrait bị thu nhỏ nên chữ trong canvas nhỏ, thông tin quan trọng lặp ở HTML. Đây là giới hạn của inspector, chưa phải UI game đạt concept.
- Candidate giữ silhouette tím tròn, kính xanh, balô và có pose khác nhau. Alpha/grid không đủ để coi là final: 10.021 màu opaque trong tám frame, còn sắc trung gian/chi tiết vụn ở 3×; cần cleanup palette/cụm pixel, kiểm tra drift trang phục/anchor và duyệt animation trong ngữ cảnh. Chưa đánh dấu animation production ready.

## Asset quan trọng cần bổ sung để vượt gate

Toàn bộ path, kích thước, số frame và mẫu hình có trong ASSET_AUDIT.md, không yêu cầu người dùng đoán từ concept. Ưu tiên:

1. Hashoo production: idle 4, run 8, jump 6, land 4, duck 4, cast-run/cast-air mỗi 6, ultimate 8, hit 4, defeat 6; ô 64×64, baseline 58. Menu idle 4 ô 192×192.
2. Mushroom/slime move 6, hit 3, death 5; ô 48×48. Void Eye move/attack 6, hit 3, death 5; ô 64×64.
3. Forest far/middle/near riêng 480×270 có tile ngang, ground atlas 256×128 (ô 32); menu world riêng 960×540.
4. HSK spin 6 ô 24×24 + HUD icon24, projectile/cast-flash/impact/ultimate và UI kit đúng manifest. Không dùng coin vàng.
5. Intro sáu shot 960×540 và layer plane/propeller/cloud/storm/HSK/Hashoo để dựng chuyển động độc lập; storyboard có sẵn chưa đủ production.

Ảnh nguồn cũ không được coi là sprite hợp lệ; animatic MP4 chưa được kiểm lại trong phiên này. Chưa có font file được cấp phép có dấu Việt; preview dùng font hệ thống. Không nhạc/SFX, chưa tạo backend/online; không dữ liệu ranking giả, không publish.

## Cách chạy và phần việc tiếp theo

`npm.cmd ci` → `npm.cmd run prepare:run` → `npm.cmd run dev`; mở http://127.0.0.1:5173. Server dev đang chạy local cuối phiên. README có đủ lệnh build/test/audit và browser.

Tiếp theo cần bộ asset production đạt gate (hoặc nguồn được làm sạch/chuẩn hóa theo audit), rồi mới xây vertical slice và từng scene theo PLAN.md. Các rule unit test hiện có là nền tảng kiểm chứng; chưa có cơ chế di chuyển/collision/drop vật lý hay các màn hoàn chỉnh để nghiệm thu.

---

# Lịch sử bộ kit ban đầu (trước phiên triển khai)

## Có sẵn
- Concept pixel art đã duyệt (ảnh PNG gốc trong design/).
- Ảnh Hashoo tím gốc phiên bản nâng cúp (PNG gốc trong design/).
- AGENTS.md, START_CODEX.txt, GDD, art direction, manifest, prompts và tiêu chí nghiệm thu.
- Nguồn artwork Hashoo 32 tư thế và 6 mẫu thiết kế quái/boss chưa chuẩn hóa.
- Thư mục assets và script audit Node.js.

## Chưa có
- Chưa triển khai game, chưa có package.json hoặc gameplay source.
- Chưa có production sprite sheets đủ frame/anchor/alpha, backgrounds/tilesets/FX/UI/audio hoàn chỉnh.
- Chưa có backend / bảng xếp hạng online. Các điểm trong concept chỉ là minh họa.
- Chưa chạy game hay test gameplay; chỉ kiểm tra cấu trúc, file tham chiếu, manifest và script audit.

## Kiểm tra bàn giao
- `node tools/check-assets.mjs mvp` chạy được, báo các production assets còn thiếu. Exit code 1 là có thiếu asset — dự kiến ở giai đoạn này.
- Khi Codex hoàn thiện từng artifact, cập nhật manifest/provenance và ghi kết quả thực vào STATUS.md, không thay thế nhận định chưa kiểm thử bằng giả định.

## Các quyết định tạm chọn
- Phaser 3/TypeScript/Vite, tiếng Việt, logical resolution 480×270, 3 tim, chưởng Z và ultimate X, data local trước, online sau.
- Các frame count, thông số vật lý, điểm, mốc boss là đề xuất cân bằng ban đầu, không phải đã playtest.

## Update v2
- Thêm cốt truyện và intro 6 shot (24s), tài liệu HSK thay cho score; HSK-only ranking, chỉ cộng khi nhặt.
- Đã thêm hình HSK tham chiếu, chưa có production sprite HSK/intro hoàn chỉnh.
- Chưa lập trình/phát hành gameplay, chưa có dữ liệu HSK on-chain thật.
- Đã render animatic MP4 24 giây, 1280×720 30fps H.264, kiểm tra hình khung cảnh 5–6 và phụ đề. Bản preview tĩnh theo shot với camera pan/cut, chưa có chuyển động độc lập hoặc âm thanh.
