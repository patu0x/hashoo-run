import Phaser from 'phaser';
import { BALANCE as tune } from '../game/balance';
import { loadAsset, registerAnimation } from '../game/assets';
import { isEnemy, Runner } from '../game/Runner';
import type { Actor, Cue } from '../game/Runner';
import type { ForestLayout } from '../game/Forest';
import { chapterBoss, chapters, createChapter, RANKED_SEED, RANKED_VERSION } from '../game/Campaign';
import type { Mode } from '../game/Campaign';
import { bossProfiles } from '../game/Guardian';
import { RunnerInput } from '../systems/RunnerInput';
import { RunInterface } from '../ui/RunInterface';
import { bindTouchViewport } from '../ui/TouchViewport';
import { GameAudio } from '../systems/GameAudio';

const loops = [
  'hashoo-idle', 'hashoo-run', 'mushroom-move', 'slime-move', 'void-eye-move', 'hsk-coin', 'crystal', 'heart', 'projectile', 'enemy-shot',
];
const actions = [
  'hashoo-jump', 'hashoo-land', 'hashoo-duck', 'hashoo-cast-run', 'hashoo-cast-air', 'hashoo-ultimate',
  'hashoo-hit', 'hashoo-defeat', 'hashoo-melee', 'mushroom-death', 'slime-death', 'void-eye-death',
  'pickup-sparkle', 'cast-flash', 'dust', 'impact', 'ultimate-beam',
];
const actorImage = { mushroom: 'mushroom-move', slime: 'slime-move', 'void-eye': 'void-eye-move', coin: 'hsk-coin', crystal: 'crystal', heart: 'heart', bolt: 'projectile', 'enemy-shot': 'enemy-shot', 'ground-wave': 'enemy-shot', 'rising-rock': 'guardian-rock' };
const layers = [
  { key: 'forest-far', speed: 0.15, y: 0, height: tune.height },
  { key: 'forest-middle', speed: 0.35, y: 0, height: tune.height },
  { key: 'forest-floor-art', speed: 0.6, y: tune.groundY - tune.height, height: tune.height },
  { key: 'forest-canopy-art', speed: 0.6, y: 0, height: 63 },
];
const animatedSeconds = { land: 0.18, hurt: 0.25, defeat: 0.64 };
const swipeDuration = 170;
const effectCleanupGrace = 80;
const cueSounds: Partial<Record<Cue['kind'], Parameters<GameAudio['play']>[0]>> = {
  jump: 'jump', cast: 'cast', melee: 'swing', hit: 'hit', damage: 'hit', pickup: 'pickup', charge: 'pickup', heal: 'pickup',
  ultimate: 'ultimate', 'boss-warning': 'boss-warning', 'boss-punch': 'hit', 'boss-hit': 'hit', 'boss-death': 'ultimate',
};
const midline = tune.groundY - 58;
const bridgeTopPadding = 7;

export class RunnerScene extends Phaser.Scene {
  private run!: Runner;
  private ui!: RunInterface;
  private audio!: GameAudio;
  private controls!: RunnerInput;
  private hero!: Phaser.GameObjects.Sprite;
  private forest: Phaser.GameObjects.TileSprite[] = [];
  private terrain!: Phaser.GameObjects.Container;
  private tutorialHints: Phaser.GameObjects.Text[] = [];
  private worldEffects!: Phaser.GameObjects.Container;
  private gate!: Phaser.GameObjects.Image;
  private guardian?: Phaser.GameObjects.Sprite;
  private warning!: Phaser.GameObjects.Graphics;
  private sprites = new Map<string, Phaser.GameObjects.Sprite>();
  private particles = new Set<Phaser.GameObjects.GameObject>();
  private pickupLabel?: Phaser.GameObjects.Text;
  private pickupCount = 0;
  private accumulator = 0;
  private landUntil = 0;
  private hurtUntil = 0;
  private finishing = false;
  private playerName = '';
  private mode: Mode = 'ranked';
  private chapterIndex = 0;
  private scope: 'campaign' | 'chapter' | 'boss' = 'campaign';
  private campaignSeed = RANKED_SEED;
  private loadErrors: string[] = [];

  constructor() { super('runner'); }

  preload() {
    this.load.on(Phaser.Loader.Events.FILE_LOAD_ERROR, (file: Phaser.Loader.File) => this.loadErrors.push(file.key));
    const overlay = document.querySelector('#screen p')!;
    this.load.on(Phaser.Loader.Events.PROGRESS, (progress: number) => {
      overlay.textContent = 'Đang tải rừng cổ… ' + Math.round(progress * 100) + '%';
    });
    const art = new Set(['forest-gate', 'forest-middle', 'forest-near', ...Object.values(bossProfiles).map(profile => profile.texture),
      ...chapters.flatMap(stage => [stage.ground, stage.background])]);
    for (const id of [...loops, ...actions, ...art]) loadAsset(this, id);
  }

  create() {
    if (this.loadErrors.length) {
      document.querySelector('#screen p')!.textContent = 'Không tải được tài nguyên. Hãy tải lại trang.';
      console.error('Hashoo Run asset load:', this.loadErrors);
      return;
    }
    for (const id of loops) registerAnimation(this, id, true);
    for (const id of actions) registerAnimation(this, id);
    this.prepareForestLayers();
    this.forest = layers.map(layer => this.add.tileSprite(0, layer.y, tune.width, layer.height, layer.key).setOrigin(0));
    this.createTerrain(createChapter(RANKED_SEED, 0));
    this.createSwipeTexture();
    this.createRockTexture();
    this.worldEffects = this.add.container(0, 0).setDepth(4);
    this.warning = this.add.graphics().setDepth(1);
    this.hero = this.add.sprite(tune.playerX, midline, 'hashoo-idle', 0).setOrigin(0.5, 0).setDepth(3);
    this.hero.play('hashoo-idle');
    const listeners = new AbortController();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => listeners.abort());
    this.audio = new GameAudio(listeners.signal);
    this.ui = new RunInterface((name, mode, selection) => this.startRun(name, mode, selection), () => this.resume(), this.audio);
    this.controls = new RunnerInput(document.getElementById('runner')!, listeners.signal, () => this.playing(), () => this.togglePause());
    document.getElementById('pause')!.addEventListener('click', () => this.togglePause(), { signal: listeners.signal });
    const stage = document.getElementById('stage')!;
    bindTouchViewport(stage, listeners.signal, () => this.resizeWorld(stage), blocked => {
      this.audio.setObscured(blocked);
      if (blocked && this.playing()) this.togglePause();
    });
    this.ui.showStart();
    document.body.dataset.ready = 'true';
  }

  private playing() { return this.ui.mode === 'playing' && !this.finishing; }

  private resizeWorld(stage: HTMLElement) {
    if (!stage.clientHeight) return;
    const width = Math.max(tune.width, Math.round(tune.height * stage.clientWidth / stage.clientHeight));
    if (width === this.scale.gameSize.width) return;
    this.scale.setGameSize(width, tune.height);
    for (const layer of this.forest) layer.setSize(width, layer.height);
    if (this.run) {
      this.run.viewWidth = width;
      this.drawRun();
    }
  }

  private prepareForestLayers() {
    if (this.textures.exists('forest-floor-art')) return;
    const source = this.textures.get('forest-near').getSourceImage() as HTMLImageElement;
    const ground = this.textures.createCanvas('forest-floor-art', tune.width, tune.height)!;
    const canopy = this.textures.createCanvas('forest-canopy-art', tune.width, layers[3].height)!;
    ground.context.drawImage(source, 0, 0);
    // The near-layer sheet stores two branches along its sides on rows 104–166.
    // Move them to the top edge of the frame and keep the ruins rooted at ground level.
    for (const x of [0, 360]) {
      canopy.context.drawImage(source, x, 104, 120, canopy.height, x, 0, 120, canopy.height);
      ground.context.clearRect(x, 104, 120, canopy.height);
    }
    ground.refresh();
    canopy.refresh();
  }

  private createTerrain(layout: ForestLayout) {
    const chapter = chapters[this.chapterIndex];
    this.terrain?.destroy();
    this.terrain = this.add.container(0, 0);
    this.tutorialHints = [];
    const pit = this.add.graphics().fillStyle(0x171126);
    for (const gap of layout.gaps) pit.fillRect(gap.x, tune.groundY, gap.end - gap.x, tune.height - tune.groundY);
    this.terrain.add(pit);
    for (const surface of layout.surfaces) {
      if (surface.raised) {
        this.addBridgeSupports(layout, surface, chapter.ground);
      }
      for (let x = surface.x; x < surface.end; x += 32) {
        const wooden = surface.raised && (chapter.id === 'forest' || chapter.id === 'swamp');
        const imageTop = surface.top - (wooden ? bridgeTopPadding : 0);
        const tile = this.add.image(x, imageTop, chapter.ground, wooden ? 16 : 0).setOrigin(0);
        if (surface.raised && !wooden) tile.setCrop(0, 0, 32, 13);
        this.terrain.add(tile);
        if (!surface.raised) this.terrain.add(this.add.image(x, surface.top + 32, chapter.ground, 8).setOrigin(0));
      }
    }
    this.gate = this.add.image(layout.exit, tune.groundY + 1, 'forest-gate').setOrigin(0.5, 1);
    this.terrain.add(this.gate);
    for (const hint of this.chapterIndex === 0 ? [{ x: 264, text: 'Nhảy qua khe' }, { x: 447, text: 'Đánh gần' }] : []) {
      const label = this.add.text(hint.x, tune.groundY - 67, hint.text, {
        fontFamily: 'Tahoma, sans-serif', fontSize: '11px', color: '#fff1b3', stroke: '#241a3e', strokeThickness: 3,
      }).setOrigin(0.5);
      this.terrain.add(label);
      this.tutorialHints.push(label);
    }
  }

  private addBridgeSupports(layout: ForestLayout, deck: ForestLayout['surfaces'][number], texture: string) {
    const supports = [deck.x + 10, deck.end - 21];
    for (const x of supports) {
      const foundation = layout.surfaces.filter(surface => surface.top > deck.top && x >= surface.x && x + 12 < surface.end)
        .reduce((top, surface) => Math.min(top, surface.top), tune.groundY as number);
      for (let y = deck.top + 10; y < foundation; y += 32) {
        const section = this.add.image(x, y, texture, 8).setOrigin(0).setScale(0.4, 1).setTint(0xb8adc8);
        section.setCrop(0, 0, 32, Math.min(32, foundation - y));
        this.terrain.add(section);
      }
      const footing = this.add.image(x - 2, foundation - 5, texture, 8).setOrigin(0).setScale(0.54, 1);
      footing.setCrop(0, 0, 32, 5);
      this.terrain.add(footing);
    }
  }

  private createRockTexture() {
    const pattern = [
      '....oo......', '...olmo.....', '..olllmmo...', '.olmmmlxmo..',
      '..omlmxddo..', '.olmmmxdddo.', 'olllmxdmmdo.', 'olmmxdmlmdo.',
      '.ommxddmdoo.', '..oddoddoo..', '...oo.oo....', '............',
    ];
    const colors: Record<string, number> = { o: 0x211a3e, l: 0xc2b3ef, m: 0x7768a5, x: 0x9582c3, d: 0x4e416f };
    const graphics = this.make.graphics({ x: 0, y: 0 }, false);
    pattern.forEach((row, y) => Array.from(row).forEach((pixel, x) => {
      if (colors[pixel] !== undefined) graphics.fillStyle(colors[pixel]).fillRect(x * 2, y * 2, 2, 2);
    }));
    graphics.generateTexture('guardian-rock', 24, 24);
    graphics.destroy();
  }

  private createSwipeTexture() {
    const slash = this.make.graphics({ x: 0, y: 0 }, false);
    for (let y = 0; y < 38; y++) {
      for (let x = 0; x < 38; x++) {
        const edge = Math.hypot(x - 11, y - 19);
        const cutout = Math.hypot(x - 4, y - 15);
        if (x < 14 || edge > 18 || cutout < 19) continue;
        const color = edge > 16 ? 0x8240bd : edge > 14 ? 0xd084fd : 0xffe9ff;
        slash.fillStyle(color).fillRect(x, y, 1, 1);
      }
    }
    slash.generateTexture('melee-swipe', 38, 38);
    slash.destroy();
  }

  private startRun(name: string, mode: Mode, selection = 'campaign') {
    this.mode = mode;
    this.playerName = name;
    this.chapterIndex = 0;
    this.scope = 'campaign';
    const match = mode === 'free' ? /^(chapter|boss):([0-9]+)$/.exec(selection) : null;
    if (match) {
      const index = Number(match[2]);
      if (chapters[index] && (match[1] !== 'boss' || chapterBoss(index))) {
        this.chapterIndex = index;
        this.scope = match[1] === 'boss' ? 'boss' : 'chapter';
      }
    }
    this.campaignSeed = mode === 'ranked' ? RANKED_SEED : crypto.getRandomValues(new Uint32Array(1))[0];
    this.startChapter();
  }

  private startChapter(previous?: Runner) {
    for (const sprite of this.sprites.values()) sprite.destroy();
    this.sprites.clear();
    this.clearEffects();
    this.tweens.killAll();
    this.time.removeAllEvents();
    this.controls.clear();
    const chapter = chapters[this.chapterIndex];
    const layout = createChapter(this.campaignSeed, this.chapterIndex);
    this.run = new Runner(previous?.collector ?? crypto.randomUUID(), layout, chapter.id);
    this.run.viewWidth = this.scale.gameSize.width;
    if (this.scope === 'boss') this.run.startAtArena();
    if (previous) {
      this.run.health = previous.health;
      this.run.maxCombo = previous.maxCombo;
    }
    this.createTerrain(layout);
    this.guardian?.destroy();
    const boss = this.run.boss;
    this.guardian = boss ? this.add.sprite(boss.arena.bossX, tune.groundY, boss.profile.texture, 0).setOrigin(0.5, 120 / 128).setDepth(2) : undefined;
    this.warning.clear();
    this.forest[0].setTexture(chapter.background).clearTint();
    for (const layer of this.forest.slice(1)) layer.setVisible(this.chapterIndex === 0);
    this.cameras.main.setBackgroundColor(chapter.sky);
    document.getElementById('stage')!.dataset.chapter = chapter.id;
    this.accumulator = this.hurtUntil = this.landUntil = 0;
    this.finishing = false;
    this.audio.setTrack('run');
    this.audio.setPaused(false);
    this.anims.resumeAll();
    this.hero.clearTint().setAlpha(1);
    this.gate.clearTint();
    this.ui.showPlay(this.run);
    this.ui.showChapter(chapter.title, this.chapterIndex + 1, chapters.length);
    this.drawRun();
    if (document.getElementById('stage')!.inert) this.togglePause();
  }

  private togglePause() {
    if (this.playing()) {
      this.controls.clear();
      this.accumulator = 0;
      this.clearEffects();
      this.anims.pauseAll();
      this.tweens.pauseAll();
      this.audio.setPaused(true);
      this.ui.showPause();
    } else if (this.ui.mode === 'pause' && !document.getElementById('stage')!.inert) {
      this.resume();
    }
  }

  private resume() {
    this.controls.clear();
    this.anims.resumeAll();
    this.tweens.resumeAll();
    this.audio.setPaused(false);
    this.ui.showPlay(this.run);
  }

  update(_time: number, delta: number) {
    if (!this.ui || !this.playing()) return;
    if (this.controls.take('jump')) this.run.queueJump();
    this.accumulator += Math.min(delta / 1000, 0.1);
    while (this.accumulator >= tune.fixedStep && !this.run.over) {
      const held = new Set(this.controls.held);
      if (this.controls.take('cast')) held.add('cast');
      if (this.controls.take('melee')) held.add('melee');
      this.run.step(tune.fixedStep, held, this.controls.take('ultimate'));
      this.accumulator -= tune.fixedStep;
    }
    this.audio.setTrack(this.run.boss?.active ? 'boss' : 'run');
    for (const cue of this.run.cues.splice(0)) this.feedback(cue);
    this.drawRun();
    this.ui.update(this.run);
    if (this.run.over) {
      this.finishing = true;
      this.controls.clear();
      this.clearEffects();
      if (!this.run.won) this.audio.play('game-over');
      this.hero.setAlpha(1).clearTint().play(this.run.won ? 'hashoo-idle' : 'hashoo-defeat');
      if (this.run.won) {
        this.gate.setTint(0xbbffff);
        this.tweens.add({ targets: this.hero, alpha: 0, duration: 300 });
      }
      this.time.delayedCall(this.run.won ? 460 : animatedSeconds.defeat * 1000, () => {
        if (this.run.won && this.scope === 'campaign' && this.chapterIndex + 1 < chapters.length) {
          this.chapterIndex++;
          this.startChapter(this.run);
          return;
        }
        const version = this.mode === 'ranked' ? RANKED_VERSION : 'free';
        const record = this.run.collector.complete(this.playerName, this.run.maxCombo, undefined, version);
        this.ui.finish(record, this.run.won, this.mode);
      });
    }
  }

  private drawRun() {
    const run = this.run;
    this.forest.forEach((sprite, i) => sprite.tilePositionX = Math.round(run.scroll * layers[i].speed));
    const deepForest = Phaser.Math.Clamp((run.x - 1500) / 550, 0, 1);
    if (!this.chapterIndex) {
      const farTint = Phaser.Display.Color.GetColor(255 - Math.round(24 * deepForest), 255 - Math.round(15 * deepForest), 255);
      this.forest[0].setTint(farTint);
    }
    this.gate.setAlpha(0.96 + Math.sin(run.time * 3) * 0.04);
    this.drawGuardian();
    this.terrain.x = -Math.round(run.scroll);
    for (const hint of this.tutorialHints) {
      const x = hint.x + this.terrain.x;
      const margin = hint.width / 2 + 4;
      hint.setVisible(x >= margin && x <= run.viewWidth - margin);
    }
    this.worldEffects.x = this.terrain.x;
    this.hero.x = Math.round(run.x - run.scroll);
    this.hero.y = Math.round(run.feet - 58);
    this.hero.setFlipX((run.meleeLeft > 0 ? run.meleeFacing : run.facing) < 0);
    const pose = run.over ? 'hashoo-defeat'
      : run.time < this.hurtUntil ? 'hashoo-hit'
      : run.ultimateLeft > 0.65 ? 'hashoo-ultimate'
      : run.meleeLeft > 0 ? 'hashoo-melee'
      : run.castLeft > 0 ? (run.airborne ? 'hashoo-cast-air' : run.crouched ? 'hashoo-duck' : 'hashoo-cast-run')
      : run.airborne ? 'hashoo-jump'
      : run.crouched ? 'hashoo-duck'
      : run.time < this.landUntil ? 'hashoo-land'
      : run.speed !== 0 ? 'hashoo-run' : 'hashoo-idle';
    if (pose === 'hashoo-melee') {
      const frame = Phaser.Math.Clamp(Math.floor((1 - run.meleeLeft / tune.meleeDuration) * 6), 0, 5);
      this.hero.anims.stop();
      this.hero.setTexture(pose, frame);
    } else if (this.hero.texture.key !== pose || this.hero.anims.currentAnim?.key !== pose ||
        ((pose === 'hashoo-run' || pose === 'hashoo-idle') && !this.hero.anims.isPlaying)) {
      this.hero.play(pose);
    }
    this.hero.setAlpha(run.invulnerable > 0 && Math.floor(run.invulnerable * 14) % 2 === 0 ? 0.55 : 1);
    const active = new Set<string>();
    for (const actor of run.actors) {
      active.add(actor.id);
      this.drawActor(actor);
    }
    for (const [id, sprite] of this.sprites) {
      if (active.has(id)) continue;
      sprite.destroy();
      this.sprites.delete(id);
    }
  }

  private drawActor(actor: Actor) {
    let sprite = this.sprites.get(actor.id);
    if (!sprite) {
      sprite = this.add.sprite(actor.x, actor.y, actorImage[actor.kind], actor.kind === 'rising-rock' ? undefined : 0).setDepth(2);
      if (actor.kind !== 'rising-rock') sprite.play(actorImage[actor.kind]);
      this.sprites.set(actor.id, sprite);
    }
    const enemy = isEnemy(actor.kind) ? tune.enemies[actor.kind] : undefined;
    const groundEnemy = enemy && actor.kind !== 'void-eye';
    if (groundEnemy) sprite.setOrigin(0.5, enemy.baseline / 48);
    const y = groundEnemy ? actor.y + enemy.height / 2 : actor.y;
    const flip = enemy || actor.kind === 'enemy-shot' || actor.kind === 'ground-wave'
      ? actor.direction > 0 : actor.kind === 'bolt' && actor.direction < 0;
    sprite.setFlipX(flip);
    sprite.setVisible((actor.delay ?? 0) <= 0);
    if (actor.heated) sprite.setTint(0xff9c50);
    else if ((actor.warning ?? 0) > 0) sprite.setTint(0xffb378);
    else if (actor.kind === 'ground-wave') sprite.setTint(0xff9a61).setScale(1.8, 0.62);
    else sprite.clearTint();
    sprite.setPosition(Math.round(actor.x - this.run.scroll), Math.round(y));
  }

  private drawGuardian() {
    const boss = this.run.boss;
    const sprite = this.guardian;
    this.warning.clear();
    if (!boss || !sprite) return;
    sprite.x = Math.round(boss.arena.bossX - this.run.scroll);
    const hammer = boss.move === 'slam' || boss.move === 'eruption' || boss.move === 'forge-burst';
    const frame = boss.phase === 'warning' ? (hammer ? 1 : 3)
      : boss.phase === 'exposed' ? (boss.remaining > boss.profile.recovery - 0.30 ? (hammer ? 2 : 3) : 4)
      : boss.defeated ? 5 : 0;
    sprite.setFrame(frame);
    this.gate.setTint(boss.defeated ? 0xffffff : 0x637086);
    sprite.clearTint();
    if (boss.phase !== 'warning') return;
    const ranged = boss.move === 'crystal' || boss.move === 'astral-lanes';
    const color = ranged ? 0xdbabff : boss.move === 'punch' ? 0xffa57a : 0xffdfa9;
    sprite.setTint(color);
    if (boss.move === 'eruption' || boss.move === 'forge-burst') {
      for (const mark of boss.rockMarks) {
        const x = Math.round(mark - this.run.scroll);
        this.warning.fillStyle(0xffa656, 0.85).fillRect(x - 7, tune.groundY - 2, 14, 2);
        this.warning.fillStyle(0xffdfa9, 0.9).fillRect(x - 2, tune.groundY - 6, 3, 3);
      }
    }
  }

  private feedback(cue: Cue) {
    const sound = cueSounds[cue.kind];
    if (sound) this.audio.play(sound);
    switch (cue.kind) {
      case 'land':
        this.landUntil = this.run.time + animatedSeconds.land;
        this.effect('dust', cue.x - 6, cue.y - 7);
        break;
      case 'cast': this.effect('cast-flash', cue.x, cue.y, 1, cue.direction === -1); break;
      case 'melee': {
        const direction = cue.direction ?? 1;
        const swipe = this.add.image(cue.x + direction * (tune.meleeReach - 23), cue.y, 'melee-swipe')
          .setScale(1.38, 1.1).setFlipX(direction < 0).setDepth(5);
        this.trackEffect(swipe, swipeDuration);
        this.tweens.add({ targets: swipe, x: swipe.x + direction * 10, alpha: 0, duration: swipeDuration, onComplete: () => this.removeEffect(swipe) });
        break;
      }
      case 'enemy-strike': this.effect('cast-flash', cue.x, cue.y, 0.75, cue.direction === -1).setTint(0xffa777); break;
      case 'boss-punch': this.effect('impact', cue.x, cue.y, 1.35).setTint(0xffb59f); break;
      case 'hit':
      case 'boss-hit':
        this.effect('impact', cue.x, cue.y);
        this.floatText(cue.x, cue.y - 9, '−' + cue.amount, '#fff3cf');
        break;
      case 'boss-death':
        this.effect('impact', cue.x, cue.y, 2);
        break;
      case 'death': {
        const anchor = cue.enemy && cue.enemy !== 'void-eye' ? tune.enemies[cue.enemy].baseline / 48 : 0.5;
        this.effect(cue.enemy + '-death', cue.x, cue.y).setOrigin(0.5, anchor);
        break;
      }
      case 'ultimate': this.effect('ultimate-beam', cue.x + (cue.direction ?? 1) * tune.ultimateReach / 2, cue.y, 2, cue.direction === -1); break;
      case 'damage':
        this.hurtUntil = this.run.time + animatedSeconds.hurt;
        this.floatText(cue.x, cue.y - 12, '−' + cue.amount + ' HP', '#ff9aa7');
        break;
      case 'charge':
      case 'heal': {
        this.effect('pickup-sparkle', cue.x, cue.y);
        const charge = cue.kind === 'charge';
        this.floatText(cue.x, cue.y - 24, charge ? '+ Năng lượng' : '+ HP', charge ? '#f0b9ff' : '#ffaccb');
        break;
      }
      case 'pickup': {
        this.effect('pickup-sparkle', cue.x, cue.y);
        if (!this.pickupLabel) {
          this.pickupCount = 1;
          this.pickupLabel = this.floatText(cue.x, cue.y - 8, '+1 HSK', '#ffffff');
          break;
        }
        const label = this.pickupLabel;
        this.tweens.killTweensOf(label);
        label.setText(`+${++this.pickupCount} HSK`).setPosition(cue.x, cue.y - 8).setAlpha(1);
        this.fadeText(label);
        break;
      }
    }
  }

  private floatText(x: number, y: number, text: string, color: string) {
    const label = this.add.text(x, y, text, {
      fontFamily: 'Tahoma, sans-serif', fontSize: '10px', color, stroke: '#241a3e', strokeThickness: 3,
    }).setOrigin(0.5, 1);
    this.trackEffect(label);
    this.fadeText(label);
    return label;
  }

  private fadeText(label: Phaser.GameObjects.Text) {
    this.tweens.add({ targets: label, y: label.y - 19, alpha: 0, duration: 600, onComplete: () => this.removeEffect(label) });
  }

  private effect(key: string, x: number, y: number, scaleX = 1, flip = false) {
    const sprite = this.add.sprite(x, y, key, 0).setDepth(4).setScale(scaleX, 1).setFlipX(flip);
    this.trackEffect(sprite, this.anims.get(key)?.duration ?? 400);
    sprite.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => this.removeEffect(sprite));
    sprite.play(key);
    return sprite;
  }

  private trackEffect(effect: Phaser.GameObjects.GameObject, duration?: number) {
    this.worldEffects.add(effect);
    this.particles.add(effect);
    if (duration === undefined) return;
    // Animation completion can be interrupted. The scene clock bounds the lifetime too.
    const timeout = this.time.delayedCall(duration + effectCleanupGrace, () => this.removeEffect(effect));
    effect.once(Phaser.GameObjects.Events.DESTROY, () => timeout.remove());
  }

  private clearEffects() {
    for (const effect of this.particles) this.removeEffect(effect);
  }

  private removeEffect(effect: Phaser.GameObjects.GameObject) {
    if (!this.particles.delete(effect)) return;
    if (effect === this.pickupLabel) this.pickupLabel = undefined;
    this.tweens.killTweensOf(effect);
    effect.destroy();
  }
}

