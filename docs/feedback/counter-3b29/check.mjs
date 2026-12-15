import fs from 'node:fs'
import {gunzipSync} from 'node:zlib'
globalThis.document={documentElement:{dataset:{}},dispatchEvent(){}}
globalThis.window={innerWidth:1440,innerHeight:900}
const {Game}=await import(process.cwd()+'/js/game.js')
import assert from 'node:assert/strict'
const g=new Game()
g.restore(JSON.parse(gunzipSync(fs.readFileSync(process.argv[2]))))
g.inMenu=false;g.paused=false
const mode=process.argv[3]
const unit=id=>g.units.find(v=>v.id===id)
if(mode!=='base'){
 g.selection=[unit(126)]
 g.command('hold')
 assert(unit(126).hold)
}
const events=[],apply=g.applyDamage.bind(g)
g.applyDamage=(v,n,u)=>{
 const hp=v.hp
 const r=apply(v,n,u)
 if(hp>v.hp&&(v.type==='core'||u?.team==='player'))events.push([+g.waveClock.toFixed(2),u?.id,v.id,v.type,hp-v.hp])
 return r
}
for(let i=0;i<2200&&g.phase==='wave';i++){
 if(i%200===0){g.heroMark();g.heroAegis()}
 if(i===600&&mode==='counter'){
  const t=unit(+process.argv[4]),p=g.screenPos(t.x,t.y)
  g.selection=[g.hero]
  g.issueCommand(p.x,p.y-18*g.camera.zoom)
  assert(g.hero.manualAttack&&g.hero.target===t)
 }
 g.update(.05)
 if([200,225,400,600,1200,1400].includes(i+1)||g.phase!=='wave'){
  console.log(JSON.stringify({clock:g.waveClock,hp:g.getTownCenter()?.hp,phase:g.phase,withdrawals:g.stats.withdrawals,hero:g.hero?.id,units:g.units.filter(u=>u.alive&&u.team==='enemy').map(u=>[u.id,u.type,u.hp,u.state,u.eventRetreat,u.waveWithdrawal,u.carryover])}))
 }
}
console.log(JSON.stringify(events))
