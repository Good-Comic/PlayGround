"""以實際滑鼠鍵盤測試第十波。Wave 10 split-defense Chromium test."""
import gzip
import hashlib
import json
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

site, archive, out = map(Path, sys.argv[1:4])
variant = sys.argv[4]
assert variant in ('single', 'reserve', 'parallel')
repair_interval = int(sys.argv[5]) if len(sys.argv) > 5 else 1
assert repair_interval >= 1
build_tick = int(sys.argv[6]) if len(sys.argv) > 6 else 118
raw = gzip.decompress(archive.read_bytes()).decode()
save = json.loads(raw)
name = save['phase']
actions = []
errors = []
with ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory=str(site))) as server:
    Thread(target=server.serve_forever, daemon=True).start()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
        page = browser.new_page(viewport={'width':1440,'height':900})
        page.add_init_script('localStorage.setItem("riftwatch.run.v1",'+json.dumps(raw)+')')
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(f'http://127.0.0.1:{server.server_port}/')
        page.wait_for_function('!!window.ageOfAsh')
        page.select_option('#setup-locale','zh-Hant')
        page.evaluate('()=>{const g=ageOfAsh.game;window.advance=g.update.bind(g);g.update=()=>{}}')
        page.click('#btn-continue')
        if name=='boon':
            page.locator('.boon-card').nth(save['boonChoices'].index('fragment_shells')).click()
            page.click('#btn-claim')
        page.evaluate("""()=>{const g=ageOfAsh.game;window.core=g.getTownCenter();window.hits=[];window.gunDamage=[];
            const apply=g.applyDamage;g.applyDamage=function(t,n,s,...args){const hp=t.hp, shield=t.shield;
            const result=apply.call(this,t,n,s,...args);if(g.waveClock>=175 && (t.type==='mangonel'||t.hero) && t.team==='player'){
                const from=new Error().stack.split('\\n').slice(2,4).map(line=>line.trim().split(' (')[0]);
                gunDamage.push({time:g.waveClock,id:t.id,type:t.type,hp,after:t.hp,shield,afterShield:t.shield,source:s?.id,attacker:s?.type,from,alive:t.alive});
            }if(t.hp<hp&&(t===core||t.typeDef?.boss||t.type==='ram'||t.type==='horse_archer'))
            hits.push([g.waveClock,t.id,t.type,s?.id,s?.type,Math.min(hp,hp-t.hp)]);return result;};}""")

        def point(uid):
            return page.evaluate("""id=>{const g=ageOfAsh.game,u=[...g.units,...g.buildings].find(e=>e.id===id&&e.alive);
                if(!u)return null; const wx=u.x+(u.w||0)/2,wy=u.y+(u.h||0)/2;
                g.focusAt(wx,wy);for(let i=0;i<92;i++)g.updateCamera(1/60);
                const c=g.screenPos(wx,wy),r=document.querySelector('#game').getBoundingClientRect();
                for(const dy of (u.w?[-60,-40,-80,-25,0]:[-18,-22,-14,-26,-8]))
                for(const dx of [0,4,-4,8,-8,16,-16,32,-32]){
                    const x=Math.round(c.x+dx),y=Math.round(c.y+dy);
                    if(g.pickAt(x,y)===u&&document.elementFromPoint(x+r.left,y+r.top)?.id==='game')return [x+r.left,y+r.top];
                }return null;}""",uid)

        def select(ids):
            selected=[]
            for uid in ids:
                p=point(uid)
                if not p:continue
                if selected:page.keyboard.down('Shift')
                page.mouse.click(*p)
                if selected:page.keyboard.up('Shift')
                selected=page.evaluate('ageOfAsh.game.selection.map(u=>u.id)')
            return selected

        def order(ids,target):
            if not ids or not target:return
            selected=select(ids)
            p=point(target)
            if selected and p:
                page.mouse.click(*p,button='right')
                accepted=page.evaluate('id=>ageOfAsh.game.selection.filter(u=>u.manualAttack&&u.target?.id===id).map(u=>u.id)',target)
                actions.append([t,'focus',target,selected,accepted])

        # 在東南側增設一座工坊，保留原本的兩座工坊與砲隊命令。
        def workshop(worker, xs, ys):
            assert select([worker]) == [worker]
            for _ in range(4):
                if page.locator('[data-command="build:workshop"]').is_visible(): break
                page.click('[data-command="build:page"]')
            page.click('[data-command="build:workshop"]')
            existing = page.evaluate("ageOfAsh.game.buildings.filter(b=>b.type==='workshop').map(b=>b.id)")
            built = None
            for wx, wy in [(x+.5,y+.5) for x in xs for y in ys]:
                point_on_map=page.evaluate('''([x,y])=>{const g=ageOfAsh.game;g.focusAt(x,y);
                    for(let i=0;i<92;i++)g.updateCamera(1/60);
                    const p=g.screenPos(x,y),r=document.querySelector('#game').getBoundingClientRect();return [p.x+r.left,p.y+r.top]}''',[wx,wy])
                page.mouse.move(*point_on_map)
                if page.evaluate("ageOfAsh.game.placement?.valid"):
                    page.mouse.click(*point_on_map)
                    built=page.evaluate("ageOfAsh.game.buildings.filter(b=>b.type==='workshop').at(-1).id")
                    if built not in existing: break
            assert built and built not in existing
            actions.append([page.evaluate('ageOfAsh.game.waveClock'),'new_workshop',built,wx,wy])
        if name == 'wave':
            workshop(113, (27,25,28,24,29,26,23), (33,35,32,34,31,36))
        if name == 'wave' and variant == 'parallel':
            workshop(371, (15,16,14,17,13,18,12), (28,26,30,25,29,27,31))
        sw=[137,142,206]
        if name=='boon' and select(sw):
            spot=page.evaluate("""()=>{const g=ageOfAsh.game;g.focusAt(20.5,32.5);
                for(let i=0;i<92;i++)g.updateCamera(1/60);
                const p=g.screenPos(20.5,32.5);return !g.pickAt(p.x,p.y)?[p.x,p.y]:null}""")
            if spot:page.mouse.click(*spot,button='right')
            actions.append(['prep','staging',spot])
        start=0 if name=='boon' else int(save['waveClock'])
        reserve_ids=[402,430] if name=='wave' else []
        relief_id = None
        for t in range(start,361):
            state=page.evaluate("""at=>{const g=ageOfAsh.game;
                for(let i=0;i<3000&&(g.phase==='prep'||g.phase==='wave'&&g.waveClock<at);i++)advance(1/60);
                ageOfAsh.ui.update(g);
                const enemies=g.units.filter(u=>u.alive&&u.team==='enemy');
                const gun=g.units.filter(u=>u.alive&&u.team==='player'&&u.type==='mangonel');
                const riders=enemies.filter(e=>e.type==='horse_archer');
                const density=e=>riders.filter(o=>Math.hypot(o.x-e.x,o.y-e.y)<=1.5).length;
                return {phase:g.phase,core:core.hp,boss:g.bossAlive?.id,
                western:gun.filter(u=>u.id>370).sort((a,b)=>a.x-b.x||a.id-b.id).map(u=>u.id),
                guns:gun.map(u=>[u.id,u.manualAttack&&u.target?.alive?u.target.id:null]),
                ram:enemies.filter(e=>e.type==='ram').sort((a,b)=>g.distanceTo(a,core)-g.distanceTo(b,core))[0]?.id,
                riders:riders.sort((a,b)=>density(b)-density(a)||a.hp-b.hp).map(e=>e.id),
                other:enemies[0]?.id,shops:g.buildings.filter(b=>b.alive&&b.type==='workshop'&&!b.queue.length).map(b=>b.id),
                mark:g.hero?.alive&&g.hero.markCd<=0&&g.bossAlive&&g.nearestEnemyAt(g.hero.x,g.hero.y,9)===g.bossAlive};}""",t)
            if state['phase']!='wave':break
            if variant=='reserve':
                state['shops']=page.evaluate("ageOfAsh.game.buildings.filter(b=>b.alive&&b.type==='workshop'&&b.construction>=1&&b.queue.length<2).map(b=>b.id)")
            if t>=175:
                actions.append([t,'position',page.evaluate("""()=>{const g=ageOfAsh.game,h=g.hero;return {
                    hero:h&&[h.id,h.alive,h.hp,h.x,h.y,h.aegisCd],guns:g.units.filter(u=>u.alive&&u.team==='player'&&u.type==='mangonel').map(u=>[u.id,u.x,u.y,u.hp]),
                    zones:g.zones?.map(z=>[z.x,z.y,z.r])}}""")])
            if t % 5 == 0:
                actions.append([t,'observation',page.evaluate('''()=>{const g=ageOfAsh.game;return {
                    shops:g.buildings.filter(b=>b.type==='workshop').map(b=>[b.id,b.alive,b.hp,b.construction,b.queue.map(q=>q.type)]),
                    guns:g.units.filter(u=>u.type==='mangonel'&&u.alive).map(u=>[u.id,u.hp,u.target?.id]),
                    wood:g.resources.wood,gold:g.resources.gold,pop:g.population,cap:g.popCap}}''')])
            if name == 'boon' and t == build_tick and variant == 'parallel':
                used = []
                for wx, wy, xs, ys in [(27,33,(27,25,28,24,29,26,23),(33,35,32,34,31,36)),
                                       (15,28,(15,16,14,17,13,18,12),(28,26,30,25,29,27,31))]:
                    workers=page.evaluate('''([x,y])=>ageOfAsh.game.units.filter(u=>u.alive&&u.team==='player'&&u.type==='villager')
                      .sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y)).map(u=>u.id)''',[wx,wy])
                    worker=next((u for u in workers if u not in used and point(u)),None)
                    actions.append([t,'worker_selection',wx,wy,workers,worker])
                    if worker is not None:
                        workshop(worker,xs,ys)
                        used.append(worker)
            units=dict(state['guns'])
            riders=state['riders']
            if name=='boon' and 118<=t<142:
                reserve_ids=[u for u in reserve_ids if u in units]
                reserve_ids=(reserve_ids+[u for u in state['western'] if u not in reserve_ids])[:2]
                actions.append([t,'reserve',reserve_ids])
            special=[u for u in reserve_ids if u in units] if 118<=t<142 else []
            if riders:order([u for u in special if units[u] not in riders],riders[0])
            interceptors = sw
            if 62 <= t < 94 and state.get('boss'):
                interceptors = [uid for uid in sw if uid != 137]
                if 137 in units and units[137] != state['boss']:
                    order([137], state['boss'])
            elif t == 94 and state.get('ram') and 137 in units:
                order([137], state['ram'])
            if state.get('ram'):
                order([u for u in interceptors if u in units and not units[u]],state['ram'])
            if 'relief' in sys.argv[7:] and t >= 94:
                # 第一次轉回衝車時，由距離該車最近的一輛增援砲協防。
                relief = page.evaluate('''id=>{const g=ageOfAsh.game,ram=g.units.find(u=>u.alive&&u.id===397&&u.type==='ram');
                    if(!ram)return null;
                    const gun=g.units.filter(u=>u.alive&&u.team==='player'&&u.type==='mangonel'&&(id?u.id===id:u.id>=424))
                        .sort((a,b)=>g.distanceTo(a,ram)-g.distanceTo(b,ram))[0];return gun?.id??null;}''',relief_id)
                if relief:
                    relief_id = relief
                    special = [*special, relief]
                    if units.get(relief) != 397:
                        order([relief],397)
            if t>=45 and state.get('boss'):
                order([u for u,v in units.items() if u not in special and (u not in sw or (t>=130 and not state.get('ram'))) and not v],state['boss'])
            elif t>120 and not state.get('boss'):
                order([u for u,v in units.items() if not v],riders[0] if riders else state.get('other'))
            if state['mark'] and t>=45:page.keyboard.press('q')
            if t==127:page.keyboard.press('e')
            escort = 'escort' in sys.argv[7:]
            if escort and t == 194:
                page.keyboard.press('Tab')
                page.keyboard.down('s')
                actions.append([t,'direct_retreat',page.evaluate('ageOfAsh.game.heroControl')])
            if escort and t == 196:
                page.keyboard.up('s')
                page.keyboard.press('Tab')
                uid=page.evaluate('ageOfAsh.game.hero.id')
                if select([uid]) == [uid]:
                    page.click('[data-command="hold"]')
                    actions.append([t,'hold_hero',uid,page.evaluate('ageOfAsh.game.hero.hold')])
            rendezvous = 'rendezvous' in sys.argv[7:]
            if rendezvous and t == 198:
                uid=page.evaluate('ageOfAsh.game.hero.id')
                if select([uid]) == [uid]:
                    spot=page.evaluate('''()=>{const g=ageOfAsh.game;
                        for(const [x,y] of [[28.5,32.5],[29.5,31.5],[28.5,34.5],[30.5,33.5]]){
                            g.focusAt(x,y);for(let i=0;i<92;i++)g.updateCamera(1/60);
                            const p=g.screenPos(x,y),r=document.querySelector('#game').getBoundingClientRect();
                            if(g.isWalkable(x,y,g.hero)&&!g.pickAt(p.x,p.y)&&document.elementFromPoint(p.x+r.left,p.y+r.top)?.id==='game')return [p.x+r.left,p.y+r.top,x,y]
                        }return null;}''')
                    if spot:
                        page.mouse.click(*spot[:2],button='right')
                        actions.append([t,'retreat',spot[2:],page.evaluate('ageOfAsh.game.hero.targetPos')])
            if rendezvous and t == 204:
                uid=page.evaluate('ageOfAsh.game.hero.id')
                if select([uid]) == [uid]:
                    page.click('[data-command="hold"]')
                    actions.append([t,'hold_hero',uid,page.evaluate('ageOfAsh.game.hero.hold')])
            guard = 'guard' in sys.argv[7:]
            if guard and t == 194:
                uid = page.evaluate('ageOfAsh.game.hero.id')
                if select([uid]) == [uid]:
                    page.click('[data-command="hold"]')
                    actions.append([t,'hold_hero',uid,page.evaluate('ageOfAsh.game.hero.hold')])
            if 'shield' in sys.argv[7:] and t >= (223 if guard or rendezvous or escort else 215):
                covered=page.evaluate('''()=>{const g=ageOfAsh.game,h=g.hero;
                    return h?.alive&&h.aegisCd<=0?g.units.filter(u=>u.alive&&u.type==='mangonel'&&u.team==='player'&&
                        Math.hypot(u.x-h.x,u.y-h.y)<=5).map(u=>u.id):[]}''')
                if rendezvous or escort:
                    exposed=page.evaluate('''()=>{const g=ageOfAsh.game,b=g.bossAlive;
                        return g.units.filter(u=>u.alive&&u.type==='mangonel'&&
                            (b?.target===u||g.zones.some(z=>z.kind==='boss'&&!z.done&&Math.hypot(z.x-u.x,z.y-u.y)<=z.r))).map(u=>u.id)}''')
                    covered=[uid for uid in covered if uid in exposed]
                if guard:
                    # 等待面臨普通攻擊或範圍預警的增援進入五格。
                    covered=[uid for uid in covered if uid in (460,461)]
                if covered:
                    page.keyboard.press('e')
                    actions.append([t,'late_shield',covered,page.evaluate('ageOfAsh.game.hero.aegisCd')])
                    if (guard or rendezvous or escort) and state['boss']:
                        order([page.evaluate('ageOfAsh.game.hero.id')],state['boss'])
            if t>=46 and t%3==0:
                for shop in state['shops']:
                    if select([shop])!=[shop]:continue
                    btn=page.locator('[data-command="train:mangonel"]')
                    if btn.is_visible() and btn.is_enabled() and (variant!='reserve' or page.evaluate('ageOfAsh.game.resources.wood >= 190')):
                        btn.click()
                        actions.append([t,'queue',shop,page.evaluate('ageOfAsh.game.selection[0].queue.length')])
            if t % repair_interval == 0 and state['core']<3550 and select([1])==[1]:
                btn=page.locator('[data-command="repair"]')
                if btn.is_visible() and btn.is_enabled():
                    btn.click()
                    actions.append([t,'repair',page.evaluate('core.hp')-state['core']])
        end=page.evaluate("""()=>{const g=ageOfAsh.game;return {phase:g.phase,clock:g.waveClock,core:core.hp,
            boss:g.bossAlive?.hp,waves:g.stats.waves,remaining:g.units.filter(u=>u.alive&&u.team==='enemy').length,hits,gunDamage}}""")
        if end['phase'] in ('victory','defeat'):page.locator('#end-overlay').wait_for(state='visible')
        page.screenshot(path=out/(name+'.png'))
        result=dict(chromium=browser.version,inputSha=hashlib.sha256(raw.encode()).hexdigest(),actions=actions,end=end,errors=errors)
        (out/(name+'.json.gz')).write_bytes(gzip.compress(json.dumps(result).encode(),mtime=0))
        print(name,end['phase'],end['clock'],end['core'],end.get('boss'),errors)
        browser.close()
