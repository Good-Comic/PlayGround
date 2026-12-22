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
      const W=456,H=318,rows=[];
      function make(cpu){
        const v=Object.create(ui);
        v.minimapSightShapes=[];v.minimapSightSource=null;
        const fog=v.minimapFog=document.createElement('canvas');
        fog.width=W;fog.height=H;
        const c=cpu?fog.getContext('2d',{willReadFrequently:true}):fog.getContext('2d');
        const dst=document.createElement('canvas');dst.width=W;dst.height=H;
        const ctx=dst.getContext('2d');
        let paint;
        const get=fog.getContext.bind(fog);
        fog.getContext=(...a)=>{paint=performance.now();return get(...a)};
        return ()=>{
          paint=null;
          const start=performance.now();
          v.minimapSightLayer(g,W,H);
          const drawn=performance.now();
          ctx.drawImage(fog,0,0);
          const end=performance.now();
          return [(paint??drawn)-start,paint===null?0:drawn-paint,end-drawn,end-start];
        };
      }
      const a=make(false),b=make(true);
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
