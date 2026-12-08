from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from pathlib import Path
import argparse, gzip, hashlib, json
from playwright.sync_api import sync_playwright

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

parser=argparse.ArgumentParser(description="以正常介面保留第十波人口 / Reserve Wave 10 capacity using the native UI")
parser.add_argument('build',type=Path)
parser.add_argument('archive',type=Path)
parser.add_argument('output',type=Path)
args=parser.parse_args()
args.output.mkdir(parents=True,exist_ok=True)
raw=gzip.decompress(args.archive.read_bytes()).decode()
cards=['關閉軍事總管後混編攔截']
results=[]
with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(args.build.resolve()))) as http:
    Thread(target=http.serve_forever,daemon=True).start()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
        for index,card in enumerate(cards):
            context=browser.new_context(viewport={'width':1440,'height':900})
            page=context.new_page()
            errors=[]
            page.on('pageerror',lambda error:errors.append(str(error)))
            page.goto(f'http://127.0.0.1:{http.server_address[1]}/')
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
            start=page.evaluate("""() => {
              const {game:g}=ageOfAsh;
              const tc=g.getTownCenter(), damages=[];
              const units=()=>Object.fromEntries([...new Set(g.units.filter(u=>u.alive&&u.team==='player').map(u=>u.type))].map(t=>[t,g.units.filter(u=>u.alive&&u.team==='player'&&u.type===t).length]));
              window.readUnits=units;
              const start={phase:g.phase,wave:g.waveIndex+1,core:tc.hp,tracedArmy:units(),resources:{...g.resources},time:g.time,boon:g.boons.at(-1).id};
              if(!g.boons.some(c=>c.id==='wartime_rotation')||start.phase!=='wave'||start.wave!==9)throw Error('Unexpected boon result');
              const native=g.applyDamage;
              window.damages=damages;
              g.applyDamage=function(target,amount,source,...args){
                const hp=target.hp;
                native.call(this,target,amount,source,...args);
                if(hp>target.hp&&(target===tc||target.type==='villager'&&target.team==='player'||[349,350].includes(target.id)))damages.push([this.time-start.time,target.id,target===tc?'core':target.type,source?.id,source?.type,Math.min(hp,hp-target.hp),!!target.alive]);
              };
              return start;
            }""")
            page.click('#btn-pause')
            page.locator('#auto-mil').uncheck()
            assert page.evaluate('ageOfAsh.game.autoMilitary') is False
            page.screenshot(path=args.output/'steward-off.png')
            page.click('#btn-resume')
            before=page.evaluate("() => ({at:ageOfAsh.game.waveClock})")
            actions=[dict(action="disableAutoMilitary",accepted=True,**before)]
            page.locator('#btn-core-defense').click()
            def point(id):
                return page.evaluate("""async id => {
                    const {game:g}=ageOfAsh,{defenseClickPoint}=await import(new URL('js/core-defense.js',location.href).href);
                    const unit=g.units.find(e=>e.id===id);
                    if(!unit?.alive)return null;
                    g.focusAt(unit.x,unit.y);for(let i=0;i<95;i++)g.updateCamera(1/60);
                    return defenseClickPoint(g,unit,p=>document.elementFromPoint(p.x,p.y)?.id==='game');
                }""",id)
            def select(ids):
                n=0
                for id in ids:
                    pt=point(id)
                    if not pt:continue
                    if n:page.keyboard.down('Shift')
                    try:page.mouse.click(pt['x'],pt['y'])
                    finally:
                        if n:page.keyboard.up('Shift')
                    n+=1
                return page.evaluate('ageOfAsh.game.selection.map(u=>u.id)')
            if card:
                selected=select([159,189,157,114])
                advance_point=page.evaluate("""() => {
                  const {game:g,renderer}=ageOfAsh;
                  g.focusAt(24.5,17);for(let i=0;i<90;i++)g.updateCamera(1/60);
                  return renderer.screen(g,24.5,17);
                }""")
                page.keyboard.press('Shift+A')
                page.mouse.click(advance_point['x'],advance_point['y'])
                actions.append(dict(action='attackMove',selected=selected,order=page.evaluate("ageOfAsh.game.selection.map(u=>u.tacticalOrder?.type)")))
                squads=[[159,189,133,140],[157,114,162,161]]
                waiting=[349,350]
                for _ in range(2):
                    sight=page.evaluate("""ids => {
                      const {game:g}=ageOfAsh;
                      const find=()=>g.units.find(u=>ids.includes(u.id)&&u.alive&&g.isVisible(u));
                      let target=find();
                      while(!target&&g.phase==='wave'&&g.waveClock<74){advance(1/60);target=find();}
                      return target ? {at:g.waveClock,id:target.id} : null;
                    }""",waiting)
                    if not sight:break
                    id=sight['id']; waiting.remove(id)
                    selected=select(squads[id-349])
                    pt=point(id)
                    if selected and pt:page.mouse.click(pt['x'],pt['y'],button='right')
                    accepted=page.evaluate("""id=>ageOfAsh.game.selection.filter(u=>u.target?.id===id&&u.manualAttack).map(u=>u.id)""",id)
                    actions.append(dict(action='focus',sight=sight,selected=selected,accepted=accepted))
            end=page.evaluate("""() => {
              const {game:g,ui}=ageOfAsh,tc=g.getTownCenter();
              while(g.phase==='wave'&&g.waveClock<125)advance(1/60);
              ui.update(g);
              return {save:g.snapshot(),phase:g.phase,clock:g.waveClock,core:tc.hp,military:g.militaryPopulation,queued:g.queuedPopulation(false),cap:g.militaryPopCap,autoMilitary:g.autoMilitary,units:readUnits(),damage:damages,threats:g.units.filter(e=>[349,350].includes(e.id)&&e.alive).map(e=>e.id)};
            }""")
            snapshot=end.pop('save')
            if end['phase']=='boon':
                page.locator('#btn-boon-save').click()
                snapshot=page.evaluate("JSON.parse(localStorage.getItem('riftwatch.playtest.v227.run.v1'))")
            saved=json.dumps(snapshot,ensure_ascii=False,separators=(',',':')).encode()
            (args.output/'reserved-save.json.gz').write_bytes(gzip.compress(saved,mtime=0))
            page.screenshot(path=args.output/'wave9-end.png')
            assert not errors
            results.append(dict(mode=card,start=start,before=before,actions=actions,end=end,errors=errors))
            print(json.dumps(dict(mode=card,actions=actions,workers=end['units'].get('villager',0),core=end['core'],threats=end['threats'],phase=end['phase'],clock=end['clock'],military=end['military'],queued=end['queued'],cap=end['cap']),ensure_ascii=False),flush=True)
            context.close()
(args.output/'wave9-result.json').write_text(json.dumps(dict(archiveSHA256=hashlib.sha256(raw.encode()).hexdigest(),build=json.loads((args.build/'build-metadata.json').read_text())['commit'],results=results),ensure_ascii=False,indent=2)+'\n')
