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
        for label,name in [('before','riftwatch-workshop-clearance-6d7a-final'),('after','riftwatch-blocked-spawn-rng-a0e9-build')]:
            page=browser.new_page(viewport={'width':1440,'height':900})
            errors=[]
            page.on('pageerror',lambda exc:errors.append(str(exc)))
            page.goto(f'http://127.0.0.1:{http.server_address[1]}/{name}/')
            page.wait_for_function("typeof ageOfAsh !== 'undefined' && /^SHA256_MATCH_/.test(ageOfAsh.playtestBuild?.resourceVerification || '')")
            page.click('#btn-start')
            page.evaluate("""() => {
              const {game,ui}=ageOfAsh;
              game.update=()=>{};
              game.newRun(42,{civ:'FRK',biome:'steppe'});
              game.inMenu=false;
              const building=game.buildings.find(b=>b.type==='barracks');
              building.rally={x:building.x+4,y:building.y};
              window.deployment=building;
              game.setSelection([building]);ui.renderCommands(game);
            }""")
            page.locator('[data-command="train:militia"]').click()
            result=page.evaluate("""() => {
              const {game}=ageOfAsh,b=deployment;
              const terrain=game.world.tiles.map(t=>t.terrain);
              const ids=game.nextId,rng=game.rng.state;
              for(const tile of game.world.tiles)tile.terrain='water';
              for(let i=0;i<30;i++)game.updateBuildings(i===0?60:.05);
              const blocked={ids:game.nextId-ids,rngChanged:game.rng.state!==rng,queue:b.queue.length};
              game.world.tiles.forEach((tile,i)=>tile.terrain=terrain[i]);
              game.updateBuildings(.05);
              return {blocked,cleared:{ids:game.nextId-ids,queue:b.queue.length,count:game.stats.trained}};
            }""")
            if label=='after':page.screenshot(path='/tmp/spawna0e9-after.png')
            print(json.dumps(dict(label=label,**result,errors=errors)),flush=True)
            assert result['blocked']==dict(ids=(30 if label=='before' else 0),rngChanged=label=='before',queue=1)
            assert result['cleared']==dict(ids=(31 if label=='before' else 1),queue=0,count=1) and not errors
            page.close()
