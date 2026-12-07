import test from 'node:test';import assert from 'node:assert/strict';globalThis.document={documentElement:{dataset:{}},dispatchEvent(){}};
const{Game}=await import('../js/game.js');const{updateRescue}=await import('../js/expeditions.js');const{updateWorkshop,buyWorkshop,sendWorkshop}=await import('../js/workshop-expedition.js');
const fresh=()=>{const g=new Game();g.newRun(42,{civ:'CHN'});g.start();updateRescue(g);updateWorkshop(g);return g;};const arrive=g=>{g.hero.x=g.workshop.x;g.hero.y=g.workshop.y;};
test('獨立可達工坊不消耗RNG、不覆蓋救援',()=>{const g=fresh(),rng=g.rng.state;assert.ok(g.workshop);assert.ok(Math.hypot(g.workshop.x-g.expedition.x,g.workshop.y-g.expedition.y)>=6);updateWorkshop(g);assert.equal(g.rng.state,rng);assert.equal(sendWorkshop(g),true);});
test('抵達才可花80木借用一次30秒單位',()=>{for(const type of['ram','mangonel']){const g=fresh();assert.equal(buyWorkshop(g,type),false);arrive(g);const wood=g.resources.wood;assert.equal(buyWorkshop(g,type),true);const u=g.units.find(u=>u.id===g.workshop.unitId);assert.equal(u.expireIn,30);assert.equal(u.type,type);assert.equal(g.resources.wood,wood-80);assert.equal(buyWorkshop(g,type),false);}});
test('資源、人口、暫停、選卡、放置狀態不扣款',()=>{for(const mode of['wood','pop','pause','boon','placement']){const g=fresh();arrive(g);if(mode==='wood')g.resources.wood=79;if(mode==='pop')g.hasPopulationRoom=()=>false;if(mode==='pause')g.paused=true;if(mode==='boon')g.phase='boon';if(mode==='placement')g.placement={type:'house'};const wood=g.resources.wood;assert.equal(buyWorkshop(g,'mangonel'),false);assert.equal(g.resources.wood,wood);assert.equal(g.workshop.used,false);}});
test('存讀檔保留一次性、剩餘時間，原生到期離隊',()=>{const g=fresh();arrive(g);buyWorkshop(g,'mangonel');const u=g.units.find(u=>u.id===g.workshop.unitId);u.expireIn=12;const h=new Game();h.restore(JSON.parse(JSON.stringify(g.snapshot())));const v=h.units.find(u=>u.id===h.workshop.unitId);assert.equal(v.expireIn,12);assert.equal(h.workshop.used,true);h.paused=true;h.update(1);assert.equal(v.expireIn,12);for(let i=0;i<121;i++)h.updateUnits(.1);assert.equal(v.alive,false);assert.equal(h.workshop.used,true);});

test('試用投石車使用原生彈道造成傷害',()=>{const g=fresh();arrive(g);buyWorkshop(g,'mangonel');const u=g.units.find(u=>u.id===g.workshop.unitId),e=g.spawnUnit('militia',u.x+3,u.y,'enemy');let hits=0;const native=g.applyDamage.bind(g);g.applyDamage=(target,amount,source,kind)=>{if(source===u)hits++;return native(target,amount,source,kind)};u.target=e;u.state='attack';u.cooldown=0;for(let i=0;i<80&&!hits;i++){g.updateUnits(.05);g.updateProjectiles(.05)}assert.ok(hits>0);});

test('借用後由英雄直控轉為操控攻城單位，取消舊落點',()=>{const g=fresh();arrive(g);g.toggleHeroControl();g.orderMode='attackMove';assert.equal(buyWorkshop(g,'ram'),true);assert.equal(g.heroControl,false);assert.equal(g.orderMode,null);assert.equal(g.selection[0].id,g.workshop.unitId);});

test('工坊落點被堵時說明原因，讓出部署空間才扣款', () => {
  const game = fresh();
  arrive(game);
  const messages = [];
  game.hook('toast', message => messages.push(message));
  const startWood = game.resources.wood;
  const originalWalkable = game.isWalkable;
  game.isWalkable = () => false;
  assert.equal(buyWorkshop(game, 'ram'), false);
  assert.equal(game.resources.wood, startWood);
  assert.equal(game.workshop.used, false);
  assert(messages.some(message => /部署|deploy|配置/.test(message)));

  game.isWalkable = originalWalkable;
  assert.equal(buyWorkshop(game, 'ram'), true);
  assert.equal(game.resources.wood, startWood - 80);
});
