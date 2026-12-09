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

parser = argparse.ArgumentParser(description="第十波堅守撤離 / Matched Wave 10 hold-stance exit")
parser.add_argument("build", type=Path)
parser.add_argument("archive", type=Path)
parser.add_argument("out", type=Path)
args = parser.parse_args()
out = args.out
out.mkdir(parents=True, exist_ok=True)
raw = gzip.decompress(args.archive.read_bytes())
save = json.loads(raw)
assert save['phase'] == 'boon' and save['waveIndex'] == 8
card_index = save['boonChoices'].index('rescue_writ')
boss_crew = [133, 162, 161, 140]
ram_crew = [137, 142, 206]
records=[]
with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(args.build.resolve()))) as http:
    Thread(target=http.serve_forever,daemon=True).start()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
        chromium_version=browser.version
        for label,focus_from in [('move-only',45),('hold-move',45)]:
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
            page.locator('.boon-card').nth(card_index).click()
            page.click('#btn-claim')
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
            assert initial['phase']=='prep' and initial['boon']=='rescue_writ' and initial['wave']==10, initial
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
            selected=select(ram_crew)
            assert set(selected)==set(ram_crew), selected
            p=page.evaluate("""() => {
              const {game:g,renderer}=ageOfAsh;
              const x=16.5,y=29.5;
              g.focusAt(x,y);
              for(let i=0;i<92;i++)g.updateCamera(1/60);
              const unit=g.selection[0];
              const candidates=[[x,y],[15.5,29.5],[17.5,27.5],[16.5,28.5],[15.5,30.5],[15.5,31.5]];
              for(const [wx,wy] of candidates){
                const screen=renderer.screen(g,wx,wy);
                const px=Math.round(screen.x),py=Math.round(screen.y);
                if(document.elementFromPoint(px,py)?.id==='game'&&!g.pickAt(px,py)
                    &&[[0,0],[-.4,-.4],[.4,-.4],[-.4,.4]].every(([dx,dy])=>g.isWalkable(wx+dx,wy+dy,unit)))
                  return {x:px,y:py,world:{x:wx,y:wy}};
              }
              throw Error('找不到可點選的集結空地 / no valid staging ground');
            }""")
            page.mouse.click(p['x'],p['y'],button='right')
            staging_point=p['world']
            staging=page.evaluate("""() => ageOfAsh.game.selection.map(u=>({id:u.id,destination:u.targetPos}))""")
            assert all(u['destination'] and u['destination'].get('manualGroundMove') for u in staging), staging
            page.screenshot(path=out/f'{label}-prep.png')
            reinforcement = dict(intent='以一名護衛支援城心', commandSent=False, commandAccepted=False)
            assert select([2])==[2]
            training = page.locator('[data-command="train:guard"]')
            training.wait_for()
            ui_status=training.get_attribute('data-training-status')
            assert ui_status=='ready', ui_status
            before=page.evaluate("""() => {
              const g=ageOfAsh.game;
              return {resources:{...g.resources},time:g.time,ids:g.units.map(u=>u.id),pop:g.militaryPopulation,
                queued:g.queuedPopulation(false),cap:g.militaryPopCap};
            }""")
            training.click()
            paid=page.evaluate("""() => {
              const g=ageOfAsh.game;
              return {resources:{...g.resources},order:g.buildings.find(b=>b.id===2).queue.at(-1),
                time:g.time,pop:g.militaryPopulation,queued:g.queuedPopulation(false),prep:g.prepTimer};
            }""")
            reinforcement.update(commandSent=True,commandAccepted=bool(paid['order'] and paid['order']['type']=='guard'),
                                 before=before,paid=paid,uiStatus=ui_status)
            assert reinforcement['commandAccepted'], paid
            page.screenshot(path=out/f'{label}-queued.png')
            completion=page.evaluate("""known=>{
              const {game:g,ui}=ageOfAsh;
              while(g.phase==='prep'){
                const u=g.units.find(u=>u.alive&&u.team==='player'&&u.type==='guard'&&!known.includes(u.id));
                if(u){ui.update(g);return {id:u.id,x:u.x,y:u.y,time:g.time,prep:g.prepTimer,
                  population:g.militaryPopulation,queued:g.queuedPopulation(false)};}
                advance(1/60);
              }
              return null;
            }""",before['ids'])
            reinforcement['completion']=completion
            assert completion, '護衛未在備戰結束前完成'
            support_id=completion['id']
            page.evaluate('id=>trace.supportId=id',support_id)
            assert select([support_id])==[support_id]
            core_point=point(1)
            page.locator('[data-order-mode="guard"]').click()
            assert core_point, '找不到可點選的城心'
            page.mouse.click(core_point['x'],core_point['y'])
            reinforcement['guardCommandSent']=True
            order=page.evaluate('ageOfAsh.game.selection[0]?.tacticalOrder')
            reinforcement['guardOrder']=order
            assert order and order['type']=='guard' and order['protectedId']==1, order
            page.screenshot(path=out/f'{label}-assigned.png')
            page.evaluate("""() => {
              const g=ageOfAsh.game, lastTargets=new Map();
              trace.routes=[];
              trace.targetChanges=[];
              const unitInfo=u=>u?{id:u.id,x:u.x,y:u.y,hp:u.hp,alive:u.alive,state:u.state,stance:u.stance,hold:u.hold,
                  target:u.target?.id??null,protectedId:u.tacticalOrder?.protectedId??null}:null;
              let ticks=0;
              window.advanceTraced=dt=>{
                advance(dt);
                const guard=g.units.find(u=>u.id===trace.supportId);
                const rams=g.units.filter(u=>u.alive&&u.team==='enemy'&&u.type==='ram');
                const phaseClock=g.phase==='prep'?30-g.prepTimer:g.waveClock;
                for(const u of [guard,g.hero,g.bossAlive,...rams]){
                  if(!u?.alive)continue;
                  const target=u.target?.id??null;
                  if(!lastTargets.has(u.id)||lastTargets.get(u.id)!==target){
                    trace.targetChanges.push({phase:g.phase,at:phaseClock,unit:unitInfo(u),targetType:u.target?.type??null});
                    lastTargets.set(u.id,target);
                  }
                }
                if(ticks++%15===0)trace.routes.push({phase:g.phase,at:phaseClock,guard:unitInfo(guard),hero:unitInfo(g.hero),boss:unitInfo(g.bossAlive),rams:rams.map(unitInfo)});
              };
            }""")
            steps=[]
            boss_focused=False
            warning=None
            selected_for_exit=None
            exit_order=None
            hold_order=None
            plan=sorted({0,*range(30,46),*[n/10 for n in range(425,461)],*range(52,83),*range(85,130,3),*range(130,201,5),220,240})
            for target_time in plan:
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
                if 42.5<=target_time<=46:
                    if warning is None:
                        warning=page.evaluate("""() => {
                          const {game:g,renderer}=ageOfAsh,h=g.hero;
                          const z=g.zones.find(z=>z.kind==='boss'&&!z.done&&h?.alive&&Math.hypot(h.x-z.x,h.y-z.y)<z.r);
                          if(!z)return null;
                          const p=renderer.screen(g,z.x,z.y);
                          if(document.elementFromPoint(p.x,p.y)?.id!=='game')return null;
                          return {at:g.waveClock,x:z.x,y:z.y,r:z.r,remaining:z.delay-z.elapsed,
                            hero:{id:h.id,x:h.x,y:h.y,hp:h.hp}};
                        }""")
                        if warning:
                            page.screenshot(path=out/f'{label}-warning.png')
                    if warning and not selected_for_exit and state['at']>=warning['at']+.35:
                        assert select([warning['hero']['id']])==[warning['hero']['id']]
                        selected_for_exit=state['at']
                    elif label=='hold-move' and selected_for_exit and hold_order is None and state['at']>=selected_for_exit+.15:
                        button=page.locator('[data-command="hold"]')
                        assert button.is_visible() and button.is_enabled()
                        button.click()
                        posture=page.evaluate('() => ({stance:ageOfAsh.game.hero.stance,state:ageOfAsh.game.hero.state})')
                        hold_order=dict(at=state['at'],sent=True,accepted=posture['stance']=='hold',readback=posture)
                        assert hold_order['accepted'],hold_order
                    elif selected_for_exit and exit_order is None and state['at']>=selected_for_exit+.35:
                        p=page.evaluate("""async z=>{
                          const {game:g,renderer}=ageOfAsh,h=g.hero;
                          const {segmentClear}=await import(new URL('js/navigation.js',location.href));
                          if(!h?.alive||g.selection[0]!==h)return null;
                          const walkable=(x,y)=>g.isWalkable(x,y,h);
                          let best=null;
                          for(const radius of [3.65,4.0,4.5])for(let i=0;i<32;i++){
                            const a=i*Math.PI/16;
                            const pixel=renderer.screen(g,z.x+radius*Math.cos(a),z.y+radius*Math.sin(a));
                            const x=Math.round(pixel.x),y=Math.round(pixel.y);
                            if(document.elementFromPoint(x,y)?.id!=='game'||g.pickAt(x,y))continue;
                            const world=g.worldAt(x,y);
                            if(Math.hypot(world.x-z.x,world.y-z.y)<z.r+.25||!segmentClear(walkable,h,world))continue;
                            const distance=Math.hypot(world.x-h.x,world.y-h.y);
                            if(!best||distance<best.distance)best={x,y,world,distance};
                          }
                          return best;
                        }""",warning)
                        if p:
                            page.mouse.click(p['x'],p['y'],button='right')
                        received=page.evaluate("""() => {
                          const h=ageOfAsh.game.hero;
                          return {position:{x:h.x,y:h.y},destination:h.targetPos,state:h.state,stance:h.stance};
                        }""")
                        destination=received.get('destination')
                        exit_order=dict(at=state['at'],selectedAt=selected_for_exit,point=p,sent=bool(p),
                                        accepted=bool(p and destination and destination.get('manualGroundMove')),readback=received)
                        page.screenshot(path=out/f'{label}-order.png')
                    if target_time not in (43,44,45):
                        continue
                state['actions']=[]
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
                if target_time in [60,80,100] and state['core'] and state['core']<3300:
                    state['repair']=repair()
                steps.append(state)
            end=page.evaluate("""() => {
              const {game:g,ui}=ageOfAsh;
              for(let i=0;i<15000&&g.phase==='wave';i++)advanceTraced(1/60);
              ui.update(g);
              return {phase:g.phase,clock:g.waveClock,core:trace.core.hp,boss:g.bossAlive?.hp??null,
                waves:g.stats.waves,enemies:g.units.filter(u=>u.alive&&u.team==='enemy').map(u=>[u.id,u.type,u.hp]),
                damage:trace.damage,deaths:trace.deaths,routes:trace.routes,targetChanges:trace.targetChanges};
            }""")
            if end['phase'] in ['victory','defeat']:
                page.wait_for_function('ageOfAsh.game.endShown',timeout=10000)
            page.screenshot(path=out/f'{label}.png')
            records.append(dict(mode=label,focusFrom=focus_from,initial=initial,stagingPoint=staging_point,staging=staging,reinforcement=reinforcement,warning=warning,holdOrder=hold_order,exitOrder=exit_order,steps=steps,end=end,errors=errors))
            print(json.dumps(dict(label=label,phase=end['phase'],wave=end['waves'],clock=end['clock'],core=end['core'],boss=end['boss'],actions=[s['actions'] for s in steps if s['actions']],errors=errors),ensure_ascii=False),flush=True)
            assert not errors
            context.close()
assert records[0]['initial']==records[1]['initial']
for field in ('before','paid','completion','guardOrder'):
    assert records[0]['reinforcement'][field]==records[1]['reinforcement'][field], field
assert records[0]['warning']==records[1]['warning'] and records[0]['warning']
(out/'result.json').write_text(json.dumps(dict(inputSHA256=sha256(raw).hexdigest(), build=json.loads((args.build/"build-metadata.json").read_text())["commit"], chromium=chromium_version, records=records),ensure_ascii=False,indent=2)+'\n')
