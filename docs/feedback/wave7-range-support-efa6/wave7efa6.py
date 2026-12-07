from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from pathlib import Path
import gzip, hashlib, json
from playwright.sync_api import sync_playwright

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

archive=Path('/workspace/riftwatch-wave6-food-4d71b8a2/browser/wave6-clear.json.gz')
raw=gzip.decompress(archive.read_bytes()).decode()
cards=['原編制','基地增加遠程部隊']
results=[]
with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory='/workspace')) as http:
    Thread(target=http.serve_forever,daemon=True).start()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
        for index,card in enumerate(cards):
            context=browser.new_context(viewport={'width':1440,'height':900})
            page=context.new_page()
            errors=[]
            page.on('pageerror',lambda error:errors.append(str(error)))
            page.goto(f'http://127.0.0.1:{http.server_address[1]}/riftwatch-cargo-dropoff-retry-c81f-final/')
            page.wait_for_function("typeof ageOfAsh !== 'undefined' && /^SHA256_MATCH_/.test(ageOfAsh.playtestBuild?.resourceVerification || '')")
            page.evaluate("raw=>localStorage.setItem('riftwatch.playtest.v227.run.v1',raw)",raw)
            page.reload()
            page.wait_for_function("typeof ageOfAsh !== 'undefined' && /^SHA256_MATCH_/.test(ageOfAsh.playtestBuild?.resourceVerification || '')")
            page.select_option('#setup-locale','zh-Hant')
            page.evaluate("""() => {
              const {game}=ageOfAsh;
              window.advance=game.update.bind(game);
              game.update=()=>{};
            }""")
            page.click('#btn-continue')
            page.locator('.boon-card').nth(0).click()
            page.click('#btn-claim')
            start=page.evaluate("""() => {
              const {game:g}=ageOfAsh;
              const tc=g.getTownCenter(), damages=[];
              const units=()=>Object.fromEntries([...new Set(g.units.filter(u=>u.alive&&u.team==='player').map(u=>u.type))].map(t=>[t,g.units.filter(u=>u.alive&&u.team==='player'&&u.type===t).length]));
              window.readUnits=units;
              const start={phase:g.phase,wave:g.waveIndex+1,core:tc.hp,tracedArmy:units(),resources:{...g.resources},time:g.time,boon:g.boons.at(-1).id};
              if(start.boon!=='resonant_strings'||start.phase!=='prep'||start.wave!==7)throw Error('Unexpected boon result');
              const native=g.applyDamage;
              window.damages=damages;
              g.applyDamage=function(target,amount,source,...args){
                const hp=target.hp;
                native.call(this,target,amount,source,...args);
                if(hp>target.hp&&(target===tc||target.type==='villager'&&target.team==='player'||source?.type==='archer'&&source.team==='player'))damages.push([this.time-start.time,target.id,target===tc?'core':target.type,source?.id,source?.type,Math.min(hp,hp-target.hp),!!target.alive]);
              };
              return start;
            }""")
            before=page.evaluate("""() => {
              const {game:g}=ageOfAsh;
              return {at:g.time,army:g.militaryPop,room:g.hasPopulationRoom('archer')};
            }""")
            actions=[]
            if index:
                pt=page.evaluate("""async () => {
                  const {game:g}=ageOfAsh,{defenseClickPoint}=await import(new URL('js/core-defense.js',location.href).href);
                  const w=g.units.find(e=>e.id===222&&e.alive);
                  g.focusAt(w.x,w.y);for(let i=0;i<95;i++)g.updateCamera(1/60);
                  return defenseClickPoint(g,w,p=>document.elementFromPoint(p.x,p.y)?.id==='game');
                }""")
                assert pt
                page.mouse.click(pt['x'],pt['y'])
                page.locator('[data-command="build:page"]').click()
                page.locator('[data-command="build:range"]').click()
                options=page.evaluate("""() => {
                   const {game:g,renderer}=ageOfAsh,u=g.selection[0];
                   g.focusAt(u.x+2,u.y);for(let i=0;i<95;i++)g.updateCamera(1/60);
                   const sites=[];
                   for(let dx=-7;dx<=7;dx++)for(let dy=-7;dy<=7;dy++){
                     const wx=Math.round(u.x)+dx,wy=Math.round(u.y)+dy;
                     const pt=renderer.screen(g,wx+1.5,wy+1.5);
                     if(document.elementFromPoint(pt.x,pt.y)?.id==='game')sites.push({...pt,d:Math.hypot(wx+1.5-u.x,wy+1.5-u.y)});
                   }
                   return sites.sort((a,b)=>a.d-b.d);
                }""")
                for site in options:
                    page.mouse.move(site['x'],site['y'])
                    if page.evaluate("ageOfAsh.game.placement?.valid"):
                        page.mouse.click(site['x'],site['y'])
                        break
                building=page.evaluate("""() => {
                  const {game:g,ui}=ageOfAsh,b=g.buildings.find(b=>b.type==='range'&&b.alive);
                  if(!b)return null;
                  for(let i=0;i<2100&&b.construction<1&&g.phase!=='defeat';i++)advance(1/60);
                  ui.update(g);
                  return {id:b.id,progress:b.construction,phase:g.phase,clock:g.waveClock,room:g.hasPopulationRoom('archer')};
                }""")
                actions.append({'build':building})
                if building and building['progress']>=1:
                    pt=page.evaluate("""async id => {
                      const {game:g}=ageOfAsh,{defenseClickPoint}=await import(new URL('js/core-defense.js',location.href).href);
                      const b=g.buildings.find(b=>b.id===id);
                      g.focusAt(b.x,b.y);for(let i=0;i<95;i++)g.updateCamera(1/60);
                      return defenseClickPoint(g,b,p=>document.elementFromPoint(p.x,p.y)?.id==='game');
                    }""",building['id'])
                    assert pt
                    page.mouse.click(pt['x'],pt['y'])
                    page.locator('[data-command="train:archer"]').click()
                    actions.append({'queue':page.evaluate("ageOfAsh.game.selection[0].queue.map(i=>i.type)"),'resources':page.evaluate("ageOfAsh.game.resources")})
            end=page.evaluate("""() => {
              const {game:g,ui}=ageOfAsh,tc=g.getTownCenter();
              for(let i=0;i<6000&&(g.phase==='prep'||g.phase==='wave'&&g.waveClock<45);i++)advance(1/60);
              ui.update(g);
              return {phase:g.phase,clock:g.waveClock,core:tc.hp,units:readUnits(),workers:[113,246,247].map(id=>{const u=g.units.find(e=>e.id===id);return u?{id,x:u.x,y:u.y,hp:u.hp,alive:u.alive}: {id,alive:false};}),damage:damages};
            }""")
            page.screenshot(path=f'/tmp/wave7efa6-{index}.png')
            assert not errors
            results.append(dict(mode=card,start=start,before=before,actions=actions,end=end,errors=errors))
            print(json.dumps(dict(mode=card,actions=actions,workers=end['workers'],core=end['core']),ensure_ascii=False),flush=True)
            context.close()
Path('/tmp/wave7efa6-results.json').write_text(json.dumps(dict(archiveSHA256=hashlib.sha256(raw.encode()).hexdigest(),results=results),ensure_ascii=False,indent=2)+'\n')
