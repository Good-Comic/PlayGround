"""以正式整合版玩家 HUD 核對撤離、神盾及回攻。"""
import gzip, hashlib, json, sys, time
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright

archive, out, coordinate = map(Path, sys.argv[1:])
raw = gzip.decompress(archive.read_bytes()).decode()
report = {'inputSHA256': hashlib.sha256(raw.encode()).hexdigest(), 'errors':[]}
with ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1440,'height':900})
    report['chromium']=browser.version
    page.on('pageerror',lambda e: report['errors'].append(str(e)))
    page.add_init_script('localStorage.setItem("riftwatch.run.v1",'+json.dumps(raw)+')')
    page.goto(f'http://127.0.0.1:{server.server_port}/')
    page.select_option('#setup-locale','zh-Hant')
    page.click('#btn-howto')
    report['help']=page.locator('#howto-overlay').inner_text()
    page.screenshot(path=out/'help.png')
    page.click('#btn-howto-close')
    page.evaluate('()=>{const g=ageOfAsh.game;window.step=g.update.bind(g);g.update=()=>{}}')
    page.click('#btn-continue')
    def advance(n):
        page.evaluate('n=>{for(let i=0;i<n;i++)step(1/60);ageOfAsh.ui.update(ageOfAsh.game)}',n)
    def snap():
        return page.evaluate("""()=>{const g=ageOfAsh.game,h=g.hero;return {
            hud:document.querySelector('#selection-panel').innerText,commands:[...document.querySelectorAll('#command-grid button')].map(b=>[b.innerText,b.title]),
            toast:document.querySelector('#toast-stack').innerText,clock:g.waveClock,hero:[h.id,h.x,h.y,h.hold,h.manualAttack,h.target?.type],
            direct:g.heroControl,shield:g.units.filter(u=>u.alive&&u.shield>0).map(u=>[u.id,u.type,u.shield])}}""")
    page.keyboard.press('Tab')
    advance(1)
    report['direct']=snap()
    page.keyboard.down('s')
    advance(120)
    page.keyboard.up('s')
    page.keyboard.press('Tab')
    page.locator('[data-command="hold"]').click()
    advance(1)
    report['held']=snap()
    page.locator('[data-command="hero:aegis"]').click()
    advance(1)
    report['aegis']=snap()
    page.screenshot(path=out/'field.png')
    for _ in range(180):
        if coordinate.exists():break
        time.sleep(1)
    x,y=json.loads(coordinate.read_text())
    page.mouse.move(x,y)
    advance(1)
    page.screenshot(path=out/'hover.png')
    page.mouse.click(x,y,button='right')
    advance(1)
    report['counter']=snap()
    report['click']=[x,y]
    page.screenshot(path=out/'counter.png')
    advance(60)
    report['counterAfterOneSecond']=snap()
    (out/'hud.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
    browser.close()
