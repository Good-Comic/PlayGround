import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.window = { innerWidth: 1280, innerHeight: 800 };
globalThis.document = { documentElement: { dataset: {} }, dispatchEvent() {} };
const { Game } = await import('../js/game.js');
const { canCallWave, createEarlyRaidControl, visiblePrepEnemies } = await import('../js/early-raid.js');
const snapshot = g => { const s = g.snapshot(); delete s.savedAt; return s; };
const fresh = () => { const g = new Game(); g.newRun(42, { civ: 'CHN' }); g.start(); return g; };

test('檢視、取消與未武裝確認不改模擬、候選波次或RNG', () => {
  const g = fresh(), c = createEarlyRaidControl(g), before = JSON.stringify(snapshot(g));
  assert.equal(c.confirm(), false);
  for (let i = 0; i < 5; i++) { assert.ok(c.arm()); assert.ok(c.isArmed()); c.cancel(); }
  assert.equal(c.confirm(), false);
  assert.equal(JSON.stringify(snapshot(g)), before);
});
test('提前迎戰與原生startWave完全相同，不給資源、時間或冷卻優惠；只生效一次', () => {
  const g = fresh(), native = fresh(), c = createEarlyRaidControl(g), time = g.time, stock = { ...g.resources };
  g.hero.markCd = native.hero.markCd = 12;
  c.arm(); assert.equal(c.confirm(), true); native.startWave();
  assert.equal(g.phase, 'wave'); assert.equal(g.time, time); assert.equal(g.hero.markCd, 12);
  assert.deepEqual(g.resources, stock); assert.equal(c.confirm(), false);
  assert.deepEqual(snapshot(g), snapshot(native));
});
test('暫停、選卡、結算、選單、放置與對話框阻止開戰且消除確認', () => {
  for (const kind of ['paused', 'menu', 'boon', 'victory', 'defeat', 'placement', 'modal']) {
    const g = fresh(); let blocked = false; const c = createEarlyRaidControl(g, () => blocked); c.arm();
    if (kind === 'paused') g.paused = true;
    else if (kind === 'menu') g.inMenu = true;
    else if (kind === 'placement') g.placement = {};
    else if (kind === 'modal') blocked = true;
    else g.phase = kind;
    const before = JSON.stringify(snapshot(g));
    assert.equal(canCallWave(g, blocked), false); assert.equal(c.isArmed(), false); assert.equal(c.confirm(), false);
    assert.equal(JSON.stringify(snapshot(g)), before);
  }
});
test('自然倒數仍開戰，舊確認無法重開或跨波次／新局使用', () => {
  const g = fresh(), c = createEarlyRaidControl(g); c.arm(); g.prepTimer = .01; g.update(.05);
  assert.equal(g.phase, 'wave'); assert.equal(c.confirm(), false);
  for (const kind of ['wave', 'world', 'plan']) {
    const h = fresh(), d = createEarlyRaidControl(h); d.arm();
    if (kind === 'wave') h.waveIndex++;
    if (kind === 'world') h.newRun(43, { civ: 'CHN' });
    if (kind === 'plan') h.pendingWavePlan = { ...h.pendingWavePlan };
    assert.equal(d.confirm(), false);
  }
});
test('提前迎戰存讀檔保留原生波次、RNG與相對生成時刻，確認不入存檔', () => {
  const g = fresh(), c = createEarlyRaidControl(g); c.arm(); c.confirm();
  const save = JSON.parse(JSON.stringify(snapshot(g))), h = new Game(); h.restore(save);
  assert.equal(h.phase, 'wave'); assert.deepEqual(h.waveSpawns, g.waveSpawns);
  assert.equal(h.rng.state, g.rng.state); assert.equal(h.waveClock, 0);
  assert.equal(createEarlyRaidControl(h).confirm(), false);
});

test('16文明均沿用原生波次計畫、特性、傷害與RNG，不提供文明特惠', async () => {
  const { CIVILIZATIONS } = await import('../js/data.js');
  assert.equal(CIVILIZATIONS.length, 16);
  for (const civ of CIVILIZATIONS) {
    const g = new Game(), native = new Game();
    for (const h of [g, native]) { h.newRun(42, { civ: civ.id }); h.start(); }
    const c = createEarlyRaidControl(g); c.arm(); c.confirm(); native.startWave();
    assert.deepEqual(snapshot(g), snapshot(native), civ.id);
  }
});


test('準備期殘敵只計當下可見活敵，結算／選單不洩漏資訊',()=>{const hidden=new Proxy({alive:true,team:'enemy'},{get(o,k){if(['id','x','y','type','hp'].includes(k))throw Error('hidden detail '+k);return o[k];}}),known={alive:true,team:'enemy'},dead={alive:false,team:'enemy'},ally={alive:true,team:'player'};const g={phase:'prep',inMenu:false,units:[known,hidden,dead,ally],isVisible:u=>u===known};assert.equal(visiblePrepEnemies(g),1);for(const phase of ['wave','boon','victory','defeat']){g.phase=phase;assert.equal(visiblePrepEnemies(g),0);}g.phase='prep';g.inMenu=true;assert.equal(visiblePrepEnemies(g),0);});
test('殘敵摘要不改雙RNG、資源、命令或存檔，四語均有明確警示',async()=>{const g=fresh(),before=snapshot(g),rng=g.rng.state,visual=g.visualRng.state;for(let i=0;i<50;i++)visiblePrepEnemies(g);assert.deepEqual(snapshot(g),before);assert.equal(g.rng.state,rng);assert.equal(g.visualRng.state,visual);const{STRINGS}=await import('../js/locales.js');for(const l of['zh-Hant','zh-Hans','en','ja'])assert(STRINGS[l]['raid.residual'].includes('{count}'));});
