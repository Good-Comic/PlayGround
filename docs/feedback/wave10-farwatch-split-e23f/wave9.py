from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from pathlib import Path
from hashlib import sha256
import argparse
import gzip
import json
from playwright.sync_api import sync_playwright

parser=argparse.ArgumentParser()
parser.add_argument('build')
parser.add_argument('archive', type=Path)
parser.add_argument('wave', type=int)
parser.add_argument('card')
parser.add_argument('output',type=Path)
args=parser.parse_args()
args.output.mkdir(parents=True,exist_ok=True)

class Server(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass

raw=gzip.decompress(args.archive.read_bytes())
save=json.loads(raw)
assert save['phase']=='boon' and save['waveIndex']==args.wave-2
card_ids=save['boonChoices']
card=card_ids.index(args.card)
checks={}
with ThreadingHTTPServer(('127.0.0.1',0),partial(Server,directory='/workspace')) as server:
    Thread(target=server.serve_forever,daemon=True).start()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
        context=browser.new_context(viewport={'width':1440,'height':900})
        page=context.new_page()
        errors=[]
        page.on('pageerror',lambda exc:errors.append(str(exc)))
        context.add_init_script("localStorage.setItem('riftwatch.playtest.v227.run.v1',"+json.dumps(raw.decode())+");")
        page.goto(f'http://127.0.0.1:{server.server_address[1]}/{args.build}/')
        page.wait_for_function("typeof ageOfAsh !== 'undefined' && /^SHA256_MATCH_/.test(ageOfAsh.playtestBuild?.resourceVerification || '')")
        page.select_option('#setup-locale','zh-Hant')
        page.evaluate("""() => {
          const {game:g}=ageOfAsh;
          window.advance=g.update.bind(g);
          g.update=()=>{};
        }""")
        page.click('#btn-continue')
        page.locator('.boon-card').nth(card).click()
        page.click('#btn-claim')
        start=page.evaluate("""card=>{
          const {game:g}=ageOfAsh;
          const core=g.getTownCenter(), damage=[],kills=[];
          window.telemetry={core,damage,kills};
          const units=team=>Object.fromEntries([...new Set(g.units.filter(u=>u.alive&&u.team===team).map(u=>u.type))].map(t=>[t,g.units.filter(u=>u.alive&&u.team===team&&u.type===t).length]));
          window.waveActors=units;
          const originalDamage=g.applyDamage;
          g.applyDamage=function(target,n,source,...rest){
            const before=target.hp;
            originalDamage.call(this,target,n,source,...rest);
            const loss=Math.max(0,before)-Math.max(0,target.hp);
            if(loss>0&&(source?.type==='tower'||target===core||target.typeDef?.boss||target.team==='player'&&target.type==='villager'))
              damage.push({at:g.waveClock,team:target.team,actor:target.id,type:target.type,source:source?.id,sourceType:source?.type,loss,alive:target.alive});
          };
          const originalKill=g.killEntity;
          g.killEntity=function(target,source,...rest){
            const wasAlive=target.alive;
            originalKill.call(this,target,source,...rest);
            if(wasAlive&&!target.alive)kills.push({at:g.waveClock,team:target.team,actor:target.id,type:target.type,source:source?.id,sourceType:source?.type});
          };
          return {core:core.hp,card:g.boons.at(-1)?.id,phase:g.phase,wave:g.waveIndex+1,army:units('player'),resources:{...g.resources}};
        }""",args.card)
        assert start['card']==args.card and start['phase']=='prep' and start['wave']==args.wave, start
        def point(id):
            return page.evaluate("""async id => {
                const {game:g}=ageOfAsh,{defenseClickPoint}=await import(new URL('js/core-defense.js',location.href).href);
                const unit=[...g.units,...g.buildings].find(e=>e.id===id);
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
        wall_orders=[]
        for wx,wy in [(22,22),(26,22),(20,19),(26,19),(20,26),(28,26)]:
            builder=page.evaluate("""([x,y])=>{
              const g=ageOfAsh.game;
              return g.units.filter(u=>u.alive&&u.team==='player'&&u.type==='villager'&&u.state!=='build')
                .sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0]?.id;
            }""",[wx,wy])
            if not builder or select([builder])!=[builder]:continue
            button=page.locator('[data-command="build:tower"]')
            for _ in range(5):
                if button.is_visible():break
                page.locator('[data-command="build:page"]').click()
            if not button.is_visible() or not button.is_enabled():continue
            button.click()
            p=page.evaluate("""([x,y])=>{
              const {game:g,renderer}=ageOfAsh; g.focusAt(x+1,y+1);
              for(let i=0;i<92;i++)g.updateCamera(1/60);
              return renderer.screen(g,x+1,y+1);
            }""",[wx,wy])
            page.mouse.move(p['x'],p['y'])
            place=page.evaluate('ageOfAsh.game.placement')
            if place and place['valid'] and (place['x'],place['y'])==(wx,wy):
                page.mouse.click(p['x'],p['y'])
                wall=page.evaluate("""([x,y])=>ageOfAsh.game.buildings.find(b=>b.type==='tower'&&b.x===x&&b.y===y)?.id""",[wx,wy])
                if wall:wall_orders.append(dict(builder=builder,x=wx,y=wy,id=wall))
            if page.evaluate('Boolean(ageOfAsh.game.placement)'):
                page.keyboard.press('Escape')
        assert wall_orders, '找不到合法塔位'
        page.screenshot(path=args.output/'towers.png')
        at45=page.evaluate("""() => {
          const {game:g,ui}=ageOfAsh;
          for(let i=0;i<6000&&(g.phase==='prep'||g.phase==='wave'&&g.waveClock<45);i++)advance(1/60);
          ui.update(g);
          return {save:g.snapshot(),phase:g.phase,core:telemetry.core.hp,clock:g.waveClock,army:waveActors('player')};
        }""")
        at45_raw=json.dumps(at45.pop('save'),separators=(',',':'),ensure_ascii=False).encode()
        (args.output/'checkpoint45.json.gz').write_bytes(gzip.compress(at45_raw,mtime=0))
        before_defense=page.evaluate("""() => {
          const {game:g}=ageOfAsh;
          return {at:g.waveClock,coreDamage:telemetry.damage.filter(e=>e.type==='core').slice(-1)[0],visible:g.units.filter(u=>u.alive&&u.team==='enemy'&&g.isVisible(u)).map(u=>u.id)};
        }""")
        if at45['phase']=='wave':
            page.locator('#btn-core-defense').click()
        after_defense=page.evaluate("""() => {
          const {game:g}=ageOfAsh;
          return {at:g.waveClock,orders:g.units.filter(u=>u.alive&&u.team==='player'&&(u.tacticalOrder?.type==='guard'||u.manualAttack)).map(u=>({id:u.id,target:u.target?.id,guard:u.tacticalOrder?.protectedId,manual:u.manualAttack}))};
        }""")
        split=[]
        selected=select([159,189,157,114])
        p=page.evaluate("""()=>{
          const {game:g,renderer}=ageOfAsh;g.focusAt(24.5,17);
          for(let i=0;i<90;i++)g.updateCamera(1/60);
          return renderer.screen(g,24.5,17);
        }""")
        if selected:
            page.keyboard.press('Shift+A')
            page.mouse.click(p['x'],p['y'])
        for ids in ([159,189,133,140],[157,114,162,161]):
            sight=page.evaluate("""used=>{
              const g=ageOfAsh.game;
              const find=()=>g.units.find(u=>u.alive&&u.team==='enemy'&&u.type==='mangonel'&&!used.includes(u.id)&&g.isVisible(u));
              let target=find();
              while(!target&&g.phase==='wave'&&g.waveClock<52){advance(1/60);target=find();}
              return target?target.id:null;
            }""",[order['target'] for order in split])
            if not sight:break
            selected=select(ids)
            p=point(sight)
            if selected and p:page.mouse.click(p['x'],p['y'],button='right')
            accepted=page.evaluate("""id=>ageOfAsh.game.selection.filter(u=>u.target?.id===id&&u.manualAttack).map(u=>u.id)""",sight)
            split.append(dict(target=sight,accepted=accepted))
        repair_events=[]
        for at in [52.5+1.25*n for n in range(65)]:
            status=page.evaluate("""at=>{
              const {game:g,ui}=ageOfAsh;
              for(let i=0;i<120&&g.phase==='wave'&&g.waveClock<at;i++)advance(1/60);
              ui.update(g);
              return {phase:g.phase,hp:telemetry.core.hp,at:g.waveClock};
            }""",at)
            if status['phase']!='wave': break
            if status['hp']<3550 and select([1])==[1]:
                repair=page.locator('[data-command="repair"]')
                if repair.is_visible() and repair.is_enabled():
                    repair.click()
                    after=page.evaluate('ageOfAsh.game.getTownCenter()?.hp')
                    repair_events.append([status['at'],after-status['hp']])
        end=page.evaluate("""() => {
          const {game:g,ui}=ageOfAsh;
          for(let i=0;i<15000&&g.phase==='wave';i++)advance(1/60);
          ui.update(g);
          const {core,kills,damage}=telemetry;
          return {save:g.snapshot(),phase:g.phase,clock:g.waveClock,finished:g.stats.waves,core:core.hp,army:waveActors('player'),enemies:waveActors('enemy'),boss:g.bossAlive ? {id:g.bossAlive.id,hp:g.bossAlive.hp}:null,kills,damage,force:g.stats.lastReport};
        }""")
        end_raw=json.dumps(end.pop('save'),separators=(',',':'),ensure_ascii=False).encode()
        (args.output/'end.json.gz').write_bytes(gzip.compress(end_raw,mtime=0))
        page.screenshot(path=args.output/'end.png')
        result=dict(split=split,repairEvents=repair_events,towers=wall_orders,inputSHA256=sha256(raw).hexdigest(),checkpoint45SHA256=sha256(at45_raw).hexdigest(),endSHA256=sha256(end_raw).hexdigest(),start=start,checkpoint45=at45,tactical=dict(before=before_defense,after=after_defense),end=end,errors=errors)
        (args.output/'result.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
        print(json.dumps(dict(wave=args.wave,card=args.card,status=end['phase'],seconds=end['clock'],core=end['core'],workers=end['army'].get('villager'),boss=end['boss'],enemy=end['enemies'],finished=end['finished'],errors=errors),ensure_ascii=False),flush=True)
        assert not errors
