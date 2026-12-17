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
        const g=ageOfAsh.game;
        window.readFreeze=()=>({phase:g.phase,paused:g.paused,time:g.time,hp:g.getTownCenter()?.hp,
            food:g.resources.food,boons:g.boons.length,prep:g.prepTimer});
    }""")
    def wait_check():
        a=page.evaluate('readFreeze()')
        b=page.evaluate('advance(900);readFreeze()')
        log([a,b])
        assert a==b
        return b
    page.keyboard.press('Space')
    assert wait_check()['paused']
    page.click('#btn-resume',timeout=3500)
    page.evaluate('ageOfAsh.game.completeWave()')
    page.locator('.boon-card').first.click(timeout=3500)
    b=wait_check()
    assert b['phase']=='boon' and not b['paused']
    page.screenshot(path=out/(name+'.png'))
    page.click('#btn-claim',timeout=3500)
    c=page.evaluate('advance(60);readFreeze()')
    log(c)
    assert c['phase']=='prep' and c['boons']==b['boons']+1 and abs(c['prep']-29)<1e-6
    assert not any('錯誤' in e for e in events)
    cards='ageOfAsh.game.boons.map(b=>b.id)'
    acquired=page.evaluate(cards)
    page.keyboard.press('Space')
    page.click('#btn-save',timeout=3500)
    saved=page.evaluate("JSON.parse(localStorage.getItem('riftwatch.run.v1')).boons")
    page.click('#btn-quit',timeout=3500)
    page.click('#btn-continue',timeout=3500)
    restored=page.evaluate(cards)
    log({'取得':acquired,'存檔':saved,'讀檔':restored})
    assert acquired==saved==restored and len(saved)==3
    assert not any('錯誤' in e for e in events)
    browser.close()
