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
cards=json.loads(raw)['boonChoices']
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
            page.goto(f'http://127.0.0.1:{http.server_address[1]}/riftwatch-blocked-spawn-rng-a0e9-final/')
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
            page.locator('.boon-card').nth(index).click()
            page.click('#btn-claim')
            outcome=page.evaluate("""card => {
              const {game:g,ui}=ageOfAsh;
              const tc=g.getTownCenter(), damages=[];
              const units=()=>Object.fromEntries([...new Set(g.units.filter(u=>u.alive&&u.team==='player').map(u=>u.type))].map(t=>[t,g.units.filter(u=>u.alive&&u.team==='player'&&u.type===t).length]));
              const start={phase:g.phase,wave:g.waveIndex+1,core:tc.hp,tracedArmy:units(),resources:{...g.resources},time:g.time,boon:g.boons.at(-1).id};
              if(start.boon!==card||start.phase!=='prep'||start.wave!==7)throw Error('Unexpected boon result');
              const native=g.applyDamage;
              g.applyDamage=function(target,amount,source,...args){
                const hp=target.hp;
                const wasAlive=target.alive;
                native.call(this,target,amount,source,...args);
                if(hp>target.hp&&(target===tc||target.type==='ram'&&target.team==='enemy'||wasAlive&&!target.alive&&target.type==='villager'&&target.team==='player'))damages.push([this.time-start.time,target.id,target===tc?'core':target.type,source?.id,source?.type,Math.min(hp,hp-target.hp),!!target.alive]);
              };
              let prepEnd=null;
              for(let i=0;i<6000;i++){
                advance(1/60);
                if(prepEnd===null&&g.phase==='wave')prepEnd={units:units(),clock:g.time-start.time,food:g.resources.food};
                if(g.phase==='defeat'||g.phase==='boon'||(g.phase==='wave'&&g.waveClock>=45))break;
              }
              ui.update(g);
              return {start,prepEnd,phase:g.phase,clock:g.waveClock,core:tc.hp,tracedArmy:units(),spawned:g.units.filter(u=>u.team==='enemy'&&u.id>=200).length,kills:g.stats.kills,damage:damages,build:ageOfAsh.playtestBuild.resourceVerification};
            }""",card)
            page.screenshot(path=f'/tmp/wave71ba7-{card}.png')
            assert not errors and outcome['prepEnd'], (errors,outcome)
            outcome['errors']=errors
            results.append(outcome)
            print(json.dumps(dict(card=card,core=outcome['core'],phase=outcome['phase'],clock=outcome['clock'],startWorkers=outcome['start']['tracedArmy'].get('villager',0),workers=outcome['tracedArmy'].get('villager',0),damages=len(outcome['damage']))),flush=True)
            context.close()
Path('/tmp/wave71ba7-results.json').write_text(json.dumps(dict(archiveSHA256=hashlib.sha256(raw.encode()).hexdigest(),results=results),indent=2)+'\n')
