import type { RunRecord } from '../game/types.ts';
import { cleanNickname } from '../game/types.ts';

export const RECORDS_KEY = 'hashoo.hsk.records.v2';
export interface LocalStore { getItem(key: string): string | null; setItem(key: string, value: string): void }
export type Period = 'all' | 'today' | 'week';
const statKeys = ['hskCollected', 'distance', 'kills', 'bossKills', 'maxCombo'] as const;

export function validRecord(value: unknown): value is RunRecord {
  if (!value || typeof value !== 'object') return false;
  const r = value as Record<string, unknown>;
  return r.schemaVersion === 2 && typeof r.id === 'string' && r.id.length > 0 && r.id.length <= 128
    && typeof r.nickname === 'string' && r.nickname.length > 0 && Array.from(r.nickname).length <= 24
    && typeof r.gameVersion === 'string' && typeof r.completedAt === 'string'
    && Number.isFinite(Date.parse(r.completedAt))
    && statKeys.every(k => Number.isSafeInteger(r[k]) && (r[k] as number) >= 0);
}

/** Periods use the device timezone, week starts Monday. No synthetic records. */
export function rankRecords(records: readonly RunRecord[], period: Period = 'all', now = new Date()): RunRecord[] {
  const start = new Date(now); start.setHours(0, 0, 0, 0);
  if (period === 'week') start.setDate(start.getDate() - (start.getDay() + 6) % 7);
  const minimum = period === 'all' ? -Infinity : start.getTime();
  return records.filter(validRecord).filter(r => Date.parse(r.completedAt) >= minimum && Date.parse(r.completedAt) <= now.getTime())
    .sort((a, b) => b.hskCollected - a.hskCollected || Date.parse(a.completedAt) - Date.parse(b.completedAt) || a.id.localeCompare(b.id));
}

export function nicknameKey(name: string) {
  return cleanNickname(name).toLocaleLowerCase('vi');
}

export function rankPlayers(records: readonly RunRecord[], period: Period = 'all', now = new Date()): RunRecord[] {
  const names = new Set<string>();
  return rankRecords(records, period, now).filter(record => {
    const name = nicknameKey(record.nickname);
    if (names.has(name)) return false;
    names.add(name);
    return true;
  });
}

/** v1 score keys are intentionally never read or overwritten. */
export class RunStorage {
  private store?: LocalStore;
  private memory: RunRecord[] = [];
  persistence: 'local' | 'memory' = 'local';
  issue: 'unavailable' | 'corrupt' | null = null;
  constructor(store?: LocalStore) { this.store = store; this.reload(); }

  private reload() {
    if (!this.store) { this.persistence = 'memory'; this.issue = 'unavailable'; return; }
    let raw: string | null;
    try { raw = this.store.getItem(RECORDS_KEY); }
    catch { this.persistence = 'memory'; this.issue = 'unavailable'; return; }
    try {
      if (raw === null) return;
      const data: unknown = JSON.parse(raw);
      if (!Array.isArray(data) || data.some(r => !validRecord(r))) {
        this.persistence = 'memory'; this.issue = 'corrupt'; return;
      }
      const unique = new Map<string, RunRecord>();
      for (const record of data) if (!unique.has(record.id)) unique.set(record.id, record);
      this.memory = [...unique.values()];
    } catch { this.persistence = 'memory'; this.issue = 'corrupt'; }
  }

  records(): RunRecord[] { return this.memory.map(record => ({ ...record })); }

  save(record: RunRecord): boolean {
    if (!validRecord(record) || this.memory.some(r => r.id === record.id)) return false;
    this.memory.push({ ...record });
    // Preserve best history AND recent low-scoring runs for period filters.
    const best = [...this.memory].sort((a, b) => b.hskCollected - a.hskCollected || Date.parse(a.completedAt) - Date.parse(b.completedAt)).slice(0, 500);
    const recent = [...this.memory].sort((a, b) => Date.parse(b.completedAt) - Date.parse(a.completedAt)).slice(0, 500);
    this.memory = [...new Map([...best, ...recent].map(r => [r.id, r])).values()];
    if (this.store && this.persistence === 'local') {
      try { this.store.setItem(RECORDS_KEY, JSON.stringify(this.memory)); }
      catch { this.persistence = 'memory'; this.issue = 'unavailable'; }
    }
    return true;
  }
}
