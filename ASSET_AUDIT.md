# Asset audit — HASHOO RUN

Kiểm tra filesystem: 2026-12-27T07:02:05.796Z. Tổng 102 production asset.

Thiếu: 33. Có nhưng chưa duyệt: 69. Sai PNG/kích thước: 0.

Chỉ kiểm tra tồn tại/header/kích thước; không chứng minh alpha sạch, frame đúng, animation, seams hoặc quyền sử dụng. Không thay đổi status trong manifest gốc.

## Nguồn có sẵn

- `assets/source/hashoo-explorer-poses-source.png`: có; 8x4 source poses; not registered. Check background/alpha edges, foot baseline, animation distinctness; produce individual sheets.
- `assets/source/enemies-boss-design-source.png`: có; 3x2 enemy designs; not registered. Static concepts only; generate individually with alpha and proper animations.
- `design/hsk-reference.webp`: có; official_user_reference. Use exact user-provided HSK emblem and colors; not game sprite.
- `assets/source/intro-storyboard-source.png`: có; 3x2 six scenes. Source art for animatic; not six registered 960x540 production scenes.
- `assets/source/mvp-bat-attack-death-source.png`: có; New generated candidate art. Source of supplied MVP assets. Normalized sprites/props in registered production paths; visual runtime review pending.
- `assets/source/mvp-enemy-actions-source.png`: có; New generated candidate art. Source of supplied MVP assets. Normalized sprites/props in registered production paths; visual runtime review pending.
- `assets/source/mvp-forest-layers-source.png`: có; New generated candidate art. Source of supplied MVP assets. Normalized sprites/props in registered production paths; visual runtime review pending.
- `assets/source/mvp-hashoo-actions-source.png`: có; New generated candidate art. Source of supplied MVP assets. Normalized sprites/props in registered production paths; visual runtime review pending.
- `assets/source/mvp-hashoo-air-defeat-source.png`: có; New generated candidate art. Source of supplied MVP assets. Normalized sprites/props in registered production paths; visual runtime review pending.
- `assets/source/mvp-intro-props-source.png`: có; New generated candidate art. Source of supplied MVP assets. Normalized sprites/props in registered production paths; visual runtime review pending.
- `assets/source/mvp-menu-world-source.png`: có; New generated candidate art. Source of supplied MVP assets. Normalized sprites/props in registered production paths; visual runtime review pending.

Hai ảnh design/concept.png và design/character-original.png đã được mở để đối chiếu; không phải production art. preview/Hashoo_Run_Intro_Animatic.mp4 chỉ là animatic tham khảo.

## Danh sách production

| Mốc | Path chính xác | Toàn ảnh (px) | Frame / ô / grid | Audit | Mẫu hình / điều kiện |
|---|---|---|---|---|---|
| mvp | `assets/bosses/guardian-poses.png` | 768×128 | 6 × 128×128; 6×1 | exists-unreviewed | Playable Guardian state poses: guard, slam warning, slam, crystal attack, exposed, defeated. Baseline y=120. Dedicated full animation strips are still pending. |
| mvp | `assets/backgrounds/forest-gate.png` | 112×120 | — | exists-unreviewed | Forest exit portal on a transparent background. Bottom center anchor. |
| mvp | `assets/characters/hashoo-melee.png` | 384×64 | 6 × 64×64; 6×1 | exists-unreviewed | Right-facing close hand swipe. Common foot baseline y=58. Separate slash effect. |
| mvp | `assets/characters/hashoo-idle.png` | 256×64 | 4 × 64×64; 4×1 | exists-unreviewed | Right-facing explorer skin, common foot baseline y=58; effects separate; alpha. |
| mvp | `assets/characters/hashoo-run.png` | 512×64 | 8 × 64×64; 8×1 | exists-unreviewed | Right-facing explorer skin, common foot baseline y=58; effects separate; alpha. |
| mvp | `assets/characters/hashoo-jump.png` | 384×64 | 6 × 64×64; 6×1 | exists-unreviewed | Right-facing explorer skin, common foot baseline y=58; effects separate; alpha. |
| mvp | `assets/characters/hashoo-land.png` | 256×64 | 4 × 64×64; 4×1 | exists-unreviewed | Right-facing explorer skin, common foot baseline y=58; effects separate; alpha. |
| mvp | `assets/characters/hashoo-duck.png` | 256×64 | 4 × 64×64; 4×1 | exists-unreviewed | Right-facing explorer skin, common foot baseline y=58; effects separate; alpha. |
| mvp | `assets/characters/hashoo-cast-run.png` | 384×64 | 6 × 64×64; 6×1 | exists-unreviewed | Right-facing explorer skin, common foot baseline y=58; effects separate; alpha. |
| mvp | `assets/characters/hashoo-cast-air.png` | 384×64 | 6 × 64×64; 6×1 | exists-unreviewed | Right-facing explorer skin, common foot baseline y=58; effects separate; alpha. |
| polish | `assets/characters/hashoo-charge.png` | 512×64 | 8 × 64×64; 8×1 | missing | Right-facing explorer skin, common foot baseline y=58; effects separate; alpha. |
| mvp | `assets/characters/hashoo-ultimate.png` | 512×64 | 8 × 64×64; 8×1 | exists-unreviewed | Right-facing explorer skin, common foot baseline y=58; effects separate; alpha. |
| mvp | `assets/characters/hashoo-hit.png` | 256×64 | 4 × 64×64; 4×1 | exists-unreviewed | Right-facing explorer skin, common foot baseline y=58; effects separate; alpha. |
| mvp | `assets/characters/hashoo-defeat.png` | 384×64 | 6 × 64×64; 6×1 | exists-unreviewed | Right-facing explorer skin, common foot baseline y=58; effects separate; alpha. |
| polish | `assets/characters/hashoo-celebrate.png` | 384×64 | 6 × 64×64; 6×1 | missing | Right-facing explorer skin, common foot baseline y=58; effects separate; alpha. |
| mvp | `assets/characters/hashoo-menu-idle.png` | 768×192 | 4 × 192×192; 4×1 | exists-unreviewed | Original menu character art, frontal 3/4, on transparent background. |
| mvp | `assets/enemies/mushroom-move.png` | 288×48 | 6 × 48×48; 6×1 | exists-unreviewed | Left-facing, constant anchor/baseline for all sheets of this enemy. |
| mvp | `assets/enemies/mushroom-hit.png` | 144×48 | 3 × 48×48; 3×1 | exists-unreviewed | Left-facing, constant anchor/baseline for all sheets of this enemy. |
| mvp | `assets/enemies/mushroom-death.png` | 240×48 | 5 × 48×48; 5×1 | exists-unreviewed | Left-facing, constant anchor/baseline for all sheets of this enemy. |
| mvp | `assets/enemies/slime-move.png` | 288×48 | 6 × 48×48; 6×1 | exists-unreviewed | Left-facing, constant anchor/baseline for all sheets of this enemy. |
| mvp | `assets/enemies/slime-hit.png` | 144×48 | 3 × 48×48; 3×1 | exists-unreviewed | Left-facing, constant anchor/baseline for all sheets of this enemy. |
| mvp | `assets/enemies/slime-death.png` | 240×48 | 5 × 48×48; 5×1 | exists-unreviewed | Left-facing, constant anchor/baseline for all sheets of this enemy. |
| mvp | `assets/enemies/void-eye-move.png` | 384×64 | 6 × 64×64; 6×1 | exists-unreviewed | Left-facing, constant anchor/baseline for all sheets of this enemy. |
| mvp | `assets/enemies/void-eye-attack.png` | 384×64 | 6 × 64×64; 6×1 | exists-unreviewed | Left-facing, constant anchor/baseline for all sheets of this enemy. |
| mvp | `assets/enemies/void-eye-hit.png` | 192×64 | 3 × 64×64; 3×1 | exists-unreviewed | Left-facing, constant anchor/baseline for all sheets of this enemy. |
| mvp | `assets/enemies/void-eye-death.png` | 320×64 | 5 × 64×64; 5×1 | exists-unreviewed | Left-facing, constant anchor/baseline for all sheets of this enemy. |
| expansion | `assets/enemies/imp-move.png` | 384×64 | 6 × 64×64; 6×1 | missing | Left-facing, constant anchor/baseline for all sheets of this enemy. |
| expansion | `assets/enemies/imp-attack.png` | 384×64 | 6 × 64×64; 6×1 | missing | Left-facing, constant anchor/baseline for all sheets of this enemy. |
| expansion | `assets/enemies/imp-hit.png` | 192×64 | 3 × 64×64; 3×1 | missing | Left-facing, constant anchor/baseline for all sheets of this enemy. |
| expansion | `assets/enemies/imp-death.png` | 320×64 | 5 × 64×64; 5×1 | missing | Left-facing, constant anchor/baseline for all sheets of this enemy. |
| expansion | `assets/enemies/crystal-golem-move.png` | 384×64 | 6 × 64×64; 6×1 | missing | Left-facing, constant anchor/baseline for all sheets of this enemy. |
| expansion | `assets/enemies/crystal-golem-attack.png` | 512×64 | 8 × 64×64; 8×1 | missing | Left-facing, constant anchor/baseline for all sheets of this enemy. |
| expansion | `assets/enemies/crystal-golem-hit.png` | 256×64 | 4 × 64×64; 4×1 | missing | Left-facing, constant anchor/baseline for all sheets of this enemy. |
| expansion | `assets/enemies/crystal-golem-death.png` | 384×64 | 6 × 64×64; 6×1 | missing | Left-facing, constant anchor/baseline for all sheets of this enemy. |
| boss | `assets/bosses/guardian-idle.png` | 768×128 | 6 × 128×128; 6×1 | missing | Left-facing moss-covered violet crystal guardian; constant foot baseline y=120. |
| boss | `assets/bosses/guardian-telegraph.png` | 768×128 | 6 × 128×128; 6×1 | missing | Left-facing moss-covered violet crystal guardian; constant foot baseline y=120. |
| boss | `assets/bosses/guardian-slam.png` | 1024×128 | 8 × 128×128; 8×1 | missing | Left-facing moss-covered violet crystal guardian; constant foot baseline y=120. |
| boss | `assets/bosses/guardian-crystal-shot.png` | 1024×128 | 8 × 128×128; 8×1 | missing | Left-facing moss-covered violet crystal guardian; constant foot baseline y=120. |
| boss | `assets/bosses/guardian-hit.png` | 512×128 | 4 × 128×128; 4×1 | missing | Left-facing moss-covered violet crystal guardian; constant foot baseline y=120. |
| boss | `assets/bosses/guardian-defeat.png` | 1024×128 | 8 × 128×128; 8×1 | missing | Left-facing moss-covered violet crystal guardian; constant foot baseline y=120. |
| mvp | `assets/backgrounds/menu-world.png` | 960×540 | — | exists-unreviewed | Standalone menu background without character, logo, text, buttons. |
| mvp | `assets/backgrounds/forest-far.png` | 480×270 | — | exists-unreviewed | Seamless horizontal repeat, no gameplay obstacles; no text. |
| mvp | `assets/backgrounds/forest-middle.png` | 480×270 | — | exists-unreviewed | Seamless horizontal repeat, no gameplay obstacles; no text. |
| mvp | `assets/backgrounds/forest-near.png` | 480×270 | — | exists-unreviewed | Seamless horizontal repeat, no gameplay obstacles; no text. |
| mvp | `assets/terrain/forest-tiles.png` | 256×128 | — | exists-unreviewed | 32x32 tiles, 8 columns, 4 rows; grass/top edge, dirt, platform caps, bridge, decoration; consistent boundaries. |
| polish | `assets/backgrounds/crystal-cave-far.png` | 480×270 | — | exists-unreviewed | Seamless horizontal repeat, no gameplay obstacles; no text. |
| polish | `assets/backgrounds/crystal-cave-middle.png` | 480×270 | — | missing | Seamless horizontal repeat, no gameplay obstacles; no text. |
| polish | `assets/backgrounds/crystal-cave-near.png` | 480×270 | — | missing | Seamless horizontal repeat, no gameplay obstacles; no text. |
| polish | `assets/terrain/crystal-cave-tiles.png` | 256×128 | — | exists-unreviewed | 32x32 tiles, 8 columns, 4 rows; grass/top edge, dirt, platform caps, bridge, decoration; consistent boundaries. |
| polish | `assets/backgrounds/ruins-far.png` | 480×270 | — | exists-unreviewed | Seamless horizontal repeat, no gameplay obstacles; no text. |
| polish | `assets/backgrounds/ruins-middle.png` | 480×270 | — | missing | Seamless horizontal repeat, no gameplay obstacles; no text. |
| polish | `assets/backgrounds/ruins-near.png` | 480×270 | — | missing | Seamless horizontal repeat, no gameplay obstacles; no text. |
| polish | `assets/terrain/ruins-tiles.png` | 256×128 | — | exists-unreviewed | 32x32 tiles, 8 columns, 4 rows; grass/top edge, dirt, platform caps, bridge, decoration; consistent boundaries. |
| mvp | `assets/effects/projectile.png` | 192×24 | 4 × 48×24; 4×1 | exists-unreviewed | Transparent pixel VFX; no character/monster baked into texture. |
| mvp | `assets/effects/cast-flash.png` | 192×48 | 4 × 48×48; 4×1 | exists-unreviewed | Transparent pixel VFX; no character/monster baked into texture. |
| mvp | `assets/effects/impact.png` | 288×48 | 6 × 48×48; 6×1 | exists-unreviewed | Transparent pixel VFX; no character/monster baked into texture. |
| mvp | `assets/effects/ultimate-beam.png` | 1280×64 | 8 × 160×64; 8×1 | exists-unreviewed | Transparent pixel VFX; no character/monster baked into texture. |
| mvp | `assets/effects/enemy-shot.png` | 96×24 | 4 × 24×24; 4×1 | exists-unreviewed | Transparent pixel VFX; no character/monster baked into texture. |
| mvp | `assets/effects/dust.png` | 192×32 | 6 × 32×32; 6×1 | exists-unreviewed | Transparent pixel VFX; no character/monster baked into texture. |
| mvp | `assets/effects/pickup-sparkle.png` | 192×32 | 6 × 32×32; 6×1 | exists-unreviewed | Transparent pixel VFX; no character/monster baked into texture. |
| boss | `assets/effects/shockwave.png` | 576×32 | 6 × 96×32; 6×1 | missing | Transparent pixel VFX; no character/monster baked into texture. |
| mvp | `assets/collectibles/hsk-coin.png` | 144×24 | 6 × 24×24; 6×1 | exists-unreviewed | Black face, silver rim, white geometric HSK emblem from design/hsk-reference.webp. 6 spin frames. Transparent. |
| mvp | `assets/collectibles/crystal.png` | 96×24 | 4 × 24×24; 4×1 | exists-unreviewed | Centered, consistent pickup hitbox. |
| mvp | `assets/collectibles/heart.png` | 96×24 | 4 × 24×24; 4×1 | exists-unreviewed | Centered, consistent pickup hitbox. |
| mvp | `assets/collectibles/shield.png` | 96×24 | 4 × 24×24; 4×1 | exists-unreviewed | Centered, consistent pickup hitbox. |
| mvp | `assets/ui/logo.png` | 384×144 | — | exists-unreviewed | Original Hashoo Run logo, violet/gold pixel wordmark. Only logo can have baked lettering. |
| mvp | `assets/ui/panel.png` | 64×64 | — | exists-unreviewed | Dark violet 9-slice panel, 12px border. No text. |
| mvp | `assets/ui/button-primary.png` | 96×32 | — | exists-unreviewed | Gold pixel bevel 9-slice, 10px border. No text. |
| mvp | `assets/ui/button-secondary.png` | 96×32 | — | exists-unreviewed | Purple pixel bevel 9-slice, 10px border. No text. |
| mvp | `assets/ui/button-pressed.png` | 96×32 | — | exists-unreviewed | Pressed state pixel bevel. No text. |
| mvp | `assets/ui/banner.png` | 192×48 | — | exists-unreviewed | Purple banner with gold tiny stars, no text. |
| mvp | `assets/ui/avatar.png` | 48×48 | — | exists-unreviewed | Hashoo explorer face transparent. |
| mvp | `assets/ui/hud-heart-full.png` | 24×24 | — | exists-unreviewed | Red pixel heart. |
| mvp | `assets/ui/hud-heart-empty.png` | 24×24 | — | exists-unreviewed | Empty pixel heart. |
| mvp | `assets/ui/hud-energy.png` | 128×16 | — | exists-unreviewed | Energy bar frame, blank center; fill rendered separately. |
| mvp | `assets/ui/icon-settings.png` | 24×24 | — | exists-unreviewed | Gear pixel icon. |
| mvp | `assets/ui/icon-pause.png` | 24×24 | — | exists-unreviewed | Pause pixel icon. |
| mvp | `assets/ui/icon-sound.png` | 24×24 | — | exists-unreviewed | Unmuted speaker pixel icon. |
| mvp | `assets/ui/icon-muted.png` | 24×24 | — | exists-unreviewed | Muted speaker pixel icon. |
| mvp | `assets/ui/icon-home.png` | 24×24 | — | exists-unreviewed | Home pixel icon. |
| mvp | `assets/ui/icon-trophy.png` | 24×24 | — | exists-unreviewed | Gold trophy pixel icon. |
| mvp | `assets/ui/icon-lock.png` | 24×24 | — | exists-unreviewed | Lock pixel icon. |
| mvp | `assets/ui/keycap.png` | 32×32 | — | exists-unreviewed | Pixel keycap blank. Live letter above it. |
| polish | `assets/audio/sfx-jump.ogg` | Theo format / license | — | missing | Original or licensed SFX; no ripped game audio. |
| polish | `assets/audio/sfx-cast.ogg` | Theo format / license | — | missing | Original or licensed SFX; no ripped game audio. |
| polish | `assets/audio/sfx-hit.ogg` | Theo format / license | — | missing | Original or licensed SFX; no ripped game audio. |
| polish | `assets/audio/sfx-pickup.ogg` | Theo format / license | — | missing | Original or licensed SFX; no ripped game audio. |
| polish | `assets/audio/sfx-game-over.ogg` | Theo format / license | — | missing | Original or licensed SFX; no ripped game audio. |
| polish | `assets/audio/sfx-ultimate.ogg` | Theo format / license | — | missing | Original or licensed SFX; no ripped game audio. |
| polish | `assets/audio/sfx-boss-warning.ogg` | Theo format / license | — | missing | Original or licensed SFX; no ripped game audio. |
| polish | `assets/audio/sfx-button.ogg` | Theo format / license | — | missing | Original or licensed SFX; no ripped game audio. |
| polish | `assets/audio/music-menu.ogg` | Theo format / license | — | missing | Original or licensed loop; seamless where possible. |
| polish | `assets/audio/music-run.ogg` | Theo format / license | — | missing | Original or licensed loop; seamless where possible. |
| polish | `assets/audio/music-boss.ogg` | Theo format / license | — | missing | Original or licensed loop; seamless where possible. |
| polish | `assets/fonts/ui.woff2` | Theo format / license | — | missing | Verified Vietnamese glyphs and license. |
| mvp | `assets/ui/hud-hsk.png` | 24×24 | — | exists-unreviewed | Black-silver HSK coin icon with reference white mark. |
| mvp | `assets/intro/01-flight.png` | 960×540 | — | exists-unreviewed | Independent full-frame shot or composited layers; see INTRO_STORY.md. No text. |
| mvp | `assets/intro/02-cockpit.png` | 960×540 | — | exists-unreviewed | Independent full-frame shot or composited layers; see INTRO_STORY.md. No text. |
| mvp | `assets/intro/03-storm.png` | 960×540 | — | exists-unreviewed | Independent full-frame shot or composited layers; see INTRO_STORY.md. No text. |
| mvp | `assets/intro/04-hsk-scatter.png` | 960×540 | — | exists-unreviewed | Independent full-frame shot or composited layers; see INTRO_STORY.md. No text. |
| mvp | `assets/intro/05-landing.png` | 960×540 | — | exists-unreviewed | Independent full-frame shot or composited layers; see INTRO_STORY.md. No text. |
| mvp | `assets/intro/06-forest-discovery.png` | 960×540 | — | exists-unreviewed | Independent full-frame shot or composited layers; see INTRO_STORY.md. No text. |

## Điều kiện nhập

- Sprite PNG RGBA nền trong, margin/spacing 0; thứ tự trái sang phải rồi trên xuống dưới. Baseline Hashoo y=58, Guardian y=120; frame không đổi anchor.
- Hashoo tròn tím, ụ tai ngắn, kính xanh, balô nâu; animation từng hành động theo ASSET_PROMPTS.md. Không lặp một hình tĩnh để giả đủ frame.
- Quái từng silhouette riêng; VFX tách khỏi body. HSK bạc–đen theo design/hsk-reference.webp, không coin vàng.
- Intro sáu shot đúng storyboard với layer plane/propeller/cloud/storm/HSK/Hashoo để chuyển động độc lập; ảnh full-frame tĩnh chưa đáp ứng cutscene cuối.
- Xem frame 100%/300% và animation trong preview trước khi đánh dấu ready. Background thử lặp ngang; tiles thử 3×3.
- Font có dấu tiếng Việt và license; audio nguyên bản/hợp lệ. Tạm im lặng khi thiếu audio.

## Bổ sung ưu tiên nếu tạo ảnh bị chặn

Cần trước: Hashoo run/idle/jump/duck/cast/hit/defeat, mushroom/slime move/hit/death, forest far/middle/near + tiles, projectile/impact và HSK pickup/HUD. Tiếp theo UI/menu và sáu shot intro; boss sau slice. Dùng đúng từng path/kích thước/frame trong bảng, không gửi lại collage hoặc ảnh reference để thay thế sprite.
