import assert from 'node:assert/strict';
import test from 'node:test';
globalThis.document ??= {documentElement:{dataset:{}},dispatchEvent(){}};
globalThis.window ??= {innerWidth:1440,innerHeight:900};
const {Game}=await import(process.env.GAME_SOURCE||'../../../js/game.js');
const dt=1/60;
function scenario(){
  const game=new Game();
  game.newRun(42,{civ:'FRK',biome:'steppe'});
  game.start();
  const target=game.hero;
  const source=game.spawnUnit('archer',target.x+4,target.y,'enemy');
  return {game,target,source};
}
function load(game,edit=()=>{}){
  const snapshot=JSON.parse(JSON.stringify(game.snapshot()));
  edit(snapshot);
  const loaded=new Game();
  assert.ok(loaded.restore(snapshot));
  return loaded;
}
function projectile(f,target=f.target){f.game.spawnProjectile(f.source.x,f.source.y,target,18,'enemy',1,f.source);}
function zone(f,extra={}){
  const row={x:f.target.x,y:f.target.y,r:.25,delay:.6,damage:22,source:f.source,kind:'boss',elapsed:.2,done:false,...extra};
  f.game.zones.push(row);return row;
}
function advance(game,method,n){for(let i=0;i<n;i++){game.time+=dt;game[method](dt);}}
test('飛行進度與剩餘命中時序保留',()=>{
  const f=scenario();projectile(f);advance(f.game,'updateProjectiles',10);
  const saved=load(f.game);
  assert.equal(saved.projectiles.length,1);
  assert.equal(saved.projectiles[0].x,f.game.projectiles[0].x);
  for(let i=0;i<50;i++){
    advance(f.game,'updateProjectiles',1);advance(saved,'updateProjectiles',1);
    assert.equal(saved.hero.hp,f.target.hp);
  }
});
test('攻擊署名接到讀回的射手',()=>{
  const f=scenario();projectile(f);const saved=load(f.game);
  const expected=saved.units.find(u=>u.id===f.source.id);
  const hit=[];const apply=saved.applyDamage;
  saved.applyDamage=function(...args){hit.push(args[2]);return apply.call(this,...args);};
  advance(saved,'updateProjectiles',60);
  assert.deepEqual(hit,[expected]);
});
test('投射物可命中讀回的建築',()=>{
  const f=scenario(),core=f.game.getTownCenter();projectile(f,core);
  const saved=load(f.game);assert.equal(saved.projectiles[0].target,saved.getTownCenter());
  advance(saved,'updateProjectiles',100);
  assert.ok(saved.getTownCenter().hp<core.hp);
});
test('已失去的目標不會變成幽靈投射物',()=>{
  const f=scenario();projectile(f);
  const saved=load(f.game,s=>{s.units=s.units.filter(u=>u.id!==f.target.id);});
  assert.equal(saved.projectiles.length,0);
});
test('已死亡的射手不會讓有效飛行物憑空消失',()=>{
  const f=scenario();projectile(f);f.source.alive=false;
  const saved=load(f.game);advance(saved,'updateProjectiles',60);
  assert.ok(saved.hero.hp<f.target.hp);
});
test('危險區預警保留剩餘期限，結算時點與傷害相同',()=>{
  const f=scenario();zone(f);
  const saved=load(f.game);assert.equal(saved.zones?.[0]?.elapsed,.2);
  for(let i=0;i<60;i++){
    advance(f.game,'updateZones',1);advance(saved,'updateZones',1);
    assert.equal(saved.hero.hp,f.target.hp);
  }
});
test('已結算區域保持警示尾段且不再扣血',()=>{
  const f=scenario();zone(f,{done:true,elapsed:.7});
  const saved=load(f.game);assert.equal(saved.zones?.[0]?.done,true);
  advance(saved,'updateZones',20);
  assert.equal(saved.hero.hp,f.target.hp);
});
test('煙霧保留剩餘時間、射程效果與消散',()=>{
  const f=scenario(),range=f.game.unitRange(f.source);zone(f,{x:f.source.x,y:f.source.y,kind:'smoke',persist:true,duration:10,elapsed:9.5,damage:0});
  const saved=load(f.game);
  const archer=saved.units.find(u=>u.id===f.source.id);
  assert.ok(saved.unitRange(archer)<range);
  advance(saved,'updateZones',32);
  assert.equal(saved.unitRange(archer),range);
});
test('不含新增欄位的舊檔仍可續玩',()=>{
  const f=scenario(),saved=load(f.game,s=>{delete s.projectiles;delete s.zones;});
  assert.equal(saved.seed,42);assert.equal(saved.hero.id,f.target.id);
  assert.equal(saved.projectiles.length+saved.zones.length,0);
});
test('畸形暫態紀錄不會覆蓋合法的有效攻擊',()=>{
  const f=scenario();projectile(f);zone(f);
  const saved=load(f.game,s=>{
    s.projectiles??=[];s.zones??=[];
    s.projectiles.push({x:0,y:0,speed:-1,damage:9999,target:{kind:'unit',id:f.target.id},alive:true});
    s.zones.push({x:0,y:0,r:-1,delay:0,damage:9999,elapsed:0});
  });
  assert.equal(saved.projectiles.length,1);assert.equal(saved.zones.length,1);
});
