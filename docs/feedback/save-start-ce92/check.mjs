import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import {savedRunState,loadRun,hasSavedRun} from '../../../js/save.js'
globalThis.document={documentElement:{dataset:{}},dispatchEvent(){}}
globalThis.window={innerWidth:1440,innerHeight:900}
const {Game}=await import('../../../js/game.js')
let raw
globalThis.localStorage={getItem:()=>raw,setItem(){throw Error('不可覆寫')}}
function check(expected){
 const state=savedRunState()
 assert.equal(state,expected)
 assert.equal(hasSavedRun(),state==='ready')
 const g=new Game()
 assert.equal(loadRun(g),state==='ready')
 if(state==='ready'){
   const saved=JSON.parse(raw)
   assert.equal(g.phase,saved.phase)
   assert.deepEqual(g.boonChoices.map(o=>o.id),saved.boonChoices??[])
 }
}
raw=null;check('empty')
raw='{';check('damaged')
const s=JSON.parse(gunzipSync(readFileSync(process.argv[2])))
raw=JSON.stringify(s);check('ready')
for(const boonChoices of [undefined,[],[''],[s.boons[0]],Array(2).fill(s.boonChoices[0]),[...s.boonChoices,'extra']]){
 raw=JSON.stringify({...s,boonChoices});check('damaged')
}
raw=JSON.stringify({...s,boonChoices:['otherVersion']});check('unsupported')
raw=JSON.stringify({...s,version:2});check('unsupported')
raw=gunzipSync(readFileSync(process.argv[3])).toString();check('ready')
console.log('空白、損毀、異版、選項結構、第九波待選及第十波戰中 PASS')
for(const path of ['confirm-83d4/evidence/native-wave1-pending.json','battle-flow-b9e4/evidence/native-wave2-reward.json','wave6-food-4d71b8a2/browser/wave6-clear.json.gz']){
 const blob=execFileSync('git',['show','10ec9278:docs/feedback/'+path])
 raw=(path.endsWith('.gz')?gunzipSync(blob):blob).toString()
 console.log(path,savedRunState(),JSON.parse(raw).boonChoices)
 check('ready')
}
