import assert from 'node:assert/strict';
import test from 'node:test';
import { UNIT_TYPES } from '../js/data.js';
import { sightRadius } from '../js/visibility.js';

globalThis.document ??= { documentElement: { dataset: {} }, dispatchEvent() {} };
globalThis.window ??= { innerWidth: 1440, innerHeight: 900 };
const { Game } = await import('../js/game.js');

function field() {
  const game = new Game();
  game.newRun(42, { civ: 'MAG', biome: 'steppe' });
  game.units = [];
  game.buildings = [];
  game.crowd = null;
  game.world.resources = [];
  game.world.props = [];
  for (const tile of game.world.tiles) tile.terrain = 'grass';
  const scout = game.spawnUnit('light_cavalry', 25, 24);
  const archer = game.spawnUnit('horse_archer', 25, 26);
  return { game, scout, archer };
}

test('馬扎爾輕騎折扣不套到弓騎兵或戰象', () => {
  const { game } = field();
  assert.deepEqual(game.unitCost('light_cavalry'), { food: 52, gold: 16 });
  assert.deepEqual(game.unitCost('horse_archer'), UNIT_TYPES.horse_archer.cost);
  assert.deepEqual(game.unitCost('elephant'), UNIT_TYPES.elephant.cost);
});

test('較遠偵查及同倍率的自動索敵只屬於馬扎爾輕騎', () => {
  const { game, scout, archer } = field();
  assert.equal(sightRadius(game, scout), 10);
  assert.equal(sightRadius(game, archer), 8);
  const victim = game.spawnUnit('militia', 34, 25, 'enemy');
  assert(game.canSee(scout,victim));
  assert(!game.canSee(archer,victim));

  victim.x = 31.4;
  game.updatePlayerUnit(scout, 1/60);
  game.updatePlayerUnit(archer, 1/60);
  assert.equal(scout.target, victim);
  assert.equal(archer.target, null);
});
