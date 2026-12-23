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
    result=page.evaluate("""async()=>{
      """+Path(__file__).with_name('clip.js' if sys.argv[2]=='clip' else 'union.js').read_text()+"""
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
      function measure(v){
        const start=performance.now();
        v.drawMinimap(g);
        return performance.now()-start;
      }
      function diff(a,b){
        const pixels=c=>new Uint32Array(c.getImageData(0,0,w,h).data.buffer);
        const x=pixels(a),y=pixels(b);
        let n=0;
        for(let i=0;i<x.length;i++)n+=x[i]!==y[i];
        return n;
      }
      const result={w,h};
      const replay="""+json.dumps(sys.argv[2]=="pixels")+""";
      for(const mode of ['dense','sparse']){
        const small=mode==='sparse';
        g.units=small?units.slice(0,25):units;
        g.buildings=small?[]:buildings;
        const allies=g.units.filter(e=>e.team==='player');
        if(small)allies.forEach((u,i)=>{u.x=4+i%5*10;u.y=4+Math.floor(i/5)*10});
        const u=allies[0],x=u.x,y=u.y;
        const a=make(false),b=make(true),rows=[];
        const pixels=[];
        for(let i=-8;i<80;i++){
          u.y=y+(i+9)*.01;
          const row=i%2?[measure(b),measure(a)].reverse():[measure(a),measure(b)];
          if(replay){
            pixels.push([i,diff(a.minimapFog.getContext('2d'),b.minimapFog.getContext('2d')),diff(a.miniCtx,b.miniCtx)]);
          }else if(i>=0)rows.push(row);
        }
        const timed=b.localCount;
        const checks=[];
        function check(label){
          const before=b.localCount;
          measure(a);measure(b);
          checks.push([label,b.localCount-before,diff(a.minimapFog.getContext('2d'),b.minimapFog.getContext('2d')),diff(a.miniCtx,b.miniCtx)]);
        }
        check('靜止');
        for(const [dx,dy] of [[0,0],[.01,.01],[.35,-.08],[0,1],[5,-3]]) {
          u.x=x+dx;u.y=y+dy;check('微移及轉向');
        }
        for(const [px,py] of [[16,16],[17,16],[17.03,16.04],[.1,.1],[49.9,49.9],[24,25]]){
          u.x=px;u.y=py;check('重疊及邊界');
        }
        u.x++;allies[1].x++;check('多人');
        u.alive=false;check('死亡');
        u.alive=true;check('恢復');
        g.effects.sandstorm=3;check('沙暴');
        g.effects.sandstorm=0;check('解除');
        result[mode]={timed,rows,checks,pixels};
      }
      return result;
    }""")
    out=Path(__file__).parent
    with (out/(sys.argv[2]+'.json')).open('x') as f:
        json.dump(result,f,separators=(',',':'))
    from statistics import median
    print(result['w'],result['h'],errors)
    for mode in ('dense','sparse'):
        r=result[mode]
        print(mode,r['timed'],[c for c in r['checks'] if any(c[2:])][:5])
        if sys.argv[2]=="pixels":
            print("逐幀差異", [x for x in r["pixels"] if any(x[1:])][:5])
            continue
        print([[round(median(s),3),round(sorted(s)[75],3)] for s in zip(*r['rows'])])
    browser.close()
    assert not errors
    for mode in ('dense','sparse'):
        r=result[mode]
        assert r['timed']==87 and not any(any(c[2:]) for c in r['checks'])
        if sys.argv[2]=="pixels":
            assert len(r["pixels"])==88 and not any(any(x[1:]) for x in r["pixels"])
            continue
        assert sorted(x[1] for x in r['rows'])[75]<sorted(x[0] for x in r['rows'])[75]
