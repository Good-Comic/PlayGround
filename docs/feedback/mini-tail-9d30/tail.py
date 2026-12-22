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
    assert meta['commit']=='930a031f3563475acd6f5e9b2142f74058e3d1f9'
    src=subprocess.check_output(['git','show','976f2ac31d7c1fb7ee37b5f55ec336d8c6723819:js/ui.js'],text=True)
    method=src[src.index('  minimapSightLayer('):src.index('  drawMinimap(')]
    page.evaluate("""async()=>{
      const {pruneVisionCircles}=await import('/js/vision-mask.js');
      const previous=({"""+method+"""}).minimapSightLayer;
      const {game:g,ui}=ageOfAsh;
      (await import('/tools/qa/tiered_protocol.js')).setup(250,'mixed');
      g.update=()=>{};
      g.units=g.units.slice(0,25);g.buildings=[];
      const allies=g.units.filter(u=>u.team==='player');
      if(allies.length!==13)throw Error('視野數量不符');
      window.trial=trace=>{
        const layers=[];
        let label;
        function make(layer){
          const v=Object.create(ui);
          v.minimapSightShapes=[];v.minimapSightSource=null;
          const fog=v.minimapFog=document.createElement('canvas');
          const dst=document.createElement('canvas');
          fog.width=dst.width=456;fog.height=dst.height=318;
          layers.push(fog.getContext('2d'));
          const ctx=v.miniCtx=dst.getContext('2d'),draw=ctx.drawImage.bind(ctx);
          let t0,t1,t2;
          v.minimapSightLayer=function(...args){
            if(trace)performance.mark(label+'0');
            t0=performance.now();
            const image=layer.apply(this,args);
            t1=performance.now();
            if(trace)performance.mark(label+'1');
            return image;
          };
          ctx.drawImage=(img,...args)=>{
            draw(img,...args);
            if(img===fog){
              t2=performance.now();
              if(trace)performance.mark(label+'2');
            }
          };
          return ()=>{
            t2=null;
            const t=performance.now();
            v.drawMinimap(g);
            if(t2===null)throw Error('缺少合成');
            return [t1-t0,t2-t1,t2-t0,performance.now()-t];
          };
        }
        const draw={a:make(previous),b:make(ui.minimapSightLayer)},rows=[];
        for(let i=-8;i<120;i++){
          allies.forEach((u,j)=>{u.x=4+j%5*10+(i+9)*.01;u.y=4+Math.floor(j/5)*10});
          const row={};
          for(const key of i%2?'ba':'ab'){
            label='rw/'+i+'/'+key;
            row[key]=draw[key]();
          }
          if(i>=0)rows.push(row);
        }
        const [a,b]=layers.map(c=>c.getImageData(0,0,456,318).data);
        return {rows,diff:a.reduce((n,x,i)=>n+(x!==b[i]),0)};
      };
    }""")
    out=Path(__file__).parent
    def save(name,data):
        (out/name).write_text(json.dumps(data,separators=(',',':')))
    plain=page.evaluate('trial(false)')
    save('plain.json',plain)
    d=page.context.new_cdp_session(page)
    marks={}
    done=[]
    def collect(e):
        for x in e['value']:
            if x['name'].startswith('rw/'):
                marks[x['name']]=[x['ts'],x['tts'],x['tid']]
    d.on('Tracing.dataCollected',collect)
    d.on('Tracing.tracingComplete',lambda e:done.append(e))
    d.send('Tracing.start',{'categories':'blink.user_timing'})
    traced=page.evaluate('trial(true)')
    d.send('Tracing.end')
    for _ in range(100):
        if done:break
        page.wait_for_timeout(100)
    save('traced.json',traced)
    save('marks.json',marks)
    print('像素差異',plain['diff'],traced['diff'],'標記',len(marks),'錯誤',errors)
    assert done and not done[0].get('dataLossOccurred') and len(marks)==768
    assert len({x[2] for x in marks.values()})==1
    assert not errors and not plain['diff'] and not traced['diff']
    browser.close()
