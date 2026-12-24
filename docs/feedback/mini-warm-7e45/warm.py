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
    assert meta['commit']=='930a031f3563475acd6f5e9b2142f74058e3d1f9'
    import hashlib
    out=Path(__file__).parent
    prototype=(out.parent/'mini-union-8d32'/'union.js').read_bytes()
    digest=hashlib.sha256(prototype).hexdigest()
    raw=(out.parent/'mini-cross-34cf'/'frames.json').read_bytes()
    route_hash=hashlib.sha256(raw).hexdigest()
    assert route_hash=='5341a50935fb6e91eaddadc71e51fdf25b46e3cf785473bfdf17920c0d5dcfc0'
    archive=json.loads(raw)
    assert archive['prototype']==digest and archive['build']==meta['commit']
    assert archive['browser']==browser.version
    result=page.evaluate("""async archive=>{
      """+prototype.decode()+"""
      const {game:g,ui}=ageOfAsh;
      (await import('/tools/qa/tiered_protocol.js')).setup(250,'mixed');
      g.update=()=>{};
      const units=g.units,buildings=g.buildings;
      const {width:w,height:h}=ui.el.minimap;
      function make(candidate){
        const v=Object.create(ui);
        v.minimapSightShapes=[];
        v.minimapSightSource=null;
        v.minimapFog=document.createElement('canvas');
        const dst=document.createElement('canvas');
        dst.width=w;dst.height=h;
        v.miniCtx=dst.getContext('2d');
        v.fullSight=ui.minimapSightLayer;
        v.localCount=0;
        v.unionScratch=null;
        if(candidate)v.minimapSightLayer=localSight;
        return v;
      }
      const mover=units[112];
      if(mover.id!==archive.mover || w!==archive.w || h!==archive.h ||
         units.length!==archive.units || !mover.alive || mover.team!=='player')
        throw Error('場景不符');
      const others=[...units,...buildings].filter(e=>e!==mover&&e.alive&&e.team==='player');
      function measure(v){
        const t=performance.now();
        v.drawMinimap(g);
        return performance.now()-t;
      }
      const runs=[];
      for(let block=0;block<4;block++)for(let slot=0;slot<2;slot++){
        const warm=!!((block+slot)%2),startBase=(block<2)===(slot===0);
        const a=make(false),b=make(true);
        function draw(i,baseFirst){
          const {x,y,overlap}=archive.rows[i];
          mover.x=x;mover.y=y;
          const n=others.filter(e=>Math.hypot(e.x+(e.w||0)/2-x,e.y+(e.h||0)/2-y)<=g.sightRadius(e)).length;
          if(n!==overlap)throw Error('重疊數不符 '+i);
          const before=b.localCount,scratchBefore=!!b.unionScratch;
          let base,local;
          if(baseFirst){base=measure(a);local=measure(b)}
          else{local=measure(b);base=measure(a)}
          return {i,baseFirst,base,local,updates:b.localCount-before,scratchBefore};
        }
        const init=draw(0,!startBase);
        const warmup=warm?[1,2,3,4,5,6,5,4,3,2,1,0].map((i,k)=>draw(i,k%2?!startBase:startBase)):[];
        const rows=archive.rows.slice(1,54).map((r,k)=>{
          if(r.leg!==1)throw Error('路段不符');
          return draw(k+1,k%2?!startBase:startBase);
        });
        runs.push({block,slot,warm,startBase,init,warmup,rows});
      }
      return {w,h,runs};
    }""",archive)
    result.update(errors=errors,route=route_hash,prototype=digest,build=meta['commit'],browser=browser.version)
    with (out/'timing.json').open('x') as f:
        json.dump(result,f,separators=(',',':'))
    browser.close()
    print('配對組數',len(result['runs']),'錯誤',errors)
    assert not errors
