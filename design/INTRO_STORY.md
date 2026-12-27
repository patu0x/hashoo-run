# Hashoo Run — The Lost HSK
## Truyện mở đầu

Hashoo là một nhà thám hiểm nhỏ đang bay về quê hương trên chiếc máy bay chở một rương HSK. Khi đi ngang qua khu rừng cổ, những đồng HSK bất ngờ phát ánh sáng tím đồng nhịp với các ký hiệu trong mây. Một cơn bão năng lượng kéo đến, làm hệ thống máy bay ngừng hoạt động. Hashoo phải hạ cánh khẩn cấp. Khoang hàng bật mở trong quá trình rơi, HSK văng rải rác khắp cây cối, tàn tích và hang pha lê.

Hashoo thoát ra an toàn. Chiếc máy bay cần sửa, chiếc rương trống rỗng, nhưng con đường về nhà vẫn còn. Hashoo theo ánh bạc của các đồng HSK. Năng lượng từ HSK đã đánh thức những sinh vật canh giữ khu rừng; chúng giữ và nhặt HSK, không phải chỉ là quái vật vô cớ xuất hiện. Càng vào sâu, Hashoo nhận ra cơn bão không phải tai nạn ngẫu nhiên: Guardian đang cố ổn định một lõi năng lượng cổ bị mất cân bằng. Hashoo phải vừa thu hồi HSK vừa hiểu vì sao khu rừng phản ứng.

**Động lực:** Thu hồi HSK, sửa máy bay, tìm đường trở về. **Bí ẩn dài hạn:** HSK và lõi rừng có mối liên hệ gì? Guardian có thật sự là kẻ thù không? Có thể mở rộng thành các chapter về Forest Ruins, Crystal Caverns và Ancient Core; không cần triển khai chapter hoàn chỉnh trong MVP endless runner.

Giữ tông phiêu lưu dễ thương, kỳ bí, không máu me, không cảnh tử vong. Chiếc máy bay hư hỏng nhưng Hashoo sống sót.

## Intro cinematic — 24 giây, 6 đoạn (4s/đoạn)

| Thời gian | Shot / chuyển động | Phụ đề tiếng Việt (live text) |
|---|---|---|
| 0–4s | Máy bay nhỏ màu kem/tím bay trên rừng. Cloud parallax, cánh quạt quay, camera tracking. | Một chuyến bay trở về nhà... |
| 4–8s | Khoang lái. Hashoo đeo kính explorer, cạnh rương HSK, nhìn đường bay. | Hashoo mang theo một rương HSK quý giá. |
| 8–12s | Mây tím cuộn. Tia sét năng lượng, cánh quạt chậm, máy bay chao nhẹ, ánh rune phát sáng. | Nhưng cơn bão kỳ lạ đã thức tỉnh. |
| 12–16s | Khoang hàng bung, HSK rải xuống rừng, máy bay lao thấp rồi cut nhanh, không cho thấy va chạm đồ họa. | Chiếc rương bật mở. HSK rơi khắp khu rừng! |
| 16–20s | Xác máy bay hạ cánh khẩn cấp giữa cây, khói nhẹ, Hashoo bước ra an toàn. | Hashoo sống sót... nhưng những đồng HSK đã biến mất. |
| 20–24s | Hashoo nhặt HSK đầu tiên, nhìn vệt coin dẫn vào tàn tích, Guardian silhouette ở xa. Chuyển camera sang trái để chuẩn bị gameplay. | Tìm lại HSK. Khám phá khu rừng. Trở về nhà. |

Intro có nút Bỏ qua / Skip ngay, âm thanh tùy chọn (nếu có asset hợp lệ), tránh nhấp nháy mạnh. Khi intro kết thúc, vào gameplay, bắt đầu run với 0 HSK (đồng coin trong cutscene chỉ là minh họa động lực, không tính vào run). Lần đầu bấm Chơi ngay chạy Intro; các lần sau vào game trực tiếp, trong menu có nút Xem lại câu chuyện nếu muốn. Cờ introSeen v1 lưu local. Không tua intro mỗi lần game over; restart nhanh.

## In-game story cues
- Quái giữ HSK: hạ quái thì đồng HSK thực sự rơi xuống đường, người chơi phải nhặt.
- Mốc Power Crystal: cảnh nền thay đổi theo quãng đường, cho thấy rune/HSK phản ứng, không ngắt nhịp.
- Boss Guardian: xuất hiện vì Hashoo vào vùng lõi; telegraph trước đòn đánh, khi thắng phóng ra nhóm HSK.
- Kết thúc lượt: “HSK thu hồi”, “Quãng đường”, “Quái đã đánh bại”, “Boss”, “Combo cao nhất”. Không giải thích rằng Hashoo đã mất hết coin vĩnh viễn; lượt mới thử lại.
- Chế độ endless là luyện/thu hồi theo mỗi lượt, chưa có story ending; sau này có thể thêm campaign sửa máy bay với mục tiêu hữu hạn.

## Design HSK coin
Dùng đúng biểu tượng trong `hsk-reference.webp`: mặt đen, viền bạc kim loại, ký hiệu hình học trắng ở giữa. Màu bạc trắng nổi trên nền tím. Chuyển sang pixel art, không dùng vàng/ngôi sao/$, không vẽ logo tùy ý. Coin xoay 6 frame pixel, icon HUD 24×24. Đọc ASSET_MANIFEST.json. Artwork tham chiếu không phải sản phẩm khớp ô 24×24.

## Cutscene source preview
Intro storyboard là một bảng 3×2 shot dựng riêng theo câu chuyện, là nguồn art cho animatic, không phải animation hoàn chỉnh hay sprite sheet. Codex dùng từng shot/camera layer và dựng lại chuyển động máy bay, Hashoo, mây, chớp, HSK rơi, particle, chuyển cảnh. Không dùng ảnh concept tổng thể của UI làm intro.
