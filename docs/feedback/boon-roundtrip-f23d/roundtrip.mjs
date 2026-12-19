import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {isDeepStrictEqual as same} from 'node:util'
globalThis.document={documentElement:{dataset:{}},dispatchEvent(){}}
globalThis.window={innerWidth:1440,innerHeight:900}
const {Game}=await import(resolve(process.argv[2],'js/game.js'))
const ids=cards=>cards.map(b=>b.id)
const fields=['phase','seed','civId','biomeId','waveIndex','waveClock','runTime','resources','waveReports','stats','boonChoices','boonRerolls','boons','effects']
function check(s,g){
 const b=g.snapshot()
 const failures=fields.filter(k=>!same(s[k],b[k]))
 if((s.rngState>>>0)!==(b.rngState>>>0))failures.push('rngState')
 if(g.getTownCenter().hp!==s.buildings.find(v=>v.type==='core').hp)failures.push('core')
 return failures
}
function load(s){const g=new Game();g.restore(structuredClone(s));return g}
let failed=0
for(const file of process.argv.slice(3)){
 const raw=gunzipSync(readFileSync(file))
 const s=JSON.parse(raw),g=load(s)
 const bad=check(s,g)
 console.log(JSON.stringify({sha:createHash('sha256').update(raw).digest('hex'),bad,owned:s.boons,restored:ids(g.boons),offer:ids(g.boonChoices),wave:s.waveIndex+1}))
 if(bad.length)failed++
 const snap=g.snapshot()
 for(const id of s.boonChoices){
   const a=load(s),b=load(snap)
   for(const sim of [a,b]){
     const card=sim.boonChoices.find(c=>c.id===id)
     sim.chooseBoon(card)
     const once=sim.snapshot()
     sim.chooseBoon(card)
     assert.deepEqual(sim.snapshot().effects,once.effects)
     assert.equal(sim.waveIndex,s.waveIndex+1)
     assert.equal(sim.phase,'prep')
     assert.equal(sim.boons.filter(c=>c.id===id).length,1)
     assert.equal(sim.boonChoices.length,0)
     assert.equal(sim.boonRerolls,0)
   }
   assert.deepEqual(check(a.snapshot(),b),[])
   assert.deepEqual(a.pendingWavePlan,b.pendingWavePlan)
   const prep=a.snapshot(),c=load(prep)
   const diff=check(prep,c)
   if(diff.length)failed++
   console.log('領取',id,'下一波',c.waveIndex+1,'準備期再讀差異',diff)
 }
}
assert.equal(failed,0)
