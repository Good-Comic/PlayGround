from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from pathlib import Path
from hashlib import sha256
import gzip, json
from playwright.sync_api import sync_playwright

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass

out=Path('/tmp/wave1044b7')
out.mkdir(exist_ok=True)
archive=Path('docs/feedback/wave10-finish-d07c/checkpoint45.json.gz')
raw=gzip.decompress(archive.read_bytes())
records=[]
with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory='/workspace')) as http:
    Thread(target=http.serve_forever,daemon=True).start()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
        for label in ['control','intercept']:
            context=browser.new_context(viewport={'width':1440,'height':900})
            context.add_init_script("localStorage.setItem('riftwatch.playtest.v227.run.v1',"+json.dumps(raw.decode())+");")
            page=context.new_page()
            errors=[]
            page.on('pageerror',lambda exc:errors.append(str(exc)))
            page.goto(f'http://127.0.0.1:{http.server_address[1]}/riftwatch-boss-spawn-block-48a9-final/')
            page.wait_for_function("typeof ageOfAsh !== 'undefined' && /^SHA256_MATCH_/.test(ageOfAsh.playtestBuild?.resourceVerification || '')")
            page.select_option('#setup-locale','zh-Hant')
            page.evaluate("""() => {
              const {game:g}=ageOfAsh;
              window.advance=g.update.bind(g);
              g.update=()=>{};
            }""")
            page.click('#btn-continue')
            initial=page.evaluate("""() => {
              const {game:g}=ageOfAsh;
              const core=g.getTownCenter(),damage=[],deaths=[];
              window.trace={core,damage,deaths};
              const apply=g.applyDamage,kill=g.killEntity;
              g.applyDamage=function(target,amount,source,...args){
                const hp=target.hp,shield=target.shield||0;
                apply.call(this,target,amount,source,...args);
                const loss=Math.max(hp,0)-Math.max(target.hp,0), absorbed=shield-(target.shield||0);
                if((loss>0||absorbed>0)&&(target===core||target.type==='ram'||target.typeDef?.boss||target.team==='player'&&target.type==='mangonel'))
                  damage.push({at:this.waveClock,id:target.id,type:target.type,team:target.team,source:source?.id,sourceType:source?.type,loss,absorbed,alive:target.alive});
              };
              g.killEntity=function(target,source,...args){
                const alive=target.alive,result=kill.call(this,target,source,...args);
                if(alive&&!target.alive)deaths.push({at:this.waveClock,id:target.id,type:target.type,team:target.team,source:source?.id});
                return result;
              };
              return {phase:g.phase,clock:g.waveClock,core:core.hp,boss:g.bossAlive?.hp};
            }""")
            assert initial['phase']=='wave' and abs(initial['clock']-45)<.1
            def point(id):
                return page.evaluate("""async id => {
                  const {game:g}=ageOfAsh,{defenseClickPoint}=await import(new URL('js/core-defense.js',location.href).href);
                  const unit=[...g.units,...g.buildings].find(e=>e.id===id&&e.alive);
                  if(!unit)return null;
                  g.focusAt(unit.x+(unit.w||0)/2,unit.y+(unit.h||0)/2);
                  for(let i=0;i<92;i++)g.updateCamera(1/60);
                  return defenseClickPoint(g,unit,p=>document.elementFromPoint(p.x,p.y)?.id==='game');
                }""",id)
            def select(ids):
                count=0
                for id in ids:
                    pt=point(id)
                    if not pt:continue
                    if count:page.keyboard.down('Shift')
                    try:page.mouse.click(pt['x'],pt['y'])
                    finally:
                        if count:page.keyboard.up('Shift')
                    count+=1
                return page.evaluate('ageOfAsh.game.selection.map(u=>u.id)')
            def focus(target, crew):
                p=point(target)
                if not p:return dict(target=target,requested=crew,selected=[],accepted=[],reason='無可見點')
                selected=select(crew)
                p=point(target)
                if p and selected:page.mouse.click(p['x'],p['y'],button='right')
                accepted=page.evaluate("""target=>ageOfAsh.game.selection.filter(u=>u.target?.id===target&&u.manualAttack).map(u=>u.id)""",target)
                return dict(target=target,requested=crew,selected=selected,accepted=accepted)
            def repair():
                if select([1])!=[1]:return 0
                button=page.locator('[data-command="repair"]')
                if not button.is_visible() or not button.is_enabled():return 0
                before=page.evaluate('ageOfAsh.game.getTownCenter()?.hp')
                button.click()
                return page.evaluate('ageOfAsh.game.getTownCenter()?.hp')-before
            steps=[]
            plan=([45,60,80] if label=='control' else [45,47,49,54,60,64,68,70,72,74,76,80,84,88,92,96,100,106,112,118,126,134,142,150,165,180,200,220])
            focused=set()
            for target_time in plan:
                state=page.evaluate("""at=>{
                  const g=ageOfAsh.game;
                  while(g.phase==='wave'&&g.waveClock<at)advance(1/60);
                  const boss=g.bossAlive,core=g.getTownCenter(),h=g.hero;
                  const visible=g.units.filter(u=>u.alive&&u.team==='enemy'&&u.type==='ram'&&g.isVisible(u));
                  const soldiers=g.units.filter(u=>u.alive&&u.team==='player'&&u.typeDef.category==='infantry');
                  const cats=(boss&&g.isVisible(boss))?g.units.filter(u=>u.alive&&u.team==='player'&&u.type==='mangonel').sort((a,b)=>g.distanceTo(a,boss)-g.distanceTo(b,boss)).map(u=>u.id):[];
                  const skillTarget=h?.alive&&g.nearestEnemyAt(h.x,h.y,9);
                  return {at:g.waveClock,phase:g.phase,core:core?.hp,boss:boss&&g.isVisible(boss)?boss.id:null,bossHP:boss?.hp,
                    cats,mark:h?.alive&&h.markCd<=0&&skillTarget===boss&&!!boss,shield:h?.alive&&h.aegisCd<=0,
                    rams:visible.map(r=>({id:r.id,dist:core?g.distanceTo(r,core):0,crew:[...soldiers].sort((a,b)=>g.distanceTo(a,r)-g.distanceTo(b,r)).map(u=>u.id)}))};
                }""",target_time)
                if state['phase']!='wave':break
                state['actions']=[]
                if state['boss'] and state['cats'] and 'boss' not in focused:
                    result=focus(state['boss'],state['cats'][:4] if label=='control' else state['cats'])
                    state['actions'].append(result)
                    if result['accepted']:focused.add('boss')
                if state['mark']:
                    page.keyboard.press('q')
                    state['markSeconds']=page.evaluate('ageOfAsh.game.bossAlive?.marked ?? 0')
                if label=='intercept' and state['shield']:
                    page.keyboard.press('e')
                    state['shielded']=page.evaluate("ageOfAsh.game.units.filter(u=>u.alive&&u.team==='player'&&u.shield>0).map(u=>u.id)")
                if label=='intercept':
                    active=page.evaluate("ageOfAsh.game.units.filter(u=>u.alive&&u.team==='player'&&u.manualAttack&&u.target?.alive&&u.target.type==='ram').map(u=>u.id)")
                    for ram in sorted(state['rams'],key=lambda r:r['dist']):
                        if ram['id'] in focused or ram['dist']>8:continue
                        crew=[i for i in ram['crew'] if i not in active][:3]
                        if not crew:continue
                        result=focus(ram['id'],crew)
                        state['actions'].append(result)
                        if result['accepted']:
                            focused.add(ram['id'])
                            active.extend(result['accepted'])
                if state['core'] and state['core'] < 3300:
                    state['repair']=repair()
                steps.append(state)
            end=page.evaluate("""() => {
              const {game:g,ui}=ageOfAsh;
              for(let i=0;i<15000&&g.phase==='wave';i++)advance(1/60);
              ui.update(g);
              return {phase:g.phase,clock:g.waveClock,core:trace.core.hp,boss:g.bossAlive?.hp??null,
                waves:g.stats.waves,enemies:g.units.filter(u=>u.alive&&u.team==='enemy').map(u=>[u.id,u.type,u.hp]),
                damage:trace.damage,deaths:trace.deaths};
            }""")
            if end['phase'] in ['victory','defeat']:
                page.wait_for_function('ageOfAsh.game.endShown',timeout=10000)
            page.screenshot(path=out/f'{label}.png')
            records.append(dict(mode=label,initial=initial,steps=steps,end=end,errors=errors))
            print(json.dumps(dict(label=label,phase=end['phase'],wave=end['waves'],clock=end['clock'],core=end['core'],boss=end['boss'],actions=[s['actions'] for s in steps if s['actions']],errors=errors),ensure_ascii=False),flush=True)
            assert not errors
            context.close()
(out/'result.json').write_text(json.dumps(dict(inputSHA256=sha256(raw).hexdigest(),records=records),ensure_ascii=False,indent=2)+'\n')
