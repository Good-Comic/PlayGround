import fs from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
globalThis.document={documentElement:{dataset:{}},dispatchEvent(){}}
globalThis.window={innerWidth:1440,innerHeight:900}
const raw=gunzipSync(fs.readFileSync(process.argv[2]))
const fog=resolve(process.argv[3])
const {canSee,teamSees}=await import(fog+'/js/visibility.js')
let failures=0
for(const mode of ['迷霧候選','火區候選','火區接用迷霧函式']){
 const {Game}=await import((mode==='迷霧候選'?fog:process.cwd())+'/js/game.js')
 const g=new Game()
 g.restore(JSON.parse(raw))
 g.inMenu=false;g.paused=false
 if(mode==='火區接用迷霧函式')g.canSee=(a,b)=>canSee(g,a,b)
 for(let i=0;i<500&&(g.phase!=='wave'||!g.waveEventActive||!g.units.some(u=>u.team==='enemy'&&u.type==='archer'&&u.eventFlags.includes('fire')));i++)g.update(.05)
 assert.equal(g.waveEvent.id,'FIRE')
 const a=g.units.find(u=>u.team==='enemy'&&u.type==='archer'&&u.eventFlags.includes('fire'))
 const w=g.units.find(u=>u.id===47)
 const tc=g.getTownCenter()
 assert(a.eventFlags.includes('fire')&&w.type==='villager')
 g.units=[a,w];g.buildings=[tc];g.effects.sandstorm=10
 const base=g.world.base
 w.x=base.x+7;w.y=base.y
 a.y=w.y
 console.log(mode,a.id,w.id)
 if(process.argv[4]==='impact'){
 a.x=w.x+4;a.guardOrigin={x:a.x,y:a.y};a.target=w;a.retargetTimer=1;a.cooldown=0
 g.projectiles=[];g.zones=[]
 assert(g.isWalkable(w.x,w.y,null))
 g.updateEnemy(a,.05)
 assert.equal(g.projectiles.length,1)
 const hp=w.hp
 a.x=w.x+6.5
 assert(!teamSees(g,'enemy',w))
 for(let i=0;i<20;i++)g.updateProjectiles(.05)
 assert(w.hp<hp)
 const fires=g.zones.filter(z=>z.kind==='fire').length
 console.log('已射出箭矢扣血',hp-w.hp,'失去視野後點火',fires)
 if(fires){console.log('FAIL',mode);failures++}
 continue
 }
 for(const [distance,previous] of [[6.5,false],[6.5,true],[6,true],[4,false]]){
   a.y=w.y;a.x=w.x+distance;a.guardOrigin={x:a.x,y:a.y};a.cooldown=0;a.retargetTimer=previous?1:0;a.target=previous?w:null
   g.projectiles=[]
   const seen=teamSees(g,'enemy',w)
   g.updateEnemy(a,.05)
   const aimed=a.target===w, shot=g.projectiles.length
   const ok=aimed===seen&&shot===Number(distance===4)
   console.log(ok?'PASS':'FAIL',{distance,previous,seen,aimed,shot})
   if(!ok)failures++
 }
}
assert.equal(failures,0)
