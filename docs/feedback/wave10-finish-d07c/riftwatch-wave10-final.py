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
            if(loss>0&&(target===core||target.typeDef?.boss||target.team==='player'&&target.type==='villager'))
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
        at45=page.evaluate("""() => {
          const {game:g,ui}=ageOfAsh;
          for(let i=0;i<6000&&(g.phase==='prep'||g.phase==='wave'&&g.waveClock<45);i++)advance(1/60);
          ui.update(g);
          return {save:g.snapshot(),phase:g.phase,core:telemetry.core.hp,clock:g.waveClock,army:waveActors('player')};
        }""")
        at45_raw=json.dumps(at45.pop('save'),separators=(',',':'),ensure_ascii=False).encode()
        (args.output/'checkpoint45.json.gz').write_bytes(gzip.compress(at45_raw,mtime=0))
        choices=[]
        def pick(id):
            return page.evaluate("""async id=>{
              const {game:g}=ageOfAsh,{defenseClickPoint}=await import(new URL('js/core-defense.js',location.href).href);
              const u=[...g.units,...g.buildings].find(a=>a.id===id&&a.alive);
              if(!u)return null;
              g.focusAt(u.x,u.y);for(let i=0;i<95;i++)g.updateCamera(1/60);
              return defenseClickPoint(g,u,p=>document.elementFromPoint(p.x,p.y)?.id==='game');
            }""",id)
        def click(ids):
            count=0
            for id in ids:
                xy=pick(id)
                if not xy:continue
                if count:page.keyboard.down('Shift')
                try:page.mouse.click(xy['x'],xy['y'])
                finally:
                    if count:page.keyboard.up('Shift')
                count+=1
            return page.evaluate('ageOfAsh.game.selection.map(u=>u.id)')
        for at in [45,60,80,100,120,145,170,195,220]:
            contact=page.evaluate("""at=>{
              const {game:g}=ageOfAsh;
              for(let i=0;i<2000&&g.phase==='wave'&&g.waveClock<at;i++)advance(1/60);
              const core=g.getTownCenter(),boss=g.bossAlive, visibleBoss=boss?.alive&&g.isVisible(boss);
              const artillery=visibleBoss ? g.units.filter(u=>u.alive&&u.team==='player'&&u.type==='mangonel').sort((a,b)=>g.distanceTo(a,boss)-g.distanceTo(b,boss)).slice(0,4).map(u=>u.id) : [];
              const mark=g.hero?.alive&&g.hero.markCd<=0&&g.nearestEnemyAt(g.hero.x,g.hero.y,9)===boss&&visibleBoss;
              return {phase:g.phase,at:g.waveClock,coreHP:core?.hp,coreId:core?.id,boss:visibleBoss?boss.id:null,bossHP:visibleBoss?boss.hp:null,artillery,mark};
            }""",at)
            if contact['phase']!='wave':break
            contact['accepted']=[]
            if contact['boss'] and contact['artillery'] and not any(c['accepted'] for c in choices):
                group=click(contact['artillery'])
                target=pick(contact['boss'])
                if group and target:
                    page.mouse.click(target['x'],target['y'],button='right')
                    contact['accepted']=page.evaluate("""id=>ageOfAsh.game.selection.filter(u=>u.target?.id===id&&u.manualAttack).map(u=>u.id)""",contact['boss'])
            if contact['mark']:
                page.keyboard.press('q')
                contact['marked']=page.evaluate('ageOfAsh.game.bossAlive?.marked||0')
            if contact['coreId'] and contact['coreHP']<3300:
                sel=click([contact['coreId']])
                button=page.locator('[data-command="repair"]')
                if sel==[contact['coreId']] and button.is_visible() and button.is_enabled():
                    button.click()
                    contact['repair']=page.evaluate('ageOfAsh.game.getTownCenter()?.hp')-contact['coreHP']
            choices.append(contact)
        end=page.evaluate("""() => {
          const {game:g,ui}=ageOfAsh;
          for(let i=0;i<15000&&g.phase==='wave';i++)advance(1/60);
          ui.update(g);
          const {core,kills,damage}=telemetry;
          return {save:g.snapshot(),phase:g.phase,clock:g.waveClock,finished:g.stats.waves,core:core.hp,army:waveActors('player'),enemies:waveActors('enemy'),boss:g.bossAlive ? {id:g.bossAlive.id,hp:g.bossAlive.hp}:null,kills,damage,force:g.stats.lastReport};
        }""")
        end_raw=json.dumps(end.pop('save'),separators=(',',':'),ensure_ascii=False).encode()
        (args.output/'end.json.gz').write_bytes(gzip.compress(end_raw,mtime=0))
        if end['phase'] in ('victory','defeat'):
            page.wait_for_function('ageOfAsh.game.endShown',timeout=10000)
        page.screenshot(path=args.output/'end.png')
        result=dict(inputSHA256=sha256(raw).hexdigest(),checkpoint45SHA256=sha256(at45_raw).hexdigest(),endSHA256=sha256(end_raw).hexdigest(),start=start,checkpoint45=at45,choices=choices,end=end,errors=errors)
        (args.output/'result.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
        print(json.dumps(dict(wave=args.wave,card=args.card,status=end['phase'],seconds=end['clock'],core=end['core'],workers=end['army'].get('villager'),boss=end['boss'],enemy=end['enemies'],finished=end['finished'],errors=errors),ensure_ascii=False),flush=True)
        assert not errors
