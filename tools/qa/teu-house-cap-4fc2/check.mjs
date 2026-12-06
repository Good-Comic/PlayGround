import assert from 'node:assert/strict';
import test from 'node:test';
import { fire, prepare } from './fixture.mjs';
globalThis.document = { documentElement: { dataset: {} }, dispatchEvent() {} };
globalThis.window = { innerWidth: 1440, innerHeight: 900 };
const { Game } = await import('../../../js/game.js');
const { CIVILIZATIONS } = await import('../../../js/data.js');

test('完成的最近八座住房可射擊，最遠房屋無投射物', () => {
  const game = new Game();
  const { houses } = prepare(game);
  assert.deepEqual(fire(game), houses.slice(1).map(b => b.id));
  assert.equal(game.projectiles.length, 8);
  assert(game.projectiles.every(projectile => projectile.damage === 6));
});

test('最近住房被摧毀後，第九座接替', () => {
  const game = new Game();
  const { houses } = prepare(game);
  houses.at(-1).alive = false;
  assert.deepEqual(fire(game), houses.slice(0, -1).map(b => b.id));
});

test('未完工的近處房屋不佔啟用名額', () => {
  const game = new Game();
  const { houses } = prepare(game);
  houses.at(-1).construction = 0.5;
  assert.deepEqual(fire(game), houses.slice(0, -1).map(b => b.id));
});

test('其他文明取得夜巡後沿用既有房屋行為', () => {
  const game = new Game();
  const { houses } = prepare(game);
  game.civ = CIVILIZATIONS.find(civ => civ.id === 'FRK');
  assert.deepEqual(fire(game), houses.map(b => b.id));
});
