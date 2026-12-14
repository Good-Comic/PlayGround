import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
globalThis.document = { documentElement:{dataset:{}}, dispatchEvent(){} };
globalThis.window = {innerWidth:1440,innerHeight:900};
const { Game } = await import('../../../js/game.js');
function load(name) {
  return JSON.parse(gunzipSync(readFileSync(new URL(name,import.meta.url))));
}
function resume(snapshot) {
  const g = new Game();
  g.restore(structuredClone(snapshot));
  g.inMenu = false;
  return g;
}
const old = load('before.gz');
const save = load('after.gz');
const live = resume(save);
const legacy = resume(old);
assert.equal(legacy.projectiles.length,0);
assert.equal(live.projectiles.length,3);
assert.equal(live.units.filter(u=>u.alive&&u._nav).length,16);
const control = resume(live.snapshot());
const cases = {
  '缺少採集計時': g=>g.units.forEach(u=>delete u.gatherSoundAt),
  '缺少投射物': g=>g.projectiles=[],
  '缺少移動狀態': g=>g.units.forEach(u=>delete u.movement)
};
const variants = Object.entries(cases).map(([name,remove])=>{
  const data=structuredClone(save);
  remove(data);
  return {name,game:resume(data),first:{}};
});
function tick(g,i) {
  if (i%200===0) {g.heroMark();g.heroAegis();}
  g.update(.05);
}
for(let i=0;i<600;i++){
  tick(live,i);
  tick(control,i);
  tick(legacy,i);
  assert.equal(live.rng.state>>>0,control.rng.state>>>0);
  assert.equal(live.getTownCenter().hp,control.getTownCenter().hp);
  for(const {game,first} of variants){
    tick(game,i);
    if(game.rng.state>>>0!==(live.rng.state>>>0))first.rng??=i+1;
    if(game.getTownCenter().hp!==live.getTownCenter().hp)first.core??=i+1;
    if(live.units.some((u,n)=>u.alive&&(u.x!==game.units[n]?.x||u.y!==game.units[n]?.y)))first.position??=i+1;
  }
}
for(const {name,game,first} of variants) console.log(name,first,game.getTownCenter().hp);
console.log('舊版、新版城心生命',legacy.getTownCenter().hp,live.getTownCenter().hp);
assert(Math.abs(live.getTownCenter().hp-724)<1e-6);
