# Kiến trúc đề xuất cho Codex
Đây là sơ đồ file cần tạo khi bắt đầu lập trình, không phải file mã nguồn đã có.

```
src/
  main.ts
  game/config.ts
  game/balance.ts
  game/types.ts
  scenes/BootScene.ts
  scenes/MenuScene.ts
  scenes/IntroScene.ts
  scenes/PlayScene.ts
  scenes/PauseScene.ts
  scenes/ResultScene.ts
  scenes/LeaderboardScene.ts
  scenes/HowToScene.ts
  scenes/CollectionScene.ts
  scenes/SettingsScene.ts
  entities/Hashoo.ts
  entities/Enemy.ts
  entities/Guardian.ts
  systems/InputController.ts
  systems/Spawner.ts
  systems/Combat.ts
  systems/HskCollector.ts
  systems/Storage.ts
  systems/Audio.ts
  ui/
tests/
```

- Boot: loads validated asset keys with explicit frame dims, displays genuine progress/retry.
- Input abstraction: keyboard + pointer/touch → actions. Separate gameplay and menus.
- Data-driven enemy config, spawn pattern list, boss state machine, projectile pool.
- Physics units in logical pixels/seconds; camera/world scroll separated from UI.
- State transitions (ready, playing, paused, boss, gameover); scene cleanup all events/timers on shutdown.
- HSK counter uses idempotent pickup event handlers; storage schema version. Tests for HSK pickup, spawn gap, energy, health, ranking.
- Keep view UI text live, use pixel-themed textures/nine-slice and separate HUD container.
- Vite responds to base path on hosting, relative preload paths, no secret keys.
- Suggested scripts after creating project: npm run dev, npm run build, npm run test. No command should be claimed working until tested.

MVP is a local-only prototype with original final art before release. Online ranking is a separate phase.
