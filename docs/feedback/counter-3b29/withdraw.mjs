import fs from 'node:fs'
import {gunzipSync} from 'node:zlib'
globalThis.document={documentElement:{dataset:{}},dispatchEvent(){}}
globalThis.window={innerWidth:1440,innerHeight:900}
const {Game}=await import(process.cwd()+'/js/game.js')
import assert from 'node:assert/strict'
const {commandReadback}=await import(process.cwd()+'/js/command-readback.js')
const g=new Game()
g.restore(JSON.parse(gunzipSync(fs.readFileSync(process.argv[2]))))
g.inMenu=false;g.paused=false
for(let i=0;i<227;i++)g.update(.05)
const u=g.units.find(v=>v.id===113),enemy=g.units.find(v=>v.id===119)
g.selection=[u]
const p=g.screenPos(enemy.x,enemy.y)
g.issueCommand(p.x,p.y-18*g.camera.zoom)
assert(u.manualAttack&&u.target===enemy)
function view(){
 return [g.waveClock,enemy.alive,enemy.waveWithdrawal,enemy.withdrawn,g.units.includes(enemy),g.isVisible(enemy),u.alive,u.manualAttack,u.target?.id,commandReadback(g).groups.map(v=>v.key)]
}
let prev=''
for(let i=0;i<1500&&g.phase==='wave';i++){
 const state=view(),key=JSON.stringify(state.slice(1))
 if(key!==prev)console.log(JSON.stringify(state))
 prev=key
 if(enemy.withdrawn)break
 g.update(.05)
}
console.log(g.phase,g.waveClock,g.stats.withdrawals)
