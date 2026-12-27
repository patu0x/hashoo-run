# Asset provenance
| File | Nguồn | Trạng thái |
|---|---|---|
| design/concept.png | Concept Hashoo Run đã được tạo và duyệt trong cuộc trò chuyện | Tham chiếu |
| design/character-original.png | Hình mascot tím nâng cúp lưu từ cuộc trò chuyện của người dùng | Tham chiếu |
| Production assets khác | Chưa hoàn tất | Đọc manifest; bổ sung nguồn/giấy phép khi nhập |

| assets/source/hashoo-explorer-poses-source.png | Image generation, tham chiếu concept + mascot gốc | Nguồn 32 pose chưa chuẩn hóa/kiểm định |

| assets/source/enemies-boss-design-source.png | Image generation, tham chiếu concept | Nguồn thiết kế 5 quái thường và 1 boss, chưa có animation hoặc alpha chuẩn |

| design/hsk-reference.webp | Hình đồng HSK do người dùng cung cấp | Reference |
| assets/source/intro-storyboard-source.png | Image generation dựa trên ảnh concept, Hashoo gốc và HSK | 6 shot nguồn, chưa có animation độc lập |

| assets/source/hashoo-run-generated-v1.png | image_gen tích hợp, 2026-12-27, reference concept + mascot của người dùng | Nguồn mới 8 pose chạy 2172×724; chưa production; prompt ở file .prompt.md cạnh ảnh |
| assets/review/hashoo-run-candidate.png | Chuẩn hóa nguồn v1 bằng tools/prepare-run.mjs: grid 8×1, ô 64×64, nearest, baseline 58 | Ứng viên kiểm định; không được đánh dấu ready; report JSON cạnh ảnh |
| assets/source/hashoo-melee-generated-v1.png | image_gen tích hợp, tham chiếu sprite run và mascot gốc do người dùng cung cấp | Nguồn 6 pose quét tay. Ghi chú và prompt ở cạnh ảnh. |
| assets/characters/hashoo-melee.png | `node tools/prepare-run.mjs --melee`: 6 ô 64×64, baseline 58, nearest, alpha và palette giới hạn | Ứng viên dùng cho đoạn thử. Vệt chém tạo riêng trong game. |
| assets/source/forest-gate-generated-v1.png | image_gen tích hợp. Dùng forest-near và menu-world làm tham chiếu màu, vật liệu, tán rêu. | Ảnh nguồn, prompt cạnh file. |
| assets/backgrounds/forest-gate.png | `node tools/prepare-gate.mjs`: cắt contour alpha, nearest, giới hạn palette, neo giữa chân cổng trong ô 112×120. | Cổng pha lê ứng viên tích hợp ở cuối chặng. |
| assets/source/ruins-far-generated-v1.png và assets/source/crystal-cave-far-generated-v1.png | ImageGen tích hợp, tham chiếu forest-far để giữ kích cỡ pixel. Tạo riêng nền tàn tích đá vào hoàng hôn và hang basalt có hồ pha lê cyan/tím. | Ảnh nguồn cho hai màn mới. |
| assets/backgrounds/ruins-far.png và assets/backgrounds/crystal-cave-far.png | `node tools/prepare-chapters.mjs`: crop 16:9, giảm nearest tới 480×270 và cân hai cạnh cuộn ngang. | Nền ứng viên đã tích hợp. |
| assets/terrain/ruins-tiles.png và assets/terrain/crystal-cave-tiles.png | Đổi palette raster của forest-tiles.png theo đá sa thạch và basalt xanh; giữ lưới, alpha, mép sàn. | Biến thể atlas từ art dự án. |
| assets/source/guardian-poses-generated-v1.png | ImageGen tích hợp với mẫu Guardian trong enemies-boss-design-source.png và bối cảnh Hang Pha Lê. | Sáu tư thế gốc. |
| assets/bosses/guardian-poses.png | `node tools/prepare-run.mjs --guardian`: tách pose, nearest, palette và alpha; 6 ô 128×128, baseline 120. | Sheet ứng viên đang dùng trong game. Các strip animation đầy đủ theo manifest vẫn còn thiếu. |

| `assets/source/{swamp,forge,observatory}-far-generated-v1.png` | ImageGen tích hợp. Ba cảnh gốc riêng với rừng ngập sương xanh, xưởng rèn dưới ánh lửa và đài thiên văn trong tuyết đêm. | `tools/prepare-chapters.mjs` tạo nền 480×270 và các biến thể atlas địa hình từ atlas gốc. |
| `assets/source/{forge-warden,astral-sentinel}-poses-generated-v1.png` | ImageGen tích hợp. Sáu tư thế riêng cho thiết giáp lò rèn và hộ vệ cơ khí đài thiên văn. | `tools/prepare-bosses.mjs` tách alpha, căn 6 ô 128×128 với chân ở y=120. Sheet ứng viên đang dùng trong game. |
| `assets/source/intro-landing-clean-generated-v1.png` | ImageGen tích hợp, sửa ảnh cảnh hạ cánh gốc. [Prompt](source/intro-landing-clean-generated-v1.prompt.md). | Bản 960×540 dùng trong intro là `assets/intro/05-landing-clean.png`. Hashoo chạy bằng sheet riêng. |

Không sử dụng font tải ngoài, nhạc, SFX hoặc asset bên thứ ba trong bản preview. Tahoma/Arial là font hệ thống hiển thị, không sao chép/phân phối file font. Phaser và dependency có giấy phép trong package tương ứng; package-lock.json ghi phiên bản thực.
