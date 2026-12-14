import assert from 'node:assert/strict';

globalThis.document = { documentElement: { dataset: {} }, dispatchEvent() {} };
const { Game } = await import('../js/game.js');
const { UI } = await import('../js/ui.js');
const { LOCALES, setLocale, t } = await import('../js/i18n.js');

for (const locale of LOCALES) {
  setLocale(locale, { persist: false });
  const target = { type: 'horse_archer', alive: true, team: 'enemy' };
  const unit = { alive: true, team: 'player', manualAttack: true, state: 'attack', target };
  const status = () => UI.prototype.unitStatus({}, unit);
  assert.ok(status().includes(t('unit.horse_archer.name')));
  unit.target = { ...target, type: 'tower', w: 2 };
  assert.ok(status().includes(t('building.tower.name')));
  unit.target.alive = false;
  assert.equal(status(), t('status.combat'));
  unit.target = target;
  unit.manualAttack = false;
  assert.equal(status(), t('status.combat'));
  unit.state = 'hold';
  assert.equal(status(), t('status.holding'));

  const hero = { type: 'commander', team: 'player', alive: true, x: 0, y: 0, shield: 0, shieldTime: 0, aegisCd: 0 };
  const units = [hero, { ...hero, type: 'villager' }, { ...hero, type: 'mangonel', x: 5 },
    { ...hero, type: 'mangonel', x: 5.01 }, { ...hero, team: 'enemy' }, { ...hero, alive: false }];
  let message;
  Game.prototype.heroAegis.call({ hero, units, addParticles() {}, toast(text) { message = text; } });
  assert.deepEqual(units.map(u => u.shield), [60, 60, 60, 0, 0, 0]);
  assert.deepEqual(units.map(u => u.shieldTime), [5, 5, 5, 0, 0, 0]);
  assert.equal(hero.aegisCd, 60);
  for (const u of units.slice(0, 3)) assert.ok(message.includes(t('unit.' + u.type + '.name') + ' ×1'));
}
console.log('PASS：四語指定目標、建築、目標失效、自動交戰、固守、神盾對象與邊界');

const enemy = { alive: true, team: 'enemy', type: 'militia' };
const actor = { alive: true, team: 'player', state: 'attack', manualAttack: true, target: enemy };
const game = { selection: [actor, { ...actor }], isVisible: () => true };
const ui = UI.prototype;
assert.equal(ui.groupTarget(game), enemy);
game.isVisible = () => false;
assert.equal(ui.groupTarget(game), null);
assert.equal(ui.unitStatus(game, actor), t('status.combat'));
game.isVisible = () => true;
for (const change of [{ target: { ...enemy } }, { manualAttack: false }, { team: 'enemy' }, { alive: false }, { state: 'move' }]) {
  game.selection[1] = { ...actor, ...change };
  assert.equal(ui.groupTarget(game), null);
}
game.selection[1] = { ...actor };
enemy.alive = false;
assert.equal(ui.groupTarget(game), null);
console.log('PASS：共同目標、同種異體、視野介面、失效、混合命令');
