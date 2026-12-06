import assert from 'node:assert/strict';
import test from 'node:test';

globalThis.document ??= { documentElement: { dataset: {} }, dispatchEvent() {} };
globalThis.window ??= { innerWidth: 1440, innerHeight: 900 };
const { Game } = await import('../js/game.js');

function unfinishedTowers() {
  const game = new Game();
  game.newRun(42, { civ: 'KOR', biome: 'steppe' });
  game.world.tile = () => ({ terrain: 'grass' });
  game.addBuilding('tower', 6, 8);
  game.addBuilding('tower', 12, 8);
  return game;
}

function finishTowers(game) {
  const towers = game.buildings.filter(building => building.type === 'tower' && building.construction < 1);
  const villager = game.units.find(unit => unit.type === 'villager');
  for (const tower of towers) {
    villager.x = tower.x - 0.5;
    villager.y = tower.y + 0.5;
    villager.buildTarget = tower;
    game.updateBuild(villager, tower.typeDef.buildTime);
  }
}

const carts = game => game.units.filter(unit => unit.type === 'patrol_cart' && unit.alive).length;

test('第三座塔必須完工才會派出巡防車', () => {
  const game = unfinishedTowers();
  assert.equal(carts(game), 0);
  finishTowers(game);
  assert.equal(carts(game), 1);
  assert.equal(game.towerCartsSpawned, 1);
});

test('讀取未完工的塔不會提前派出巡防車，完工後只派一次', () => {
  const game = unfinishedTowers();
  const restored = new Game();
  restored.restore(game.snapshot());
  restored.world.tile = () => ({ terrain: 'grass' });
  assert.equal(carts(restored), 0);
  finishTowers(restored);
  finishTowers(restored);
  assert.equal(carts(restored), 1);
});
