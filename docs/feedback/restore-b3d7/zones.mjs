import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
globalThis.document={documentElement:{dataset:{}},dispatchEvent(){}};
globalThis.window={innerWidth:1440,innerHeight:900};
const {Game}=await import('../../../js/game.js');
const load=data=>{
  const game=new Game();
  game.restore(data);
  game.inMenu=false;
  return game;
};
const live=load(JSON.parse(gunzipSync(readFileSync(process.argv[2]))));
for(let n=0;n<600&&!live.zones.some(z=>z.kind==='boss');n++)live.update(1/60);
const zone=live.zones.find(z=>z.kind==='boss');
assert(zone);
for(let i=0;i<30;i++)live.update(1/60);
const resume=load(JSON.parse(JSON.stringify(live.snapshot())));
const show=g=>g.zones.map(z=>[z.kind,z.source?.id,z.elapsed,z.delay,z.damage,z.done]);
console.log('首領預警存讀',live.waveClock,show(live),show(resume));
assert.deepEqual(show(resume),show(live));
for(let i=0;i<180;i++){
  live.update(1/60);
  resume.update(1/60);
  assert.deepEqual(show(resume),show(live));
  assert.deepEqual(resume.units.map(u=>u.hp),live.units.map(u=>u.hp));
  assert.equal(resume.getTownCenter()?.hp,live.getTownCenter()?.hp);
  if(zone.done && !live.logged){
    console.log('結算',live.waveClock,show(live));
    const again=load(JSON.parse(JSON.stringify(live.snapshot())));
    assert.deepEqual(show(again),show(live));
    const hp=again.units.map(u=>u.hp);
    again.updateZones(1/60);
    assert.deepEqual(again.units.map(u=>u.hp),hp);
    live.logged=true;
  }
}
assert(zone.done);
console.log('PASS：180 幀的預警、結算、單位與城心生命一致，結算後續讀沒有重複傷害');
