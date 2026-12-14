"""從網站根目錄與輸出名稱重現第三波對照。"""
import sys, json, gzip, functools, threading
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright

out = Path(__file__).resolve().parent
name = sys.argv[2]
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
    page.fill('#setup-seed','Riftwatch7DE4')
    page.click('#btn-start')
    for _ in range(90):
        s=page.evaluate('statusNow()')
        if s['wave']==2 and s['phase']=='wave' and 99<s['clock']<101:
            break
        if s['phase']=='boon':
            page.locator('.boon-card').first.click()
            page.click('#btn-claim')
        if s['phase']=='wave':
            page.keyboard.press('q')
            page.keyboard.press('e')
        page.evaluate('for(let i=0;i<200;i++)tick(0.05)')
    else:
        raise AssertionError(s)
    log(s)
    raw=page.evaluate('()=>{ageOfAsh.saveCurrentRun();return localStorage.getItem("riftwatch.run.v1")}')
    (out/(name+'.gz')).write_bytes(gzip.compress(raw.encode(),mtime=0))
    log(page.evaluate((out/'compare.js').read_text()))
    browser.close()
