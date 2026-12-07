import assert from 'node:assert/strict';
import test from 'node:test';
import { BOONS, UNIT_TYPES } from '../js/data.js';
import { sightRadius } from '../js/visibility.js';

globalThis.document ??= { documentElement: { dataset: {} }, dispatchEvent() {} };
globalThis.window ??= { innerWidth: 1440, innerHeight: 900 };
const { Game } = await import('../js/game.js');

test('不列顛文明射程和視野各加一只適用步弓，通用遠程恩賜仍適用散兵', () => {
  const game = new Game();
  game.newRun(42, { civ: 'BRI', biome: 'steppe' });
  const archer = game.spawnUnit('archer', 38, 40);
  const skirmisher = game.spawnUnit('skirmisher', 38, 42);
  const profiles = () => [archer, skirmisher].map(unit => [game.unitRange(unit), sightRadius(game, unit)]);
  assert.deepEqual(profiles(), [[UNIT_TYPES.archer.range + 1, UNIT_TYPES.archer.sight + 1], [4.5, 7]]);

  BOONS.find(boon => boon.id === 'farwatch').apply(game);
  assert.deepEqual(profiles(), [[UNIT_TYPES.archer.range + 2, UNIT_TYPES.archer.sight + 1], [5.5, 7]]);
  const saved = new Game();
  saved.restore(game.snapshot());
  const restored = saved.units.find(unit => unit.id === skirmisher.id);
  assert.equal(saved.unitRange(restored), 5.5);
  assert.equal(sightRadius(saved, restored), 7);
});
