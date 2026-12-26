// 從根目錄執行，依序提供本機構建目錄及尚不存在的輸出檔。
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {gunzipSync} = require('node:zlib');
const {createHash} = require('node:crypto');
const {chromium} = require('playwright');
const [build, out] = process.argv.slice(2);
const source = '6a320d52f3e23538c011db67dc65fb1caf87c5fc';
const save = 'docs/feedback/wave10-core-battery-a72e/screen-native.json.gz';
const sha = b => createHash('sha256').update(b).digest('hex');
const bytes = fs.readFileSync(save);
const meta = JSON.parse(fs.readFileSync(path.join(build,'build-metadata.json')));
assert.equal(meta.commit,source);
assert(!fs.existsSync(out));
const origin = 'http://127.0.0.1:28150';
const report = {source,save,saveSha256:sha(bytes),node:process.version,errors:[],status:'FAIL'};

// 在頁面執行。只讀取繪圖器本幀已產生的投影，計時期間不序列化或重算幾何。
function install(rawSave) {
  localStorage.setItem('riftwatch.playtest.v227.run.v1',rawSave);
  const raf = window.requestAnimationFrame.bind(window);
  const times = [], longest = [];
  let start, prior, peak, first, current, hooked = false, done = false;
  let finish;
  window.measurement = new Promise(resolve => { finish = resolve; });
  window.requestAnimationFrame = function(callback) {
    if (done || callback.name !== 'frame') return raf(callback);
    return raf(function(now) {
      const begin = performance.now();
      const app = window.ageOfAsh;
      if (!app || app.game.inMenu) return callback(now);
      const {game,renderer} = app;
      if (!hooked) {
        start = begin;
        const draw = renderer.drawVisibility;
        renderer.drawVisibility = function(...args) {
          const t = performance.now();
          const result = draw.apply(this,args);
          const end = performance.now();
          if (current) {
            current.calls++;
            current.visionMs = end-t;
            const cache = this.visionMaskCache;
            // rawShapes 每次重建都換成新陣列，快取命中時保留原值。
            current.raw = cache.rawShapes;
            current.kept = cache.shapes;
            current.viewport = [this.w,this.h,this.dpr];
          }
          return result;
        };
        hooked = true;
      }
      if (prior) {
        // 等到下次回呼才知道前一幀的間隔，最後一幀無完整區間就不納入。
        prior.gapMs = begin-prior.begin;
        const {id,gapMs,callbackMs,visionMs,calls,sim} = prior;
        times.push([id,gapMs,callbackMs,visionMs,calls,sim]);
        first ??= prior;
        if (!peak || visionMs > peak.visionMs) peak = prior;
        longest.push(prior);
        longest.sort((a,b) => b.gapMs-a.gapMs);
        if (longest.length > 3) longest.pop();
        if (begin-first.begin >= 8000 || game.phase !== 'wave') {
          done = true;
          finish({warmupMs:first.begin-start,windowMs:begin-first.begin,seed:game.seed,
            wave:game.waveIndex+1,phase:game.phase,columns:['id','gapMs','callbackMs','visionMs','calls','sim'],
            times,top:longest.map(f=>f.id),peak:peak.id,
            projections:[...new Set([first,...longest,peak])]});
          return callback(now);
        }
      }
      if (begin-start < 2000) return callback(now);
      current = {id:times.length+1,begin,calls:0};
      callback(now);
      current.callbackMs = performance.now()-begin;
      current.sim = game.time;
      prior = current;
      current = null;
    });
  };
}

async function verify(data) {
  const {times,projections,top,peak} = data;
  assert.equal(data.wave,10);
  assert.equal(data.seed,1116648138);
  assert.equal(data.phase,'wave');
  assert(times.length >= 10 && data.windowMs >= 8000);
  let total = 0;
  times.forEach(([id,gap,cb,vision,calls,sim],i) => {
    assert.equal(id,i+1);
    assert.equal(calls,1);
    assert([gap,cb,vision,sim].every(Number.isFinite) && gap >= cb && cb >= vision && vision >= 0);
    total += gap;
  });
  assert(Math.abs(total-data.windowMs) < 0.01 && times.at(-1)[5] > times[0][5]);
  const by = col => [...times].sort((a,b) => b[col]-a[col]);
  assert.deepEqual(top,by(1).slice(0,3).map(t=>t[0]));
  assert.equal(peak,by(3)[0][0]);
  assert.deepEqual(projections.map(f=>f.id),[...new Set([1,...top,peak])]);
  const {clipVisionCircles,pruneVisionCircles} = await import('../../../js/vision-mask.js');
  const {HALF_W,HALF_H} = await import('../../../js/utils.js');
  const ratio = HALF_W/HALF_H;
  for (const f of projections) {
    assert.deepEqual([f.id,f.gapMs,f.callbackMs,f.visionMs,f.calls,f.sim],times[f.id-1]);
    assert.deepEqual(f.viewport,[1440,900,1]);
    assert(f.raw.length > 0);
    const circles = f.raw.map(([x,y,rx,ry]) => {
      assert([x,y,rx,ry].every(Number.isFinite) && rx > 0 && ry > 0);
      return {x,y:y*ratio,radius:rx,screenX:x,screenY:y,rx,ry};
    });
    const clipped = clipVisionCircles(circles,...f.viewport.slice(0,2));
    const kept = pruneVisionCircles(clipped,2*Math.max(1,Math.abs(ratio)));
    assert.deepEqual(kept.map(c=>[c.screenX,c.screenY,c.rx,c.ry]),f.kept);
    f.clippedCount = clipped.length;
    f.keptCount = kept.length;
    delete f.kept;
  }
  assert(new Set(projections.map(f=>JSON.stringify(f.raw))).size > 1);
}

(async () => {
  let browser;
  try {
    browser = await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
    report.chromium = browser.version();
    const cdp = await browser.newBrowserCDPSession();
    report.gpu = (await cdp.send('SystemInfo.getInfo')).gpu.devices.map(d=>d.deviceString);
    const page = await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});
    page.on('pageerror',err => report.errors.push(err.message));
    const mime = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json',
      '.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.md':'text/plain'};
    await page.route('**/*',route => {
      const u = new URL(route.request().url());
      const name = u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname.slice(1));
      if (u.origin !== origin || (name !== 'build-metadata.json' && !Object.hasOwn(meta.files,name))) return route.abort();
      return route.fulfill({body:fs.readFileSync(path.join(build,name)),contentType:mime[path.extname(name)] || 'application/octet-stream'});
    });
    await page.addInitScript(install,gunzipSync(bytes).toString());
    await page.goto(origin);
    await page.waitForFunction(()=>window.ageOfAsh?.playtestBuild?.resourceVerification);
    report.build = await page.evaluate(()=>ageOfAsh.playtestBuild);
    assert.equal(report.build.commit,source);
    assert.equal(report.build.resourceVerification,'SHA256_MATCH_'+Object.keys(meta.files).length+'_FILES');
    await page.locator('#btn-continue').click();
    report.sample = await page.evaluate(()=>Promise.race([window.measurement,
      new Promise((_,reject)=>setTimeout(()=>reject(Error('未取得完整動態取樣')),25000))]));
    await verify(report.sample);
    assert.deepEqual(report.errors,[]);
    report.status = 'PASS';
  } catch (error) {
    report.failure = error.stack;
    process.exitCode = 1;
  } finally {
    await browser?.close();
    fs.writeFileSync(out,JSON.stringify(report)+'\n',{flag:'wx'});
    console.log(report.status,report.failure || report.sample.times.length,report.errors);
  }
})();
