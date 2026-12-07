import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.document = { documentElement: { dataset: {} }, dispatchEvent() {} };
globalThis.window = { innerWidth: 1600, innerHeight: 1100 };
globalThis.CustomEvent = class {};
const nativeTimeout = globalThis.setTimeout;
globalThis.setTimeout = (...args) => {
  const handle = nativeTimeout(...args);
  handle.unref?.();
  return handle;
};

const { Game } = await import('../js/game.js');

test('Rift Prototype spawns alive on a walkable free tile and plays its awakening cue once', () => {
  let cues = 0;
  const game = new Game({ sound: { prototype() { cues++; } } });
  game.newRun(221014483, { civ: 'TEU', biome: 'ash' });
  const before = game.units.length;
  const unit = game.spawnPrototype();

  assert.ok(unit?.alive);
  assert.equal(unit.type, 'prototype');
  assert.equal(game.units.length, before + 1);
  assert.equal(game.isWalkable(unit.x, unit.y, unit), true);
  assert.equal(cues, 1);
});

test('原型恩賜遭堵塞仍留在存檔，通道清空後補發一次', async () => {
  const { BOONS } = await import('../js/data.js');
  const game = new Game();
  game.newRun(42, { civ: 'FRK', biome: 'steppe' });
  const card = BOONS.find(boon => boon.id === 'rift_prototype');
  game.phase = 'boon';
  game.boonChoices = [card];
  game.isWalkable = () => false;
  game.chooseBoon(card);
  assert.equal(game.units.filter(unit => unit.type === 'prototype').length, 0);

  const restored = new Game();
  restored.restore(JSON.parse(JSON.stringify(game.snapshot())));
  restored.inMenu = false;
  for (let i = 0; i < 50; i++) restored.update(0.05);
  const deployed = restored.units.filter(unit => unit.type === 'prototype' && unit.alive);
  assert.equal(deployed.length, 1);
  assert.equal(restored.prototypeRetryAt, null);
  assert.equal(restored.boons.at(-1).id, card.id);
});
