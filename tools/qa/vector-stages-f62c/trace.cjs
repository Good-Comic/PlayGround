// 從專案根目錄執行。沿用已核實的構建與存檔，不更改資源或模擬時間。
const fs = require('node:fs');
const path = require('node:path');
const {gzipSync,gunzipSync} = require('node:zlib');
const {createHash} = require('node:crypto');
const assert = require('node:assert/strict');
const {once} = require('node:events');
const prior = require('../../../docs/feedback/vision-frames-4db6/sample.json');
const hash = b => createHash('sha256').update(b).digest('hex');
const [mode,input,out] = process.argv.slice(2);
assert(!fs.existsSync(out));
const atlasHash = '4db8740c3c3d79831605d76dfb3d631bec7c96e4125bb5d84d294a570c04b851';

function install({save,source}) {
  localStorage.setItem('riftwatch.playtest.v227.run.v1',save);
  const schedule = window.requestIdleCallback.bind(window);
  let active = '', count = 0;
  const mark = stage => performance.mark(active+stage);
  // 只記錄已比對原文的產圖回呼。用物件身分核對四個呼叫確實傳遞同一份影像。
  let blob, url, image;
  const serializer = XMLSerializer.prototype.serializeToString;
  XMLSerializer.prototype.serializeToString = function(...args) {
    const text = serializer.apply(this,args);
    if (active) mark('serialized');
    return text;
  };
  for (const key of ['Blob','Image']) {
    const proxy = new Proxy(window[key],{
      construct(target,args,newTarget) {
        const ctor = newTarget===proxy ? target : newTarget;
        if (!active) return Reflect.construct(target,args,ctor);
        mark(key+'-start');
        const result = Reflect.construct(target,args,ctor);
        mark(key+'-end');
        if (key==='Blob') blob=result;
        else image=result;
        return result;
      }
    });
    window[key]=proxy;
  }
  const makeURL = URL.createObjectURL;
  URL.createObjectURL = function(...args) {
    if (!active) return makeURL.apply(this,args);
    mark(args[0]===blob && blob?.type==='image/svg+xml'?'url-start':'unexpected-blob');
    url = makeURL.apply(this,args);
    mark('url-end');
    return url;
  };
  const proto = HTMLImageElement.prototype;
  const src = Object.getOwnPropertyDescriptor(proto,'src');
  Object.defineProperty(proto,'src',{...src,set(value) {
    if (!active) return src.set.call(this,value);
    mark(this===image && value===url?'src-start':'unexpected-source');
    src.set.call(this,value);
    mark('src-end');
  }});
  const decode = proto.decode;
  proto.decode = function(...args) {
    if (active) mark(this===image?'decode':'unexpected-image');
    return decode.apply(this,args);
  };
  window.requestIdleCallback = function(fn,options) {
    if (Function.prototype.toString.call(fn)!==source) return schedule(fn,options);
    return schedule(function vectorSyncProbe(deadline) {
      if (!window.vectorTrace) return fn.call(this,deadline);
      active = 'rw-vector-'+(++count)+'-';
      mark(deadline.didTimeout?'timeout':'idle');
      // async 函式回傳 Promise 即為本次同步段結束。此處不等待解碼。
      try { return fn.call(this,deadline); }
      finally { mark('return'); active = ''; blob=url=image=undefined; }
    },options);
  };
}

async function capture() {
  const atlas = fs.readFileSync(path.join(input,'js/sprite-atlas.js'),'utf8');
  assert.equal(hash(atlas),atlasHash);
  const source = atlas.split('const run=')[1].split(';\n        //')[0];
  assert(source.startsWith('async()=>') && source.endsWith('}') &&
    source.includes('militiaVectorFrameSource(text,job.frame)') && source.includes('await image.decode()'));
  const bytes = fs.readFileSync(prior.save);
  assert.equal(hash(bytes),prior.saveSha256);
  const meta = JSON.parse(fs.readFileSync(path.join(input,'build-metadata.json')));
  assert.equal(meta.commit,prior.source);
  assert.equal(meta.files['js/sprite-atlas.js'],atlasHash);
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
    await page.addInitScript(install,{save:gunzipSync(bytes).toString(),source});
    await page.goto(origin);
    await page.waitForFunction(()=>window.ageOfAsh?.playtestBuild?.resourceVerification);
    const build = await page.evaluate(()=>ageOfAsh.playtestBuild);
    assert.deepEqual(build,prior.build);
    await page.locator('#btn-continue').click();
    await page.waitForFunction(()=>!ageOfAsh.game.inMenu && ageOfAsh.game.phase === 'wave');
    await page.waitForTimeout(1200);
    const categories = 'blink.user_timing,devtools.timeline';
    await browserCDP.send('Tracing.start',{categories,transferMode:'ReturnAsStream'});
    function state(active) {
      window.vectorTrace = active;performance.mark(active?'rw-vector-open':'rw-vector-close');
      const g = ageOfAsh.game;
      return {wave:g.waveIndex+1,sim:g.time,phase:g.phase,seed:g.seed,viewport:[innerWidth,innerHeight,devicePixelRatio]};
    }
    const start = await page.evaluate(state,true);
    await page.waitForTimeout(5000);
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
    const marks = traceEvents.filter(e=>e.cat==='blink.user_timing' && e.name.startsWith('rw-vector-')).sort((a,b)=>a.ts-b.ts);
    const {pid,tid} = marks[0];
    assert(marks.every(e=>e.pid===pid && e.tid===tid));
    const spans = traceEvents.filter(e=>e.pid===pid && e.tid===tid && e.ph==='X' &&
      ['FireIdleCallback','FunctionCall'].includes(e.name) && e.ts>=marks[0].ts &&
      e.ts+e.dur<=marks.at(-1).ts).map(e=>[e.ts,e.dur,e.name,e.tdur??null]).sort((a,b)=>a[0]-b[0]);
    const result = {node:process.version,chromium:browser.version(),devices,build,atlasHash,
      callbackHash:hash(source),saveSha256:hash(bytes),errors,start,end,categories,
      rawSha256:hash(raw),dataLossOccurred,pid,tid,marks:marks.map(e=>[e.ts,e.name]),
      columns:['tsUs','durUs','name','threadDurUs'],spans};
    write(gzipSync(JSON.stringify(result)));
    console.log({start,end,events:spans.length,marks:marks.length,errors,dataLossOccurred});
  } finally { await browser.close(); }
}
function write(data) { fs.writeFileSync(out,data,{flag:'wx'}); }
if (mode==='capture') capture().catch(e=>{console.error(e);process.exitCode=1;});

function analyze() {
  const bytes = fs.readFileSync(input);
  const d = JSON.parse(gunzipSync(bytes));
  assert.deepEqual(d.errors,[]);
  assert.equal(d.dataLossOccurred,false);
  assert.deepEqual(d.build,prior.build);
  assert.equal(d.saveSha256,prior.saveSha256);
  assert.equal(d.atlasHash,atlasHash);
  assert.equal(d.callbackHash,'dec267aee39649dcb041fb5a5bbebdddd5509b33c0d042f29cbc1e56f8710c5f');
  for (const s of [d.start,d.end]) {
    assert.equal(s.wave,10);
    assert.equal(s.phase,'wave');
    assert.equal(s.seed,prior.sample.seed);
    assert.deepEqual(s.viewport,[1440,900,1]);
  }
  assert(d.end.sim>d.start.sim);
  assert.equal(d.marks[0][1],'rw-vector-open');
  assert.equal(d.marks.at(-1)[1],'rw-vector-close');
  const marks = d.marks.slice(1,-1);
  const names = ['trigger','serialized','Blob-start','Blob-end','url-start','url-end',
    'Image-start','Image-end','src-start','src-end','decode','return'];
  assert(marks.length && marks.length%names.length===0);
  const idle = d.spans.filter(s=>s[2]==='FireIdleCallback');
  const used = new Set(), rows = [];
  for (let i=0;i<marks.length;i+=names.length) {
    const id = rows.length+1;
    const group = marks.slice(i,i+names.length);
    const trigger = group[0][1].endsWith('-timeout')?'timeout':'idle';
    assert.deepEqual(group.map(m=>m[1]),names.map(n=>'rw-vector-'+id+'-'+(n==='trigger'?trigger:n)));
    const t = group.map(m=>m[0]);
    assert(t.every((v,j)=>!j || v>=t[j-1]));
    const enclosing = name => {
      const matches = d.spans.filter(([ts,dur,type])=>type===name && ts<=t[0] && ts+dur>=t.at(-1));
      assert.equal(matches.length,1);
      return matches[0];
    };
    const fire = enclosing('FireIdleCallback'), fn = enclosing('FunctionCall');
    assert(fn[0]>=fire[0] && fn[0]+fn[1]<=fire[0]+fire[1]);
    assert(!used.has(fire));
    used.add(fire);
    // 操作以外的字串處理、包裝與標記間隔獨立計算，不分攤至任何 API。
    const gaps = [1,3,5,7,9].map(j=>t[j+1]-t[j]);
    const row = {id,trigger,fireStart:fire[0],sync:t[11]-t[0],window:t[10]-t[1],
      blob:t[3]-t[2],objectURL:t[5]-t[4],image:t[7]-t[6],src:t[9]-t[8],
      other:gaps.reduce((a,b)=>a+b,0),gaps};
    assert.equal(row.window,row.blob+row.objectURL+row.image+row.src+row.other);
    assert(row.window>0 && row.window<=row.sync && row.sync<=fn[1]);
    rows.push(row);
  }
  const fields = ['sync','window','blob','objectURL','image','src','other'];
  const stats = Object.fromEntries(fields.map(key=>{
    const a=rows.map(r=>r[key]).sort((a,b)=>a-b);
    const i=Math.floor(a.length/2);
    return [key,{sum:a.reduce((s,n)=>s+n,0),median:a.length%2?a[i]:(a[i-1]+a[i])/2,max:a.at(-1)}];
  }));
  write(JSON.stringify({status:'PASS',eventsSha256:hash(bytes),units:'us',stats,
    idleCount:idle.length,unmatched:idle.filter(s=>!used.has(s)),rows},null,2)+'\n');
}
if(mode==='analyze') analyze();
else if(mode!=='capture') throw Error('請指定 capture 或 analyze');
