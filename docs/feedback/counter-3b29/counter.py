"""重用同一版本測試器的本機伺服器與原生存檔載入。"""
import sys, json, gzip, hashlib, functools, threading
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright

out = Path(__file__).resolve().parent
saved = len(sys.argv)>2
name = sys.argv[3]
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
    page.click('#btn-continue')
    page.evaluate("""()=>{
        const g=ageOfAsh.game, apply=g.applyDamage.bind(g);
        window.damage=[];
        g.applyDamage=(u,n,s)=>{
            const hp=u.hp;
            const ret=apply(u,n,s);
            if((u.id===115||['core','ram'].includes(u.type))&&hp>u.hp)
                damage.push([g.waveClock,s?.id,u.id,u.type,hp-u.hp]);
            return ret;
        };
        window.targets=()=>g.units.filter(u=>u.alive&&
            (u.id===115||u.id===127||u.type==='ram'||u.team==='player'&&u.type==='spearman')).map(u=>{
            const p=g.screenPos(u.x,u.y);
            const x=Math.round(p.x),y=Math.round(p.y-18*g.camera.zoom);
            return {id:u.id,x,y,hit:g.pickAt(x,y)?.id};
        });
    }""")
    log(page.evaluate('targets()'))
    def command(actors,target):
        def click(uid,button):
            point=next(u for u in page.evaluate('targets()') if u['id']==uid)
            assert point['hit']==uid
            page.mouse.click(point['x'],point['y'],button=button)
        click(actors[0],'left')
        if len(actors)>1:
            page.keyboard.down('Shift')
            for uid in actors[1:]:
                click(uid,'left')
            page.keyboard.up('Shift')
        click(target,'right')
        receipt=page.evaluate('ageOfAsh.game.selection.map(u=>[u.id,u.manualAttack,u.target?.id])')
        log(receipt)
        assert receipt==[[uid,True,target] for uid in actors]
    point=next(u for u in page.evaluate('targets()') if u['id']==126)
    page.mouse.click(point['x'],point['y'])
    page.click('[data-command=hold]',timeout=3000)
    held=page.evaluate('ageOfAsh.game.selection.map(u=>[u.id,u.hold])')
    log(held)
    assert held==[[126,True]]
    for i in range(25):
        page.keyboard.press('q')
        page.keyboard.press('e')
        if i==3:
            log(page.evaluate('targets()'))
            command([127],115)
            page.screenshot(path=out/(name+'-order.png'))
        page.evaluate('for(let i=0;i<200 && ageOfAsh.game.phase==="wave";i++)tick(.05)')
        s=page.evaluate('statusNow()')
        s['enemy115']=page.evaluate('ageOfAsh.game.units.find(u=>u.id===115)?.alive??false')
        log(s)
        if s['phase']!='wave':break
    log(page.evaluate('damage'))
    page.screenshot(path=out/(name+'.png'))
    browser.close()
    assert s['phase'] in ('boon','defeat')
