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
        for label,name in [('before','riftwatch-hazard-footprint-8cc6-final'),('after','riftwatch-teu-melee-reflect-06c8-build')]:
            page=browser.new_page(viewport={'width':1440,'height':900})
            errors=[]
            page.on('pageerror',lambda exc:errors.append(str(exc)))
            page.goto(f'http://127.0.0.1:{http.server_address[1]}/{name}/')
            page.wait_for_function("typeof ageOfAsh !== 'undefined' && /^SHA256_MATCH_/.test(ageOfAsh.playtestBuild?.resourceVerification || '')")
            page.click('#btn-start')
            result=page.evaluate("""() => {
              const {game}=ageOfAsh;
              game.update=()=>{};
              game.newRun(42,{civ:'TEU',biome:'forest'});
              const core=game.getTownCenter();
              const boss=game.spawnUnit('warlord',core.x+10,core.y,'enemy');
              const oldDistance=game.distanceTo(boss,core);
              const outcome={oldDistance};
              let coreHP=core.hp,bossHP=boss.hp;
              game.zones=[{x:core.x,y:core.y,r:2,delay:1,elapsed:0,damage:30,source:boss,kind:'boss'}];
              game.updateZones(1);
              outcome.zone=[coreHP-core.hp,bossHP-boss.hp];
              coreHP=core.hp;bossHP=boss.hp;
              boss.x=core.x-0.5;
              game.attackUnit(boss,core);
              outcome.melee=[coreHP-core.hp,bossHP-boss.hp];
              game.focusAt(core.x,core.y);
              for(let i=0;i<90;i++)game.updateCamera(1/60);
              return outcome;
            }""")
            if label=='after':page.screenshot(path='/tmp/teu06c8-after.png')
            print(json.dumps(dict(label=label,**result,errors=errors)),flush=True)
            assert result['oldDistance']>=6 and result['zone'][0]>0 and result['zone'][1]==(1 if label=='before' else 0)
            assert result['melee'][0]>0 and result['melee'][1]>0 and not errors
            page.close()
