import { BALANCE } from './balance.ts';

const tune = BALANCE.guardian;
export type GuardianMove = 'slam' | 'crystal' | 'punch' | 'eruption' | 'forge-burst' | 'astral-lanes';
export type GuardianPhase = 'waiting' | 'guard' | 'warning' | 'exposed' | 'defeated';

export type BossId = 'guardian' | 'forge-warden' | 'astral-sentinel';
export interface Arena { start: number; bossX: number; boss?: BossId }
interface BossProfile {
  name: string; texture: string; hp: number; recovery: number; bonus: number; punchReach: number;
  moves: readonly GuardianMove[];
}
export const bossProfiles: Record<BossId, BossProfile> = {
  guardian: { name: 'Guardian Cổ Đại', texture: 'guardian-poses', hp: tune.hp, recovery: tune.recovery, bonus: 0,
    punchReach: tune.punchReach, moves: ['slam', 'crystal', 'punch', 'eruption'] },
  'forge-warden': { name: 'Giáp Lửa', texture: 'forge-warden-poses', hp: 310, recovery: tune.forge.recovery, bonus: 4,
    punchReach: 122, moves: ['punch', 'punch', 'slam', 'forge-burst'] },
  'astral-sentinel': { name: 'Giám Tinh', texture: 'astral-sentinel-poses', hp: 330, recovery: 1.96, bonus: 3,
    punchReach: 108, moves: ['crystal', 'eruption', 'astral-lanes', 'astral-lanes'] },
};
export const moveLabels: Record<GuardianMove, string> = {
  slam: 'Sóng đất · Nhảy', crystal: 'Đạn cao · Cúi', punch: 'Cú đấm · Lùi khỏi vùng đỏ', eruption: 'Đá trồi · Rời ô cam',
  'forge-burst': 'Ba cột lửa · Ra khỏi vùng sáng', 'astral-lanes': 'Song tuyến · Cúi rồi nhảy',
};

export class Guardian {
  hp: number;
  phase: GuardianPhase = 'waiting';
  move: GuardianMove = 'slam';
  remaining = 0;
  warningTime: number = tune.windup;
  rockMarks: readonly number[] = [];
  private previous?: GuardianMove;
  private streak = 0;
  readonly arena: Arena;
  readonly profile: BossProfile;
  private readonly random: () => number;

  constructor(arena: Arena, random: () => number) {
    this.arena = arena;
    this.random = random;
    this.profile = bossProfiles[arena.boss ?? 'guardian'];
    this.hp = this.profile.hp;
  }

  get active() { return this.phase !== 'waiting' && this.phase !== 'defeated'; }
  get defeated() { return this.phase === 'defeated'; }

  step(playerX: number, dt: number): GuardianMove | undefined {
    if (this.defeated) return;
    if (this.phase === 'waiting') {
      if (playerX < this.arena.start) return;
      this.phase = 'guard';
      this.remaining = tune.entryDelay;
    }
    this.remaining -= dt;
    if (this.remaining > 0) return;
    if (this.phase === 'guard' || this.phase === 'exposed') {
      this.phase = 'warning';
      const moves = this.profile.moves;
      const available = this.streak < 2 ? moves : moves.filter(move => move !== this.previous);
      this.move = available[Math.floor(this.random() * available.length)];
      this.streak = this.move === this.previous ? this.streak + 1 : 1;
      this.previous = this.move;
      this.warningTime = this.move === 'forge-burst' ? tune.forge.burstWindup : this.move === 'eruption' ? 1.02
        : this.move === 'punch' ? 0.85 : this.move === 'astral-lanes' ? 0.96 : tune.windup;
      this.remaining = this.warningTime;
      if (this.move === 'eruption' || this.move === 'forge-burst') {
        const x = Math.max(this.arena.start - 4, Math.min(playerX, this.arena.bossX - 45));
        if (this.move === 'forge-burst') {
          const center = Math.max(this.arena.start + 42, Math.min(x, this.arena.bossX - 69));
          const spacing = tune.forge.columnSpacing;
          this.rockMarks = [center - spacing, center, center + spacing];
        } else {
          const left = x - 52;
          this.rockMarks = [x, left >= this.arena.start - 12 ? left : x + 52];
        }
      } else this.rockMarks = [];
      return;
    }
    this.phase = 'exposed';
    this.remaining = this.profile.recovery;
    return this.move;
  }

  damage(amount: number) {
    if (!this.active) return 0;
    const hit = Math.min(this.hp, this.phase === 'exposed' ? amount : Math.max(1, Math.round(amount * tune.armor)));
    this.hp -= hit;
    if (this.hp === 0) this.phase = 'defeated';
    return hit;
  }
}
