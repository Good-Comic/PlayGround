import assert from 'node:assert/strict';
import test from 'node:test';

globalThis.document ??= { documentElement: { dataset: {} }, dispatchEvent() {} };
globalThis.window ??= { innerWidth: 1440, innerHeight: 900 };
const { Game } = await import('../js/game.js');

test('舊存檔與未支付彈藥費都不影響土耳其步弓或散兵的射擊間隔', () => {
  const game = new Game();
  game.newRun(42, { civ: 'TUR', biome: 'steppe' });
  const shooters = ['archer', 'skirmisher'].map((type, i) => game.spawnUnit(type, 8 + i, 8, 'player'));
  const expected = shooters.map(unit => game.attackCooldown(unit));
  for (const payment of [undefined, false]) {
    const saved = JSON.parse(JSON.stringify(game.snapshot()));
    if (payment === undefined) delete saved.ottomanAmmoPaid;
    else saved.ottomanAmmoPaid = payment;
    const restored = new Game();
    restored.restore(saved);
    const enemy = restored.spawnUnit('guard', 10, 8, 'enemy');
    const observed = shooters.map(({ id }) => {
      const unit = restored.units.find(u => u.id === id);
      restored.attackUnit(unit, enemy);
      return unit.cooldown;
    });
    assert.deepEqual(observed, expected, `payment=${payment}`);
  }
});
