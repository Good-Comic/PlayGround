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
    def rect():
        return page.evaluate("""()=>{const c=document.querySelector('#game'),r=c.getBoundingClientRect();
            return [r.left,r.top,c.parentNode.scrollTop,document.body.scrollTop,scrollY,ageOfAsh.playtestBuild?.resourceVerification]}""")
    print('menu',rect())
    page.select_option('#setup-civ','TEU')
    page.select_option('#setup-biome','steppe')
    page.fill('#setup-seed','phase-a-perf')
    print('seed',rect())
    page.click('#btn-start')
    print('start',rect())
    page.evaluate("""async()=>{
      window.protocol=await import('/tools/qa/tiered_protocol.js');
      protocol.setup(250,'mixed');protocol.install(false);
    }""")
    probe=page.evaluate('()=>protocol.inputProbe()')
    x,y=probe['canvas']['x'],probe['canvas']['y']
    if '--shift' in sys.argv:
        page.evaluate("document.querySelector('#game').style.top='-16px'")
    dx,dy,*_=rect()
    print('offset',rect())
    for left,top in [(0,0),(dx,dy)]:
        page.mouse.click(x+left,y+top,button='right')
        point=page.evaluate('ageOfAsh.game.units[0].targetPos')
        print('click',x+left,y+top,point)
        if '--shift' in sys.argv:
            error=((point['x']-2)**2+(point['y']-43)**2)**.5
            assert (error>1 if top==0 else error<.001)
    page.wait_for_function('tier.orderProbe.complete',timeout=45000)
    print(page.evaluate('tier.orderProbe'))
    browser.close()
