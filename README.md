# HASHOO RUN: THE LOST HSK — Pipeline phát triển v0.2

## Chơi thử — 2026-12-27

Trang chính mở hành trình sáu màn trên **Phaser 3 + TypeScript + Vite**. Rừng cổ → Tàn tích Hoàng hôn → Hang Pha Lê → Đầm Sương → Lò Rèn Tro → Đài Thiên Văn. Qua cổng giữ tổng HSK, năng lượng và số HP còn lại. Ba boss lần lượt là Guardian Cổ Đại, Giáp Lửa và Giám Tinh. Hashoo có tối đa 100 HP.

Các PNG ứng viên nằm ở đường dẫn trong manifest và có thể dùng để dựng bản chơi thử. Preview hiện dùng riêng `assets/review/hashoo-run-candidate.png`. Các sheet, nền cuộn và layer intro còn cần duyệt trong game. Xem [kế hoạch](PLAN.md), [audit](ASSET_AUDIT.md), [QA asset](assets/review/MVP_ASSET_QA.md) và [trạng thái](STATUS.md).

### Chạy trên Windows

Yêu cầu Node.js 24 trở lên và npm. Đã kiểm tra với Node 24.22.1.

```powershell
npm.cmd ci
npm.cmd run dev
```

Mở http://127.0.0.1:5173 và nhập tên. **Xếp hạng** dùng cùng tuyến sáu màn cho mọi lượt. Dùng **Chơi tự do** để chọn cả hành trình, một màn hoặc đấu riêng từng boss. Dùng `A`/`D` hoặc `←`/`→` để di chuyển, `Space` để nhảy, `↓` để cúi, `Z` để đánh gần và `Esc` để tạm dừng. `X` dùng 25 năng lượng để chưởng. `C` cần và dùng đủ 100 năng lượng. Mobile có điều khiển cảm ứng.

Lần đầu chọn **Xếp hạng** sẽ mở intro sáu cảnh dài 24 giây. Chọn **Bỏ qua** để vào chơi ngay hoặc **Xem lại câu chuyện** từ menu. Các lượt sau vào thẳng gameplay. **Cài đặt** có tùy chọn giảm chuyển động trong menu và intro.

Trên điện thoại, hãy xoay ngang để chơi. Khung game tự lấp vùng hiển thị ngang. Tay trái di chuyển và cúi, tay phải nhảy, đánh và dùng chiêu. Bạn có thể giữ nút bằng hai ngón cùng lúc hoặc trượt sang nút bên cạnh trong cùng cụm. Dùng nút **Toàn màn hình** nếu trình duyệt hỗ trợ. Khi xoay dọc giữa lượt, game tạm dừng để bạn tiếp tục sau khi xoay ngang lại.

HUD boss chỉ hiện tên và thanh máu. Đọc tư thế, ánh sáng trên boss và tia ở mặt đất để né đòn. Bộ trộn nhạc và hiệu ứng đọc WAV từ `assets/audio/`. Bản hiện tại chưa có tệp âm thanh cục bộ. [Danh sách tệp cần nhập](assets/audio/README.md).

Quái thường rơi đúng 3 HSK, chỉ cộng khi nhặt. Cứ hai quái bị hạ sẽ rơi một viên năng lượng, nhặt được cộng 25 vào thanh năng lượng chung. Đánh gần trúng quái cộng thêm 4 năng lượng. Bảng xếp hạng lưu kỷ lục HSK theo tên trên thiết bị và lọc theo phiên bản cân bằng hiện hành.

Quái đổi màu trước khi ra đòn. Sát thương, HP và tốc độ báo đòn của quái tăng đến Hang Pha Lê. Quái bị hạ có 18% cơ hội rơi vật phẩm hồi 20 HP. Guardian dùng sóng đất, đạn cao, đấm và đá trồi. Giáp Lửa có ba cột lửa với khoảng đứng an toàn giữa cột và hở giáp 2,3 giây sau đòn. Với Song tuyến của Giám Tinh, cúi qua đạn cao rồi nhảy qua sóng đất. Đánh gần gây 18, chưởng gây 26, tuyệt chiêu gây 64 trước giảm giáp. Hạ mỗi boss mở cổng và rơi 25 HSK để nhặt.

Mở http://127.0.0.1:5173/asset-preview.html để kiểm định sheet chạy gốc ở 1×/3×, xem từng frame và đổi nền kiểm alpha.

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run audit:assets
npm.cmd run check:assets
```

`check:assets` kiểm tra 74 file MVP. `build` đóng gói trang game và trang kiểm định. Chạy `node tools/prepare-chapters.mjs` để tái tạo nền và atlas theo ảnh nguồn, hoặc `node tools/prepare-bosses.mjs` để căn lại sheet của Giáp Lửa và Giám Tinh.

Khi dev server đang chạy, `npm.cmd run test:runner` thử toàn tuyến xếp hạng trên Edge và ghi kết quả vào `artifacts/campaign/`. `npm.cmd run test:expansion` thử chọn màn và đấu boss riêng, ghi vào `artifacts/six-chapters/`. `npm.cmd run test:browser` kiểm riêng trang asset preview. Playwright mô phỏng kích thước và cảm ứng mobile.

`node tools/interface-smoke.mjs` kiểm tra menu, intro, HUD và thao tác trên mobile ngang. Ảnh và báo cáo nằm trong `artifacts/interface/`.

`node tools/mobile-smoke.mjs` kiểm tra đổi hướng, nhảy bằng hai ngón, xoay màn và khung hiển thị của sáu bản đồ. Ảnh và báo cáo nằm trong `artifacts/mobile-layout/`.

Nguồn sprite tạo bằng công cụ imagegen tích hợp được lưu trong `assets/source/hashoo-run-generated-v1.png`; prompt/provenance đi kèm. Không cần API key, tài khoản, backend hoặc publish để mở preview. Không có nhạc/SFX trong bản này.

Bộ khởi đầu dành cho Codex trong Visual Studio Code để biến concept đã duyệt thành game Endless Runner + Action Combat pixel art. Đây là **bộ thiết kế và nguyên liệu phát triển**, không phải game đã lập trình xong.

## Bắt đầu trên Windows

1. Giải nén ZIP và mở **thư mục Hashoo-Run** (thư mục có AGENTS.md) bằng VS Code: File → Open Folder.
2. Nếu đã có Gamedev Agent Skills thì bỏ qua bước cài. Nếu chưa, mở Terminal (Ctrl + J), chạy:
   ```powershell
   npx skills add gamedev-skills/awesome-gamedev-agent-skills -y
   ```
   Cần Node.js/npm. Nếu installer yêu cầu chọn agent, chọn Codex. Kiểm tra installer đã thành công, rồi mở phiên Codex mới; đừng coi cài đặt là đã tự động nhận diện.
3. Mở Codex trong VS Code, đính kèm `design/concept.png` và `design/character-original.png` nếu IDE hỗ trợ ảnh; chúng cũng đã nằm trong dự án.
4. Copy nội dung `START_CODEX.txt` và gửi cho Codex. AGENTS.md đã chứa quy tắc phát triển.
5. Codex phải kiểm tra assets trước, báo rõ thiếu gì và tạo/nhập đồ họa hợp lệ nếu có công cụ. Sau đó mới phát triển game và kiểm thử.
6. Chạy các lệnh ở mục **Chơi thử** để mở game hoặc kiểm định sprite.

## Các file quan trọng

| File | Vai trò |
|---|---|
| AGENTS.md | Chỉ dẫn luôn áp dụng cho Codex |
| START_CODEX.txt | Prompt khởi động (copy toàn bộ) |
| design/concept.png | Concept pixel art chính thức, không phải sprite sheet |
| design/character-original.png | Reference nhân vật gốc 3D (không đưa trực tiếp vào game) |
| design/INTRO_STORY.md | Cốt truyện, 6 shot intro, chuyển cảnh và phụ đề |
| design/HSK_SCORING.md | Luật HSK thay thế điểm cũ, HUD và leaderboard |
| design/hsk-reference.webp | Logo đồng HSK bạc-đen do người dùng cung cấp |
| design/GAME_DESIGN.md | Gameplay, thông số, màn chơi, điểm, xếp hạng |
| design/ART_DIRECTION.md | Thiết kế từng màn hình + quy chuẩn pixel art |
| design/ASSET_MANIFEST.json | Danh mục tài nguyên, đường dẫn, kích thước, frame |
| design/ASSET_PROMPTS.md | Prompt riêng cho từng nhóm tài nguyên |
| design/ACCEPTANCE_TESTS.md | Kiểm thử và tiêu chí nghiệm thu |
| assets/source/ | Nguồn 32 tư thế Hashoo và 6 mẫu quái/boss, chưa qua chuẩn hóa |
| tools/check-assets.mjs | Kiểm tra sự tồn tại và kích thước PNG theo manifest |
| design/IMPLEMENTATION_MAP.md | Cấu trúc mã nguồn đề xuất cho Codex |
| STATUS.md | Tình trạng bàn giao và phần việc còn thiếu |
| UPDATE_EXISTING_CODEX.txt | Prompt cập nhật dự án v1 đã lập trình |
| preview/Hashoo_Run_Intro_Animatic.mp4 | Intro xem thử 24 giây, không âm thanh |

Chạy kiểm tra tài nguyên bằng Node.js:
```powershell
node tools/check-assets.mjs
```
Mã thoát 1 nghĩa là còn tài nguyên bắt buộc thiếu hoặc không đúng kích thước; đây là bình thường ở kit trước khi hoàn thiện art pipeline.

## Phạm vi bản game đầu tiên

Menu → intro lần đầu → chạy/chiến đấu/nhặt HSK → pause → game over → lưu kỷ lục HSK → bảng xếp hạng cục bộ → chơi lại.
Hashoo chạy, nhảy, cúi, chưởng quái, tuyệt chiêu; quái mặt đất và trên không; boss pha lê.
Thiết kế giao diện tiếng Việt, chạy trên PC và mobile. Bảng xếp hạng online chỉ triển khai sau khi có backend thật; không dựng dữ liệu giả như concept.

**Lưu ý:** Tài nguyên trong design/ chỉ là reference. Các thư mục assets/ chuẩn bị sẵn không có nghĩa là sprite, tileset, âm thanh đã hoàn thiện. Không dùng hình tròn CSS hoặc cắt concept thành ảnh gameplay. Nếu Codex không có công cụ tạo ảnh, yêu cầu đúng file còn thiếu từ người dùng; không tự nhận bản game là hoàn chỉnh.

## Thay đổi v2
HSK bạc-đen là collectible duy nhất tính xếp hạng, không còn score theo quãng đường. HSK chỉ được cộng khi nhặt. Thêm intro và câu chuyện máy bay; đọc INTRO_STORY.md và HSK_SCORING.md trước khi code. Đây vẫn là development kit, chưa phải game chạy được.
