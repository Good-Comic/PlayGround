import fs from 'node:fs'
import {gunzipSync} from 'node:zlib'
globalThis.document={documentElement:{dataset:{}},dispatchEvent(){}}
globalThis.window={innerWidth:1440,innerHeight:900}
const {Game}=await import(process.cwd()+'/js/game.js')
import assert from 'node:assert/strict'
const raw=gunzipSync(fs.readFileSync(process.argv[2]))
function load(save=JSON.parse(raw)){
 const g=new Game()
 g.restore(save)
 g.inMenu=false
 return g
}
const g=load();g.paused=false
const {gzipSync}=await import('node:zlib')
assert.equal(JSON.parse(raw).civId,'GOT')
g.hooks.boons=choices=>{g.offer=choices[0]}
for(let i=0;i<7000;i++){
 if(g.phase==='boon'){
   assert.equal(g.offer.id,'patrol_depot')
   g.chooseBoon(g.offer)
 }
 if(g.phase==='prep' && g.waveIndex===1 && g.prepTimer<=.06){
   const save=g.snapshot()
   fs.writeFileSync(process.argv[3],gzipSync(JSON.stringify(save)))
   console.log(g.phase,g.waveIndex,g.prepTimer,g.getTownCenter().hp)
   break
 }
 g.update(.05)
}
assert.equal(g.waveIndex,1)
assert.equal(g.phase,'prep')
assert.ok(g.prepTimer<=.06)
