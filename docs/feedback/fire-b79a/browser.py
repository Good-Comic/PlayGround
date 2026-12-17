"""重用同一版本測試器的本機伺服器與原生存檔載入。"""
import sys, json, gzip, hashlib, functools, threading
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright

out = Path(__file__).resolve().parent
saved = len(sys.argv)>2
name = sys.argv[3]
events = []
def log(data):
    events.append(data)
    (out/(name+'.json')).write_text(json.dumps(events,ensure_ascii=False,indent=2)+'\n')

handler = functools.partial(SimpleHTTPRequestHandler,directory=sys.argv[1])
with ThreadingHTTPServer(('127.0.0.1',0),handler) as server, sync_playwright() as pw:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1440,'height':900})
    page.on('pageerror',lambda e:log({'錯誤':str(e)}))
    log({'Chromium':browser.version})
    if saved:
        raw=gzip.decompress(Path(sys.argv[2]).read_bytes())
        log({'SHA256':hashlib.sha256(raw).hexdigest()})
        page.add_init_script('localStorage.setItem("riftwatch.run.v1",'+json.dumps(raw.decode())+')')
    page.goto(f'http://127.0.0.1:{server.server_port}/')
    page.select_option('#setup-locale','zh-Hant')
    page.evaluate("""()=>{
        const {game:g,ui,renderer:r}=ageOfAsh;
        window.tick=g.update.bind(g); g.update=()=>{};
        window.advance=n=>{for(let i=0;i<n;i++)tick(1/60);ui.update(g)};
        window.statusNow=()=>({phase:g.phase,wave:g.waveIndex,clock:g.waveClock,hp:g.getTownCenter()?.hp??0,
            hero:g.hero?.id,selected:g.selection.map(u=>u.id),manual:g.hero?.manualAttack,target:g.hero?.target?.id,
            label:document.querySelector('#selection-sub').textContent});
    }""")
    page.click('#btn-continue')
    log(page.evaluate("""()=>{
      const {game:g}=ageOfAsh
      const group={gate:0,at:0,spawned:true,eventFlags:['fire'],units:{archer:2}}
      g.waveSpawns.push(group)
      g.spawnWaveGroup(group)
      const a=g.units.find(v=>v.id===group.fireArcherId)
      const u=g.units.find(v=>v.id===113)
      g.projectiles=[]
      g.spawnProjectile(u.x,u.y,u,1,'enemy',1,a)
      tick(1/60)
      const z=g.zones.find(v=>v.kind==='fire')
      const apply=g.applyDamage.bind(g)
      const hits=[]
      g.applyDamage=(v,n,s)=>{
        const hp=v.hp,ret=apply(v,n,s)
        if(v===u&&a===s&&n===8)hits.push([z.elapsed,hp-v.hp])
        return ret
      }
      window.read=()=>({phase:g.phase,hp:u.hp,elapsed:z.elapsed,hits,inside:Math.hypot(z.x-u.x,z.y-u.y)<=1})
      const p=g.screenPos(u.x,u.y),dest=g.screenPos(u.x-3,u.y+1)
      window.points=[p.x,p.y-18*g.camera.zoom,dest.x,dest.y]
      return [read(),points]
    }"""))
    page.evaluate('advance(45)')
    page.screenshot(path=out/(name+'.png'))
    if name.startswith('dodge'):
        x,y,dx,dy=page.evaluate('points')
        page.mouse.click(x,y)
        page.mouse.click(dx,dy,button='right')
        log(page.evaluate('ageOfAsh.game.selection.map(u=>[u.id,u.state])'))
    page.evaluate('advance(14);ageOfAsh.game.waveEndTimer=.005;advance(1)')
    state=page.evaluate('read()')
    log(state)
    assert state['phase']=='boon'
    page.locator('.boon-card').first.click(timeout=3500)
    assert page.evaluate('advance(120);read()')==state
    page.click('#btn-claim',timeout=3500)
    for i in range(4):
        s=page.evaluate('advance(1);read()')
        log(s)
        page.evaluate('advance(59)')
    assert len(s['hits'])==(1 if name.startswith('dodge') else 4)
    assert all(abs(t-i)<1e-8 and loss==5 for i,(t,loss) in enumerate(s['hits'],1))
    assert not any('錯誤' in e for e in events)
    browser.close()
