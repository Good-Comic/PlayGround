import test from 'node:test';
import assert from 'node:assert/strict';
import '../tools/qa/ram-pick-065e2912/node-dom-fixture.mjs';
import {UI} from '../js/ui.js';

test('小地圖只重用完全相同的視野，失敗後依實際狀態重繪',()=>{
  const ui=Object.create(UI.prototype);
  let resets=0, redraws=0, fails=false;
  const ctx={fillRect(){redraws++},beginPath(){},ellipse(){if(fails)throw Error('受控失敗')},fill(){}};
  const layer={getContext:()=>ctx};
  for(const key of ['width','height'])Object.defineProperty(layer,key,{
    get(){return this['_'+key]},set(v){resets++;this['_'+key]=v}
  });
  ui.minimapFog=layer;
  const unit={alive:true,team:'player',x:4,y:5};
  const building={...unit,w:2,h:3};
  const g={units:[unit],buildings:[building],world:{size:50},radius:6,sightRadius(){return this.radius}};
  const draw=()=>ui.minimapSightLayer(g,456,318);
  assert.equal(draw(),layer);
  unit.hp=40;draw();assert.equal(redraws,1);
  for(const change of [()=>unit.x+=1e-8,()=>building.w++,()=>g.radius*=.8,
    ()=>unit.alive=false,()=>building.team='enemy',()=>unit.alive=true,()=>g.world.size++]){
    const n=redraws;change();draw();draw();assert.equal(redraws,n+1);
  }
  assert.equal(resets,2);
  ui.minimapSightLayer(g,457,318);
  assert.equal(resets,3);
  draw();fails=true;unit.x++;assert.throws(draw,/受控失敗/);
  const n=redraws;fails=false;unit.x--;draw();assert.equal(redraws,n+1);
});
