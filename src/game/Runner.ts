import { BALANCE as tune } from './balance.ts';
import { createForest, landingAt, seededRandom } from './Forest.ts';
import type { ForestLayout } from './Forest.ts';
import { HskCollector } from '../systems/HskCollector.ts';
import type { HskPickup } from './types.ts';
import { Guardian } from './Guardian.ts';

export type EnemyKind = keyof typeof tune.enemies;
export type Action = 'left' | 'right' | 'jump' | 'duck' | 'melee' | 'cast' | 'ultimate';
export type Facing = -1 | 1;
type ActorKind = EnemyKind | 'coin' | 'crystal' | 'heart' | 'bolt' | 'enemy-shot' | 'ground-wave' | 'rising-rock';
export interface Actor {
  id: string;
  kind: ActorKind;
  x: number;
  y: number;
  age: number;
  hp: number;
  direction: Facing;
  coin?: HskPickup;
  patrol?: { left: number; right: number; feet: number };
  dropFrom?: number;
  dropTo?: number;
  damage?: number;
  velocityY?: number;
  warning?: number;
  recovery?: number;
  lifetime?: number;
  delay?: number;
  heated?: boolean;
}

export interface Cue {
  kind: 'jump' | 'land' | 'cast' | 'melee' | 'hit' | 'damage' | 'pickup' | 'charge' | 'heal' | 'ultimate' | 'death' | 'enemy-strike' | 'boss-warning' | 'boss-punch' | 'boss-hit' | 'boss-death';
  x: number;
  y: number;
  enemy?: EnemyKind;
  direction?: Facing;
  amount?: number;
}

export const isEnemy = (kind: ActorKind): kind is EnemyKind => Object.hasOwn(tune.enemies, kind);

export class Runner {
  readonly collector: HskCollector;
  readonly actors: Actor[] = [];
  readonly cues: Cue[] = [];
  health: number = tune.maxHealth;
  x: number = tune.playerX;
  feet: number = tune.groundY;
  speed = 0;
  velocity = 0;
  facing: Facing = 1;
  grounded = true;
  crouched = false;
  won = false;
  time = 0;
  invulnerable = 0;
  castLeft = 0;
  ultimateLeft = 0;
  meleeLeft = 0;
  meleeFacing: Facing = 1;
  private combo = 0;
  maxCombo = 0;
  private comboLeft = 0;
  private lastGround = 0;
  private jumpBuffer = 0;
  private cooldown = 0;
  private furthest: number = tune.playerX;
  private id = 0;
  private checkpoint: number;
  private meleeResolved = true;
  private killsSinceCrystal = 0;
  private readonly stagePrefix: string;
  readonly layout: ForestLayout;
  viewWidth: number = tune.width;
  readonly boss?: Guardian;
  private readonly healingRoll: () => number;

  constructor(run: string | HskCollector, layout = createForest(1), stageId = 'forest') {
    this.collector = typeof run === 'string' ? new HskCollector(run) : run;
    this.stagePrefix = stageId;
    this.layout = layout;
    this.healingRoll = seededRandom(layout.seed ^ 0x983f304b);
    if (layout.arena) this.boss = new Guardian(layout.arena, seededRandom(layout.seed ^ 0xb4737c1a));
    this.checkpoint = layout.checkpoints[0];
    layout.coins.forEach(([x, y], index) => this.spawn('coin', x, y, {
      coin: { runId: this.collector.runId, id: this.stagePrefix + ':trail:' + index },
    }));
    for (const patrol of layout.patrols) {
      const enemy = tune.enemies[patrol.kind];
      this.spawn(patrol.kind, patrol.x, patrol.feet - enemy.height / 2, {
        hp: enemy.hp + (layout.difficulty ?? 0) * 5, patrol, direction: -1,
      });
    }
  }

  get over() { return this.health === 0 || this.won; }
  get airborne() { return !this.grounded; }
  get scroll() {
    const followX = Math.round(173 * this.viewWidth / tune.width);
    return Math.max(0, Math.min(this.layout.end - this.viewWidth, this.x - followX));
  }
  get shotY() { return this.feet - (this.crouched ? 12 : 20); }
  queueJump() { this.jumpBuffer = tune.jumpBufferMs / 1000; }
  startAtArena() {
    if (!this.boss || this.time !== 0) return;
    this.x = this.boss.arena.start - 28;
    this.furthest = this.checkpoint = this.x;
  }

  step(dt: number, held: ReadonlySet<Action>, ultimateRequested: boolean) {
    if (this.over) return;
    this.time += dt;
    this.invulnerable = Math.max(0, this.invulnerable - dt);
    this.cooldown -= dt;
    this.castLeft -= dt;
    this.meleeLeft -= dt;
    this.ultimateLeft -= dt;
    this.comboLeft -= dt;
    if (this.comboLeft <= 0) this.combo = 0;

    this.movePlayer(dt, held);
    if (this.over) return;
    this.updateBoss(dt);
    if (held.has('melee') && this.meleeLeft <= 0) {
      this.meleeLeft = tune.meleeDuration;
      this.meleeResolved = false;
      this.meleeFacing = this.facing;
    }
    if (ultimateRequested && this.collector.useUltimate()) {
      this.ultimateLeft = tune.ultimateMs / 1000;
      this.swing('ultimate', this.facing, tune.ultimateReach, tune.ultimateDamage, 70);
    }
    if (held.has('cast') && this.cooldown <= 0 && this.meleeLeft <= 0 && this.ultimateLeft <= 0 && this.collector.useCast()) {
      this.cooldown = tune.castCooldownMs / 1000;
      this.castLeft = 0.24;
      this.spawn('bolt', this.x + 19 * this.facing, this.shotY, { direction: this.facing });
      this.cues.push({ kind: 'cast', x: this.x + 17 * this.facing, y: this.shotY, direction: this.facing });
    }
    if (!this.meleeResolved && this.meleeLeft <= tune.meleeDuration - tune.meleeWindup) {
      this.meleeResolved = true;
      this.swing('melee', this.meleeFacing, tune.meleeReach, tune.meleeDamage, tune.meleeHeight);
    }

    for (const actor of this.actors) this.moveActor(actor, dt);
    this.resolveBolts();
    this.resolvePlayer();

    for (let i = this.actors.length - 1; i >= 0; i--) {
      const actor = this.actors[i];
      if (actor.hp <= 0 || (actor.kind === 'bolt' && actor.age > tune.shotLifetime) ||
          ((actor.kind === 'enemy-shot' || actor.kind === 'ground-wave') && actor.age > (actor.lifetime ?? tune.enemyShotLifetime))) this.actors.splice(i, 1);
    }
    this.won = this.health > 0 && this.x >= this.layout.exit && this.grounded && (!this.boss || this.boss.defeated);
  }

  private updateBoss(dt: number) {
    const boss = this.boss;
    if (!boss) return;
    const previousPhase = boss.phase;
    const move = boss.step(this.x, dt);
    if (boss.phase === 'warning' && previousPhase !== 'warning') {
      this.cues.push({ kind: 'boss-warning', x: boss.arena.bossX, y: tune.groundY });
    }
    if (!move) return;
    const bonus = boss.profile.bonus;
    if (move === 'punch') {
      this.cues.push({ kind: 'boss-punch', x: boss.arena.bossX - 68, y: tune.groundY - 26 });
      if (boss.arena.bossX - this.x <= boss.profile.punchReach && this.feet > tune.groundY - 47) {
        this.damagePlayer(tune.guardian.punchDamage + bonus);
      }
      return;
    }
    if (move === 'eruption' || move === 'forge-burst') {
      for (const x of boss.rockMarks) {
        this.spawn('rising-rock', x, tune.groundY - 4, {
          damage: tune.guardian.rockDamage + bonus, velocityY: -tune.guardian.rockSpeed, heated: move === 'forge-burst',
        });
        this.cues.push({ kind: 'land', x, y: tune.groundY });
      }
      return;
    }
    if (move === 'astral-lanes') {
      const x = boss.arena.bossX - 36;
      this.spawn('enemy-shot', x, tune.groundY - 29, { direction: -1, damage: tune.guardian.crystalDamage + bonus });
      this.spawn('ground-wave', x, tune.groundY - 7, { direction: -1, damage: tune.guardian.groundDamage + bonus, delay: 0.53 });
      return;
    }
    const wave = move === 'slam';
    this.spawn(wave ? 'ground-wave' : 'enemy-shot', boss.arena.bossX - 36, tune.groundY - (wave ? 7 : 29), {
      direction: -1,
      damage: (wave ? tune.guardian.groundDamage : tune.guardian.crystalDamage) + bonus,
    });
  }

  private movePlayer(dt: number, held: ReadonlySet<Action>) {
    this.crouched = this.grounded && held.has('duck');
    if (this.grounded) this.lastGround = this.time;
    if (this.jumpBuffer > 0 && (this.grounded || this.time - this.lastGround <= tune.coyoteMs / 1000)) {
      this.velocity = tune.jumpVelocity;
      this.grounded = false;
      this.crouched = false;
      this.lastGround = -Infinity;
      this.jumpBuffer = 0;
      this.cues.push({ kind: 'jump', x: this.x, y: this.feet });
    }
    this.jumpBuffer -= dt;
    const direction = Number(held.has('right')) - Number(held.has('left'));
    if (direction) this.facing = direction > 0 ? 1 : -1;
    this.speed = direction * (this.crouched ? tune.duckSpeed : tune.moveSpeed);
    this.x = Math.max(tune.hitbox.halfWidth, Math.min(this.layout.end - tune.hitbox.halfWidth, this.x + this.speed * dt));
    if (this.boss?.active) this.x = Math.max(this.boss.arena.start - 25, Math.min(this.boss.arena.bossX - 43, this.x));
    if (this.x > this.furthest) {
      this.collector.travel((this.x - this.furthest) * tune.metresPerPixel);
      this.furthest = this.x;
    }

    const wasGrounded = this.grounded;
    this.grounded = false;
    this.velocity += tune.gravity * dt;
    const nextFeet = this.feet + this.velocity * dt;
    const surface = this.velocity >= 0 ? landingAt(this.layout.surfaces, this.x, this.feet, nextFeet) : undefined;
    if (surface) {
      this.grounded = true;
      this.feet = surface.top;
      this.velocity = 0;
      for (const checkpoint of this.layout.checkpoints) {
        if (checkpoint > this.checkpoint && this.x >= checkpoint) this.checkpoint = checkpoint;
      }
      if (!wasGrounded) this.cues.push({ kind: 'land', x: this.x, y: this.feet });
    } else {
      this.feet = nextFeet;
      this.crouched = false;
    }
    if (this.feet > tune.fallLimit) {
      this.damagePlayer(tune.fallDamage);
      this.x = this.checkpoint;
      this.feet = tune.groundY;
      this.velocity = 0;
      this.grounded = true;
      this.jumpBuffer = 0;
    }
  }

  private spawn(kind: ActorKind, x: number, y: number, extra: Partial<Actor> = {}) {
    const actor: Actor = { id: this.stagePrefix + ':' + ++this.id, kind, x, y, age: 0, hp: 1, direction: 1, ...extra };
    this.actors.push(actor);
    return actor;
  }

  private moveActor(actor: Actor, dt: number) {
    if ((actor.delay ?? 0) > 0) {
      actor.delay = (actor.delay ?? 0) - dt;
      return;
    }
    actor.age += dt;
    if (actor.kind === 'bolt') {
      actor.x += tune.projectileSpeed * dt * actor.direction;
      return;
    }
    if (actor.kind === 'enemy-shot' || actor.kind === 'ground-wave') {
      actor.x += (actor.kind === 'ground-wave' ? tune.shockwaveSpeed : tune.enemyShotSpeed) * dt * actor.direction;
      return;
    }
    if (actor.kind === 'rising-rock') {
      actor.velocityY = (actor.velocityY ?? 0) + tune.guardian.rockGravity * dt;
      actor.y += actor.velocityY * dt;
      if (actor.y > tune.groundY + 2) actor.hp = 0;
      return;
    }
    const { patrol } = actor;
    if (isEnemy(actor.kind) && patrol) {
      const enemy = tune.enemies[actor.kind];
      if (this.enemyAttack(actor, actor.kind, dt)) return;
      const phase = actor.age % 1.5;
      const speed = actor.kind === 'slime' ? enemy.speed * (phase > 0.48 && phase < 1.0 ? 1.65 : 0.37) : enemy.speed;
      actor.x += actor.direction * speed * dt;
      if (actor.x >= patrol.right || actor.x <= patrol.left) {
        actor.x = Math.max(patrol.left, Math.min(patrol.right, actor.x));
        actor.direction = actor.x === patrol.left ? 1 : -1;
      }
      const lift = actor.kind === 'slime' ? Math.max(0, Math.sin((phase - 0.46) * 5.6)) * 10
        : actor.kind === 'void-eye' ? Math.sin(actor.age * 4.2) * 5 : 0;
      actor.y = patrol.feet - enemy.height / 2 - lift;
    }
    if (actor.dropFrom !== undefined && actor.dropTo !== undefined) {
      const progress = Math.min(1, actor.age / tune.dropFallSeconds);
      actor.y = actor.dropFrom + (actor.dropTo - actor.dropFrom) * progress - Math.sin(progress * Math.PI) * 10;
    }
  }

  private enemyAttack(actor: Actor, kind: EnemyKind, dt: number) {
    const tuneEnemy = tune.enemies[kind];
    const difficulty = this.layout.difficulty ?? 0;
    const damage = tuneEnemy.damage + difficulty * 3;
    if ((actor.warning ?? 0) > 0) {
      actor.warning = (actor.warning ?? 0) - dt;
      if (actor.warning > 0) return true;
      actor.recovery = kind === 'void-eye' ? 2.15 : 1.35;
      const reach = (this.x - actor.x) * actor.direction;
      if (kind === 'void-eye') {
        const floor = actor.patrol?.feet ?? tune.groundY - 31;
        this.spawn('enemy-shot', actor.x + 12 * actor.direction, floor + 2, { direction: actor.direction, damage, lifetime: 0.78 });
      } else {
        const y = actor.y + tuneEnemy.height / 2 - 12;
        this.cues.push({ kind: 'enemy-strike', x: actor.x + actor.direction * 18, y, direction: actor.direction });
        if (reach >= -5 && reach <= tuneEnemy.reach && Math.abs(this.feet - (y + 12)) < 23) this.damagePlayer(damage);
      }
      return true;
    }
    if ((actor.recovery ?? 0) > 0) {
      actor.recovery = (actor.recovery ?? 0) - dt;
      return false;
    }
    const distance = this.x - actor.x;
    const floor = actor.patrol?.feet ?? tune.groundY;
    if (Math.abs(distance) > tuneEnemy.reach || Math.abs(this.feet - floor) > (kind === 'void-eye' ? 52 : 32)) return false;
    actor.direction = distance >= 0 ? 1 : -1;
    actor.warning = tuneEnemy.windup - difficulty * 0.04;
    return true;
  }

  private swing(kind: 'melee' | 'ultimate', direction: Facing, range: number, damage: number, height: number) {
    this.cues.push({ kind, x: this.x, y: this.shotY, direction });
    for (const actor of [...this.actors]) {
      if (!isEnemy(actor.kind) || actor.hp <= 0) continue;
      const forward = (actor.x - this.x) * direction;
      if (forward < -3 || forward > range || Math.abs(actor.y - this.shotY) > height) continue;
      this.damageEnemy(actor, actor.kind, damage);
      if (kind === 'melee') this.collector.gainEnergy(tune.meleeEnergy);
    }
    const boss = this.boss;
    if (boss?.active && (boss.arena.bossX - this.x) * direction > 0 &&
        Math.abs(boss.arena.bossX - this.x) <= range + 24 && this.shotY >= tune.groundY - 96) {
      this.damageBoss(damage, kind === 'melee');
    }
  }

  private resolveBolts() {
    for (const bolt of this.actors) {
      if (bolt.kind !== 'bolt' || bolt.hp <= 0) continue;
      for (const target of this.actors) {
        if (!isEnemy(target.kind) || target.hp <= 0) continue;
        const enemy = tune.enemies[target.kind];
        if (Math.abs(bolt.x - target.x) > enemy.halfWidth + tune.projectileRadius ||
            Math.abs(bolt.y - target.y) > enemy.height / 2 + tune.projectileRadius) continue;
        bolt.hp = 0;
        this.damageEnemy(target, target.kind, tune.castDamage);
        break;
      }
      const boss = this.boss;
      if (bolt.hp > 0 && boss?.active && Math.abs(bolt.x - boss.arena.bossX) < 37 && bolt.y >= tune.groundY - 95 && bolt.y <= tune.groundY) {
        bolt.hp = 0;
        this.damageBoss(tune.castDamage, false);
      }
    }
  }

  private damageBoss(amount: number, melee: boolean) {
    const boss = this.boss;
    if (!boss?.active) return;
    if (melee && boss.phase === 'exposed') this.collector.gainEnergy(tune.meleeEnergy);
    const hit = boss.damage(amount);
    const x = boss.arena.bossX;
    this.cues.push({ kind: 'boss-hit', amount: hit, x: x - 20, y: tune.groundY - 62 });
    if (!boss.defeated) return;
    this.cues.push({ kind: 'boss-death', x, y: tune.groundY - 36 });
    for (const actor of this.actors) if (actor.kind === 'enemy-shot' || actor.kind === 'ground-wave' || actor.kind === 'rising-rock') actor.hp = 0;
    for (const [i, coin] of this.collector.defeat(this.stagePrefix + ':boss', 'boss').entries()) {
      this.spawn('coin', x - 42 + i * 7, tune.groundY - 48 - (i % 3) * 4, {
        coin, dropFrom: tune.groundY - 48, dropTo: tune.groundY - 13,
      });
    }
  }

  private damageEnemy(target: Actor, enemy: EnemyKind, damage: number) {
    target.hp -= damage;
    this.cues.push({ kind: 'hit', x: target.x, y: target.y, enemy, amount: damage });
    if (target.hp > 0) return;
    const feet = target.y + tune.enemies[enemy].height / 2;
    this.cues.push({ kind: 'death', x: target.x, y: enemy === 'void-eye' ? target.y : feet, enemy });
    this.combo = this.comboLeft > 0 ? this.combo + 1 : 1;
    this.comboLeft = tune.comboWindowMs / 1000;
    this.maxCombo = Math.max(this.maxCombo, this.combo);
    const floors = this.layout.surfaces.filter(surface => target.x >= surface.x && target.x < surface.end);
    const surface = floors.filter(floor => floor.top >= feet - 1).sort((a, b) => a.top - b.top)[0] ?? floors[0];
    const dropTo = (surface?.top ?? tune.groundY) - 13;
    this.collector.defeat(target.id, 'normal').forEach((coin, i) => {
      const naturalX = target.x + (i - 1) * tune.dropSpacing;
      const x = surface ? Math.max(surface.x + 8, Math.min(surface.end - 8, naturalX)) : naturalX;
      this.spawn('coin', x, target.y, { coin, dropFrom: target.y, dropTo });
    });
    if (++this.killsSinceCrystal >= tune.killsPerCrystal) {
      this.killsSinceCrystal = 0;
      this.spawn('crystal', target.x, target.y, { dropFrom: target.y, dropTo: dropTo - 2 });
    }
    if (this.healingRoll() < tune.healDropChance) {
      this.spawn('heart', target.x, target.y, { dropFrom: target.y, dropTo });
    }
  }

  private damagePlayer(amount: number) {
    if (this.invulnerable > 0) return;
    this.health = Math.max(0, this.health - amount);
    this.invulnerable = tune.invulnerableMs / 1000;
    this.combo = this.comboLeft = 0;
    this.cues.push({ kind: 'damage', x: this.x, y: this.feet - 20, amount });
  }

  private resolvePlayer() {
    const hitbox = tune.hitbox;
    const top = this.feet - (this.crouched ? hitbox.crouching : hitbox.standing);
    for (const actor of this.actors) {
      if (actor.hp <= 0 || actor.kind === 'bolt' || (actor.delay ?? 0) > 0) continue;
      if (isEnemy(actor.kind)) continue;
      if (actor.kind === 'enemy-shot' || actor.kind === 'ground-wave' || actor.kind === 'rising-rock') {
        const radius = actor.kind === 'rising-rock' ? tune.guardian.rockRadius : actor.kind === 'ground-wave' ? 7 : 5;
        if (Math.abs(actor.x - this.x) > hitbox.halfWidth + radius || top > actor.y + radius || this.feet < actor.y - radius) continue;
        actor.hp = 0;
        this.damagePlayer(actor.damage ?? 0);
        if (this.over) break;
      } else {
        if (actor.dropFrom !== undefined && actor.age < tune.dropFallSeconds) continue;
        const radius = tune.pickupRadius;
        if (Math.abs(actor.x - this.x) > hitbox.halfWidth + radius ||
            this.feet < actor.y - radius || top > actor.y + radius) continue;
        if (actor.kind === 'crystal') {
          if (this.collector.energy >= tune.maxEnergy) continue;
          this.collector.collectCrystal();
          this.cues.push({ kind: 'charge', x: actor.x, y: actor.y });
        }
        if (actor.kind === 'heart') {
          if (this.health >= tune.maxHealth) continue;
          this.health = Math.min(tune.maxHealth, this.health + tune.healHealth);
          this.cues.push({ kind: 'heal', x: actor.x, y: actor.y });
        }
        if (actor.coin && this.collector.pickup(actor.coin)) this.cues.push({ kind: 'pickup', x: actor.x, y: actor.y });
        actor.hp = 0;
      }
    }
  }
}
