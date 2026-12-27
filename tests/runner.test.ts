import test from 'node:test';
import assert from 'node:assert/strict';
import { BALANCE as tune } from '../src/game/balance.ts';
import { createForest, forestCode, readForestCode } from '../src/game/Forest.ts';
import { Runner } from '../src/game/Runner.ts';
import { chapters, createChapter, RANKED_SEED } from '../src/game/Campaign.ts';
import type { Action } from '../src/game/Runner.ts';

const idle = new Set<Action>();
const right = new Set<Action>(['right']);

function advance(run: Runner, seconds: number, held = idle) {
  for (let i = 0; i < Math.round(seconds / tune.fixedStep); i++) run.step(tune.fixedStep, held, false);
}

test('Hashoo stands still without input and can walk back without earning distance again', () => {
  const run = new Runner('manual');
  advance(run, 2);
  assert.equal(run.x, tune.playerX);
  assert.equal(run.collector.distance, 0);
  advance(run, 0.5, right);
  const distance = run.collector.distance;
  assert.ok(distance > 0);
  advance(run, 0.5, new Set<Action>(['left']));
  assert.ok(Math.abs(run.x - tune.playerX) < 0.001);
  assert.equal(run.collector.distance, distance);
});

test('all four designed gaps can be jumped, while walking into one loses a heart', () => {
  for (const gap of createForest(1).gaps) {
    const jump = new Runner('jump');
    jump.x = gap.x - 17;
    jump.queueJump();
    advance(jump, 0.94, right);
    assert.ok(jump.x > gap.end);
    assert.equal(jump.feet, tune.groundY);
    assert.equal(jump.health, tune.maxHealth);

    const walk = new Runner('fall');
    walk.x = gap.x - 10;
    advance(walk, 0.74, right);
    assert.equal(walk.health, tune.maxHealth - tune.fallDamage);
    assert.ok(walk.x < gap.x);
  }
});

test('jumping reaches the upper route and its coins stay outside ground pickup height', () => {
  const run = new Runner('upper');
  run.x = 554;
  run.queueJump();
  advance(run, 0.75, right);
  assert.equal(run.feet, 182);
  assert.ok(run.collector.hskCollected > 0);
  const walking = new Runner('lower');
  walking.x = 554;
  advance(walking, 0.75, right);
  assert.equal(walking.feet, tune.groundY);
  assert.equal(walking.collector.hskCollected, 0);
});

test('melee hits once on the forward strike, drops HSK and earns a small amount of energy', () => {
  const run = new Runner('melee');
  run.actors.length = 0;
  run.actors.push({ id: 'target', kind: 'mushroom', x: 162, y: tune.groundY - 13.5, age: 0, hp: 1, direction: -1 });
  advance(run, 0.1, new Set<Action>(['melee']));
  assert.ok(run.actors.some(actor => actor.id === 'target'));
  advance(run, 0.16);
  assert.equal(run.actors.filter(actor => actor.coin?.id.startsWith('drop:target:')).length, 3);
  assert.equal(run.collector.hskCollected, 0);
  assert.equal(run.collector.energy, tune.meleeEnergy);
  advance(run, 0.55, right);
  assert.equal(run.collector.hskCollected, 3);
});

test('X spends the same energy bar used by C', () => {
  const run = new Runner('energy');
  run.actors.length = 0;
  advance(run, 0.5, new Set<Action>(['cast']));
  assert.equal(run.collector.energy, 0);
  assert.ok(!run.actors.some(actor => actor.kind === 'bolt'));
  run.actors.push({ id: 'energy-drop', kind: 'crystal', x: run.x, y: tune.groundY - 13, age: 0, hp: 1, direction: 1 });
  advance(run, 0.08);
  assert.equal(run.collector.energy, tune.castCost);
  run.collector.gainEnergy(100);
  advance(run, 0.1, new Set<Action>(['cast']));
  assert.equal(run.collector.energy, 100 - tune.castCost);
  assert.ok(run.actors.some(actor => actor.kind === 'bolt'));
  run.step(tune.fixedStep, idle, true);
  assert.equal(run.ultimateLeft < 0, true);
  assert.equal(run.collector.energy, 75);
  run.collector.gainEnergy(25);
  run.step(tune.fixedStep, idle, true);
  assert.equal(run.collector.energy, 0);
  assert.equal(run.ultimateLeft > 0, true);
});

test('every two defeats drop one energy crystal and each defeat drops three HSK', () => {
  const run = new Runner('fixed-drops');
  run.actors.length = 0;
  for (let count = 1; count <= 4; count++) {
    run.actors.push({ id: 'quai-' + count, kind: 'mushroom', x: 160, y: tune.groundY - 13.5, age: 0, hp: 1, direction: -1 });
    advance(run, 0.38, new Set<Action>(['melee']));
    assert.equal(run.actors.filter(actor => actor.kind === 'crystal').length, Math.floor(count / 2));
    assert.equal(run.actors.filter(actor => actor.kind === 'coin').length, count * 3);
  }
});

test('ground patrol reverses at its endpoint and stays aligned with its floor', () => {
  const run = new Runner('patrol');
  const mushroom = run.actors.find(actor => actor.kind === 'mushroom')!;
  advance(run, 1.28);
  assert.equal(mushroom.direction, 1);
  assert.ok(mushroom.x > mushroom.patrol!.left);
  assert.equal(mushroom.y + tune.enemies.mushroom.height / 2, mushroom.patrol!.feet);
});

test('a recovery heart restores one life and stays available at full health', () => {
  const run = new Runner('recovery');
  assert.ok(run.actors.every(actor => actor.kind !== 'heart'));
  run.actors.splice(0, run.actors.length, { id: 'heart-drop', kind: 'heart', x: run.x, y: tune.groundY - 13, age: 1, hp: 1, direction: 1 });
  advance(run, 0.08);
  assert.equal(run.actors.length, 1);
  run.health = 70;
  advance(run, 0.08);
  assert.equal(run.health, 70 + tune.healHealth);
  assert.equal(run.actors.length, 0);
  assert.equal(run.collector.hskCollected, 0);
});

test('walking into the exit completes the stage once', () => {
  const run = new Runner('exit');
  run.x = run.layout.exit - 10;
  advance(run, 0.2, right);
  assert.equal(run.won, true);
  const x = run.x;
  advance(run, 1, right);
  assert.equal(run.x, x);
});

test('map code reproduces a course and rejects invalid codes', () => {
  const seed = 0xfde19998;
  assert.equal(readForestCode(forestCode(seed)), seed);
  assert.equal(readForestCode('fffffffff'), undefined);
  assert.equal(readForestCode('map-abc'), undefined);
  assert.deepEqual(createForest(seed), createForest(readForestCode(forestCode(seed))!));
  assert.notDeepEqual(createForest(seed).surfaces, createForest(3).surfaces);
});

test('100 map seeds preserve the teaching area, resource budget, and a route across every gap', () => {
  const baseline = createForest(0);
  const layouts = new Set<string>();
  for (let seed = 0; seed < 100; seed++) {
    const level = createForest(seed);
    layouts.add(JSON.stringify(level.gaps));
    assert.deepEqual(level.gaps[0], baseline.gaps[0]);
    assert.equal(level.gaps.length, 4);
    assert.equal(level.coins.length, baseline.coins.length);
    assert.equal(level.patrols.length, baseline.patrols.length);

    for (const gap of level.gaps) {
      const run = new Runner('seed-' + seed, level);
      run.actors.length = 0;
      run.x = gap.x - 17;
      run.queueJump();
      advance(run, 0.94, right);
      assert.ok(run.x > gap.end && run.grounded && run.health === tune.maxHealth, 'Crossing failed for seed ' + seed + ' at ' + gap.x);
    }
    const upperRoute = level.surfaces.filter(surface => surface.raised && surface.x >= 1024);
    for (let i = 0; i < upperRoute.length; i++) {
      const target = upperRoute[i];
      const prior = i % 3 === 0 ? undefined : upperRoute[i - 1];
      const run = new Runner('upper-' + seed, level);
      run.actors.length = 0;
      run.x = prior ? prior.end - 14 : target.x - 23;
      run.feet = prior?.top ?? tune.groundY;
      run.queueJump();
      for (let tick = 0; tick < 72; tick++) {
        run.step(tune.fixedStep, run.x < target.x + 20 ? right : idle, false);
      }
      assert.ok(run.grounded && run.feet === target.top, 'Raised route failed for seed ' + seed + ' at ' + target.x);
    }
    for (const patrol of level.patrols) {
      if (patrol.kind === 'void-eye') continue;
      assert.ok(level.surfaces.some(surface => surface.top === patrol.feet && surface.x <= patrol.left && surface.end > patrol.right));
    }
    assert.ok(level.surfaces.some(surface => surface.top === tune.groundY && surface.x <= level.exit && surface.end > level.exit));
  }
  assert.ok(layouts.size >= 20);
});

test('ranked campaign has six layouts, three arenas, and carries a single HSK ledger through all of them', () => {
  const run = new Runner('ranked', createChapter(RANKED_SEED, 0), chapters[0].id);
  const layouts = chapters.map((_, index) => createChapter(RANKED_SEED, index));
  assert.equal(layouts.length, 6);
  assert.equal(new Set(layouts.map(layout => JSON.stringify(layout.gaps))).size, 6);
  assert.deepEqual(layouts.flatMap(layout => layout.arena?.boss ? [layout.arena.boss] : []), ['guardian', 'forge-warden', 'astral-sentinel']);
  let coins = 0;
  for (const [index, layout] of layouts.entries()) {
    assert.deepEqual(createChapter(RANKED_SEED, index), layout);
    const stage = new Runner(run.collector, layout, chapters[index].id);
    for (const actor of stage.actors) if (actor.coin) {
      assert.equal(stage.collector.pickup(actor.coin), true);
      coins++;
    }
    for (const gap of layout.gaps) {
      const crossing = new Runner('stage-' + index, layout);
      crossing.actors.length = 0;
      crossing.x = gap.x - 17;
      crossing.queueJump();
      advance(crossing, 0.94, right);
      assert.ok(crossing.x > gap.end && crossing.grounded && crossing.health === tune.maxHealth);
    }
  }
  assert.equal(run.collector.hskCollected, coins);
});

test('each new boss chooses its own signature attack and produces the expected hazard pattern', () => {
  for (const [index, signature, hazard] of [[4, 'forge-burst', 'rising-rock'], [5, 'astral-lanes', 'ground-wave']] as const) {
    const run = new Runner('signature-' + index, createChapter(RANKED_SEED, index), chapters[index].id);
    const boss = run.boss!;
    run.startAtArena();
    advance(run, 0.8, right);
    const moveTick = () => run.step(tune.fixedStep, idle, false);
    let observed = false;
    // Exercise the actual hazard spawn without forcing a phase transition.
    for (let attempt = 0; attempt < 1800; attempt++) {
      if (run.health < 50) run.health = 100;
      moveTick();
      if (boss.move === signature && run.actors.some(actor => actor.kind === hazard)) {
        observed = true;
        if (index === 4) assert.equal(boss.rockMarks.length, 3);
        else assert.ok(run.actors.some(actor => actor.kind === hazard && (actor.delay ?? 0) > 0));
        break;
      }
    }
    assert.ok(observed, signature);
  }
});

test('forge columns leave room between hitboxes and a melee counter after retreating', () => {
  const run = new Runner('forge-counter', createChapter(RANKED_SEED, 4), 'forge');
  const boss = run.boss!;
  const close = boss.arena.bossX - 43;
  run.startAtArena();
  advance(run, 0.21, right);
  for (let tick = 0; tick < 2400; tick++) {
    if (boss.phase === 'warning' && boss.move === 'forge-burst') break;
    boss.step(close, tune.fixedStep);
  }
  assert.equal(boss.move, 'forge-burst');
  assert.equal(boss.phase, 'warning');
  const [left, center] = boss.rockMarks;
  const reach = tune.guardian.rockRadius + tune.hitbox.halfWidth;
  assert.ok(center - left > 2 * reach);

  run.x = (left + center) / 2;
  advance(run, boss.warningTime + 0.85);
  assert.equal(run.health, tune.maxHealth);
  const hp = boss.hp;
  advance(run, 1, new Set<Action>(['right', 'melee']));
  assert.ok(hp - boss.hp >= tune.meleeDamage);
});

test('a mushroom warns first, then deals 12 HP once', () => {
  const run = new Runner('enemy-attack');
  run.actors.splice(0, run.actors.length, {
    id: 'attacker', kind: 'mushroom', x: 123, y: tune.groundY - tune.enemies.mushroom.height / 2,
    age: 0, hp: 18, direction: -1, patrol: { left: 120, right: 146, feet: tune.groundY },
  });
  advance(run, 0.28);
  assert.ok(run.actors[0].warning! > 0);
  assert.equal(run.health, 100);
  advance(run, 0.25);
  assert.equal(run.health, 100 - tune.enemies.mushroom.damage);
  advance(run, 0.44);
  assert.equal(run.health, 100 - tune.enemies.mushroom.damage);
});

test('jump and crouch evade distinct Guardian attacks', () => {
  for (const [kind, action, y, damage] of [
    ['ground-wave', 'jump', tune.groundY - 7, tune.guardian.groundDamage],
    ['enemy-shot', 'duck', tune.groundY - 29, tune.guardian.crystalDamage],
  ] as const) {
    for (const dodge of [false, true]) {
      const run = new Runner('boss-dodge');
      run.actors.splice(0, run.actors.length, { id: 'hazard', kind, x: 143, y, age: 0, hp: 1, direction: -1, damage });
      if (dodge && action === 'jump') run.queueJump();
      advance(run, 0.35, dodge && action === 'duck' ? new Set<Action>(['duck']) : idle);
      assert.equal(run.health, dodge ? 100 : 100 - damage);
    }
  }
});

test('Guardian blocks the exit, can be beaten with timed counters, and drops 25 physical HSK', () => {
  const run = new Runner('guardian', createChapter(RANKED_SEED, 2), 'cave');
  const boss = run.boss!;
  run.actors.length = 0;
  run.x = run.layout.exit;
  advance(run, 0.08);
  assert.equal(run.won, false);
  assert.ok(boss.active);
  assert.equal(boss.damage(18), Math.round(18 * tune.guardian.armor));
  run.x = boss.arena.bossX - 62;
  for (let tick = 0; tick < 60 * 65 && !boss.defeated; tick++) {
    if (boss.phase === 'warning' && boss.move === 'slam' && boss.remaining < 0.20 && run.grounded) run.queueJump();
    const duck = boss.move === 'crystal' && (boss.phase === 'warning' || boss.phase === 'exposed' && boss.remaining > tune.guardian.recovery - 0.5);
    const movingAway = boss.phase === 'warning' && (boss.move === 'punch' || boss.move === 'eruption') && run.x > boss.arena.bossX - 151;
    const rocksActive = boss.move === 'eruption' && boss.remaining > tune.guardian.recovery - 0.84;
    const attack = boss.phase === 'exposed' && !duck && !rocksActive;
    const actions = movingAway ? new Set<Action>(['left']) : duck ? new Set<Action>(['duck']) : attack
      ? new Set<Action>(run.x < boss.arena.bossX - 68 ? ['right', 'melee'] : ['melee']) : idle;
    run.step(tune.fixedStep, actions, false);
  }
  assert.ok(boss.defeated);
  assert.equal(run.health, 100);
  assert.equal(run.collector.hskCollected, 0);
  assert.equal(run.actors.filter(actor => actor.coin).length, 25);
  advance(run, 2, right);
  assert.equal(run.collector.hskCollected, 25);
  assert.equal(run.collector.complete('Linh', 0).bossKills, 1);
  assert.ok(run.won);
});

test('Guardian has four seeded attacks, keeps its target marks, and limits repeats', () => {
  const load = () => new Runner('patterns', createChapter(RANKED_SEED, 2), 'cave').boss!;
  const sequence = () => {
    const boss = load();
    const moves: string[] = [];
    for (let i = 0; i < 60 * 95; i++) {
      const move = boss.step(boss.arena.bossX - 62, tune.fixedStep);
      if (move) moves.push(move);
    }
    return moves;
  };
  const first = sequence();
  assert.deepEqual(first, sequence());
  assert.equal(new Set(first).size, 4);
  assert.ok(first.every((move, i) => i < 2 || move !== first[i - 1] || move !== first[i - 2]));
  const boss = load();
  while (!(boss.phase === 'warning' && boss.move === 'eruption')) boss.step(boss.arena.bossX - 62, 0.1);
  const marks = [...boss.rockMarks];
  boss.step(boss.arena.start, 0.1);
  assert.deepEqual(boss.rockMarks, marks);
});

test('healing drops vary between seeds but replay identically for the same seed', () => {
  const roll = (seed: number) => {
    const run = new Runner('healing', createForest(seed));
    run.actors.splice(0, run.actors.length, { id: 'one', kind: 'mushroom', x: 151,
      y: tune.groundY - 13.5, age: 0, hp: 18, direction: -1 });
    advance(run, 0.27, new Set<Action>(['melee']));
    assert.equal(run.collector.hskCollected, 0);
    return run.actors.some(actor => actor.kind === 'heart');
  };
  const samples = Array.from({ length: 40 }, (_, seed) => roll(seed));
  assert.ok(samples.includes(true) && samples.includes(false));
  assert.deepEqual(samples, Array.from({ length: 40 }, (_, seed) => roll(seed)));
});
