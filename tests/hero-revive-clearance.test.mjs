import assert from 'node:assert/strict';
import test from 'node:test';

globalThis.document ??= { documentElement: { dataset: {} }, dispatchEvent() {} };
globalThis.window ??= { innerWidth: 1440, innerHeight: 900 };
const { Game } = await import('../js/game.js');

test('主將沒有合法落點時保留黃金，解除堵塞後只扣款一次', () => {
  const game = new Game();
  game.newRun(42, { civ: 'FRK', biome: 'steppe' });
  game.resources.gold = 200;
  game.killEntity(game.hero, null);
  const core = game.getTownCenter();
  const x = core.x + core.w / 2 + 1.2, y = core.y + core.h + 0.8;
  const size = game.world.size;
  const tiles = game.world.tiles
    .map((tile, index) => ({ tile, index }))
    .filter(({ index }) => Math.hypot(index % size - x, Math.floor(index / size) - y) <= 7);
  assert(tiles.length > 0);
  const terrain = tiles.map(({ tile }) => tile.terrain);
  for (const { tile } of tiles) tile.terrain = 'water';

  game.updateHeroLife(30);
  assert(!game.hero.alive);
  assert.equal(game.resources.gold, 200);
  assert(game.heroReviveTimer > 0);

  const restored = new Game();
  restored.restore(JSON.parse(JSON.stringify(game.snapshot())));
  for (const [i, { index }] of tiles.entries()) restored.world.tiles[index].terrain = terrain[i];
  restored.updateHeroLife(game.heroReviveTimer);
  restored.updateHeroLife(30);
  assert(restored.hero.alive);
  assert.equal(restored.resources.gold, 100);
  assert.equal(restored.units.filter(unit => unit.alive && unit.hero).length, 1);
});
