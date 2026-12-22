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
      const {game:g,renderer:r,ui}=ageOfAsh;
      const proto=await import('/tools/qa/tiered_protocol.js');
      proto.setup(250,'mixed');
      g.setSelection([g.units[0]]);
      g.mouse.dirty=false;g.hovered=null;g.hoveredResource=null;
      const frames=[];let row={},prev=performance.now();
      for(const [obj,keys] of [[r,['draw','drawVisibility','drawTerrain','drawUnit','drawBuilding','drawAtmosphere']],
        [ui,['update','paintHUD','drawMinimap','updateSelection','updateHover','updateCommandAffordability']],[g,['update']]]){
        for(const k of keys){
          const fn=obj[k],key=obj===g?'sim':k;
          obj[k]=function(...args){
            const start=performance.now(),v=fn.apply(this,args);
            row[key]=(row[key]||0)+performance.now()-start;return v;
          };
        }
      }
      for(let i=0;i<58;i++){
        const now=await new Promise(requestAnimationFrame);
        if(i>=10)frames.push({...row,interval:now-prev,simTime:g.time,alive:g.units.filter(u=>u.alive).length,hover:!!(g.hovered||g.hoveredResource)});
        row={};prev=now;
      }
      return frames;
    }""")
    out=Path(__file__).parent
    (out/(sys.argv[2]+'.json')).write_text(json.dumps(result))
    for key in sorted(set().union(*(r.keys() for r in result))):
        a=sorted(r.get(key,0) for r in result)
        print(key, len([v for v in a if v]),round(sum(a)/len(a),3),round(a[23],3),round(a[45],3))
    assert not errors,errors
    browser.close()
