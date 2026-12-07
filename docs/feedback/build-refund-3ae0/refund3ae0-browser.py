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
        for label,name in [('before','riftwatch-wall-enemy-clearance-78ab-final'),('after','riftwatch-build-refund-3ae0-build')]:
            page=browser.new_page(viewport={'width':1440,'height':900})
            errors=[]
            page.on('pageerror',lambda e: errors.append(str(e)))
            page.goto(f'http://127.0.0.1:{http.server_address[1]}/{name}/')
            page.wait_for_function("typeof ageOfAsh !== 'undefined' && /^SHA256_MATCH_/.test(ageOfAsh.playtestBuild?.resourceVerification || '')")
            page.select_option('#setup-locale','zh-Hant')
            page.click('#btn-start')
            page.evaluate("""() => {
              const {game:g,ui}=ageOfAsh;
              g.update=()=>{};g.newRun(42,{civ:'KOR'});g.inMenu=false;
              g.world.resources=[];
              for(const tile of g.world.tiles)tile.terrain='grass';
              g.resources.wood=500;g.resources.stone=500;
              g.setSelection([g.units.find(u=>u.type==='villager')]);
              g.placement={type:'tower',x:12,y:12};
              if(!g.placeCurrent())throw Error('failed to set up tower');
              window.towerUnderConstruction=g.buildings.at(-1);
              g.focusAt(13,13);for(let i=0;i<90;i++)g.updateCamera(1/60);
              g.setSelection([towerUnderConstruction]);ui.renderCommands(g);
            }""")
            cancel=page.locator('[data-command="demolish"]')
            shown=cancel.is_visible()
            if shown:
                page.screenshot(path='/tmp/refund3ae0-after.png')
                cancel.click()
            else:
                page.evaluate("ageOfAsh.game.command('demolish')")
            result=page.evaluate("""() => ({wood:ageOfAsh.game.resources.wood,stone:ageOfAsh.game.resources.stone,alive:towerUnderConstruction.alive})""")
            print(json.dumps(dict(label=label,shown=shown,**result,errors=errors)),flush=True)
            assert shown==(label=='after') and not errors
            assert result==(dict(wood=482,stone=486,alive=False) if shown else dict(wood=472,stone=479,alive=False))
            page.close()
