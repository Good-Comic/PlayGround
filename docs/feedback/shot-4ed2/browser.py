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
    state=page.evaluate("""()=>{
        const {game:g,ui}=ageOfAsh
        const core=g.getTownCenter()
        const p=g.projectiles.find(p=>p.source?.id===120&&p.target===core)
        window.readEdge=()=>[g.phase,core.hp,p.alive,g.boons.length]
        for(let i=0;i<13;i++)tick(.05)
        if(!p.alive||Math.hypot(p.x-p.tx,p.y-p.ty)>=.24)throw Error('投射物未到命中位置')
        const offer=g.hooks.boons
        let opened
        g.hook('boons',(...args)=>{opened=readEdge();offer(...args)})
        g.waveEndTimer=.025
        tick(.05)
        ui.update(g)
        return [opened,readEdge()]
    }""")
    log(state)
    assert state[0]==state[1]==['boon',3300,True,2]
    page.locator('.boon-card').first.click(timeout=3500)
    waiting=page.evaluate('advance(60); readEdge()')
    log(waiting)
    assert waiting==state[0]
    page.screenshot(path=out/(name+'.png'))
    page.click('#btn-claim',timeout=3500)
    resumed=page.evaluate('tick(.05);readEdge()')
    log(resumed)
    assert resumed==['prep',3297.31,False,3]
    assert not any('錯誤' in e for e in events)
    browser.close()
