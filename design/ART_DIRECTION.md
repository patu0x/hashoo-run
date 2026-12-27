# ART DIRECTION — Hashoo Run
## Visual references
- `concept.png` là ảnh bố cục mẫu do người dùng duyệt. Ảnh là một bảng concept gồm nhiều panel: menu (trên trái), gameplay (trên phải), kết quả, bảng xếp hạng, hướng dẫn, bộ sưu tập (hàng giữa), các mẫu nhân vật/quái/hiệu ứng (dưới).
- `character-original.png` giữ silhouette gốc: thân bầu tròn tím, hai ụ tai/trụ tròn ngắn, mắt oval đen, nụ cười nhỏ, tay chân ngắn, không đuôi thỏ dài. Cúp chỉ là đạo cụ của ảnh gốc, không cần trong gameplay.
- Trang phục Explorer lấy theo concept: kính xanh trên đầu, balô nâu, đồ tím, biểu tượng H. Giữ đúng silhouette, màu và gương mặt dù thêm trang phục.
- Không học theo nhân vật, màn chơi, asset hay UI độc quyền của game có sẵn. Tạo artwork nguyên bản.

## Pixel art rules
- Crisp 16/32-bit palette-driven fantasy pixel art, outline tím đậm, cụm pixel có chủ đích, highlight rõ; không antialias mờ hay noise ngẫu nhiên.
- Logical gameplay 480×270, nearest-neighbor upscale; sprite Hashoo 64×64, quái 32–64, boss 128. Các size là ô chứa sprite, không phải yêu cầu nhân vật lấp đầy ô.
- Hashoo sprite khoảng 40–48px cao trong ô, chừa khoảng trống tai, balô, chuyển động. Chân đứng ở baseline y=58 cùng một vị trí anchor giữa các frame. Chuyển động ngang phải, profile 3/4. Nhân vật menu dùng art riêng 128–192px; không upscale ảnh 3D.
- Quái có silhouette, độ nguy hiểm và attack telegraph riêng. Không dùng cùng một blob đổi màu. Nấm cap đỏ chấm trắng, slime xanh lục ngọc, dơi tím một mắt với cánh thật, imp sừng, golem giáp đá vỡ pha lê tím, Guardian đá cổ đại phủ rêu.
- Một hướng ánh sáng (trên trái), không đổi màu giữa frame. Pha lê emissive nhỏ, đòn tím trắng lõi sáng, HUD vàng/đỏ/cyan có tương phản.
- Palette đề xuất: ink #241A3E, dark #332552, panel #422D66, edge #8154A7, lavender #C78AEF, light #E7B9FF, cyan #58CBE8, gold #FFD66B, amber #EBA740, grass #90BA5C, pink #F076AC. Có thể tinh chỉnh theo concept, không bắt buộc dùng đúng từng hex.
- Font pixel có đủ dấu tiếng Việt; nếu không, chọn font bitmap/hiển thị fallback rõ, không mất dấu. Chữ UI render riêng, không bake vào texture. Lưu giấy phép font/asset nếu dùng bên ngoài.

## Menu
Màn riêng 16:9, không chứa collage. Rừng đêm tím, cây lớn, trăng, đảo/castle xa, pha lê và cỏ foreground. Hashoo explorer đứng bục đất bên trái, logo Hashoo Run màu tím-vàng phía trên giữa, bốn nút stack bên phải, Chơi ngay vàng nổi, còn lại panel tím. Avatar profile/kỷ lục thật góc trái; settings/âm thanh góc phải. Không hiển thị level giả. Animation idle, nhẹ; focus/hover/press có phản hồi. Thành phần bố trí lại trên màn nhỏ.

## Gameplay
Nền trầm xanh tím nhiều lớp: sky, silhouette xa, di tích vòm đá giữa, cây hoa hồng/tím, cỏ và nền đất tím nâu có gỗ/cầu. 3 lớp parallax tốc độ 0.15, 0.35, 0.6, ground cuộn 1.0. Đủ contrast để nhìn rõ quái/đạn/hazard ngay. Ground tile loop, không bẻ đường đi trái ngược art.
HUD: avatar/tim và thanh năng lượng góc trái, icon và số HSK thu hồi top-center, distance & pause góc phải. Chỉ hiện HP quái khi cần, boss HP riêng. Đạn từ tay phải của Hashoo, vệt sáng violet/white; hit flash/vụ nổ pixel rõ, không che chướng ngại. HSK mặt đen, viền bạc, biểu tượng trắng hình học theo hsk-reference.webp; crystal tím là vật phẩm năng lượng riêng.
Mobile: vùng điều khiển bên dưới hoặc góc trống, không che HUD và quái. Nếu portrait, đề nghị xoay ngang và vẫn cung cấp giao diện dùng được; không ép fullscreen.

## Results
Bục/rừng tối với Hashoo vui nếu có best mới, thở dốc/buồn nếu không. Banner tím, số HSK thu hồi lớn màu bạc-trắng (viền tím), panel stat có đường viền pixel, biểu tượng nhỏ. Chơi lại vàng prominent. Về menu / xếp hạng / chia sẻ có nhãn rõ.

## Leaderboard
Nền tím đậm, header banner, các tab period; podium vàng/bạc/đồng nếu dữ liệu thật đủ ba người/lượt. Với 0–2 kỷ lục thật, vẫn bố trí sạch, không bổ sung tên/điểm từ concept. Row rank, avatar, nickname, HSK thu hồi; highlight kỷ lục của người chơi. Local label rõ. Scroll nếu dài.

## Hướng dẫn / Bộ sưu tập / Settings
Hướng dẫn dùng keycap pixel + hành động + sprite, không mô tả dư. Collection grid card có selected/locked/unavailable, skin thật mới preview. Settings panel đơn giản, đọc rõ, chức năng bật/tắt có trạng thái rõ.

## Asset pipeline
Ảnh concept và ảnh gốc chỉ làm reference. Artwork mới đặt vào assets/source/ để audit; raw sheet không tự được coi là production sprite. Chuyển thành sheet chuẩn theo manifest (cắt theo grid đã xác minh, căn baseline, alpha sạch, nearest-neighbor nếu phù hợp, không tự đổi tỷ lệ). Kiểm tra từng frame ở 100% & 300% trước khi import. Tách VFX thành spritesheet riêng để nhân vật có thể chưởng khi nhảy. Không flatten chữ UI vào ảnh. Dùng NineSlice/pixel border và live labels.

## Design review
Screenshot tất cả scene, đối chiếu đúng panel concept. Kiểm tra text tiếng Việt, pixel không blur, character không biến dạng, quái khác silhouette, UI không che gameplay. Chỉ chấp nhận asset đã kiểm tra; nếu có art chưa đạt, ghi rõ.

## Intro cinematic
Đọc INTRO_STORY.md. 6 shot pixel cinematic theo storyboard nguồn, chuyển động mây/camera/cánh quạt/năng lượng/HSK và nhân vật; phụ đề live text, nút Bỏ qua. HSK đúng mẫu bạc-đen, không dùng coin vàng.
