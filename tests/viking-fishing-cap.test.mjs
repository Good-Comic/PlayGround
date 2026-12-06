import assert from 'node:assert/strict';
import test from 'node:test';

globalThis.document ??= { documentElement: { dataset: {} }, dispatchEvent() {} };
globalThis.window ??= { innerWidth: 1440, innerHeight: 900 };

const { Game } = await import('../js/game.js');

function createFishingRun(civ, count) {
  const game = new Game();
  game.newRun(42, { civ, biome: 'steppe' });
  game.buildings = [game.getTownCenter()];
  game.isNearWater = () => false;
  const huts = Array.from({ length: count }, (_, i) => game.addBuilding('fishing_hut', 6 + i * 3, 9, true));
  return { game, huts };
}

function foodGained(game) {
  const before = game.resources.food;
  game.updateBuildings(10);
  return game.resources.food - before;
}

test('完成第五座維京漁棚時，最多四座繼續提供食物', () => {
  const { game, huts } = createFishingRun('VIK', 5);
  assert.equal(foodGained(game), 20);
  huts[0].alive = false;
  assert.equal(foodGained(game), 20);
});

test('未完工的漁棚不占維京生產名額', () => {
  const { game, huts } = createFishingRun('VIK', 5);
  huts[0].construction = 0.5;
  assert.equal(foodGained(game), 20);
});

test('其他文明的漁棚沿用近水要求與生產規則', () => {
  const { game } = createFishingRun('BRI', 5);
  assert.equal(foodGained(game), 0);
  game.isNearWater = () => true;
  assert.equal(foodGained(game), 25);
});
