import fs from 'node:fs'
import {gunzipSync} from 'node:zlib'
globalThis.document={documentElement:{dataset:{}},dispatchEvent(){}}
globalThis.window={innerWidth:1440,innerHeight:900}
const {Game}=await import(process.cwd()+'/js/game.js')
import assert from 'node:assert/strict'
const g=new Game()
g.restore(JSON.parse(gunzipSync(fs.readFileSync(process.argv[2]))))
g.inMenu=false;g.paused=false
const sample=()=>({time:g.time,clock:g.waveClock,hp:g.getTownCenter()?.hp,food:g.resources.food,
  positions:g.units.filter(u=>u.alive).map(u=>[u.id,u.x,u.y,u.hp,u.cooldown]),rng:g.snapshot().rngState})
const checks=[]
function freeze(label){
  const a=sample()
  for(let i=0;i<300;i++)g.update(.05)
  const b=sample(),changed=Object.keys(a).filter(k=>JSON.stringify(a[k])!==JSON.stringify(b[k]))
  console.log(label,changed,a.hp,b.hp,a.time,b.time)
  checks.push(...changed)
}
g.togglePause()
freeze('暫停')
g.resume()
g.completeWave()
assert.equal(g.phase,'boon')
freeze('選牌')
const n=g.boons.length
g.chooseBoon(g.boonChoices[0])
assert.equal(g.phase,'prep')
assert.equal(g.boons.length,n+1)
for(const speed of [.75,1,1.25]){
  g.speed=speed
  const t=g.time,left=g.prepTimer
  g.update(.05)
  assert(Math.abs(g.time-t-.05*speed)<1e-9&&Math.abs(left-g.prepTimer-.05*speed)<1e-9)
}
console.log('領取一次及三種速度恢復正常')
assert.deepEqual(checks,[])
const h=new Game()
h.restore(g.snapshot())
h.inMenu=false
h.speed=g.speed // 與 main.js 的 continueRun 一樣重新套用使用者設定
assert.deepEqual(h.boons.map(b=>b.id),g.boons.map(b=>b.id))
assert.equal(h.phase,'prep')
for(let i=0;i<20;i++){
  g.update(.05)
  h.update(.05)
  assert.equal(h.time,g.time)
  assert.equal(h.prepTimer,g.prepTimer)
  assert.equal(h.getTownCenter()?.hp,g.getTownCenter()?.hp)
}
console.log('領取後存讀，20 幀計時及城心一致')
const snapshot=g.snapshot()
snapshot.boons.push(snapshot.boons[0],'__unknown__')
const restored=new Game()
restored.restore(snapshot)
assert.deepEqual(restored.boons.map(b=>b.id),g.boons.map(b=>b.id))
assert.deepEqual(restored.effects,g.effects)
console.log('保留取得順序，略過重複及未知卡牌，效果未重新套用')
