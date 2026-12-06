import assert from 'node:assert/strict';
import {hasSavedRun} from '../../../js/save.js';
let raw;
globalThis.localStorage={getItem:key=>key==='riftwatch.playtest.v227.run.v1'?raw:null};
for(const seed of [0,1,0xffffffff,-1,1.5,0x100000000,'0',null,undefined]){
  raw=JSON.stringify({version:1,seed,civId:'FRK',biomeId:'steppe'});
  assert.equal(hasSavedRun(),[0,1,0xffffffff].includes(seed),String(seed));
}
raw='invalid JSON';
assert.equal(hasSavedRun(),false);
console.log('PASS uint32 邊界、一般存檔、畸形資料');
