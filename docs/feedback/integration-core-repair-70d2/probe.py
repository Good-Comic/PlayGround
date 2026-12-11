"""以第十波原生存檔驗證玩家點選城心後的維修費用與冷卻。"""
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
errors = []
with ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory=str(site))) as server:
    Thread(target=server.serve_forever, daemon=True).start()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
        page = browser.new_page(viewport={'width':1440,'height':900})
        page.add_init_script('localStorage.setItem("riftwatch.run.v1",'+json.dumps(raw)+')')
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(f'http://127.0.0.1:{server.server_port}/')
        page.wait_for_function('!!window.ageOfAsh')
        page.select_option('#setup-locale','zh-Hant')
        page.evaluate('()=>{const g=ageOfAsh.game;window.advance=g.update.bind(g);g.update=()=>{}}')
        page.click('#btn-continue')
        page.evaluate('window.core=ageOfAsh.game.getTownCenter()')

        def point(uid):
            return page.evaluate("""id=>{const g=ageOfAsh.game,u=[...g.units,...g.buildings].find(e=>e.id===id&&e.alive);
                if(!u)return null; const wx=u.x+(u.w||0)/2,wy=u.y+(u.h||0)/2;
                g.focusAt(wx,wy);for(let i=0;i<92;i++)g.updateCamera(1/60);
                const c=g.screenPos(wx,wy),r=document.querySelector('#game').getBoundingClientRect();
                for(const dy of (u.w?[-60,-40,-80,-25,0]:[-18,-22,-14,-26,-8]))
                for(const dx of [0,4,-4,8,-8,16,-16,32,-32]){
                    const x=Math.round(c.x+dx),y=Math.round(c.y+dy);
                    if(g.pickAt(x,y)===u&&document.elementFromPoint(x+r.left,y+r.top)?.id==='game')return [x+r.left,y+r.top];
                }return null;}""",uid)

        def select(ids):
            selected=[]
            for uid in ids:
                p=point(uid)
                if not p:continue
                if selected:page.keyboard.down('Shift')
                page.mouse.click(*p)
                if selected:page.keyboard.up('Shift')
                selected=page.evaluate('ageOfAsh.game.selection.map(u=>u.id)')
            return selected


        assert select([1]) == [1]
        button = page.locator('[data-command="repair"]')
        def observe():
            return page.evaluate("""()=>{const g=ageOfAsh.game;ageOfAsh.ui.update(g);
                return {time:g.time,hp:core.hp,wood:g.resources.wood,
                    disabled:document.querySelector('[data-command="repair"]').disabled};}""")
        loaded = observe()
        page.evaluate('()=>{for(let i=0;i<60;i++)advance(1/60)}')
        initial = observe()
        button.click()
        first = observe()
        assert abs(first['hp']-initial['hp']-30)<1e-6
        assert abs(initial['wood']-first['wood']-3)<1e-6
        assert first['disabled']
        box = button.bounding_box()
        page.mouse.click(box['x']+box['width']/2,box['y']+box['height']/2)
        assert observe() == first
        page.evaluate('()=>{for(let i=0;i<30;i++)advance(1/60)}')
        half = observe()
        assert half['disabled']
        page.evaluate('()=>{for(let i=0;i<30;i++)advance(1/60)}')
        ready = observe()
        assert not ready['disabled']
        button.click()
        second = observe()
        assert abs(second['hp']-ready['hp']-30)<1e-6
        assert abs(ready['wood']-second['wood']-3)<1e-6
        assert not errors
        page.screenshot(path=out/'repair-hud.png')
        (out/'repair-hud.json').write_text(json.dumps(dict(inputSha=hashlib.sha256(raw.encode()).hexdigest(),
            chromium=browser.version,loaded=loaded,initial=initial,first=first,duplicate=first,half=half,ready=ready,second=second),indent=2))
        browser.close()
