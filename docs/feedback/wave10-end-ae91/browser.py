"""受控延長排程，使用正式介面存讀。"""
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
        freeze="""()=>{const g=ageOfAsh.game;window.step=g.update.bind(g);g.update=()=>{}}"""
        def resume():
            page.evaluate(freeze)
            page.click('#btn-continue')
        def cycle():
            page.click('#btn-pause')
            page.click('#btn-save')
            saved=json.loads(page.evaluate('localStorage.getItem("riftwatch.run.v1")'))
            page.reload()
            resume()
            current=page.evaluate('ageOfAsh.game.snapshot()')
            for k in 'time runTime waveClock resources boons waveSpawns bossExtensionActive bossExtensionWarned bossExtensionReinforcements units'.split():
                assert current[k]==saved[k], k
            return current
        resume()
        first=page.evaluate("""()=>{const g=ageOfAsh.game;g.waveClock=120;g.updateWave(.05);g.waveClock=149.975;return g.nextId}""")
        assert cycle()['bossExtensionReinforcements']==0
        page.evaluate("ageOfAsh.game.updateWave(.05)")
        second=cycle()
        ids=[u['id'] for u in second['units'] if u['id']>=first and u['type']=='militia' and u['team']=='enemy']
        assert len(ids)==4 and second['bossExtensionReinforcements']==1
        page.evaluate("step(.05)")
        assert page.evaluate('ageOfAsh.game.nextId')==first+4
        page.evaluate("ageOfAsh.game.waveClock=239.975;ageOfAsh.game.bossExtensionReinforcements=3;ageOfAsh.game.updateWave(.05)")
        page.locator('#end-overlay').wait_for(state='visible')
        assert page.evaluate('ageOfAsh.game.phase')=='defeat'
        page.screenshot(path=out/'timeout.png')
        assert not errors,errors
        print(json.dumps(dict(browser=browser.version,source=hashlib.sha256(raw.encode()).hexdigest(),ids=ids,timeout=True,errors=errors)))
        browser.close()
