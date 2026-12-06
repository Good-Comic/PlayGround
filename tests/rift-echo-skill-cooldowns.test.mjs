import assert from 'node:assert/strict';
import test from 'node:test';

globalThis.document ??= { documentElement: { dataset: {} }, dispatchEvent() {} };
globalThis.window ??= { innerWidth: 1440, innerHeight: 900 };
const { Game } = await import('../js/game.js');
const { BOONS } = await import('../js/data.js');
const { heroCastVisual } = await import('../js/hero-skills.js');

function setup() {
  const game = new Game();
  game.newRun(42, { civ: 'CHN', biome: 'steppe' });
  const hero = game.hero;
  game.spawnUnit('militia', hero.x + 2, hero.y, 'enemy');
  game.isVisible = () => true;
  const echo = BOONS.find(boon => boon.id === 'rift_echo');
  return { game, hero, echo };
}

test('裂界回聲縮短 Q／E 冷卻，普攻間隔沿用原設定', () => {
  const { game,hero,echo } = setup();
  const baseAttack = game.attackCooldown(hero);
  game.chooseBoon(echo);
  game.heroMark();
  assert.equal(hero.markCd, 22.5);
  assert.equal(heroCastVisual(hero)?.id, 'mark');
  game.heroAegis();
  assert.equal(hero.aegisCd, 45);
  assert.equal(game.attackCooldown(hero), baseAttack);
  assert.equal(hero.shield, 60);

  const copy = new Game();
  copy.restore(JSON.parse(JSON.stringify(game.snapshot())));
  assert.equal(copy.hero.markCd, 22.5);
  assert.equal(copy.hero.aegisCd, 45);
  assert.ok(heroCastVisual(copy.hero));
});

test('獲得恩賜時保留已施放技能的剩餘時間', () => {
  const { game,hero,echo } = setup();
  game.heroAegis();
  hero.aegisCd = 50;
  game.chooseBoon(echo);
  assert.equal(hero.aegisCd, 50);
  assert.equal(heroCastVisual(hero), null);
});
