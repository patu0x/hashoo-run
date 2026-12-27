import { BALANCE } from '../game/balance.ts';
import type { HskPickup, RunRecord } from '../game/types.ts';
import { cleanNickname } from '../game/types.ts';

/** Simulation-only state. Views may read it; HSK changes only through pickup(). */
export class HskCollector {
  readonly runId: string;
  private collected = new Set<string>();
  private killed = new Set<string>();
  private hsk = 0;
  private metres = 0;
  private killCount = 0;
  private bosses = 0;
  private energyValue = 0;
  private finished?: RunRecord;

  constructor(runId: string) {
    if (!runId.trim()) throw new Error('Run ID must not be empty');
    this.runId = runId;
  }
  get hskCollected() { return this.hsk; }
  get energy() { return this.energyValue; }
  get distance() { return this.metres; }

  pickup(coin: HskPickup): boolean {
    if (this.finished || coin.runId !== this.runId || !coin.id.trim() || this.collected.has(coin.id)) return false;
    this.collected.add(coin.id);
    this.hsk++;
    return true;
  }

  travel(metres: number) {
    if (!this.finished && Number.isFinite(metres) && metres > 0) this.metres += metres;
  }

  defeat(enemyId: string, kind: keyof typeof BALANCE.drops): HskPickup[] {
    if (this.finished || !enemyId.trim() || this.killed.has(enemyId)) return [];
    this.killed.add(enemyId);
    this.killCount++;
    if (kind === 'boss') this.bosses++;
    this.energyValue = Math.min(BALANCE.maxEnergy, this.energyValue + (kind === 'normal' ? BALANCE.normalKillEnergy : BALANCE.eliteKillEnergy));
    // Actual world spawn and overlap belong to Combat/PlayScene, not this counter.
    return Array.from({ length: BALANCE.drops[kind] }, (_, index) => ({ runId: this.runId, id: `drop:${enemyId}:${index}` }));
  }

  collectCrystal() {
    this.gainEnergy(BALANCE.crystalEnergy);
  }

  gainEnergy(amount: number) {
    if (!this.finished) this.energyValue = Math.min(BALANCE.maxEnergy, this.energyValue + amount);
  }

  useUltimate(): boolean {
    return this.spendEnergy(BALANCE.ultimateCost);
  }

  useCast(): boolean {
    return this.spendEnergy(BALANCE.castCost);
  }

  private spendEnergy(cost: number): boolean {
    if (this.finished || this.energyValue < cost) return false;
    this.energyValue -= cost;
    return true;
  }

  complete(nickname: string, maxCombo: number, completedAt = new Date().toISOString(), gameVersion = '0.2.0'): RunRecord {
    if (!this.finished) {
      if (!Number.isFinite(Date.parse(completedAt))) throw new Error('Invalid completion date');
      this.finished = Object.freeze({ id: this.runId, nickname: cleanNickname(nickname) || 'Hashoo',
        hskCollected: this.hsk, distance: Math.floor(this.metres), kills: this.killCount, bossKills: this.bosses,
        maxCombo: Number.isSafeInteger(maxCombo) && maxCombo >= 0 ? maxCombo : 0,
        completedAt: new Date(completedAt).toISOString(), gameVersion, schemaVersion: 2 });
    }
    return this.finished;
  }
}
