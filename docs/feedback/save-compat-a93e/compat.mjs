import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {gunzipSync} from 'node:zlib'
import {resolve} from 'node:path'
import {savedRunState,loadRun,saveRun} from '../../../js/save.js'
globalThis.document={documentElement:{dataset:{}},dispatchEvent(){}}
globalThis.window={innerWidth:1440,innerHeight:900}
const {Game}=await import('../../../js/game.js')
const {Game:Archive}=await import(resolve(process.argv[2],'js/game.js'))
const current='30aa34b6cf7329d6fbf518ed74defc25d8086c38'
const archive='10ec9278f6528a2e6786243015de8e5178fd0a93'
let raw
globalThis.localStorage={getItem:()=>raw,setItem(){throw Error('不可覆寫')}}
let failures=0
for(const [ref,path] of [
 [current,'fire-native-c18d/got.gz'],[current,'fire-native-c18d/prep.gz'],
 [current,'focus-91cd/wave3.gz'],[current,'restore-b3d7/after.gz'],
 [archive,'tactical-pause-a82d/evidence/native-save.json.gz'],
 [archive,'wave6-food-4d71b8a2/browser/wave6-start.json.gz'],
 [archive,'confirm-83d4/evidence/native-wave1-pending.json'],
 [archive,'battle-flow-b9e4/evidence/native-wave2-reward.json'],
 [archive,'wave6-food-4d71b8a2/browser/wave6-clear.json.gz']
]){
 const blob=execFileSync('git',['show',ref+':docs/feedback/'+path])
 const original=(path.endsWith('.gz')?gunzipSync(blob):blob).toString()
 raw=original
 const s=JSON.parse(raw),state=savedRunState()
 assert.equal(s.version,1)
 if(s.phase==='boon'){
   const old=new Archive()
   old.restore(JSON.parse(raw))
   assert.deepEqual(old.boonChoices.map(b=>b.id),s.boonChoices)
   assert.equal(loadRun(new Game()),false)
   assert.equal(saveRun({snapshot:()=>s}),null)
   if(state!=='unsupported')failures++
 }else{
   const g=new Game()
   assert.equal(state,'ready')
   assert(loadRun(g))
   assert.equal(g.waveIndex,s.waveIndex)
   assert.equal(g.seed,s.seed)
   g.paused=false;g.inMenu=false
   const time=g.time
   g.update(.05)
   assert(g.time>time && g.getTownCenter()?.alive)
 }
 assert.equal(raw,original)
 console.log(path,s.phase,state,createHash('sha256').update(raw).digest('hex'))
}
assert.equal(failures,0)
const pending=JSON.parse(raw)
for(const cards of [undefined,[],[''],[null],['a','a'],['a','b','c','d'],['owned']]){
 raw=JSON.stringify({...pending,boons:['owned'],boonChoices:cards})
 assert.equal(savedRunState(),'damaged')
}
console.log('缺漏、空白、重複、超量、已取得的恩賜選項均拒絕載入 PASS')
