import fs from 'node:fs'
import {gunzipSync} from 'node:zlib'
globalThis.document={documentElement:{dataset:{}},dispatchEvent(){}}
globalThis.window={innerWidth:1440,innerHeight:900}
const {Game}=await import(process.cwd()+'/js/game.js')
import assert from 'node:assert/strict'
const raw=gunzipSync(fs.readFileSync(process.argv[2]))
function scenario(transition) {
  const g=new Game()
  g.restore(JSON.parse(raw))
  g.inMenu=false
  const core=g.getTownCenter()
  const arrow=g.projectiles.find(p=>p.source?.id===120&&p.target===core)
  const step=()=>g.update(.05)
  for(let n=0;n<13;n++)step()
  assert(arrow.alive && Math.hypot(arrow.x-arrow.tx,arrow.y-arrow.ty)<.24)
  const hits=[]
  const apply=g.applyDamage.bind(g)
  g.applyDamage=(target,dmg,src)=>{
    const before=target.hp,result=apply(target,dmg,src)
    if(target===core&&src===arrow.source)hits.push([g.phase,before-target.hp])
    return result
  }
  if(!transition){
    step()
    console.log('一般戰鬥',hits)
    assert.equal(hits.length,1)
    assert.equal(hits[0][0],'wave')
    return hits[0][1]
  }
  const view=()=>[g.phase,core.hp,arrow.alive,arrow.x,arrow.y,g.time,g.resources.food]
  let opened
  g.hook('boons',()=>{opened=view()})
  g.waveEndTimer=.025
  step()
  const end=view()
  for(let i=0;i<20;i++)step()
  console.log('選牌開啟、幀末、等待一秒',opened,end,view(),hits)
  assert.deepEqual(end,opened)
  assert.deepEqual(view(),opened)
  assert.equal(hits.length,0)
  g.chooseBoon(g.boonChoices[0])
  step()
  assert.equal(arrow.alive,false)
  for(let i=0;i<3;i++)step()
  console.log('恢復後',hits)
  assert.equal(hits.length,1)
  assert.equal(hits[0][0],'prep')
  return hits[0][1]
}
assert.equal(scenario(false),scenario(true))
