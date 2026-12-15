import fs from 'node:fs'
import {gunzipSync} from 'node:zlib'
globalThis.document={documentElement:{dataset:{}},dispatchEvent(){}}
globalThis.window={innerWidth:1440,innerHeight:900}
const {Game}=await import(process.cwd()+'/js/game.js')
import assert from 'node:assert/strict'
const {commandReadback}=await import(process.cwd()+'/js/command-readback.js')
for(const mode of ['死亡','轉友軍','移出清單但仍活著']){
  const g=new Game()
  g.restore(JSON.parse(gunzipSync(fs.readFileSync(process.argv[2]))))
  g.inMenu=false;g.paused=false
  for(let i=0;i<227;i++)g.update(.05)
  const u=g.units.find(v=>v.id===113), enemy=g.units.find(v=>v.id===119)
  g.selection=[u]
  const p=g.screenPos(enemy.x,enemy.y)
  g.issueCommand(p.x,p.y-18*g.camera.zoom)
  assert(u.manualAttack&&u.target===enemy)
  function view(){
    return [g.selection.map(v=>v.id),u.manualAttack,u.target?.id??null,commandReadback(g).groups.map(v=>v.key)]
  }
  const before=view()
  if(mode==='死亡')enemy.alive=false
  else if(mode==='轉友軍')enemy.team='player'
  else g.units.splice(g.units.indexOf(enemy),1)
  const invalid=view()
  g.update(.05)
  console.log(JSON.stringify({mode,before,invalid,after:view(),result:u.target===enemy?'FAIL':'PASS'}))
}
