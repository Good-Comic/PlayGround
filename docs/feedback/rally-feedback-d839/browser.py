import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
import json
from playwright.sync_api import sync_playwright

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=sys.argv[1])) as http:
    Thread(target=http.serve_forever,daemon=True).start()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
        import sys
        from pathlib import Path
        out=Path(__file__).parent
        for lang in ['zh-Hant','zh-Hans','en','ja']:
            page=browser.new_page(viewport={'width':1440,'height':900})
            page.set_default_timeout(30000)
            errors=[]
            page.on('pageerror',lambda exc:errors.append(str(exc)))
            page.goto(f'http://127.0.0.1:{http.server_address[1]}/',wait_until='domcontentloaded')
            page.select_option('#setup-locale',lang)
            page.click('#btn-start')
            page.wait_for_function("() => /^SHA256_MATCH_/.test(ageOfAsh.playtestBuild?.resourceVerification || '')")
            pts=page.evaluate("""()=>{
              const {game:g,ui}=ageOfAsh;
              g.update=()=>{};
              g.newRun(42,{civ:'FRK',biome:'steppe'});
              g.inMenu=false;
              window.b=g.buildings.find(o=>o.type==='barracks');
              g.buildings=g.buildings.filter(o=>o===b||['core','house'].includes(o.type));
              g.units=[]; g.world.resources=[];
              b.x=18;b.y=20;
              g.world.tiles.forEach((t,i)=>t.terrain=i%50>=24&&i%50<26?'water':'grass');
              g.focusAt(23,20);
              g.camera.x=g.camera.targetX;g.camera.y=g.camera.targetY;
              g.camera.zoom=g.camera.targetZoom=1;
              return [[18+b.w/2,20+b.h/2],[29,20],[25,20],[22,17]].map(p=>g.screenPos(...p));
            }""")
            def click(i):
                page.mouse.click(pts[i]['x'],pts[i]['y'],button='right' if i else 'left')
            def train():
                page.locator('[data-command="train:militia"]').click()
                return page.evaluate("""()=>{
                  const g=ageOfAsh.game;
                  g.updateBuildings(60);
                  const u=g.units.filter(o=>o.type==='militia').at(-1);
                  for(let i=0;i<240&&u.state==='move';i++){g.time+=.05;g.updateUnits(.05)}
                  return [u.id,u.state,u.orderFailure,Math.hypot(u.x-b.rally.x,u.y-b.rally.y)];
                }""")
            click(0)
            click(1)
            far=page.evaluate('b.rally')
            print(lang,page.evaluate('ageOfAsh.playtestBuild.resourceVerification'),far)
            assert far and far['x']>26
            click(2)
            assert page.evaluate('b.rally')==far
            fail=train()
            page.wait_for_timeout(220)
            messages=page.locator('#toast-stack').inner_text()
            print(fail,messages)
            kept,blocked={'zh-Hant':['已保留','無法抵達'],'zh-Hans':['已保留','无法抵达'],'ja':['維持','到達できません'],'en':['kept','unreachable']}[lang]
            assert fail[1:3]==['idle','unreachable'] and kept in messages and blocked in messages
            if lang=='zh-Hant': page.screenshot(path=out/'blocked.png')
            click(3)
            assert page.evaluate('b.rally.x < 24')
            ok=train()
            print(ok,errors)
            assert ok[0]!=fail[0] and ok[1]=='idle' and not ok[2] and ok[3]<=.08 and not errors
            page.close()
