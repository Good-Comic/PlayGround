"""封存第九波存檔的選牌與準備期再讀測試。"""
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
        page = browser.new_page(viewport={'width':1440,'height':900})
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto(f'http://127.0.0.1:{server.server_port}/')
        page.set_default_timeout(5000)
        key='riftwatch.run.v1'
        page.evaluate('(v)=>localStorage.setItem("riftwatch.run.v1",v)',raw)
        page.reload()
        page.select_option('#setup-locale','zh-Hant')
        page.click('#btn-continue')
        def capture():
            return page.evaluate('ageOfAsh.game.snapshot()')
        def verify(expected):
            actual=capture()
            for field in ['waveIndex','time','runTime','waveClock','seed','phase','boons','boonChoices','boonRerolls','resources','stats','waveReports','effects']:
                assert actual[field]==expected[field], field
            assert actual['rngState']%2**32==expected['rngState']%2**32
            return actual
        before=verify(snapshot)
        cards=page.locator('.boon-card .boon-name')
        labels=cards.all_text_contents()
        assert labels==['金牙','戰時輪替','破片彈'],labels
        page.wait_for_timeout(3000)
        verify(snapshot)
        page.screenshot(path=out/'pending.png')
        page.locator('.boon-card').nth(2).click()
        page.click('#btn-claim')
        page.click('#btn-pause')
        page.click('#btn-save')
        saved=json.loads(page.evaluate('localStorage.getItem("riftwatch.run.v1")'))
        assert saved['boons']==snapshot['boons']+['fragment_shells']
        assert saved['phase']=='prep' and saved['waveIndex']==9 and saved['boonChoices']==[]
        page.reload()
        page.evaluate("""()=>{const g=ageOfAsh.game;window.step=g.update.bind(g);g.update=()=>{}}""")
        page.click('#btn-continue')
        resumed=verify(saved)
        assert resumed['prepTimer']==saved['prepTimer']
        assert resumed['pendingWavePlan']==saved['pendingWavePlan']
        page.evaluate("ageOfAsh.game.update=window.step;void 0")
        page.wait_for_function('ageOfAsh.game.prepTimer<'+str(saved['prepTimer']))
        assert not errors,errors
        info=dict(browser=browser.version,source=hashlib.sha256(raw.encode()).hexdigest(),labels=labels,
                  owned=before['boons'],after=resumed['boons'],wave=resumed['waveIndex']+1,
                  phase=resumed['phase'],timer=resumed['prepTimer'],errors=errors)
        (out/'result.json').write_text(json.dumps(info,ensure_ascii=False,indent=2)+'\n')
        browser.close()
