import test from 'node:test';
import assert from 'node:assert/strict';
import '../tools/qa/ram-pick-065e2912/node-dom-fixture.mjs';
import { Game } from '../js/game.js';
import { t } from '../js/i18n.js';

function fixture() {
  const g = new Game();
  g.newRun(42, {civ:'FRK',biome:'steppe'});
  const b = g.buildings.find(o => o.type === 'barracks');
  const u = g.units.find(o => o.type === 'militia');
  b.rally = {x: 25, y: 12};
  g.applyRally(b,u);
  return {g,b,u};
}

test('新兵遇到不可通行水帶，停止後只回報一次', () => {
  const {g,b,u} = fixture();
  g.units=[u]; g.buildings=[b];
  g.world.tile=(x,y)=>({terrain:y>=16 && y<18?'water':'grass'});
  const messages=[];
  g.toast=m=>messages.push(m);
  for(let i=0;i<100;i++){g.time+=.05;g.updateUnits(.05);}
  assert.equal(u.orderFailure,'unreachable');
  assert.equal(u.state,'idle');
  assert.ok(u.y>=18);
  assert.deepEqual(messages,[t('rally.unreachable')]);
});

test('讀檔後仍能辨識集結替代落點，重新下令不沿用提示', () => {
  const {g,u}=fixture();
  const h=new Game();
  h.restore(JSON.parse(JSON.stringify(g.snapshot())));
  const v=h.units.find(o=>o.id===u.id);
  const messages=[];
  h.toast=m=>messages.push(m);
  h.stepToward=()=>'arrived';
  h.updatePlayerUnit(v,.05);
  assert.deepEqual(messages,[t('rally.short')]);
  h.commandMove([v],24,24);
  h.updatePlayerUnit(v,.05);
  assert.equal(messages.length,1);
});

test('到達集結點時不顯示受阻訊息',()=>{
  const {g,u}=fixture();
  const messages=[];
  g.toast=m=>messages.push(m);
  Object.assign(u,u.targetPos);
  g.updatePlayerUnit(u,.05);
  assert.deepEqual(messages,[]);
});
