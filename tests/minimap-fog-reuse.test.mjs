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

test('密集友軍省略被完全覆蓋的視野，移出、死亡和敵軍不會留下舊視野',()=>{
  const drawn=[];
  const ctx={fillRect(){drawn.length=0},beginPath(){},ellipse(...args){drawn.push(args)},fill(){}};
  const ui=Object.create(UI.prototype);
  ui.minimapFog={width:456,height:318,getContext:()=>ctx};
  const unit=(x,y,r)=>({alive:true,team:'player',x,y,r});
  const scout=unit(8,8,3),tower=unit(8,8,7);
  const g={world:{size:50},units:[scout,...Array.from({length:100},()=>unit(8,8,4))],
    buildings:[tower],sightRadius:e=>e.r};
  const draw=()=>ui.minimapSightLayer(g,456,318);
  draw();assert.equal(drawn.length,1);
  scout.y=25;draw();assert.equal(drawn.length,2);
  assert.equal(drawn[0][1],159);
  tower.alive=false;draw();assert.equal(drawn.length,101);
  tower.alive=true;tower.team='enemy';draw();assert.equal(drawn.length,101);
  g.units.length=1;draw();assert.equal(drawn.length,1);
  assert.equal(drawn[0][1],159);
});

test('小地圖分散視野直接畫，接近或建築視距涵蓋中心時恢復覆蓋判定',()=>{
  const ui=Object.create(UI.prototype);
  const shapes=[20,10,12,6, 20,17,12,6, 33,10,12,6];
  assert.equal(ui.minimapNeedsPruning(shapes,0,12),false);
  shapes[7]=8;
  assert.equal(ui.minimapNeedsPruning(shapes,0,12),true);
  shapes[7]=6;
  shapes[8]=32;
  assert.equal(ui.minimapNeedsPruning(shapes,0,12),true);
  assert.equal(ui.minimapNeedsPruning(shapes,4,12),false);
});
