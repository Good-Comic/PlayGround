import assert from 'node:assert/strict';
import test from 'node:test';

globalThis.document ??= { documentElement: { dataset: {} }, dispatchEvent() {} };
globalThis.window ??= { innerWidth: 1440, innerHeight: 900 };
const { Game } = await import('../js/game.js');

test('條頓城心只反彈直接近戰，首領的遠處地面傷害仍可命中', () => {
  const game = new Game();
  game.newRun(42, { civ: 'TEU', biome: 'forest' });
  const tc = game.getTownCenter();
  const boss = game.spawnUnit('warlord', tc.x + 10, tc.y, 'enemy');
  const before = { building: tc.hp, boss: boss.hp };

  game.zones = [{ x: tc.x, y: tc.y, r: 2, delay: 1, elapsed: 0, damage: 30, source: boss, kind: 'boss' }];
  game.updateZones(1);
  assert(tc.hp < before.building, '首領地面傷害須正常結算');
  assert.equal(boss.hp, before.boss, '遠處首領不受反傷');

  boss.x = tc.x - 0.5;
  const beforeMelee = tc.hp;
  game.attackUnit(boss, tc);
  assert(tc.hp < beforeMelee);
  assert(boss.hp < before.boss, '近戰須觸發反傷');
});
