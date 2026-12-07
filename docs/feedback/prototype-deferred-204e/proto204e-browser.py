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
        for label,name in [('before','riftwatch-wave10-finish-d07c-final'),('after','riftwatch-prototype-deferred-204e-build')]:
            page=browser.new_page(viewport={'width':1440,'height':900})
            errors=[]
            page.on('pageerror',lambda e: errors.append(str(e)))
            page.goto(f'http://127.0.0.1:{http.server_address[1]}/{name}/')
            page.wait_for_function("typeof ageOfAsh !== 'undefined' && /^SHA256_MATCH_/.test(ageOfAsh.playtestBuild?.resourceVerification || '')")
            page.select_option('#setup-locale','zh-Hant')
            page.click('#btn-start')
            page.evaluate("""async () => {
              const {game:g}=ageOfAsh,{BOONS}=await import(new URL('js/data.js',location.href).href);
              window.advance=g.update.bind(g);g.update=()=>{};
              g.newRun(42,{civ:'FRK'});g.inMenu=false;
              const core=g.getTownCenter(), x=core.x+core.w+1.5,y=core.y+1,n=g.world.size;
              window.terrain=[];
              g.world.tiles.forEach((tile,i)=>{
                if(Math.hypot(i%n-x,Math.floor(i/n)-y)<=7){terrain.push([tile,tile.terrain]);tile.terrain='water';}
              });
              const card=BOONS.find(c=>c.id==='rift_prototype');
              g.phase='boon';g.boonChoices=[card];g.hooks.boons([card],chosen=>g.chooseBoon(chosen));
            }""")
            page.locator('.boon-card').first.click()
            page.click('#btn-claim')
            pending=page.evaluate("""() => ({awarded:ageOfAsh.game.boons.some(c=>c.id==='rift_prototype'),pending:ageOfAsh.game.prototypeRetryAt??null,units:ageOfAsh.game.units.filter(u=>u.type==='prototype').length})""")
            message=page.locator('#toast-stack').inner_text()
            count=page.evaluate("""() => {
              for(const[tile,value]of terrain)tile.terrain=value;
              for(let i=0;i<150;i++)advance(1/60);
              return ageOfAsh.game.units.filter(u=>u.type==='prototype'&&u.alive).length;
            }""")
            if label=='after':
                page.screenshot(path='/tmp/proto204e-after.png')
            print(json.dumps(dict(label=label,pending=pending,message=message,unitsAfterClearance=count,errors=errors),ensure_ascii=False),flush=True)
            assert pending['awarded'] and pending['units']==0 and not errors
            assert ('等待部署' in message)==(label=='after') and count==(1 if label=='after' else 0)
            page.close()
