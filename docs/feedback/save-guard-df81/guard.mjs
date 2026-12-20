import assert from 'node:assert/strict'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import {saveRun} from '../../../js/save.js'
const valid=gunzipSync(readFileSync(process.argv[2])).toString()
const s=JSON.parse(valid)
let raw,writes=0
globalThis.localStorage={getItem:()=>raw,setItem:(key,v)=>{assert.equal(key,'riftwatch.run.v1');raw=v;writes++}}
const game={snapshot:()=>s}
for(const original of ['{',JSON.stringify({...s,version:2}),JSON.stringify({...s,civId:'unknown'}),JSON.stringify({...s,biomeId:'unknown'}),JSON.stringify({...s,phase:'boon',boonChoices:[]})]){
  raw=original
  for(const consent of [undefined,()=>false,()=>null,()=>Promise.resolve(true)]){
    assert.equal(saveRun(game,consent),null)
    assert.equal(raw,original)
    assert.equal(writes,0)
  }
  assert.equal(saveRun(game,()=>{raw=valid;return true}),false)
  assert.equal(raw,valid)
  assert.equal(writes,0)
}
console.log('損毀、異版、未知文明或地貌、缺少待選牌均須明確確認，確認時內容變更即停止寫入 PASS')
for(const original of [null,valid]){
  raw=original
  assert.equal(saveRun(game,()=>assert.fail('非必要確認')),true)
  assert.deepEqual(JSON.parse(raw),s)
}
assert.equal(writes,2)
console.log('首次存檔及正常第十波存檔維持原操作 PASS')
