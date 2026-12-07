import test from 'node:test';import assert from 'node:assert/strict';
globalThis.document={documentElement:{dataset:{}},dispatchEvent(){}};
const{Game}=await import('../js/game.js');const{productionStatus,trainArmy}=await import('../js/stewards.js');
function setup(){const g=new Game();g.newRun(42,{civ:'CHN'});g.resources={food:1000,wood:1000,gold:1000,stone:1000};const b=g.buildings.find(b=>b.type==='barracks');g.stewards.military[b.id]={enabled:true,units:['militia'],queue:1,targets:{militia:{count:200,priority:1}}};return{g,b};}
test('生產狀態遵守預算與手動優先，不改支出或規則 / status reflects reserves and manual priority without changing spending rules',()=>{const{g,b}=setup();g.stewards.reserve=[1000,0,0,0];assert.equal(productionStatus(g,b),'budget');trainArmy(g);assert.equal(b.queue.length,0);g.trainUnit(b,'militia');assert.equal(b.queue.length,1);assert.equal(productionStatus(g,b),'manual');});
test('解除預留後按原生流程續產，佇列上限如實顯示 / production resumes after releasing reserves and reports queue limit',()=>{const{g,b}=setup();g.stewards.reserve=[1000,0,0,0];assert.equal(productionStatus(g,b),'budget');g.stewards.reserve=[0,0,0,0];assert.equal(productionStatus(g,b),'ready');trainArmy(g);assert.equal(b.queue.length,1);assert.equal(productionStatus(g,b),'queue');});
test('目標數包含其他建築佇列，不能誤報可生產 / targets include other producer queues',()=>{const{g,b}=setup();g.stewards.military[b.id].targets.militia.count=1;for(const u of g.units)if(u.type==='militia')u.alive=false;const other=g.addBuilding('barracks',18,18,true);other.queue=[{type:'militia',remaining:10,total:10}];assert.equal(productionStatus(g,b),'target');trainArmy(g);assert.equal(b.queue.length,0);});
test('停用、施工及人口阻塞可區分，解除人口後恢復 / distinguish disabled construction and population gates',()=>{const{g,b}=setup();g.autoMilitary=false;assert.equal(productionStatus(g,b),'off');g.autoMilitary=true;b.construction=.5;assert.equal(productionStatus(g,b),'unavailable');b.construction=1;const cap=g.effects.militaryPopCap;g.effects.militaryPopCap=1;assert.equal(productionStatus(g,b),'population');g.effects.militaryPopCap=cap;assert.equal(productionStatus(g,b),'ready');});
test('讀取狀態不改存檔、時間或RNG；讀檔後一致 / status reads preserve snapshot time and RNG and survive save/load',()=>{const{g,b}=setup();const before=g.snapshot();for(let i=0;i<100;i++)productionStatus(g,b);const after=g.snapshot();delete before.savedAt;delete after.savedAt;assert.deepEqual(after,before);const h=new Game();h.restore(JSON.parse(JSON.stringify(before)));assert.equal(productionStatus(h,h.buildings.find(x=>x.id===b.id)),productionStatus(g,b));});

test('軍事總管摘要保留真正卡住的預算或待補人口', () => {
  const {g,b}=setup();
  const starting={...g.resources};
  g.stewards.reserve=[1000,0,0,0];
  trainArmy(g);
  assert.equal(g.stewards.status,'budget');
  assert.equal(b.queue.length,0);
  assert.deepEqual(g.resources,starting);

  g.stewards.reserve=[0,0,0,0];
  g.stewards.military[b.id].units=['guard'];
  g.effects.militaryPopCap=g.militaryPopulation+1;
  trainArmy(g);
  assert.equal(g.stewards.status,'population');
  assert.equal(b.queue.length,0);

  g.effects.militaryPopCap+=1;
  trainArmy(g);
  assert.equal(g.stewards.status,'training');
  assert.equal(b.queue[0].type,'guard');
});
