import assert from 'node:assert/strict';
import test from 'node:test';

globalThis.document ??= { documentElement: { dataset: {} }, dispatchEvent() {} };
globalThis.window ??= { innerWidth: 1440, innerHeight: 900 };
const { Game } = await import('../js/game.js');

function battlefield() {
  const game = new Game();
  game.newRun(42, { civ: 'VIK', biome: 'steppe' });
  const soldier = game.units.find(unit => unit.type === 'militia');
  soldier.stance = 'passive';
  soldier.hp -= 10;
  const enemy = game.spawnUnit('archer', soldier.x + 3, soldier.y, 'enemy');
  return { game, soldier, enemy };
}

test('開局零秒中箭也要完成五秒脫戰才開始回復', () => {
  const { game, soldier, enemy } = battlefield();
  game.applyDamage(soldier, 8, enemy, 'projectile');
  enemy.alive = false;
  const hp = soldier.hp;
  game.time = 0.1;
  game.updateUnits(0.1);
  assert.equal(soldier.hp, hp);
  game.time = 5.1;
  game.updateUnits(0.2);
  assert(Math.abs((soldier.hp - hp) - soldier.maxHp * 0.001) < 1e-9);
});

test('護盾完整吸收仍表示正在交戰，讀檔後等候一致', () => {
  const { game, soldier, enemy } = battlefield();
  game.time = 12;
  soldier.shield = 60;
  game.applyDamage(soldier, 8, enemy, 'projectile');
  assert(soldier.shield < 60);
  enemy.alive = false;
  const saved = new Game();
  saved.restore(JSON.parse(JSON.stringify(game.snapshot())));
  const restored = saved.units.find(unit => unit.id === soldier.id);
  assert.equal(restored.combatAt, 12);
  const hp = restored.hp;
  saved.time = 16.95;
  saved.updateUnits(0.1);
  assert.equal(restored.hp, hp);
  saved.time = 17.05;
  saved.updateUnits(0.1);
  assert(Math.abs((restored.hp - hp) - restored.maxHp * 0.0005) < 1e-9);
});
