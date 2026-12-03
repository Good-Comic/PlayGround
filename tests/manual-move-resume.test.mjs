import test from 'node:test';
import assert from 'node:assert/strict';
import '../tools/qa/ram-pick-065e2912/node-dom-fixture.mjs';
import { Game } from '../js/game.js';

function geometry() {
  const game = new Game();
  game.newRun(42, { civ: 'FRK' });
  game.start();
  const mover = game.units.find(unit => unit.type === 'militia');
  let start;
  for (let y = 3; y < game.world.size - 5 && !start; y++) {
    for (let x = 3; x < game.world.size - 6; x++) {
      if (game.isWalkable(x, y, mover) && game.segmentWalkable({ x, y }, { x: x + 4, y }, mover) &&
          game.segmentWalkable({ x: x + 2, y }, { x: x + 2, y: y + 2 }, mover)) {
        start = { x, y };
        break;
      }
    }
  }
  assert.ok(start);
  const goal = { x: start.x + 2, y: start.y };
  const blocker = game.spawnUnit('militia', goal.x, goal.y, 'player');
  Object.assign(mover, start);
  game.units = [mover, blocker];
  game.setSelection([mover]);
  const mouse = game.screenPos(goal.x, goal.y);
  game.issueCommand(mouse.x, mouse.y);
  assert.equal(mover.targetPos.manualGroundMove, true);
  const tick = (frames, engine = game) => {
    for (let i = 0; i < frames; i++) {
      engine.time += 1 / 60;
      engine.updateUnits(1 / 60);
      assert.ok(game.isWalkable(mover.x, mover.y, mover));
    }
  };
  return { game, mover, blocker, goal, tick };
}

test('友軍離開落點後，自動完成原生右鍵命令', () => {
  const { game, mover, blocker, goal, tick } = geometry();
  tick(360);
  assert.equal(mover.targetPos.retryOriginal, true);
  assert.equal(mover.state, 'move');
  game.commandMove([blocker], goal.x, goal.y + 2);
  tick(240);
  assert.equal(mover.state, 'idle');
  assert.ok(Math.hypot(mover.x - goal.x, mover.y - goal.y) < .08);
});

test('主動改點取代等待中的原目的地', () => {
  const { game, mover, goal, tick } = geometry();
  tick(360);
  assert.equal(mover.targetPos.retryOriginal, true);
  game.commandMove([mover], goal.x - 2, goal.y);
  tick(240);
  assert.equal(mover.state, 'idle');
  assert.ok(Math.hypot(mover.x - (goal.x - 2), mover.y - goal.y) < .08);
});


test('等待時不消耗尋路配額，存讀後可完成原目的地', () => {
  const { game, mover, blocker, goal, tick } = geometry();
  const notices = [];
  game.toast = message => notices.push(message);
  tick(360);
  assert.equal(mover.targetPos.retryOriginal, true);
  assert.equal(notices.length, 1);
  game.navigationBudget = 2;
  game.time += 1;
  game.moveAlong(mover, 1 / 60);
  assert.equal(game.navigationBudget, 2);
  const loaded = new Game();
  assert.ok(loaded.restore(JSON.parse(JSON.stringify(game.snapshot()))));
  const loadedMover = loaded.units.find(unit => unit.id === mover.id);
  const loadedBlocker = loaded.units.find(unit => unit.id === blocker.id);
  assert.equal(loadedMover.targetPos.retryOriginal, true);
  loaded.toast = message => notices.push(message);
  loaded.commandMove([loadedBlocker], goal.x, goal.y + 2);
  tick(240, loaded);
  assert.equal(loadedMover.state, 'idle');
  assert.ok(Math.hypot(loadedMover.x - goal.x, loadedMover.y - goal.y) < .08);
  assert.equal(notices.length, 1, '已顯示的等待提示不重播');
});
