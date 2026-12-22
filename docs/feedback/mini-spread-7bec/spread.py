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
    if sys.argv[2]=='after':
        src=subprocess.check_output(['git','show','976f2ac31d7c1fb7ee37b5f55ec336d8c6723819:js/ui.js'],text=True)
    method=src[src.index('  minimapSightLayer('):src.index('  drawMinimap(')]
    result=page.evaluate("""async()=>{
      const {pruneVisionCircles}=await import('/js/vision-mask.js');
      const layers=[];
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
        layers.push(c);
        let count=0;
        const ellipse=c.ellipse.bind(c);
        c.ellipse=(...args)=>{count++;ellipse(...args)};
        let begin,paint,drawn,end;
        fog.getContext=(...a)=>{paint=performance.now();return get(...a)};
        v.minimapSightLayer=function(...args){
          count=0;begin=performance.now();paint=null;
          const result=layer.apply(this,args);drawn=performance.now();return result;
        };
        ctx.drawImage=(img,...args)=>{draw(img,...args);if(img===fog)end=performance.now()};
        return ()=>{
          const start=performance.now();
          v.drawMinimap(g);
          return [(paint??drawn)-begin,paint===null?0:drawn-paint,end-drawn,end-begin,performance.now()-start,count];
        };
      }
      const all=g.units,buildings=g.buildings,origin=all.map(u=>[u.x,u.y]);
      for(const mode of ['疏散','分散','雙翼','密集']){
        layers.length=0;
        g.units=mode==='疏散'?all.slice(0,25):all;
        g.buildings=mode==='疏散'?[]:buildings;
        let n=0;
        g.units.forEach((u,k)=>{
          if(u.team!=='player')return;
          const i=n++;
          [u.x,u.y]=mode==='疏散'?[4+i%5*10,4+Math.floor(i/5)*10]:
            mode==='分散'?[2+i%13*3.75,2+Math.floor(i/13)*4]:
            mode==='雙翼'?[3+i%2*28+Math.floor(i/2)%8*2,4+Math.floor(i/16)*3]:origin[k];
        });
        const a=make(true),b=make(false);
        for(let i=0;i<26;i++){
          for(const u of g.units)if(u.team==='player')u.x+=.01;
          const row={mode,n};
          if(i%2){row.b=b();row.a=a()}else{row.a=a();row.b=b()}
          if(i>=2)rows.push(row);
        }
        const [x,y]=layers.map(c=>c.getImageData(0,0,W,H).data);
        rows.at(-1).diff=x.reduce((d,v,i)=>d+(v!==y[i]),0);
      }
      return rows;
    }""")
    (Path(__file__).parent/(sys.argv[2]+'.json')).write_text(json.dumps(result))
    from statistics import mean,median
    for mode in ['疏散','分散','雙翼','密集']:
        for key in ['a','b']:
            data=[r[key] for r in result if r['mode']==mode]
            print(mode,key,[[round(f(s),3) for s in zip(*data)] for f in [median,lambda a:sorted(a)[22]]])
    print([(r["mode"],r["n"],r["diff"]) for r in result if "diff" in r])
    assert not any(r.get("diff") for r in result)
    assert not errors,errors
    browser.close()
