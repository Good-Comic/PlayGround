import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.document ??= { documentElement: { dataset: {} }, dispatchEvent() {} };
const { Game } = await import('../js/game.js');

function finalWave(units = { warlord2: 1 }) {
  const game = new Game();
  game.newRun(42, { civ: 'FRK' });
  game.waveIndex = 9;
  game.pendingWavePlan = null;
  game.startWave();
  game.waveSpawns = [{ at: 30, gate: 0, units, spawned: false }];
  game.waveClock = 29;
  return game;
}

function blockBoss(game) {
  const walkable = game.isWalkable.bind(game);
  game.isWalkable = (x, y, unit) => !unit?.typeDef?.boss && walkable(x, y, unit);
  return () => { game.isWalkable = walkable; };
}

test('blocked deployment reserves neither an ID nor initialization RNG', () => {
  const g = finalWave();
  blockBoss(g);
  const before = [g.nextId, g.rng.state];
  assert.equal(g.spawnUnit('warlord2', 25, 8, 'enemy'), null);
  assert.deepEqual([g.nextId, g.rng.state], before);
});

test('blocked arrival rolls back placement RNG, survives a reload and cannot finish early', () => {
  const g = finalWave();
  const opened = finalWave();
  blockBoss(g);
  const before = [g.nextId, g.rng.state];
  g.waveEndTimer = 0.5;
  for (let i = 0; i < 3; i++) g.updateWave(1);
  assert.deepEqual([g.nextId, g.rng.state], before);
  assert.equal(g.phase, 'wave');
  assert.equal(g.waveEndTimer, 0);
  assert.deepEqual(g.waveSpawns[0].pendingBosses, { warlord2: 1 });
  assert.equal(g.waveSpawns[0].bossRetryAt, 33);
  const snapshot = g.snapshot();
  assert.notEqual(snapshot.waveSpawns[0].pendingBosses, g.waveSpawns[0].pendingBosses);

  const loaded = new Game();
  const unblock = blockBoss(loaded);
  loaded.restore(JSON.parse(JSON.stringify(snapshot)));
  assert.deepEqual(loaded.waveSpawns, g.waveSpawns);
  assert.deepEqual([loaded.nextId, loaded.rng.state], before);
  loaded.updateWave(0.5);
  assert.equal(loaded.bossAlive, null);
  unblock();
  loaded.updateWave(0.5);
  opened.updateWave(1);
  const location = game => {
    const boss = game.bossAlive;
    return [boss.id, boss.x, boss.y, game.rng.state];
  };
  assert.deepEqual(location(loaded), location(opened));
  assert.equal(loaded.waveSpawns[0].spawned, true);
  assert.equal(loaded.waveSpawns[0].pendingBosses, undefined);
  loaded.updateWave(1);
  assert.equal(loaded.units.filter(unit => unit.type === 'warlord2').length, 1);
});

test('same-group ordinary reinforcements are not duplicated by retries', () => {
  const g = finalWave({ warlord2: 1, militia: 1 });
  const unblock = blockBoss(g);
  g.updateWave(1);
  g.updateWave(1);
  assert.equal(g.units.filter(unit => unit.team === 'enemy' && unit.type === 'militia').length, 1);
  unblock();
  g.updateWave(1);
  assert.equal(g.units.filter(unit => unit.team === 'enemy' && unit.type === 'militia').length, 1);
  assert.ok(g.bossAlive);
});

test('permanently blocked arrival respects the 240 second deadline', () => {
  const g = finalWave();
  blockBoss(g);
  g.updateWave(1);
  g.waveClock = 239;
  g.updateWave(1);
  assert.equal(g.phase, 'defeat');
});

test('loading admitted units preserves exact IDs, coordinates and target links', () => {
  const g = finalWave();
  const a = g.units.find(u => u.alive && !u.hero);
  a.target = g.getTownCenter();
  const saved = g.snapshot();
  const restored = new Game();
  restored.isWalkable = () => false;
  restored.restore(JSON.parse(JSON.stringify(saved)));
  assert.deepEqual(restored.units.map(u => [u.id, u.x, u.y]), g.units.map(u => [u.id, u.x, u.y]));
  assert.equal(restored.units.find(u => u.id === a.id).target, restored.getTownCenter());
  assert.equal(restored.rng.state, saved.rngState);
});
