import test from 'node:test';import assert from 'node:assert/strict';globalThis.document={documentElement:{dataset:{}},dispatchEvent(){}};const {Game}=await import('../../../js/game.js');
for(const [building,type] of [['market','militia'],['barracks','militia'],['core','villager']]){
 test(building+' 付款、受阻、解除、只部署一次',()=>{
  const g=new Game()
  g.newRun(42,{civ:'SAR',biome:'steppe'})
  const b=g.buildings.find(o=>o.type===building)||g.addBuilding(building,14,15,true)
  g.buildings=g.buildings.filter(o=>o===b||["core","house"].includes(o.type))
  g.resources={food:1000,gold:1000,stone:1000,wood:1000}
  g.units=[]
  g.toast=()=>{}
  g.trainUnit(b,type,true)
  assert.equal(b.queue.length,1)
  const paid={...g.resources},id=g.nextId, collected=g.stats.gathered
  assert(paid.food<1000)
  const tiles=g.world.tiles.map(t=>t.terrain)
  for(const t of g.world.tiles)t.terrain='water'
  g.updateBuildings(b.queue[0].remaining+.01)
  for(let i=0;i<30;i++)g.updateBuildings(.05)
  assert.equal(b.queue[0].remaining,0)
  assert.equal(g.nextId,id)
  assert.equal(g.stats.trained,0)
  g.world.tiles.forEach((t,i)=>t.terrain=tiles[i])
  for(let i=0;i<5;i++)g.updateBuildings(.05)
  assert.equal(b.queue.length,0)
  assert.equal(g.stats.trained,1)
  assert.equal(g.units.length,1)
  assert.equal(g.units[0].type,type)
  assert.deepEqual(g.resources,{...paid,gold:paid.gold+(g.stats.gathered-collected)})
 })
}
