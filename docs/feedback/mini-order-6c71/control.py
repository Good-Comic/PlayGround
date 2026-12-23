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
      function canvas(){
        const c=document.createElement('canvas');
        c.width=w;c.height=h;
        return c.getContext('2d');
      }
      const v=Object.create(ui),src=canvas(),dst=[canvas(),canvas()],base=canvas();
      v.minimapSightShapes=[];
      v.minimapFog=src.canvas;
      v.miniCtx=canvas();
      // 在原本合成遮罩前擷取共用底圖，排除後續警示及鏡頭框。
      const draw=v.miniCtx.drawImage.bind(v.miniCtx);
      let captures=0;
      v.miniCtx.drawImage=(img,...args)=>{
        if(img===src.canvas){base.drawImage(v.miniCtx.canvas,0,0);captures++}
        draw(img,...args);
      };
      v.drawMinimap(g);
      if(captures!==1)throw Error('底圖擷取失敗');
      let fills=0;
      const fill=src.fill.bind(src);
      src.fill=(...args)=>{fills++;fill(...args)};
      function compose(i){
        const first=i&1, a=dst[first], b=dst[1-first];
        const x=base.canvas;
        const p=(i&2)?a:b, q=p===a?b:a;
        p.drawImage(x,0,0);q.drawImage(x,0,0);
        fills=0;
        if(v.minimapSightSource!==src.canvas)throw Error("固定來源已失效");
        const fog=v.minimapSightLayer(g,w,h);
        if(fog!==src.canvas||fills!==0)throw Error('固定來源發生重畫');
        const t0=performance.now();
        a.drawImage(fog,0,0);
        const t1=performance.now();
        b.drawImage(fog,0,0);
        const t2=performance.now();
        return {first,preparedFirst:p===dst[0]?0:1,fills,one:t1-t0,two:t2-t1};
      }
      const rows=[];
      for(let i=-12;i<120;i++){
        const row=compose(i);
        if(i>=0)rows.push(row);
      }
      // 只在計時結束後讀回，檢查兩張輸出相同且確實改變底圖。
      const checks=[];
      for(let i=0;i<2;i++){
        compose(i);
        const [a,b,c]=[...dst,base].map(ctx=>ctx.getImageData(0,0,w,h).data);
        let diff=0,changed=0;
        for(let k=0;k<a.length;k++){
          diff+=a[k]!==b[k];changed+=a[k]!==c[k];
        }
        checks.push({diff,changed});
      }
      return {w,h,rows,checks};
    }""")
    with Path(__file__).with_name('pairs.json').open('x') as f:
        json.dump(result,f,separators=(',',':'))
    print(result['w'],result['h'],result['checks'],errors)
    assert not errors and all(c['diff']==0 and c['changed']>0 for c in result['checks'])
    browser.close()
