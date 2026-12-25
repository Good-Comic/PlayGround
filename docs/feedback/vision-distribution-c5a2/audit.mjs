// 從專案根目錄執行。僅讀取封存資料，輸出 JSON 至標準輸出，摘要至標準錯誤。
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {UNIT_TYPES, BUILDING_TYPES, CIVILIZATIONS} from '../../../js/data.js';
import {HALF_W, HALF_H, iso} from '../../../js/utils.js';
import {sightRadius} from '../../../js/visibility.js';
import {clipVisionCircles, pruneVisionCircles} from '../../../js/vision-mask.js';

const saves = [
  'battle-line-61ac/evidence/native-save.json.gz',
  'tactical-pause-a82d/evidence/native-save.json.gz',
  'core-source-state-7b26d9a1/source-save.json.gz',
  'counter-followup-9d31b7e4/browser-r2/mid-battle-save.json.gz',
  'natural-7e91/evidence/natural/latest-native-wave5-save.json',
  'wave5-budget-8b42a9c1/browser/boss-visible.json.gz',
  'wave7-settlement-71b9/wave771b9-checkpoint45.json.gz',
  'wave8-front-38e2/checkpoint45.json.gz',
  'wave9-defense-b170/checkpoint45.json.gz',
  'wave10-finish-d07c/checkpoint45.json.gz',
  'wave10-core-battery-a72e/screen-native.json.gz',
  'wave10-core-battery-a72e/postboss-native.json.gz',
];
const read = path => readFileSync('docs/feedback/' + path);
const hash = data => createHash('sha256').update(data).digest('hex');
const axis = JSON.parse(read('vision-axis-7a42d9b1/performance.json'));
const dynamic = axis.rows.filter(r => r.mode === 'after').map(
  ({n,runId,source,sceneSha256,aliveStart,aliveEnd,visionCache}) =>
    ({n,runId,source,sceneSha256,aliveStart,aliveEnd,visionCache}));
for (const row of dynamic) {
  const path = 'vision-axis-7a42d9b1/raw-' + row.n + '-' + row.runId + '.json.gz';
  const bytes = read(path);
  const raw = JSON.parse(gunzipSync(bytes));
  assert.deepEqual(Object.keys(raw).sort(),['frames','subsystems','timeline']);
  assert(raw.frames.every(Number.isFinite));
  row.archive = {path,sha256:hash(bytes),frameIntervals:raw.frames.length,
    timelineKeys:[...new Set(raw.timeline.flatMap(t => Object.keys(t)))],
    subsystems:Object.keys(raw.subsystems)};
}
const reference = JSON.parse(read('vision-pair-7fb2/timing.json')).counts;
const mask = readFileSync('js/vision-mask.js','utf8');
const renderer = readFileSync('js/renderer.js','utf8');
// 只記錄原程式確實走到的比較，不提前跳過。全部斜邊計算另計，含遞迴覆蓋判定。
const anchor = 'const distance = Math.hypot(x, y);';
assert.equal(mask.split(anchor).length, 2);
const measured = 'export const count = {};\n' + mask.replace(anchor, `
  const group = count[source.kind + '_' + other.kind];
  group.pairs++;
  count.pairs++;
  if (Math.abs(x) > other.radius + expanded || Math.abs(y) > other.radius + expanded) {
    group.reject++;
    count.reject++;
  }
  ` + anchor).replaceAll('Math.hypot(', '(count.all++, Math.hypot)(');
const tracked = await import('data:text/javascript;base64,' + Buffer.from(measured).toString('base64'));

// 擷取同版的兩個原始方法，略去無關圖集與瀏覽器相依。停在覆蓋裁剪之後，不做畫布計時。
function method(name) {
  const start = renderer.indexOf('\n  ' + name + '(');
  const end = renderer.indexOf('\n  }', start);
  assert(start >= 0 && end > start);
  return renderer.slice(start, end + 4);
}
const project = new Function('iso','HALF_W','HALF_H','clipVisionCircles','pruneVisionCircles',
  'return {' + method('screen') + ',' + method('drawVisibility') + '}');
const histogram = rows => Object.fromEntries(Object.entries(Object.groupBy(rows, r => r.type))
  .map(([type, group]) => [type,group.length]));
function inspect(game, w, h) {
  const entities = [...game.units,...game.buildings];
  const count = tracked.count;
  count.all = count.pairs = count.reject = 0;
  for (const key of ['unit_unit','unit_building','building_unit','building_building'])
    count[key] = {pairs:0,reject:0};
  const done = Symbol();
  let result;
  const view = project(iso, HALF_W, HALF_H, (circles,width,height) => {
    assert.equal(circles.length,entities.length);
    circles.forEach((c,i) => {
      assert(Object.values(c).every(Number.isFinite) && c.radius > 0);
      c.kind = entities[i].kind;
      c.type = entities[i].type;
    });
    return clipVisionCircles(circles,width,height);
  }, (clipped,inset) => {
    const retained = pruneVisionCircles(clipped,inset);
    const observed = tracked.pruneVisionCircles(clipped,inset);
    assert.equal(observed.length,retained.length);
    observed.forEach((c,i) => assert.equal(c,retained[i]));
    assert(count.reject <= count.pairs && count.pairs <= count.all);
    result = {w,h,clipped:clipped.length,retained:retained.length,
      clippedTypes:histogram(clipped),retainedTypes:histogram(retained),...structuredClone(count)};
    throw done;
  });
  Object.assign(view,{w,h,visionLayer:{width:w,height:h}});
  try { view.drawVisibility(game); } catch (err) { if (err !== done) throw err; }
  assert(result);
  return result;
}
function sample(path, control = false) {
  const bytes = read(path);
  const s = JSON.parse(path.endsWith('.gz') ? gunzipSync(bytes) : bytes);
  const civ = CIVILIZATIONS.find(c => c.id === s.civId);
  assert(civ && s.camera.zoom > 0 && s.effects);
  const units = s.units.filter(e => e.alive && e.team === 'player')
    .map(e => ({...e, kind:'unit', typeDef:UNIT_TYPES[e.type]}));
  const buildings = s.buildings.filter(e => e.alive !== false && (e.team || 'player') === 'player')
    .map(e => {
      const def = BUILDING_TYPES[e.type];
      return {...e,kind:'building',team:'player',alive:true,typeDef:def,w:def.w,h:def.h};
    });
  const enemies = s.units.filter(e => e.alive && e.team === 'enemy').length;
  assert(units.every(e => e.typeDef));
  if (!control) assert(s.phase === 'wave' && enemies > 0,path);
  const game = {civ,effects:s.effects,camera:s.camera,units,buildings,sightRadius(e){return sightRadius(this,e)}};
  delete s.savedAt;
  const sceneSha256 = hash(JSON.stringify(s));
  return {path,sha256:hash(bytes),sceneSha256,match:dynamic.some(r => r.sceneSha256 === sceneSha256),
    seed:s.seed,civ:s.civId,wave:s.waveIndex+1,time:s.time,camera:s.camera,
    units:units.length,buildings:buildings.length,enemies,unitTypes:histogram(units),buildingTypes:histogram(buildings),
    views:[inspect(game,1440,900),inspect(game,1280,720)]};
}
const battle = saves.map(path => sample(path));
const controls = [100,200].map(n => sample('flank-route-3c87d1e5/perf/initial-'+n+'-B1.json.gz',true));
const pct = (a,b) => b ? (a*100/b).toFixed(2)+'%' : '—';
const sum = (rows,key) => rows.reduce((s,r) => s+r[key],0);
const report = rows => {
  const pairs=sum(rows,'pairs'), reject=sum(rows,'reject'), all=sum(rows,'all');
  return [reject,pairs,pct(reject,pairs),all,pct(reject,all)];
};
console.error('波次 種子 玩家單位 建築 敵軍 裁後 保留 排除 圓心比較 比率 全部斜邊 比率 來源');
for (const r of [...battle,...controls]) {
  const v = r.views[0];
  console.error(r.wave,r.seed,r.units,r.buildings,r.enemies,v.clipped,v.retained,...report([v]),r.path);
}
for (const i of [0,1]) {
  const views = battle.map(r => r.views[i]);
  const rates = views.map(v => v.reject/v.all).sort((a,b) => a-b);
  const mid = Math.floor(rates.length/2);
  const median = rates.length % 2 ? rates[mid] : (rates[mid-1]+rates[mid])/2;
  console.error(views[0].w,...report(views),'占全部比率最小／中位／最大',
    ...[rates[0],median,rates.at(-1)].map(v => pct(v,1)));
  for (const key of ['unit_unit','unit_building','building_unit','building_building']) {
    const groups = views.map(v => v[key]);
    console.error(key,sum(groups,'reject'),sum(groups,'pairs'),pct(sum(groups,'reject'),sum(groups,'pairs')));
  }
}
console.error('第十波',...report(battle.filter(r => r.wave === 10).map(r => r.views[0])));
console.error('封存視野呼叫次數',sum(dynamic.map(r => r.visionCache),'calls'));
console.error('相同起始雜湊數',[...battle,...controls].filter(s => s.match).length);
console.log(JSON.stringify({node:process.version,mask:hash(mask),renderer:hash(renderer),
  dynamic,reference,battle,controls},null,2));
