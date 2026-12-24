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
    assert digest=='0ded761eed4a7f954fa5e6f8dfd9e7b15802d437fd7b9bf12eb6885581792d45'
    result=page.evaluate("""async()=>{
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
        if(candidate)v.minimapSightLayer=localSight;
        return v;
      }
      const mover=units[112],a=make(false),b=make(true);
      if(!mover.alive||mover.team!=='player'||mover.type!=='guard')throw Error('隊形中央單位不符');
      const others=[...units,...buildings].filter(e=>e!==mover&&e.alive&&e.team==='player');
      const points=[[mover.x,mover.y],[18.61,39.17],[8.41,29.37],[27.83,30.21],[18.3,18.3]];
      const pixels=c=>new Uint32Array(c.getImageData(0,0,w,h).data.buffer);
      function diff(x,y){
        let n=0;
        for(let i=0;i<x.length;i++)if(x[i]!==y[i])n++;
        return n;
      }
      const rows=[];
      let last;
      function frame(leg,x,y){
        mover.x=x;mover.y=y;
        const overlap=others.filter(e=>Math.hypot(e.x+(e.w||0)/2-x,e.y+(e.h||0)/2-y)<=g.sightRadius(e)).length;
        const count=b.localCount;
        a.drawMinimap(g);b.drawMinimap(g);
        const ref=pixels(a.minimapFog.getContext('2d')),test=pixels(b.minimapFog.getContext('2d'));
        const mask=diff(ref,test),map=diff(pixels(a.miniCtx),pixels(b.miniCtx));
        rows.push({leg,x,y,overlap,local:b.localCount-count,changed:last?diff(ref,last):0,mask,map});
        last=ref;
      }
      frame(0,...points[0]);
      for(let leg=1;leg<points.length;leg++){
        const [x,y]=points[leg-1],[xx,yy]=points[leg];
        const steps=Math.ceil(Math.hypot(xx-x,yy-y)/.4);
        for(let i=1;i<=steps;i++)frame(leg,x+(xx-x)*i/steps,y+(yy-y)*i/steps);
      }
      return {w,h,units:units.length,others:others.length,mover:mover.id,points,rows};
    }""")
    result.update(errors=errors,prototype=digest,build=meta['commit'],browser=browser.version)
    with (out/'frames.json').open('x') as f:
        json.dump(result,f,separators=(',',':'))
    browser.close()
    rows=result['rows']
    for leg in range(5):
        s=[r for r in rows if r['leg']==leg]
        print('路段',leg,'幀數',len(s),'重疊最少及最多',min(r['overlap'] for r in s),max(r['overlap'] for r in s),
              '原遮罩變動',sum(r['changed']>0 for r in s),'遮罩及整圖差異像素總數',sum(r['mask'] for r in s),sum(r['map'] for r in s))
    assert not errors and result['units']==250 and result['others']==155
    assert rows[0]['overlap']>=3 and min(r['overlap'] for r in rows)==0 and rows[-1]['overlap']>=3
    assert any(r['overlap']>=3 and r['changed'] for r in rows)
    assert rows[0]['local']==0 and all(r['local']==1 for r in rows[1:])
    assert all(r['mask']==0 and r['map']==0 for r in rows)
