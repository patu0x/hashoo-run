# Artwork source — chưa phải sprite production

## hashoo-explorer-poses-source.png
Artwork mới theo concept và hình gốc, 8 cột × 4 hàng, 32 tư thế nguồn. Ý định thứ tự:
1. 8 tư thế chạy.
2. 4 idle và 4 jump.
3. 4 duck và 4 cast.
4. 4 hit và 4 defeat.

Các frame chưa có lưới 64×64 chuẩn, một số tư thế giống nhau hoặc có viền alpha chưa sạch. Đây là **nguồn tham khảo để chỉnh/cắt và tạo thêm frame**, không phải animation hoàn chỉnh. Cần kiểm tra từng frame, căn baseline/anchor, làm sạch vùng ngoài nhân vật, bổ sung frame còn thiếu theo manifest. Không dùng cả sheet như một sprite, không đánh dấu là đã hoàn thiện.

Nếu kỹ năng/công cụ ảnh không thể tạo asset sạch, yêu cầu người dùng bổ sung sprite sheet đã chuẩn hóa.

## enemies-boss-design-source.png
Bộ mẫu thiết kế 6 quái/boss theo concept: hàng trên nấm đỏ, slime xanh, Void Eye; hàng dưới Imp, Crystal Golem, Guardian. Hình là concept nhân vật tĩnh, chưa có animation, nền/viền phát sáng cần tách sạch, kích thước và vùng ô không phải chuẩn game. Dùng để giữ đặc điểm hình thể khi tạo từng sprite riêng. Đừng import cả ảnh như spritesheet hoặc coi sáu ảnh tĩnh là animation.

## intro-storyboard-source.png
Bộ 6 cảnh pixel art theo câu chuyện Lost HSK, 3 cột × 2 hàng; artwork là storyboard nguồn, không phải sprite sheet hay animation riêng. Đọc INTRO_STORY.md để biết thời gian/camera/subtitle. Các panel thực tế hẹp hơn 16:9; animatic tham khảo dùng pan/crop khung, không kéo giãn. Dựng scene game cuối từ từng shot/layer, mây/plane/HSK/Hashoo riêng.
