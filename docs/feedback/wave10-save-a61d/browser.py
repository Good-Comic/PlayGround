"""受控第十波戰中存讀，僅用固定步長控制時間。"""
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
        page.evaluate(freeze)
        page.click('#btn-continue')
        page.locator('.boon-card').nth(2).click()
        page.click('#btn-claim')
        page.evaluate("""()=>{const g=ageOfAsh.game;for(let i=0;i<1800;i++){
            step(.05);if(g.phase==='wave'&&g.waveClock>=36.5)break}}""")
        page.click('#btn-pause')
        page.click('#btn-save')
        data=page.evaluate('localStorage.getItem("riftwatch.run.v1")')
        saved=json.loads(data)
        assert saved['waveIndex']==9 and saved['phase']=='wave'
        assert saved['boons']==snapshot['boons']+['fragment_shells']
        assert saved['projectiles'] and any(z['kind']=='boss' and not z['done'] for z in saved['zones'])
        (out/'battle.json.gz').write_bytes(gzip.compress(data.encode(),mtime=0))
        page.reload()
        page.evaluate(freeze)
        page.click('#btn-continue')
        loaded=page.evaluate('ageOfAsh.game.snapshot()')
        fields='time runTime waveClock resources boons boonChoices boonRerolls waveSpawns projectiles zones navigationQueue units buildings effects'.split()
        assert not (diff:=[k for k in fields if loaded[k]!=saved[k]]),diff
        page.screenshot(path=out/'resume.png')
        result=page.evaluate("""()=>{const g=ageOfAsh.game,z=g.zones.find(z=>z.kind==='boss');let hits=0;
          for(let i=0;i<400;i++){let done=z.done;step(.05);if(!done&&z.done)hits++}
          return {hits,t:g.waveClock,spawn:g.waveSpawns.map(q=>[q.at,q.spawned])}}""")
        assert result['hits']==1 and [55,True] in result['spawn'] and not errors,(result,errors)
        print(json.dumps(dict(browser=browser.version,source=hashlib.sha256(raw.encode()).hexdigest(),
           verified=fields,result=result,errors=errors,**{k:loaded[k] for k in fields[:6]}),ensure_ascii=False))
        browser.close()
