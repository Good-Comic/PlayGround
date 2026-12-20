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
        page=browser.new_page(viewport={'width':1280 if lang in ('zh-Hant','en') else 1440,'height':720 if lang in ('zh-Hant','en') else 900})
        page.set_default_timeout(4500)
        page.on('pageerror',lambda e:log({'錯誤':str(e)}))
        page.goto(f'http://127.0.0.1:{server.server_port}/')
        def seed(data):
            page.evaluate('s=>localStorage.setItem("riftwatch.run.v1",s)',data)
            page.reload()
            page.select_option('#setup-locale',lang)
        damaged=json.dumps({**json.loads(raw),"civId":"unknown"})
        seed(damaged)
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
            expected={
                'zh-Hant':('無法載入遠征。','沒有可繼續的遠征。'),
                'zh-Hans':('无法载入远征。','没有可继续的远征。'),
                'en':('Unable to load the saved run.','No saved run to continue.'),
                'ja':('遠征を読み込めません。','続けられる遠征がありません。')}
            assert error.inner_text()==expected[lang][0]
            assert page.evaluate('localStorage.getItem("riftwatch.run.v1")')==damaged
            page.select_option('#setup-locale','en' if lang!='en' else 'ja')
            assert error.inner_text()==expected['en' if lang!='en' else 'ja'][0]
            page.select_option('#setup-locale',lang)
            page.evaluate('localStorage.removeItem("riftwatch.run.v1")')
            page.click('#btn-continue')
            assert error.is_visible() and error.inner_text()==expected[lang][1]
            assert page.locator('#btn-continue').is_hidden()
            log([lang,error.inner_text()])
            seed(raw)
            page.click('#btn-continue')
            assert page.evaluate('ageOfAsh.game.waveIndex===9 && !ageOfAsh.game.inMenu')
            page.click('#btn-pause')
            page.click('#btn-quit')
            assert error.is_hidden()
            log([lang,'正常續玩並返回選單'])
        page.close()
    assert not any(isinstance(e,dict) and '錯誤' in e for e in events)
    browser.close()
