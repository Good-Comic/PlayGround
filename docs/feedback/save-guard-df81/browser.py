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
    raw=gzip.decompress(Path(sys.argv[2]).read_bytes()).decode()
    for lang in (['zh-Hant'] if name=='before' else ['zh-Hant','zh-Hans','en','ja']):
        page=browser.new_page(viewport={'width':1024,'height':600})
        page.set_default_timeout(5000)
        page.on('pageerror',lambda e:log({'錯誤':str(e)}))
        page.goto(f'http://127.0.0.1:{server.server_port}/')
        page.select_option('#setup-locale',lang)
        status=page.locator('#load-status')
        resume=page.locator('#btn-continue')
        assert not resume.is_visible() and not status.is_visible()
        def seed(value):
            page.evaluate('s=>localStorage.setItem("riftwatch.run.v1",s)',value)
            page.reload()
        def read():
            return page.evaluate('localStorage.getItem("riftwatch.run.v1")')
        broken=raw[:100]
        seed(broken)
        assert status.is_visible() and not resume.is_visible() and read()==broken
        page.wait_for_function("""()=>{const e=document.querySelector('#load-status'),b=e.getBoundingClientRect();return b.bottom<innerHeight-35 && document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)===e && Number(getComputedStyle(e.closest('.menu-actions')).opacity)>.98}""")
        log([lang,status.inner_text()])
        if lang=='zh-Hant': page.screenshot(path=out/'menu.png')
        page.click('#btn-start')
        page.click('#btn-pause')
        page.once('dialog',lambda d:(log([lang,d.message]),d.dismiss()))
        page.click('#btn-save')
        log([lang,'取消後原檔保留',read()==broken])
        assert read()==broken
        if lang=='zh-Hant': page.locator('#pause-overlay .pause-card').screenshot(path=out/'kept.png')
        assert page.locator('#save-status').get_attribute('data-i18n')=='save.kept'
        page.once('dialog',lambda d:d.accept())
        page.click('#btn-save')
        saved=json.loads(read())
        assert saved['version']==1 and saved['phase']=='prep'
        page.click('#btn-quit')
        resume.wait_for(state='visible')
        assert resume.is_visible() and not status.is_visible()
        page.click('#btn-continue')
        assert page.evaluate('ageOfAsh.game.seed')==saved['seed']
        log([lang,'取消保留、確認儲存、續玩 PASS'])
        unsupported=json.dumps({**json.loads(raw),'version':2})
        seed(unsupported)
        assert status.get_attribute('data-i18n')=='save.unsupported' and not resume.is_visible()
        assert read()==unsupported
        log([lang,status.inner_text()])
        page.click('#btn-start')
        page.click('#btn-pause')
        page.once('dialog',lambda d:d.dismiss())
        page.click('#btn-save')
        assert read()==unsupported
        log([lang,'不相容檔取消保留 PASS'])
        page.add_init_script('''const get=window.originalGet=Storage.prototype.getItem; Storage.prototype.getItem=function(k){if(k==="riftwatch.run.v1")throw new DOMException("denied","SecurityError");return get.call(this,k)}''')
        page.reload()
        assert status.get_attribute('data-i18n')=='save.blocked' and not resume.is_visible()
        log([lang,status.inner_text()])
        page.click('#btn-start')
        page.click('#btn-pause')
        page.click('#btn-save')
        assert page.locator('#save-status').get_attribute('data-i18n')=='toast.runSaveFailed'
        page.evaluate('Storage.prototype.getItem=window.originalGet;void 0')
        assert read()==unsupported
        log([lang,'讀取遭拒時未寫入 PASS'])
        page.close()
    browser.close()
    assert not any('錯誤' in e for e in events)
