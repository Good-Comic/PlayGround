from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from pathlib import Path
from hashlib import sha256
import argparse
import gzip
import json
from playwright.sync_api import sync_playwright

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass

parser = argparse.ArgumentParser(description="第十波西南隊提早換目標 / Wave 10 early southwestern retarget")
parser.add_argument("build", type=Path)
parser.add_argument("archive", type=Path)
parser.add_argument("out", type=Path)
args = parser.parse_args()
out = args.out
out.mkdir(parents=True, exist_ok=True)
raw = gzip.decompress(args.archive.read_bytes())
save = json.loads(raw)
assert save['phase']=='wave' and save['waveIndex']==9

boss_crew = [133, 162, 161, 140]
ram_crew = [137, 142, 206]
records=[]
with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(args.build.resolve()))) as http:
    Thread(target=http.serve_forever,daemon=True).start()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
        chromium_version=browser.version
        for label,focus_from in [('replace',45)]:
            context=browser.new_context(viewport={'width':1440,'height':900})
            context.add_init_script("localStorage.setItem('riftwatch.playtest.v227.run.v1',"+json.dumps(raw.decode())+");")
            page=context.new_page()
            errors=[]
            page.on('pageerror',lambda exc:errors.append(str(exc)))
            page.goto(f'http://127.0.0.1:{http.server_address[1]}/')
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
              window.trace={core,damage,deaths,heroId:g.hero?.id};
              const apply=g.applyDamage,kill=g.killEntity;
              g.applyDamage=function(target,amount,source,...args){
                const hp=target.hp,shield=target.shield||0;
                apply.call(this,target,amount,source,...args);
                const loss=Math.max(hp,0)-Math.max(target.hp,0), absorbed=shield-(target.shield||0);
                if((loss>0||absorbed>0)&&(target===core||target.id===trace.heroId||target.id===trace.supportId||source?.id===trace.supportId||target.type==='ram'||target.typeDef?.boss||target.team==='player'&&target.type==='mangonel'))
                  damage.push({at:this.waveClock,id:target.id,type:target.type,team:target.team,source:source?.id,sourceType:source?.type,orderedTarget:source?.manualAttack?source.target?.id:null,damageKind:args[0]||'direct',loss,absorbed,alive:target.alive});
              };
              g.killEntity=function(target,source,...args){
                const alive=target.alive,result=kill.call(this,target,source,...args);
                if(alive&&!target.alive)deaths.push({at:this.waveClock,id:target.id,type:target.type,team:target.team,source:source?.id});
                return result;
              };
              return {phase:g.phase,clock:g.waveClock,core:core.hp,boon:g.boons.at(-1)?.id, prep:g.prepTimer, wave:g.waveIndex+1, resources:{...g.resources}, pop:g.militaryPopulation, queued:g.queuedPopulation(false), cap:g.militaryPopCap, auto:g.autoMilitary};
            }""")
            assert initial['phase']=='wave' and initial['boon']=='fragment_shells' and initial['wave']==10, initial
            def point(id):
                return page.evaluate("""async id => {
                  const {game:g}=ageOfAsh,{defenseClickPoint}=await import(new URL('js/core-defense.js',location.href).href);
                  const unit=[...g.units,...g.buildings].find(e=>e.id===id&&e.alive);
                  if(!unit)return null;
                  g.focusAt(unit.x+(unit.w||0)/2,unit.y+(unit.h||0)/2);
                  for(let i=0;i<92;i++)g.updateCamera(1/60);
                  const raw=defenseClickPoint(g,unit,p=>document.elementFromPoint(p.x,p.y)?.id==='game');
                  if(!raw)return null;
                  for(const dx of [0,-1,1,-2,2])for(const dy of [0,-1,1,-2,2]){
                    const x=Math.round(raw.x)+dx,y=Math.round(raw.y)+dy;
                    if(document.elementFromPoint(x,y)?.id==='game'&&g.pickAt(x,y)===unit)return {x,y};
                  }
                  return null;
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
                if not p:return dict(target=target,requested=crew,selected=[],sent=False,accepted=[],reason='無可見點')
                selected=select(crew)
                p=point(target)
                if p and selected:page.mouse.click(p['x'],p['y'],button='right')
                accepted=page.evaluate("""target=>ageOfAsh.game.selection.filter(u=>u.target?.id===target&&u.manualAttack).map(u=>u.id)""",target)
                return dict(target=target,requested=crew,selected=selected,sent=bool(p and selected),accepted=accepted)
            def repair():
                if select([1])!=[1]:return 0
                button=page.locator('[data-command="repair"]')
                if not button.is_visible() or not button.is_enabled():return 0
                before=page.evaluate('ageOfAsh.game.getTownCenter()?.hp')
                button.click()
                return page.evaluate('ageOfAsh.game.getTownCenter()?.hp')-before
            page.evaluate("""window.advanceTraced=window.advance;trace.routes=[];trace.targetChanges=[]""")
            support_id=159
            investment=True
            prep_repair=[]
            staging_point=None
            staging=[]
            reinforcement=None
            steps=[]
            boss_focused=True
            common_ticks={0,27,*range(30,46),*range(52,83),*range(85,130,3),*range(130,201,5),220,240}
            repair_ticks={n*1.25 for n in range(23,185)}
            late_repairs={28.8+n*1.017 for n in range(390)}
            plan=sorted(common_ticks | set(range(46,52)) | repair_ticks | late_repairs)
            investment=True
            replacement_order=None
            workshop_probes=[]
            relocated=[]
            workshop=109
            for target_time in (t for t in plan if t>=save['waveClock']-0.02):
                state=page.evaluate("""([at,crew])=>{
                  const {game:g,ui}=ageOfAsh;
                  for(let i=0;i<3600&&(g.phase==='prep'||g.phase==='wave'&&g.waveClock<at);i++)advanceTraced(1/60);
                  ui.update(g);
                  const boss=g.bossAlive, core=g.getTownCenter(), h=g.hero;
                  const nearest=h?.alive&&g.nearestEnemyAt(h.x,h.y,9);
                  const u=g.units.find(u=>u.id===trace.supportId);
                  return {at:g.waveClock,support:u?{x:u.x,y:u.y,hp:u.hp,alive:u.alive,state:u.state,target:u.target?.id,protectedId:u.tacticalOrder?.protectedId}:null,phase:g.phase,core:core?.hp,boss:boss?.alive&&g.isVisible(boss)?boss.id:null,
                    mark:h?.alive&&h.markCd<=0&&nearest===boss&&!!boss,
                    bosses:g.units.filter(u=>u.alive&&u.team==='enemy'&&u.typeDef.boss).map(u=>({id:u.id,hp:u.hp,visible:g.isVisible(u)})),
                    crew:g.units.filter(u=>crew.includes(u.id)).map(u=>({id:u.id,x:u.x,y:u.y,alive:u.alive,
                      state:u.state,destination:u.targetPos,order:u.manualAttack?u.target?.id:null})),
                    rams:g.units.filter(u=>u.alive&&u.team==='enemy'&&u.type==='ram'&&g.isVisible(u))
                      .map(r=>({id:r.id,dist:core?g.distanceTo(r,core):Infinity,hp:r.hp})).sort((a,b)=>a.dist-b.dist)};
                }""",[target_time,ram_crew])
                if state['phase']!='wave':break
                state['actions']=[]
                if label=='replace' and investment is None and 36<=target_time<=60:
                    evidence=page.evaluate("""shopId=>{
                      const g=ageOfAsh.game,shop=g.buildings.find(b=>b.id===shopId);
                      return {at:g.waveClock,pop:g.militaryPopulation,cap:g.militaryPopCap,
                        queued:g.queuedPopulation(false),resources:{...g.resources},
                        room:g.hasPopulationRoom('mangonel'),cost:g.unitCost('mangonel'),
                        shopReady:!!(shop?.alive&&shop.construction>=1&&shop.queue.length===0),
                        naturalLosses:trace.deaths.filter(d=>d.team==='player'&&d.type!=='villager')};
                    }""",workshop)
                    workshop_probes.append(evidence)
                    if evidence['room'] and evidence['shopReady'] and evidence['naturalLosses'] and all(
                            evidence['resources'][key]>=amount for key,amount in evidence['cost'].items()):
                        assert select([workshop])==[workshop]
                        button=page.locator('[data-command="train:mangonel"]')
                        button.wait_for()
                        status=button.get_attribute('data-training-status')
                        assert status=='ready' and button.is_enabled(), status
                        button.click()
                        paid=page.evaluate("""id=>{
                          const g=ageOfAsh.game,shop=g.buildings.find(b=>b.id===id);
                          const queue=shop.queue.map(item=>({...item}));
                          if(queue.length===1&&queue[0].manual&&queue[0].type==='mangonel')trace.replacement={shop:id};
                          return {resources:{...g.resources},queue,queued:g.queuedPopulation(false)};
                        }""",workshop)
                        deducted={key:round(evidence['resources'][key]-paid['resources'][key],6) for key in evidence['cost']}
                        assert paid['queue'] and deducted==evidence['cost'], paid
                        investment=dict(workshop=workshop,before=evidence,hud=status,
                                        commandAccepted=True,deducted=deducted,paid=paid)
                        page.screenshot(path=out/'replacement-queued.png')
                if label=='replace' and investment:
                    state['replacement']=page.evaluate("""()=>{
                      const g=ageOfAsh.game,r=trace.replacement;
                      const u=g.units.find(e=>e.id===r?.unitId);
                      if(!u)return null;
                      return {id:u.id,x:u.x,y:u.y,alive:u.alive,state:u.state,hp:u.hp,
                        target:u.target?.id??null,destination:u.targetPos,manual:!!u.manualAttack};
                    }""")
                    if state['replacement'] and state['replacement']['alive'] and state['boss'] and replacement_order is None:
                        order=focus(state['boss'],[state['replacement']['id']])
                        state['actions'].append(dict(intent='replacement_boss',**order))
                        if order['accepted']:
                            replacement_order=dict(at=state['at'],**order)
                            page.screenshot(path=out/'replacement-order.png')
                if label=='replace' and investment and (target_time in repair_ticks or (not state['bosses'] and target_time in late_repairs)) and target_time>=50:
                    valid=page.evaluate("""()=>{
                      const g=ageOfAsh.game;
                      return g.hasPopulationRoom('mangonel')&&g.canAfford(g.unitCost('mangonel'))
                        ? g.buildings.filter(b=>[109,110].includes(b.id)&&b.alive&&!b.queue.length).map(b=>b.id) : [];
                    }""")
                    if valid and select([valid[0]])==[valid[0]]:
                        button=page.locator('[data-command="train:mangonel"]')
                        if button.get_attribute('data-training-status')=='ready':
                            button.click()
                            state['extraQueued']=valid[0]
                    if state['boss']:
                        other=page.evaluate("""()=>ageOfAsh.game.units.filter(u=>u.alive&&u.team==='player'
                          &&u.type==='mangonel'&&u.id>399&&!u.manualAttack).map(u=>u.id)""")
                        if 100<=target_time<109:other=[u for u in other if u not in relocated]
                        if other:
                            state['actions'].append(dict(intent='extra_boss',**focus(state['boss'],other)))
                if ((target_time in repair_ticks and target_time<28.8) or target_time in late_repairs) and state['core'] and state['core']<3550:
                    state['repair']=repair()
                if target_time>=130 and state['boss'] and state['rams']==[] and not any(
                        action['intent']=='transfer_boss' and action['accepted']
                        for step in steps for action in step['actions']):
                    gone=page.evaluate("""()=>ageOfAsh.game.units.filter(u=>u.alive&&u.team==='enemy'&&u.type==='ram').length===0""")
                    if gone:
                        state['actions'].append(dict(intent='transfer_boss',**focus(state['boss'],ram_crew)))
                if target_time in late_repairs and state['boss'] and target_time<142:
                    order=page.evaluate("""()=>{const g=ageOfAsh.game,c=g.getTownCenter();
                      const guns=g.units.filter(u=>u.alive&&[402,430].includes(u.id));
                      const free=guns.filter(u=>!(u.manualAttack&&u.target?.alive&&u.target?.type==='horse_archer'));
                      const riders=g.units.filter(u=>u.alive&&u.type==='horse_archer'&&u.team==='enemy'&&g.isVisible(u));
                      const score=e=>riders.filter(other=>Math.hypot(e.x-other.x,e.y-other.y)<=1.5).length - e.hp/300;
                      const e=riders.filter(e=>free.every(u=>g.distanceTo(u,e)<g.unitRange(u)+.2)).sort((a,b)=>score(b)-score(a))[0];
                      return e&&free.length?{id:e.id,units:free.map(u=>u.id)}:null;}""")
                    if order:state['actions'].append(dict(intent='ranged_battery',**focus(order['id'],order['units'])))
                if target_time==142 and state['boss']:
                    state['actions'].append(dict(intent='battery_rejoin',**focus(state['boss'],[402,430])))
                if 127<=target_time<=129 and not any(s.get('shield') for s in steps):
                    hero=page.evaluate('()=>ageOfAsh.game.hero?.alive && ageOfAsh.game.hero?.aegisCd<=0')
                    if hero:
                        page.keyboard.press('e')
                        state['shield']=page.evaluate('()=>({id:ageOfAsh.game.hero.id,hp:ageOfAsh.game.hero.hp,shield:ageOfAsh.game.hero.shield})')
                if target_time in late_repairs and not state['bosses'] and target_time>130:
                    groups=page.evaluate("""()=>{const g=ageOfAsh.game,c=g.getTownCenter();
                        const enemies=g.units.filter(e=>e.alive&&e.team==='enemy'&&g.isVisible(e));
                        const available=g.units.filter(u=>u.alive&&u.team==='player'&&u.type==='mangonel'&&!(u.manualAttack&&u.target?.alive));
                        const groups=new Map(), assigned=new Map();
                        for(const u of available){
                          const weight=e=> (e.type==='horse_archer'?5:0)+enemies.filter(p=>Math.hypot(p.x-e.x,p.y-e.y)<1.6).length
                            -Math.max(0,g.distanceTo(u,e)-g.unitRange(u))*2-(assigned.get(e.id)||0)*2-e.hp/100;
                          const e=enemies.slice().sort((a,b)=>weight(b)-weight(a))[0];if(!e)break;
                          assigned.set(e.id,(assigned.get(e.id)||0)+1);
                          if(!groups.has(e.id))groups.set(e.id,[]);groups.get(e.id).push(u.id);
                        }
                        return [...groups];}""")
                    for target,units in groups:
                        state['actions'].append(dict(intent='clear_ranged_groups',**focus(target,units)))
                if target_time not in common_ticks:
                    steps.append(state)
                    continue

                if target_time>=focus_from and state['boss'] and not boss_focused:
                    order=focus(state['boss'],boss_crew)
                    state['actions'].append(dict(intent='boss',**order))
                    boss_focused=bool(order['accepted'])
                    if boss_focused:
                        page.screenshot(path=out/f'{label}-boss-order.png')
                if target_time>=45 and state['mark']:
                    page.keyboard.press('q')
                    state['markSeconds']=page.evaluate('ageOfAsh.game.bossAlive?.marked ?? 0')
                if state['rams'] and not any(unit.get('order') for unit in state['crew'] if unit['alive']):
                    available=[unit['id'] for unit in state['crew'] if unit['alive']]
                    if available:
                        order=focus(state['rams'][0]['id'], available)
                        state['actions'].append(dict(intent='ram',**order))
                        if order['accepted'] and not (out/f'{label}-contact.png').exists():
                            page.screenshot(path=out/f'{label}-contact.png')
                steps.append(state)
            end=page.evaluate("""() => {
              const {game:g,ui}=ageOfAsh;
              for(let i=0;i<15000&&g.phase==='wave';i++)advanceTraced(1/60);
              ui.update(g);
              return {phase:g.phase,clock:g.waveClock,core:trace.core.hp,boss:g.bossAlive?.hp??null,
                waves:g.stats.waves,enemies:g.units.filter(u=>u.alive&&u.team==='enemy').map(u=>[u.id,u.type,u.hp]),
                damage:trace.damage,deaths:trace.deaths,routes:trace.routes,targetChanges:trace.targetChanges,
                replacement:trace.replacement??null};
            }""")
            if end['phase']=='victory':
                print('勝利',end['clock'],end['core'],flush=True)
            if end['phase'] in ['victory','defeat']:
                page.wait_for_function('ageOfAsh.game.endShown',timeout=10000)
            page.screenshot(path=out/f'{label}.png')
            records.append(dict(prepRepair=prep_repair,mode=label,focusFrom=focus_from,initial=initial,stagingPoint=staging_point,staging=staging,reinforcement=reinforcement,investment=investment,replacementOrder=replacement_order,workshopProbes=workshop_probes,steps=steps,end=end,errors=errors))
            print(json.dumps(dict(label=label,phase=end['phase'],wave=end['waves'],clock=end['clock'],core=end['core'],boss=end['boss'],actions=[s['actions'] for s in steps if s['actions']],errors=errors),ensure_ascii=False),flush=True)
            assert not errors
            context.close()
(out/'result.json').write_text(json.dumps(dict(inputSHA256=sha256(raw).hexdigest(), build=json.loads((args.build/"build-metadata.json").read_text())["commit"], chromium=chromium_version, records=records),ensure_ascii=False,indent=2)+'\n')
