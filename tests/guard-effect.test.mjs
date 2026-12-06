import test from'node:test';import assert from'node:assert/strict';globalThis.document={documentElement:{dataset:{}},dispatchEvent(){}};globalThis.window={innerWidth:1440,innerHeight:900};const{Game}=await import('../js/game.js');const{observeFocusEffect,focusEffectText}=await import('../js/focus-effect.js');const{setLocale}=await import('../js/i18n.js');
function setup(observe=true){const g=new Game();g.newRun(42,{civ:'FRK',biome:'steppe'});g.start();g.units=[];g.hero=null;g.crowd=null;for(const tile of g.world.tiles)tile.terrain='grass';g.world.resources=[];const u=g.spawnUnit('guard',10,10),e=g.spawnUnit('ram',11,10,'enemy');g.setSelection([u]);u.manualAttack=false;u.target=e;u.state='attack';u.tacticalOrder={type:'guard',protectedId:g.getTownCenter().id,destination:{x:10,y:10},origin:{x:10,y:10},leg:1};return{g,u,e,o:observe?observeFocusEffect(g):null};}
test('selected guarding actual hit reports the exact low HP loss, not command acceptance',()=>{const{g,u,e,o}=setup();assert.equal(o.view(),null);const hp=e.hp;g.applyDamage(e,14,u,'melee');const v=o.view();assert.equal(v.guard,true);assert.equal(v.loss,hp-e.hp);assert.equal(v.loss,1);assert.equal(v.killed,false);});
test('guard projectile dispatch alone is not a hit; impact and native kill are clamped',()=>{
  const {g,u,e,o}=setup();
  g.spawnProjectile(u.x,u.y,e,10000,'player',1,u);
  assert.equal(o.view(),null);
  const hp=e.hp;
  for(let i=0;i<20;i++)g.updateProjectiles(1/60);
  assert.equal(o.view().loss,hp);
  assert.equal(o.view().killed,true);
  assert.equal(o.view().guard,true);
});
for(const mode of['unselected','automatic','hidden','wrong-target','dead-ally','foreign-ally','shield','worker','hero'])test(mode+' cannot be claimed as a guarding hit',()=>{const{g,u,e,o}=setup();if(mode==='unselected')g.selection=[];if(mode==='automatic')u.tacticalOrder=null;if(mode==='hidden')g.isVisible=()=>false;if(mode==='wrong-target')u.target=null;if(mode==='dead-ally')g.getTownCenter().alive=false;if(mode==='foreign-ally')g.getTownCenter().team='enemy';if(mode==='shield'){e.shield=100;e.shieldTime=5;}if(mode==='worker')u.type='villager';if(mode==='hero')u.hero=true;g.applyDamage(e,5,u,'melee');assert.equal(o.view(),null);});
test('guard observer does not alter native snapshot, RNG or order',()=>{const a=setup(false),b=setup();a.g.applyDamage(a.e,14,a.u,'melee');b.g.applyDamage(b.e,14,b.u,'melee');const snap=g=>{const s=g.snapshot();delete s.savedAt;return s;};assert.deepEqual(snap(a.g),snap(b.g));});
test('guard result expires and clears after selection changes',()=>{for(const mode of['time','selection','world']){const{g,u,e,o}=setup();g.applyDamage(e,5,u,'melee');assert(o.view());if(mode==='time')g.time+=2.51;if(mode==='selection')g.setSelection([]);if(mode==='world')g.restore(g.snapshot());assert.equal(o.view(),null);}});
test('four locales distinguish guard hits and kills from manual focus',()=>{for(const locale of['zh-Hant','zh-Hans','en','ja']){setLocale(locale);for(const killed of[false,true]){const effect={name:'TARGET',loss:1,killed,guard:true},text=focusEffectText(effect);assert(text.includes('TARGET'));assert(!text.includes('readback.'));assert.notEqual(text,focusEffectText({...effect,guard:false}));}}setLocale('zh-Hant');});
