const fs=require('fs'),path=require('path'),crypto=require('crypto');
const{chromium}=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright-core');
const out=process.argv[2];if(!out||fs.existsSync(out))throw Error('fresh output required');fs.mkdirSync(out,{recursive:true});
const report={scope:'受控單兵營，食物80、兵費36、保留100；原生總管查看及套用保留20，再呼叫原生13秒軍務檢查。非自然戰役；未以完整固定步進驗證戰鬥。',rows:[],errors:[]};let browser;
(async()=>{try{browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});report.browser=browser.version();
for(const[label,locale,width,height]of[['before','zh-Hant',1440,900],['after','zh-Hant',1440,900],['after','zh-Hans',1280,720],['after','en',1280,720],['after','ja',1366,768]]){
 const root=label==='before'?'/workspace/riftwatch-production-check-7d42c9a1/build':'/workspace/riftwatch-production-gap-8a31d6c2/build';const meta=JSON.parse(fs.readFileSync(root+'/build-metadata.json'));for(const[f,h]of Object.entries(meta.files))if(crypto.createHash('sha256').update(fs.readFileSync(root+'/'+f)).digest('hex')!==h)throw Error('resource hash');
 const c=await browser.newContext({viewport:{width,height}});await c.route('http://localhost/**',async route=>{const u=new URL(route.request().url()).pathname,f=path.resolve(root,'.'+(u==='/'?'/index.html':u));if(!f.startsWith(root+'/'))return route.abort();try{await route.fulfill({body:fs.readFileSync(f),contentType:({'.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.png':'image/png','.svg':'image/svg+xml'})[path.extname(f)]||'application/octet-stream'});}catch{await route.fulfill({status:404,body:'missing'});}});
 const p=await c.newPage();p.on('pageerror',e=>report.errors.push(String(e)));await p.goto('http://localhost/');await p.waitForFunction(()=>/^SHA256_MATCH_\d+_FILES$/.test(window.ageOfAsh?.playtestBuild?.resourceVerification||''));await p.selectOption('#setup-locale',locale);await p.click('#btn-start');



 const setup=await p.evaluate(()=>{const{game:g,ui}=ageOfAsh;g.newRun(42,{civ:'FRK'});g.start();g.update=()=>{};g.autoEconomy=false;g.autoMilitary=true;g.resources={food:80,wood:5000,gold:5000,stone:5000};g.stewards.age='manual';g.stewards.reserve=[100,0,0,0];const b=g.buildings.find(x=>x.type==='barracks');for(const x of g.buildings)g.stewards.military[x.id]={enabled:x===b,units:['militia'],queue:1};b.queue=[];window.__producer=b;ui.hideMenu();ui.hideBoons();ui.hideEnd();ui.showPause(false);ui.update(g);return{id:b.id};});
 await p.click('#btn-stewards-hud');await p.locator('details[data-producer="'+setup.id+'"] > summary').click();await p.locator('details[data-production-unit="militia"] > summary').click();
 const gap=await p.locator('[data-production-gap="food"]').count();const text=await p.locator('details[data-production-unit="militia"]').innerText();
 if(label==='after'&&gap!==1)throw Error('missing gap');if(text.includes('production.gapDetail'))throw Error('untranslated');
 if(label==='after'&&locale==='zh-Hant'){await p.locator('[data-production-gap="food"]').scrollIntoViewIfNeeded();await p.screenshot({path:out+'/gap.png'});}
 await p.locator('[name="reserve0"]').fill('20');await p.click('#steward-apply');
 const result=await p.evaluate(async()=>{const g=ageOfAsh.game;const{productionReadback}=await import('/js/production-readback.js');const ready=productionReadback(g,__producer).units[0].resourceReady;g.paused=false;g.updateAutoAids(13);return{ready,queue:__producer.queue.length,food:g.resources.food,reserve:g.stewards.reserve[0]};});
 report.rows.push({label,locale,files:Object.keys(meta.files).length,gap,text,result,pass:result.ready&&result.queue===1&&result.food===44&&result.reserve===20});await c.close();}
 report.pass=report.rows.length===5&&report.rows.every(r=>r.pass)&&!report.errors.length;
 }catch(e){report.failure=String(e.stack||e);process.exitCode=1;}finally{await browser?.close();fs.writeFileSync(out+'/REPORT.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));}})();
