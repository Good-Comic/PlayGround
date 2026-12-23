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
      const {game:g,ui}=ageOfAsh;
      (await import('/tools/qa/tiered_protocol.js')).setup(250,'mixed');
      g.update=()=>{};
      g.units=g.units.slice(0,25);
      g.buildings=[];
      const allies=g.units.filter(u=>u.team==='player');
      if(allies.length!==13)throw Error('友軍數錯誤');
      allies.forEach((u,i)=>{u.x=4+i%5*10;u.y=4+Math.floor(i/5)*10});
      const {width:w,height:h}=ui.el.minimap;
      function make(){
        const v=Object.create(ui);
        v.minimapSightShapes=[];
        v.minimapSightSource=null;
        const fog=v.minimapFog=document.createElement('canvas');
        const dst=document.createElement('canvas');
        fog.width=dst.width=w;fog.height=dst.height=h;
        const source=fog.getContext('2d'),ctx=v.miniCtx=dst.getContext('2d');
        const fill=source.fill.bind(source),draw=ctx.drawImage.bind(ctx);
        let start,ready,end,fills;
        source.fill=(...args)=>{fills++;fill(...args)};
        v.minimapSightLayer=function(...args){
          start=performance.now();
          const result=ui.minimapSightLayer.apply(this,args);
          ready=performance.now();
          return result;
        };
        ctx.drawImage=(img,...args)=>{
          draw(img,...args);
          if(img===fog)end=performance.now();
        };
        function run(redraw){
          if(redraw)v.minimapSightSource=null;
          fills=0;end=null;
          const t=performance.now();
          v.drawMinimap(g);
          const finish=performance.now();
          if(end===null)throw Error('未合成');
          return [ready-start,end-ready,end-start,finish-t,fills];
        }
        return {run,source,ctx};
      }
      const pair=[make(),make()],rows=[];
      for(let block=0;block<2;block++){
        const fixed=pair[block],dirty=pair[1-block];
        for(let i=-8;i<60;i++){
          const first=i%2===0;
          const row={block,first};
          if(first){row.fixed=fixed.run(false);row.redraw=dirty.run(true)}
          else{row.redraw=dirty.run(true);row.fixed=fixed.run(false)}
          if(i>=0)rows.push(row);
        }
      }
      // 量測完畢才讀回，避免改變 Canvas 後端。
      function diff(key){
        const [a,b]=pair.map(v=>v[key].getImageData(0,0,w,h).data);
        return a.reduce((n,x,i)=>n+(x!==b[i]),0);
      }
      const checks=[];
      for(const idx of [0,1]){
        pair[idx].run(false);pair[1-idx].run(true);
        checks.push([diff('source'),diff('ctx')]);
      }
      return {w,h,rows,checks};
    }""")
    (Path(__file__).parent/'pairs.json').write_text(json.dumps(result,separators=(',',':')))
    print(result['w'],result['h'],result['checks'],errors)
    assert not errors and result['checks']==[[0,0],[0,0]]
    assert len(result['rows'])==120
    assert all(r['fixed'][4]==0 and r['redraw'][4]==13 for r in result['rows'])
    browser.close()
