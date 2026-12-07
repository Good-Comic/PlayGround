import assert from 'node:assert/strict';
import test from 'node:test';
import { BOONS } from '../js/data.js';

globalThis.document ??= { documentElement: { dataset: {} }, dispatchEvent() {} };
globalThis.window ??= { innerWidth: 1440, innerHeight: 900 };
const { Game } = await import('../js/game.js');

function siege() {
  const game = new Game();
  game.newRun(42, { civ: 'FRK', biome: 'steppe' });
  BOONS.find(boon => boon.id === 'rescue_writ').apply(game);
  game.startWave();
  const elite = game.spawnUnit('knight', 38, 38);
  const attacker = game.spawnUnit('militia', 39, 38, 'enemy');
  return { game, elite, attacker };
}

test('同一波只有第一名合格單位共享的救援令狀會觸發，下一波恢復一份', () => {
  const { game, elite, attacker } = siege();
  const hero = game.hero;
  game.applyDamage(hero, 10000, attacker, 'melee');
  assert.equal(hero.hp, 1);
  assert.equal(hero.shield, 80);
  game.applyDamage(elite, 10000, attacker, 'melee');
  assert.equal(elite.alive, false);
  game.waveIndex++;
  game.startWave();
  const next = game.spawnUnit('knight', 37, 38);
  game.applyDamage(next, 10000, attacker, 'melee');
  assert.equal(next.hp, 1);
});

test('讀取標記過的舊檔也保留已用掉的本波救援令狀', () => {
  const { game, elite, attacker } = siege();
  game.applyDamage(game.hero, 10000, attacker, 'melee');
  const snapshot = game.snapshot();
  delete snapshot.rescueWritUsed;
  const restored = new Game();
  restored.restore(snapshot);
  const second = restored.units.find(u => u.id === elite.id);
  const enemy = restored.units.find(u => u.id === attacker.id);
  restored.applyDamage(second, 10000, enemy, 'melee');
  assert.equal(second.alive, false);
});
