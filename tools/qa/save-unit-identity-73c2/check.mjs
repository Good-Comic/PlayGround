import assert from 'node:assert/strict';
import test from 'node:test';
import { packArmy } from './fixture.mjs';

globalThis.document ??= { documentElement: { dataset: {} }, dispatchEvent() {} };
globalThis.window ??= { innerWidth: 1440, innerHeight: 900 };
const { Game } = await import(process.env.GAME_SOURCE || '../../../js/game.js');

function fresh() {
  const game = new Game();
  game.newRun(42, { civ: 'FRK', biome: 'steppe' });
  return game;
}
function roundTrip(game) {
  const restored = new Game();
  restored.restore(JSON.parse(JSON.stringify(game.snapshot())));
  return restored;
}
const byId = (game, unit) => game.units.find(row => row.id === unit.id);

test('密集陣形保留所有單位與精確座標', () => {
  const game = fresh();
  const { ids } = packArmy(game);
  assert(ids.length >= 200);
  const loaded = roundTrip(game);
  assert.deepEqual(loaded.units.map(unit => unit.id), ids);
  assert.deepEqual(loaded.units.map(({ x, y }) => [x, y]), game.units.map(({ x, y }) => [x, y]));
});

test('擁擠中的指揮官保留身分並可被選取', () => {
  const game = fresh();
  packArmy(game);
  game.selection = [game.hero];
  const loaded = roundTrip(game);
  assert.equal(loaded.hero?.id, game.hero.id);
  assert.deepEqual(loaded.selection, [loaded.hero]);
  assert.equal(loaded.hero.selected, true);
});

test('擁擠場景仍可接續集火目標與原護衛位置', () => {
  const game = fresh();
  const unit = game.units.find(row => row.type === 'militia');
  const enemy = game.spawnUnit('archer', 30, 33, 'enemy');
  assert(enemy);
  packArmy(game);
  Object.assign(enemy, { x: 38.1, y: 38.1 });
  game.units = [...game.units.filter(row => row !== enemy), enemy];
  Object.assign(unit, { target: enemy, manualAttack: true, guardOrigin: { x: 21, y: 24 } });
  const loaded = roundTrip(game), attacker = byId(loaded, unit);
  assert(attacker.target);
  assert.equal(attacker.target, byId(loaded, enemy));
  assert.equal(attacker.manualAttack, true);
  assert.deepEqual(attacker.guardOrigin, unit.guardOrigin);
});

test('移動單位保留原目的地與指令狀態', () => {
  const game = fresh(), unit = game.hero;
  packArmy(game);
  Object.assign(unit, { state: 'move', targetPos: { x: 34, y: 39 } });
  const loaded = roundTrip(game);
  assert.equal(loaded.hero?.state, 'move');
  assert.deepEqual(loaded.hero.targetPos, unit.targetPos);
});

test('工人接續採集目標及已攜帶資源', () => {
  const game = fresh();
  const worker = game.units.find(unit => unit.type === 'villager');
  const resource = game.world.resources.find(node => node.maxAmount > 0);
  Object.assign(worker, { gatherTarget: resource, state: 'return', carry: 7, carryType: 'wood' });
  const loaded = roundTrip(game), unit = byId(loaded, worker);
  assert.equal(unit.gatherTarget, loaded.world.resources.find(node => node.id === resource.id));
  assert.deepEqual([unit.state, unit.carry, unit.carryType], ['return', 7, 'wood']);
});

test('交付與施工目標指向讀回的同一棟建築', () => {
  const game = fresh(), core = game.getTownCenter();
  const workers = game.units.filter(unit => unit.type === 'villager');
  workers[0].dropTarget = core;
  workers[1].buildTarget = core;
  const loaded = roundTrip(game);
  assert.equal(byId(loaded, workers[0]).dropTarget, loaded.getTownCenter());
  assert.equal(byId(loaded, workers[1]).buildTarget, loaded.getTownCenter());
});

test('已陣亡的單位保留死亡狀態且不增加人口', () => {
  const game = fresh(), unit = game.units.find(row => row.type === 'militia');
  Object.assign(unit, { alive: false, hp: 0 });
  unit.x = game.hero.x;
  unit.y = game.hero.y;
  const loaded = roundTrip(game), dead = byId(loaded, unit);
  assert.equal(dead.alive, false);
  assert.equal(dead.hp, 0);
  assert.equal(loaded.population, game.population);
});

test('密集區內飛行中的敵箭仍能鎖定同一個目標', () => {
  const game = fresh();
  const enemy = game.spawnUnit('archer', 30, 33, 'enemy');
  assert(enemy);
  packArmy(game);
  game.spawnProjectile(enemy.x, enemy.y, game.hero, 18, 'enemy', 1, enemy);
  const loaded = roundTrip(game);
  assert.equal(loaded.projectiles.length, 1);
  const [arrow] = loaded.projectiles;
  assert.equal(arrow.target, loaded.hero);
  assert.equal(arrow.source, byId(loaded, enemy));
});

test('還原不改變戰鬥 RNG 或下一個實體 ID', () => {
  const game = fresh();
  packArmy(game);
  const loaded = roundTrip(game);
  assert.equal(loaded.nextId, game.nextId);
  assert.deepEqual(Array.from({ length: 8 }, () => loaded.rng()), Array.from({ length: 8 }, () => game.rng()));
});

test('新訓練的部隊仍會避開既有單位與不可通行點', () => {
  const game = fresh(), hero = game.hero;
  const recruit = game.spawnUnit('militia', hero.x, hero.y);
  assert(recruit);
  const distance = Math.hypot(recruit.x - hero.x, recruit.y - hero.y);
  assert(distance >= recruit.typeDef.radius + hero.typeDef.radius);
  assert(game.isWalkable(recruit.x, recruit.y, recruit));
});
