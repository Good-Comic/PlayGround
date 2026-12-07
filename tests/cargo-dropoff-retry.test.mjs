import assert from 'node:assert/strict';
import test from 'node:test';

globalThis.document ??= { documentElement: { dataset: {} }, dispatchEvent() {} };
globalThis.window ??= { innerWidth: 1440, innerHeight: 900 };
const { Game } = await import('../js/game.js');

test('唯一交貨點暫時不可達，工人等待後仍自動送達原貨物', () => {
  const game = new Game();
  game.newRun(42, { civ: 'FRK', biome: 'steppe' });
  const worker = game.units.find(unit => unit.type === 'villager');
  const core = game.getTownCenter();
  worker.x = core.x - 0.65;
  worker.y = core.y + 1;
  worker.carry = 10;
  worker.carryType = 'wood';
  worker.manualEconomy = true;
  worker.unreachableDropoffs = { [core.id]: 15 };
  game.beginReturn(worker);
  assert.equal(worker.state, 'return');
  assert.equal(worker.carry, 10);

  const restored = new Game();
  restored.restore(JSON.parse(JSON.stringify(game.snapshot())));
  const carrier = restored.units.find(unit => unit.id === worker.id);
  const before = restored.resources.wood;
  restored.time = 14;
  restored.updatePlayerUnit(carrier, 0.1);
  assert.equal(restored.resources.wood, before);
  restored.time = 16;
  restored.updatePlayerUnit(carrier, 0.1);
  restored.updatePlayerUnit(carrier, 0.1);
  assert.equal(carrier.carry, 0);
  assert.equal(restored.resources.wood - before, 10 * restored.effects.woodYield);
});
