"""以封存存檔驗證繼續、選牌與進波。Verify Continue, claim, and wave start."""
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
        key='riftwatch.playtest.v227.run.v1'
        page.evaluate('([key,value])=>localStorage.setItem(key,value)', [key,raw])
        page.reload()
        page.wait_for_function('!!window.ageOfAsh')
        assert not page.locator('#btn-continue').is_visible()
        page.evaluate('value=>localStorage.setItem("riftwatch.run.v1",value)',raw)
        page.reload()
        page.wait_for_function('!!window.ageOfAsh')
        page.select_option('#setup-locale','zh-Hant')
        page.locator('#btn-continue').click()
        cards=page.locator('.boon-card:visible')
        assert cards.count()==3
        ids=page.evaluate('ageOfAsh.game.boonChoices.map(b=>b.id)')
        assert ids==snapshot['boonChoices']
        page.screenshot(path=out/'restored.png')
        cards.nth(ids.index('fragment_shells')).click()
        page.locator('#btn-claim').click()
        page.keyboard.press('Enter')
        outcome=page.evaluate("""()=>{const g=ageOfAsh.game;return {phase:g.phase,index:g.waveIndex,
            count:g.boons.filter(b=>b.id==='fragment_shells').length,choices:g.boonChoices.length};}""")
        assert outcome==dict(phase='prep',index=9,count=1,choices=0),outcome
        page.wait_for_function("ageOfAsh.game.phase==='wave' && ageOfAsh.game.waveIndex===9",timeout=90000)
        page.screenshot(path=out/'wave10.png')
        assert page.evaluate('key=>localStorage.getItem(key)',key)==raw
        assert not errors,errors
        (out/'results.json').write_text(json.dumps(dict(chromium=browser.version,
            inputSHA256=hashlib.sha256(raw.encode()).hexdigest(),ids=ids,afterClaim=outcome,
            wave10Started=True,sourceSlotIntact=True,errors=errors),indent=2)+'\n')
        browser.close()
