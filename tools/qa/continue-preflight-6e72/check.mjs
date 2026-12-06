import assert from 'node:assert/strict';
const {hasSavedRun,loadRun}=await import(process.env.SAVE_MODULE||'../../../js/save.js');
const key='riftwatch.playtest.v227.run.v1';
let raw, calls=0;
globalThis.localStorage={getItem:k=>k===key?raw:null};
const game={restore(){calls++;return true;}};
const header={version:1,seed:0,civId:'FRK',biomeId:'steppe'};
const cases=[
 ['種子 0',header,true],
 ['最大種子',{...header,seed:0xffffffff},true],
 ['含建築佇列的存檔',{...header,units:[{type:'militia'}],buildings:[{queue:[{type:'militia'}]}]},true],
 ['未知文明',{...header,civId:'unknown'},false],
 ['未知地形',{...header,biomeId:'unknown'},false],
 ['不支援的版本',{...header,version:2},false],
 ['不合法的種子',{...header,seed:-1},false],
 ['損壞的單位表',{...header,units:{bad:true}},false],
 ['無效的建築佇列',{...header,buildings:[{queue:'invalid'}]},false],
 ['恩賜階段缺少候選',{...header,phase:'boon'},false],
 ['恩賜階段有已領候選',{...header,phase:'boon',boons:['butcher'],boonChoices:['butcher']},false],
 ['恩賜階段候選合法',{...header,phase:'boon',boonChoices:['butcher']},true],
 ['繼承恩賜列表損壞',{...header,inheritedBoons:{}},false],
 ['畸形 JSON','{',false],
];
const results=cases.map(([name,data,valid])=>{
  raw=typeof data==='string'?data:JSON.stringify(data);
  calls=0;
  const visible=hasSavedRun(), loaded=loadRun(game);
  return {name,valid,visible,loaded,restored:calls,unchanged:raw===(typeof data==='string'?data:JSON.stringify(data))};
});
console.log(JSON.stringify(results,null,2));
for(const r of results){
  assert.equal(r.visible,r.valid,r.name);
  assert.equal(r.loaded,r.valid,r.name);
  assert.equal(r.restored,r.valid?1:0,r.name);
  assert.ok(r.unchanged);
}
