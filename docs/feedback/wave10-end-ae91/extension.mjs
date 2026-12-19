import fs from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {isDeepStrictEqual as eq} from 'node:util'
globalThis.document={documentElement:{dataset:{}},dispatchEvent(){}}
globalThis.window={innerWidth:1440,innerHeight:900}
const {Game}=await import('../../../js/game.js')
const {loadRun,saveRun}=await import('../../../js/save.js')
let raw=gunzipSync(fs.readFileSync(process.argv[2])).toString()
globalThis.localStorage={getItem:()=>raw,setItem:(k,v)=>{raw=v}}
function resume(){
 const game=new Game()
 assert(loadRun(game))
 game.inMenu=false
 return game
}
const source=raw
const pending=[]
globalThis.setTimeout=(fn,ms)=>pending.push({fn,ms})
const problems=[]
function check(ok,label){if(!ok)problems.push(label)}
function finish(g,won){
 const reports=[]
 g.hooks.end=(win,stats)=>reports.push({win,stats})
 for(let i=0;i<4;i++)g.update(.05)
 pending.splice(0).forEach(x=>x.fn())
 console.log(JSON.stringify({phase:g.phase,reports}))
 assert.equal(reports.length,1)
 assert.equal(reports[0].win,won)
 assert.equal(reports[0].stats.waves,won?10:9)
}
function reload(g){
 if(process.argv.includes("--continuous"))return g
 assert(saveRun(g))
 const h=resume()
 for(const k of ['time','runTime','waveClock','waveEndTimer','bossExtensionActive','bossExtensionWarned','bossExtensionReinforcements','resources','waveSpawns','boons'])assert.deepEqual(h[k],g[k],k)
 return h
}
// 僅推進排程，不模擬作戰，保留 Boss 至時限。
let g=resume()
g.waveClock=80;g.updateWave(.05)
for(const t of [90,120,150,180,210,240]){
 g.waveClock=t-.025
 g=reload(g)
 const id=g.nextId
 g.updateWave(.05)
 const added=g.units.filter(u=>u.id>=id&&u.team==='enemy'&&u.alive)
 const count=added.filter(u=>u.type==='militia').length
 console.log(JSON.stringify({t,count,active:g.bossExtensionActive,warned:g.bossExtensionWarned,calls:g.bossExtensionReinforcements}))
 check(count===(t>=150&&t<=210?4:0),'出兵 '+t)
 assert.equal(g.bossExtensionReinforcements,Math.min(3,Math.max(0,(t-120)/30)))
 assert.equal(g.bossExtensionActive,t>=120)
 assert(g.bossExtensionWarned)
 if(t===240)break
 const next=g.nextId
 g=reload(g)
 g.updateWave(.05)
 assert.equal(g.nextId,next)
}
finish(g,false)
raw=source
g=resume()
g.bossExtensionActive=g.bossExtensionWarned=true
g.bossExtensionReinforcements=2
g.startWave()
console.log('新波次',g.bossExtensionActive,g.bossExtensionWarned,g.bossExtensionReinforcements)
check(!g.bossExtensionActive&&!g.bossExtensionWarned&&!g.bossExtensionReinforcements,'前波狀態殘留')
// 受控清場，驗證結算倒數中途讀檔。
raw=source
g=resume()
g.units=g.units.filter(u=>u.team!=='enemy')
g.waveSpawns.forEach(q=>q.spawned=true)
g.updateWave(.05)
assert(g.waveEndTimer>0)
g=reload(g)
for(let i=0;i<32&&g.phase==='wave';i++)g.updateWave(.05)
finish(g,true)
assert.deepEqual(problems,[])
