import sys,json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'rally-perf-6b93'))
from run import Local,ThreadingHTTPServer,Thread,meta
from playwright.sync_api import sync_playwright
with ThreadingHTTPServer(('127.0.0.1',0),Local) as server,sync_playwright() as pw:
    Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1600,'height':1100})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_default_timeout(60000)
    page.goto(f'http://127.0.0.1:{server.server_port}',wait_until='domcontentloaded')
    page.wait_for_function("() => /^SHA256_MATCH_/.test(ageOfAsh.playtestBuild?.resourceVerification || '')")
    print(meta['commit'],page.evaluate('ageOfAsh.playtestBuild.resourceVerification'),browser.version)
    page.select_option('#setup-locale','zh-Hant')
    page.click('#btn-start')
    pt=page.evaluate("""async()=>{
      const {game:g,ui}=ageOfAsh;
      (await import('/tools/qa/tiered_protocol.js')).setup(250,'mixed');
      const u=g.units[0];
      window.tip=ui.el.tooltip;
      g.update=()=>g.updateHover?.();
      const r=document.querySelector('#game').getBoundingClientRect(),p=g.screenPos(u.x,u.y);
      return [p.x+r.left,p.y+r.top-4];
    }""")
    page.mouse.move(*pt)
    print(page.evaluate("""()=>{
      const {game:g,ui}=ageOfAsh;
      g.hovered=g.pickAt(g.mouse.x,g.mouse.y);ui.updateHover(g);
      return [g.units.length,g.hovered?.id,tip.innerText];
    }"""))
    print(page.evaluate("""()=>{
      const {game:g,ui}=ageOfAsh;
      const observer=new MutationObserver(()=>{});
      observer.observe(tip,{childList:true,subtree:true,characterData:true});
      const samples=[];
      const orig={};
      for(const k of ['offsetWidth','offsetHeight']){
        const get=Object.getOwnPropertyDescriptor(HTMLElement.prototype,k).get;
        orig[k]=0;Object.defineProperty(tip,k,{configurable:true,get(){orig[k]++;return get.call(this)}});
      }
      for(let i=0;i<120;i++){
        const start=performance.now();ui.updateHover(g);samples.push(performance.now()-start);
      }
      const mutations=observer.takeRecords().length;observer.disconnect();
      for(const k in orig)delete tip[k];
      return {mutations,...orig,ms:samples.reduce((a,b)=>a+b),p95:samples.sort((a,b)=>a-b)[113]};
    }"""))
    for width,height in [(1600,1100),(1024,720)]:
        page.set_viewport_size({'width':width,'height':height})
        print(page.evaluate("""async()=>{
          const {game:g,ui}=ageOfAsh,{setLocale}=await import('/js/i18n.js');
          const result=[];
          for(const lang of ['zh-Hant','zh-Hans','en','ja']){
            setLocale(lang,{persist:false});
            g.hoveredResource=null;g.hovered=g.units[0];g.mouse.x=innerWidth-1;g.mouse.y=innerHeight-1;
            ui.updateHover(g);const old=tip.innerText;
            g.hovered.hp--;ui.updateHover(g);
            const rect=tip.getBoundingClientRect();
            if(old===tip.innerText || rect.right>innerWidth-9 || rect.bottom>innerHeight-9 || !rect.width)throw Error(lang+' '+JSON.stringify(rect));
            result.push([lang,rect.right,rect.bottom]);
            g.hoveredResource=g.world.resources[0];ui.updateHover(g);
            const resource=tip.innerText;g.hoveredResource.amount--;ui.updateHover(g);
            if(resource===tip.innerText)throw Error('資源未更新');
            g.grabbing=true;ui.updateHover(g);if(tip.style.display!=='none')throw Error('拖曳未隱藏');
            g.grabbing=false;ui.updateHover(g);if(tip.style.display!=='block')throw Error('未恢復');
          }
          return result;
        }"""))
    assert not errors,errors
    browser.close()
