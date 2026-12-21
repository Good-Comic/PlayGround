import sys,json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'rally-perf-6b93'))
from run import Local,ThreadingHTTPServer,Thread,meta
from playwright.sync_api import sync_playwright

with ThreadingHTTPServer(('127.0.0.1',0),Local) as server,sync_playwright() as pw:
    Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1600,'height':1100})
    page.on('pageerror',lambda e: print('ERROR',e))
    page.set_default_timeout(60000)
    page.goto(f'http://127.0.0.1:{server.server_port}')
    if "--original-start" in sys.argv:
        page.wait_for_function("!!window.ageOfAsh")
    else:
        page.wait_for_function("() => /^SHA256_MATCH_/.test(ageOfAsh.playtestBuild?.resourceVerification || '')")
    print(meta['commit'],page.evaluate('ageOfAsh.playtestBuild?.resourceVerification'),browser.version)
    page.select_option('#setup-civ','TEU')
    page.select_option('#setup-biome','steppe')
    page.fill('#setup-seed','phase-a-perf')
    page.click('#btn-start')
    page.evaluate("""async()=>{
      window.protocol=await import('/tools/qa/tiered_protocol.js');
      protocol.setup(250,'mixed');protocol.install(false);
      const g=ageOfAsh.game,u=g.units[0],workers=g.units.filter(v=>v.type==='villager');
      window.trace=[];let last='',tick=0;
      const snap=(event)=>{
        const wall=(performance.now()-audit.started)/1000;
        const key=[u.state,u.orderFailure,u._nav?.status,u.target?.id].join();
        if(!event && key===last && wall<tick)return;
        tick=wall+1;last=key;
        trace.push({event,wall,sim:g.time,state:u.state,x:u.x,y:u.y,goal:u.targetPos&&{...u.targetPos},nav:u._nav?.status,failure:u.orderFailure,target:u.target?.id,workers:workers.reduce((a,v)=>{a[v.state]=(a[v.state]||0)+1;return a},{}),carrying:workers.filter(v=>v.carry>0).length,unloads:tier.deposits});
      };
      const issue=g.issueCommand.bind(g),update=g.update.bind(g);
      g.issueCommand=(x,y)=>{trace.push({x,y,world:g.worldAt(x,y),zoom:g.camera.zoom});issue(x,y);snap('issued')};
      g.update=dt=>{update(dt);snap()};
      snap('setup');
    }""")
    probe=page.evaluate('()=>protocol.inputProbe()')
    print(probe)
    page.mouse.click(probe['canvas']['x'],probe['canvas']['y'],button='right')
    result=page.evaluate("""async()=>{
      const start=(performance.now()-audit.started)/1000;
      const r=await protocol.run(8,20,'mixed',250);
      return {start,trace,input:r.tier.input,wall:r.measured_wall_seconds,sim:r.measured_sim_seconds,moved15:r.moved_fraction_15s,byType:Object.groupBy([...audit.origins.keys()].map(id=>({id,t:audit.firstMoves.get(id)})).filter(x=>!(x.t<=15)),x=>ageOfAsh.game.units.find(u=>u.id===x.id)?.type)};
    }""")
    print(json.dumps(result,ensure_ascii=False))
    browser.close()
