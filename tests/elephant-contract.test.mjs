import assert from 'node:assert/strict';
import test from 'node:test';

globalThis.document ??= { documentElement: { dataset: {} }, dispatchEvent() {} };
globalThis.window ??= { innerWidth: 1440, innerHeight: 900 };
const { Game } = await import('../js/game.js');
const { BOONS } = await import('../js/data.js');

for (const [civ, unlocked] of [['FRK', false], ['PER', true]]) {
  test(`戰象契約 ${civ} 只給已能生產戰象的文明折扣`, () => {
    const game = new Game();
    game.newRun(42, { civ, biome: 'steppe' });
    const contract = BOONS.find(boon => boon.id === 'elephant_compact');
    const before = game.unitCost('elephant');
    assert.equal(game.effects.elephantUnlocked, unlocked);
    game.phase = 'boon';
    game.boonChoices = [contract];
    game.chooseBoon(contract);
    assert(game.effects.elephantUnlocked);
    const cost = game.unitCost('elephant');
    if (unlocked) {
      assert(cost.food < before.food);
      assert(cost.gold < before.gold);
    } else {
      assert.deepEqual(cost, before);
    }
    const restored = new Game();
    restored.restore(JSON.parse(JSON.stringify(game.snapshot())));
    assert.deepEqual(restored.unitCost('elephant'), cost);
  });
}
