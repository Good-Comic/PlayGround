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
    const locales=[];
    await page.selectOption('#setup-locale','zh-Hant');
    await page.locator('#setup-seed').fill('exact67b2');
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
    assert.equal(pausedAfter.time,paused.time);
    const initial=await page.evaluate(()=>{
      const g=ageOfAsh.game,u=g.hero;
      const source=g.spawnUnit('archer',u.x+3,u.y,'enemy');
      g.spawnProjectile(source.x,source.y,u,18,'enemy',1,source);
      g.zones.push({x:u.x,y:u.y,r:1.2,delay:.65,damage:16,source,kind:'boss',elapsed:.2,done:false});
      // Prevent new shots after loading. The historical source remains available for attribution.
      source.alive=false;
      return {hp:u.hp,id:u.id,loss:[18,16].reduce((sum,damage)=>sum+Math.max(1,damage-u.armor*.6),0)};
    });
    await page.click('#btn-save');
    const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('riftwatch.run.v1')));
    assert(saved?.units.length>0 && saved.runTime===paused.runTime && saved.time===paused.time);
    console.log(JSON.stringify({projectiles:saved.projectiles?.length||0,zones:saved.zones?.length||0}));
    assert.equal(saved.projectiles?.length,1);
    assert.equal(saved.zones?.length,1);
    await page.reload();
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
    await page.waitForFunction(({hp,id})=>{
      const g=ageOfAsh.game,u=g.units.find(unit=>unit.id===id);
      return u?.hp < hp && g.zones.some(zone=>zone.kind==='boss'&&zone.done===true);
    },initial);
    const after=await page.evaluate(()=>({hp:ageOfAsh.game.hero.hp,shots:ageOfAsh.game.projectiles.length}));
    assert(Math.abs(initial.hp-after.hp-initial.loss)<1e-8);
    assert.equal(after.shots,0);
    assert.deepEqual(errors,[]);
    assert.deepEqual(missing,[]);
    console.log(JSON.stringify({locales,paused,pausedAfter,saved:{seed:saved.seed,time:saved.time,units:saved.units.length},restored,initial,after,errors,missing},null,2));
  } finally{await browser.close();}
}
main().catch(error=>{console.error(error);process.exitCode=1;});
