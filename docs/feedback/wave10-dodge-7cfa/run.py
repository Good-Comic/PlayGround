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

parser = argparse.ArgumentParser(description="第十波預警撤離配對驗證 / Matched Wave 10 boss warning retreat")
parser.add_argument("build", type=Path)
parser.add_argument("archive", type=Path)
parser.add_argument("out", type=Path)
args = parser.parse_args()
out = args.out
out.mkdir(parents=True, exist_ok=True)
raw = gzip.decompress(args.archive.read_bytes())
save = json.loads(raw)
assert save['phase'] == 'boon' and save['waveIndex'] == 8
card_index = save['boonChoices'].index('night_watch')
boss_crew = [133, 162, 161, 140]
ram_crew = [137, 142, 206]
records=[]
with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(args.build.resolve()))) as http:
    Thread(target=http.serve_forever,daemon=True).start()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
        chromium_version=browser.version
        for label,focus_from in [('control',30),('retreat',30)]:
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
              window.trace={core,damage,deaths};
              const apply=g.applyDamage,kill=g.killEntity;
              g.applyDamage=function(target,amount,source,...args){
                const hp=target.hp,shield=target.shield||0;
                apply.call(this,target,amount,source,...args);
                const loss=Math.max(hp,0)-Math.max(target.hp,0), absorbed=shield-(target.shield||0);
                if((loss>0||absorbed>0)&&(target===core||target.type==='ram'||target.typeDef?.boss||target.team==='player'&&target.type==='mangonel'))
                  damage.push({at:this.waveClock,id:target.id,type:target.type,team:target.team,source:source?.id,sourceType:source?.type,orderedTarget:source?.manualAttack?source.target?.id:null,damageKind:args[0]||'direct',loss,absorbed,alive:target.alive});
              };
              g.killEntity=function(target,source,...args){
                const alive=target.alive,result=kill.call(this,target,source,...args);
                if(alive&&!target.alive)deaths.push({at:this.waveClock,id:target.id,type:target.type,team:target.team,source:source?.id});
                return result;
              };
              return {phase:g.phase,clock:g.waveClock,core:core.hp,boon:g.boons.at(-1)?.id, prep:g.prepTimer, wave:g.waveIndex+1};
            }""")
            assert initial['phase']=='prep' and initial['boon']=='night_watch' and initial['wave']==10, initial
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
            def retreat(zone, unit_id):
                selected=select([unit_id])
                p=page.evaluate("""async zone=>{
                  const {game:g,renderer}=ageOfAsh;
                  const {segmentClear}=await import(new URL('js/navigation.js',location.href).href);
                  const units=g.selection, n=units.length;
                  if(!n)return null;
                  const avg=axis=>units.reduce((v,u)=>v+u[axis]/n,0);
                  const cx=avg('x'),cy=avg('y'),cols=Math.ceil(Math.sqrt(n)),rows=Math.ceil(n/cols);
                  const compact=n>1&&units.every(u=>Math.abs(u.x-cx)<Math.sqrt(n)*.8&&Math.abs(u.y-cy)<Math.sqrt(n)*.8);
                  g.focusAt(cx,cy);
                  for(let i=0;i<92;i++)g.updateCamera(1/60);
                  let best=null;
                  for(const radius of [3.6,3.8,4.2,4.6,5,5.4])for(let i=0;i<32;i++){
                    const a=i*Math.PI/16,x=zone.x+radius*Math.cos(a),y=zone.y+radius*Math.sin(a);
                    const pixel=renderer.screen(g,x,y), px=Math.round(pixel.x),py=Math.round(pixel.y);
                    if(document.elementFromPoint(px,py)?.id!=='game'||g.pickAt(px,py))continue;
                    const click=g.worldAt(px,py);
                    let maxExit=0,maxTravel=0,detour=0;
                    for(const [j,u] of units.entries()){
                      const x=click.x+(compact?u.x-cx:(j%cols-(cols-1)/2)*.8);
                      const y=click.y+(compact?u.y-cy:(Math.floor(j/cols)-(rows-1)/2)*.8);
                      const walkable=(px,py)=>g.isWalkable(px,py,u);
                      if(Math.hypot(x-zone.x,y-zone.y)<zone.r+.25||!walkable(x,y)){maxExit=Infinity;break;}
                      if(!segmentClear(walkable,u,{x,y}))detour=5;
                      const travel=Math.hypot(x-u.x,y-u.y);
                      maxTravel=Math.max(maxTravel,travel);
                      for(let k=0;k<=32;k++){
                        const t=k/32;
                        if(Math.hypot(u.x+(x-u.x)*t-zone.x,u.y+(y-u.y)*t-zone.y)>zone.r+.25){
                          maxExit=Math.max(maxExit,travel*t);break;
                        }
                      }
                    }
                    const score=maxExit+maxTravel*.15+detour;
                    if(Number.isFinite(score)&&(!best||score<best.score))best={x:px,y:py,world:click,score};
                  }
                  return best;
                }""",zone)
                if p:page.mouse.click(p['x'],p['y'],button='right')
                accepted=page.evaluate("""() => ageOfAsh.game.selection
                  .filter(u=>u.targetPos?.manualGroundMove&&!u.manualAttack)
                  .map(u=>({id:u.id,destination:u.targetPos}))""") if p else []
                return dict(intent='retreat',unit=unit_id,selected=selected,sent=bool(p),accepted=accepted,destination=p)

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
            steps=[]
            boss_focused=False
            warning=None
            evacuated=False
            resumed=False
            plan=sorted({0,*range(30,46),*range(52,83),*[n/10 for n in range(730,771)],*range(85,130,3),*range(130,201,5),220,240})
            for target_time in plan:
                state=page.evaluate("""([at,crew,bossCrew])=>{
                  const {game:g,ui}=ageOfAsh;
                  for(let i=0;i<3600&&(g.phase==='prep'||g.phase==='wave'&&g.waveClock<at);i++)advance(1/60);
                  ui.update(g);
                  const boss=g.bossAlive, core=g.getTownCenter(), h=g.hero;
                  const nearest=h?.alive&&g.nearestEnemyAt(h.x,h.y,9);
                  const units=g.units.filter(u=>bossCrew.includes(u.id)).map(u=>({id:u.id,x:u.x,y:u.y,hp:u.hp,alive:u.alive,state:u.state}));
                  const zones=g.zones.filter(z=>z.kind==='boss').map(z=>({x:z.x,y:z.y,r:z.r,elapsed:z.elapsed,delay:z.delay,done:z.done,source:z.source?.id}));
                  return {at:g.waveClock,bossCrew:units,zones,phase:g.phase,core:core?.hp,boss:boss?.alive&&g.isVisible(boss)?boss.id:null,
                    mark:h?.alive&&h.markCd<=0&&nearest===boss&&!!boss,
                    bosses:g.units.filter(u=>u.alive&&u.team==='enemy'&&u.typeDef.boss).map(u=>({id:u.id,hp:u.hp,visible:g.isVisible(u)})),
                    crew:g.units.filter(u=>crew.includes(u.id)).map(u=>({id:u.id,x:u.x,y:u.y,alive:u.alive,
                      state:u.state,destination:u.targetPos,order:u.manualAttack?u.target?.id:null})),
                    rams:g.units.filter(u=>u.alive&&u.team==='enemy'&&u.type==='ram'&&g.isVisible(u))
                      .map(r=>({id:r.id,dist:core?g.distanceTo(r,core):Infinity,hp:r.hp})).sort((a,b)=>a.dist-b.dist)};
                }""",[target_time,ram_crew,boss_crew])
                if state['phase']!='wave':break
                state['actions']=[]
                if 73<=target_time<76 and not warning:
                    zone=next((z for z in state['zones'] if not z['done'] and z['delay']-z['elapsed']>1.8),None)
                    if zone:
                        warning=dict(at=state['at'],zone=zone,bossCrew=state['bossCrew'])
                        page.screenshot(path=out/f'{label}-warning-as-played.png')
                        page.evaluate("""z=>{
                          const g=ageOfAsh.game;
                          g.focusAt(z.x,z.y);
                          for(let i=0;i<92;i++)g.updateCamera(1/60);
                        }""",zone)
                        page.screenshot(path=out/f'{label}-warning-centered.png')
                if label=='retreat' and warning:
                    if not evacuated and state['at']>=warning['at']+.20:
                        state['actions'].extend(retreat(warning['zone'], unit_id) for unit_id in boss_crew)
                        evacuated=True
                    if evacuated and not resumed and state['at']>warning['at']+warning['zone']['delay']-warning['zone']['elapsed']+.10 and state['boss']:
                        state['actions'].append(dict(intent='resumeBoss',**focus(state['boss'],boss_crew)))
                        resumed=True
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
              for(let i=0;i<15000&&g.phase==='wave';i++)advance(1/60);
              ui.update(g);
              return {phase:g.phase,clock:g.waveClock,core:trace.core.hp,boss:g.bossAlive?.hp??null,
                waves:g.stats.waves,enemies:g.units.filter(u=>u.alive&&u.team==='enemy').map(u=>[u.id,u.type,u.hp]),
                damage:trace.damage,deaths:trace.deaths};
            }""")
            if end['phase'] in ['victory','defeat']:
                page.wait_for_function('ageOfAsh.game.endShown',timeout=10000)
            page.screenshot(path=out/f'{label}.png')
            records.append(dict(mode=label,focusFrom=focus_from,initial=initial,stagingPoint=staging_point,staging=staging,warning=warning,steps=steps,end=end,errors=errors))
            print(json.dumps(dict(label=label,phase=end['phase'],wave=end['waves'],clock=end['clock'],core=end['core'],boss=end['boss'],actions=[s['actions'] for s in steps if s['actions']],errors=errors),ensure_ascii=False),flush=True)
            assert not errors
            context.close()
(out/'result.json').write_text(json.dumps(dict(inputSHA256=sha256(raw).hexdigest(), build=json.loads((args.build/"build-metadata.json").read_text())["commit"], chromium=chromium_version, records=records),ensure_ascii=False,indent=2)+'\n')
