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
function fixture(){
 const g=load()
 const group={gate:0,at:0,spawned:true,eventFlags:['fire'],units:{archer:2}}
 g.waveSpawns.push(group)
 const n=g.units.length
 g.spawnWaveGroup(group)
 const [a,b]=g.units.slice(n)
 const u=g.units.find(v=>v.id===113)
 assert(g.isWalkable(u.x,u.y,null))
 a.x=b.x=u.x+3;a.y=b.y=u.y
 g.projectiles=[]
 return {g,a,b,u}
}
function hit(g,a,u){
 g.spawnProjectile(u.x,u.y,u,1,'enemy',1,a)
 g.updateProjectiles(.01)
}
for(const hz of [20,60,120]){
 const {g,a,b,u}=fixture()
 hit(g,a,u)
 const z=g.zones.find(v=>v.kind==='fire')
 const hp=u.hp,loss=[]
 for(let i=1;i<=4*hz;i++){
  const h=u.hp
  g.updateZones(1/hz)
  if(h!==u.hp)loss.push([i,h-u.hp])
 }
 console.log(JSON.stringify({hz,r:z?.r,hp,armor:u.armor,loss}))
 assert.deepEqual(loss,[1,2,3,4].map(i=>[i*hz,8-u.armor*.6]))
 assert.equal(z.r,1)
 assert(!g.zones.includes(z))
 hit(g,b,u);hit(g,a,u)
 assert(!g.zones.some(v=>v.kind==='fire'))
}
{
 const {g,a,b,u}=fixture()
 hit(g,b,u)
 hit(g,a,g.getTownCenter())
 hit(g,a,g.units.find(v=>v.id===10))
 assert(!g.zones.some(z=>z.kind==='fire'))
 hit(g,a,u)
 const hp=u.hp
 g.updateZones(1.25)
 assert.equal(u.hp,hp-5)
 const r=load(JSON.parse(JSON.stringify(g.snapshot())))
 const target=r.units.find(v=>v.id===u.id)
 const shooter=r.units.find(v=>v.id===a.id)
 const fire=r.zones.find(z=>z.kind==='fire')
 assert.equal(fire.source,shooter)
 assert.equal(fire.elapsed,1.25)
 assert.equal(r.waveSpawns.at(-1).fireSpent,true)
 r.togglePause()
 r.update(.05)
 assert.equal(fire.elapsed,1.25)
 r.resume()
 target.x=fire.x+1.01
 r.updateZones(.75)
 assert.equal(target.hp,hp-5)
 target.x=fire.x
 r.updateZones(2.1)
 assert.equal(target.hp,hp-15)
 assert(!r.zones.includes(fire))
 hit(r,shooter,target)
 assert(!r.zones.some(z=>z.kind==='fire'))
 console.log('指定射手、空地、視野外工人、讀檔、暫停、出圈返回與跨秒驗證通過')
}
for(const reason of ['撤離','死亡']){
 const {g,a,u}=fixture()
 hit(g,a,u)
 const hp=u.hp
 if(reason==='撤離')g.waveClock=110
 else a.alive=false
 g.updateZones(1)
 assert.equal(u.hp,hp)
 assert(!g.zones.some(z=>z.kind==='fire'))
 console.log(reason,'後停止')
}
{
 const {g,a,u}=fixture()
 g.zones.push({x:u.x,y:u.y,r:1.7,delay:.45,damage:8,source:a,kind:'fire',elapsed:.4,done:false})
 const r=load(g.snapshot())
 const v=r.units.find(x=>x.id===u.id),hp=v.hp
 r.updateZones(.05)
 r.updateZones(1)
 assert.equal(v.hp,hp-5)
 console.log('舊版單次火區僅結算一次')
}
const {STRINGS}=await import(process.cwd()+'/js/locales.js')
for(const locale of ['en','zh-Hant','zh-Hans','ja']){
 const desc=STRINGS[locale]['event.FIRE.desc']
 console.log(locale,desc)
 assert(desc.includes('4')&&desc.includes('8'))
}
{
 const {g,a,u}=fixture()
 g.spawnProjectile(u.x,u.y,u,1,'enemy',1,a)
 g.update(.05)
 const z=g.zones.find(v=>v.kind==='fire')
 assert.equal(z.elapsed,0,'本幀命中後才建立的火區不能提前計時')
 console.log('命中當幀不預扣時間')
}
