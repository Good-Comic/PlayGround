import '../tools/qa/ram-pick-065e2912/node-dom-fixture.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { Game } from '../js/game.js';

for (const type of ['wall','gate']) {
  test(`敵軍占住施工點時不放置 ${type}，迷霧預覽保留原資訊`, () => {
    const game = new Game();
    game.newRun(42, { civ: 'FRK' });
    const builder = game.units.find(unit => unit.type === 'villager');
    game.world.resources = [];
    for (const tile of game.world.tiles) tile.terrain = 'grass';
    const enemy = game.spawnUnit('militia', 12.5, 12.5, 'enemy');
    game.resources.stone = 500;
    game.resources.wood = 500;
    game.setSelection([builder]);
    game.placement = { type, x: 12, y: 12 };
    const before = { ...game.resources };
    game.isVisible = () => false;
    game.updatePlacementValidity();
    assert.equal(game.placement.valid, true);
    assert.equal(game.placeCurrent(), false);
    assert.equal(game.placement.valid, true);
    assert.deepEqual(game.resources, before);
    game.isVisible = () => true;
    game.updatePlacementValidity();
    assert.equal(game.placement.valid, false);
    enemy.x = 18;
    assert.equal(game.placeCurrent(), true);
  });
}
