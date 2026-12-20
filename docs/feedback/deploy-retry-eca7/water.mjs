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
 g.world.tile=()=>({terrain:'water'})
 b.queue=[{type:'militia',remaining:0,total:8}]
 const id=g.nextId, times=[]
 for(let i=0;i<320;i++){
   const start=performance.now()
   g.updateBuildings(.05)
   if(i>=20)times.push(performance.now()-start)
 }
 assert.equal(g.nextId,id)
 assert.equal(b.queue.length,1)
 g.world.tile=()=>({terrain:'grass'})
 g.updateBuildings(.05)
 assert.equal(g.units.length,count+1)
 assert.equal(b.queue.length,0)
 times.sort((a,b)=>a-b)
 console.log({count,p50ms:times[149],p95ms:times[284]})
}
