import assert from 'node:assert/strict';
globalThis.document ??= {documentElement:{dataset:{}},dispatchEvent(){}};
globalThis.window ??= {innerWidth:1440,innerHeight:900};
const {Game}=await import(process.env.GAME_SOURCE||'../../../js/game.js');

function compare(label, amount) {
  const source=new Game();
  source.newRun(42,{civ:'FRK',biome:'steppe'});
  source.start();
  const unit=source.hero;
  const speed=source.unitSpeed(unit);
  unit.slowUntil=source.time+1.5;
  unit.slowAmount=amount;
  const before=source.unitSpeed(unit);
  const snapshot=JSON.parse(JSON.stringify(source.snapshot()));
  const record=snapshot.units.find(u=>u.id===unit.id);
  if(label==='舊存檔')delete record.slowAmount;
  if(label==='無效強度')record.slowAmount=9;
  const loaded=new Game();
  assert.ok(loaded.restore(snapshot));
  const after=loaded.unitSpeed(loaded.hero);
  const remaining=loaded.hero.slowUntil-loaded.time;
  loaded.time=loaded.hero.slowUntil;
  return {label,before,after,remaining,expiredSpeed:loaded.unitSpeed(loaded.hero),baseSpeed:speed,expected:label==='舊存檔'||label==='無效強度'?speed*.85:before};
}

const rows=[compare('減速',.4),compare('完全暈眩',1),compare('舊存檔',.4),compare('無效強度',.4)];
console.log(JSON.stringify(rows,null,2));
for(const r of rows){
  assert.equal(r.after,r.expected,r.label);
  assert.equal(r.remaining,1.5);
  assert.equal(r.expiredSpeed,r.baseSpeed);
}
