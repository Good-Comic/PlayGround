from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
import json
from playwright.sync_api import sync_playwright

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory='/workspace')) as http:
    Thread(target=http.serve_forever,daemon=True).start()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
        cases=[('before','riftwatch-engaged-not-stuck-24c9-final')]
        import sys
        if '--compare' in sys.argv:
            cases.append(('after','riftwatch-pointer-interrupt-94f2-build'))
        for label,name in cases:
            context=browser.new_context(viewport={'width':1440,'height':900},has_touch=True)
            page=context.new_page()
            errors=[]
            page.on('pageerror',lambda exc:errors.append(str(exc)))
            page.goto(f'http://127.0.0.1:{http.server_address[1]}/{name}/')
            page.wait_for_function("typeof ageOfAsh !== 'undefined' && /^SHA256_MATCH_/.test(ageOfAsh.playtestBuild?.resourceVerification || '')")
            page.click('#btn-start')
            page.evaluate("""() => {
              window.battlefieldInput=[];
              for(const type of ['pointerdown','pointercancel','pointerup','lostpointercapture'])
                document.getElementById('game').addEventListener(type,event=>battlefieldInput.push([type,event.pointerType,event.isTrusted]));
            }""")
            page.mouse.move(720,390)
            page.mouse.down()
            page.mouse.move(830,480)
            assert page.evaluate('!!ageOfAsh.game.dragBox?.moved')
            page.mouse.up()
            assert not page.evaluate('!!ageOfAsh.game.dragBox')
            cdp=context.new_cdp_session(page)
            cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':720,'y':390}]})
            page.wait_for_function('!!ageOfAsh.game.dragBox')
            cdp.send('Input.dispatchTouchEvent',{'type':'touchCancel','touchPoints':[]})
            page.wait_for_function("battlefieldInput.some(event=>event[0]==='pointercancel'&&event[2])")
            result=page.evaluate('({input:battlefieldInput,drag:!!ageOfAsh.game.dragBox,grabbing:ageOfAsh.game.grabbing})')
            if label=='after':page.screenshot(path='/tmp/pointer94f2-after.png')
            print(json.dumps(dict(label=label,**result,errors=errors)),flush=True)
            assert result['drag']==result['grabbing']==(label=='before') and not errors
            context.close()
