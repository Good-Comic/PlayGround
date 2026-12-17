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
    opened=page.evaluate("""()=>{
        const {game:g,ui}=ageOfAsh, core=g.getTownCenter(), source=g.units.find(u=>u.id===120)
        source.eventFlags=['fire']
        g.applyDamage(core,1,source)
        const fire=g.zones.find(z=>z.kind==='fire')
        g.spawnEventZone({eventZone:{gate:0,radius:2,kind:'smoke'}})
        const smoke=g.zones.find(z=>z.kind==='smoke')
        smoke.elapsed=smoke.duration-.45
        window.readZone=()=>[g.phase,fire.elapsed,fire.done,g.zones.includes(smoke),source.eventFireCd,core.hp]
        for(let i=0;i<26;i++)tick(1/60)
        g.waveEndTimer=.005
        tick(1/60)
        ui.update(g)
        return readZone()
    }""")
    log(opened)
    assert opened[0]=='boon' and opened[2:4]==[False,True]
    page.locator('.boon-card').first.click(timeout=3500)
    waiting=page.evaluate('advance(120); readZone()')
    log(waiting)
    assert opened==waiting
    page.screenshot(path=out/(name+'.png'))
    page.click('#btn-claim',timeout=3500)
    before=page.evaluate('readZone()')
    after=page.evaluate('advance(1);readZone()')
    log([before,after])
    assert after[0]=='prep' and after[2:4]==[True,False]
    assert abs(after[1]-.45)<1e-9 and abs(before[-1]-after[-1]-1.6)<1e-9
    assert not any('錯誤' in e for e in events)
    browser.close()
