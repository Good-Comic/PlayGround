import assert from 'node:assert/strict';
import { setup, clickPoint, run } from '../target-detour-4ea7/fixture.mjs';
globalThis.document ??= {documentElement:{dataset:{}},dispatchEvent(){}};
globalThis.window ??= {innerWidth:1440,innerHeight:900};
const { Game: Before } = await import(process.env.DETOUR_BASELINE);
const { Game: After } = await import('../../../js/game.js');

function selected(Game) {
  const f = setup(new Game());
  const {game, actor, allies, target} = f;
  game.setSelection([actor, ...allies]);
  const point = clickPoint(game, target);
  game.issueCommand(point.x, point.y);
  assert.ok([actor, ...allies].every(u => u.manualAttack && u.target === target));
  return f;
}

function observeTravel(Game, enemy) {
  const {game, actor, allies, target} = selected(Game);
  let goal = {x:actor.x-1,y:actor.y-1};
  if (enemy) {
    for (const u of [actor,...allies]) u.team = 'enemy';
    target.team = 'player';
    actor.y -= 1.5;
    game.waveIndex = 1;
  } else game.commandMove([actor],goal.x,goal.y);
  actor._avoidCrowdUntil = 3;
  const trace = [];
  for(let i=0;i<270;i++) {
    game.time+=1/60;
    game.updateUnits(1/60);
    trace.push([actor.x,actor.y,actor.state,actor.target?.id,game.rng.state]);
  }
  assert.ok(Math.hypot(trace[0][0]-trace.at(-1)[0],trace[0][1]-trace.at(-1)[1]) > .5,
    '邊界案例必須實際移動');
  return trace;
}
for (const enemy of [false,true]) {
  assert.deepEqual(observeTravel(Before,enemy),observeTravel(After,enemy));
  console.log('PASS', enemy ? '敵軍追擊270幀逐步一致' : '一般移動270幀逐步一致');
}

const original = selected(After);
run(original, 150);
assert.ok(original.actor.manualAttack && original.actor.target===original.target);
const snapshot = JSON.parse(JSON.stringify(original.game.snapshot()));
const loaded = new After();
assert.ok(loaded.restore(snapshot));
const actor = loaded.units.find(u => u.id === original.actor.id);
const allies = original.allies.map(old => loaded.units.find(u => u.id === old.id));
const target = loaded.buildings.find(b => b.id === original.target.id);
assert.ok(actor.manualAttack && actor.target===target);
assert.ok(!actor._nav);
const result = run({game:loaded,actor,allies,target},450);
assert.ok(result.accepted && result.firstInRange !== null && result.hits.length>0);
assert.equal(result.staticIllegal,0);
assert.equal(result.bodyCrossings,0);
assert.ok(result.maxSearches<=2);
console.log('PASS 存讀後重建路線與實際扣血', JSON.stringify(result));
