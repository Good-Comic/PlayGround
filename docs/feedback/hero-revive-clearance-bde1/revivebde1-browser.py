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
        for label,name in [('before','riftwatch-teu-melee-reflect-06c8-final'),('after','riftwatch-hero-revive-bde1-build')]:
            page=browser.new_page(viewport={'width':1440,'height':900})
            errors=[]
            page.on('pageerror',lambda exc:errors.append(str(exc)))
            page.goto(f'http://127.0.0.1:{http.server_address[1]}/{name}/')
            page.wait_for_function("typeof ageOfAsh !== 'undefined' && /^SHA256_MATCH_/.test(ageOfAsh.playtestBuild?.resourceVerification || '')")
            page.click('#btn-start')
            result=page.evaluate("""() => {
              const {game}=ageOfAsh;
              game.update=()=>{};
              game.resources.gold=200;
              game.killEntity(game.hero,null);
              const core=game.getTownCenter(), size=game.world.size;
              const x=core.x+core.w/2+1.2,y=core.y+core.h+.8;
              const terrain=[];
              game.world.tiles.forEach((tile,i)=>{
                if(Math.hypot(i%size-x,Math.floor(i/size)-y)<=7){
                  terrain.push([tile,tile.terrain]);tile.terrain='water';
                }
              });
              let failure=null;
              try{game.updateHeroLife(30);}catch(error){failure=error.message;}
              const blocked={failure,gold:game.resources.gold,retry:game.heroReviveTimer};
              for(const [tile,original] of terrain) tile.terrain=original;
              game.updateHeroLife(1);
              game.focusAt(core.x,core.y);
              for(let i=0;i<90;i++)game.updateCamera(1/60);
              return {blocked,cleared:{gold:game.resources.gold,heroes:game.units.filter(u=>u.alive&&u.hero).length}};
            }""")
            if label=='after':page.screenshot(path='/tmp/revivebde1-after.png')
            print(json.dumps(dict(label=label,**result,errors=errors)),flush=True)
            if label=='before':
                assert result['blocked']['failure'] and result['blocked']['gold']==100 and result['cleared']['heroes']==0
            else:
                assert result['blocked']==dict(failure=None,gold=200,retry=1) and result['cleared']==dict(gold=100,heroes=1)
            assert not errors
            page.close()
