import test from 'node:test';import assert from 'node:assert/strict';
globalThis.document={documentElement:{dataset:{}},dispatchEvent(){}};globalThis.window={innerWidth:1366,innerHeight:900};
const{Game}=await import('../js/game.js');const{defendCore,defenseClickPoint}=await import('../js/core-defense.js');const{battleArmy}=await import('../js/battle-actions.js');
const fresh=(civ='CHN')=>{const g=new Game();g.newRun(42,{civ});g.start();g.isVisible=()=>true;return g;};
const simulationSnapshot=g=>{const s=g.snapshot();delete s.savedAt;return s;};
const hitter=(g,type='militia',distance=.3)=>{const c=g.getTownCenter(),u=g.spawnUnit(type,c.x-distance,c.y+c.h/2,'enemy');u.target=c;u.state='attack';return u;};
test('沒有攻城者時，原生護衛城心，英雄與村民不加入全軍',()=>{const g=fresh(),c=g.getTownCenter(),army=battleArmy(g),workers=g.snapshot().units.filter(u=>u.type==='villager'),r=defendCore(g);assert.ok(r.ok);assert.equal(r.kind,'guard');assert.equal(r.protectedId,c.id);assert.deepEqual(g.selection,army);assert.ok(army.every(u=>u.tacticalOrder?.type==='guard'&&u.tacticalOrder.protectedId===c.id));assert.deepEqual(g.snapshot().units.filter(u=>u.type==='villager'),workers);assert.equal(g.hero.tacticalOrder,undefined)});
test('明確手動援護會沿用原生集火，選取確實正在射程內攻擊城心的可見敵軍',()=>{const g=fresh(),u=hitter(g),p=defenseClickPoint(g,u);assert.ok(p);assert.equal(g.pickAt(p.x,p.y),u);const r=defendCore(g);assert.ok(r.ok);assert.equal(r.kind,'attack');assert.equal(r.targetId,u.id);assert.ok(battleArmy(g).every(s=>s.manualAttack&&s.target===u&&s.state==='attack'))});
test('只攔截最近攻城者，不為遠方或攻擊其他目標的敵軍追出城外',()=>{for(const reason of['far','otherTarget','moving']){const g=fresh(),u=hitter(g);if(reason==='far')u.x-=20;if(reason==='otherTarget')u.target=g.hero;if(reason==='moving')u.state='move';const r=defendCore(g);assert.equal(r.kind,'guard',reason)}});
test('索敵範圍對照原生建築攻擊距離；不把接近中的敵軍算成已在攻城',()=>{const g=fresh(),u=hitter(g,'militia',1.02);assert.ok(g.distanceTo(u,g.getTownCenter())>g.unitRange(u));assert.equal(defendCore(g).kind,'guard')});
test('不讀取迷霧中攻城者的位置，也不向其下達手動追擊',()=>{const g=fresh(),u=hitter(g);g.isVisible=e=>e!==u;Object.defineProperty(u,'x',{get(){throw Error('hidden position read')}});assert.equal(defendCore(g).kind,'guard')});
test('依城心表面距離選最近威脅，不因高價兵種而追遠方',()=>{const g=fresh(),first=hitter(g,'militia',.2),other=hitter(g,'archer',3);other.y-=3;const r=defendCore(g);assert.ok(r.ok);assert.equal(r.targetId,first.id)});
test('暫停、獎勵、結算、選單、施工或對話框阻擋時完全不發令',()=>{for(const reason of['paused','boon','victory','defeat','menu','placement','dialog']){const g=fresh();if(reason==='paused')g.paused=true;else if(reason==='menu')g.inMenu=true;else if(reason==='placement')g.placement={type:'house'};else if(reason!=='dialog')g.phase=reason;const before=simulationSnapshot(g);assert.equal(defendCore(g,reason==='dialog').ok,false);assert.deepEqual(simulationSnapshot(g),before)}});
test('城心或軍隊不存在，以及目標被遮擋時，不偷改現有命令或資源',()=>{for(const reason of['core','army','obscured']){const g=fresh();if(reason==='core')g.getTownCenter().alive=false;if(reason==='army')g.units=g.units.filter(u=>!battleArmy(g).includes(u));if(reason==='obscured')g.pickAt=()=>g.hero;const s=simulationSnapshot(g);assert.equal(defendCore(g).ok,false);assert.deepEqual(simulationSnapshot(g),s)}});
test('命令不改時間、RNG、費用、生命、傷害或目前冷卻倒數',()=>{for(const mode of['guard','attack']){const g=fresh();if(mode==='attack')hitter(g);const before={time:g.time,rng:g.rng.state,resources:{...g.resources},units:g.units.map(u=>[u.id,u.hp,u.attack,u.cooldown])};assert.ok(defendCore(g).ok);assert.deepEqual({time:g.time,rng:g.rng.state,resources:{...g.resources},units:g.units.map(u=>[u.id,u.hp,u.attack,u.cooldown])},before)}});
test('人工新命令立即覆寫援護，不會定時搶回部隊',()=>{const g=fresh();assert.ok(defendCore(g).ok);const army=battleArmy(g);g.commandMove(army,30,30);assert.ok(army.every(u=>!u.tacticalOrder&&!u.manualAttack));for(let i=0;i<20;i++)g.update(.05);assert.ok(army.every(u=>!u.tacticalOrder))});
test('原生Save/Load保留城心護衛身分，沒有額外持續自動化狀態',()=>{const g=fresh(),r=defendCore(g),saved=g.snapshot(),h=new Game();h.restore(saved);assert.ok(h.units.filter(u=>u.tacticalOrder).every(u=>u.tacticalOrder.type==='guard'&&u.tacticalOrder.protectedId===r.protectedId));assert.equal(saved.coreDefense,undefined)});
test('英雄直控維持，原生聲音與標記仍各一次',()=>{const g=fresh();g.toggleHeroControl();let sounds=0,markers=0;g.sound={command(){sounds++}};const marker=g.addCommandMarker.bind(g);g.addCommandMarker=(...args)=>{markers++;marker(...args)};assert.ok(defendCore(g).ok);assert.equal(g.heroControl,true);assert.equal(sounds,1);assert.equal(markers,1)});
test('16文明與200人批次使用相同正式入口，不更改文明參數',async()=>{const{CIVILIZATIONS}=await import('../js/data.js');for(const civ of CIVILIZATIONS){const g=fresh(civ.id),rng=g.rng.state,stock={...g.resources};assert.ok(defendCore(g).ok,civ.id);assert.equal(g.rng.state,rng);assert.deepEqual(g.resources,stock)}
  // Isolated, bounded batch-dispatch arena. Native-map movement is a separate browser gate.
  const g=fresh(),core=g.getTownCenter();g.units=[];g.buildings=[core];g.world.tile=()=>({terrain:'grass'});g.world.resources=[];g.world.props=[];
  for(let i=0;i<200;i++)assert.ok(g.spawnUnit('militia',5+i%20*1.2,4+Math.floor(i/20)*1.2,'player'));
  assert.equal(defendCore(g).count,200);assert.ok(battleArmy(g).every(u=>u.tacticalOrder?.protectedId===core.id))});
test('援護可與英雄直控並行，保留選取、鏡頭及持續按鍵',()=>{const g=fresh();g.toggleHeroControl();g.keys.add('s');const view={...g.camera},selection=[...g.selection],hero=g.snapshot().units.find(u=>u.hero);assert.ok(defendCore(g).ok);assert.equal(g.heroControl,true);assert.deepEqual(g.selection,selection);assert.deepEqual(g.camera,view);assert.ok(g.keys.has('s'));assert.deepEqual(g.snapshot().units.find(u=>u.hero),hero)});
test('原生指令例外也還原英雄選取並清除尚未落點模式',()=>{const g=fresh();g.toggleHeroControl();const selected=[...g.selection];g.issueTacticalCommand=()=>{throw Error('controlled native error')};assert.throws(()=>defendCore(g),/controlled native error/);assert.deepEqual(g.selection,selected);assert.equal(g.heroControl,true);assert.equal(g.orderMode,null)});
test('英雄直控下也可令軍隊集火，英雄的按鍵與目標不被援護接管',()=>{const g=fresh(),u=hitter(g);g.toggleHeroControl();g.keys.add('d');const hero=g.snapshot().units.find(u=>u.hero),view={...g.camera};assert.equal(defendCore(g).kind,'attack');assert.ok(battleArmy(g).every(s=>s.manualAttack&&s.target===u));assert.equal(g.heroControl,true);assert.deepEqual(g.selection,[g.hero]);assert.ok(g.keys.has('d'));assert.deepEqual(g.camera,view);assert.deepEqual(g.snapshot().units.find(u=>u.hero),hero)});

test('能擊中城心的敵兵即使位於射程邊緣，仍可被全軍護城指令集火', () => {
  const game = fresh();
  const core = game.getTownCenter();
  const enemy = hitter(game, 'militia', 0.95);
  assert(game.distanceTo(enemy, core) > game.unitRange(enemy) - 0.1);
  assert(game.distanceTo(enemy, core) <= game.unitRange(enemy));

  enemy.retargetTimer = 3;
  enemy.cooldown = 0;
  const hp = core.hp;
  game.updateEnemy(enemy, 1 / 60);
  assert(core.hp < hp);

  const issued = defendCore(game);
  assert(issued.ok);
  assert.equal(issued.kind, 'attack');
  assert.equal(issued.targetId, enemy.id);
  assert(battleArmy(game).every(unit => unit.manualAttack && unit.target === enemy));
});
