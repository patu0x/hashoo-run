# Âm thanh Hashoo Run

Trình phát dùng tệp WAV cục bộ. Nhạc bắt đầu sau thao tác đầu tiên. Người chơi đổi âm lượng nhạc, hiệu ứng và tắt tiếng trong Cài đặt khi có tệp âm thanh. Nhạc intro phát một lần, còn nhạc menu, đi màn và đấu boss lặp lại.

| Tệp | Cách dùng |
|---|---|
| `music-menu.wav` | Vòng nhạc menu |
| `music-run.wav` | Vòng nhạc đi màn |
| `music-boss.wav` | Vòng nhạc đấu boss |
| `music-intro.wav` | Âm thanh của intro 24 giây |
| `sfx-swing.wav` | Vung đòn đánh thường |
| `sfx-hit.wav` | Va chạm hoặc nhận sát thương |
| `sfx-pickup.wav` | Nhặt HSK, năng lượng hoặc máu |
| `sfx-jump.wav` | Hashoo rời mặt đất |
| `sfx-cast.wav` | Chưởng |
| `sfx-ultimate.wav` | Tuyệt chiêu |
| `sfx-boss-warning.wav` | Tiếng lấy đà dùng chung của boss |
| `sfx-button.wav` | Tiếng nút giao diện |
| `sfx-game-over.wav` | Kết thúc lượt do hết máu |

Sound đã tạo bốn bản 24 giây và một bản 18 giây chứa chín hiệu ứng. Bản hiệu ứng cần được cắt từ nguồn thành WAV riêng, kiểm tra vị trí từng âm trước khi nhập. Thứ tự dự kiến theo khung hai giây là vung đòn, va chạm, HSK, nhảy, chưởng, tuyệt chiêu, boss lấy đà, nút và hết máu. Phiên hiện tại chưa có tệp nào được tải từ Sound về workspace. Manifest vẫn ghi `missing` cho các tệp này.
