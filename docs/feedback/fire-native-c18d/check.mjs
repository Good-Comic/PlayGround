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
const read=name=>JSON.parse(fs.readFileSync(new URL(name+'.json',import.meta.url)))
const stay=read('stay').at(-1)
assert.deepEqual(stay.groups.map(q=>q.id),[62,73,null])
assert.ok(stay.groups.every(q=>q.id===(q.archers[0]??null)))
assert.deepEqual(stay.fires.map(f=>f.id),[62,73])
assert.ok(stay.fires.every(f=>f.type==='villager'&&f.distance<=f.sight))
for(const name of ['cover','dodge','hold','exit']){
 const events=read(name)
 assert.ok(!events.some(e=>e.錯誤))
 const [trace,hp,state,worker]=events.at(-1)
 assert.equal(worker,45)
 assert.equal(trace.fires[0].target,56)
 assert.equal(trace.ticks.length,4)
 const loss=trace.ticks.reduce((acc,t)=>acc+t.loss,0)
 assert.ok(Math.abs(loss-(name==='hold'?12.8:0))<1e-7)
 console.log(name,hp,state,worker,loss)
}
// 只在獨立複本平移射手測視距，工人與落點沿用首發實際命中。
let tested=false
const ignite=g.igniteFire.bind(g)
g.igniteFire=(s,t)=>{
 if(!tested&&s.id===62&&t.id===47){
   for(const sand of [0,1]){
     const sim=load(g.snapshot()),source=sim.units.find(u=>u.id===62)
     const target=sim.units.find(u=>u.id===47)
     sim.effects.sandstorm=sand
     source.y=target.y
     const range=sand?6:7.5
     for(const distance of [range+.001,range]){
       source.x=target.x+distance
       sim.igniteFire(source,target)
       const group=sim.waveSpawns.find(q=>q.fireArcherId===62)
       assert.equal(!!group.fireSpent,distance===range)
       assert.equal(sim.zones.filter(z=>z.kind==='fire').length,Number(distance===range))
       console.log('沙暴',sand,'距離',distance,'已點火',!!group.fireSpent)
     }
   }
   tested=true
 }
 ignite(s,t)
}
for(let i=0;i<480&&!tested;i++)g.update(.05)
assert.ok(tested)
