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
const a=resume()
a.chooseBoon(a.boonChoices.find(b=>b.id==='fragment_shells'))
assert.equal(a.waveIndex,9)
const json=v=>JSON.parse(JSON.stringify(v))
function state(g){
 const s=json(g.snapshot())
 delete s.savedAt
 s.rngState>>>=0
 s.boss=g.bossAlive?.id
 s.missiles=g.projectiles.filter(p=>p.alive&&p.target?.alive).map(p=>[p.x,p.y,p.damage,p.source?.id,p.target.id])
 s.areas=g.zones.map(z=>[z.kind,z.elapsed,z.done,z.source?.id])
 return s
}
const diff=(x,y)=>Object.keys(x).filter(k=>!eq(x[k],y[k]))
const log=[]
for(let i=0;i<1800;i++){
 a.update(.05)
 if(a.phase!=='wave'||a.waveClock<36.5||!a.projectiles.length||!a.zones.some(z=>z.kind==='boss'&&!z.done))continue
 assert(saveRun(a))
 const b=resume()
 for(let j=0;j<=400;j++){
   if([0,1,20,40,60,400].includes(j)){
     const x=state(a),y=state(b)
     const record={j,t:x.waveClock,diff:diff(x,y),shots:[x.missiles.length,y.missiles.length],zones:[x.areas,y.areas],boss:x.boss,spawn:x.waveSpawns.map(q=>[q.at,q.spawned])}
     if(record.diff.includes('units'))record.unitDiff=x.units.map((u,i)=>[u.id,diff(u,y.units[i]||{})]).filter(r=>r[1].length).slice(0,2)
     log.push(record);console.log(JSON.stringify(record))
   }
   if(j<400){a.update(.05);b.update(.05)}
 }
 break
}
assert.equal(log.length,6)
assert.ok(log.every(r=>!r.diff.length))
