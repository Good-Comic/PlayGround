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
