import assert from 'node:assert/strict';
import test from 'node:test';

globalThis.document ??= { documentElement: { dataset: {} }, dispatchEvent() {} };
globalThis.window ??= { innerWidth: 1440, innerHeight: 900 };
const { Game } = await import('../js/game.js');
const { BOONS } = await import('../js/data.js');

function runWithBoon() {
  const game = new Game();
  game.newRun(42, { civ: 'MAG', biome: 'steppe' });
  const existing = game.addBuilding('barracks', 8, 8, true);
  const house = game.addBuilding('house', 12, 8, true);
  existing.hp -= 60;
  const boon = BOONS.find(item => item.id === 'siege_math');
  game.phase = 'boon';
  game.boonChoices = [boon];
  game.chooseBoon(boon);
  return { game, existing, house };
}

test('馬扎爾兵營使用恩賜後，既有與新建兵營維持相同生命值上限', () => {
  const { game, existing, house } = runWithBoon();
  const rebuilt = game.addBuilding('barracks', 10, 8, true);
  assert.equal(rebuilt.maxHp, 612);
  assert.equal(existing.maxHp, rebuilt.maxHp);
  assert.equal(existing.hp, rebuilt.maxHp - 60);
  assert.equal(house.maxHp, Math.round(house.baseMaxHp * 1.2));
});

test('舊存檔恢復兵營的正確上限並保留受損比例', () => {
  const { game, existing } = runWithBoon();
  const snapshot = JSON.parse(JSON.stringify(game.snapshot()));
  const legacy = snapshot.buildings.find(b => b.id === existing.id);
  legacy.hp = 360;
  legacy.maxHp = 720;
  const restored = new Game();
  restored.restore(snapshot);
  const building = restored.buildings.find(b => b.id === existing.id);
  assert.equal(building.maxHp, 612);
  assert.equal(building.hp, 306);
});
