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
        for label,name in [('before','riftwatch-wave7-intercept-ec95-final'),('after','riftwatch-cargo-dropoff-retry-c81f-build')]:
            page=browser.new_page(viewport={'width':1440,'height':900})
            errors=[]
            page.on('pageerror',lambda exc:errors.append(str(exc)))
            page.goto(f'http://127.0.0.1:{http.server_address[1]}/{name}/')
            page.wait_for_function("typeof ageOfAsh !== 'undefined' && /^SHA256_MATCH_/.test(ageOfAsh.playtestBuild?.resourceVerification || '')")
            page.click('#btn-start')
            result=page.evaluate("""() => {
              const {game:g}=ageOfAsh;
              g.update=()=>{};
              g.newRun(42,{civ:'FRK',biome:'steppe'});
              const tc=g.getTownCenter(),worker=g.units.find(u=>u.type==='villager');
              worker.x=tc.x-.65;worker.y=tc.y+1;
              worker.carry=10;worker.carryType='wood';worker.manualEconomy=true;
              worker.unreachableDropoffs={[tc.id]:15};
              const start=g.resources.wood;
              g.beginReturn(worker);
              g.time=14;g.updatePlayerUnit(worker,.1);
              const blocked={state:worker.state,carry:worker.carry,wood:g.resources.wood-start};
              g.time=16;g.updatePlayerUnit(worker,.1);g.updatePlayerUnit(worker,.1);
              if(worker.alive){g.setSelection([worker]);g.focusAt(worker.x,worker.y);for(let i=0;i<90;i++)g.updateCamera(1/60);}
              return {blocked,cleared:{carry:worker.carry,wood:g.resources.wood-start}};
            }""")
            if label=='after':page.screenshot(path='/tmp/cargoc81f-after.png')
            print(json.dumps(dict(label=label,**result,errors=errors)),flush=True)
            assert result['blocked']==dict(state='idle' if label=='before' else 'return',carry=10,wood=0)
            assert result['cleared']==(dict(carry=10,wood=0) if label=='before' else dict(carry=0,wood=10)) and not errors
            page.close()
