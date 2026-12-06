const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright-core');
const root=path.resolve(process.argv[2]);
const types={'.js':'text/javascript','.css':'text/css','.html':'text/html','.png':'image/png','.svg':'image/svg+xml'};

async function main(){
  const browser=await chromium.launch({headless:true,executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
  try {
    const page=await browser.newPage({viewport:{width:1440,height:900}});
    const errors=[],missing=[];
    page.on('pageerror',error=>errors.push(String(error)));
    await page.route('http://localhost/**',route=>{
      const name=new URL(route.request().url()).pathname;
      const file=path.join(root,name==='/'?'index.html':name);
      if(!fs.existsSync(file)){if(name!=='/favicon.ico')missing.push(name);return route.fulfill({status:404});}
      return route.fulfill({body:fs.readFileSync(file),contentType:types[path.extname(file)]||'application/octet-stream'});
    });
    await page.goto('http://localhost/');
    await page.selectOption('#setup-locale','zh-Hant');
    await page.locator('#setup-seed').fill('0');
    await page.click('#btn-start');
    await page.waitForFunction(()=>window.ageOfAsh?.game.inMenu===false&&ageOfAsh.game.runTime>0);
    await page.keyboard.press('Escape');
    await page.waitForFunction(()=>ageOfAsh.game.paused);
    const clocks=()=>page.evaluate(()=>({
      time:ageOfAsh.game.time, runTime:ageOfAsh.game.runTime, prepTimer:ageOfAsh.game.prepTimer
    }));
    const paused=await clocks();
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    const pausedAfter=await clocks();
    assert.equal(pausedAfter.runTime,paused.runTime);
    assert.equal(pausedAfter.prepTimer,paused.prepTimer);
    // The old target advances its internal time during pause. Report separately from the clocks above.
    assert.ok(pausedAfter.time>=paused.time);
    await page.click('#btn-save');
    const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('riftwatch.playtest.v227.run.v1')));
    assert(saved?.units.length>0 && saved.runTime===paused.runTime);
    assert.equal(saved.seed,0);
    const rejected=[];
    for(const name of ['civilization','biome','units','queue']){
      await page.evaluate(({name,saved})=>{
        if(name==='civilization')saved.civId='unknown';
        if(name==='biome')saved.biomeId='unknown';
        if(name==='units')saved.units={corrupt:true};
        if(name==='queue')saved.buildings[0].queue='corrupt';
        localStorage.setItem('riftwatch.playtest.v227.run.v1',JSON.stringify(saved));
      },{name,saved});
      const value=await page.evaluate(()=>localStorage.getItem('riftwatch.playtest.v227.run.v1'));
      await page.reload();
      await page.waitForFunction(()=>window.ageOfAsh?.game);
      const visible=await page.locator('#btn-continue').isVisible();
      const preserved=await page.evaluate(()=>localStorage.getItem('riftwatch.playtest.v227.run.v1'))===value;
      rejected.push({name,visible,preserved});
    }
    console.log(JSON.stringify({rejected}));
    assert(rejected.every(item=>!item.visible&&item.preserved));
    await page.evaluate(snapshot=>localStorage.setItem('riftwatch.playtest.v227.run.v1',JSON.stringify(snapshot)),saved);
    await page.reload();
    await page.waitForFunction(()=>window.ageOfAsh?.game);
    const continueVisible=await page.locator('#btn-continue').isVisible();
    console.log(JSON.stringify({savedSeed:saved.seed,continueVisible}));
    assert(continueVisible,'種子 0 的合法存檔必須顯示繼續遊戲');
    await page.click('#btn-continue');
    await page.waitForFunction(()=>ageOfAsh.game.inMenu===false);
    const restored=await page.evaluate(()=>{
      const game=ageOfAsh.game;
      return {seed:game.seed,time:game.time,phase:game.phase,units:game.units.length};
    });
    assert.equal(restored.seed,saved.seed);
    assert.equal(restored.phase,saved.phase);
    assert.equal(restored.units,saved.units.length);
    assert(restored.time>=saved.time);
    assert.deepEqual(errors,[]);
    assert.deepEqual(missing,[]);
    console.log(JSON.stringify({paused,pausedAfter,saved:{seed:saved.seed,time:saved.time,units:saved.units.length},restored,errors,missing},null,2));
  } finally{await browser.close();}
}
main().catch(error=>{console.error(error);process.exitCode=1;});
