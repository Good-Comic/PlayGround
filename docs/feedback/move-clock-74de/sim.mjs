import '../../../tools/qa/ram-pick-065e2912/node-dom-fixture.mjs';
import { Game } from '../../../js/game.js';
import { seedFromString } from '../../../js/utils.js';
import { setup } from '../../../tools/qa/tiered_protocol.js';
import assert from 'node:assert/strict';

Object.assign(window,{innerWidth:1600,innerHeight:1100,devicePixelRatio:1});
globalThis.window=Object.assign(globalThis,window);
globalThis.PerformanceObserver={supportedEntryTypes:[]};
const game=new Game();
globalThis.ageOfAsh={game,renderer:{},seedFromString};
setup(250,'mixed');
const u=game.units[0],workers=game.units.filter(o=>o.type==='villager');
game.setSelection([u]);
const p=game.screenPos(2,43);
game.issueCommand(p.x,p.y);
const goal={...u.targetPos};
let arrival=null;
const moved=new Set();
for(let i=1;i<=300;i++){
  game.update(.05);
  for(const v of game.units){
    const o=audit.origins.get(v.id);
    if(o && Math.hypot(o.x-v.x,o.y-v.y)>.15)moved.add(v.id);
  }
  if(u.state==='idle' && !arrival)arrival={time:game.time,x:u.x,y:u.y,distance:Math.hypot(u.x-2,u.y-43)};
  if([60,100,140,160,180,300].includes(i)) console.log(JSON.stringify({goal,time:game.time,arrival,state:u.state,x:u.x,y:u.y,moved:moved.size,workersMoved:workers.filter(v=>moved.has(v.id)).length,carrying:workers.filter(v=>v.carry>0).length,unloads:tier.deposits}));
}
assert.equal(workers.length,40);
