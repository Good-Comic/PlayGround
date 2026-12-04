const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright-core');
const root = path.resolve(process.argv[2]);
const mime = {'.js':'text/javascript','.mjs':'text/javascript','.html':'text/html','.css':'text/css','.svg':'image/svg+xml','.png':'image/png'};
(async()=>{
  const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox'],headless:true});
  try{
    const page=await browser.newPage({viewport:{width:Number(process.env.VIEWPORT_WIDTH||1440),height:Number(process.env.VIEWPORT_HEIGHT||900)}});
    const errors=[];
    page.on('pageerror',e=>errors.push(String(e)));
    await page.route('http://localhost/**',async(route)=>{
      const pathname=new URL(route.request().url()).pathname;
      const file=pathname==='/fixture.mjs'?path.join(__dirname,'fixture.mjs'):path.join(root,pathname==='/'?'index.html':pathname);
      if(!fs.existsSync(file))return route.fulfill({status:404});
      return route.fulfill({body:fs.readFileSync(file),contentType:mime[path.extname(file)]||'application/octet-stream'});
    });
    await page.goto('http://localhost/');
    await page.waitForFunction(()=>window.ageOfAsh?.game);
    const points=await page.evaluate(async()=>{
      const m=await import('/fixture.mjs'),g=ageOfAsh.game;
      ageOfAsh.startGame();
      g.update=()=>{};
      const fixture=m.setup(g);
      window.__case=fixture;
      g.focusAt(fixture.actor.x + 2, fixture.actor.y);
      for(let i=0;i<90;i++)g.updateCamera(1/60);
      window.__run=m.run;
      for(const el of document.querySelectorAll('#menu-screen'))el.style.display='none';
      const bounds=document.querySelector('canvas').getBoundingClientRect();
      return [fixture.actor,...fixture.allies,fixture.target].map(u=>{
        const p=m.clickPoint(g,u);
        return {x:p.x+bounds.left,y:p.y+bounds.top,id:u.id,tag:document.elementFromPoint(p.x+bounds.left,p.y+bounds.top)?.tagName};
      });
    });
    for(const [i,p]of points.entries()){
      if(p.tag!=='CANVAS')throw Error(JSON.stringify(p));
      if(i===3){await page.mouse.click(p.x,p.y,{button:'right'});break;}
      if(i>0)await page.keyboard.down('Shift');
      await page.mouse.click(p.x,p.y);
      if(i>0)await page.keyboard.up('Shift');
    }
    const result=await page.evaluate(()=>__run(__case));
    if(process.env.CAPTURE) await page.screenshot({path:process.env.CAPTURE});
    console.log(JSON.stringify({points,result,errors},null,2));
    if(!result.accepted||errors.length)process.exitCode=1;
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
