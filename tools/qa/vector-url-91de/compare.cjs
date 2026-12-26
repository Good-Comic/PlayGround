// 僅在隔離頁面比較兩條網址路徑。從專案根目錄執行，不啟動遊戲。
const fs = require('node:fs');
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const [mode,input,output] = process.argv.slice(2);
const sha = x => createHash('sha256').update(x).digest('hex');
const save = (name,data) => fs.writeFileSync(name,JSON.stringify(data,null,2)+'\n',{flag:'wx'});
const source = '5102faf70f8bc618c27d90510c2973018b5f2c8a';
const js = fs.readFileSync('js/sprite-atlas.js','utf8');
const atlas = fs.readFileSync('assets/sprites/militia-atlas.svg','utf8');
assert.equal(sha(js),'4db8740c3c3d79831605d76dfb3d631bec7c96e4125bb5d84d294a570c04b851');
assert.equal(sha(atlas),'24baa4cc550837041573999038d89265b4e81ec0b239c54837fd0ebd8417b1ee');
const fn = js.slice(js.indexOf('export function militiaVectorFrameSource('),js.indexOf('export function vectorFrameImage('));
const plan = ['blob','data','data','blob'];
const order = i => Array.from({length:64},(_,n)=>(i<2?n:63-n)*29%64);

// 不在計時區間內讀像素、送 CDP 命令或強制垃圾回收。
async function measure({kind,frames}) {
  const held = window.images = [];
  const rows = [];
  for (const id of frames) {
    const frame = {sx:id%16*64,sy:Math.floor(id/16)*64,sw:64,sh:64};
    let url;
    try {
      const start = performance.now();
      const svg = window.makeFrame(window.atlas,frame);
      const generated = performance.now();
      url = kind==='blob'
        ? URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}))
        : 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
      const image = new Image();
      image.src = url;
      const promise = image.decode();
      const returned = performance.now();
      await promise;
      const resolved = performance.now();
      held[id] = image;
      const chars = url.length;
      if (kind==='blob') URL.revokeObjectURL(url);
      const done = performance.now();
      url = null;
      if (image.naturalWidth!==64 || image.naturalHeight!==64) throw Error('圖格尺寸異常');
      rows.push({id,svgChars:svg.length,urlChars:chars,frame:generated-start,
        sync:returned-start,wait:resolved-returned,total:done-start});
    } catch (err) {
      if (kind==='blob' && url) URL.revokeObjectURL(url);
      return {rows,failure:{id,message:String(err)}};
    }
  }
  return {rows};
}

function pixels() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext('2d',{willReadFrequently:true});
  return window.images.map(image=>{
    ctx.clearRect(0,0,64,64);
    ctx.drawImage(image,0,0);
    const rgba = ctx.getImageData(0,0,64,64).data;
    return btoa(String.fromCharCode(...rgba));
  });
}

async function memory(cdp,root,gc) {
  if (gc) await cdp.send('HeapProfiler.collectGarbage');
  const heap = await cdp.send('Runtime.getHeapUsage');
  // 只讀這一個 Chromium 的 CDP 所列程序。缺任一程序就不回報部分總和。
  const {processInfo} = await root.send('SystemInfo.getProcessInfo');
  let pssKiB = 0, missing = 0;
  for (const {id} of processInfo) {
    try {
      const s = fs.readFileSync('/proc/'+id+'/smaps_rollup','utf8');
      pssKiB += Number(s.match(/^Pss:\s+(\d+) kB/m)[1]);
    } catch { missing++; }
  }
  return {gc,heap,processes:processInfo.length,missing,pssKiB:missing?null:pssKiB};
}

async function run(index,r,reference) {
  const {chromium} = require('playwright');
  const browser = await chromium.launch({executablePath:'/usr/bin/chromium',headless:true});
  try {
    const root = await browser.newBrowserCDPSession();
    r.browser = browser.version();
    r.gpu = (await root.send('SystemInfo.getInfo')).gpu.devices.map(d=>d.deviceString);
    const page = await browser.newPage({viewport:{width:800,height:600},deviceScaleFactor:1});
    const cdp = await page.context().newCDPSession(page);
    page.on('pageerror',err=>r.errors.push(err.message));
    const origin = 'http://127.0.0.1:28151/';
    await page.route('**/*',route=>{
      if (route.request().url()!==origin) return route.abort();
      return route.fulfill({contentType:'text/html',headers:{
        'Cross-Origin-Opener-Policy':'same-origin','Cross-Origin-Embedder-Policy':'require-corp'},
        body:'<!doctype html><meta charset="utf-8"><script type="module">'+fn+
          'window.makeFrame=militiaVectorFrameSource;</script>'});
    });
    await page.goto(origin);
    r.isolated = await page.evaluate(svg=>{
      if(typeof window.makeFrame!=='function') throw Error('未載入原始產圖函式');
      window.atlas = svg;
      return crossOriginIsolated;
    },atlas);
    assert(r.isolated);
    const mem = gc=>memory(cdp,root,gc);
    r.before = await mem(true);
    Object.assign(r,await page.evaluate(measure,{kind:r.kind,frames:order(index)}));
    if (r.failure) return;
    r.decoded = await mem(false);
    r.held = await mem(true);
    const tiles = await page.evaluate(pixels);
    for (const row of r.rows) {
      const buf = Buffer.from(tiles[row.id],'base64');
      assert.equal(buf.length,64*64*4);
      row.rgba = sha(buf);
      row.visible = 0;
      for (let i=3;i<buf.length;i+=4) if (buf[i]) row.visible++;
      if (index===0) reference[row.id] = buf;
      row.identical = reference[row.id].equals(buf);
    }
    await page.evaluate(()=>{window.images = [];});
    r.releasedAfterReadback = await mem(true);
  } finally { await browser.close(); }
}

async function capture() {
  assert(!fs.existsSync(input));
  const reference = [];
  const data = {source,atlas:sha(atlas),js:sha(js),node:process.version,
    playwright:require('playwright/package.json').version,units:'ms',runs:[]};
  try {
    for (const [index,kind] of plan.entries()) {
      const r = {kind,errors:[]};
      data.runs.push(r);
      await run(index,r,reference);
      console.log(index,kind,r.rows.length,r.failure||r.errors,r.held?.missing);
      assert(!r.failure && !r.errors.length && r.rows.length===64);
    }
  } catch (e) { data.failure = String(e); throw e; }
  finally { save(input,data); }
}
if (mode==='capture') capture().catch(e=>{console.error(e);process.exitCode=1;});

function distribution(values) {
  const s = [...values].sort((a,b)=>a-b);
  const mid = Math.floor(s.length/2);
  return {sum:s.reduce((a,b)=>a+b,0),median:s.length%2?s[mid]:(s[mid-1]+s[mid])/2,
    p95:s[Math.ceil(.95*s.length)-1],max:s.at(-1)};
}
function growth(before,after) {
  const delta = key=>after.heap[key]-before.heap[key];
  return {usedJSBytes:delta('usedSize'),embedderBytes:delta('embedderHeapUsedSize'),
    backingBytes:delta('backingStorageSize'),
    pssKiB:before.pssKiB==null || after.pssKiB==null ? null : after.pssKiB-before.pssKiB};
}
function analyze() {
  const bytes = fs.readFileSync(input);
  const d = JSON.parse(bytes);
  assert(!d.failure && d.source===source && d.js===sha(js) && d.atlas===sha(atlas));
  assert.deepEqual(d.runs.map(r=>r.kind),plan);
  const fields = ['frame','sync','wait','total','urlPhase'];
  const tiles = new Map();
  const mismatch = [];
  const runs = d.runs.map((r,index)=>{
    assert(!r.failure && r.isolated && !r.errors.length && r.browser===d.runs[0].browser);
    assert.deepEqual(r.rows.map(row=>row.id),order(index));
    for (const row of r.rows) {
      const {id,frame,sync,wait,total} = row;
      assert([frame,sync,wait,total].every(Number.isFinite));
      assert(frame>=0 && frame<=sync && wait>=0 && total+1e-6>=sync+wait);
      row.urlPhase = sync-frame;
      if (index===0) tiles.set(id,row);
      const ref = tiles.get(id);
      assert(row.svgChars===ref.svgChars && row.visible>0 && /^[a-f0-9]{64}$/.test(row.rgba));
      if (!row.identical || row.rgba!==ref.rgba || row.visible!==ref.visible) mismatch.push({index,id});
    }
    const stats = Object.fromEntries(fields.map(k=>[k,distribution(r.rows.map(row=>row[k]))]));
    return {kind:r.kind,stats,urlChars:r.rows.reduce((n,row)=>n+row.urlChars,0),
      decoded:growth(r.before,r.decoded),held:growth(r.before,r.held),
      releasedAfterReadback:growth(r.before,r.releasedAfterReadback)};
  });
  const pairs = [[0,1],[3,2]].map(([a,b])=>{
    const blob = d.runs[a].rows, data = d.runs[b].rows;
    assert.deepEqual(blob.map(r=>r.id),data.map(r=>r.id));
    return {blob:a,data:b,dataMinusBlobMs:Object.fromEntries(fields.map(k=>
      [k,distribution(data.map((r,i)=>r[k]-blob[i][k]))]))};
  });
  const memoryComplete = runs.every(r=>[r.decoded,r.held,r.releasedAfterReadback].every(m=>m.pssKiB!==null));
  const result = {source,samplesSha256:sha(bytes),timings:'PASS',
    pixels:mismatch.length?'FAIL':'PASS',mismatch,distinctTiles:tiles.size,
    memorySampling:memoryComplete?'PASS':'INCONCLUSIVE',runs,pairs};
  save(output,result);
  if (mismatch.length) process.exitCode=1;
}
if (mode==='analyze') analyze();
else if (mode!=='capture') throw Error('請指定 capture 或 analyze');
