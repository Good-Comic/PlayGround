import assert from 'node:assert/strict';
import test from 'node:test';

globalThis.document ??= { documentElement: { dataset: {} }, dispatchEvent() {} };
globalThis.window ??= { innerWidth: 1440, innerHeight: 900 };
const { Game } = await import('../js/game.js');

test('完全堵塞的部署重試保留單位編號和模擬 RNG', () => {
  const makeRun = () => {
    const game = new Game();
    game.newRun(42, { civ: 'FRK', biome: 'steppe' });
    return game;
  };
  const retry = makeRun(), control = makeRun();
  const startId = retry.nextId, startRng = retry.rng.state;
  const isWalkable = retry.isWalkable;
  retry.isWalkable = () => false;
  for (let i = 0; i < 30; i++) assert.equal(retry.spawnUnit('spearman', 37, 38), null);
  assert.equal(retry.nextId, startId);
  assert.equal(retry.rng.state, startRng);
  retry.isWalkable = isWalkable;
  const first = retry.spawnUnit('spearman', 37, 38);
  const expected = control.spawnUnit('spearman', 37, 38);
  assert(first && expected);
  assert.deepEqual(first, expected);
  assert.equal(retry.rng.state, control.rng.state);
});
