// 只在隔離 Chromium 測量圖片釋放。以專案根目錄為工作目錄，輸出必須是新檔。
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { createHash } = require('node:crypto');
const { setTimeout: delay } = require('node:timers/promises');
const hash = data => createHash('sha256').update(data).digest('hex');
const write = (path, value) => fs.writeFileSync(path, JSON.stringify(value, null, 2)+'\n', {flag:'wx'});
const source = 'be920ce37f8ad904b4b483ac07009a2e35023617';
const js = fs.readFileSync('js/sprite-atlas.js', 'utf8');
const atlas = fs.readFileSync('assets/sprites/militia-atlas.svg', 'utf8');
assert.equal(hash(js), '4db8740c3c3d79831605d76dfb3d631bec7c96e4125bb5d84d294a570c04b851');
assert.equal(hash(atlas), '24baa4cc550837041573999038d89265b4e81ec0b239c54837fd0ebd8417b1ee');
const frameSource = js.slice(js.indexOf('export function militiaVectorFrameSource('),
  js.indexOf('export function vectorFrameImage('));
const plan = ['blob','data','data','blob'];
const rounds = 6;
const frames = Array.from({length:64}, (_,i) => i*29%64);
const config = {source, js:hash(js), atlas:hash(atlas), rounds, frames, settleMs:250, idleMs:2000};

// 同一頁反覆使用相同的 64 格。維持既有 Blob 撤銷時機，不清快取、不讀像素。
async function batch({kind, frames}) {
  const result = {decoded:0, revoked:0};
  if (window.images.length) throw Error('前一輪仍保留圖片');
  for (const id of frames) {
    const svg = window.makeFrame(window.atlas, {sx:id%16*64, sy:Math.floor(id/16)*64, sw:64, sh:64});
    const url = kind==='blob'
      ? URL.createObjectURL(new Blob([svg], {type:'image/svg+xml'}))
      : 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      if (image.naturalWidth!==64 || image.naturalHeight!==64) throw Error('尺寸錯誤 '+id);
      window.images.push(image);
      result.decoded++;
    } finally {
      if (kind==='blob') {
        URL.revokeObjectURL(url);
        result.revoked++;
      }
    }
  }
  return result;
}

function kib(path, field) {
  const line = fs.readFileSync(path, 'utf8').split('\n').find(s=>s.startsWith(field+':'));
  if (!line || !/\s\d+ kB$/.test(line)) throw Error('缺少記憶體欄位 '+field);
  return Number(line.trim().split(/\s+/)[1]);
}

// 只計該瀏覽器 CDP 列出的程序。無法讀取任何一個程序就保留失敗並中止。
async function snapshot(root, cdp, page) {
  const retained = await page.evaluate(()=>window.images.length);
  await cdp.send('HeapProfiler.collectGarbage');
  await delay(config.settleMs);
  const heap = await cdp.send('Runtime.getHeapUsage');
  const dom = await cdp.send('Memory.getDOMCounters');
  const {processInfo} = await root.send('SystemInfo.getProcessInfo');
  const processes = processInfo.map(({id,type})=>({
    pid:id, type, pssKiB:kib('/proc/'+id+'/smaps_rollup','Pss')
  }));
  return {retained, heap, dom, processes, availableKiB:kib('/proc/meminfo','MemAvailable'),
    capturedAt:new Date().toISOString()};
}

async function run(r) {
  const {chromium} = require('playwright');
  const browser = await chromium.launch({executablePath:'/usr/bin/chromium', headless:true});
  try {
    const root = await browser.newBrowserCDPSession();
    r.browser = browser.version();
    r.gpu = (await root.send('SystemInfo.getInfo')).gpu.devices.map(d=>d.deviceString);
    const page = await browser.newPage({viewport:{width:800,height:600}, deviceScaleFactor:1});
    const cdp = await page.context().newCDPSession(page);
    page.on('pageerror', e=>r.errors.push(e.message));
    const origin = 'http://127.0.0.1:28151/';
    await page.route('**/*', route=>route.request().url()===origin ? route.fulfill({
      contentType:'text/html', headers:{'Cross-Origin-Opener-Policy':'same-origin',
        'Cross-Origin-Embedder-Policy':'require-corp'},
      body:'<!doctype html><meta charset="utf-8"><script type="module">'+frameSource+
        'window.makeFrame=militiaVectorFrameSource;</script>'
    }) : route.abort());
    await page.goto(origin);
    r.isolated = await page.evaluate(svg=>{
      window.atlas = svg;
      window.images = [];
      return crossOriginIsolated && typeof window.makeFrame==='function';
    },atlas);
    assert(r.isolated);
    const measure = ()=>snapshot(root,cdp,page);
    r.before = await measure();
    for (let i=0;i<rounds;i++) {
      const round = {};
      r.cycles.push(round);
      round.batch = await page.evaluate(batch, {kind:r.kind,frames});
      round.held = await measure();
      await page.evaluate(()=>{ window.images.length = 0; });
      round.released = await measure();
      assert.equal(round.released.retained,0);
      assert.deepEqual(r.errors,[]);
      console.log(r.kind, i+1, '釋放後 PSS KiB', pss(round.released));
    }
    await delay(config.idleMs);
    r.idle = await measure();
  } finally { await browser.close(); }
}

async function capture(path) {
  assert(path && !fs.existsSync(path));
  const data = {config, node:process.version, playwright:require('playwright/package.json').version, runs:[]};
  try {
    for (const kind of plan) {
      const r = {kind, cycles:[], errors:[]};
      data.runs.push(r);
      await run(r);
    }
  } catch (e) { data.failure = String(e); throw e; }
  finally { write(path, data); }
}

const pss = s => s.processes.reduce((total,p)=>total+p.pssKiB,0);

// 留下每輪原值。後四輪列出逐次變化，不把 GC 後的正差值判定為洩漏。
function series(points, value) {
  const [before, ...after] = points.map(value);
  const idle = after.pop();
  const late = after.slice(-4);
  return {before, released:after, idle, idleMinusBefore:idle-before,
    lateSteps:late.slice(1).map((v,i)=>v-late[i]),
    lastMinusThird:late.at(-1)-late[0], idleMinusLast:idle-after.at(-1)};
}

function summarize(r) {
  assert(r.isolated);
  assert.deepEqual(r.errors,[]);
  assert.equal(r.cycles.length,rounds);
  for (const {batch,held,released} of r.cycles) {
    assert.deepEqual(batch,{decoded:64,revoked:r.kind==='blob'?64:0});
    assert.equal(held.retained,64);
    assert.equal(released.retained,0);
  }
  const points = [r.before, ...r.cycles.map(c=>c.released), r.idle];
  assert.equal(r.before.retained+r.idle.retained,0);
  for (const s of [...points,...r.cycles.map(c=>c.held)]) {
    assert(s.processes.some(p=>p.type==='browser') && s.processes.some(p=>p.type==='renderer'));
    assert.equal(new Set(s.processes.map(p=>p.pid)).size,s.processes.length);
    assert(s.processes.every(p=>Number.isSafeInteger(p.pssKiB) && p.pssKiB>0));
    assert(s.availableKiB>0 && s.heap.usedSize>0 && s.dom.nodes>0);
  }
  const ids = s=>s.processes.map(p=>p.pid).sort().join(',');
  return {kind:r.kind, sameProcesses:[...points,...r.cycles.map(c=>c.held)].every(s=>ids(s)===ids(r.before)),
    heldKiB:r.cycles.map(c=>pss(c.held)), pssKiB:series(points,pss),
    rendererKiB:series(points,s=>pss({processes:s.processes.filter(p=>p.type==='renderer')})),
    availableKiB:series(points,s=>s.availableKiB), usedJSBytes:series(points,s=>s.heap.usedSize),
    embedderBytes:series(points,s=>s.heap.embedderHeapUsedSize),
    documents:series(points,s=>s.dom.documents), nodes:series(points,s=>s.dom.nodes)};
}

function analyze(input,output) {
  const raw = fs.readFileSync(input);
  const data = JSON.parse(raw);
  assert(!data.failure);
  assert.deepEqual(data.config,config);
  assert.deepEqual(data.runs.map(r=>r.kind),plan);
  assert(data.runs.every(r=>r.browser===data.runs[0].browser));
  const runs = data.runs.map(summarize);
  write(output, {source,samplesSha256:hash(raw),checks:'PASS',runs});
}

const [mode,input,output] = process.argv.slice(2);
if (mode==='capture') capture(input).catch(e=>{ console.error(e); process.exitCode=1; });
else if (mode==='analyze') analyze(input,output);
else throw Error('請指定 capture 新樣本檔 或 analyze 樣本檔 新分析檔');
