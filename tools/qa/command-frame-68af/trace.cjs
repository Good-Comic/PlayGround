// 從專案根目錄執行。所有包裝僅觀測這次無頭分頁，原遊戲依正常 rAF 更新。
const fs = require('node:fs');
const path = require('node:path');
const {randomUUID, createHash} = require('node:crypto');
const {execFileSync} = require('node:child_process');
const {gzipSync, gunzipSync} = require('node:zlib');
const {once} = require('node:events');
const assert = require('node:assert/strict');
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const source = '94cdeee6bd5fbccca1f9ea7bfb1fb786bde8fcee';
const archive = 'docs/feedback/wave10-core-battery-a72e/screen-native.json.gz';
const build = '6a320d52f3e23538c011db67dc65fb1caf87c5fc';
const saveHash = '3f2681003b53b52c6c245bc60829b84d4b8b7f7eb81f4db38540fb6e2fdfffa3';
const [directory, out] = process.argv.slice(2);
const write = (file, bytes) => fs.writeFileSync(path.join(out,file),bytes,{flag:'wx'});

function init({save, prefix}) {
  localStorage.setItem('riftwatch.playtest.v227.run.v1',save);
  const raf = window.requestAnimationFrame.bind(window);
  const log = window.diagnostic = {record:false, frame:0, inputs:[], commands:[], motions:[], draws:[]};
  const mark = name => performance.mark(prefix+name).startTime;
  window.requestAnimationFrame = function(fn) {
    if (fn.name !== 'frame') return raf(fn);
    return raf(stamp => {
      if (!log.record) return fn(stamp);
      const id = ++log.frame;
      mark('start-'+id);
      // 只通知外部傳送端。遊戲迴圈不等候滑鼠，不插入延遲。
      if (id===3) console.debug(prefix+'ready');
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

  // 只讀選取與地形。以當下滑鼠能點到的畫布空地為準，無須另行選兵或下達測試指令。
  const canvas = document.querySelector('#game');
  const rect = canvas.getBoundingClientRect();
  const units = eligible();
  for (const dy of [0,52,-52,104,-104,156]) for (const dx of [0,-64,64,128,-128,192,-192,256,-256]) {
    const x = 720+dx, y = 468+dy;
    if (document.elementFromPoint(x,y)!==canvas) continue;
    const sx=x-rect.left, sy=y-rect.top, wp=g.worldAt(sx,sy);
    if (g.pickAt(sx,sy) || !units.length || !g.isWalkable(wp.x,wp.y,units[0])) continue;
    if (g.units.some(u=>u.alive && Math.hypot(u.x-wp.x,u.y-wp.y)<1.2)) continue;
    if (units.some(u=>u.targetPos && Math.hypot(u.targetPos.x-wp.x,u.targetPos.y-wp.y)<2)) continue;
    return log.intent = {...snapshot(),x,y,wp,selected:units.map(u=>u.id),selectionSize:g.selection.length,
      viewport:[innerWidth,innerHeight,devicePixelRatio]};
  }
  throw Error('無可用的選取或空地，不送指令');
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
    else if (name==='FramePresented') event.environment=args.environment;
    else if (name!=='RunTask' && name!=='ThreadControllerImpl::RunTask') continue;
    list.push(event);
  }
  return list.sort((a,b)=>a.ts-b.ts);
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
    await page.locator('#btn-continue').click();
    await page.waitForFunction(()=>!ageOfAsh.game.inMenu && ageOfAsh.game.phase==='wave');
    await page.waitForTimeout(1200);
    const view=await page.context().newCDPSession(page);
    const {frameTree:{frame}}=await view.send('Page.getFrameTree');
    sample.page={frame:frame.id,navigation:frame.loaderId};
    const plan=await page.evaluate(observe,prefix);
    assert.deepEqual(plan.selected,[113,245,266,351,371]);
    assert.equal(plan.selectionSize,5);
    assert.equal(plan.wave,10);
    await page.mouse.move(plan.x,plan.y);
    sample.categories='blink.user_timing,devtools.timeline,disabled-by-default-devtools.timeline.frame,benchmark,latencyInfo,cc,viz,toplevel';
    await cdp.send('Tracing.start',{categories:sample.categories,transferMode:'ReturnAsStream'});
    const ready=page.waitForEvent('console',{predicate:m=>m.text()===prefix+'ready',timeout:8000});
    await page.evaluate(prefix=>{
      window.diagnostic.origin=performance.timeOrigin;
      window.diagnostic.record=true;
      performance.mark(prefix+'intent');
    },prefix);
    await ready;
    // 外部計時，讓輸入有機會落在既有回呼中。不可在遊戲執行緒加等待或強制推進。
    await page.waitForTimeout(10);
    await page.mouse.down({button:'right'});
    await page.mouse.up({button:'right'});
    await page.waitForTimeout(600);
    sample.log=await page.evaluate(()=>{
      window.diagnostic.record=false;
      return window.diagnostic;
    });
    const done=once(cdp,'Tracing.tracingComplete');
    await cdp.send('Tracing.end');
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
    sample.events=filterEvents(JSON.parse(raw).traceEvents,prefix);
    // 截圖在追蹤後另取，不能當作第一幀的時間證據。
    const png=await page.screenshot({type:'png'});
    sample.afterSha256=sha(png);
    write('after.png',png);
    console.log({run,frames:sample.log.frame,inputs:sample.log.inputs,orders:sample.log.commands.length,
      motions:sample.log.motions.length,draws:sample.log.draws.length,lost:sample.lost,errors:sample.errors});
  } catch (error) {
    sample.failure=error.message.slice(0,260);
    throw error;
  } finally {
    write('sample.json.gz',gzipSync(JSON.stringify(sample)));
    await browser.close();
  }
}
capture().catch(e=>{console.error(e);process.exitCode=1;});
