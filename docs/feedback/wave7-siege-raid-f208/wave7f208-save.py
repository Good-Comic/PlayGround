from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from pathlib import Path
import gzip, hashlib, json
from playwright.sync_api import sync_playwright

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

archive=Path('/workspace/riftwatch-guard-resume-save-5db3/docs/feedback/wave7-settlement-71b9/wave771b9-checkpoint45.json.gz')
raw=gzip.decompress(archive.read_bytes()).decode()
cards=['維持原防線','三名步兵攔截投石車']
results=[]
with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory='/workspace')) as http:
    Thread(target=http.serve_forever,daemon=True).start()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
        for index,card in enumerate(cards):
            if not index:continue
            context=browser.new_context(viewport={'width':1440,'height':900})
            page=context.new_page()
            errors=[]
            page.on('pageerror',lambda error:errors.append(str(error)))
            page.goto(f'http://127.0.0.1:{http.server_address[1]}/riftwatch-wave7-settlement-71b9-final/')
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
              if(!g.boons.some(c=>c.id==='deflecting_shields')||start.phase!=='wave'||start.wave!==7)throw Error('Unexpected boon result');
              const native=g.applyDamage;
              window.damages=damages;
              g.applyDamage=function(target,amount,source,...args){
                const hp=target.hp;
                native.call(this,target,amount,source,...args);
                if(hp>target.hp&&(target===tc||target.type==='villager'&&target.team==='player'||target.id===267))damages.push([this.time-start.time,target.id,target===tc?'core':target.type,source?.id,source?.type,Math.min(hp,hp-target.hp),!!target.alive]);
              };
              return start;
            }""")
            before=page.evaluate("""() => {
              const {game:g}=ageOfAsh;
              return [113,191].map(id=>{const u=g.units.find(e=>e.id===id);return{ id,x:u.x,y:u.y,hp:u.hp,alive:u.alive,state:u.state };});
            }""")
            actions=[]
            contact=page.evaluate("""() => {
              const {game:g}=ageOfAsh;
              const target=g.units.find(e=>e.id===267);
              while(g.phase==='wave'&&g.waveClock<100&&(!target||!g.isVisible(target)))advance(1/60);
              if(!target?.alive||!g.isVisible(target))return null;
              const guards=g.units.filter(u=>u.alive&&u.team==='player'&&u.typeDef.category==='infantry').sort((a,b)=>g.distanceTo(a,target)-g.distanceTo(b,target)||a.id-b.id).slice(0,3);
              return {id:target.id,type:target.type,at:g.waveClock,position:{x:target.x,y:target.y},guards:guards.map(u=>u.id)};
            }""")
            if index and contact:
                def point(id):
                    return page.evaluate("""async id => {
                      const {game:g}=ageOfAsh,{defenseClickPoint}=await import(new URL('js/core-defense.js',location.href).href);
                      const unit=g.units.find(e=>e.id===id);
                      g.focusAt(unit.x,unit.y);for(let i=0;i<95;i++)g.updateCamera(1/60);
                      return defenseClickPoint(g,unit,p=>document.elementFromPoint(p.x,p.y)?.id==='game');
                    }""",id)
                for n,id in enumerate(contact['guards']):
                    pt=point(id)
                    if pt:
                        if n:page.keyboard.down('Shift')
                        try:page.mouse.click(pt['x'],pt['y'])
                        finally:
                            if n:page.keyboard.up('Shift')
                selected=page.evaluate('ageOfAsh.game.selection.map(u=>u.id)')
                target_point=point(contact['id'])
                if sorted(selected)==sorted(contact['guards']) and target_point:
                    page.mouse.click(target_point['x'],target_point['y'],button='right')
                    actions=page.evaluate("""ids => ids.map(id=>{
                      const u=ageOfAsh.game.units.find(e=>e.id===id);
                      return {id,target:u.target?.id,manual:u.manualAttack,state:u.state};
                    })""",selected)
                else:
                    actions=[{'status':'COULD_NOT_SELECT','selected':selected,'targetVisibleOnCanvas':bool(target_point)}]
            end=page.evaluate("""() => {
              const {game:g,ui}=ageOfAsh,tc=g.getTownCenter();
              while(g.phase==='wave'&&g.waveClock<125)advance(1/60);
              ui.update(g);
              return {save:g.snapshot(),phase:g.phase,clock:g.waveClock,core:tc.hp,units:readUnits(),workers:[113,191].map(id=>{const u=g.units.find(e=>e.id===id);return u?{id,x:u.x,y:u.y,hp:u.hp,alive:u.alive}: {id,alive:false};}),damage:damages,threat:!!g.units.find(e=>e.id===267&&e.alive)};
            }""")
            replay=json.dumps(end.pop('save'),ensure_ascii=False,separators=(',',':')).encode()
            Path('/tmp/wave7f208-save.json.gz').write_bytes(gzip.compress(replay,mtime=0))
            assert end['phase']=='boon' and end['workers'][-1]['alive']
            page.screenshot(path=f'/tmp/wave7f208-{index}.png')
            assert not errors
            results.append(dict(mode=card,start=start,before=before,contact=contact,actions=actions,end=end,errors=errors))
            print(json.dumps(dict(mode=card,contact=contact,actions=actions,workers=end['workers'],core=end['core'],phase=end['phase'],clock=end['clock']),ensure_ascii=False),flush=True)
            context.close()
Path('/tmp/wave7f208-save-proof.json').write_text(json.dumps(dict(archiveSHA256=hashlib.sha256(raw.encode()).hexdigest(),results=results),ensure_ascii=False,indent=2)+'\n')
