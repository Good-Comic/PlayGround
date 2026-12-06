import test from 'node:test';import assert from 'node:assert/strict';
globalThis.document={documentElement:{dataset:{}},dispatchEvent(){}};globalThis.window={innerWidth:1440,innerHeight:900};
const{Game}=await import('../js/game.js');const{observeFocusEffect,focusEffectText}=await import('../js/focus-effect.js');const{setLocale}=await import('../js/i18n.js');
function setup(observe=true){const g=new Game();g.newRun(42,{civ:'FRK',biome:'steppe'});g.start();g.units=[];g.hero=null;g.crowd=null;for(const t of g.world.tiles)t.terrain='grass';g.world.resources=[];const u=g.spawnUnit('guard',10,10),e=g.spawnUnit('militia',11,10,'enemy');g.setSelection([u]);u.manualAttack=true;u.target=e;u.state='attack';return{g,u,e,o:observe?observeFocusEffect(g):null};}
test('actual selected manual damage is reported; overkill clamps to remaining HP',()=>{const{g,u,e,o}=setup();const hp=e.hp;g.applyDamage(e,5,u,'melee');assert.equal(o.view().loss,hp-e.hp);assert.equal(o.view().killed,false);const remaining=e.hp;g.applyDamage(e,10000,u,'melee');assert.equal(o.view().loss,remaining);assert.equal(o.view().killed,true);});
test('a command or projectile launch alone is not a damage result',()=>{const{g,u,e,o}=setup();assert.equal(o.view(),null);g.spawnProjectile(u.x,u.y,e,5,'player',1,u);assert.equal(o.view(),null);});
test('unselected, automatic, hidden, friendly and zero-HP-loss events do not claim success',()=>{for(const mode of['unselected','automatic','hidden','friendly','shield']){const{g,u,e,o}=setup();if(mode==='unselected')g.selection=[];if(mode==='automatic')u.manualAttack=false;if(mode==='hidden')g.isVisible=()=>false;if(mode==='friendly')e.team='player';if(mode==='shield'){e.shield=100;e.shieldTime=10;}g.applyDamage(e,5,u,'melee');assert.equal(o.view(),null,mode);}});
test('observer preserves native snapshot, RNG and return value',()=>{const a=setup(false),b=setup();a.g.applyDamage(a.e,5,a.u,'melee');b.g.applyDamage(b.e,5,b.u,'melee');const snap=g=>{const s=g.snapshot();delete s.savedAt;return s;};assert.deepEqual(snap(a.g),snap(b.g));});
test('readback expires in simulation time and clears on selection/world replacement',()=>{for(const mode of['elapsed','selection','restore']){const{g,u,e,o}=setup();g.applyDamage(e,5,u,'melee');const time=g.time;g.paused=true;assert.ok(o.view());assert.equal(g.time,time);if(mode==='elapsed')g.time+=2.51;if(mode==='selection')g.selection=[];if(mode==='restore')g.restore(g.snapshot());assert.equal(o.view(),null,mode);}});
test('all four locales describe observed hits and kills without command-success wording',()=>{for(const locale of['zh-Hant','zh-Hans','en','ja']){setLocale(locale);for(const killed of[false,true]){const text=focusEffectText({name:'TARGET',loss:.001,killed});assert.ok(text.includes('TARGET'));assert.ok(!text.includes('readback.'));if(!killed)assert.ok(text.includes('<0.01'));}}setLocale('zh-Hant');});
test('native damage return values and exceptions are preserved, with one dispatch',()=>{const{g,u,e}=setup(false);let calls=0;const marker={native:true};g.applyDamage=()=>{calls++;return marker;};observeFocusEffect(g);assert.equal(g.applyDamage(e,5,u,'melee'),marker);assert.equal(calls,1);const h=setup(false);const error=new Error('native');h.g.applyDamage=()=>{throw error;};observeFocusEffect(h.g);assert.throws(()=>h.g.applyDamage(h.e,5,h.u,'melee'),e=>e===error);});

test('自動發射的飛箭在人工集火後命中，不冒稱由後發命令造成', () => {
  const {g,e,o}=setup();
  const archer=g.spawnUnit('archer',7,10);
  g.setSelection([archer]);
  g.attackUnit(archer,e);
  g.pickAt=()=>e;
  g.issueCommand(0,0);
  assert.equal(archer.manualAttack,true);
  const before=e.hp;
  for (let i=0;i<60;i++) g.updateProjectiles(1/60);
  assert(e.hp<before);
  assert.equal(o.view(),null);
});

test('人工集火後發射的箭可在新版存檔續讀後證實命中', () => {
  const {g,e}=setup();
  const archer=g.spawnUnit('archer',7,10);
  g.setSelection([archer]);
  g.pickAt=()=>e;
  g.issueCommand(0,0);
  g.attackUnit(archer,e);

  const restored=new Game();
  restored.restore(JSON.parse(JSON.stringify(g.snapshot())));
  restored.inMenu=false;
  const observer=observeFocusEffect(restored);
  const enemy=restored.units.find(u=>u.id===e.id);
  const before=enemy.hp;
  for (let i=0;i<60;i++) restored.updateProjectiles(1/60);
  assert(enemy.hp<before);
  assert.equal(observer.view()?.loss,before-enemy.hp);
});
