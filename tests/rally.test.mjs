import test from 'node:test';import assert from 'node:assert/strict';globalThis.document={documentElement:{dataset:{}},dispatchEvent(){}};const {Game}=await import('../js/game.js');
function arena(){const g=new Game();g.units=[];g.buildings=[];g.world={size:50,resources:[],props:[],tile:()=>({terrain:'grass'})};g.toast=()=>{};g.addParticles=()=>{};g.resources={food:1e5,wood:1e5,gold:1e5,stone:1e5};return g;}
test('B1-RALLY-01 only complete allied production buildings accept finite legal rally',()=>{const g=arena(),b=g.addBuilding('barracks',10,10,true),house=g.addBuilding('house',2,2,true);assert.ok(g.setRally(b,20,20));assert.ok(!g.setRally(house,20,20));assert.ok(!g.setRally(b,NaN,20));assert.ok(!g.setRally(b,11,11));assert.deepEqual(b.rally,{x:20,y:20});b.team='enemy';assert.ok(!g.setRally(b,25,25));});
test('trained soldier uses rally; old villagers retain automatic wood order without rally',()=>{const g=arena(),b=g.addBuilding('barracks',10,10,true);g.setRally(b,20,20);b.queue=[{type:'militia',remaining:0,total:1}];g.updateBuildings(.05);assert.equal(g.stats.trained,1);assert.equal(b.queue.length,0);assert.deepEqual(g.units[0].targetPos,{x:20,y:20});assert.equal(g.units[0].state,'move');});
test('trained unit exits on the rally-facing side instead of first walking away',()=>{const g=arena(),b=g.addBuilding('barracks',20,20,true);g.setRally(b,10,21);b.queue=[{type:'militia',remaining:0,total:1}];g.updateBuildings(.05);const u=g.units[0],centerX=b.x+b.w/2;assert.ok(u.x<centerX,`spawn ${u.x} should face west rally from ${centerX}`);assert.deepEqual(u.targetPos,{x:10,y:21});});
test('villager resource rally gathers; depleted resource falls back to move; clear preserves legacy behavior',()=>{const g=arena(),b=g.addBuilding('core',10,10,true),node={id:900,x:20,y:20,alive:true,amount:100,resource:'wood',kind:'oak'};g.world.resources=[node];g.setRally(b,20,20,node);const u=g.spawnUnit('villager',18,18);assert.ok(g.applyRally(b,u));assert.equal(u.gatherTarget,node);node.alive=false;g.applyRally(b,u);assert.equal(u.state,'move');g.setSelection([b]);g.command('rally:clear');assert.equal(b.rally,null);assert.equal(g.applyRally(b,u),false);});
test('full spawn region keeps paid queue item and training statistics until spawn succeeds',()=>{const g=arena(),b=g.addBuilding('barracks',10,10,true);b.queue=[{type:'militia',remaining:0,total:1}];const spawn=g.spawnUnit.bind(g);g.spawnUnit=()=>null;g.updateBuildings(.05);assert.equal(b.queue.length,1);assert.equal(b.queue[0].remaining,0);assert.equal(g.stats.trained,0);g.spawnUnit=spawn;g.updateBuildings(.05);assert.equal(b.queue.length,0);assert.equal(g.stats.trained,1);});
test('rally survives real Game snapshot/restore and older saves without a rally remain valid',()=>{const g=new Game();g.newRun(3215474622,{civ:'TEU',biome:'steppe'});const b=g.buildings.find(b=>b.type==='barracks');assert.ok(g.setRally(b,32,32));const s=g.snapshot(),h=new Game();h.restore(s);assert.deepEqual(h.buildings.find(x=>x.id===b.id).rally,b.rally);delete s.buildings.find(x=>x.id===b.id).rally;h.restore(s);assert.equal(h.buildings.find(x=>x.id===b.id).rally,null);});

test('unreachable rally is reported without crossing water or dropping orders silently',()=>{const g=arena();g.world.tile=(x,y)=>({terrain:x>=14&&x<16?'water':'grass'});const b=g.addBuilding('barracks',8,10,true);assert.ok(g.setRally(b,25,12));b.queue=[{type:'militia',remaining:0,total:1}];g.updateBuildings(.05);const u=g.units[0];for(let i=0;i<100&&!u.orderFailure;i++){g.time+=.05;g.updateUnits(.05);}assert.equal(u.orderFailure,'unreachable');assert.equal(u.state,'idle');assert.ok(u.x<14);});

test('rally clear does not consume a training shortcut or hide an existing market entry',async()=>{const {UI}=await import('../js/ui.js');const g=arena();g.effects.marketHiresAny=true;const b=g.addBuilding('market',10,10,true);g.setSelection([b]);const before=UI.prototype.getCommands.call({},g).slice(0,6).map(c=>c.id);g.setRally(b,25,25);const after=UI.prototype.getCommands.call({},g).slice(0,6).map(c=>c.id);assert.deepEqual(after,before);assert.ok(before.some(c=>c.startsWith('train:')));assert.ok(!after.includes('rally:clear'));});

test('移動既有旗標不重建訓練按鈕，設旗與清除仍刷新提示', async () => {
  const { UI } = await import('../js/ui.js');
  const g = arena();
  const b = g.addBuilding('barracks', 10, 10, true);
  g.setSelection([b]);
  const signature = () => UI.prototype.commandSignature(g);
  let changes = 0;
  g.hook("selectionChanged", () => changes++);
  const empty = signature();
  g.setRally(b, 20, 20);
  const flagged = signature();
  assert.notEqual(flagged, empty);
  g.setRally(b, 24, 21);
  assert.deepEqual(b.rally, {x:24, y:21});
  assert.equal(signature(), flagged);
  assert.equal(changes, 1);
  g.command('rally:clear');
  assert.equal(signature(), empty);
  assert.equal(changes, 2);
});
