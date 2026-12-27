import { BALANCE as tune } from './balance.ts';
import type { Arena } from './Guardian.ts';

export interface Surface { x: number; end: number; top: number; raised?: true }
interface Gap { x: number; end: number }
interface Patrol { kind: keyof typeof tune.enemies; x: number; left: number; right: number; feet: number }
type Point = readonly [number, number];
export interface ForestLayout {
  seed: number;
  end: number;
  exit: number;
  gaps: readonly Gap[];
  surfaces: readonly Surface[];
  checkpoints: readonly number[];
  coins: readonly Point[];
  patrols: readonly Patrol[];
  arena?: Arena;
  difficulty?: number;
}

const tutorial = {
  gap: { x: 320, end: 384 },
  platforms: [
    { x: 576, end: 672, top: 182, raised: true },
    { x: 704, end: 832, top: 150, raised: true },
    { x: 864, end: 960, top: 182, raised: true },
  ] as Surface[],
  checkpoints: [108, 420],
  coins: [
    [184, 201], [210, 201], [337, 170], [360, 166], [408, 201],
    [492, 201], [602, 169], [639, 169], [725, 136], [760, 136], [797, 136], [916, 169],
  ],
} as const;

const tutorialPatrols: readonly Patrol[] = [
  { kind: 'mushroom', x: 543, left: 504, right: 562, feet: tune.groundY },
  { kind: 'slime', x: 685, left: 645, right: 740, feet: tune.groundY },
  { kind: 'void-eye', x: 878, left: 842, right: 965, feet: tune.groundY - 29 },
  { kind: 'mushroom', x: 802, left: 730, right: 814, feet: 150 },
];

const roomStart = 1024;
const roomWidth = 640;
const variants = [
  { gap: 64, width: 64, decks: [[192, 288, 182], [320, 416, 150], [448, 512, 182]], patrol: 330, air: 531 },
  { gap: 128, width: 96, decks: [[288, 352, 182], [384, 480, 150], [512, 576, 118]], patrol: 389, air: 563 },
  { gap: 192, width: 64, decks: [[320, 384, 182], [416, 480, 150], [512, 608, 182]], patrol: 397, air: 579 },
  { gap: 96, width: 96, decks: [[256, 320, 182], [352, 448, 150], [480, 576, 150]], patrol: 363, air: 541 },
] as const;

/** Independent 32-bit stream for reproducible level layouts and drop rolls. */
export function seededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = Math.imul(state ^ (state >>> 15), state | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 0x100000000;
  };
}

export function forestCode(seed: number) { return seed.toString(16).padStart(8, '0').toUpperCase(); }

export function readForestCode(value: string | null) {
  return value && /^[0-9a-f]{1,8}$/i.test(value) ? Number.parseInt(value, 16) : undefined;
}

function bakeSurfaces(end: number, gaps: readonly Gap[], platforms: readonly Surface[]): Surface[] {
  return [
    ...[0, ...gaps.map(gap => gap.end)].map((x, i) => ({ x, end: gaps[i]?.x ?? end, top: tune.groundY })),
    ...platforms,
  ];
}

export function createForest(seed: number, difficulty = 0): ForestLayout {
  seed >>>= 0;
  const random = seededRandom(seed);
  const gaps: Gap[] = [tutorial.gap];
  const platforms = [...tutorial.platforms];
  const checkpoints = [...tutorial.checkpoints] as number[];
  const coins: Point[] = [...tutorial.coins];
  const patrols = [...tutorialPatrols];
  const pool = [...variants];
  const ground = tune.groundY;

  for (let room = 0; room < 3; room++) {
    const [variant] = pool.splice(Math.floor(random() * pool.length), 1);
    const offset = roomStart + room * roomWidth;
    const x = offset + variant.gap;
    const end = x + (difficulty > 0 ? 96 : variant.width);
    gaps.push({ x, end });
    checkpoints.push(x - 36, end + 30);
    coins.push([x + 16, ground - 46], [end - 16, ground - 46], [end + 56, ground - 13], [offset + 599, ground - 13]);

    for (const [left, right, top] of variant.decks) {
      platforms.push({ x: offset + left, end: offset + right, top, raised: true });
      const lootOffset = Math.floor(random() * 17) - 8;
      coins.push([offset + (left + right) / 2 + lootOffset, top - 15]);
    }
    const patrol = offset + variant.patrol;
    patrols.push({ kind: room === 1 ? 'slime' : 'mushroom', x: patrol, left: patrol - 31, right: patrol + 33, feet: ground });
    const air = offset + variant.air;
    patrols.push({ kind: 'void-eye', x: air, left: air - 26, right: air + 25, feet: ground - 30 });
  }

  const end = roomStart + 3 * roomWidth + 128;
  const exit = end - 72;
  coins.push([exit - 47, ground - 13], [exit - 25, ground - 13]);
  return { seed, end, exit, gaps, surfaces: bakeSurfaces(end, gaps, platforms), checkpoints, coins, patrols, difficulty };
}

export function landingAt(surfaces: readonly Surface[], x: number, lastFeet: number, nextFeet: number) {
  let landing: Surface | undefined;
  for (const surface of surfaces) {
    if (x >= surface.x && x < surface.end && lastFeet <= surface.top && nextFeet >= surface.top &&
        (!landing || surface.top < landing.top)) landing = surface;
  }
  return landing;
}

