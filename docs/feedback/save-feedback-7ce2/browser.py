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
    raw=gzip.decompress(Path(sys.argv[2]).read_bytes()).decode()
    for lang in (['zh-Hant'] if name=='before' else ['zh-Hant','zh-Hans','en','ja']):
        page=browser.new_page(viewport={'width':1280 if lang in ('zh-Hant','en') else 1440,'height':720 if lang in ('zh-Hant','en') else 900})
        page.set_default_timeout(4500)
        page.on('pageerror',lambda e:log({'錯誤':str(e)}))
        page.goto(f'http://127.0.0.1:{server.server_port}/')
        def seed(data):
            page.evaluate('s=>localStorage.setItem("riftwatch.run.v1",s)',data)
            page.reload()
            page.select_option('#setup-locale',lang)
        seed(json.dumps({**json.loads(raw),'civId':'unknown'}))
        page.click('#btn-continue')
        if name=='before':
            log(page.evaluate("""()=>({讀檔提示:document.querySelector('.toast-stack').innerText,隱藏:document.querySelector('.toast-stack').closest('[aria-hidden="true"]')?.id})"""))
        else:
            error=page.locator('#load-status')
            assert error.is_visible() and error.inner_text()
            assert error.evaluate("e=>e.getBoundingClientRect().bottom<innerHeight-40")
            page.wait_for_function('''()=>{const e=document.querySelector('#load-status'),b=e.getBoundingClientRect();return document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)===e&&Number(getComputedStyle(e.closest('.menu-actions')).opacity)>.98}''')
            log([lang,error.inner_text()])
            if lang=='zh-Hant': page.screenshot(path=out/'load.png')
        seed(raw)
        page.click('#btn-continue')
        page.click('#btn-pause')
        page.evaluate("""()=>{window.write=Storage.prototype.setItem; Storage.prototype.setItem=function(k,v){if(k==='riftwatch.run.v1')throw new DOMException('full','QuotaExceededError');write.call(this,k,v)}}""")
        page.click('#btn-save')
        assert page.evaluate('localStorage.getItem("riftwatch.run.v1")')==raw
        if name=='before':
            log(page.evaluate("""()=>{const t=document.querySelector('.toast-stack').lastElementChild,b=t.getBoundingClientRect();return [t.textContent,document.elementFromPoint(b.x+b.width/2,b.y+b.height/2).closest('#pause-overlay')?.id]}"""))
            break
        msg=page.locator('#save-status')
        assert msg.is_visible() and msg.get_attribute('data-i18n')=='toast.runSaveFailed'
        log([lang,msg.inner_text()])
        if lang=='zh-Hant': page.screenshot(path=out/'save.png')
        page.evaluate('()=>{Storage.prototype.setItem=window.write}')
        page.click('#btn-save')
        assert msg.get_attribute('data-i18n')=='toast.runSaved'
        log([lang,msg.inner_text()])
        save=json.loads(page.evaluate('localStorage.getItem("riftwatch.run.v1")'))
        assert save['savedAt']!=json.loads(raw)['savedAt']
        page.click('#btn-resume')
        page.click('#btn-pause')
        assert msg.get_attribute('data-i18n')=='pause.flavor'
        page.click('#btn-quit')
        assert not error.is_visible()
        page.click('#btn-continue')
        assert page.evaluate('ageOfAsh.game.waveIndex')==save['waveIndex']
        page.close()
    browser.close()
    assert not any('錯誤' in e for e in events)
