from run import *
from playwright.sync_api import sync_playwright
with ThreadingHTTPServer(('127.0.0.1',0),Local) as server,sync_playwright() as pw:
    Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1600,'height':1100})
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.goto(f'http://127.0.0.1:{server.server_port}',wait_until='domcontentloaded')
    page.wait_for_function("() => /^SHA256_MATCH_/.test(ageOfAsh.playtestBuild?.resourceVerification || '')",timeout=60000)
    page.select_option('#setup-locale','zh-Hant')
    page.click('#btn-start')
    print(meta['commit'],page.evaluate('ageOfAsh.playtestBuild.resourceVerification'))
    pts=page.evaluate("""async()=>{
      const {game:g,ui}=ageOfAsh;
      g.update=()=>{};
      (await import('/tools/qa/tiered_protocol.js')).setup(250,'mixed');
      window.b=g.buildings.find(e=>e.type==='barracks');
      g.world.tiles.forEach(t=>t.terrain='grass');
      g.focusAt(36,30);g.camera.x=g.camera.targetX;g.camera.y=g.camera.targetY;
      g.camera.zoom=g.camera.targetZoom=1;
      g.setSelection([b]);ui.updateSelection(true);
      window.rebuilds=0;
      const old=ui.renderCommands.bind(ui);
      ui.renderCommands=(...args)=>{rebuilds++;return old(...args)};
      return [[33,32],[34,33]].map(p=>g.screenPos(...p));
    }""")
    for pt in pts:
        page.mouse.click(pt['x'],pt['y'],button='right')
        page.evaluate('ageOfAsh.ui.updateSelection()')
        print(page.evaluate('[b.rally, rebuilds]'))
        assert page.locator('.rally-clear').is_visible()
    report=page.evaluate("""()=>{
      const {game:g,ui}=ageOfAsh;
      const btn=document.querySelector('[data-command="train:militia"]');
      btn.focus();window.rebuilds=0;
      for(let i=0;i<12;i++){
        if(!g.setRally(b,33+i%2,32))throw Error('設旗失敗');
        ui.updateSelection();
      }
      return {count:g.units.length,rebuilds,focus:document.activeElement===btn,flag:b.rally};
    }""")
    print(report,flush=True)
    page.locator('.rally-clear').click(timeout=7000)
    assert page.evaluate('!b.rally') and not errors
    print('清除成功',errors)
    browser.close()
    assert report['count']==250 and report['focus'] and report['rebuilds']==0
