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
        for label,name in [('before','riftwatch-build-refund-3ae0-final'),('after','riftwatch-construction-crew-c162-build')]:
            for crew,expected in [(1,1),(2,1.5),(4,2.5),(6,2.5)]:
                page=browser.new_page(viewport={'width':1440,'height':900})
                errors=[]
                page.on('pageerror',lambda e: errors.append(str(e)))
                page.goto(f'http://127.0.0.1:{http.server_address[1]}/{name}/')
                page.wait_for_function("typeof ageOfAsh !== 'undefined' && /^SHA256_MATCH_/.test(ageOfAsh.playtestBuild?.resourceVerification || '')")
                page.select_option('#setup-locale','zh-Hant')
                page.click('#btn-start')
                pt=page.evaluate("""async crew => {
                  const {game:g,ui}=ageOfAsh;
                  const {defenseClickPoint}=await import(new URL('js/core-defense.js',location.href).href);
                  g.update=()=>{};g.newRun(42,{civ:'FRK'});g.inMenu=false;
                  g.world.resources=[];
                  for(const tile of g.world.tiles)tile.terrain='grass';
                  const house=g.addBuilding('house',14,14);
                  const workers=g.units.filter(u=>u.type==='villager').slice(0,crew);
                  const positions=[[13,14],[13,15],[13,16],[14,13],[15,13],[16,13]];
                  workers.forEach((u,i)=>[u.x,u.y]=positions[i]);
                  window.buildScene={house,workers,start:house.construction};
                  g.focusAt(15,15);for(let i=0;i<90;i++)g.updateCamera(1/60);
                  g.setSelection(workers);ui.renderCommands(g);
                  return defenseClickPoint(g,house,p=>document.elementFromPoint(p.x,p.y)?.id==='game');
                }""",crew)
                assert pt
                page.mouse.click(pt['x'],pt['y'],button='right')
                result=page.evaluate("""() => {
                  const {game:g}=ageOfAsh,{house,workers,start}=buildScene;
                  const accepted=workers.filter(u=>u.buildTarget===house).length;
                  g.updateUnits(.5);
                  return {accepted,multiplier:(house.construction-start)*house.typeDef.buildTime/.5};
                }""")
                if label=='after' and crew==6: page.screenshot(path='/tmp/crewc162-after.png')
                print(json.dumps(dict(label=label,crew=crew,**result,errors=errors)),flush=True)
                assert result['accepted']==crew and abs(result['multiplier']-(crew if label=='before' else expected))<1e-9 and not errors
                page.close()
