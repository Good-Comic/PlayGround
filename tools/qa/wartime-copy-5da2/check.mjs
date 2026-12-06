import assert from 'node:assert/strict';

globalThis.document = { documentElement: { dataset: {} }, dispatchEvent() {} };
globalThis.window = { innerWidth: 1440, innerHeight: 900 };
const { Game } = await import('../../../js/game.js');
const { BOONS } = await import('../../../js/data.js');
const { setLocale, t } = await import('../../../js/i18n.js');
const card = BOONS.find(card => card.id === 'wartime_rotation');

const game = new Game();
game.newRun(42, { civ: 'TEU', biome: 'steppe' });
const types = ['spearman', 'guard', 'light_cavalry', 'mangonel'];
const costs = () => Object.fromEntries(types.map(type => [type, game.unitCost(type)]));
const before = costs();
card.apply(game);
const after = costs();
for (const type of types) {
  const expected = Object.fromEntries(Object.entries(before[type]).map(([resource, value]) =>
    [resource, /spearman|guard/.test(type) ? Math.round(value * 0.9) : value]));
  assert.deepEqual(after[type], expected);
}
const expected = {
  'zh-Hant': '步兵生命 +12%，訓練成本 -10%。',
  'zh-Hans': '步兵生命 +12%，训练成本 -10%。',
  ja: '歩兵の体力 +12%、訓練コスト -10%。',
  en: 'Infantry gain 12% health and cost 10% less to train.',
};
const displayed = {};
for (const [locale, value] of Object.entries(expected)) {
  setLocale(locale, { persist: false });
  displayed[locale] = t('boon.wartime_rotation.desc');
  assert.equal(displayed[locale], value, locale);
}
console.log(JSON.stringify({ before, after, displayed }, null, 2));
