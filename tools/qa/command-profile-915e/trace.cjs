// COMMAND-PROFILE-915E。沿用 COMMAND-STALL-73C1 受控讀檔與點擊流程。須另獲授權才可再執行。
// 從專案根目錄執行。所有包裝僅觀測這次無頭分頁，原遊戲依正常 rAF 更新。
const fs = require('node:fs');
const path = require('node:path');
const {randomUUID, createHash} = require('node:crypto');
const {execFileSync} = require('node:child_process');
const {gzipSync, gunzipSync} = require('node:zlib');
const {once} = require('node:events');
const assert = require('node:assert/strict');
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const source = 'c33aa8b7559794a4cff2290599801a440aff8b90';
const archive = 'docs/feedback/wave10-core-battery-a72e/screen-native.json.gz';
const build = '6a320d52f3e23538c011db67dc65fb1caf87c5fc';
const saveHash = '3f2681003b53b52c6c245bc60829b84d4b8b7f7eb81f4db38540fb6e2fdfffa3';
const [directory, out] = process.argv.slice(2);
const write = (file, bytes) => fs.writeFileSync(path.join(out,file),bytes,{flag:'wx'});

function init({save, prefix}) {
  localStorage.setItem('riftwatch.playtest.v227.run.v1',save);
  const raf = window.requestAnimationFrame.bind(window);
  const log = window.diagnostic = {record:false, windows:[], frame:0, inputs:[], commands:[], motions:[], draws:[]};
  const mark = name => performance.mark(prefix+name).startTime;
  window.requestAnimationFrame = function(fn) {
    if (fn.name !== 'frame') return raf(fn);
    return raf(stamp => {
      if (window.rwArm && !ageOfAsh.game.inMenu && ageOfAsh.game.phase==='wave') {
        const arm=window.rwArm;
        delete window.rwArm;
        const intent=arm();
        if (intent && intent.selectionSize===5 && intent.selected.length===5 && intent.wave===10) {
          log.origin=performance.timeOrigin;
          log.record=true;
          mark('intent');
          window.rwStallSignal(JSON.stringify({prefix,edge:'armed',intent}));
        } else window.rwStallSignal(JSON.stringify({prefix,edge:'unsafe'}));
      }
      if (!log.record) return fn(stamp);
      const id = ++log.frame;
      mark('start-'+id);
      try {return fn(stamp);} finally {mark('end-'+id);}
    });
  };
  window.addEventListener('pointerdown',e=>{
    if (!log.record) return;
    const observed = mark('dispatch');
    performance.mark(prefix+'input',{startTime:e.timeStamp});
    log.inputs.push({observed,stamp:e.timeStamp,trusted:e.isTrusted,button:e.button,
      type:e.pointerType,target:e.target.id,x:e.clientX,y:e.clientY});
  },true);
}

function observe(prefix) {
  const {game:g,renderer:r} = ageOfAsh;
  const log = window.diagnostic;
  const mark = name => performance.mark(prefix+name).startTime;
  const unit = u => ({id:u.id,x:u.x,y:u.y,state:u.state,goal:u.targetPos && {...u.targetPos}});
  const snapshot = () => ({wave:g.waveIndex+1,clock:g.waveClock,sim:g.time,phase:g.phase,frame:log.frame});
  const eligible = () => g.selection.filter(u=>u.alive && u.team==='player' && u.type==='villager');
  const goals = new Map();
  let marker;
  const issue = g.issueCommand;
  g.issueCommand = function(x,y) {
    if (!log.record) return issue.apply(this,arguments);
    const entry = mark('issue');
    const members = eligible(), former = members.map(u=>u.targetPos), prior = members.map(unit);
    const old = new Set(g.commandMarkers);
    const result = issue.apply(this,arguments);
    const returned = mark('return');
    const accepted = [];
    members.forEach((u,i)=>{
      const p = u.targetPos, prev = former[i];
      if (u.state==='move' && p?.manualGroundMove && p!==prev && (!prev || p.x!==prev.x || p.y!==prev.y)) {
        goals.set(u,p);
        accepted.push(unit(u));
      }
    });
    marker = g.commandMarkers.find(m=>!old.has(m) && !m.hostile);
    log.commands.push({...snapshot(),entry,returned,x,y,prior,accepted,
      world:g.worldAt(x,y),marker:marker && {...marker}});
    return result;
  };
  const move = g.moveAlong;
  g.moveAlong = function(u,dt) {
    if (!log.record || !goals.has(u) || goals.get(u)!==u.targetPos ||
        log.motions.some(m=>m.after.id===u.id)) return move.apply(this,arguments);
    const before = unit(u);
    const result = move.apply(this,arguments);
    if (goals.get(u)===u.targetPos && (u.x!==before.x || u.y!==before.y)) {
      const observed = mark('moved-'+u.id);
      log.motions.push({...snapshot(),observed,dt,before,after:unit(u)});
    }
    return result;
  };
  const markers = r.drawCommandMarkers;
  r.drawCommandMarkers = function(game) {
    const shown = log.record && marker && game.commandMarkers.includes(marker);
    const result = markers.apply(this,arguments);
    if (shown) {
      const observed = mark('ring-'+log.frame);
      log.draws.push({...snapshot(),observed,point:r.screen(game,marker.x,marker.y),life:marker.life,
        units:[...goals].filter(([u,p])=>u.targetPos===p).map(([u])=>unit(u))});
    }
    return result;
  };
  const draw = r.draw;
  r.draw = function() {
    const result = draw.apply(this,arguments);
    if (log.record && log.draws.at(-1)?.frame===log.frame) mark('drawn-'+log.frame);
    return result;
  };

  // 只選擇沿用存檔選取時的畫布空地，避開下方指揮區。
  window.rwArm=()=>{
    const canvas=document.querySelector('#game'), units=eligible();
    const rect=canvas.getBoundingClientRect();
    if (rect.left!==0 || rect.top!==0 || !units.length) return;
    for (let y=450;y>=250;y-=25) for (let x=1020;x>=300;x-=32) {
      const wp=g.worldAt(x,y);
      if (document.elementFromPoint(x,y)!==canvas || g.pickAt(x,y) || !g.isWalkable(wp.x,wp.y,units[0])) continue;
      if (g.units.some(u=>u.alive && Math.hypot(u.x-wp.x,u.y-wp.y)<1.6)) continue;
      if (units.some(u=>u.targetPos && Math.hypot(u.targetPos.x-wp.x,u.targetPos.y-wp.y)<2)) continue;
      return log.intent={...snapshot(),x,y,wp,selected:units.map(u=>u.id),selectionSize:g.selection.length,
        viewport:[innerWidth,innerHeight,devicePixelRatio]};
    }
  };
}

// 僅觀察原本執行的工作。傳訊與空地檢查放在計時區間外。
function watch(prefix) {
  const {game:g,renderer:r}=ageOfAsh, log=window.diagnostic;
  let serial=0;
  const notify=(key,edge)=>window.rwStallSignal(JSON.stringify({prefix,key,edge}));
  function measure(kind,fn,self,args) {
    if (!log.record || log.inputs.length || g.inMenu || g.paused || g.phase!=='wave')
      return fn.apply(self,args);
    const key=kind+'-'+(++serial);
    const {x,y,selected}=log.intent;
    const safe=g.selection.length===selected.length &&
      g.selection.every((u,i)=>u.id===selected[i] && u.alive) && !g.pickAt(x,y);
    if (safe) notify(key,'open');
    const start=performance.mark(prefix+key+'-open').startTime;
    try { return fn.apply(self,args); }
    finally {
      const end=performance.mark(prefix+key+'-close').startTime;
      log.windows.push({key,start,end,safe,frame:log.frame});
      if (safe) notify(key,'close');
    }
  }
  const draw=r.draw;
  r.draw=function(){ return measure('render',draw,this,arguments); };
  // 只在繪製回呼觸發，排除產圖的閒置回呼。
}

// Runtime.bindingCalled 的送達只用於觸發。是否重疊一律由追蹤的時間戳決定。
const micros=()=>Number(process.hrtime.bigint()/1000n);
async function sync(view) {
  const before=micros();
  const {metrics}=await view.send('Performance.getMetrics');
  const after=micros();
  return {before,after,traceUs:Math.round(metrics.find(m=>m.name==='Timestamp').value*1e6)};
}
async function singleAttempt(page,view,prefix,sample) {
  const host=sample.host={limitMs:30000,thresholdMs:50,syncBefore:await sync(view)};
  let open, alarm, timeout, finish, done=false;
  const settled=new Promise(resolve=>{finish=resolve});
  host.start=micros();
  // 為停止取樣與追蹤預留時間。超時或未命中均不重試。
  const expires=sample.capture.start+27000000;
  function close(reason) {
    if (done) return;
    done=true;
    clearTimeout(alarm);clearTimeout(timeout);
    host.stop=micros();
    host.reason=reason;
    finish();
  }
  async function send() {
    if (done || host.sent || !open) return;
    const remaining=host.thresholdMs*1000-(micros()-open.received);
    if (remaining>0) {alarm=setTimeout(send,Math.ceil(remaining/1000));return;}
    if (micros()>=expires) return close('TIME_LIMIT');
    const {x,y}=host.intent;
    host.trigger={...open};
    host.sent=micros();
    const mouse={x,y,button:'right',clickCount:1,pointerType:'mouse'};
    try {
      await view.send('Input.dispatchMouseEvent',{...mouse,type:'mousePressed',buttons:2});
      host.pressAck=micros();
      await view.send('Input.dispatchMouseEvent',{...mouse,type:'mouseReleased',buttons:0});
      host.releaseAck=micros();
      // 分析只到派送前的工作結束，收到放開回覆即停。
      close('ONE_COMMAND');
    } catch (e) {host.error=e.name;close('INPUT_FAILURE');}
  }
  function signal(e) {
    if (done || e.name!=='rwStallSignal') return;
    const data=JSON.parse(e.payload);
    if (data.prefix!==prefix) return;
    if (data.edge==='armed') {host.intent=data.intent;return;}
    if (data.edge==='unsafe') return close('NO_SAFE_TARGET');
    if (!host.intent) return;
    if (data.edge==='open' && !host.sent) {
      clearTimeout(alarm);
      open={key:data.key,received:micros()};
      alarm=setTimeout(send,host.thresholdMs);
    } else if (data.edge==='close' && open?.key===data.key) {
      if (host.trigger?.key===open.key) host.trigger.closed=micros();
      clearTimeout(alarm);
      open=null;
    }
  }
  view.on('Runtime.bindingCalled',signal);
  timeout=setTimeout(()=>close('TIME_LIMIT'),Math.max(0,(expires-micros())/1000));
  try {
    await page.locator('#btn-continue').click({timeout:8000});
    await settled;
  } finally {
    close('ABORT');
    view.off('Runtime.bindingCalled',signal);
  }
  host.syncAfter=await sync(view);
}

function filterEvents(events,prefix) {
  const list=[];
  for (const {name,ts,dur,ph,pid,tid,args={},id2} of events) {
    const data=args.data || {}, event={name,pid,tid,ph,ts,dur};
    if (name.startsWith(prefix)) {
      Object.assign(event,{navigation:data.navigationId,ms:data.startTime,callTime:data.callTime});
    } else if (name==='AnimationFrame' && (ph==='b'||ph==='e') || name==='AnimationFrame::Presentation') {
      Object.assign(event,{id:args.id,local:id2?.local,
        begin:args.begin_frame_id || args.animation_frame_timing_info?.begin_frame_id});
    } else if (name==='PipelineReporter' && (ph==='b'||ph==='e')) {
      const r=args.frame_reporter;
      Object.assign(event,{local:id2?.local,state:r?.state,missing:r?.has_missing_content,
        source:r?.frame_source,sequence:r?.frame_sequence,fork:r?.frame_type});
    } else if (name==='EventDispatch' && data.type==='pointerdown') event.type=data.type;
    else if (name==='FireAnimationFrame') event.frame=data.frame;
    else if (name==='FireIdleCallback') event.callback=data.id;
    else if (name==='FramePresented') event.environment=args.environment;
    else if (name!=='RunTask' && name!=='ThreadControllerImpl::RunTask') continue;
    list.push(event);
  }
  return list.sort((a,b)=>a.ts-b.ts);
}

// 僅保存遊戲主執行緒的同步事件。保留原始順序，B/E 以巢狀堆疊配對。
// 不匯出設定、網路內容或其他程序的引數。完整追蹤只留在本機。
function timeline(events,prefix) {
  const anchor=events.find(e=>e.name===prefix+'intent');
  if (!anchor) return [];
  const keys=['functionName','url','lineNumber','columnNumber','scriptId','stackTrace','frame'];
  return events.filter(e=>e.pid===anchor.pid && e.tid===anchor.tid && ['X','B','E'].includes(e.ph))
    .map(({name,cat,ph,ts,tts,dur,tdur,args})=>{
      const data=args?.data || args?.beginData || {};
      const fields=Object.fromEntries(keys.filter(k=>Object.hasOwn(data,k)).map(k=>[k,data[k]]));
      return {name,cat,ph,ts,tts,dur,tdur,...fields};
    });
}

async function capture() {
  assert(directory && out && !fs.existsSync(path.join(out,'sample.json.gz')));
  const bytes=execFileSync('git',['show',source+':'+archive]);
  assert.equal(sha(bytes),saveHash);
  const save=gunzipSync(bytes);
  const meta=JSON.parse(fs.readFileSync(path.join(directory,'build-metadata.json')));
  assert.equal(meta.commit,build);
  assert.equal(Object.keys(meta.files).length,172);
  for (const [file,digest] of Object.entries(meta.files)) {
    assert.equal(sha(fs.readFileSync(path.join(directory,file))),digest,file);
  }
  const run=randomUUID(), prefix='rw-'+run+'-';
  const sample={run,source,archive,saveHash,jsonHash:sha(save),build,errors:[]};
  const {chromium}=require('playwright');
  write('attempt.txt',run+'\n');
  const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true});
  try {
    const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});
    page.on('pageerror',e=>sample.errors.push(e.name));
    const cdp=await browser.newBrowserCDPSession();
    sample.browser=browser.version();
    sample.gpu=(await cdp.send('SystemInfo.getInfo')).gpu.devices.map(d=>d.deviceString);
    const origin='http://127.0.0.1:28681';
    await page.route('**/*',route=>{
      const u=new URL(route.request().url());
      const file=u.pathname==='/'?'index.html':decodeURIComponent(u.pathname.slice(1));
      if (u.origin!==origin || (file!=='build-metadata.json'&&!Object.hasOwn(meta.files,file))) return route.abort();
      return route.fulfill({path:path.join(directory,file)});
    });
    await page.addInitScript(init,{save:save.toString(),prefix});
    await page.goto(origin);
    await page.waitForFunction(()=>window.ageOfAsh?.playtestBuild?.resourceVerification);
    sample.verified=await page.evaluate(()=>ageOfAsh.playtestBuild);
    assert.equal(sample.verified.commit,build);
    assert.equal(sample.verified.resourceVerification,'SHA256_MATCH_172_FILES');
    const view=await page.context().newCDPSession(page);
    const {frameTree:{frame}}=await view.send('Page.getFrameTree');
    sample.page={frame:frame.id,navigation:frame.loaderId};
    await view.send('Runtime.enable');
    await view.send('Runtime.addBinding',{name:'rwStallSignal'});
    await view.send('Performance.enable');
    await page.evaluate(observe,prefix);
    await page.evaluate(watch,prefix);
    sample.categories='blink.user_timing,devtools.timeline,disabled-by-default-devtools.timeline.frame,benchmark,latencyInfo,cc,viz,toplevel,blink,v8,v8.execute,disabled-by-default-devtools.timeline,disabled-by-default-devtools.timeline.stack';
    await view.send('Profiler.enable');
    const intervalUs=1000;
    await view.send('Profiler.setSamplingInterval',{interval:intervalUs});
    const c=sample.capture={start:micros(),intervalUs};
    const done=once(cdp,'Tracing.tracingComplete');
    let stopping;
    function stop() {
      if (!stopping) {
        c.stopRequest=micros();
        stopping=Promise.all([
          view.send('Profiler.stop').then(r=>{c.stopAck=micros();sample.profile=r.profile;}),
          cdp.send('Tracing.end').then(()=>{c.traceEndAck=micros();})
        ]);
      }
      return stopping;
    }
    const watchdog=setTimeout(()=>{
      c.watchdog=true;
      stop().catch(e=>{sample.stopError=e.name;});
    },29000);
    try {
      await cdp.send('Tracing.start',{transferMode:'ReturnAsStream',
        traceConfig:{includedCategories:sample.categories.split(','),bufferSizeInKb:262144}});
      c.traceStartAck=micros();
      c.before=await sync(view);
      c.startRequest=micros();
      await view.send('Profiler.start');
      c.startAck=micros();
      await singleAttempt(page,view,prefix,sample);
    } finally {
      clearTimeout(watchdog);
      await stop();
    }
    c.after=await sync(view);
    sample.log=await page.evaluate(()=>{
      window.diagnostic.record=false;
      return window.diagnostic;
    });
    const [{stream,dataLossOccurred}]=await done;
    sample.lost=dataLossOccurred;
    const parts=[];
    for (;;) {
      const r=await cdp.send('IO.read',{handle:stream});
      parts.push(Buffer.from(r.data,r.base64Encoded?'base64':'utf8'));
      if (r.eof) break;
    }
    await cdp.send('IO.close',{handle:stream});
    const raw=Buffer.concat(parts);
    sample.traceSha256=sha(raw);
    write('trace-local.json.gz',gzipSync(raw));
    const events=JSON.parse(raw).traceEvents;
    sample.events=filterEvents(events,prefix);
    sample.syncEvents=timeline(events,prefix);
    console.log({run,reason:sample.host.reason,trigger:sample.host.trigger,
      frames:sample.log.frame,inputs:sample.log.inputs,orders:sample.log.commands.length,
      syncEvents:sample.syncEvents.length,samples:sample.profile.samples?.length,
      lost:sample.lost,errors:sample.errors,capture:c});
  } catch (error) {
    sample.failure=error.message.slice(0,260);
    throw error;
  } finally {
    write('sample.json.gz',gzipSync(JSON.stringify(sample)));
    await browser.close();
  }
}
capture().catch(e=>{console.error(e);process.exitCode=1;});
