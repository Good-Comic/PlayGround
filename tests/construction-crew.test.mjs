import '../tools/qa/ram-pick-065e2912/node-dom-fixture.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { Game } from '../js/game.js';

for (const [crew, expected] of [[1, 1], [2, 1.5], [4, 2.5], [6, 2.5]]) {
  test(`施工隊 ${crew} 人有效倍率為 ${expected}`, () => {
    const game = new Game();
    game.newRun(42, { civ: 'FRK' });
    game.world.resources = [];
    for (const tile of game.world.tiles) tile.terrain = 'grass';
    const house = game.addBuilding('house', 14, 14);
    const workers = game.units.filter(unit => unit.type === 'villager').slice(0, crew);
    const points = [[13,14], [13,15], [13,16], [14,13], [15,13], [16,13]];
    workers.forEach((worker, i) => {
      [worker.x, worker.y] = points[i];
      assert(game.orderBuild(worker, house));
    });
    const start = house.construction;
    game.updateUnits(0.5);
    const rate = (house.construction - start) * house.typeDef.buildTime / .5;
    assert(Math.abs(rate - expected) < 1e-9, `實際倍率 ${rate}`);
  });
}
