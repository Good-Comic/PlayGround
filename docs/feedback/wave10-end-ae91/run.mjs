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
const jobs=[]
globalThis.setTimeout=(fn,ms)=>jobs.push({fn,ms})
function watch(g,events=[]){
 for(const name of ['spawnWaveGroup','spawnBossReinforcements']){
   const fn=g[name].bind(g)
   g[name]=(...args)=>{events.push([name,g.waveClock,args[0]?.at]);return fn(...args)}
 }
 g.hooks.end=(won,report)=>events.push(['end',won,report])
 return events
}
function state(g){
 const s=JSON.parse(JSON.stringify(g.snapshot()))
 delete s.savedAt
 s.rngState>>>=0
 return s
}
const a=resume(),ea=watch(a)
let b=resume(),eb=watch(b)
const delta=new Set()
for(let i=0;i<4300;i++){
 if(i%100===0||a.phase!=='wave'||[54.95,55.05,79.95,80.05,120,149.95,150.05].some(t=>Math.abs(t-a.waveClock)<.001)){
   const x=state(a),y=state(b)
   const diff=Object.keys(x).filter(k=>!eq(x[k],y[k]))
   diff.forEach(k=>delta.add(k))
   console.log(JSON.stringify({i,t:x.waveClock,phase:x.phase,resources:x.resources,diff,events:ea.length}))
   if(a.phase!=='wave')break
   assert(saveRun(b));b=resume();watch(b,eb)
 }
 a.update(.05);b.update(.05)
}
for(const job of jobs)job.fn()
console.log(JSON.stringify({ea,eb,phase:a.phase,other:b.phase,delta:[...delta]}))
assert.notEqual(a.phase,'wave');assert.deepEqual(eb,ea);assert.equal(delta.size,0)
