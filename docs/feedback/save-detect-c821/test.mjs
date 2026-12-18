import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {savedRunState,hasSavedRun,loadRun,saveRun} from '../../../js/save.js'
const valid=JSON.parse(gunzipSync(readFileSync(process.argv[2])))
let data,writes=0,restores=0
globalThis.localStorage={
  getItem(){if(data===undefined)throw Error('拒絕讀取');return data},
  setItem(key,value){writes++;data=value}
}
const game={snapshot:()=>valid,restore(){restores++}}
for(const [state,cases] of Object.entries({
 empty:[null],blocked:[undefined],
 damaged:['','{','null',{}, {...valid,units:[null]}, {...valid,buildings:[]},
          {...valid,resources:{}},{...valid,camera:{}},{...valid,waveSpawns:[null]},{...valid,waveIndex:-1}],
 unsupported:[{...valid,version:2},{...valid,civId:'unknown'}],
 ready:[valid,{...valid,seed:0},{...valid,phase:'wave',navigationQueue:undefined}]
})){
 for(const sample of cases){
   data=sample&&typeof sample==='object'?JSON.stringify(sample):sample
   const before=data,oldRestores=restores,oldWrites=writes
   assert.equal(savedRunState(),state)
   assert.equal(hasSavedRun(),state==='ready')
   assert.equal(loadRun(game),state==='ready')
   assert.equal(restores-oldRestores,Number(state==='ready'))
   assert.equal(data,before)
   if(state==='blocked'||state==='unsupported'||state==='damaged'){
     assert(!saveRun(game))
     assert.equal(data,before)
     assert.equal(writes,oldWrites)
   }else assert.equal(saveRun(game),true)
 }
 console.log(state,cases.length,'PASS')
}
