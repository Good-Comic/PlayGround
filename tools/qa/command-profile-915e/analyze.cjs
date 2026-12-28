// 離線重算。只分析本次繪製所在的 FireAnimationFrame 結束到外層工作結束。
// 來源檔中的 V8 樣本、追蹤牆鐘與主執行緒計時分別處理。
const assert = require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {gunzipSync}=require('node:zlib');
const {createHash}=require('node:crypto');
const hash=b=>createHash('sha256').update(b).digest('hex');
const one=(items,label)=>{assert.equal(items.length,1,label);return items[0];};
const end=e=>e.ts+e.dur;
const within=(e,a,b)=>a<=e.ts && end(e)<=b;
function union(events) {
  let last=-Infinity, total=0;
  for (const e of [...events].sort((a,b)=>a.ts-b.ts)) {
    total+=Math.max(0,end(e)-Math.max(last,e.ts));
    last=Math.max(last,end(e));
  }
  return total;
}

// 從原追蹤另取圖片格式，僅保留對應事件及識別碼，避免保存其他分頁的引數。
function extract(s,path) {
  const bytes=gunzipSync(readFileSync(path));
  assert.equal(hash(bytes),s.traceSha256);
  const {pid,tid}=one(s.events.filter(e=>e.name==='rw-'+s.run+'-intent'),'啟用標記');
  const events=JSON.parse(bytes).traceEvents.filter(e=>e.pid===pid && e.tid===tid &&
    e.ph==='X' && ['Decode Image','Decode LazyPixelRef'].includes(e.name))
    .map(({name,ts,dur,args})=>({name,ts,dur,imageType:args?.imageType,lazyPixelRef:args?.LazyPixelRef}));
  return {run:s.run,traceSha256:s.traceSha256,pid,tid,events};
}

function analyze(s,images) {
  const {host:h,profile:v,capture:c,log,events,syncEvents}=s;
  assert.equal(s.verified.commit,s.build);
  assert.equal(s.verified.resourceVerification,'SHA256_MATCH_172_FILES');
  assert(!s.failure && !s.errors.length && s.lost===false && !c.watchdog);
  assert.equal(h.reason,'ONE_COMMAND');
  assert.equal(h.thresholdMs,50);
  assert(h.sent-h.trigger.received>=50000 && h.sent<h.trigger.closed);
  assert(h.start<h.sent && h.sent<h.pressAck && h.pressAck<=h.releaseAck && h.releaseAck<=h.stop);
  assert(Math.max(c.stopAck,c.traceEndAck)-c.start<30000000);
  assert.deepEqual(h.intent,log.intent);
  const i=one(log.inputs,'受控輸入'),cmd=one(log.commands,'命令');
  assert(i.trusted && i.target==='game' && i.button===2 && i.type==='mouse');
  assert(log.intent.wave===10 && cmd.wave===10 && cmd.phase==='wave' && !cmd.marker.hostile);
  assert([cmd,i,log.intent].every(p=>p.x===1020 && p.y===450));
  assert.deepEqual(log.intent.selected,[113,245,266,351,371]);
  assert.deepEqual(cmd.accepted.map(x=>x.id),log.intent.selected);
  assert(cmd.accepted.every(x=>x.state==='move' && x.goal.manualGroundMove));
  const mark=k=>one(events.filter(e=>e.name==='rw-'+s.run+'-'+k),k);
  const input=mark('input'),{pid,tid}=input;
  const w=one(log.windows.filter(e=>e.key===h.trigger.key),'繪製區間');
  assert(w.safe && w.key==='render-1' && w.start<i.stamp && i.stamp<w.end);
  const open=mark(w.key+'-open'),close=mark(w.key+'-close');
  assert([open,input,close,mark('dispatch'),mark('end-1')].every(e=>
    e.pid===pid && e.tid===tid && e.navigation===s.page.navigation));
  assert(open.ts<input.ts && input.ts<close.ts && close.ts<=mark('end-1').ts);
  const spans=syncEvents.filter(e=>e.ph==='X');
  const outer=(name,a,b)=>one(spans.filter(e=>e.name===name && e.ts<=a && end(e)>=b),name);
  const fire=outer('FireAnimationFrame',open.ts,mark('end-1').ts);
  assert.equal(fire.frame,s.page.frame);
  const task=outer('ThreadControllerImpl::RunTask',fire.ts,end(fire));
  const lo=end(fire),hi=end(task);
  const dispatch=one(events.filter(e=>e.name==='EventDispatch' && e.type==='pointerdown' &&
    e.pid===pid && e.tid===tid && e.ts>=mark('intent').ts),'主執行緒派送');
  assert(lo<hi && hi<=dispatch.ts && dispatch.ts<=mark('dispatch').ts);
  // 本段同步事件均為完整 X。不可把未配對 B/E 或跨界的父層當作額外子事件。
  assert(syncEvents.every(e=>e.ph==='X'|| e.ts>=hi));
  const inner=spans.filter(e=>within(e,lo,hi) && e.ts<hi);
  const select=name=>one(inner.filter(e=>e.name===name),name);
  const lifecycle=select('WebFrameWidgetImpl::UpdateLifecycle'),commit=select('Commit');
  const layers=select('LayerTreeHost::DoUpdateLayers'),pixels=select('DecodingImageGenerator::getPixels');
  const png=select('Decode Image'),lazy=select('Decode LazyPixelRef');
  assert(end(lifecycle)<=commit.ts);
  const chain=[commit,layers,pixels,lazy,select('ImageFrameGenerator::decodeAndScale'),
    select('ImageFrameGenerator::decode'),select('ImageDecoder::DecodeFrameBufferAtIndex'),png];
  for(let k=1;k<chain.length;k++) assert(within(chain[k],chain[k-1].ts,end(chain[k-1])));
  assert.equal(images.traceSha256,s.traceSha256);
  assert(images.run===s.run && pid===images.pid && tid===images.tid);
  const match=e=>one(images.events.filter(a=>e.ts===a.ts && e.name===a.name && e.dur===a.dur),e.name);
  const cuts=[lifecycle,select('Blink.Style.UpdateTime'),select('Blink.Layout.UpdateTime'),
    select('LocalFrameView::RunPaintLifecyclePhase'),...chain,select('LayerTreeHost::WaitForCommitCompletion')];
  const ticks=task.tts+task.tdur-fire.tts-fire.tdur;
  assert(Number.isSafeInteger(ticks) && ticks>0 && ticks<=hi-lo);
  for (const e of cuts) assert(Number.isSafeInteger(e.tdur) && e.tdur>=0);
  const children=inner.filter(e=>e!==layers && within(e,layers.ts,end(layers)));
  // 主機往返時間僅供辨識量測成本。用前後 CDP 時鐘讀值核對 V8 的時間域。
  const sameClock=[c.before,h.syncBefore,h.syncAfter,c.after].every(m=>m.before<=m.traceUs && m.traceUs<=m.after) &&
    c.before.traceUs<=v.startTime && v.startTime<=h.syncBefore.traceUs &&
    h.syncBefore.traceUs<lo && hi<h.syncAfter.traceUs &&
    h.syncAfter.traceUs<=v.endTime && v.endTime<=c.after.traceUs;
  assert.equal(v.timeDeltas.length,v.samples.length);
  const names=new Map(v.nodes.map(n=>[n.id,n.callFrame.functionName]));
  let t=v.startTime,negative=0;
  const hits={};
  v.timeDeltas.forEach((d,index)=>{
    t+=d;
    if (t<lo || t>=hi || !sameClock) return;
    if (d<0) negative++;
    const name=names.get(v.samples[index]);
    hits[name]=(hits[name]||0)+1;
  });
  return {run:s.run,unit:'us',pid,tid,range:'[FireAnimationFrame.end, ThreadControllerImpl::RunTask.end)',
    lo,hi,wall:hi-lo,threadTicks:ticks,eventCount:inner.length,
    fullyContainedEventUnion:union(inner),outsideContainedEvents:hi-lo-union(inner),
    outsideLifecycleAndCommit:hi-lo-union([lifecycle,commit]),
    insideLayersWithoutContainedChild:layers.dur-union(children),
    inclusiveEvents:cuts.map(e=>({name:e.name,offset:e.ts-lo,wall:e.dur,threadTicks:e.tdur})),
    imageType:match(png).imageType,lazyPixelRef:match(lazy).lazyPixelRef,
    v8:{sameClock,requestedInterval:c.intervalUs,sampleCount:v.samples.length,
      leafSamplesInRange:hits,negativeDeltasInRange:negative,
      jsAttribution:'INCONCLUSIVE'},
    instrumentation:{traceStartRoundTrip:c.traceStartAck-c.start,profilerStartRoundTrip:c.startAck-c.startRequest,
      profilerStopRoundTrip:c.stopAck-c.stopRequest,traceEndRoundTrip:c.traceEndAck-c.stopRequest,
      captureToLastAck:Math.max(c.stopAck,c.traceEndAck)-c.start,profilerSpan:v.endTime-v.startTime,
      incrementalCostInRange:'INCONCLUSIVE'},
    controlledInput:'PASS',nativeEventTree:'PASS',historicalCause:'INCONCLUSIVE',overall:'INCONCLUSIVE'};
}

if(require.main===module) {
  const [dir,raw]=process.argv.slice(2);
  const bytes=readFileSync(join(dir,'sample.json.gz'));
  const s=JSON.parse(gunzipSync(bytes));
  const result=raw ? extract(s,raw) : {sampleSha256:hash(bytes),
    ...analyze(s,JSON.parse(readFileSync(join(dir,'decode.json'))))};
  console.log(JSON.stringify(result,null,2));
}
