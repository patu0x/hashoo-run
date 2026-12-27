export function cleanNickname(value: string) {
  const normalized = value.normalize('NFC').replace(/\s+/gu, ' ').replace(/[\p{Cc}\p{Cf}]/gu, '').trim();
  return Array.from(normalized).slice(0, 24).join('').trim();
}

export interface RunRecord {
  id: string;
  nickname: string;
  hskCollected: number;
  distance: number;
  kills: number;
  bossKills: number;
  maxCombo: number;
  completedAt: string;
  gameVersion: string;
  schemaVersion: 2;
}

export interface HskPickup {
  runId: string;
  id: string;
}
