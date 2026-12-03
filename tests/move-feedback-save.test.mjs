import test from 'node:test';
import assert from 'node:assert/strict';
import '../tools/qa/ram-pick-065e2912/node-dom-fixture.mjs';
import { Game } from '../js/game.js';

function issueFormationMove() {
  const game = new Game();
  game.newRun(42, { civ: 'FRK' });
  game.start();
  const units = game.units.filter(unit => unit.team === 'player' && unit.type !== 'villager').slice(0, 2);
  assert.equal(units.length, 2);
  game.setSelection(units);
  const point = game.screenPos(4, 4);
  game.pickAt = () => null;
  game.issueCommand(point.x, point.y);
  assert.deepEqual(game.snapshot().pendingMoveNotices, [units.map(unit => unit.id)]);
  return { snapshot: JSON.parse(JSON.stringify(game.snapshot())), units };
}

test('存讀後保留一般編隊移動未顯示的結果，兩人停在替代終點只提示一次', () => {
  const { snapshot, units } = issueFormationMove();
  const game = new Game();
  assert.ok(game.restore(snapshot));
  const notices = [];
  game.toast = message => notices.push(message);
  game.stepToward = () => 'arrived'; // 模擬正式尋路回報抵達替代終點。
  for (const { id } of units) game.updatePlayerUnit(game.units.find(unit => unit.id === id), 1 / 60);
  assert.equal(notices.length, 1);
  assert.equal(game.snapshot().pendingMoveNotices, undefined);
});

test('舊存檔無額外提示，損壞的群組資料也不會恢復到其他命令', () => {
  const { snapshot, units } = issueFormationMove();
  delete snapshot.pendingMoveNotices;
  const game = new Game();
  assert.ok(game.restore(snapshot));
  assert.equal(game.snapshot().pendingMoveNotices, undefined);
  snapshot.pendingMoveNotices = [null, [999999]];
  assert.ok(game.restore(snapshot));
  assert.equal(game.snapshot().pendingMoveNotices, undefined);
  assert.equal(game.units.find(unit => unit.id === units[0].id).state, 'move');
});
