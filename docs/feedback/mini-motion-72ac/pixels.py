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
    print(page.evaluate("""async()=>{
      const {game:g,ui}=ageOfAsh;
      (await import('/tools/qa/tiered_protocol.js')).setup(250,'mixed');
      g.update=()=>{};
      const m=ui.el.minimap,u=g.units[0],ref=document.createElement('canvas');
      const results=[];
      const ctx=ui.minimapFog.getContext('2d'),fill=ctx.fill.bind(ctx);
      let count=0;
      ctx.fill=(...args)=>{count++;return fill(...args)};
      ui.drawMinimap(g);
      for(const kind of ['靜止','移動']){
        count=0;
        for(let i=0;i<12;i++){
          if(kind==='移動')u.y+=.01;
          ui.drawMinimap(g);
        }
        results.push([kind+'十二次遮罩填色',count]);
      }
      ctx.fill=fill;
      function compare(label){
        const w=m.width,h=m.height;
        ui.drawMinimap(g);
        ref.width=w;ref.height=h;
        const c=ref.getContext('2d');
        c.fillStyle='#10150e';c.fillRect(0,0,w,h);c.globalCompositeOperation='destination-out';
        for(const e of [...g.units,...g.buildings])if(e.alive&&e.team==='player'){
          const x=(e.x+(e.w||0)/2)/g.world.size*w,y=(e.y+(e.h||0)/2)/g.world.size*h,r=g.sightRadius(e);
          c.beginPath();c.ellipse(x,y,r/g.world.size*w,r/g.world.size*h,0,0,Math.PI*2);c.fill();
        }
        const a=c.getImageData(0,0,w,h).data,b=ui.minimapFog.getContext('2d').getImageData(0,0,w,h).data;
        let delta=0;for(let i=0;i<a.length;i+=4)if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]||a[i+3]!==b[i+3])delta++;
        results.push([label,delta]);
      }
      for(let i=0;i<12;i++){for(const e of g.units)if(e.team==="player")e.x+=.01;compare("全隊"+i)}
      compare('初始');compare('靜止');u.x+=.73;compare('移動');u.alive=false;compare('死亡');
      g.effects.sandstorm=3;compare('沙暴');g.effects.sandstorm=0;compare('恢復');
      m.width=390;m.height=260;compare('縮放');m.width=456;m.height=318;compare('還原');
      for(const e of [...g.units,...g.buildings])if(e.team==='player')e.alive=false;
      compare('視野清空');u.alive=true;compare('重新開啟');
      return results;
    }"""))
    assert not errors,errors
    browser.close()
