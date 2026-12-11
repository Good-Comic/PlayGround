"""比較原始儲存鍵與隔離相容性測試。Compare original and integration storage keys."""
import argparse
import gzip
import hashlib
import json
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
for arg in ('site', 'boon', 'wave', 'out'):
    parser.add_argument(arg, type=Path)
a = parser.parse_args()
a.out.mkdir(exist_ok=True, parents=True)
results = []
with ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory=str(a.site))) as server:
    Thread(target=server.serve_forever, daemon=True).start()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
        for slot in ('riftwatch.playtest.v227.run.v1', 'riftwatch.run.v1'):
            for name, file in [('boon', a.boon), ('wave', a.wave)]:
                data = gzip.decompress(file.read_bytes())
                ctx = browser.new_context(viewport={'width':1440,'height':900})
                ctx.add_init_script('localStorage.setItem('+json.dumps(slot)+','+json.dumps(data.decode())+');')
                pg = ctx.new_page()
                errors = []
                pg.on('pageerror', lambda e: errors.append(str(e)))
                pg.on('console', lambda msg: errors.append(msg.text) if msg.type=='error' else None)
                pg.goto(f'http://127.0.0.1:{server.server_port}/')
                pg.wait_for_function('!!window.ageOfAsh')
                button = pg.locator('#btn-continue')
                row = dict(name=name, slot=slot, sha256=hashlib.sha256(data).hexdigest(),
                           chromium=browser.version, visible=button.is_visible(), errors=errors)
                if row['visible']:
                    pg.evaluate('()=>{const g=ageOfAsh.game; window.advance=g.update.bind(g);g.update=()=>{}}')
                    button.click()
                    row['state'] = pg.evaluate("""()=>{const g=ageOfAsh.game;return {menu:g.inMenu,phase:g.phase,index:g.waveIndex,
                        clock:g.waveClock,core:g.getTownCenter()?.hp,boss:g.bossAlive?.id,cards:g.boonChoices?.map(c=>c.id),
                        guardCommand:typeof g.issueTacticalCommand, visibleCards:[...document.querySelectorAll('.boon-card')].filter(x=>x.offsetWidth).length}}""")
                    if name=='wave' and not row['state']['menu']:
                        for uid,shift,mouse in [(402,False,'left'),(430,True,'left'),(420,False,'right')]:
                            point=pg.evaluate("""id=>{const g=ageOfAsh.game,u=g.units.find(e=>e.id===id&&e.alive);
                                if(!u)return null;
                                g.focusAt(u.x,u.y);for(let i=0;i<90;i++)g.updateCamera(1/60);
                                const c=g.screenPos(u.x,u.y),r=document.querySelector('#game').getBoundingClientRect();
                                for(let dy=-18;dy<=16;dy++)for(let dx=-12;dx<=12;dx++){
                                  const x=Math.round(c.x+dx),y=Math.round(c.y+dy);
                                  if(g.pickAt(x,y)===u&&document.elementFromPoint(x+r.left,y+r.top)?.id==='game')return [x+r.left,y+r.top];
                                }return null;}""",uid)
                            if point:
                                if shift: pg.keyboard.down('Shift')
                                pg.mouse.click(*point,button=mouse)
                                if shift: pg.keyboard.up('Shift')
                            row.setdefault('clicks',[]).append([uid,point])
                        row['orders']=pg.evaluate("ageOfAsh.game.selection.map(u=>[u.id,u.target?.id,u.manualAttack])")
                        row['window']=pg.evaluate("""()=>{const g=ageOfAsh.game,u=g.units.find(e=>e.id===420),hp=u.hp,hits=[],apply=g.applyDamage;
                            g.applyDamage=function(t,n,s,...args){const before=t.hp;const result=apply.call(this,t,n,s,...args);
                                if(t===u&&[402,430].includes(s?.id)&&t.hp<before)hits.push([s.id,before-t.hp]);return result};
                            for(let i=0;i<480&&g.phase==='wave';i++)advance(1/60);
                            return {phase:g.phase,clock:g.waveClock,hpBefore:hp,hpAfter:u.hp,hits};}""")
                    pg.screenshot(path=a.out/(name+'.png'))
                results.append(row)
                (a.out/'results.json').write_text(json.dumps(results,indent=2,ensure_ascii=False)+'\n')
                ctx.close()
        browser.close()
