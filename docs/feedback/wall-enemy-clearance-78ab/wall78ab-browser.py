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
        for label,name in [('before','riftwatch-wave7-range-support-efa6-final'),('after','riftwatch-wall-enemy-clearance-78ab-build')]:
            page=browser.new_page(viewport={'width':1440,'height':900})
            errors=[]
            page.on('pageerror',lambda e: errors.append(str(e)))
            page.goto(f'http://127.0.0.1:{http.server_address[1]}/{name}/')
            page.wait_for_function("typeof ageOfAsh !== 'undefined' && /^SHA256_MATCH_/.test(ageOfAsh.playtestBuild?.resourceVerification || '')")
            page.select_option('#setup-locale','zh-Hant')
            page.click('#btn-start')
            pt=page.evaluate("""() => {
              const {game:g,ui,renderer}=ageOfAsh;
              g.update=()=>{};
              g.world.resources=[];
              for(const tile of g.world.tiles)tile.terrain='grass';
              const worker=g.units.find(u=>u.type==='villager');
              worker.x=8.5;worker.y=10.5;
              window.enemyUnderWall=g.spawnUnit('militia',10.5,10.5,'enemy');
              if(!g.isVisible(enemyUnderWall))throw Error('Hidden target');
              g.resources.stone=500;
              g.setSelection([worker]);ui.renderCommands(g);
              g.focusAt(10,10);for(let i=0;i<90;i++)g.updateCamera(1/60);
              return renderer.screen(g,10.5,10.5);
            }""")
            assert page.evaluate("p=>document.elementFromPoint(p.x,p.y)?.id==='game'",pt)
            page.locator('[data-command="build:page"]').click()
            page.locator('[data-command="build:wall"]').click()
            page.mouse.move(pt['x'],pt['y'])
            preview=page.evaluate('ageOfAsh.game.placement.valid')
            page.mouse.click(pt['x'],pt['y'])
            occupied=page.evaluate("""() => ({stone:ageOfAsh.game.resources.stone,walls:ageOfAsh.game.buildings.filter(b=>b.type==='wall').length})""")
            if label=='after':
                page.screenshot(path='/tmp/wall78ab-after.png')
                page.evaluate('enemyUnderWall.x=15')
                page.mouse.click(pt['x'],pt['y'])
            clear=page.evaluate("""() => ({stone:ageOfAsh.game.resources.stone,walls:ageOfAsh.game.buildings.filter(b=>b.type==='wall').length})""")
            print(json.dumps(dict(label=label,preview=preview,occupied=occupied,clear=clear,errors=errors)),flush=True)
            assert (preview and occupied['walls']==1 or not preview and occupied==dict(stone=500,walls=0))
            assert preview==(label=='before') and clear['walls']==1 and clear['stone']<500 and not errors
            page.close()
