# Hashoo run — generation record v1

Ngày tạo: 2026-12-27 (Asia/Saigon). Công cụ: image_gen tích hợp, không dùng CLI/API key. Input reference: design/concept.png (style/explorer), design/character-original.png (identity). Người dùng yêu cầu tạo asset gốc từ reference trong workspace.

Raw output: `assets/source/hashoo-run-generated-v1.png` (2172×724). Đã sao chép từ output imagegen, giữ nguyên file gốc. Candidate: `assets/review/hashoo-run-candidate.png` (512×64), tạo bởi `tools/prepare-run.mjs`: đăng ký 8 alpha island, scale thống nhất nearest, căn baseline 58, threshold alpha 180, không kéo giãn riêng chiều hoặc lặp frame.

Chưa duyệt production: chưa có gameplay để kiểm tra silhouette/animation/hitbox trong ngữ cảnh. Raw không phải sheet đúng grid; candidate không được tự chuyển thành production. Nguồn tạo ảnh có nhiều màu trung gian; cần duyệt cluster/palette, anchor tay/balô và chuyển động trước khi chấp nhận.

## Prompt gửi công cụ (nguyên văn)

Create a production source sprite strip for HASHOO RUN. Reference images: concept.png supplies approved crisp detailed pixel style and explorer costume; character-original.png supplies mascot identity only, not 3D style. Single asset: hashoo-run, exactly 8 different running gait frames in one horizontal row, right-facing 3/4. Target cells 64x64 (512x64 strip), consistent feet baseline y=58 and anchor x=32, body 40-48px high; transparent empty space. Purple rounded chubby mascot, two SHORT round ear/antenna lobes (never rabbit ears), black oval eyes, tiny smile, stumpy limbs, blue goggles on forehead, brown compact backpack, violet clothing with white H. Dark-purple pixel outlines, intentional square pixel clusters, stepped shading, top-left light, coherent lavender/cyan/brown palette matching reference. Eight genuinely distinct gait poses alternating feet with backpack lag and modest bounce; keep face/body scale and anchor invariant. No effects, projectile, scenery, grid lines, labels, cup, watermark, blur, 3D, vector curves, or baked checkerboard. Use references solely to draw new original game sprite art; never crop the concept collage.

Tool options: referenced_image_paths = design/concept.png + design/character-original.png; transparent_background = true.
