import '../tools/qa/ram-pick-065e2912/node-dom-fixture.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { Game } from '../js/game.js';
import { UI } from '../js/ui.js';

test('選取高麗未完工塔即可取消，按加價後造價退 80%', () => {
  const game = new Game();
  game.newRun(42, { civ: 'KOR' });
  const worker = game.units.find(unit => unit.type === 'villager');
  game.world.resources = [];
  for (const tile of game.world.tiles) tile.terrain = 'grass';
  game.resources.wood = 500;
  game.resources.stone = 500;
  game.setSelection([worker]);
  game.placement = { type: 'tower', x: 12, y: 12 };
  assert(game.placeCurrent());
  const tower = game.buildings.at(-1);
  game.setSelection([tower]);

  const ui = Object.create(UI.prototype);
  assert(ui.getCommands(game).some(command => command.id === 'demolish'));
  game.command('demolish');
  assert.equal(tower.alive, false);
  assert.equal(game.resources.wood, 482);
  assert.equal(game.resources.stone, 486);
});

test('拆除完工塔按文明造價退 35%，城心不可拆除', () => {
  const game = new Game();
  game.newRun(42, { civ: 'KOR' });
  const tower = game.addBuilding('tower', 12, 12, true);
  const core = game.getTownCenter();
  const { wood, stone } = game.resources;
  game.setSelection([tower]);
  game.command('demolish');
  assert.equal(game.resources.wood - wood, 32);
  assert.equal(game.resources.stone - stone, 24);
  game.setSelection([core]);
  game.command('demolish');
  assert.equal(game.getTownCenter(), core);
});
