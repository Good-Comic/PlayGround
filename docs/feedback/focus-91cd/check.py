"""參數一為網站根目錄。提供第二參數原生存檔時驗收目標死亡，否則由第一波開始。"""
import sys, json, gzip, hashlib, functools, threading
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright

out = Path(__file__).resolve().parent
saved = len(sys.argv)>2
name = 'target' if saved else 'campaign'
events = []
def log(data):
    events.append(data)
    (out/(name+'.json')).write_text(json.dumps(events,ensure_ascii=False,indent=2)+'\n')

handler = functools.partial(SimpleHTTPRequestHandler,directory=sys.argv[1])
with ThreadingHTTPServer(('127.0.0.1',0),handler) as server, sync_playwright() as pw:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1440,'height':900})
    page.on('pageerror',lambda e:log({'錯誤':str(e)}))
    log({'Chromium':browser.version})
    if saved:
        raw=gzip.decompress(Path(sys.argv[2]).read_bytes())
        log({'SHA256':hashlib.sha256(raw).hexdigest()})
        page.add_init_script('localStorage.setItem("riftwatch.run.v1",'+json.dumps(raw.decode())+')')
    page.goto(f'http://127.0.0.1:{server.server_port}/')
    page.select_option('#setup-locale','zh-Hant')
    page.evaluate("""()=>{
        const {game:g,ui,renderer:r}=ageOfAsh;
        window.tick=g.update.bind(g); g.update=()=>{};
        window.advance=n=>{for(let i=0;i<n;i++)tick(1/60);ui.update(g)};
        window.statusNow=()=>({phase:g.phase,wave:g.waveIndex,clock:g.waveClock,hp:g.getTownCenter()?.hp??0,
            hero:g.hero?.id,selected:g.selection.map(u=>u.id),manual:g.hero?.manualAttack,target:g.hero?.target?.id,
            label:document.querySelector('#selection-sub').textContent});
    }""")
    if not saved:
        page.fill('#setup-seed','Riftwatch7DE4')
        log({k:page.input_value('#setup-'+k) for k in ['civ','biome','seed']})
        page.click('#btn-start')
        page.evaluate("""()=>{
            const g=ageOfAsh.game, damage=g.applyDamage.bind(g);
            window.hits=[];
            g.applyDamage=(target,amount,source)=>{
                const hp=target.hp;
                const result=damage(target,amount,source);
                if(g.waveIndex===2 && target.type==='core' && hp>target.hp)
                    hits.push({time:g.waveClock,id:source?.id,type:source?.type,hp,loss:hp-target.hp});
                return result;
            }
        }""")
        for _ in range(180):
            s=page.evaluate('statusNow()')
            if s['wave']==2 and s['phase']=='wave' and 99<s['clock']<101:
                data=page.evaluate('()=>{ageOfAsh.saveCurrentRun();return localStorage.getItem("riftwatch.run.v1")}')
                (out/'wave3.gz').write_bytes(gzip.compress(data.encode(),mtime=0))
            if s['wave']>2: break
            log(s)
            if s['phase'] in ('victory','defeat'): break
            if s['phase']=='boon':
                card=page.locator('.boon-card').first
                log({'選擇':card.inner_text()})
                card.click()
                page.click('#btn-claim')
                assert page.evaluate('statusNow().phase') != 'boon'
            if s['phase']=='wave':
                page.keyboard.press('q')
                page.keyboard.press('e')
            page.evaluate('for(let i=0;i<200;i++)tick(0.05)')
        log({'hits':page.evaluate('hits')})
        page.screenshot(path=out/'wave3.png')
    else:
        page.click('#btn-continue')
        page.keyboard.press('Tab')
        page.evaluate('advance(1)')
        page.keyboard.press('Tab')
        page.evaluate("""()=>{
            const g=ageOfAsh.game;
            window.points=()=>g.units.filter(u=>u.alive).map(u=>{
                const p=g.screenPos(u.x,u.y);
                const x=Math.round(p.x), y=Math.round(p.y-18*g.camera.zoom);
                if(x<10||x>1430||y<160||y>660||g.pickAt(x,y)!==u)return null;
                return {x,y,id:u.id,type:u.type,team:u.team,hp:u.hp};
            }).filter(Boolean);
            window.read=()=>({...statusNow(),orders:g.selection.map(u=>[u.id,u.manualAttack,u.target?.id]),
                visibility:typeof g.isVisible==='function'?g.isVisible(g.hero.target):null});
        }""")
        points=page.evaluate('points()')
        enemies=[u for u in points if u['team']=='enemy']
        ally=next((u for u in points if u['team']=='player' and u['type'] not in ['commander','villager']),None)
        log({'敵人':enemies,'隊友':ally})
        first=max(enemies,key=lambda u:u['hp'])
        second=next(u for u in enemies if u['type']=='militia' and u['hp']>35)
        def order(u):
            u=next(item for item in page.evaluate('points()') if item['id']==u['id'])
            log({'點擊':u})
            page.mouse.click(u['x'],u['y'],button='right')
            page.evaluate('advance(1)')
            data=page.evaluate('read()')
            log(data)
            assert data['target']==u['id'] and data['manual']
        order(first)
        order(second)
        if ally:
            ally=next(item for item in page.evaluate('points()') if item['id']==ally['id'])
            page.keyboard.down('Shift')
            page.mouse.click(ally['x'],ally['y'])
            page.keyboard.up('Shift')
            order(first)
            for i in range(6):
                page.evaluate('advance(1)')
                log(page.evaluate('read()'))
        page.screenshot(path=out/'focus.png')
        assert len(data := events[-1]['orders']) == 2 and all(row[1:] == [True,first['id']] for row in data)
        assert events[-1]['label'] == '指定目標：裂界元帥'
        page.click('[data-command=hold]')
        page.evaluate('advance(1)')
        log(page.evaluate('read()'))
        assert '指定目標' not in events[-1]['label']
    browser.close()
