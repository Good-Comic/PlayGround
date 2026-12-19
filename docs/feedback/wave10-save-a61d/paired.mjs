import fs from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {isDeepStrictEqual as eq} from 'node:util'
globalThis.document={documentElement:{dataset:{}},dispatchEvent(){}}
globalThis.window={innerWidth:1440,innerHeight:900}
const {Game}=await import(`${process.argv[3]}/js/game.js`)
const {loadRun,saveRun}=await import(`${process.argv[3]}/js/save.js`)
let raw=gunzipSync(fs.readFileSync(process.argv[2])).toString()
globalThis.localStorage={getItem:()=>raw,setItem:(k,v)=>{raw=v}}
function resume(){
 const game=new Game()
 assert(loadRun(game))
 game.inMenu=false
 return game
}
const s=JSON.parse(raw),g=resume()
const fields=['time','runTime','waveClock','resources','boons','boonChoices','boonRerolls','waveSpawns','units','buildings','navigationQueue','projectiles','zones']
const loaded=JSON.parse(JSON.stringify(g.snapshot()))
const diff=fields.filter(k=>!eq(s[k],loaded[k]))
console.log(JSON.stringify({diff,shots:g.projectiles.length,zones:g.zones.length,queue:g.navigationQueue.length}))
assert.deepEqual(diff,[])
const optional={...s,projectiles:[null,{}, {...s.projectiles[0],target:null}],zones:[null,{}, {...s.zones[0],elapsed:-1}],navigationQueue:[-1]}
raw=JSON.stringify(optional)
const invalid=resume()
assert.equal(invalid.projectiles.length+invalid.zones.length+invalid.navigationQueue.length,0)
for(const key of ['projectiles','zones','navigationQueue'])delete optional[key]
for(const u of optional.units)delete u.movement
raw=JSON.stringify(optional)
assert.equal(resume().time,s.time)
