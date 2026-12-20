from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
import json
from playwright.sync_api import sync_playwright

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory='.')) as http:
    Thread(target=http.serve_forever,daemon=True).start()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
        import sys
        from pathlib import Path
        out=Path(__file__).parent
        for lang in ['zh-Hant','zh-Hans','en','ja']:
            page=browser.new_page(viewport={'width':1440,'height':900})
            page.set_default_timeout(5000)
            errors=[]
            page.on('pageerror',lambda exc:errors.append(str(exc)))
            page.goto(f'http://127.0.0.1:{http.server_address[1]}/')
            page.select_option('#setup-locale',lang)
            page.click('#btn-start')
            page.evaluate("""() => {
              const {game:g,ui}=ageOfAsh;
              g.update=()=>{};
              g.newRun(42,{civ:'FRK',biome:'steppe'});
              g.inMenu=false;
              window.b=g.buildings.find(o=>o.type==='barracks');
              g.setSelection([b]);ui.renderCommands(g);
            }""")
            page.locator('[data-command="train:militia"]').click()
            result=page.evaluate("""() => {
              const {game:g,ui}=ageOfAsh;
              window.tiles=g.world.tiles.map(t=>t.terrain);
              window.id=g.nextId;
              window.paid=JSON.stringify(g.resources);
              window.gathered=g.stats.gathered;
              for(const tile of g.world.tiles)tile.terrain='water';
              for(let i=0;i<30;i++)g.updateBuildings(i===0?60:.05);
              ui.updateCommandProgress();
              return [g.nextId-id,b.queue.length,b.queue[0]?.remaining,g.stats.trained];
            }""")
            status=page.locator('#selection-sub').inner_text()
            print(lang,result,status,flush=True)
            if sys.argv[1]=='before': break
            assert result==[0,1,0,0] and {'en':'clear','zh-Hant':'空間','zh-Hans':'空间','ja':'空間'}[lang] in status
            if lang=='zh-Hant':page.screenshot(path=out/'waiting.png')
            cleared=page.evaluate("""()=>{
              const {game:g,ui}=ageOfAsh;
              g.world.tiles.forEach((t,i)=>t.terrain=tiles[i]);
              for(let i=0;i<5;i++)g.updateBuildings(.05);
              ui.updateCommandProgress();
              return [g.nextId-id,b.queue.length,g.stats.trained,g.units.filter(u=>u.id>=id&&u.type==='militia').length,JSON.stringify(g.resources)===paid,g.resources,JSON.parse(paid),g.stats.gathered-gathered];
            }""")
            print(lang,cleared,errors,flush=True)
            assert cleared[:4]==[1,0,1,1] and not errors
            balance,cost,gain=cleared[5:]
            assert balance==dict(cost,food=cost['food']+gain)
            assert page.locator('#selection-sub').inner_text()!=status
            if lang=='zh-Hant':
                page.evaluate('''()=>{
                  const {game:g,ui}=ageOfAsh;
                  g.newRun(42,{civ:'SAR',biome:'steppe'});g.inMenu=false;
                  window.market=g.addBuilding('market',14,15,true);
                  g.setSelection([market]);ui.renderCommands(g)
                }''')
                page.locator('[data-command="train:militia"]').click()
                market=page.evaluate('''()=>{
                  const {game:g}=ageOfAsh, t=market.queue[0].remaining, id=g.nextId;
                  for(let i=0;i<Math.ceil(t/.05)+2;i++)g.updateBuildings(.05);
                  return [t,market.queue.length,g.units.filter(u=>u.id>=id&&u.type==='militia').length,market.goldStore]
                }''')
                print('市場',market,flush=True)
                assert market[1:3]==[0,1] and market[3]>0 and not errors
            page.close()
        browser.close()
