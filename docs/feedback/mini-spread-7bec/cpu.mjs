// 隔離運算與呼叫開銷，畫布操作不實際繪圖。每回合視野移動，避免命中靜止快取。
import '../../../tools/qa/ram-pick-065e2912/node-dom-fixture.mjs';
import {UI} from '../../../js/ui.js';
import {pruneVisionCircles} from '../../../js/vision-mask.js';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const src=execFileSync('git',['show','976f2ac31d7c1fb7ee37b5f55ec336d8c6723819:js/ui.js'],{encoding:'utf8'});
const old=Function('pruneVisionCircles','return ({'+src.slice(src.indexOf('  minimapSightLayer('),src.indexOf('  drawMinimap('))+'}).minimapSightLayer')(pruneVisionCircles);
function trial(method,spacing) {
  const ui=Object.create(UI.prototype);
  let draws=0;
  const ctx={fillRect(){},beginPath(){},ellipse(){draws++},fill(){}};
  ui.minimapFog={width:456,height:318,getContext:()=>ctx};
  const units=Array.from({length:13},(_,i)=>({alive:true,team:'player',x:4+i%5*spacing,y:4+Math.floor(i/5)*spacing}));
  const game={units,buildings:[],world:{size:50},sightRadius:()=>6};
  return ()=>{
    draws=0;
    const start=performance.now();
    for(let i=0;i<500;i++){
      units[0].x=4+(i%2)*.01;
      method.call(ui,game,456,318);
    }
    return [(performance.now()-start)*2,draws];
  };
}
console.log(process.version);
for(const spacing of [10,3]){
  const a=trial(old,spacing),b=trial(UI.prototype.minimapSightLayer,spacing);
  const rows=[];
  for(let i=0;i<23;i++){
    const [x,y]=i%2?[b(),a()].reverse():[a(),b()];
    assert.equal(x[1],y[1]);
    if(i>=3)rows.push([x[0],y[0]]);
  }
  console.log(JSON.stringify({spacing,rows,medianUs:[0,1].map(j=>{
    const s=rows.map(r=>r[j]).sort((a,b)=>a-b);
    return (s[9]+s[10])/2;
  })}));
}
