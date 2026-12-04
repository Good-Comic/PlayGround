import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { setup, clickPoint } from '../target-detour-4ea7/fixture.mjs';
globalThis.document ??= {documentElement:{dataset:{}},dispatchEvent(){}};
globalThis.window ??= {innerWidth:1440,innerHeight:900};
const {Game: Before}=await import(process.env.DETOUR_BASELINE);
const {Game: After}=await import('../../../js/game.js');

function measure(Game, count) {
  const {game, actor, allies, target} = setup(new Game());
  for (let y=2; y<game.world.size-2 && game.units.length<count; y+=.75) {
    for (let x=2; x<game.world.size-2 && game.units.length<count; x+=.75) {
      if (!game.isWalkable(x,y,actor) || game.units.some(u=>Math.hypot(u.x-x,u.y-y)<.73)) continue;
      game.spawnUnit(game.units.length%3===0?'archer':'militia',x,y,'player');
    }
  }
  assert.equal(game.units.length,count);
  game.setSelection([...game.units]);
  const point=clickPoint(game,target);
  game.issueCommand(point.x,point.y);
  assert.equal(game.units.filter(u=>u.manualAttack && u.target===target).length,count);
  const timing=[], damage=[], sources=new Set();
  const apply=game.applyDamage;
  game.applyDamage=function(t,amount,source,...args) {
    const hp=t.hp, result=apply.call(this,t,amount,source,...args);
    if(t===target&&t.hp<hp){ damage.push(hp-Math.max(0,t.hp));sources.add(source.id); }
    return result;
  };
  let maxSearches=0, searches=0, maxQueue=0, minimumLive=count;
  for(let frame=0;frame<720;frame++) {
    game.time+=1/60;
    const start=performance.now();
    game.updateUnits(1/60);
    game.updateProjectiles(1/60);
    timing.push(performance.now()-start);
    maxSearches=Math.max(maxSearches,game.navigationStats.searches);
    searches+=game.navigationStats.searches;
    maxQueue=Math.max(maxQueue,game.navigationQueue.length);
    minimumLive=Math.min(minimumLive,game.units.filter(u=>u.alive).length);
  }
  assert.ok(damage.length>0 && searches>0);
  assert.ok(maxSearches<=2);
  assert.equal(minimumLive,count);
  const p=q=>timing.toSorted((a,b)=>a-b)[Math.ceil(timing.length*q)-1];
  const snapshot=game.snapshot();delete snapshot.savedAt;
  return {count,firstActor:actor.id,allyIds:allies.map(u=>u.id),endTime:game.time,damage:damage.reduce((a,b)=>a+b,0),damageEvents:damage.length,contributors:sources.size,searches,maxSearches,maxQueue,minimumLive,p50:p(.5),p95:p(.95),digest:createHash('sha256').update(JSON.stringify(snapshot)).digest('hex')};
}
for(const count of [100,200]){
  const pairs=[];
  for(let sample=0; sample<3;sample++){
    const pair={};
    const versions=sample%2?[['after',After],['before',Before]]:[['before',Before],['after',After]];
    for(const [name,Game]of versions)pair[name]=measure(Game,count);
    pairs.push(pair);
  }
  for(const name of ['before','after'])assert.equal(new Set(pairs.map(pair=>pair[name].digest)).size,1);
  console.log(JSON.stringify({scope:'12 秒 Node 受控命令。只量測單位與投射物，不含渲染迷霧或 DOM',count,pairs}));
}
