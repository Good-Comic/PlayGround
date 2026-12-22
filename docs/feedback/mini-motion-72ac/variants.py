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
      const {pruneVisionCircles}=await import('/js/vision-mask.js');
      const dst=document.createElement('canvas');dst.width=W;dst.height=H;
      const ctx=dst.getContext('2d');
      const cs=Array.from({length:3},()=>{const f=document.createElement('canvas');f.width=W;f.height=H;return f.getContext('2d')});
      for(let i=0;i<18;i++){
        for(const u of g.units)if(u.team==='player')u.x+=.01;
        const shapes=[...g.units,...g.buildings].filter(e=>e.alive&&e.team==='player').map(e=>{
          const x=(e.x+(e.w||0)/2)/50*W,sy=(e.y+(e.h||0)/2)/50*H,r=g.sightRadius(e)/50;
          return {x,sy,y:sy*W/H,radius:r*W,ry:r*H};
        });
        const row={};
        for(let j=0;j<3;j++){
          const k=(i+j)%3,c=cs[k],start=performance.now();
          const list=k===1?pruneVisionCircles(shapes,2*W/H):shapes;
          c.globalCompositeOperation='source-over';c.fillStyle='#10150e';c.fillRect(0,0,W,H);c.globalCompositeOperation='destination-out';
          for(const {x,sy,radius,ry} of list){
            if(k===2){c.save();c.beginPath();c.rect(Math.floor(x-radius)-2,Math.floor(sy-ry)-2,Math.ceil(radius*2)+6,Math.ceil(ry*2)+6);c.clip()}
            c.beginPath();c.ellipse(x,sy,radius,ry,0,0,Math.PI*2);c.fill();
            if(k===2)c.restore();
          }
          ctx.drawImage(c.canvas,0,0);
          row[k]=[performance.now()-start,list.length];
        }
        if(i>=3)rows.push(row);
      }
      const [a,b,c]=cs.map(c=>c.getImageData(0,0,W,H).data);
      return {rows,diff:[b,c].map(d=>d.reduce((n,x,i)=>n+(x!==a[i]),0))};
    }""")
    (Path(__file__).parent/'variants.json').write_text(json.dumps(result))
    import statistics
    for i in ['0','1','2']:
        print(i,statistics.median(r[i][0] for r in result['rows']),result['rows'][0][i][1])
    print('差異',result['diff'])
    assert not errors,errors
    browser.close()
