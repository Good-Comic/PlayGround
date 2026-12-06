import assert from 'node:assert/strict';
import test from 'node:test';

globalThis.document ??= { documentElement: { dataset: {} }, dispatchEvent() {} };
globalThis.window ??= { innerWidth: 1440, innerHeight: 900 };
const { Game } = await import('../js/game.js');

function finishWave(game, waveIndex, gold) {
  game.waveIndex = waveIndex;
  game.phase = 'wave';
  game.resources.gold = gold;
  game.completeWave();
  return { gold: game.resources.gold, debt: game.saracenDebt };
}

test('薩拉森信用在未清償期間暫停，清償後可恢復借貸', () => {
  const game = new Game();
  game.newRun(42, { civ: 'SAR', biome: 'steppe' });
  assert.deepEqual(finishWave(game, 0, 0), { gold: 120, debt: 100 });
  assert.deepEqual(finishWave(game, 1, 0), { gold: 25, debt: 100 });

  const legacy = game.snapshot();
  legacy.effects.saracenDefaulted = true;
  const restored = new Game();
  restored.restore(legacy);
  assert.deepEqual(finishWave(restored, 2, 110), { gold: 125, debt: 100 });
});

test('其他文明不會取得薩拉森貸款', () => {
  const game = new Game();
  game.newRun(42, { civ: 'BRI', biome: 'steppe' });
  assert.deepEqual(finishWave(game, 0, 0), { gold: 20, debt: 0 });
});
