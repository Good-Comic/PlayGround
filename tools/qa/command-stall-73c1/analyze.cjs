// 只用同次播放的原始時間，不啟動瀏覽器，也不跨樣本配對。
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {gunzipSync}=require('node:zlib');
const frameAnalysis=require('../command-frame-68af/analyze.cjs');
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const one=(a,label)=>{assert.equal(a.length,1,label);return a[0];};
const ordered=(...ts)=>assert(ts.every((t,i)=>Number.isSafeInteger(t) && (!i || t>=ts[i-1])),'時間順序');

// CDP 的 JSON 與頁面回傳的毫秒數可能相差最後一位。只容許相鄰浮點數，
// 且必須精確符合 15 位有效數字的序列化。原始整數微秒及頁面紀錄一律不動。
function compareMs(mark,value) {
  assert(Number.isFinite(value) && value>=0);
  if (mark.ms===value) return mark;
  assert.equal(mark.ms,Number(value.toPrecision(15)),mark.name);
  const bits=x=>new BigUint64Array(new Float64Array([x]).buffer)[0];
  const d=bits(mark.ms)-bits(value);
  assert(d===1n || d===-1n,mark.name);
  return {...mark,ms:value};
}

function analyze(sample) {
  const {events,run,host,log,page}=sample;
  const unknown=reason=>({run,overlap:'INCONCLUSIVE',reason});
  if (sample.failure || sample.lost!==false || sample.errors.length) return unknown('TRACE_INCOMPLETE');
  if (host.reason!=='ONE_COMMAND' || !host.trigger || !host.sent) return unknown(host.reason);
  const trigger=host.trigger;
  assert.equal(host.limitMs,30000);
  assert.equal(host.thresholdMs,50);
  ordered(host.start,trigger.received,host.sent,host.pressAck,host.releaseAck,host.stop);
  assert(host.sent-host.start<host.limitMs*1000 && host.sent-trigger.received>=host.thresholdMs*1000);
  ordered(host.syncBefore.before,host.syncBefore.traceUs,host.syncBefore.after,host.start,
    host.stop,host.syncAfter.before,host.syncAfter.traceUs,host.syncAfter.after);
  assert.deepEqual(log.intent,host.intent);
  const input=one(log.inputs,'右鍵輸入'), cmd=one(log.commands,'遊戲命令');
  const w=one(log.windows.filter(v=>v.key===trigger.key),'觸發區間');
  assert(w.safe && /^(render|atlas)-\d+$/.test(w.key));
  const prefix='rw-'+run+'-';
  const mark=name=>one(events.filter(e=>e.name===prefix+name),name);
  const open=mark(w.key+'-open'), close=mark(w.key+'-close');
  const origin=mark('input'), t=origin.ts;
  const main=e=>e.pid===origin.pid && e.tid===origin.tid && e.ph==='X';
  compareMs(open,w.start);
  compareMs(close,w.end);
  const armed=mark('intent').ts;
  ordered(armed,open.ts,close.ts);
  if (!(open.ts<t && t<close.ts && w.start<input.stamp && input.stamp<w.end &&
      close.ts-open.ts>=host.thresholdMs*1000)) return unknown('NO_LONG_CALLBACK_OVERLAP');

  const render=w.key.startsWith('render-');
  const callback=one(events.filter(e=>main(e) && e.ts<=open.ts && e.ts+e.dur>=close.ts &&
    (render ? e.name==='FireAnimationFrame' && e.frame===page.frame : e.name==='FireIdleCallback')),'回呼');
  const task=one(events.filter(e=>main(e) && e.name==='ThreadControllerImpl::RunTask' &&
    e.ts<=callback.ts && callback.ts+callback.dur<=e.ts+e.dur),'主執行緒工作');
  const dispatch=one(events.filter(e=>main(e) && e.name==='EventDispatch' &&
    e.type==='pointerdown' && e.ts>=armed),'啟用後的派送');
  ordered(task.ts,callback.ts,open.ts,t,close.ts,callback.ts+callback.dur,task.ts+task.dur,
    dispatch.ts,mark('dispatch').ts,origin.callTime,mark('issue').ts);
  if (render) ordered(mark('start-'+w.frame).ts,open.ts,t,close.ts,mark('end-'+w.frame).ts,
    callback.ts+callback.dur);
  // 排除啟用前「繼續遊戲」的點擊。沿用接令、目標物件、位移和呈現配對的檢查。
  const ms=new Map([['input',input.stamp],['dispatch',input.observed],['issue',cmd.entry],
    ['return',cmd.returned],...log.motions.map(m=>['moved-'+m.after.id,m.observed])]);
  const adjacent=[];
  const scoped=events.filter(e=>e.name!=='EventDispatch'||e.ts>=armed).map(e=>{
    if (!e.name.startsWith(prefix)) return e;
    const key=e.name.slice(prefix.length);
    if (!ms.has(key)) return e;
    const checked=compareMs(e,ms.get(key));
    if (checked!==e) adjacent.push(key);
    return checked;
  });
  const result=frameAnalysis({...sample,events:scoped});
  assert.equal(result.eventDispatch,dispatch.ts-t);
  if (render) assert.equal(result.previousTaskEnd,task.ts+task.dur-t);
  return {...result,overlap:'PASS',mainThreadBusyAtInput:'PASS',adjacentMsFields:adjacent,
    hostDurations:{total:host.stop-host.start,openNoticeToSend:host.sent-trigger.received,
      sendToPressAck:host.pressAck-host.sent,sendToReleaseAck:host.releaseAck-host.sent},
    window:{key:w.key,frame:w.frame,open:open.ts-t,close:close.ts-t,duration:close.ts-open.ts,
      pid:origin.pid,tid:origin.tid,callback:callback.name,callbackEnd:callback.ts+callback.dur-t,
      taskStart:task.ts-t,taskEnd:task.ts+task.dur-t,markCall:origin.callTime-t},
    untilEventDispatch:{insideDrawOrIdle:close.ts-t,remainingCallback:callback.ts+callback.dur-close.ts,
      remainingTask:task.ts+task.dur-callback.ts-callback.dur,afterTask:dispatch.ts-task.ts-task.dur}};
}
if (require.main===module) {
  const [dir,output]=process.argv.slice(2);
  const bytes=fs.readFileSync(path.join(dir,'sample.json.gz'));
  const sample=JSON.parse(gunzipSync(bytes));
  if (sample.afterSha256) assert.equal(sha(fs.readFileSync(path.join(dir,'after.png'))),sample.afterSha256);
  const result=analyze(sample);
  fs.writeFileSync(output,JSON.stringify({sampleSha256:sha(bytes),...result},null,2)+'\n',{flag:'wx'});
}
module.exports=analyze;
