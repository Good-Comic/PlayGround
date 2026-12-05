import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

globalThis.document = { documentElement: { dataset: {} }, dispatchEvent() {} };
globalThis.window = { innerWidth: 1440, innerHeight: 900 };

const { Game } = await import('../../../js/game.js');
const { hasSavedRun, loadRun } = await import('../../../js/save.js');
const { BOONS } = await import('../../../js/data.js');

const archive = process.argv[2];
const pending = JSON.parse(fs.readFileSync(`${archive}/final-wave4-pending-save.json`));
const battle = JSON.parse(fs.readFileSync(`${archive}/latest-native-wave5-save.json`));
const key = 'riftwatch.run.v1';

function load(snapshot, game = new Game()) {
  const raw = JSON.stringify(snapshot);
  globalThis.localStorage = { getItem: name => name === key ? raw : null };
  return { visible: hasSavedRun(), loaded: loadRun(game), game };
}
const ids = game => game.boonChoices?.map(card => card.id);
function reject(patch) {
  const game = new Game();
  game.newRun(17, { civ: 'FRK', biome: 'steppe' });
  const roster = game.units;
  const result = load({ ...pending, ...patch }, game);
  assert.equal(result.visible, false);
  assert.equal(result.loaded, false);
  assert.equal(game.seed, 17);
  assert.equal(game.units, roster);
}
test('封存第 4 波三張恩賜按原順序讀回', () => {
  const { visible, loaded, game } = load(pending);
  assert(visible && loaded);
  assert.deepEqual(ids(game), pending.boonChoices);
  assert.equal(game.rng.state >>> 0, pending.rngState >>> 0);
  assert.deepEqual(game.resources, pending.resources);
});

test('領取既有恩賜一次，進入第 5 波準備', () => {
  const { game } = load(pending);
  const before = game.boons.length;
  game.chooseBoon(game.boonChoices?.[0]);
  assert.equal(game.boons.length, before + 1);
  assert.equal(game.boons.at(-1).id, pending.boonChoices[0]);
  assert.equal(game.waveIndex, pending.waveIndex + 1);
  assert.equal(game.phase, 'prep');
  assert.deepEqual(ids(game), []);
});

test('讀回換牌次數與原有換牌價格', () => {
  const { game } = load({ ...pending, boonRerolls: 2 });
  const gold = game.resources.gold;
  assert.equal(game.boonRerolls, 2);
  assert(game.rerollBoons());
  assert.equal(gold - game.resources.gold, 55);
  assert.equal(game.boonRerolls, 3);
  assert(ids(game).every(id => !pending.boonChoices.includes(id)));
});

test('待領恩賜經 JSON 再存讀仍一致', () => {
  const first = load({ ...pending, boonRerolls: 1 }).game;
  const second = load(JSON.parse(JSON.stringify(first.snapshot()))).game;
  assert.deepEqual(ids(second), pending.boonChoices);
  assert.equal(second.boonRerolls, 1);
  assert.equal(second.rng.state, first.rng.state);
});

test('候選池剩 1 或 2 張時仍可續玩', () => {
  for (const count of [1, 2]) {
    const choices = pending.boonChoices.slice(0, count);
    const { loaded, game } = load({ ...pending, boonChoices: choices });
    assert(loaded);
    assert.deepEqual(ids(game), choices);
    assert.equal(game.boonChoices[0], BOONS.find(card => card.id === choices[0]));
  }
});

test('缺少選項或空選項的損壞檔不會開啟卡死場景', () => {
  reject({ boonChoices: undefined });
  reject({ boonChoices: [] });
});

test('不支援的選項與重複選項會在還原前拒絕', () => {
  reject({ boonChoices: [...pending.boonChoices.slice(0, 2), 'unknown'] });
  reject({ boonChoices: [pending.boonChoices[0], pending.boonChoices[0]] });
  reject({ boonChoices: [...pending.boonChoices, 'war_banner'] });
});

test('已擁有的獎勵不可透過讀檔再領一次', () => {
  reject({ boonChoices: [pending.boons[0], ...pending.boonChoices.slice(0, 2)] });
});

test('普通舊檔可以繼續且清除先前的獎勵暫態', () => {
  const { game } = load({ ...pending, boonRerolls: 2 });
  const { loaded } = load({ ...battle, boonChoices: undefined, boonRerolls: undefined }, game);
  assert(loaded);
  assert.equal(game.phase, 'wave');
  assert.deepEqual(ids(game), []);
  assert.equal(game.boonRerolls, 0);
});

test('封存第 5 波兩支敵箭保留攻擊者並實際扣除城心生命', () => {
  const { loaded, game } = load(battle);
  assert(loaded);
  const core = game.getTownCenter();
  assert.equal(game.units.length, battle.units.length);
  assert.equal(game.projectiles.length, 2);
  assert(game.projectiles.every(projectile => projectile.target === core && projectile.source?.team === 'enemy'));
  const starting = core.hp;
  game.updateProjectiles(1);
  game.updateProjectiles(1);
  assert.equal(game.projectiles.length, 0);
  assert(Math.abs(starting - core.hp - 6.36) < 1e-8);
});
