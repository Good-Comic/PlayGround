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
    import subprocess
    src=subprocess.check_output(['git','show','4e87efc0460789633adc87e93a06d4b4ac644611:js/ui.js'],text=True)
    method=src[src.index('  minimapSightLayer('):src.index('  drawMinimap(')]
    result=page.evaluate("""async()=>{
      const previous=({"""+method+"""}).minimapSightLayer;
      const {game:g,ui}=ageOfAsh;
      (await import('/tools/qa/tiered_protocol.js')).setup(250,'mixed');
      g.update=()=>{};
      const W=456,H=318,rows=[];
      function make(old){
        const v=Object.create(ui);
        v.minimapSightShapes=[];v.minimapSightSource=null;
        const fog=v.minimapFog=document.createElement('canvas');
        fog.width=W;fog.height=H;
        const c=fog.getContext('2d'),dst=document.createElement('canvas');
        dst.width=W;dst.height=H;
        const ctx=v.miniCtx=dst.getContext('2d');
        const layer=old?previous:ui.minimapSightLayer;
        const get=fog.getContext.bind(fog),draw=ctx.drawImage.bind(ctx);
        let begin,paint,drawn,end;
        fog.getContext=(...a)=>{paint=performance.now();return get(...a)};
        v.minimapSightLayer=function(...args){
          begin=performance.now();paint=null;
          const result=layer.apply(this,args);drawn=performance.now();return result;
        };
        ctx.drawImage=(img,...args)=>{draw(img,...args);if(img===fog)end=performance.now()};
        return ()=>{
          const start=performance.now();
          v.drawMinimap(g);
          return [(paint??drawn)-begin,paint===null?0:drawn-paint,end-drawn,end-begin,performance.now()-start];
        };
      }
      const a=make(true),b=make(false);
      for(const mode of ['靜止','單人','全隊']){
        for(let i=0;i<26;i++){
          if(mode==='單人')g.units[0].y+=.01;
          if(mode==='全隊')for(const u of g.units)if(u.team==='player')u.x+=.01;
          const row={mode};
          if(i%2){row.b=b();row.a=a()}else{row.a=a();row.b=b()}
          if(i>=2)rows.push(row);
        }
      }
      return rows;
    }""")
    (Path(__file__).parent/(sys.argv[2]+'.json')).write_text(json.dumps(result))
    from statistics import mean,median
    for mode in ['靜止','單人','全隊']:
        for key in ['a','b']:
            data=[r[key] for r in result if r['mode']==mode]
            print(mode,key,[[round(f(s),3) for s in zip(*data)] for f in [median,mean]])
    assert not errors,errors
    browser.close()
