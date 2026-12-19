import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.document = { documentElement: { dataset: {} }, dispatchEvent() {} };
const { Game } = await import('../js/game.js');
const { BOONS } = await import('../js/data.js');

test('還原原牌序及重抽次數，過時或重複的領取操作無效', () => {
  const g = new Game();
  g.phase = 'boon';
  g.boonChoices = g.pickBoons();
  g.boonRerolls = 2;
  const snapshot = g.snapshot();
  const restored = new Game();
  restored.restore(snapshot);
  assert.deepEqual(restored.boonChoices.map(card => card.id), snapshot.boonChoices);
  assert.equal(restored.boonRerolls, 2);
  assert.equal(restored.rng.state >>> 0, snapshot.rngState >>> 0);
  const card = restored.boonChoices[1];
  restored.chooseBoon(BOONS.find(other => !restored.boonChoices.includes(other)));
  assert.equal(restored.phase, 'boon');
  restored.chooseBoon(card);
  const after = restored.snapshot();
  restored.chooseBoon(card);
  assert.equal(restored.waveIndex, snapshot.waveIndex + 1);
  assert.deepEqual(restored.snapshot().effects, after.effects);
  assert.deepEqual(restored.boons, [card]);
  assert.deepEqual(restored.boonChoices, []);
});

test('舊戰鬥存檔可讀；不完整恩賜資料在修改遊戲狀態前拒絕', () => {
  const g = new Game();
  const legacy = g.snapshot();
  delete legacy.boonChoices;
  delete legacy.boonRerolls;
  g.restore(legacy);
  for (const boonChoices of [undefined, [], ['unknown'], [BOONS[0].id, BOONS[0].id]]) {
    assert.throws(() => g.restore({ ...legacy, phase: 'boon', boonChoices }), /pending boon/);
    assert.equal(g.phase, legacy.phase);
  }
});

test('待選與領取後再讀保留恩賜取得順序，不重複套用效果', () => {
  const game = new Game();
  const save = game.snapshot();
  const [first, second, offered] = BOONS;
  save.phase = 'boon';
  save.boons = [second.id, 'unknown', first.id, second.id];
  save.boonChoices = [offered.id];
  game.restore(save);
  assert.deepEqual(game.boons, [second, first]);
  assert.deepEqual(game.effects, save.effects);
  game.chooseBoon(game.boonChoices[0]);
  const next = game.snapshot();
  const restored = new Game();
  restored.restore(next);
  assert.deepEqual(restored.boons, [second, first, offered]);
  assert.deepEqual(restored.effects, next.effects);
  assert.equal(restored.waveIndex, save.waveIndex + 1);
});

test('選牌開啟當幀停止戰場，讀檔等待及準備期暫停不推進時間', () => {
  const game = new Game();
  game.inMenu = false;
  game.phase = 'wave';
  game.updateWave = () => { game.phase = 'boon'; game.boonChoices = game.pickBoons(); };
  game.updateAutoAids = () => assert.fail('選牌期間不可繼續自動生產');
  game.update(.05);
  const saved = game.snapshot();
  const copy = new Game();
  copy.restore(saved);
  copy.inMenu = false;
  for (let i = 0; i < 60; i++) copy.update(.05);
  assert.equal(copy.time, saved.time);
  assert.deepEqual(copy.resources, saved.resources);
  assert.equal(copy.rng.state >>> 0, saved.rngState >>> 0);
  copy.chooseBoon(copy.boonChoices[0]);
  copy.paused = true;
  copy.update(.05);
  assert.equal(copy.time, saved.time);
  copy.paused = false;
  copy.update(.05);
  assert.ok(copy.time > saved.time);
});
