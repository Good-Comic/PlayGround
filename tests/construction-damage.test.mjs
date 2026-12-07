import assert from 'node:assert/strict';
import test from 'node:test';

globalThis.document ??= { documentElement: { dataset: {} }, dispatchEvent() {} };
globalThis.window ??= { innerWidth: 1440, innerHeight: 900 };
const { Game } = await import('../js/game.js');

function setup() {
  const game = new Game();
  game.newRun(42, { civ: 'FRK', biome: 'steppe' });
  const house = game.addBuilding('house', 15, 14);
  const worker = game.units.find(u => u.type === 'villager');
  worker.x = 14.5;
  worker.y = 14.5;
  worker.buildTarget = house;
  const enemy = game.spawnUnit('militia', 18, 14, 'enemy');
  return { game, house, worker, enemy };
}

test('施工進度與完工不會把攻擊造成的實際損傷清除', () => {
  const control = setup(), hit = setup();
  for (const row of [control, hit]) row.game.updateBuild(row.worker, row.house.typeDef.buildTime / 2);
  const before = hit.house.hp;
  hit.game.applyDamage(hit.house, 22, hit.enemy, 'melee');
  const injury = before - hit.house.hp;
  assert(injury > 0);
  for (const row of [control, hit]) row.game.updateBuild(row.worker, row.house.typeDef.buildTime);
  assert.equal(control.house.hp, control.house.maxHp);
  assert.equal(hit.house.construction, 1);
  assert(Math.abs(control.house.hp - hit.house.hp - injury) < 1e-9);
});

test('閒置中的地基不會自行回復，即使讀檔也保留已承受的傷害', () => {
  const { game, house, enemy } = setup();
  game.applyDamage(house, 22, enemy, 'melee');
  const hp = house.hp;
  const restored = new Game();
  restored.restore(game.snapshot());
  const foundation = restored.buildings.find(b => b.id === house.id);
  restored.updateBuildings(3);
  assert.equal(foundation.hp, hp);
});
