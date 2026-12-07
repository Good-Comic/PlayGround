import assert from 'node:assert/strict';
import test from 'node:test';

globalThis.document ??= { documentElement: { dataset: {} }, dispatchEvent() {} };
globalThis.window ??= { innerWidth: 1440, innerHeight: 900 };
const { Game } = await import('../js/game.js');

test('衝車持續命中城心時不因停在原地而回撤', () => {
  const game = new Game();
  game.newRun(42, { civ: 'FRK', biome: 'steppe' });
  const core = game.getTownCenter();
  const ram = game.spawnUnit('ram', core.x - 1, core.y + core.h / 2, 'enemy');
  game.units = [ram];
  ram.x = core.x - 0.75;
  ram.y = core.y + core.h / 2;
  ram.target = core;
  const start = core.hp;
  let retreats = 0;
  for (let i = 0; i < 92; i++) {
    game.time += 0.25;
    game.updateUnits(0.25);
    retreats += Number(ram.eventRetreat > 0);
  }
  assert(core.hp < start, '此場有實際城心傷害');
  assert.equal(retreats, 0, '持續接戰不應被當成卡路');
});
