import assert from 'node:assert/strict';
import test from 'node:test';

globalThis.document ??= { documentElement: { dataset: {} }, dispatchEvent() {} };
globalThis.window ??= { innerWidth: 1440, innerHeight: 900 };
const { Game } = await import('../js/game.js');

function arena() {
  const game = new Game();
  game.newRun(42, { civ: 'FRK', biome: 'steppe' });
  game.units = [];
  game.buildings = [];
  game.world.resources = [];
  game.world.props = [];
  game.crowd = null;
  for (const tile of game.world.tiles) tile.terrain = 'grass';
  game.zones.push({ x: 30, y: 30, r: 2, persist: true, duration: 10, kind: 'smoke' });
  return game;
}

test('煙幕不能讓近戰部隊隔著超出原射程的距離造成傷害', () => {
  const game = arena();
  const ally = game.spawnUnit('militia', 30, 30);
  const foe = game.spawnUnit('militia', 31.7, 30, 'enemy');
  assert.equal(game.unitRange(ally), 1);
  assert.equal(game.unitRange(foe), 1);
  ally.target = foe;
  ally.manualAttack = true;
  ally.cooldown = 0;
  const hp = foe.hp;
  game.updateAttack(ally, 1/60);
  assert.equal(foe.hp, hp);
});

test('煙幕仍將雙方遠程的射程減一，範圍外完全不受影響', () => {
  const game = arena();
  const ally = game.spawnUnit('archer', 30, 30);
  const foe = game.spawnUnit('archer', 31, 30, 'enemy');
  assert.equal(game.unitRange(ally), 4);
  assert.equal(game.unitRange(foe), 4);
  foe.x = 33;
  assert.equal(game.unitRange(foe), 5);
});
