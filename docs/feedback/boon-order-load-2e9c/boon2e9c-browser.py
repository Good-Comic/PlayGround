from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from pathlib import Path
import gzip, hashlib, json
from playwright.sync_api import sync_playwright

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

archive=Path('/workspace/riftwatch-guard-resume-save-5db3/docs/feedback/wave7-settlement-71b9/wave771b9-save.json.gz')
raw=gzip.decompress(archive.read_bytes()).decode()
cards=['before','after']
results=[]
with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory='/workspace')) as http:
    Thread(target=http.serve_forever,daemon=True).start()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
        for index,card in enumerate(cards):
            context=browser.new_context(viewport={'width':1440,'height':900})
            page=context.new_page()
            errors=[]
            page.on('pageerror',lambda error:errors.append(str(error)))
            build='riftwatch-wave7-siege-raid-f208-final' if card=='before' else 'riftwatch-boon-order-load-2e9c-build'
            page.goto(f'http://127.0.0.1:{http.server_address[1]}/{build}/')
            page.wait_for_function("typeof ageOfAsh !== 'undefined' && /^SHA256_MATCH_/.test(ageOfAsh.playtestBuild?.resourceVerification || '')")
            page.evaluate("raw=>localStorage.setItem('riftwatch.playtest.v227.run.v1',raw)",raw)
            page.reload()
            page.wait_for_function("typeof ageOfAsh !== 'undefined' && /^SHA256_MATCH_/.test(ageOfAsh.playtestBuild?.resourceVerification || '')")
            page.select_option('#setup-locale','zh-Hant')
            page.evaluate("""() => {
              const {game}=ageOfAsh;
              window.advance=game.update.bind(game);
              game.update=()=>{};
            }""")
            page.click('#btn-continue')
            owned=page.evaluate('ageOfAsh.game.boons.map(c=>c.id)')
            original=json.loads(raw)['boons']
            shown=page.locator('#boon-history').inner_text()
            print(json.dumps(dict(label=card,owned=owned,original=original,shown=shown,errors=errors),ensure_ascii=False),flush=True)
            assert (original==owned)==(card=='after') and sorted(original)==sorted(owned) and not errors
            if card=='after':
                page.screenshot(path='/tmp/boon2e9c-after.png')
            context.close()
