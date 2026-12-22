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
    result=page.evaluate("""async()=>{
      const {game:g,ui}=ageOfAsh;
      (await import('/tools/qa/tiered_protocol.js')).setup(250,'mixed');
      g.update=()=>{};
      const ref=Object.create(ui),test=Object.create(ui),rows=[];
      for(const target of [ref,test]){
        target.minimapFog=null;target.miniCtx=document.createElement('canvas').getContext('2d');
        target.miniCtx.canvas.width=456;target.miniCtx.canvas.height=318;
      }
      ref.minimapSightLayer=function(game,W,H){
        const fog=this.minimapFog||(this.minimapFog=document.createElement('canvas'));
        const toMap=(x,y)=>({x:x/game.world.size*W,y:y/game.world.size*H});
        fog.width=W;fog.height=H;const fc=fog.getContext('2d');fc.fillStyle='#10150e';fc.fillRect(0,0,W,H);fc.globalCompositeOperation='destination-out';
        for(const e of [...game.units,...game.buildings])if(e.alive&&e.team==='player'){const p=toMap(e.x+(e.w||0)/2,e.y+(e.h||0)/2),r=game.sightRadius(e);fc.beginPath();fc.ellipse(p.x,p.y,r/game.world.size*W,r/game.world.size*H,0,0,Math.PI*2);fc.fill();}
        return fog;
      };
      for(const moving of [false,true]){
        for(let i=0;i<26;i++){
          if(moving)g.units[0].y+=.01;
          const row={moving};
          for(const target of i%2?[test,ref]:[ref,test]){
            const start=performance.now();
            target.drawMinimap(g);
            row[target===ref?'base':'after']=performance.now()-start;
          }
          if(i>=2)rows.push(row);
        }
      }
      return rows;
    }""")
    (Path(__file__).parent/'pairs.json').write_text(json.dumps(result))
    import statistics
    for moving in [False,True]:
        rows=[v for v in result if v['moving']==moving]
        print('移動' if moving else '靜止',[(k,statistics.median(v[k] for v in rows),statistics.mean(v[k] for v in rows)) for k in ['base','after']])
    assert not errors,errors
    browser.close()
