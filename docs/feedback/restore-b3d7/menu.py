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
    if name == 'boss':
        page.evaluate('advance(72)')
        state = "ageOfAsh.game.zones.map(z=>[z.kind,z.source?.id,z.elapsed,z.delay,z.done])"
        before = page.evaluate(state)
        assert before and before[0][0]=='boss'
        log(before)
        assert page.evaluate('ageOfAsh.saveCurrentRun()')
        saved_run = page.evaluate('localStorage.getItem("riftwatch.run.v1")')
        page = browser.new_page(viewport={'width':1440,'height':900})
        page.add_init_script('localStorage.setItem("riftwatch.run.v1",'+json.dumps(saved_run)+')')
        page.goto(f'http://127.0.0.1:{server.server_port}/')
        page.select_option('#setup-locale','zh-Hant')
        page.evaluate('()=>{const g=ageOfAsh.game; window.step=g.update.bind(g); g.update=()=>{}}')
        page.click('#btn-continue')
        log(page.evaluate(state))
        assert events[-1]==before
        page.screenshot(path=out/'boss.png')
        page.evaluate('for(let i=0;i<120;i++)step(1/60)')
        log(page.evaluate(state))
        assert events[-1][0][-1]
    else:
        page.evaluate("""()=>{
            const g=ageOfAsh.game, apply=g.applyDamage.bind(g);
            window.damage=[];
            g.applyDamage=(u,n,s)=>{
                const hp=u.hp;
                const ret=apply(u,n,s);
                if(['core','ram'].includes(u.type)&&hp>u.hp)
                    damage.push([g.waveClock,s?.id,u.id,u.type,hp-u.hp]);
                return ret;
            };
            window.targets=()=>g.units.filter(u=>u.alive&&
                (u.type==='ram'||u.team==='player'&&u.type==='spearman')).map(u=>{
                const p=g.screenPos(u.x,u.y);
                const x=Math.round(p.x),y=Math.round(p.y-18*g.camera.zoom);
                return {id:u.id,x,y,hit:g.pickAt(x,y)?.id};
            });
        }""")
        log(page.evaluate('targets()'))
        for i in range(3):
            page.keyboard.press('q')
            page.keyboard.press('e')
            page.evaluate('for(let i=0;i<200;i++)tick(.05)')
            s=page.evaluate('statusNow()')
            log(s)
            if s['phase']!='wave':break
        log(page.evaluate('damage'))
    browser.close()
