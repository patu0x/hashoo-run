# Artwork generation prompts
These are reusable prompts for an authorized image generator in the user's workflow. Attach concept.png + character-original.png when making Hashoo. For environments/enemies, attach concept.png. Generate separate art per group and split only a deliberately created source sheet after confirming registration. Do not slice the concept collage itself. The final exact production paths/frames are in ASSET_MANIFEST.json.

## Global style prefix
Original high-quality 2D fantasy pixel art for Hashoo Run. Crisp intentional square pixels, dark purple outlines, cohesive lavender/gold/cyan/forest palette and stepped shading, high contrast readable silhouettes, top-left lighting. Match the attached approved Hashoo Run concept. No 3D render, SVG/vector curves, blur, anti-aliased edges, gradients pretending to be pixel art, watermarks, text, existing game characters or game assets. For standalone sprites use transparent background and consistent baseline. Keep enough empty space around every cell. No grid marks, labels, or baked UI text unless making the logo. Use exact regular grid with consistent scale; if generated dimensions differ, re-register to required cell after inspecting each frame.

## Character — Hashoo explorer
Source reference identity: purple rounded chubby body, two short rounded ear/antenna lobes, black oval eyes, little smile, stumpy hands and feet. Match approved explorer outfit: blue round goggles resting atop forehead, brown compact backpack, violet scarf/strap, white H. Cute confident explorer, face never changes species. Right-facing 3/4 side view in game; no cup.
Generate a separate horizontal sprite strip per animation:
- idle 4: breathing, blink, soft idle; consistent feet.
- run 8: full gait cycle, each foot clearly alternating, slight body bounce and backpack lag.
- jump 6: pre-crouch, takeoff, rise, apex, descent, pre-land. Character does not shift across cells; engine handles physical trajectory.
- land 4: compression, rebound, settle.
- duck 4: lower body, goggles and ears follow pose; distinct low silhouette.
- cast-run 6: mid-run hand forward, brief recoil, recover; no projectile drawn.
- cast-air 6: airborne casting pose, same character proportions.
- charge 8: hands together, anticipation; aura separate.
- ultimate 8: strong forward thrust, recoil and recovery; beam separate.
- hit 4: surprise and recoil, no permanent injury.
- defeat 6: stumble, fall, settle; consistent logical ground anchor.
- celebrate 6: joyful small bounce or fist pump.
Each sheet has 64×64 final cells, foot baseline y=58 and anchor near x=32. Transparent unused pixels. Specific frame counts in manifest. 
Menu Hashoo: four idle frames 192×192 target cells, bigger 3/4 frontal hero with expressive eyes, same outfit, subtle breath and blink, transparent with no baked platform or UI.

## Enemies
Generate one enemy at a time using individual strips for each animation as manifest; characters face left toward Hashoo. Keep body scale, palette and anchor across all sheets.
- Mushroom: rounded red cap with 4–6 cream pixel spots, tan body, small determined eyes, short rooted feet. Move cycle, impact and pop/despawn. 48×48 target cells.
- Slime: luminous green jelly creature, angular pixel highlights, black eyes and squash/stretch bounce. No same silhouette as Hashoo. 48×48.
- Void Eye: one large amber iris on deep violet body, pointed ears/horns, two bat wings with distinct flapping poses, charged blink/attack telegraph. 64×64.
- Imp: tiny purple horned forest spirit, clawed feet and mischievous eyes, clear wind-up, lunge, recover. 64×64.
- Crystal Golem: jagged dark violet boulder armor, amethyst crystals protruding from back, moss patches, large hands and glowing eyes, heavy steps and wind-up. 64×64.

## Boss — Ancient Guardian
Large original moss-covered stone guardian with lavender crystal formations, chunky shoulder plates, glowing eyes, articulated rock fists; dramatic powerful silhouette. Left-facing 3/4, 128×128 final cells. Separate strips: idle 6, telegraph 6 (fist raised + glow), slam 8 (wind-up, impact, recovery), crystal-shot 8 (channel, launch, recovery), hit 4, defeat 8 (collapse, core dim). Keep baseline, limb sizes and anchor constant. No background, no ground, no separate projectiles baked in.

## Scene backgrounds
Generate clean 16:9 pixel art environment layers, no characters, no HUD, no text, no buttons.
Menu: enchanted violet moonlit forest with glowing amethyst, floating castle island silhouette in distance, wide clear area in middle/right for logo and vertically arranged buttons, hero clearing in lower-left. 960×540 final.
Gameplay forest: 3 separate horizontal-seamless 480×270 layers. Far sky and blue/purple tree silhouettes; middle ruined stone arch, distant trees; near pink flowering trees, rock pillars and plants, mostly transparent below/around foliage. Keep horizon at similar height, leave ground surface for separate tiles. Edge continuity mandatory.
Crystal cave: violet/blue cavern with giant crystals and stalactite silhouettes; clear traversable center.
Ruins: ancient stones, temple shapes, mist and moss, readable lighter sky, coherent palette.
Never place an actual obstacle in background art.

## Terrain
Create regular 8×4 tile atlas. Each final cell 32×32 pixel. Sequence and tile adjacency documented before engine import. Grass/cobble top edges, violet soil interior, cap/corners, bridge/wood platform and decoration. Alpha outside non-rectangular tiles. Exact seams between adjacent tiles, no gaps, no text or UI. Separate forest, cave, ruins variants.

## Effects & pickups
Each on transparent background, horizontal strip with exact manifest dimensions, consistent origin:
- projectile: compact violet-white orb with tapered pixel trail, right-facing.
- cast-flash: tiny starburst at hands, expands/fades.
- impact: white core to violet burst to glowing fragments, 6 frames.
- ultimate-beam: broad horizontal purple-white blast, clear readable edge, 8 frames, no character.
- enemy-shot: contrasting orange/pink energy, different silhouette from ally shot.
- dust: running/landing pixel motes, 6 frames.
- pickup-sparkle: golden/violet stars, 6 frames.
- shockwave: boss floor shockwave running horizontally, telegraph distinct.
- HSK coin with black face, silver rim and exact white geometric emblem from hsk-reference.webp, crystal amethyst, heart red, shield cyan; 24×24 cells, clean silhouettes at small size.
Effects must not obscure hazards or UI.

## UI kit
One standalone image per atlas component; no final text except the title artwork. Purple beveled pixel panels with light accents and clean 9-slice boundaries; gold primary button with crisp amber shadow and pressed variant; dark purple secondary button; violet banner with gold star accents. Use in-game text for all button labels. Small individually rendered icons 24×24: heart / empty heart / gear / pause / speaker / muted / home / trophy / lock. Avatar 48×48. Keycap blank 32×32. Energy bar blank with frame, fill separate. Logo original stacked wordmark HASHOO RUN, lavender white edged letters and gold RUN with a star trail. No imitation of any existing game logo.

## Audio
Only original compositions/SFX or assets with confirmed permission/licensing. Upbeat magical chiptune-style original loop for menu and faster run/boss; short distinct jump, cast, hit, coin, ultimate and game over cues. No protected game soundtracks or recognizable sampled motifs. If a suitable audio generation tool is unavailable, request these as separate assets or keep the game silent, and state that audio is incomplete.

## HSK pickup and HUD coin
Reference design/hsk-reference.webp. True crisp pixel art, a silver metallic rim around a black coin with the white geometric HSK mark (faithful orientation/proportion). No gold, no star, no dollar sign. Game pickup sprite strip six spin poses, final 24x24 cells, transparent, common center. Separate HUD icon 24x24.

## Intro artwork
Read INTRO_STORY.md. Generate six distinct 960x540 full-bleed shots, each individually, no baked text. Original purple/cream prop airplane and same Hashoo explorer, silver-black HSK scattered through the forest. Layer plane, cloud, props, HSK, trees for motion when possible. For intro only use own art, original ambience if available.
