// 僅離線讀取同一份樣本，不啟動瀏覽器。追蹤單位為微秒。
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const {gunzipSync} = require('node:zlib');
const sha = b => createHash('sha256').update(b).digest('hex');
const one = (items,label) => {
  assert.equal(items.length,1,label);
  return items[0];
};
const ordered = (...ts) => assert(ts.every((t,i)=>Number.isFinite(t) && (!i || t>=ts[i-1])),'時間順序');
const dist = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
const range = values => {
  const sorted = values.slice().sort((a,b)=>a-b);
  const quantile = p => sorted[Math.ceil(sorted.length*p)-1];
  return {count:values.length,p50:quantile(.5),p95:quantile(.95),maximum:sorted.at(-1)};
};

function analyze(sample) {
  const {run,log,events,page} = sample;
  assert(!sample.failure && !sample.lost && !sample.errors.length);
  assert.equal(sample.verified.commit,sample.build);
  assert.equal(sample.verified.resourceVerification,'SHA256_MATCH_172_FILES');
  const input = one(log.inputs,'單一輸入'), cmd = one(log.commands,'單一命令');
  assert(input.trusted && input.button===2 && input.type==='mouse' && input.target==='game');
  assert(log.intent.wave===10 && cmd.wave===10 && cmd.phase==='wave');
  assert([input,cmd].every(p=>dist(log.intent,p)===0));
  assert(!cmd.marker.hostile && dist(cmd.marker,cmd.world)<1e-6 && dist(cmd.world,log.intent.wp)<.01);
  assert.deepEqual(cmd.accepted.map(u=>u.id),log.intent.selected);
  assert.equal(new Set(log.intent.selected).size,5);
  for (const u of cmd.accepted) {
    const old=one(cmd.prior.filter(p=>p.id===u.id),'舊目標');
    assert(u.state==='move' && u.goal.manualGroundMove && dist(old.goal,u.goal)>1);
  }
  const prefix='rw-'+run+'-';
  const marks=events.filter(e=>e.name.startsWith(prefix));
  const mark=name=>one(marks.filter(e=>e.name===prefix+name),name);
  const origin=mark('input'), t0=origin.ts;
  const main=e=>e.pid===origin.pid && e.tid===origin.tid;
  assert(marks.every(m=>main(m) && m.navigation===page.navigation));
  assert.equal(origin.ms,input.stamp);
  // DOM 時戳有精度限制。檢查同一分頁的相對時間，禁止用 mark 呼叫時間代替事件時間。
  for (const [name,ms] of [['dispatch',input.observed],['issue',cmd.entry],['return',cmd.returned]]) {
    assert.equal(mark(name).ms,ms);
    assert(Math.abs((ms-input.stamp)*1000-(mark(name).ts-t0))<250);
  }
  const dispatch=one(events.filter(e=>main(e) && e.name==='EventDispatch' && e.type==='pointerdown'),'派送');
  const interval = i => ({id:i, start:mark('start-'+i).ts,end:mark('end-'+i).ts});
  const frames = Array.from({length:log.frame},(_,i)=>interval(i+1));
  ordered(...frames.flatMap(f=>[f.start,f.end]));
  const previous=interval(cmd.frame);
  ordered(mark('intent').ts,t0,dispatch.ts,mark('dispatch').ts,mark('issue').ts,mark('return').ts,
    dispatch.ts+dispatch.dur,interval(cmd.frame+1).start);
  const motions=log.motions.map(m=>{
    const u=one(cmd.accepted.filter(u=>u.id===m.after.id),'接令單位');
    assert(m.dt>0 && m.before.id===u.id && dist(m.before,m.after)>0);
    assert.deepEqual(m.before.goal,u.goal);
    assert.deepEqual(m.after.goal,u.goal);
    const stamp=mark('moved-'+u.id);
    assert.equal(stamp.ms,m.observed);
    const frame=interval(m.frame);
    const draw=one(log.draws.filter(d=>d.frame===m.frame),'移動後的標記');
    assert(draw.life>0 && dist(draw.point,input)<1);
    assert.deepEqual(one(draw.units.filter(a=>a.id===u.id),'繪製時的單位'),m.after);
    ordered(mark('return').ts,frame.start,stamp.ts,mark('ring-'+m.frame).ts,mark('drawn-'+m.frame).ts,frame.end);
    return {id:u.id,frame:m.frame,elapsed:stamp.ts-t0};
  }).sort((a,b)=>a.elapsed-b.elapsed);
  assert.equal(new Set(motions.map(m=>m.id)).size,5);
  const first=motions[0], response=interval(first.frame);
  const fire=one(events.filter(e=>main(e) && e.name==='FireAnimationFrame' && e.frame===page.frame &&
    e.ts<=response.start && e.ts+e.dur>=response.end),'同一主框架回呼');

  // 以同執行緒的成對起訖包住回呼。以動畫 ID 查呈現，不能拿最近一次呈現或繪製返回充當。
  const spanEnd = start => events.find(e=>e.name===start.name && e.pid===start.pid && e.tid===start.tid &&
    e.local===start.local && e.ph==='e' && e.ts>start.ts)?.ts;
  const af=one(events.filter(e=>main(e) && e.name==='AnimationFrame' && e.ph==='b' &&
    e.ts<=fire.ts && spanEnd(e)>=fire.ts+fire.dur),'動畫影格');
  assert(af.id && af.begin);
  const feedback = events.filter(e=>main(e) && e.name==='AnimationFrame::Presentation' &&
    e.local===af.local && e.id===af.id && e.ts>=response.end);
  const reports = events.filter(e=>e.name==='PipelineReporter' && e.ph==='b' && e.pid===af.pid &&
    e.source===af.begin.source_id && e.sequence===af.begin.sequence_number &&
    e.state==='STATE_PRESENTED_ALL' && !e.missing && e.fork!=='FORKED');
  const presented = feedback.length===1 && reports.length===1 && spanEnd(reports[0])===feedback[0].ts;
  const busy=events.filter(e=>main(e) && e.ph==='X' && e.name==='ThreadControllerImpl::RunTask' &&
    e.ts<=previous.start && e.ts+e.dur>=previous.end && e.ts<=t0 && e.ts+e.dur>t0);
  return {
    run,unit:'us',base:'pointerdown.timeStamp',inputTraceTs:t0,
    stages:{INTENT:mark('intent').ts-t0,COMMAND_SENT:0,COMMAND_ACCEPTED:mark('return').ts-t0,
      EXECUTED:first.elapsed,EFFECT_OBSERVED:presented ? feedback[0].ts-t0 : null},
    eventDispatch:dispatch.ts-t0,listener:mark('dispatch').ts-t0,issue:mark('issue').ts-t0,
    previousCallbackEnd:previous.end-t0,previousTaskEnd:busy.length===1 ? busy[0].ts+busy[0].dur-t0 : null,
    motions,firstFrame:{...response,start:response.start-t0,end:response.end-t0,
      ring:mark('ring-'+first.frame).ts-t0,drawn:mark('drawn-'+first.frame).ts-t0,
      animationId:af.id,begin:af.begin,feedbackBegin:feedback[0]?.begin,
      pipeline:presented ? reports[0].state : null},
    callback:range(frames.map(f=>f.end-f.start)),
    interval:range(frames.slice(1).map((f,i)=>f.start-frames[i].start)),
    browserPresentation:presented ? 'PASS':'INCONCLUSIVE',markerVisibility:'INCONCLUSIVE',
    slowFrameCausality:'INCONCLUSIVE',hardwareDisplay:'NOT_TESTED'
  };
}

if (require.main===module) {
  const [directory,output]=process.argv.slice(2);
  const bytes=fs.readFileSync(path.join(directory,'sample.json.gz'));
  const sample=JSON.parse(gunzipSync(bytes));
  assert.equal(sha(fs.readFileSync(path.join(directory,'after.png'))),sample.afterSha256);
  const result=analyze(sample);
  fs.writeFileSync(output,JSON.stringify({sampleSha256:sha(bytes),...result},null,2)+'\n',{flag:'wx'});
}
module.exports=analyze;
