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
cards=['第 7 波原生救援續玩']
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
            page.goto(f'http://127.0.0.1:{http.server_address[1]}/riftwatch-worker-danger-5c48-final/')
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
            page.locator('.boon-card').nth(2).click()
            page.click('#btn-claim')
            start=page.evaluate("""() => {
              const {game:g}=ageOfAsh;
              const tc=g.getTownCenter(), damages=[];
              const units=()=>Object.fromEntries([...new Set(g.units.filter(u=>u.alive&&u.team==='player').map(u=>u.type))].map(t=>[t,g.units.filter(u=>u.alive&&u.team==='player'&&u.type===t).length]));
              window.readUnits=units;
              const start={phase:g.phase,wave:g.waveIndex+1,core:tc.hp,tracedArmy:units(),resources:{...g.resources},time:g.time,boon:g.boons.at(-1).id};
              if(start.boon!=='deflecting_shields'||start.phase!=='prep'||start.wave!==7)throw Error('Unexpected boon result');
              const native=g.applyDamage;
              window.damages=damages;
              g.applyDamage=function(target,amount,source,...args){
                const hp=target.hp;
                native.call(this,target,amount,source,...args);
                if(hp>target.hp&&(target===tc||target.type==='villager'&&target.team==='player'))damages.push([this.time-start.time,target.id,target===tc?'core':target.type,source?.id,source?.type,Math.min(hp,hp-target.hp),!!target.alive]);
              };
              while(g.phase==='prep'||g.phase==='wave'&&!g.workerAttackAlert&&g.waveClock<20){advance(1/60);if(g.time-start.time>60)throw Error('Run did not advance');}
              return start;
            }""")
            before=page.evaluate("""() => {
                const {game:g}=ageOfAsh, alert=g.workerAttackAlert;
                const worker=g.units.find(u=>u.alive&&u.type==='villager'&&Math.hypot(u.x-alert.x,u.y-alert.y)<.001);
                return [{id:worker.id, x:worker.x, y:worker.y, hp:worker.hp, clock:g.waveClock}];
            }""")
            actions=[]
            if True:
                for worker in before:
                    mini=page.locator('#minimap').bounding_box()
                    size=page.evaluate('ageOfAsh.game.world.size')
                    page.mouse.click(mini['x']+worker['x']/size*mini['width'],mini['y']+worker['y']/size*mini['height'])
                    point=page.evaluate("""async ({id}) => {
                      const {game:g}=ageOfAsh,{defenseClickPoint}=await import(new URL('js/core-defense.js', location.href).href);
                      const u=g.units.find(e=>e.id===id);
                      for(let i=0;i<95;i++)g.updateCamera(1/60);
                      return defenseClickPoint(g,u,p=>document.elementFromPoint(p.x,p.y)?.id==='game');
                    }""", worker)
                    if not point:
                        actions.append({'id':worker['id'],'status':'NO_PICK_POINT'})
                        continue
                    page.mouse.click(point['x'],point['y'])
                    selected=page.evaluate('ageOfAsh.game.selection.map(u=>u.id)')
                    if selected!=[worker['id']]:
                        actions.append({'id':worker['id'],'status':'WRONG_SELECTION','selected':selected})
                        continue
                    destination=page.evaluate("""id => {
                      const {game:g,renderer}=ageOfAsh, c=g.getTownCenter(), u=g.units.find(e=>e.id===id);
                      const offsets=[[7,5],[6,6],[4,7],[7,1],[7,2],[1,7]];
                      g.focusAt(c.x+3,c.y+4);for(let i=0;i<95;i++)g.updateCamera(1/60);
                      return offsets.map(([dx,dy])=>({x:c.x+dx,y:c.y+dy})).filter(q=>g.isWalkable(q.x,q.y,u)).map(q=>({...renderer.screen(g,q.x,q.y),wx:q.x,wy:q.y})).find(q=>document.elementFromPoint(q.x,q.y)?.id==='game'&&!g.pickAt(q.x,q.y));
                    }""",worker['id'])
                    if not destination:
                        actions.append({'id':worker['id'],'status':'NO_DESTINATION'})
                        continue
                    page.mouse.click(destination['x'],destination['y'],button='right')
                    accepted=page.evaluate("""id => { const u=ageOfAsh.game.units.find(e=>e.id===id);return {state:u.state,target:u.targetPos,manual:u.manualEconomy}; }""",worker['id'])
                    actions.append(dict(id=worker['id'],status='COMMAND_ACCEPTED' if accepted['state']=='move' else 'COMMAND_REJECTED',accepted=accepted))
            end=page.evaluate("""() => {
              const {game:g,ui}=ageOfAsh,tc=g.getTownCenter();
              while(g.phase==='wave'&&g.waveClock<45)advance(1/60);
              const checkpoint45=g.snapshot();
              const core45=tc.hp;
              for(let i=0;i<8500&&g.phase==='wave';i++)advance(1/60);
              ui.update(g);
              return {checkpoint45,core45,save:g.snapshot(),phase:g.phase,clock:g.waveClock,core:tc.hp,units:readUnits(),workers:[113,246,247].map(id=>{const u=g.units.find(e=>e.id===id);return u?{id,x:u.x,y:u.y,hp:u.hp,alive:u.alive}: {id,alive:false};}),damage:damages};
            }""")
            for key in ['checkpoint45','save']:
                raw_case=json.dumps(end.pop(key),ensure_ascii=False,separators=(',',':')).encode()
                Path(f'/tmp/wave771b9-{key}.json.gz').write_bytes(gzip.compress(raw_case,mtime=0))
                end[key+'SHA256']=hashlib.sha256(raw_case).hexdigest()
            page.screenshot(path=f'/tmp/wave771b9-{index}.png')
            assert not errors
            results.append(dict(mode=card,start=start,before=before,actions=actions,end=end,errors=errors))
            print(json.dumps(dict(mode=card,actions=actions,workers=end['workers'],core=end['core'],phase=end['phase'],clock=end['clock'],core45=end['core45'],units=end['units']),ensure_ascii=False),flush=True)
            context.close()
Path('/tmp/wave771b9-results.json').write_text(json.dumps(dict(archiveSHA256=hashlib.sha256(raw.encode()).hexdigest(),results=results),ensure_ascii=False,indent=2)+'\n')
