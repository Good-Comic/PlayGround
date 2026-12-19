"""暫停存檔成功、寫入失敗、重試及重開的四語驗證。"""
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
        expected={'zh-Hant':['無法儲存遠征。','遠征已儲存。'],'zh-Hans':['无法保存远征。','远征已保存。'],'en':['Unable to save the run.','Run saved.'],'ja':['遠征を保存できません。','遠征を保存しました。']}
        for locale,labels in expected.items():
            for w,h in [(1440,900),(1280,720)]:
                page=browser.new_page(viewport={'width':w,'height':h})
                errors=[]
                page.on('pageerror', lambda e: errors.append(str(e)))
                page.set_default_timeout(5000)
                page.goto(f'http://127.0.0.1:{server.server_port}/')
                page.evaluate('(v)=>localStorage.setItem("riftwatch.run.v1",v)',raw)
                page.reload()
                page.select_option('#setup-locale',locale)
                page.click('#btn-continue')
                page.click('#btn-pause')
                card=page.locator('#pause-overlay .pause-card')
                original=card.locator('.pause-flavor').inner_text()
                page.evaluate("""()=>{window.write=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){
                  if(k==='riftwatch.run.v1')throw new DOMException('full','QuotaExceededError');return write.call(this,k,v)}}""")
                for i,label in enumerate(labels):
                    if i: page.evaluate('()=>{Storage.prototype.setItem=write}')
                    page.click('#btn-save')
                    value=page.evaluate('localStorage.getItem("riftwatch.run.v1")')
                    assert (value==raw)==(i==0)
                    if locale=='zh-Hant' and w==1440:
                        card.screenshot(path=out/('success.png' if i else 'failure.png'))
                    status=page.get_by_text(label,exact=True).last
                    top=status.evaluate("""el=>{const r=el.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.className}""")
                    print(locale,w,label,top,flush=True)
                    assert card.get_by_role('status').inner_text(timeout=800)==label
                    assert top.startswith('pause-flavor')
                page.click('#btn-resume')
                page.click('#btn-pause')
                assert card.locator('.pause-flavor').inner_text()==original
                assert not errors,errors
                page.close()
        browser.close()
