import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.document = { documentElement: { dataset: {} }, dispatchEvent() {} };
const { Game } = await import('../js/game.js');

function setup() {
  const game = new Game();
  game.newRun(42);
  const core = game.getTownCenter();
  core.hp = core.maxHp - 2000;
  game.resources.wood = 500;
  game.runTime = 0;
  return { game, core };
}

test('城心依這次恢復量扣木材，同秒連點只生效一次', () => {
  const { game, core } = setup();
  const start = core.hp;
  assert.equal(game.repairBuilding(core), true);
  assert.equal(game.resources.wood, 497);
  assert.equal(core.hp, start + 30);
  game.paused = true;
  for (let i = 0; i < 120; i++) game.update(1/60);
  assert.equal(game.repairBuilding(core), false);
  game.runTime = 0.999;
  assert.equal(game.repairBuilding(core), false);
  assert.equal(game.resources.wood, 497);
  game.runTime = 1;
  assert.equal(game.repairBuilding(core), true);
  assert.equal(game.resources.wood, 494);
});

test('木材不足不扣款，保留波斯費率與尾數進位', () => {
  const { game, core } = setup();
  game.civ = { id: 'PER' };
  game.resources.wood = 3;
  const hp = core.hp;
  assert.equal(game.repairBuilding(core), false);
  assert.equal(core.hp, hp);
  assert.equal(game.resources.wood, 3);
  game.resources.wood = 4;
  assert.equal(game.repairBuilding(core), true);
  assert.equal(game.resources.wood, 0);
  game.runTime = 1;
  game.civ = { id: 'FRA' };
  core.hp = core.maxHp - 1;
  game.resources.wood = 1;
  assert.equal(game.repairBuilding(core), true);
  assert.equal(core.hp, core.maxHp);
  assert.equal(game.resources.wood, 0);
});

test('讀檔保留冷卻，舊版存檔可立即手動維修', () => {
  const { game, core } = setup();
  game.repairBuilding(core);
  const save = game.snapshot();
  const restored = new Game();
  restored.restore(save);
  assert.equal(restored.repairBuilding(restored.getTownCenter()), false);
  delete save.buildings.find(b => b.id === core.id).lastCoreRepairRunTime;
  restored.restore(save);
  assert.equal(restored.repairBuilding(restored.getTownCenter()), true);
});
