import assert from 'node:assert/strict';
globalThis.document ??= {documentElement:{dataset:{}},dispatchEvent(){}};
globalThis.window ??= {innerWidth:1440,innerHeight:900};
const {Game}=await import(process.env.GAME_SOURCE||'../../../js/game.js');

function fixture(phase) {
  const game=new Game();
  game.newRun(42,{civ:'FRK',biome:'steppe'});
  game.start();
  game.phase=phase;
  if(phase==='wave'){
    game.waveIndex=2;
    game.waveSpawns=[];
    game.waveTotal=1;
    game.director.beginWave();
  }
  const hero=game.hero;
  hero.slowUntil=game.time+3;
  hero.slowAmount=.4;
  hero.cooldown=2;
  hero.markCd=3;
  return game;
}

function project(game) {
  const snapshot=game.snapshot();
  delete snapshot.savedAt;
  delete snapshot.camera;
  return snapshot;
}

const result=[];
for(const phase of ['prep','wave']){
  const test=fixture(phase),control=fixture(phase);
  let steps=0, rngCalls=0;
  const units=test.updateUnits, rng=test.rng;
  test.updateUnits=function(...args){steps++;return units.call(this,...args);};
  test.rng=Object.assign((...args)=>{rngCalls++;return rng(...args);},rng);
  const before=project(test),speed=test.unitSpeed(test.hero);
  test.togglePause();
  for(let i=0;i<120;i++)test.update(.05);
  const paused=project(test),pausedSpeed=test.unitSpeed(test.hero);
  const pausedSteps=steps,pausedRngCalls=rngCalls;
  const loaded=new Game();assert.ok(loaded.restore(JSON.parse(JSON.stringify(paused))));
  const savedTime=loaded.time;
  test.rng=rng;
  test.updateUnits=units;
  test.resume();
  for(let i=0;i<60;i++){test.update(1/60);control.update(1/60);}
  result.push({phase,clockDelta:paused.time-before.time,runDelta:paused.runTime-before.runTime,
    frozenPrep:paused.prepTimer===before.prepTimer,frozenWave:paused.waveClock===before.waveClock,
    frozenCooldown:paused.units[0].cooldown===before.units[0].cooldown && paused.units.find(u=>u.id===test.hero.id).markCd===before.units.find(u=>u.id===test.hero.id).markCd,
    frozenResources:JSON.stringify(paused.resources)===JSON.stringify(before.resources), pausedSteps,pausedRngCalls,
    savedTime,expectedSavedTime:before.time,slowSpeed:speed,pausedSpeed,
    sameAfterResume:JSON.stringify(project(test))===JSON.stringify(project(control))});
}
console.log(JSON.stringify(result,null,2));
for(const r of result) {
  assert.equal(r.clockDelta,0);
  assert.equal(r.runDelta,0);
  assert(r.frozenPrep&&r.frozenWave&&r.frozenCooldown&&r.frozenResources);
  assert.equal(r.pausedSteps,0);
  assert.equal(r.pausedRngCalls,0);
  assert.equal(r.savedTime,r.expectedSavedTime);
  assert.equal(r.pausedSpeed,r.slowSpeed);
  assert(r.sameAfterResume,'恢復後相同模擬步進必須一致');
}
