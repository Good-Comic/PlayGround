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
        for label, name in [('before','riftwatch-wave7-worker-extract-509a-final'),('after','riftwatch-elephant-contract-dd25-build')]:
          for civ in ['FRK','PER']:
            page=browser.new_page(viewport={'width':1440,'height':900})
            errors=[]
            page.on('pageerror',lambda e:errors.append(str(e)))
            page.goto(f'http://127.0.0.1:{http.server_address[1]}/{name}/')
            page.wait_for_function("typeof ageOfAsh !== 'undefined' && /^SHA256_MATCH_/.test(ageOfAsh.playtestBuild?.resourceVerification || '')")
            page.select_option('#setup-locale','zh-Hant')
            page.click('#btn-start')
            page.evaluate("""async civ => {
              const {game:g}=ageOfAsh;
              g.update=()=>{};
              g.newRun(42,{civ,biome:'steppe'});
              g.inMenu=false;
              g.ageLevel=3;
              g.resources.food=500;g.resources.gold=500;
              const {BOONS}=await import(new URL('js/data.js', location.href).href);
              const card=BOONS.find(c=>c.id==='elephant_compact');
              g.phase='boon';g.boonChoices=[card];
              g.hooks.boons([card],chosen=>g.chooseBoon(chosen));
            }""",civ)
            page.locator('.boon-card').first.click()
            page.click('#btn-claim')
            page.evaluate("""() => {
              const {game:g,ui}=ageOfAsh;
              const stable=g.addBuilding('stable',32,30,true);
              g.setSelection([stable]);ui.renderCommands(g);
              window.testStable=stable;
            }""")
            page.locator('[data-command="train:elephant"]').click()
            result=page.evaluate("""() => {
              const {game:g}=ageOfAsh;
              return {food:500-g.resources.food,gold:500-g.resources.gold,unit:testStable.queue[0]?.type,boon:g.boons.at(-1)?.id};
            }""")
            if label=='after' and civ=='FRK':page.screenshot(path='/tmp/elephantdd25-after.png')
            print(json.dumps(dict(label=label,civ=civ,**result,errors=errors)),flush=True)
            full=label=='after' and civ=='FRK'
            assert result==dict(food=150 if full else 128,gold=80 if full else 68,unit='elephant',boon='elephant_compact') and not errors
            page.close()
