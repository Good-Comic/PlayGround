"""重用同一版本測試器的本機伺服器與原生存檔載入。"""
import sys, json, gzip, hashlib, functools, threading
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright

out = Path(__file__).resolve().parent
name = sys.argv[3]
events = []
def log(data):
    events.append(data)
    (out/(name+'.json')).write_text(json.dumps(events,ensure_ascii=False,indent=2)+'\n')

handler = functools.partial(SimpleHTTPRequestHandler,directory=sys.argv[1])
with ThreadingHTTPServer(('127.0.0.1',0),handler) as server, sync_playwright() as pw:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    import subprocess
    def archive(ref,path):
        blob=subprocess.check_output(['git','show',ref+':docs/feedback/'+path])
        return (gzip.decompress(blob) if path.endswith('.gz') else blob).decode()
    wave=archive('30aa34b6cf7329d6fbf518ed74defc25d8086c38','focus-91cd/wave3.gz')
    pending=archive('10ec9278f6528a2e6786243015de8e5178fd0a93','battle-flow-b9e4/evidence/native-wave2-reward.json')
    for lang in ['zh-Hant','zh-Hans','en','ja']:
        page=browser.new_page(viewport={'width':1024,'height':600})
        page.set_default_timeout(5000)
        page.on('pageerror',lambda e:log({'錯誤':str(e)}))
        page.goto(f'http://127.0.0.1:{server.server_port}/')
        page.select_option('#setup-locale',lang)
        page.evaluate('s=>localStorage.setItem("riftwatch.run.v1",s)',pending)
        page.reload()
        status=page.locator('#load-status')
        assert status.get_attribute('data-i18n')=='save.unsupported'
        assert not page.locator('#btn-continue').is_visible()
        page.wait_for_function("""()=>{const e=document.querySelector('#load-status'),b=e.getBoundingClientRect();return b.bottom<innerHeight-35 && document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)===e && Number(getComputedStyle(e.closest('.menu-actions')).opacity)>.98}""")
        assert page.evaluate('localStorage.getItem("riftwatch.run.v1")')==pending
        log([lang,status.inner_text()])
        if lang=='zh-Hant':
            page.screenshot(path=out/'unsupported.png')
            page.click('#btn-start')
            page.click('#btn-pause')
            page.once('dialog',lambda d:d.dismiss())
            page.click('#btn-save')
            assert page.locator('#save-status').get_attribute('data-i18n')=='save.kept'
            assert page.evaluate('localStorage.getItem("riftwatch.run.v1")')==pending
            page.evaluate('s=>localStorage.setItem("riftwatch.run.v1",s)',wave)
            page.reload()
            page.click('#btn-continue')
            page.wait_for_function('ageOfAsh.game.waveClock>100')
            page.click('#btn-pause')
            assert page.evaluate('ageOfAsh.game.waveIndex')==2
            assert page.evaluate('localStorage.getItem("riftwatch.run.v1")')==wave
            log(['舊存檔續玩',page.evaluate('ageOfAsh.game.waveClock')])
        page.close()
    browser.close()
    assert not any('錯誤' in e for e in events)
