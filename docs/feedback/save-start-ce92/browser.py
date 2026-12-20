"""啟動時只使用隔離存檔副本。"""
import gzip
import hashlib
import json
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

site, archive, out = map(Path, sys.argv[1:])
raw = gzip.decompress(archive.read_bytes()).decode()
snapshot = json.loads(raw)
with ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory=str(site))) as server:
    Thread(target=server.serve_forever, daemon=True).start()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
        page=browser.new_page(viewport={'width':1280,'height':720})
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(f'http://127.0.0.1:{server.server_port}/')
        page.set_default_timeout(4500)
        msg=page.locator('#load-status')
        btn=page.locator('#btn-continue')
        assert msg.is_hidden() and btn.is_hidden()
        def boot(data):
            page.evaluate('v=>localStorage.setItem("riftwatch.run.v1",v)',data)
            page.reload()
            assert page.evaluate('localStorage.getItem("riftwatch.run.v1")')==data
            print(json.dumps([btn.is_visible(),msg.is_visible(),msg.text_content()],ensure_ascii=False),flush=True)
        print(hashlib.sha256(raw.encode()).hexdigest())
        boot(raw[:-1])
        assert btn.is_hidden() and msg.is_visible()
        for locale,word in [('en','damaged'),('zh-Hans','损坏'),('ja','破損'),('zh-Hant','損毀')]:
            page.select_option('#setup-locale',locale)
            assert word in msg.inner_text()
            page.wait_for_function("""()=>{const e=document.querySelector('#load-status'),b=e.getBoundingClientRect();
              return b.bottom<innerHeight&&document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)===e}""")
            print(locale,msg.inner_text())
        page.screenshot(path=out/'damaged.png')
        boot(json.dumps(dict(snapshot,boonChoices=[])))
        assert btn.is_hidden() and msg.get_attribute('data-i18n')=='save.damaged'
        boot(raw)
        assert btn.is_visible() and msg.is_hidden()
        btn.click()
        page.locator('.boon-card').first.wait_for()
        assert page.evaluate('ageOfAsh.game.boonChoices.map(c=>c.id)')==snapshot['boonChoices']
        assert page.evaluate('localStorage.getItem("riftwatch.run.v1")')==raw
        print(snapshot['boonChoices'],errors)
        assert not errors
        browser.close()
