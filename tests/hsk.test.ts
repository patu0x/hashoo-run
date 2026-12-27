import test from 'node:test';
import assert from 'node:assert/strict';
import { HskCollector } from '../src/systems/HskCollector.ts';
import { RunStorage, RECORDS_KEY, rankRecords, rankPlayers } from '../src/systems/Storage.ts';

test('100m, five coins, duplicate overlaps and stale run IDs obey HSK-only scoring', () => {
  const run = new HskCollector('run-a');
  run.travel(100); assert.equal(run.hskCollected, 0);
  for (let i = 0; i < 5; i++) assert.equal(run.pickup({ runId: 'run-a', id: `coin:${i}` }), true);
  assert.equal(run.pickup({ runId: 'run-a', id: 'coin:0' }), false);
  assert.equal(run.pickup({ runId: 'previous-run', id: 'new-coin' }), false);
  assert.equal(run.hskCollected, 5);
});

test('normal/elite/boss kills only create pickups; missed coins never count', () => {
  const run = new HskCollector('drops');
  const normal = run.defeat('normal', 'normal');
  assert.equal(normal.length, 3); assert.equal(run.hskCollected, 0);
  normal.slice(0, 2).forEach(c => run.pickup(c));
  assert.equal(run.hskCollected, 2);
  assert.equal(run.defeat('elite', 'elite').length, 8);
  assert.equal(run.hskCollected, 2);
  const boss = run.defeat('guardian', 'boss');
  assert.equal(boss.length, 25); assert.equal(run.hskCollected, 2);
  boss.forEach(c => run.pickup(c)); boss.forEach(c => run.pickup(c));
  assert.equal(run.hskCollected, 27);
  assert.deepEqual(run.defeat('guardian', 'boss'), []);
  assert.equal(run.complete('Bạn', 8).bossKills, 1);
});

test('crystal and ultimate energy never invent HSK; spend exactly once', () => {
  const run = new HskCollector('energy');
  for (let i = 0; i < 3; i++) run.collectCrystal();
  assert.equal(run.energy, 75); assert.equal(run.hskCollected, 0);
  assert.equal(run.useUltimate(), false);
  for (let i = 0; i < 20; i++) run.collectCrystal();
  assert.equal(run.energy, 100); assert.equal(run.useCast(), true);
  assert.equal(run.energy, 75); assert.equal(run.useUltimate(), false);
  run.collectCrystal();
  assert.equal(run.useUltimate(), true);
  assert.equal(run.energy, 0); assert.equal(run.useUltimate(), false);
  assert.equal(run.hskCollected, 0);
});

test('completed run immutable, persisted once, reload preserves record and restart resets', () => {
  const data = new Map<string, string>([['hashoo.score.v1', '123456']]);
  const store = { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => { data.set(k, v); } };
  const run = new HskCollector('complete');
  run.pickup({ runId: 'complete', id: 'one' });
  const record = run.complete('Tên thật', 3, '2026-12-27T00:00:00.000Z');
  assert.equal(run.complete('other', 999), record);
  assert.equal(run.pickup({ runId: 'complete', id: 'two' }), false);
  run.travel(500); run.collectCrystal();
  assert.equal(record.distance, 0);
  const storage = new RunStorage(store);
  assert.equal(storage.save(record), true); assert.equal(storage.save(record), false);
  assert.equal(new RunStorage(store).records().length, 1);
  assert.equal(new RunStorage(store).records()[0].hskCollected, 1);
  assert.equal(new HskCollector('new').hskCollected, 0);
  assert.equal(data.get('hashoo.score.v1'), '123456');
});

test('rank by HSK, ties earliest; actual local day/week filters', () => {
  const now = new Date(2026, 11, 27, 12);
  const make = (id: string, count: number, date: Date) => {
    const r = new HskCollector(id);
    for (let i = 0; i < count; i++) r.pickup({ runId: id, id: String(i) });
    return r.complete(id, 0, date.toISOString());
  };
  const records = [make('late', 5, new Date(2026, 11, 27, 11)), make('early', 5, new Date(2026, 11, 27, 9)),
    make('old-best', 20, new Date(2026, 11, 20, 10)), make('monday', 3, new Date(2026, 11, 21, 0))];
  assert.deepEqual(rankRecords(records, 'all', now).map(r => r.id), ['old-best', 'early', 'late', 'monday']);
  assert.deepEqual(rankRecords(records, 'today', now).map(r => r.id), ['early', 'late']);
  assert.deepEqual(rankRecords(records, 'week', now).map(r => r.id), ['early', 'late', 'monday']);
});

test('storage corrupt/denied and invalid records do not create fake rankings', () => {
  const bad = new RunStorage({ getItem: () => '{corrupt', setItem: () => { throw Error('denied'); } });
  assert.equal(bad.persistence, 'memory'); assert.deepEqual(bad.records(), []);
  const denied = new RunStorage({ getItem: () => { throw Error('denied'); }, setItem: () => {} });
  assert.deepEqual(denied.records(), []);
  assert.equal(denied.issue, 'unavailable');
  const full = new RunStorage({ getItem: () => null, setItem: () => { throw Error('quota'); } });
  const record = new HskCollector('valid').complete('A'.repeat(50), 0);
  assert.equal(record.nickname.length, 24);
  assert.equal(full.save({ ...record, hskCollected: -1 }), false);
  assert.equal(full.save({ ...record, hskCollected: NaN }), false);
  assert.equal(full.save(record), true); assert.equal(full.persistence, 'memory');
  const source = full.records(); source[0].hskCollected = 999;
  assert.equal(full.records()[0].hskCollected, 0);
  assert.notEqual(RECORDS_KEY, 'hashoo.score.v1');
});

test('bounded history retains best and recent runs after 1000 completions', () => {
  const storage = new RunStorage();
  const best = new HskCollector('best');
  best.pickup({ runId: 'best', id: 'one' });
  storage.save(best.complete('Hashoo', 0, '2026-01-01T00:00:00.000Z'));
  for (let i = 0; i < 1001; i++) storage.save(new HskCollector(`run-${i}`).complete('Hashoo', 0, new Date(Date.UTC(2026, 0, 2) + i * 1000).toISOString()));
  assert.ok(storage.records().length <= 1000);
  assert.ok(storage.records().some(r => r.id === 'best'));
  assert.ok(storage.records().some(r => r.id === 'run-1000'));
});

test('named rankings show each player’s best in the selected period', () => {
  const now = new Date(2026, 11, 27, 12);
  const make = (id: string, name: string, score: number, date: Date) => {
    const run = new HskCollector(id);
    for (let n = 0; n < score; n++) run.pickup({ runId: id, id: String(n) });
    return run.complete(name, 0, date.toISOString());
  };
  const records = [
    make('previous', '  Linh  ', 8, new Date(2026, 11, 26, 17)),
    make('today-linh', 'linh', 3, new Date(2026, 11, 27, 9)),
    make('today-minh', 'Minh', 6, new Date(2026, 11, 27, 10)),
  ];
  assert.deepEqual(rankPlayers(records, 'all', now).map(record => record.id), ['previous', 'today-minh']);
  assert.deepEqual(rankPlayers(records, 'today', now).map(record => record.id), ['today-minh', 'today-linh']);
  assert.equal(records[0].nickname, 'Linh');
});
