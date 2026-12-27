// 沿用 vector-private-3c8e 的解析工作、空白對照及取樣節奏。從專案根目錄執行。
const fs = require('node:fs');
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const {setTimeout: wait} = require('node:timers/promises');
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const save = (file,data) => fs.writeFileSync(file, JSON.stringify(data,null,2)+'\n', {flag:'wx'});
const atlas = fs.readFileSync('assets/sprites/militia-atlas.svg','utf8');
const config = {
  source:'2639c816e6e1f307522e8453f805958cb8834860',
  atlas:'24baa4cc550837041573999038d89265b4e81ec0b239c54837fd0ebd8417b1ee',
  order:['blank','xml','xml','blank'], cycles:6, repeats:64,
  windowMs:1800, settleMs:250, idleMs:2000
};
assert.equal(sha(atlas),config.atlas);

// 同一份完整 SVG。不裁切、不掛載，空白組只讀輸入字串長度。
// 所有文件與輸出字串的區域參照在這次 evaluate 返回時即離開作用域。
function batch({kind,repeats,label}) {
  performance.mark(label+'-start');
  let length = 0;
  let completed = 0;
  for (let i=0;i<repeats;i++) {
    let size = window.source.length;
    if (kind==='xml') {
      const root = new DOMParser().parseFromString(window.source,'image/svg+xml').documentElement;
      if (root.localName!=='svg' || root.namespaceURI!=='http://www.w3.org/2000/svg')
        throw Error('SVG 解析失敗');
      const output = new XMLSerializer().serializeToString(root);
      size = output.length;
    }
    if (!size || (i && length!==size)) throw Error('產出長度不一致');
    length = size;
    completed++;
  }
  performance.mark(label+'-end');
  performance.clearMarks(label+'-start');
  performance.clearMarks(label+'-end');
  return {completed,length};
}

function readKiB(file,field) {
  const row = fs.readFileSync(file,'utf8').split('\n').find(s=>s.startsWith(field+':'));
  assert(row && /\s\d+ kB$/.test(row),field);
  return Number(row.trim().split(/\s+/)[1]);
}

// 同一份 smaps_rollup 同時取 PSS 與私有常駐頁。保留原欄位，單位 KiB。
function readProcess({id,type}) {
  const text = fs.readFileSync('/proc/'+id+'/smaps_rollup','utf8');
  const fields = ['Rss','Pss','Private_Clean','Private_Dirty','Shared_Clean','Shared_Dirty',
    'Private_Hugetlb','Shared_Hugetlb','Swap'];
  const smaps = {};
  for (const field of fields) {
    const m = text.match(new RegExp('^'+field+':\\s+(\\d+) kB$', 'm'));
    assert(m,field);
    smaps[field] = Number(m[1]);
  }
  return {id,type,smaps};
}

// Chromium 匯出的事件編號不一定等於請求 GUID。只收集界標、分頁標記與程序總量，
// 離線依時間窗和 PID 配對，不能把不相干的自動傾印算入。
async function startTrace(root,record) {
  const trace = record.trace = {markers:[],totals:[],pageMarks:[]};
  root.on('Tracing.dataCollected',({value})=>{
    for (const {name,ph,pid,ts,id,args,cat} of value) {
      if (name==='clock_sync' && ph==='c' && args?.sync_id?.startsWith('sample-'))
        trace.markers.push({label:args.sync_id,ts});
      if (cat==='blink.user_timing' && ph==='I' && name.startsWith('rw-'))
        trace.pageMarks.push({name,pid,ts,navigationId:args?.data?.navigationId});
      const dumps = args?.dumps;
      if (ph==='v' && dumps?.process_totals)
        trace.totals.push({pid,ts,id,level:dumps.level_of_detail,
          privateHex:dumps.process_totals.private_footprint_bytes});
    }
  });
  await root.send('Tracing.start',{traceConfig:{excludedCategories:['*'],
    includedCategories:['disabled-by-default-memory-infra','blink.user_timing'],memoryDumpConfig:{triggers:[]}}});
}

async function stopTrace(root,record) {
  const done = new Promise(resolve=>root.once('Tracing.tracingComplete',resolve));
  await root.send('Tracing.end');
  record.trace.completion = await done;
}

async function snapshot(browserSession,pageSession,index) {
  await pageSession.send('HeapProfiler.collectGarbage');
  await wait(config.settleMs);
  const heap = await pageSession.send('Runtime.getHeapUsage');
  const dom = await pageSession.send('Memory.getDOMCounters');
  const {processInfo} = await browserSession.send('SystemInfo.getProcessInfo');
  const processes = processInfo.map(readProcess);
  const availableKiB = readKiB('/proc/meminfo','MemAvailable');
  const at = Date.now();
  const mark = edge=>browserSession.send('Tracing.recordClockSyncMarker',{syncId:'sample-'+index+'-'+edge});
  await mark('start');
  const dump = await browserSession.send('Tracing.requestMemoryDump',{levelOfDetail:'background'});
  await mark('end');
  return {heap,dom,processes,availableKiB,at,dump,dumpMs:Date.now()-at};
}

async function pageIdentity(cdp) {
  const {frameTree:{frame,childFrames}} = await cdp.send('Page.getFrameTree');
  const {targetInfo} = await cdp.send('Target.getTargetInfo');
  assert.equal(targetInfo.type,'page');
  assert.equal(targetInfo.targetId,frame.id);
  assert.equal(frame.url,'http://127.0.0.1:28151/');
  assert(!childFrames?.length && frame.loaderId);
  return {targetId:targetInfo.targetId,frameId:frame.id,loaderId:frame.loaderId};
}

async function boundary(page,label) {
  await page.evaluate(name=>{performance.mark(name);performance.clearMarks(name);},label);
}

async function run(record) {
  const {chromium} = require('playwright');
  const browser = await chromium.launch({executablePath:'/usr/bin/chromium',headless:true});
  try {
    record.browser = browser.version();
    const root = await browser.newBrowserCDPSession();
    record.gpu = (await root.send('SystemInfo.getInfo')).gpu.devices.map(d=>d.deviceString);
    const page = await browser.newPage({viewport:{width:800,height:600},deviceScaleFactor:1});
    const cdp = await page.context().newCDPSession(page);
    let index=0;
    const sample = ()=>snapshot(root,cdp,index++);
    page.on('pageerror',e=>record.errors.push(e.message));
    const origin = 'http://127.0.0.1:28151/';
    await page.route('**/*',route=>route.request().url()===origin ? route.fulfill({
      contentType:'text/html',body:'<!doctype html><meta charset="utf-8">',
      headers:{'Cross-Origin-Opener-Policy':'same-origin','Cross-Origin-Embedder-Policy':'require-corp',
        'Content-Security-Policy':"default-src 'none'"}
    }) : route.abort());
    await page.goto(origin);
    record.isolated = await page.evaluate(text=>{window.source=text;return crossOriginIsolated;},atlas);
    assert(record.isolated);
    record.page = await pageIdentity(cdp);
    const prefix = 'rw-'+record.page.loaderId+'-';
    await startTrace(root,record);
    await boundary(page,prefix+'before');
    record.before = await sample();
    for (let i=0;i<config.cycles;i++) {
      const start = performance.now();
      const result = await page.evaluate(batch,{kind:record.kind,repeats:config.repeats,label:prefix+(i+1)});
      const workMs = performance.now()-start;
      // 使空白和 XML 兩組從開始到要求回收的時間接近。超時樣本照實保留。
      if (workMs<config.windowMs) await wait(Math.ceil(config.windowMs-workMs));
      const elapsedMs = performance.now()-start;
      record.rounds.push({result,workMs,elapsedMs,after:await sample()});
      assert.deepEqual(record.errors,[]);
    }
    await wait(config.idleMs);
    record.delayed = await sample();
    await boundary(page,prefix+'after');
    record.pageAfter = await pageIdentity(cdp);
    await stopTrace(root,record);
  } finally { await browser.close(); }
}

async function capture(file) {
  assert(file && !fs.existsSync(file));
  const data = {config,node:process.version,playwright:require('playwright/package.json').version,runs:[]};
  try {
    for (const kind of config.order) {
      const row = {kind,errors:[],rounds:[]};
      data.runs.push(row);
      await run(row);
      console.log(kind,'完成',row.rounds.length,'輪，超出時間窗',row.rounds.filter(r=>r.workMs>config.windowMs).length);
    }
  } catch (error) { data.failure=String(error); throw error; }
  finally { save(file,data); }
}

// 首兩輪可能含暖機成本。第三至第六輪的變化與延遲值都相對第三輪。
function series(points,read) {
  const [before,...released] = points.map(read);
  const delayed = released.pop();
  return {before,released,delayed,lateSteps:released.slice(3).map((v,i)=>v-released[i+2]),
    lastMinusThird:released[5]-released[2],delayedMinusThird:delayed-released[2]};
}

// 只依測試主框架實際送出的標記辨識程序，不從 PID 次序或記憶體大小推測。
function identify(row,points) {
  assert.deepEqual(row.page,row.pageAfter);
  const {loaderId,frameId,targetId} = row.page;
  assert(loaderId && frameId && frameId===targetId);
  const prefix = 'rw-'+loaderId+'-';
  const marks = row.trace.pageMarks;
  assert.equal(marks.length,2+2*config.cycles);
  const pid = marks[0].pid;
  let last = -1;
  function advance(ts) {
    assert(Number.isFinite(ts) && ts>last,'標記順序錯誤');
    last = ts;
  }
  function pageMark(label) {
    const hits = marks.filter(m=>m.name===prefix+label);
    assert.equal(hits.length,1,'分頁標記不唯一');
    assert.equal(hits[0].navigationId,loaderId,'主框架文件不符');
    assert.equal(hits[0].pid,pid,'渲染程序切換');
    advance(hits[0].ts);
  }
  pageMark('before');
  for (const [i,p] of points.entries()) {
    assert(p.processes.some(q=>q.id===pid && q.type==='renderer'));
    if (i>0 && i<=config.cycles) {
      pageMark(i+'-start');
      pageMark(i+'-end');
    }
    for (const edge of ['start','end']) {
      const hits = row.trace.markers.filter(m=>m.label==='sample-'+i+'-'+edge);
      assert.equal(hits.length,1);
      advance(hits[0].ts);
    }
  }
  pageMark('after');
  return pid;
}

// private_footprint_bytes 為十六進位位元組。它與 Linux 私有常駐頁定義不同，
// 只使用同讀的 PSS 減 Private_Clean 和 Private_Dirty 來拆分共用分攤量。
function rendererSample(point,index,trace) {
  const marker = edge=>{
    const hits = trace.markers.filter(m=>m.label==='sample-'+index+'-'+edge);
    assert.equal(hits.length,1);
    return hits[0].ts;
  };
  const start = marker('start'), end = marker('end');
  assert(start<end && point.dump.success && point.dump.dumpGuid);
  const dumps = trace.totals.filter(d=>d.ts>=start && d.ts<=end);
  const renderers = point.processes.filter(p=>p.type==='renderer');
  const ids = new Set();
  const perPid = {};
  for (const {id,smaps:m} of renderers) {
    const matches = dumps.filter(d=>d.pid===id);
    assert.equal(matches.length,1,'每個 renderer 應有唯一對應的傾印');
    const d = matches[0];
    assert.equal(d.level,'background');
    assert(d.id && typeof d.privateHex==='string' && /^[a-f0-9]+$/i.test(d.privateHex));
    ids.add(d.id);
    const bytes = parseInt(d.privateHex,16);
    assert(Number.isSafeInteger(bytes) && bytes>0);

    const resident = m.Private_Clean+m.Private_Dirty;
    assert(m.Private_Hugetlb===0 && m.Shared_Hugetlb===0);
    assert.equal(m.Rss,resident+m.Shared_Clean+m.Shared_Dirty);
    assert(resident<=m.Pss && m.Pss<=m.Rss);
    perPid[id] = {dirtyKiB:m.Private_Dirty,cleanKiB:m.Private_Clean,
      cdpBytes:bytes,pssKiB:m.Pss,sharedPssKiB:m.Pss-resident};
  }
  assert.equal(ids.size,1);
  return perPid;
}

function summarize(row) {
  assert(row.isolated && !row.errors.length);
  assert.equal(row.rounds.length,config.cycles);
  const points = [row.before,...row.rounds.map(r=>r.after),row.delayed];
  const signature = p=>p.processes.map(q=>q.type+'/'+q.id).sort().join(',');
  for (const [i,p] of points.entries()) {
    assert(p.availableKiB>0 && p.heap.usedSize>0 && p.dom.documents>0 && p.dom.nodes>0);
    assert(i===0 || p.at>points[i-1].at);
    assert(p.processes.some(q=>q.type==='renderer') && p.processes.some(q=>q.type==='browser'));
    for (const q of p.processes) {
      for (const field of ['Rss','Pss','Private_Clean','Private_Dirty','Shared_Clean','Shared_Dirty',
        'Private_Hugetlb','Shared_Hugetlb','Swap'])
        assert(Number.isSafeInteger(q.smaps[field]) && q.smaps[field]>=0);
    }
    assert.equal(new Set(p.processes.map(q=>q.id)).size,p.processes.length);
  }
  const length = row.rounds[0].result.length;
  assert(length>0);
  if (row.kind==='blank') assert.equal(length,atlas.length);
  for (const r of row.rounds) {
    assert.deepEqual(r.result,{completed:config.repeats,length});
    assert(r.workMs>=0 && r.elapsedMs>=r.workMs);
  }
  assert.equal(row.trace.completion.dataLossOccurred,false);
  assert.equal(row.trace.markers.length,2*points.length);
  assert.equal(new Set(points.map(p=>p.dump.dumpGuid)).size,points.length);
  assert(points.every(p=>signature(p)===signature(row.before)),'程序清單改變');
  const pagePid = identify(row,points);
  const samples = points.map((p,i)=>rendererSample(p,i,row.trace));
  const pids = Object.keys(samples[0]).map(Number);
  const others = pids.filter(pid=>pid!==pagePid);
  assert(others.length>0);
  const fields = Object.keys(samples[0][pagePid]);
  function metrics(group) {
    return Object.fromEntries(fields.map(field=>[field,series(samples,s=>
      group.reduce((sum,pid)=>sum+s[pid][field],0))]));
  }
  return {kind:row.kind,pagePid,others,
    overruns:row.rounds.filter(r=>r.workMs>config.windowMs).length,
    page:metrics([pagePid]),other:metrics(others),all:metrics(pids),
    perPid:Object.fromEntries(pids.map(pid=>[pid,metrics([pid])])),
    jsBytes:series(points,p=>p.heap.usedSize),nodes:series(points,p=>p.dom.nodes),
    documents:series(points,p=>p.dom.documents),availableKiB:series(points,p=>p.availableKiB)};
}

function analyze(input,output) {
  const bytes = fs.readFileSync(input);
  const data = JSON.parse(bytes);
  assert(!data.failure);
  assert.deepEqual(data.config,config);
  assert.deepEqual(data.runs.map(r=>r.kind),config.order);
  assert(data.runs.every(r=>r.browser===data.runs[0].browser));
  const runs = data.runs.map(summarize);
  assert.equal(data.runs[1].rounds[0].result.length,data.runs[2].rounds[0].result.length);
  const pairs = [[1,0],[2,3]].map(([xml,blank])=>{
    const contrast = (a,b)=>({lastMinusThird:a.lastMinusThird-b.lastMinusThird,
      delayedMinusThird:a.delayedMinusThird-b.delayedMinusThird});
    const result = {xml,blank};
    for (const group of ['page','other','all']) {
      const a = runs[xml][group], b = runs[blank][group];
      result[group] = Object.fromEntries(Object.keys(a).map(k=>[k,contrast(a[k],b[k])]));
    }
    return result;
  });
  save(output,{source:config.source,samplesSha256:sha(bytes),runs,rendererXmlMinusBlank:pairs});
}

const [mode,input,output] = process.argv.slice(2);
if (mode==='capture') capture(input).catch(e=>{console.error(e);process.exitCode=1;});
else if (mode==='analyze') analyze(input,output);
else throw Error('請指定 capture 新樣本檔 或 analyze 樣本檔 新分析檔');
