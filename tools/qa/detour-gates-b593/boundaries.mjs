import assert from 'node:assert/strict';
import { setup, clickPoint, run } from '../target-detour-4ea7/fixture.mjs';
globalThis.document ??= {documentElement:{dataset:{}},dispatchEvent(){}};
globalThis.window ??= {innerWidth:1440,innerHeight:900};
const {Game}=await import('../../../js/game.js');

function order(f, target=f.target) {
  f.game.setSelection([f.actor,...f.allies]);
  const p=clickPoint(f.game,target);
  f.game.issueCommand(p.x,p.y);
  assert.ok(f.actor.target===target&&f.actor.manualAttack);
}
function tick(game, times=1) {
  for(let i=0;i<times;i++){game.time+=1/60;game.updateUnits(1/60);game.updateProjectiles(1/60);}
}
{
  const f=setup(new Game());order(f);tick(f.game,150);
  assert.ok(f.actor._avoidCrowdUntil>f.game.time);
  const next=f.game.spawnUnit('militia',f.actor.x-.6,f.actor.y-.65,'enemy');
  order(f,next);
  assert.equal(f.actor._nav,null);
  const result=run({...f,target:next},180);
  assert.ok(result.hits.length>0,JSON.stringify(result));
  console.log('PASS 新目標命令取代避讓中的原路線並造成傷害');
}
{
  const f=setup(new Game());order(f);tick(f.game,150);
  assert.ok(f.actor._avoidCrowdUntil>f.game.time);
  f.game.killEntity(f.target,f.actor);
  tick(f.game);
  assert.notEqual(f.actor.target,f.target);
  assert.ok(!f.actor.manualAttack);
  console.log('PASS 目標死亡後清除手動攻擊，不再保留死亡目標');
}
{
  const f=setup(new Game());order(f);tick(f.game,150);
  assert.ok(f.actor._nav?.crowdDetour);
  const snapshot=JSON.parse(JSON.stringify(f.game.snapshot()));
  const loaded=new Game();assert.ok(loaded.restore(snapshot));
  const mover=loaded.units.find(u=>u.id===f.actor.id);
  const target=loaded.buildings.find(b=>b.id===f.target.id);
  assert.equal(mover._nav,undefined);
  assert.equal(mover.target,target);
  assert.equal(loaded.rng.state>>>0,f.game.rng.state>>>0);
  console.log('PASS 存檔保留正式集火與 RNG，避讓暫態不進入存檔');
}
