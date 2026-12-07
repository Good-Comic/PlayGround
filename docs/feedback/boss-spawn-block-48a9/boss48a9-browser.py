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
        for label,name in [('before','riftwatch-prototype-deferred-204e-final'),('after','riftwatch-boss-spawn-block-48a9-build')]:
            page=browser.new_page(viewport={'width':1440,'height':900})
            errors=[]
            page.on('pageerror',lambda error:errors.append(str(error)))
            page.goto(f'http://127.0.0.1:{http.server_address[1]}/{name}/')
            page.wait_for_function("typeof ageOfAsh !== 'undefined' && /^SHA256_MATCH_/.test(ageOfAsh.playtestBuild?.resourceVerification || '')")
            page.click('#btn-start')
            result=page.evaluate("""() => {
              const {game:g}=ageOfAsh;
              g.update=()=>{};
              g.waveIndex=9;g.pendingWavePlan=null;g.startWave();
              g.waveSpawns=[{at:30,gate:0,units:{warlord2:1},spawned:false}];
              g.waveClock=29;
              const gate=g.world.camps[0],n=g.world.size,original=[];
              g.world.tiles.forEach((tile,i)=>{
                if(Math.hypot(i%n-gate.x,Math.floor(i/n)-gate.y)<=11){original.push([tile,tile.terrain]);tile.terrain='water';}
              });
              g.updateWave(1);g.updateWave(3);
              const blocked={phase:g.phase,spawned:g.waveSpawns[0].spawned,count:g.units.filter(u=>u.type==='warlord2').length};
              for(const[tile,value]of original)tile.terrain=value;
              if(g.phase==='wave'){g.updateWave(1);g.updateWave(1);}
              g.focusAt(gate.x,gate.y);for(let i=0;i<90;i++)g.updateCamera(1/60);
              return {blocked,clear:{phase:g.phase,count:g.units.filter(u=>u.type==='warlord2').length}};
            }""")
            if label=='after':page.screenshot(path='/tmp/boss48a9-after.png')
            print(json.dumps(dict(label=label,**result,errors=errors)),flush=True)
            assert result['blocked']==dict(phase='wave' if label=='after' else 'victory',spawned=label=='before',count=0)
            assert result['clear']==dict(phase='wave' if label=='after' else 'victory',count=1 if label=='after' else 0) and not errors
            page.close()
