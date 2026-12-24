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
    history=(out.parent/'mini-warm-7e45/timing.json').read_bytes()
    assert hashlib.sha256(history).hexdigest()=='0cd18093fb88cc82152153dec3c3b6e507d3cdff91586481904f522e0ce3bca0'
    previous=json.loads(history)
    assert previous['route']==route_hash
    ref=next(r for r in previous['runs'] if r['block']==1 and not r['warm'])['rows'][22]
    assert ref['i']==23 and ref['scratchBefore'] and not ref['baseFirst']
    # 只在記憶體中拆開原本交錯執行的篩選及繪製，保留相同順序。
    split=prototype.decode()
    def mark(anchor, code):
        global split
        assert split.count(anchor)==1
        split=split.replace(anchor,code+'\n  '+anchor)
    mark('const fog =','const t0=performance.now();')
    mark("const target =","const t1=performance.now();")
    mark("ctx.globalCompositeOperation = 'source-over';","const t2=performance.now();")
    mark('for (let j=0;', 'const t3=performance.now(), selected=[];')
    mark('ctx.beginPath();', '''  selected.push(j);
  }
  const t4=performance.now();
  for(const idx of selected){
    const x=s[idx],y=s[idx+1],u=s[idx+2],v=s[idx+3];''')
    mark("target.globalCompositeOperation =", "const t5=performance.now();")
    mark('this.localCount++;','''const t6=performance.now();
  this.stage={scan:t1-t0,setup:t2-t1,clear:t3-t2,filter:t4-t3,paint:t5-t4,
              copy:t6-t5,canvas:t3-t2+t6-t4,sources:i/4,hits:selected.length,regions};''')
    split=split.replace('function localSight(', 'function stagedSight(')
    result=page.evaluate("""async archive=>{
      """+prototype.decode()+split+"""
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
      function position(k){
        const {x,y,overlap}=archive.rows[k];
        mover.x=x;mover.y=y;
        const n=others.filter(e=>Math.hypot(e.x+(e.w||0)/2-x,e.y+(e.h||0)/2-y)<=g.sightRadius(e)).length;
        if(n!==overlap)throw Error('重疊數不符');
      }
      const a=make(false),b=make(true),control=make(true);
      b.minimapSightLayer=stagedSight;
      position(22);
      for(const v of [a,b,control])v.drawMinimap(g);
      const rows=[];
      for(let k=0;k<9;k++){
        if(k){position(22);b.drawMinimap(g);a.drawMinimap(g)}
        position(23);
        const before=b.localCount;
        const t=performance.now();
        b.drawMinimap(g);
        const end=performance.now();
        a.drawMinimap(g);
        const base=performance.now()-end;
        if(b.localCount!==before+1||!b.unionScratch)throw Error('未局部更新');
        rows.push({...b.stage,total:end-t,base});
      }
      control.drawMinimap(g);
      function diff(ctx1,ctx2){
        const read=ctx=>ctx.getImageData(0,0,w,h).data;
        const left=read(ctx1),right=read(ctx2);
        let count=0;
        for(let i=0;i<left.length;i++)if(left[i]!==right[i])count++;
        return count;
      }
      const diffs=[a,control].map(v=>[diff(v.minimapFog.getContext('2d'),b.minimapFog.getContext('2d')),
                                       diff(v.miniCtx,b.miniCtx)]);
      return {w,h,rows,diffs};
    }""",archive)
    browser.close()
    result.update(errors=errors,route=route_hash,prototype=digest,build=meta['commit'],browser=browser.version,reference=ref)
    with (out/'timing.json').open('x') as f:
        json.dump(result,f,indent=2)
    print('錯誤',errors,'末次與原版、未拆分原型的遮罩和小地圖差異',result['diffs'])
    from statistics import median
    print('毫秒，首次、後八次中位數、後八次最大值')
    for key in ['scan','setup','clear','filter','paint','copy','canvas','total','base']:
        first,*rest=[r[key] for r in result['rows']]
        print(key,round(first,3),round(median(rest),3),round(max(rest),3))
    assert not errors and result['diffs']==[[0,0],[0,0]]
