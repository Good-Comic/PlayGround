import test from 'node:test';import assert from 'node:assert/strict';globalThis.document={documentElement:{dataset:{}},dispatchEvent(){}};const {Game}=await import('../../../js/game.js');
// 只計每次單棟建築重試的 CPU 時間。
for (const count of [100,200]) {
 const g=new Game()
 g.units=[]
 g.buildings=[]
 g.world={size:50,resources:[],props:[],tile:()=>({terrain:'grass'})}
 const b=g.addBuilding('barracks',24,24,true)
 for(let i=0;i<count;i++){
   const u=g.spawnUnit('militia',4+i%20,4+Math.floor(i/20))
   assert(u)
 }
 // 封鎖出口，確認連續重試不會清掉隊首。
 const x=b.x+b.w/2,y=b.y+b.h/2
 const crowd=[]
 for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
   const px=x+i*.68,py=y+j*.68
   if(Math.hypot(px-x,py-y)<=3.5 && g.isWalkable(px,py,g.units[0]))crowd.push([px,py])
 }
 const initial=g.units.map(u=>[u.x,u.y])
 crowd.forEach(([px,py],i)=>{g.units[i].x=px;g.units[i].y=py})
 g.world.tile=(px,py)=>({terrain:Math.hypot(px-x,py-y)>3.25?'water':'grass'})
 b.queue=[{type:'militia',remaining:0,total:8}]
 const id=g.nextId, times=[]
 for(let i=0;i<320;i++){
   const start=performance.now()
   g.updateBuildings(.05)
   if(i>=20)times.push(performance.now()-start)
 }
 assert.equal(g.nextId,id)
 assert.equal(b.queue.length,1)
 initial.forEach(([px,py],i)=>{g.units[i].x=px;g.units[i].y=py})
 g.updateBuildings(.05)
 assert.equal(g.units.length,count+1)
 assert.equal(b.queue.length,0)
 times.sort((a,b)=>a-b)
 console.log({count,blocking:crowd.length,p50ms:times[149],p95ms:times[284]})
}
