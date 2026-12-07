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
        for label,name in [('before','riftwatch-hero-revive-bde1-final'),('after','riftwatch-engaged-not-stuck-24c9-build')]:
            page=browser.new_page(viewport={'width':1440,'height':900})
            errors=[]
            page.on('pageerror',lambda exc:errors.append(str(exc)))
            page.goto(f'http://127.0.0.1:{http.server_address[1]}/{name}/')
            page.wait_for_function("typeof ageOfAsh !== 'undefined' && /^SHA256_MATCH_/.test(ageOfAsh.playtestBuild?.resourceVerification || '')")
            page.click('#btn-start')
            result=page.evaluate("""() => {
              const {game}=ageOfAsh;
              game.update=()=>{};
              game.newRun(42,{civ:'FRK',biome:'steppe'});
              const core=game.getTownCenter(), ram=game.spawnUnit('ram',core.x-1,core.y+core.h/2,'enemy');
              game.units=[ram];ram.x=core.x-.75;ram.y=core.y+core.h/2;ram.target=core;
              const start=core.hp, retreats=[], hits=[];
              let hp=core.hp;
              for(let i=1;i<=92;i++){
                game.time+=.25;game.updateUnits(.25);
                if(ram.eventRetreat>0)retreats.push(i*.25);
                if(hp!==core.hp){hits.push(i*.25);hp=core.hp;}
              }
              game.focusAt(core.x,core.y);for(let i=0;i<90;i++)game.updateCamera(1/60);
              return {retreats,hits,damage:start-hp};
            }""")
            if label=='after':page.screenshot(path='/tmp/stuck24c9-after.png')
            print(json.dumps(dict(label=label,**result,errors=errors)),flush=True)
            assert len(result['retreats'])==(4 if label=='before' else 0)
            assert result['damage']>0 and len(result['hits'])>=4 and not errors
            page.close()
