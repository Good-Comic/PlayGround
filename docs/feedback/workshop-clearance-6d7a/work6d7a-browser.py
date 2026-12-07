from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
import json
from playwright.sync_api import sync_playwright

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory='/workspace')) as http:
    Thread(target=http.serve_forever,daemon=True).start()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
        for label,name in [('before','riftwatch-pointer-interrupt-94f2-final'),('after','riftwatch-workshop-clearance-6d7a-build')]:
            page=browser.new_page(viewport={'width':1440,'height':900})
            errors=[]
            page.on('pageerror',lambda exc:errors.append(str(exc)))
            page.goto(f'http://127.0.0.1:{http.server_address[1]}/{name}/')
            page.wait_for_function("typeof ageOfAsh !== 'undefined' && /^SHA256_MATCH_/.test(ageOfAsh.playtestBuild?.resourceVerification || '')")
            page.click('#btn-start')
            page.wait_for_function('!!ageOfAsh.game.workshop')
            page.locator('#workshop-expedition summary').click()
            page.evaluate("""() => {
                const {game}=ageOfAsh, {workshop:p}=game;
                game.update=()=>{};
                game.hero.x=p.x;game.hero.y=p.y;
                game.resources.wood=180;
                window.workshopTerrain=[];
                game.world.tiles.forEach((tile,i)=>{
                  const n=game.world.size;
                  if(Math.hypot(i%n-p.x,Math.floor(i/n)-p.y)<=3){
                    workshopTerrain.push([tile,tile.terrain]);tile.terrain='water';
                  }
                });
            }""")
            loan=page.locator('[data-workshop="ram"]')
            loan.click()
            status=page.evaluate('({wood:ageOfAsh.game.resources.wood,used:ageOfAsh.game.workshop.used})')
            message=page.locator('#toast-stack').inner_text()
            if label=='after':page.screenshot(path='/tmp/work6d7a-after.png')
            page.evaluate('for(const [tile,terrain] of workshopTerrain) tile.terrain=terrain')
            loan.click()
            cleared=page.evaluate('({wood:ageOfAsh.game.resources.wood,used:ageOfAsh.game.workshop.used})')
            print(json.dumps(dict(label=label,status=status,message=message,cleared=cleared,errors=errors)),flush=True)
            assert status==dict(wood=180,used=False) and cleared==dict(wood=100,used=True)
            assert ('部署空間' in message or 'No room to deploy' in message)==(label=='after') and not errors
            page.close()
