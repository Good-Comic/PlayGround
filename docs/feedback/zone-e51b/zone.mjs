import fs from 'node:fs'
import {gunzipSync} from 'node:zlib'
globalThis.document={documentElement:{dataset:{}},dispatchEvent(){}}
globalThis.window={innerWidth:1440,innerHeight:900}
const {Game}=await import(process.cwd()+'/js/game.js')
import assert from 'node:assert/strict'
const raw=gunzipSync(fs.readFileSync(process.argv[2]))
function run(hz,wait){
  const g=new Game()
  g.restore(JSON.parse(raw))
  g.inMenu=false
  const core=g.getTownCenter(), source=g.units.find(u=>u.id===120)
  source.eventFlags=['fire']
  g.applyDamage(core,1,source)
  const fire=g.zones.find(z=>z.kind==='fire')
  assert(fire&&fire.source===source&&fire.delay===.45)
  g.spawnEventZone({eventZone:{gate:0,radius:2,kind:'smoke'}})
  const smoke=g.zones.find(z=>z.kind==='smoke')
  smoke.elapsed=smoke.duration-.45
  const dt=1/hz,frames=Math.round(fire.delay*hz)
  const step=()=>g.update(dt)
  for(let i=1;i<frames;i++)step()
  const hits=[],apply=g.applyDamage.bind(g)
  g.applyDamage=(u,n,s)=>{
    const hp=u.hp,result=apply(u,n,s)
    if(u===core&&s===source&&n===fire.damage*.8)hits.push([g.phase,fire.elapsed,hp-u.hp])
    return result
  }
  const read=()=>[fire.elapsed,fire.done,smoke.elapsed,g.zones.includes(smoke),source.eventFireCd,core.hp]
  const before=read()
  if(wait){
    let opened
    g.hook('boons',()=>{opened=read()})
    g.waveEndTimer=dt/2
    step()
    assert.equal(g.phase,'boon')
    assert.deepEqual(read(),opened)
    assert.deepEqual(before.slice(0,5),opened.slice(0,5))
    for(let i=0;i<hz;i++)step()
    assert.deepEqual(read(),opened)
    assert.equal(hits.length,0)
    g.chooseBoon(g.boonChoices[0])
  }
  step()
  const boundary=read()
  for(let i=0;i<hz;i++)step()
  console.log(JSON.stringify({hz,wait,before,boundary,hits}))
  assert.equal(hits.length,1)
  return boundary
}
for(const hz of [20,60,120]){
  const normal=run(hz,false),resumed=run(hz,true)
  assert.deepEqual(normal.slice(0,5),resumed.slice(0,5))
  assert.equal(normal[1],true,"火區達設定延遲應結算")
  assert.equal(normal[3],false,"煙霧到期應移除")
}
const g=new Game()
g.restore(JSON.parse(raw))
g.spawnEventZone({eventZone:{gate:0,radius:2,kind:'smoke'}})
const smoke=g.zones.find(z=>z.kind==='smoke')
smoke.elapsed=smoke.duration-1e-6
const saved=g.snapshot()
const resumed=new Game()
resumed.restore(saved)
assert(resumed.zones.some(z=>z.kind==='smoke'))
saved.zones.find(z=>z.kind==='smoke').elapsed=9.999999999999975
resumed.restore(saved)
assert(!resumed.zones.some(z=>z.kind==='smoke'))
console.log('讀檔保留尚餘一微秒的煙霧，排除僅剩浮點誤差的煙霧')
