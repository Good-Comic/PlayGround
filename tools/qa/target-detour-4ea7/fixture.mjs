export function setup(game) {
  game.newRun(42, { civ: 'FRK', biome: 'steppe' });
  game.start();
  game.units = [];
  game.buildings = [];
  game.hero = null;
  game.crowd = null;
  game.time = 0;
  let start;
  for (let y = 3; y < game.world.size - 4 && !start; y++) {
    for (let x = 3; x < game.world.size - 8; x++) {
      let open = true;
      for (let dy = -2; dy <= 2; dy += .5) for (let dx = -1; dx <= 6; dx += .5) {
        if (!game.isWalkable(x + dx, y + dy)) open = false;
      }
      if (open) { start = {x,y}; break; }
    }
  }
  if (!start) throw Error('缺少可通行地形');
  const {x,y} = start;
  const actor = game.spawnUnit('militia', x, y, 'player');
  const allies = [-.25,.25].map(dy => game.spawnUnit('archer', x+.435, y+dy, 'player'));
  const target = game.addBuilding('house', x+4, y-1, true);
  target.team = 'enemy';
  return {game, actor, allies, target};
}

export function clickPoint(game, entity) {
  const center = game.screenPos(entity.x + (entity.w || 0)/2, entity.y + (entity.h || 0)/2);
  for(let dy=-48;dy<=18;dy+=3) for(let dx=-30;dx<=30;dx+=3) {
    const point = {x:center.x+dx,y:center.y+dy};
    if(game.pickAt(point.x,point.y)===entity)return point;
  }
  throw Error('目標沒有原生選取點');
}

function segmentDistance(a,b,p) {
  const dx=b.x-a.x,dy=b.y-a.y,length=dx*dx+dy*dy;
  const t=length?Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/length)):0;
  return Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy);
}

export function run({game,actor,allies,target}, frames=600) {
  const accepted=[actor,...allies].every(u=>u.manualAttack&&u.target===target);
  const result={accepted,hits:[],firstInRange:null,staticIllegal:0,bodyCrossings:0,replans:0,maxSearches:0,rngStart:game.rng.state};
  const damage=game.applyDamage;
  game.applyDamage=function(t,amount,source,...rest){
    const before=t.hp, value=damage.call(this,t,amount,source,...rest);
    if(t===target&&source===actor&&t.hp<before)result.hits.push({time:game.time,loss:before-t.hp});
    return value;
  };
  const step=game.stepToward;
  game.stepToward=function(u,...args){
    const from={x:u.x,y:u.y},prev=u._nav?.points;
    const value=step.call(this,u,...args);
    if(u!==actor||!(u._avoidCrowdUntil>game.time)||u._nav?.status!=='ready'||prev===u._nav.points)return value;
    result.replans++;
    let a=from;
    for(const b of u._nav.points){
      if(!game.segmentWalkable(a,b,u))result.staticIllegal++;
      if(allies.some(v=>segmentDistance(a,b,v)<u.typeDef.radius+v.typeDef.radius-.015-1e-9))result.bodyCrossings++;
      a=b;
    }
    return value;
  };
  for(let i=0;i<frames;i++){
    game.time+=1/60;
    const before=game.navigationStats?.totalSearches||0;
    game.updateUnits(1/60);
    game.updateProjectiles(1/60);
    result.maxSearches=Math.max(result.maxSearches,(game.navigationStats?.totalSearches||0)-before);
    if(result.firstInRange===null&&game.distanceTo(actor,target)<=game.unitRange(actor)-.1)result.firstInRange=game.time;
  }
  result.rngEnd=game.rng.state;
  result.targetHP=target.hp;
  return result;
}
