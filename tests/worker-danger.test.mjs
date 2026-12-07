import '../tools/qa/ram-pick-065e2912/node-dom-fixture.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { Game } from '../js/game.js';

test('村民實際挨打才發警示，節流且記下我方受擊位置', () => {
  const game = new Game();
  game.newRun(42, { civ: 'FRK' });
  const [worker, other] = game.units.filter(unit => unit.type === 'villager');
  const enemy = game.spawnUnit('raider', 18, 18, 'enemy');
  const messages = [];
  game.hook('toast', message => messages.push(message));
  worker.shield = 100;
  game.applyDamage(worker, 10, enemy, 'melee');
  assert(!game.workerAttackAlert);
  worker.shield = 0;
  game.applyDamage(worker, 10, enemy, 'melee');
  const alert = game.workerAttackAlert;
  assert.deepEqual(alert, { x: worker.x, y: worker.y, until: game.time + 5 });
  game.applyDamage(other, 10, enemy, 'melee');
  assert.equal(messages.length, 1);
  assert.equal(game.workerAttackAlert, alert);
  game.time += 5;
  game.applyDamage(other, 10, enemy, 'melee');
  assert.equal(messages.length, 2);
  game.restore(game.snapshot());
  assert.equal(game.workerAttackAlert, null);
});
