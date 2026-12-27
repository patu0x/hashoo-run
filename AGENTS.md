# Repository instructions — Hashoo Run

## First action
For any game-development task, locate and load the installed gamedev router skill first, then follow whichever relevant skills it selects. If it is unavailable, report that fact and use the documented project workflow; never claim to have loaded missing skills. The project's source of truth is `design/`. Read all design Markdown files and ASSET_MANIFEST.json, and inspect both reference PNGs before writing gameplay.

## Hard requirements
- Build an original 2D endless runner + action combat game, not a clone of an existing title. Use the user's Hashoo character and original environments/monsters based on the approved concept.
- Target Phaser 3 + TypeScript + Vite, desktop and landscape mobile web. Use independent scenes/modules; keep all gameplay balancing data centralized and documented.
- Read INTRO_STORY.md and HSK_SCORING.md first: these v0.2 rules supersede the original score/coin references. HSK pickup count is the sole ranking metric. The intro must be skippable and not delay replay. HSK is a fictional in-game collectible here, never a token payout.
- The visual standard is the approved `design/concept.png`: crisp detailed pixel art, forest ruins, lavender explorer character with blue goggles and brown backpack, gold primary buttons, dark-purple beveled UI, violet energy effects. Preserve the recognizable round silhouette and face of `character-original.png`. Do not turn Hashoo into a rabbit or a generic slime.
- Treat collage panels as layout references, never rasterize the entire collage as a game/menu. Render live text and functional interactive controls. Do not copy illustrative leaderboard names/scores.
- Set pixelArt:true, antialias:false, roundPixels:true (where appropriate); use nearest-neighbor rendering and integer scaling where practical. Pixel size must be consistent. No emoji, SVG substitutes, gradients-as-art, CSS circles, stretched static pictures or mismatched 3D/vector sprites in the final game.
- Never mark a sprite sheet ready until it has a fixed frame grid, transparent background, consistent baseline/anchors and visually inspected animations. Use separate effect art and hitboxes. Do not use the reference image itself as a character sprite.
- If image generation is available, generate missing assets using ASSET_PROMPTS.md, verify and import them according to the manifest. If it is unavailable, list exact missing files and stop the final-art phase; a clearly labeled temporary test harness is allowed only for mechanics verification, never show it as complete.
- Do not install paid services, change accounts, publish publicly, or require secret keys without user approval. Keep MVP HSK counts local and label them as local. Real online ranking requires an authenticated backend, server validation, abuse/rate protection and honest empty/loading/error states.

## Development gates
1. Inspect references; produce a concise implementation plan, asset audit, visual checklist and list of unavailable dependencies.
2. Implement asset loading/preview and mechanics in a playable vertical slice. Enforce reachable obstacle patterns, bounded difficulty, fair damage and frame-rate-independent motion.
3. Implement all agreed scenes, mobile controls, feedback, settings and local HSK persistence. Add secondary content incrementally.
4. Run tests, build and inspect actual screenshots of menu, gameplay, results, leaderboard and mobile. Compare each against the concept. Document problems and fix overlaps, clipping, animation/hitbox errors, broken navigation and pixel blur.
5. Deliver only when the acceptance criteria are met. Record unresolved art/backend gaps honestly in STATUS.md, include run instructions and final asset provenance. Keep README current.
