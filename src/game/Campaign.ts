import { BALANCE as tune } from './balance.ts';
import { createForest } from './Forest.ts';
import type { ForestLayout, Surface } from './Forest.ts';
import type { BossId } from './Guardian.ts';

export type Mode = 'ranked' | 'free';
export const RANKED_VERSION = 'campaign-six-2';
export const RANKED_SEED = 0x80a462d1;
export const chapters = [
  { id: 'forest', title: 'Rừng cổ', ground: 'forest-ground', background: 'forest-far', sky: 0x211739, salt: 0 },
  { id: 'ruins', title: 'Tàn tích Hoàng hôn', ground: 'ruins-ground', background: 'ruins-far', sky: 0x37243e, salt: 0x1ee78842 },
  { id: 'cave', title: 'Hang Pha Lê', ground: 'crystal-cave-ground', background: 'crystal-cave-far', sky: 0x142544, salt: 0xa7061fb4 },
  { id: 'swamp', title: 'Đầm Sương', ground: 'swamp-ground', background: 'swamp-far', sky: 0x183b39, salt: 0x520426a3 },
  { id: 'forge', title: 'Lò Rèn Tro', ground: 'forge-ground', background: 'forge-far', sky: 0x3a1c1e, salt: 0x12ef54cd },
  { id: 'observatory', title: 'Đài Thiên Văn', ground: 'observatory-ground', background: 'observatory-far', sky: 0x191d47, salt: 0xff2ca1e4 },
] as const;

type ChapterId = typeof chapters[number]['id'];
interface Entrance {
  gap: readonly [number, number]; decks: readonly (readonly [number, number, number])[];
  secondaryGround: 'slime' | 'mushroom'; secondPatrol: number;
  flyer: number; boss?: BossId;
  anotherGap?: readonly [number, number];
}
const entrances: Record<Exclude<ChapterId, 'forest'>, Entrance> = {
  ruins: { gap: [448, 544], decks: [[224, 320, 182], [352, 448, 150], [576, 672, 182], [704, 832, 150], [864, 960, 182]],
    secondaryGround: 'slime', secondPatrol: 685, flyer: 799 },
  cave: { gap: [384, 480], decks: [[192, 288, 182], [544, 640, 182], [672, 768, 150], [800, 896, 118], [928, 992, 150]],
    secondaryGround: 'mushroom', secondPatrol: 621, flyer: 799, boss: 'guardian' },
  swamp: { gap: [352, 416], anotherGap: [704, 768], decks: [[192, 288, 182], [448, 544, 182], [576, 672, 150], [800, 864, 182], [896, 992, 150]],
    secondaryGround: 'slime', secondPatrol: 552, flyer: 861 },
  forge: { gap: [448, 544], anotherGap: [768, 864], decks: [[256, 320, 182], [352, 416, 150], [576, 672, 182], [704, 768, 150], [896, 992, 182]],
    secondaryGround: 'slime', secondPatrol: 651, flyer: 937, boss: 'forge-warden' },
  observatory: { gap: [416, 512], decks: [[160, 224, 182], [256, 352, 150], [544, 640, 182], [672, 768, 150], [800, 896, 118], [928, 992, 150]],
    secondaryGround: 'mushroom', secondPatrol: 661, flyer: 880, boss: 'astral-sentinel' },
};

export const chapterBoss = (index: number) => {
  const id = chapters[index]?.id;
  return id && id !== 'forest' ? entrances[id].boss : undefined;
};

export function createChapter(seed: number, index: number): ForestLayout {
  const chapter = chapters[index];
  if (!chapter) throw new RangeError('Unknown chapter');
  const base = createForest(seed ^ chapter.salt, Math.min(2, index));
  if (chapter.id === 'forest') return base;

  // Replace the forest tutorial with a chapter-specific entrance. The last
  // three modules still come from the seed and reconnect at a flat seam.
  const groundY = tune.groundY;
  const profile = entrances[chapter.id];
  const end = profile.boss ? base.end + 448 : base.end;
  const entranceGaps = [profile.gap, ...(profile.anotherGap ? [profile.anotherGap] : [])].map(([x, end]) => ({ x, end }));
  const entranceDecks: Surface[] = profile.decks.map(([x, end, top]) => ({ x, end, top, raised: true }));
  const gaps = [...entranceGaps, ...base.gaps.slice(1)];
  const surfaces = [
    ...[0, ...gaps.map(hole => hole.end)].map((x, i) => ({ x, end: gaps[i]?.x ?? end, top: groundY })),
    ...entranceDecks,
    ...base.surfaces.filter(surface => surface.raised && surface.x >= 1024),
  ];
  const hills = entranceDecks.map(deck => [(deck.x + deck.end) / 2, deck.top - 15] as const);
  return {
    ...base,
    end,
    exit: profile.boss ? end - 65 : base.exit,
    arena: profile.boss ? { start: base.end + 32, bossX: base.end + 230, boss: profile.boss } : undefined,
    gaps,
    surfaces,
    coins: [
      [164, groundY - 13], ...entranceGaps.flatMap(gap => [[gap.x + 22, groundY - 49], [gap.end - 18, groundY - 49],
        [gap.end + 34, groundY - 13]] as const), [958, groundY - 13], ...hills,
      ...base.coins.filter(([x]) => x >= 1024),
    ],
    patrols: [
      { kind: chapter.id === 'cave' ? 'slime' : 'mushroom', x: 285, left: 258, right: 322, feet: groundY },
      { kind: profile.secondaryGround, x: profile.secondPatrol, left: profile.secondPatrol - 23, right: profile.secondPatrol + 27, feet: groundY },
      { kind: 'void-eye', x: profile.flyer, left: profile.flyer - 32, right: profile.flyer + 39, feet: groundY - 31 },
      ...base.patrols.filter(patrol => patrol.x >= 1024),
    ],
    checkpoints: [108, ...entranceGaps.flatMap(gap => [gap.x - 43, gap.end + 27]), ...base.checkpoints.filter(x => x >= 1024)],
  };
}
