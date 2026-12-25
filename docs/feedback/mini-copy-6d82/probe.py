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
    code=prototype.decode()
    anchor='for (const region of regions) {'
    assert code.count(anchor)==1
    merged=code.replace('function localSight(', 'function mergedSight(').replace(anchor, """
  let writes=regions;
  if(regions.length===2){
    const [p,q]=regions;
    const low=Math.min(p[1],q[1]), endP=p[1]+p[3], endQ=q[1]+q[3];
    if(p[0]===q[0] && p[2]===q[2] && Math.max(p[1],q[1])<Math.min(endP,endQ))
      writes=[[p[0],low,p[2],Math.max(endP,endQ)-low]];
  }
  for (const region of writes) {""")
    result=page.evaluate("""async archive=>{
      """+prototype.decode()+merged+"""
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
      function diff(ctx1,ctx2){
        const read=ctx=>ctx.getImageData(0,0,w,h).data;
        const left=read(ctx1),right=read(ctx2);
        let count=0;
        for(let i=0;i<left.length;i++)if(left[i]!==right[i])count++;
        return count;
      }
      const rows=[];
      function draw(v){
        const count=v.localCount;
        const start=performance.now();
        v.drawMinimap(g);
        const elapsed=performance.now()-start;
        if(v.localCount!==count+1)throw Error('未局部更新');
        return elapsed;
      }
      for(let block=0;block<2;block++){
        const views=[make(true),make(true)];
        const single=views[block],double=views[1-block];
        position(22);
        for(const v of views)v.drawMinimap(g);
        for(let k=0;k<=20;k++){
          if(k){
            position(22);
            single.minimapSightLayer=localSight;
            for(const v of views)draw(v);
          }
          single.minimapSightLayer=mergedSight;
          position(23);
          const singleFirst=(block+k)%2===1;
          let one,two;
          if(singleFirst){one=draw(single);two=draw(double)}
          else{two=draw(double);one=draw(single)}
          rows.push({block,k,singleFirst,one,two});
        }
      }
      // 使用獨立畫布觀察回寫範圍，避免像素讀回干擾計時。
      const full=make(false),a=make(true),b=make(true);
      b.minimapSightLayer=mergedSight;
      position(22);
      for(const v of [full,a,b])v.drawMinimap(g);
      const fog=v=>v.minimapFog.getContext('2d');
      const writes=[a,b].map(v=>{
        const ctx=fog(v), original=ctx.drawImage, calls=[];
        ctx.drawImage=function(source,...args){
          calls.push(args);
          return original.call(this,source,...args);
        };
        return calls;
      });
      const checks=[];
      for(const step of [23,22,23]){
        position(step);
        for(const v of [full,a,b])v.drawMinimap(g);
        checks.push({step,diffs:[a,full].map(v=>[diff(fog(v),fog(b)),diff(v.miniCtx,b.miniCtx)]),
                     calls:writes.map(list=>list.splice(0))});
      }
      return {rows,checks,w,h};
    }""",archive)
    browser.close()
    result.update(errors=errors,route=route_hash,prototype=digest,build=meta['commit'],browser=browser.version)
    with (out/'timing.json').open('x') as f:
        json.dump(result,f,indent=2)
    from statistics import median
    import math
    print('兩次與一次回寫各列 P50、P95 毫秒，末欄為一次較快對數')
    rows=result['rows']
    def show(name,group):
        def stats(key):
            values=sorted(r[key] for r in group)
            return [round(median(values),3),round(values[math.ceil(len(group)*.95)-1],3)]
        print(name,len(group),stats('two'),stats('one'),sum(r['one']<r['two'] for r in group))
    print('首次',[(r['two'],r['one']) for r in rows if not r['k']])
    rest=[r for r in rows if r['k']]
    show('沿用',rest)
    for flag in [False,True]:
        show('一次先' if flag else '兩次先',[r for r in rest if r['singleFirst']==flag])
        show('組別'+str(int(flag)),[r for r in rest if r['block']==flag])
    print(result['checks'],errors)
    assert not errors and len(rest)==40
    for check in result['checks']:
        assert check['diffs']==[[0,0],[0,0]]
        double,single=check['calls']
        assert sorted(double)==sorted([r*2 for r in [[102,124,132,95],[102,127,132,94]]])
        assert single==[[102,124,132,97]*2]
