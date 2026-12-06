import test from 'node:test';import assert from 'node:assert/strict';globalThis.document={documentElement:{dataset:{}},dispatchEvent(){}};
globalThis.window ??= { innerWidth: 1440, innerHeight: 900 };
const{Game}=await import('../js/game.js');const{updateRescue,createRescue,sendRescue}=await import('../js/expeditions.js');const fresh=()=>{const g=new Game();g.newRun(42,{civ:'CHN'});g.start();return g;};
test('救援點可達、穩定且不消耗RNG',()=>{const g=fresh(),rng=g.rng.state,p=createRescue(g);assert.ok(p);assert.deepEqual(createRescue(g),p);assert.equal(g.rng.state,rng);assert.ok(Math.hypot(p.x-g.world.base.x,p.y-g.world.base.y)>=11);});
test('抵達才獲得兩名工人且不能重複領取',()=>{const g=fresh();updateRescue(g);const n=g.units.length;assert.equal(g.expedition.rescued,0);g.hero.x=g.expedition.x;g.hero.y=g.expedition.y;updateRescue(g);assert.equal(g.units.length,n+2);assert.equal(g.expedition.rescued,2);updateRescue(g);assert.equal(g.units.length,n+2);});
test('人口滿時保留救援，空出名額後接續',()=>{const g=fresh();updateRescue(g);g.hero.x=g.expedition.x;g.hero.y=g.expedition.y;const native=g.hasPopulationRoom.bind(g);g.hasPopulationRoom=()=>false;updateRescue(g);assert.equal(g.expedition.rescued,0);g.hasPopulationRoom=native;updateRescue(g);assert.equal(g.expedition.rescued,2);});
test('暫停與存讀檔維持進度，新局重設',()=>{const g=fresh();updateRescue(g);g.paused=true;const p={...g.expedition};g.update(2);assert.deepEqual(g.expedition,p);const h=new Game();h.restore(JSON.parse(JSON.stringify(g.snapshot())));assert.deepEqual(h.expedition,p);assert.equal(h.rng.state>>>0,g.rng.state>>>0);h.newRun(42,{civ:'CHN'});assert.equal(h.expedition,null);});
test('出征使用原生移動，暫停與完成狀態拒絕下令',()=>{const g=fresh();updateRescue(g);assert.equal(sendRescue(g),true);assert.equal(g.selection[0],g.hero);assert.equal(g.hero.state,'move');g.paused=true;assert.equal(sendRescue(g),false);g.paused=false;g.expedition.rescued=2;assert.equal(sendRescue(g),false);});

test('只剩一個人口時分批救援，讀檔後不重複第一名',()=>{const g=fresh();updateRescue(g);g.hero.x=g.expedition.x;g.hero.y=g.expedition.y;Object.defineProperty(g,'economicPopCap',{get:()=>9});updateRescue(g);assert.equal(g.expedition.rescued,1);const h=new Game();h.restore(JSON.parse(JSON.stringify(g.snapshot())));const count=h.units.length;updateRescue(h);assert.equal(h.expedition.rescued,2);assert.equal(h.units.length,count+1);});

test('分批救援後地圖標記顯示實際剩餘人數，完成後移除標記', async () => {
  const { drawRescue } = await import('../js/expeditions.js');
  const game = fresh();
  updateRescue(game);
  const labels = [];
  const context = new Proxy({fillText: text => labels.push(text)}, {
    get: (target, property) => target[property] ?? (() => {})
  });
  const draw = () => drawRescue(context, game, (x, y) => ({ x, y }));
  let cap = 9;
  Object.defineProperty(game, 'economicPopCap', { get: () => cap });
  draw();

  game.hero.x = game.expedition.x;
  game.hero.y = game.expedition.y;
  updateRescue(game);
  assert.equal(game.expedition.rescued, 1);
  draw();

  cap = 10;
  updateRescue(game);
  assert.equal(game.expedition.rescued, 2);
  draw();
  assert.deepEqual(labels, ['+2', '+1']);
});
