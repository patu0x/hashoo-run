# Hashoo Run — bàn giao asset MVP (27/12/2026)

## Kết luận gate
Đã bổ sung 62 PNG vào đúng 62 đường dẫn MVP trong manifest, cộng 6 PNG layer intro ngoài manifest. Không đổi yêu cầu kích thước, frame count, stage hoặc mã game. 62 asset có trạng thái **candidate**: có thể import thử, chưa phải ready/art approved. 37 asset boss/polish/expansion nằm ngoài phạm vi MVP và vẫn thiếu.

- Audit script gốc: 62 exists-unreviewed, 37 missing, 0 invalid PNG/size.
- Check script gốc stage MVP: Found 62, Missing 0, Invalid 0; exit 0.
- Kiểm tra decoded pixel: 62/62 có nội dung, đúng alpha theo manifest, sprite alpha nhị phân. Mọi ô animation có nội dung. Các frame Hashoo gameplay có pixel opaque cuối ở baseline y=58. Ba layer forest có biên trái/phải khớp RGBA từng hàng.
- 4 sheet có frame trùng chủ ý trong nhịp loop ngắn: enemy-shot, crystal, heart, shield. Các animation character/enemy đều có frame khác biệt. Xem technical-report.json cho bbox, palette, số frame distinct và từng cảnh báo.
- npm test (Node 24.24.0): 7/7 PASS. Không chạy build/browser trong gói này; source không thay đổi, game chưa có gameplay scene.

## Danh mục / nguồn
| Nhóm | Số | Nguồn và xử lý |
|---|---:|---|
| Hashoo | 11 | Source pose gốc, run candidate đã có, mvp-hashoo-actions-source, mvp-hashoo-air-defeat-source; tách ô, làm sạch alpha, căn baseline, nearest, giảm palette. |
| Quái | 10 | mvp-enemy-actions-source, mvp-bat-attack-death-source; tách sprite, cùng anchor theo nhóm, giảm palette. |
| World/terrain | 5 | mvp-menu-world-source, mvp-forest-layers-source; crop/nearest, key nền trước khi ghép layer, tile raster tự vẽ. |
| VFX | 7 | Raster pixel nguyên bản, hiệu ứng tách riêng body. |
| Pickup/HSK | 4 | Raster pixel nguyên bản; HSK vẽ theo hình bạc–đen user cung cấp. |
| UI | 19 | Khung/icon/logo raster pixel nguyên bản; avatar lấy từ art Hashoo. Text nút để engine render. |
| Intro | 6 | Crop từng panel trong intro-storyboard-source.png thành 960×540, không kéo dài ngang. |
| Intro layer ngoài manifest | 6 | mvp-intro-props-source; tách plane, propeller, clouds, storm, hsk-scatter, hashoo; layers.json khai báo metadata. |

Tất cả source mới được tạo cho dự án dựa trên reference user đã cung cấp, không lấy asset từ game khác. Giữ file source để có thể sửa tiếp. Không thêm nhạc, SFX hay font bên ngoài.

## Cần duyệt trước khi chuyển ready
- Hashoo: silhouette đúng tím tròn, kính xanh, balô nâu, ký hiệu H. Dù baseline đạt, cần kiểm tra thay đổi volume, hand/socket khi chạy/chưởng/ulti, pivot ở nhảy/ngã, loop và màu thống nhất giữa sheet; ultimate/land tái sử dụng một số pose phù hợp từ source. Menu idle là artwork nguồn có kích thước lớn riêng, không dùng upscale sheet 64px.
- Nấm/slime/void eye: đọc được silhouette, nhưng timing hit/death và hướng tấn công cần xem trong scene; một số dấu sao được vẽ sẵn trong source hit.
- Forest: dùng đối xứng phản chiếu để khớp seam kỹ thuật; có thể nhận ra nhịp lặp. Cần duyệt 3x lặp tại tốc độ camera thật, màu tán cây, khoảng trống gameplay, tiles 3x3/collision. Atlas grid 8×4 gồm hàng ground/top edges, thân đất, gỗ cầu, pha lê/cỏ; mapping collision cần thiết lập trong code sau.
- HSK: logo trắng được pixel hóa thủ công theo reference, đặc biệt frame nghiêng cần duyệt ở HUD thật. HSK là đơn vị thu hồi trong game, không tự ghi token on-chain.
- VFX/UI: cần kiểm tra teleport/beam length, blend, nine-slice panel, font tiếng Việt, contrast và kích thước touch. 4 loop ngắn lặp frame được nêu ở trên; không phải animation giả toàn bộ.
- Intro: sáu ảnh tĩnh có bố cục/storybeat hoàn chỉnh nhưng đã có vật thể trong shot. 6 layer độc lập là prop ứng viên, không phải project animation hoàn thành hoặc clean plate của từng shot. Để anim thật cần bỏ/che vật thể tĩnh đã bake vào nền ở những shot dùng layer động, điều chỉnh pivot cánh quạt, camera, layer mây/bão, phân tán HSK và subtitle live theo INTRO_STORY.md. Không đánh dấu intro cuối là ready.
- Toàn bộ 62 asset chưa được nghiệm thu qua Phaser scene hoàn chỉnh. Không thay thế phần chưa kiểm bằng nhận định đạt.

## Evidence
- mvp-hashoo-contact.png, mvp-enemy-contact.png, mvp-world-contact.png, mvp-ui-vfx-contact.png, mvp-intro-shots-contact.png, mvp-intro-props-contact.png: contact sheets để review.
- technical-report.json: QA pixel decoded.
- assembly-notes.json: ghi chú assembly.
- ASSET_AUDIT.md / assets/audit-report.json: kết quả script gốc.

Lưu ý: trạng thái candidate không làm giả gate visual. Dùng npm ci để phục hồi dependency; không chạy prepare:run với kỳ vọng thay thế production art đã bàn giao (lệnh gốc chỉ tạo review candidate).
