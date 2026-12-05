const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright-core');
const root=path.resolve(process.argv[2]);
const mime={'.js':'text/javascript','.html':'text/html','.css':'text/css','.png':'image/png','.svg':'image/svg+xml'};
const labels={'zh-Hant':'開始遊戲','zh-Hans':'开始游戏',ja:'ゲーム開始',en:'Start Game'};

async function main(){
  const browser=await chromium.launch({headless:true,executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
  try{
    const cases=[];
    for(const [locale,label] of Object.entries(labels)){
      const context=await browser.newContext({locale,viewport:{width:1440,height:900}});
      try{
        const errors=[],missing=[];
        await context.route('http://localhost/**',route=>{
          const name=new URL(route.request().url()).pathname;
          const file=path.join(root,name==='/'?'index.html':name);
          if(!fs.existsSync(file)){if(name!=='/favicon.ico')missing.push(name);return route.fulfill({status:404});}
          return route.fulfill({body:fs.readFileSync(file),contentType:mime[path.extname(file)]||'application/octet-stream'});
        });
        const page=await context.newPage();
        page.on('pageerror',error=>errors.push(String(error)));
        await page.goto('http://localhost/');
        await page.selectOption('#setup-locale',locale);
        const button=page.getByRole('button',{name:label,exact:true});
        assert.equal(await button.count(),1);
        assert.equal((await button.locator('[data-i18n="menu.start"]').textContent()).trim(),label);
        await page.reload();
        await button.waitFor();
        assert.equal(await page.locator('#setup-locale').inputValue(),locale);
        await page.locator('#setup-seed').fill('bf63-smoke');
        await button.focus();
        await page.keyboard.press('Enter');
        await page.waitForFunction(()=>window.ageOfAsh?.game.inMenu===false&&ageOfAsh.game.runTime>0);
        assert.deepEqual(errors,[]);
        assert.deepEqual(missing,[]);
        cases.push({locale,label,accessibleName:label,reloaded:true,keyboardStarted:true,errors,missing});
      }finally{await context.close();}
    }
    console.log(JSON.stringify({cases},null,2));
  }finally{await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
