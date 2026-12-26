// 從專案根目錄執行。capture 使用本機既有構建，analyze 僅讀取去除參數的追蹤。
const fs = require('node:fs');
const path = require('node:path');
const {gzipSync,gunzipSync} = require('node:zlib');
const {createHash} = require('node:crypto');
const assert = require('node:assert/strict');
const {once} = require('node:events');
const prior = require('../../../docs/feedback/vision-frames-4db6/sample.json');
const hash = b => createHash('sha256').update(b).digest('hex');
const write = (name,data) => fs.writeFileSync(name,data,{flag:'wx'});
const [mode,input,out] = process.argv.slice(2);
assert(!fs.existsSync(out));

function markFrames(save) {
  localStorage.setItem('riftwatch.playtest.v227.run.v1',save);
  const raf = window.requestAnimationFrame.bind(window);
  let id = 0;
  window.requestAnimationFrame = fn => {
    if (fn.name !== 'frame') return raf(fn);
    return raf(stamp => {
      if (!window.gapTrace) return fn(stamp);
      const name = 'rw-gap-' + (++id);
      performance.mark(name+'-start');
      fn(stamp);
      performance.mark(name+'-end');
    });
  };
}
async function capture() {
  const meta = JSON.parse(fs.readFileSync(path.join(input,'build-metadata.json')));
  const bytes = fs.readFileSync(prior.save);
  assert.equal(hash(bytes),prior.saveSha256);
  assert.equal(meta.commit,prior.source);
  const browser = await require('playwright').chromium.launch({executablePath:'/usr/bin/chromium',headless:true});
  try {
    const browserCDP = await browser.newBrowserCDPSession();
    const devices = (await browserCDP.send('SystemInfo.getInfo')).gpu.devices.map(d=>d.deviceString);
    const page = await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});
    const errors = [];
    page.on('pageerror',e=>errors.push(e.name));
    const origin = 'http://127.0.0.1:28150';
    await page.route('**/*',route=>{
      const u = new URL(route.request().url());
      const file = u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname.slice(1));
      if (u.origin !== origin || (file !== 'build-metadata.json' && !Object.hasOwn(meta.files,file))) return route.abort();
      return route.fulfill({path:path.join(input,file)});
    });
    await page.addInitScript(markFrames,gunzipSync(bytes).toString());
    await page.goto(origin);
    await page.waitForFunction(()=>window.ageOfAsh?.playtestBuild?.resourceVerification);
    const build = await page.evaluate(()=>ageOfAsh.playtestBuild);
    assert.deepEqual(build,prior.build);
    await page.locator('#btn-continue').click();
    await page.waitForFunction(()=>!ageOfAsh.game.inMenu && ageOfAsh.game.phase === 'wave');
    await page.waitForTimeout(1200);
    const categories = 'blink.user_timing,devtools.timeline,toplevel,cc,viz,gpu,renderer.scheduler';
    await browserCDP.send('Tracing.start',{categories,transferMode:'ReturnAsStream'});
    function state(active) {
      window.gapTrace = active;
      const g = ageOfAsh.game;
      return {wave:g.waveIndex+1,sim:g.time,phase:g.phase,seed:g.seed,viewport:[innerWidth,innerHeight,devicePixelRatio]};
    }
    const start = await page.evaluate(state,true);
    await page.waitForTimeout(3200);
    const end = await page.evaluate(state,false);
    const done = once(browserCDP,'Tracing.tracingComplete');
    await browserCDP.send('Tracing.end');
    const [{stream,dataLossOccurred}] = await done;
    const parts = [];
    for (;;) {
      const r = await browserCDP.send('IO.read',{handle:stream});
      parts.push(Buffer.from(r.data,r.base64Encoded?'base64':'utf8'));
      if (r.eof) break;
    }
    await browserCDP.send('IO.close',{handle:stream});
    const raw = Buffer.concat(parts);
    const {traceEvents} = JSON.parse(raw);
    // 不封存事件參數、網址或其他頁面。保留相關執行緒的時間戳與完整區間。
    const marks = traceEvents.filter(e=>e.cat==='blink.user_timing' && /^rw-gap-\d+-(start|end)$/.test(e.name));
    assert(marks.length>=4);
    const pid = marks[0].pid, tid = marks[0].tid;
    assert(marks.every(e=>e.pid===pid && e.tid===tid));
    const threads = traceEvents.filter(e=>e.ph==='M' && e.name==='thread_name')
      .map(e=>[e.pid,e.tid,e.args.name])
      .filter(([p,t,name])=>p===pid && (t===tid || name==='Compositor' || name.startsWith('ThreadPoolForegroundWorker'))
        || /^(CrGpuMain|VizCompositorThread|CompositorGpuThread)$/.test(name));
    const allowed = new Set(threads.map(([p,t])=>p+':'+t));
    const first = Math.min(...marks.map(e=>e.ts)), last = Math.max(...marks.map(e=>e.ts));
    const spans = traceEvents.filter(e=>e.ph==='X' && e.dur>0 && e.ts<last && e.ts+e.dur>first
      && allowed.has(e.pid+':'+e.tid)).map(e=>[e.pid,e.tid,e.ts,e.dur,e.name,e.tdur??null]);
    const result = {chromium:browser.version(),devices,build,saveSha256:hash(bytes),errors,start,end,
      categories,rawSha256:hash(raw),dataLossOccurred,pid,tid,threads,marks:marks.map(e=>[e.ts,e.name]),
      columns:['pid','tid','tsUs','durUs','name','threadDurUs'],spans};
    write(out,gzipSync(JSON.stringify(result)));
    console.log({start,end,events:spans.length,marks:marks.length,errors,dataLossOccurred});
  } finally { await browser.close(); }
}
if (mode==='capture') capture().catch(e=>{console.error(e);process.exitCode=1;});

// 以下所有運算使用追蹤的單調時鐘，單位微秒。裁到區間內，再按聯集去除巢狀重複。
function union(spans) {
  const result = [];
  for (const [lo,hi] of spans.sort((a,b)=>a[0]-b[0])) {
    if (hi <= lo) continue;
    const last = result.at(-1);
    if (last && lo <= last[1]) last[1] = Math.max(last[1],hi);
    else result.push([lo,hi]);
  }
  return result;
}
function duration(spans) {
  return union(spans).reduce((sum,[a,b])=>sum+b-a,0);
}
function intersect(a,b) {
  return a.flatMap(([s,e])=>b.map(([x,y])=>[Math.max(s,x),Math.min(e,y)]));
}
function analyze() {
  assert.equal(duration([[1,8],[2,4],[6,10],[12,13]]),10);
  assert.equal(duration(intersect([[0,4],[8,12]],[[1,9]])),4);
  const data = fs.readFileSync(input);
  const d = JSON.parse(gunzipSync(data));
  assert.deepEqual(d.errors,[]);
  assert.equal(d.dataLossOccurred,false);
  assert.deepEqual(d.build,prior.build);
  assert.equal(d.saveSha256,prior.saveSha256);
  for (const state of [d.start,d.end]) {
    assert.equal(state.wave,10);
    assert.equal(state.phase,'wave');
    assert.equal(state.seed,prior.sample.seed);
    assert.deepEqual(state.viewport,[1440,900,1]);
  }
  assert(d.end.sim>d.start.sim);
  const names = new Map(d.threads.map(([p,t,n])=>[p+':'+t,n]));
  assert.equal(names.get(d.pid+':'+d.tid),'CrRendererMain');
  const marks = d.marks.sort((a,b)=>a[0]-b[0]);
  assert(marks.length>=4 && marks.length%2===0);
  for (let i=0;i<marks.length;i++) {
    assert.equal(marks[i][1],'rw-gap-'+(1+Math.floor(i/2))+(i%2?'-end':'-start'));
    if (i) assert(marks[i][0]>marks[i-1][0]);
  }
  const rows = [];
  for (let i=0;i+2<marks.length;i+=2) {
    const [[start],[from],[to]] = marks.slice(i,i+3);
    const spans = (thread,event) => union(d.spans.filter(([p,t,s,len,name])=>
      (thread==='main' ? p===d.pid && t===d.tid : names.get(p+':'+t)===thread)
      && name===event && s<to && s+len>from).map(([,,s,len])=>[Math.max(from,s),Math.min(to,s+len)]));
    const task = 'ThreadControllerImpl::RunTask';
    const main = spans('main',task);
    const idle = spans('main','FireIdleCallback');
    const js = spans('main','FunctionCall');
    const layers = spans('main','LayerTreeHost::DoUpdateLayers');
    const compositor = spans('Compositor',task), viz = spans('VizCompositorThread',task);
    const r = {id:i/2+1,start,from,to,gap:to-start,callback:from-start,outside:to-from,
      mainTask:duration(main),uncovered:to-from-duration(main),idleCallback:duration(idle),
      functionCall:duration(js),idleFunction:duration(intersect(idle,js)),layers:duration(layers),
      compositor:duration(compositor),viz:duration(viz),
      mainAndCompositors:duration(intersect(main,[...compositor,...viz]))};
    assert(r.uncovered>=0 && r.mainTask>0 && r.idleFunction<=r.idleCallback);
    assert(r.gap===r.callback+r.mainTask+r.uncovered);
    rows.push(r);
  }
  const historical = prior.sample.times.map(([id,gap,callback,vision])=>
    ({id,gap,callback,vision,outside:gap-callback})).sort((a,b)=>b.outside-a.outside)[0];
  assert.equal(historical.id,44);
  assert.equal(historical.outside.toFixed(1),'223.1');
  const ranked = [...rows].sort((a,b)=>b.outside-a.outside);
  const result = {status:'PASS',attribution44:'INCONCLUSIVE',historicalMs:historical,
    eventsSha256:hash(data),units:'us',longestOutside:ranked[0].id,
    idleCount:rows.filter(r=>r.idleCallback>0).length,rows};
  write(out,JSON.stringify(result,null,2)+'\n');
  console.log(ranked.slice(0,3),result.idleCount,rows.length);
}
if(mode==='analyze') analyze();
else if(mode!=='capture') throw Error('請使用 capture 或 analyze');
