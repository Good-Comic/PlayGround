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
    page.wait_for_function("!ageOfAsh.game.inMenu && ageOfAsh.game.time>0")
    page.wait_for_timeout(600)
    points=page.evaluate("""()=>{
      const g=ageOfAsh.game,c=document.querySelector('#game'),r=c.getBoundingClientRect();
      return g.buildings.map(b=>{
        const p=g.screenPos(b.x+b.w/2,b.y+b.h/2);
        return [p.x+r.left,p.y+r.top-10,b.id];
      }).filter(([x,y])=>document.elementFromPoint(x,y)===c);
    }""")
    tip=page.locator('#hover-tooltip')
    for x,y,b in points:
        page.mouse.move(x,y)
        page.wait_for_timeout(600)
        if tip.is_visible() and page.evaluate('ageOfAsh.game.hovered?.id')==b:
            break
    else:
        raise AssertionError('未指向建築')
    box=tip.bounding_box()
    print('目標',b,'滑鼠',x,y,'提示',box,tip.inner_text())
    assert abs(box['x']-x-16)<1 and abs(box['y']-y-18)<1
    page.screenshot(path=Path(__file__).with_name('live.png'))
    page.mouse.move(5,5)
    tip.wait_for(state='hidden',timeout=6000)
    assert not errors,errors
    print('移出後隱藏，未出現頁面錯誤')
    browser.close()
