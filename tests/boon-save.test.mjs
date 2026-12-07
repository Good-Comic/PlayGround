import test from 'node:test';import assert from 'node:assert/strict';
globalThis.document={documentElement:{dataset:{}},dispatchEvent(){}};
const{Game}=await import('../js/game.js');
function reward(){const g=new Game();g.newRun(2258,{civ:'TEU',biome:'steppe'});g.phase='wave';g.completeWave();return g}
test('pending reward preserves offered order, paid reroll count, RNG and next reroll',()=>{const g=reward();assert.equal(g.rerollBoons(),true);const s=JSON.parse(JSON.stringify(g.snapshot())),h=new Game();h.restore(s);assert.deepEqual(h.boonChoices.map(b=>b.id),g.boonChoices.map(b=>b.id));assert.equal(h.boonRerolls,g.boonRerolls);assert.equal(h.rng.state>>>0,g.rng.state>>>0);assert.deepEqual(h.resources,g.resources);assert.equal(h.rerollBoons(),g.rerollBoons());assert.deepEqual(h.boonChoices.map(b=>b.id),g.boonChoices.map(b=>b.id));assert.deepEqual(h.resources,g.resources);assert.equal(h.rng.state>>>0,g.rng.state>>>0)});
test('claim after restored pending choice advances exactly once without replaying wave rewards',()=>{const g=reward(),h=new Game();h.restore(JSON.parse(JSON.stringify(g.snapshot())));const before={...h.resources},wave=h.waveIndex;h.chooseBoon(h.boonChoices[0]);assert.equal(h.phase,'prep');assert.equal(h.waveIndex,wave+1);assert.equal(h.boons.length,1);assert.deepEqual(h.resources,before);assert.deepEqual(h.boonChoices,[])});
test('unrecoverable legacy pending choices fail before mutating a live game; normal legacy saves still load',()=>{const s=reward().snapshot();delete s.boonChoices;const h=new Game();h.newRun(100,{civ:'TEU',biome:'steppe'});const before=h.seed;assert.throws(()=>h.restore(s),/choice/i);assert.equal(h.seed,before);s.phase='prep';assert.doesNotThrow(()=>h.restore(s))});

test('已領恩賜按原始取得順序讀檔，保留卡牌歷程', () => {
  const game = reward();
  const snapshot = game.snapshot();
  snapshot.phase = 'prep';
  snapshot.boonChoices = [];
  snapshot.boons = ['deflecting_shields', 'fire_oil', 'light_axles'];
  const restored = new Game();
  restored.restore(JSON.parse(JSON.stringify(snapshot)));
  assert.deepEqual(restored.snapshot().boons, snapshot.boons);
});
