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

parser = argparse.ArgumentParser(description="第十波北側防禦塔配對 / Matched Wave 10 northern tower")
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
        for label,focus_from in [('control',45),('tower',45)]:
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
                if((loss>0||absorbed>0)&&(target===core||target.id===window.towerId||source?.id===window.towerId||target.id===trace.heroId||target.id===trace.supportId||source?.id===trace.supportId||target.type==='ram'||target.typeDef?.boss||target.team==='player'&&target.type==='mangonel'))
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
            page.evaluate('for(let i=0;i<90;i++)advance(1/60)')
            fortification=None
            if label=='tower':
                assert select([328])==[328]
                command=page.locator('[data-command="build:tower"]')
                for _ in range(4):
                    if command.is_visible():break
                    page.locator('[data-command="build:page"]').click()
                assert command.is_visible()
                command.click()
                p=page.evaluate("""() => {
                  const {game:g,renderer}=ageOfAsh;
                  g.focusAt(23,23);
                  for(let i=0;i<92;i++)g.updateCamera(1/60);
                  return renderer.screen(g,23,23);
                }""")
                page.mouse.move(p['x'],p['y'])
                place=page.evaluate("ageOfAsh.game.placement")
                assert place and place['valid'] and (place['x'],place['y'])==(22,22), place
                before=page.evaluate('({...ageOfAsh.game.resources})')
                page.mouse.click(p['x'],p['y'])
                fortification=page.evaluate("""() => {
                    const g=ageOfAsh.game,b=g.buildings.find(b=>b.alive&&b.type==='tower'&&b.x===22&&b.y===22);
                    if(!b)return null;
                    window.towerId=b.id;
                    return {placementAccepted:true, id:b.id,x:b.x,y:b.y,prep:g.prepTimer,resources:{...g.resources}};
                }""")
                assert fortification
                fortification['before']=before
                page.screenshot(path=out/'tower-placed.png')
            page.evaluate("""() => {
              const g=ageOfAsh.game, lastTargets=new Map();
              trace.routes=[];
              trace.targetChanges=[];
              const unitInfo=u=>u?{id:u.id,x:u.x,y:u.y,hp:u.hp,alive:u.alive,state:u.state,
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
                if(ticks++%15===0)trace.routes.push({phase:g.phase,at:phaseClock,guard:unitInfo(guard),hero:unitInfo(g.hero),boss:unitInfo(g.bossAlive),tower:g.buildings.filter(b=>b.id===window.towerId).map(b=>({alive:b.alive,hp:b.hp,construction:b.construction}))[0],rams:rams.map(unitInfo)});
              };
            }""")
            steps=[]
            boss_focused=False
            plan=sorted({0,*range(30,46),*range(52,83),*range(85,130,3),*range(130,201,5),220,240})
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
            records.append(dict(mode=label,focusFrom=focus_from,initial=initial,stagingPoint=staging_point,staging=staging,reinforcement=reinforcement,fortification=fortification,steps=steps,end=end,errors=errors))
            print(json.dumps(dict(label=label,phase=end['phase'],wave=end['waves'],clock=end['clock'],core=end['core'],boss=end['boss'],actions=[s['actions'] for s in steps if s['actions']],errors=errors),ensure_ascii=False),flush=True)
            assert not errors
            context.close()
assert records[0]['initial']==records[1]['initial']
for field in ('guardOrder',):
    assert records[0]['reinforcement'][field]==records[1]['reinforcement'][field], field
assert records[1]['fortification']['placementAccepted']
(out/'result.json').write_text(json.dumps(dict(inputSHA256=sha256(raw).hexdigest(), build=json.loads((args.build/"build-metadata.json").read_text())["commit"], chromium=chromium_version, records=records),ensure_ascii=False,indent=2)+'\n')
