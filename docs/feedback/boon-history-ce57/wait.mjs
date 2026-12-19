import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {isDeepStrictEqual as same} from 'node:util'
globalThis.document={documentElement:{dataset:{}},dispatchEvent(){}}
globalThis.window={innerWidth:1440,innerHeight:900}
const {Game}=await import(resolve(process.argv[2],'js/game.js'))
const g=new Game()
g.restore(JSON.parse(gunzipSync(readFileSync(process.argv[3]))))
g.paused=false;g.inMenu=false
const check=()=>{
 const a=g.snapshot()
 for(let i=0;i<60;i++)g.update(.05)
 const b=g.snapshot()
 const diff=Object.keys(a).filter(k=>!['camera','savedAt'].includes(k)&&!same(a[k],b[k]))
 console.log(g.phase,g.paused,diff,a.time,b.time,a.resources,b.resources)
 assert.deepEqual(diff,[])
}
assert.equal(g.phase,'boon')
check()
g.chooseBoon(g.boonChoices[2])
g.paused=true
check()
