import assert from 'node:assert/strict';
import { setup, clickPoint, run } from './fixture.mjs';
globalThis.document ??= {documentElement:{dataset:{}},dispatchEvent(){}};
globalThis.window ??= {innerWidth:1440,innerHeight:900};
const {Game}=await import('../../../js/game.js');
const {Crowd}=await import('../../../js/crowd.js');

function selected() {
  const fixture=setup(new Game()),{game,actor,allies,target}=fixture;
  game.setSelection([actor,...allies]);
  const click=clickPoint(game,target);
  game.issueCommand(click.x,click.y);
  return fixture;
}

for(const scenario of ['原地交戰','射程外','死亡目標','敵對單位']){
  const {game,actor,allies,target}=selected();
  for(const ally of allies) {
    if(scenario==='射程外')ally.x-=3;
    if(scenario==='死亡目標')ally.target={...target,alive:false};
    if(scenario==='敵對單位'){ally.team='enemy';ally.target=actor;}
  }
  game.crowd=new Crowd(game.units);
  game.navigationBudget=2;
  actor._avoidCrowdUntil=3;
  const rng=game.rng.state, visualRng=game.visualRng?.state;
  game.stepToward(actor,target.x+target.w/2,target.y+target.h/2,1/60,.8,target);
  assert.equal(actor._nav.crowdDetour,scenario==='原地交戰',scenario);
  assert.equal(game.navigationBudget,1,scenario);
  assert.equal(game.rng.state,rng,scenario);
  assert.equal(game.visualRng?.state,visualRng,scenario);
  console.log('PASS',scenario);
}
assert.deepEqual(run(selected()),run(selected()));
console.log('PASS 固定輸入逐筆一致，規劃不消耗 RNG，每幀搜尋有上限');
