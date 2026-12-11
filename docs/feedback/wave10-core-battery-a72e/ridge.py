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
assert save['phase'] == 'boon' and save['waveIndex'] == 8
card_index = save['boonChoices'].index('fragment_shells')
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
            assert initial['phase']=='prep' and initial['boon']=='fragment_shells' and initial['wave']==10, initial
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
            towers=[]
            def build_support(placements):
                for builder,kind,sx,sy in placements:
                    if select([builder]) != [builder]:
                        continue
                    command = page.locator(f'[data-command="build:{kind}"]')
                    for _ in range(4):
                        if command.is_visible():
                            break
                        page.locator('[data-command="build:page"]').click()
                    command.click()
                    sites = page.evaluate("""([sx,sy]) => {
                        const {game:g,renderer}=ageOfAsh;
                        g.focusAt(sx,sy);
                        for(let i=0;i<92;i++)g.updateCamera(1/60);
                        const sites=[];
                        for(let x=sx-6;x<=sx+6;x++)for(let y=sy-6;y<=sy+6;y++){
                            const d=Math.hypot(x+1-sx,y+1-sy);
                            if(d>6)continue;
                            const p=renderer.screen(g,x+1,y+1);
                            if(document.elementFromPoint(p.x,p.y)?.id==='game')sites.push({x,y,p,d});
                        }
                        return sites.sort((a,b)=>a.d-b.d);
                    }""",[sx,sy])
                    for site in sites:
                        p = site['p']
                        page.mouse.move(p['x'],p['y'])
                        preview = page.evaluate('ageOfAsh.game.placement')
                        if not preview or not preview['valid'] or (preview['x'],preview['y'])!=(site['x'],site['y']):
                            continue
                        page.mouse.click(p['x'],p['y'])
                        built=page.evaluate('([x,y,k])=>ageOfAsh.game.buildings.find(b=>b.alive&&b.type===k&&b.x===x&&b.y===y)?.id',[site['x'],site['y'],kind])
                        if built:
                            towers.append(dict(id=built,kind=kind,builder=builder,x=site['x'],y=site['y']))
                            break
                    page.keyboard.press('Escape') if page.evaluate('!!ageOfAsh.game.placement') else None

            selected=select(ram_crew)
            if set(selected)!=set(ram_crew):
                for i,uid in enumerate(ram_crew):
                    p=page.evaluate("""id=>{const g=ageOfAsh.game,u=g.units.find(o=>o.id===id);
                        g.focusAt(u.x,u.y);for(let j=0;j<100;j++)g.updateCamera(1/60);
                        const mid=g.screenPos(u.x,u.y),r=document.querySelector('#game').getBoundingClientRect();
                        for(let y=Math.round(mid.y)-65;y<=mid.y+8;y+=2)for(let x=Math.round(mid.x)-48;x<=mid.x+48;x+=2){
                          if(![[0,0],[2,2],[-2,-2],[-2,2],[2,-2]].every(([a,b])=>g.pickAt(x+a,y+b)===u))continue;
                          if(document.elementFromPoint(x+r.left,y+r.top)?.id==='game')return {x:x+r.left,y:y+r.top};
                        }return null;}""",uid)
                    if not p:continue
                    if i:page.keyboard.down('Shift')
                    page.mouse.click(p['x'],p['y'])
                    if i:page.keyboard.up('Shift')
                selected=page.evaluate('ageOfAsh.game.selection.map(u=>u.id)')
            assert set(selected)==set(ram_crew), selected
            p=page.evaluate("""() => {
              const {game:g,renderer}=ageOfAsh;
              const x=20.5,y=30.5;
              g.focusAt(x,y);
              for(let i=0;i<92;i++)g.updateCamera(1/60);
              const unit=g.selection[0];
              const candidates=[];
              for(let wx=20.5;wx>=17.5;wx--)for(let wy=32.5;wy>=27.5;wy--)candidates.push([wx,wy]);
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
            reinforcement['uiStatus']=ui_status
            assert ui_status=='population',ui_status
            support_id=page.evaluate("""()=>ageOfAsh.game.units.find(u=>u.alive&&u.team==='player'&&u.id===159)?.id
              ??ageOfAsh.game.units.find(u=>u.alive&&u.team==='player'&&u.type==='guard')?.id""")
            reinforcement['existingGuard']=support_id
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
            prep_repair=[]
            for _ in range(8):
                phase=page.evaluate("ageOfAsh.game.phase")
                if phase != 'prep' or page.evaluate("ageOfAsh.game.prepTimer")<1.3:break
                prep_repair.append(repair())
                page.evaluate("for(let i=0;i<75;i++)advance(1/60)")
            page.evaluate("""() => {
              const g=ageOfAsh.game, lastTargets=new Map();
              trace.routes=[];
              trace.targetChanges=[];
              const unitInfo=u=>u?{id:u.id,x:u.x,y:u.y,hp:u.hp,alive:u.alive,state:u.state,
                  target:u.target?.id??null,protectedId:u.tacticalOrder?.protectedId??null}:null;
              let ticks=0;
              window.advanceTraced=dt=>{
                const queued=trace.replacement;
                const shop=queued&&g.buildings.find(b=>b.id===queued.shop);
                const pending=shop?.queue[0]?.type==='mangonel';
                const firstNewId=g.nextId;
                advance(dt);
                if(pending&&shop?.alive&&shop.queue.length===0&&queued.unitId===undefined){
                  const spawned=g.units.find(u=>u.id>=firstNewId&&u.team==='player'&&u.type==='mangonel');
                  if(spawned){
                    queued.unitId=spawned.id;
                    queued.completed={at:g.waveClock,id:spawned.id,x:spawned.x,y:spawned.y,
                      state:spawned.state,destination:spawned.targetPos};
                  }
                }
                const guard=g.units.find(u=>u.id===trace.supportId);
                const rams=g.units.filter(u=>u.alive&&u.team==='enemy'&&u.type==='ram');
                const phaseClock=g.phase==='prep'?30-g.prepTimer:g.waveClock;
                for(const u of [guard,g.hero,g.bossAlive,...g.units.filter(u=>[157,159,189].includes(u.id)),...rams]){
                  if(!u?.alive)continue;
                  const target=u.target?.id??null;
                  if(!lastTargets.has(u.id)||lastTargets.get(u.id)!==target){
                    trace.targetChanges.push({phase:g.phase,at:phaseClock,unit:unitInfo(u),targetType:u.target?.type??null});
                    lastTargets.set(u.id,target);
                  }
                }
                if(ticks++%15===0)trace.routes.push({phase:g.phase,at:phaseClock,guard:unitInfo(guard),hero:unitInfo(g.hero),boss:unitInfo(g.bossAlive),screen:g.units.filter(u=>[157,159,189].includes(u.id)).map(unitInfo),rams:rams.map(unitInfo)});
              };
            }""")
            steps=[]
            boss_focused=False
            common_ticks={0,27,*range(30,46),*range(52,83),*range(85,130,3),*range(130,201,5),220,240}
            repair_ticks={n*1.25 for n in range(23,185)}
            late_repairs={28.8+n*1.017 for n in range(390)}
            plan=sorted(common_ticks | set(range(46,52)) | repair_ticks | late_repairs)
            investment=None
            replacement_order=None
            workshop_probes=[]
            relocated=[]
            workshop=109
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
                if target_time==73:
                    live=page.evaluate("ageOfAsh.game.units.filter(u=>u.alive&&u.team==='player'&&u.type==='villager').sort((a,b)=>a.y-b.y).map(u=>u.id)")
                    build_support([(u,'tower',x,y) for u,(x,y) in zip(live,[(20,16),(22,16),(26,16),(18,18),(29,19)])])
                    state['reserveWorkshops']=list(towers)
                if target_time==100 or (not state['bosses'] and target_time>140 and not (out/'postboss-native.json.gz').exists()):
                    tag='hundred' if target_time==100 else 'postboss'
                    snapshot=page.evaluate('JSON.stringify(ageOfAsh.game.snapshot())')
                    (out/f'{tag}-native.json.gz').write_bytes(gzip.compress(snapshot.encode(),mtime=0))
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
                        ? g.buildings.filter(b=>b.type==='workshop'&&b.team==='player'&&b.alive&&b.construction>=1&&!b.queue.length).map(b=>b.id) : [];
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
            if end['phase'] in ['victory','defeat']:
                page.wait_for_function('ageOfAsh.game.endShown',timeout=10000)
            page.screenshot(path=out/f'{label}.png')
            records.append(dict(prepRepair=prep_repair,mode=label,focusFrom=focus_from,initial=initial,stagingPoint=staging_point,staging=staging,reinforcement=reinforcement,investment=investment,replacementOrder=replacement_order,workshopProbes=workshop_probes,steps=steps,end=end,errors=errors))
            print(json.dumps(dict(label=label,phase=end['phase'],wave=end['waves'],clock=end['clock'],core=end['core'],boss=end['boss'],actions=[s['actions'] for s in steps if s['actions']],errors=errors),ensure_ascii=False),flush=True)
            assert not errors
            context.close()
(out/'result.json').write_text(json.dumps(dict(inputSHA256=sha256(raw).hexdigest(), build=json.loads((args.build/"build-metadata.json").read_text())["commit"], chromium=chromium_version, records=records),ensure_ascii=False,indent=2)+'\n')
