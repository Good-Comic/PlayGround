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
    page.set_default_timeout(5000)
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
        window.advance=n=>{for(let i=0;i<n;i++)tick(.05);ui.update(g)};
        window.statusNow=()=>({phase:g.phase,wave:g.waveIndex,clock:g.waveClock,hp:g.getTownCenter()?.hp??0,
            hero:g.hero?.id,selected:g.selection.map(u=>u.id),manual:g.hero?.manualAttack,target:g.hero?.target?.id,
            label:document.querySelector('#selection-sub').textContent});
    }""")
    page.click('#btn-continue')
    result=page.evaluate("""()=>{
      const g=ageOfAsh.game
      advance(405)
      const a=g.units.find(u=>u.id===62),w=g.units.find(u=>u.id===47)
      if(!a.eventFlags.includes('fire')||!g.waveEventActive||!w.alive)throw Error('編隊或工人失效')
      const natural=[g.waveEvent.id,g.waveClock,a.id,w.id]
      g.units=[a,w];g.buildings=[g.getTownCenter()];g.effects.sandstorm=10
      a.y=w.y
      const trials=[]
      for(const [distance,previous] of [[6.5,true],[6.5,false],[4,false]]){
        a.x=w.x+distance;a.y=w.y;a.cooldown=0;a.retargetTimer=previous?1:0;a.target=previous?w:null
        g.projectiles=[]
        g.updateEnemy(a,.05)
        trials.push([distance,previous,a.target===w,g.projectiles.length])
      }
      return {natural,trials}
    }""")
    log(result)
    assert result['trials']==[[6.5,True,False,0],[6.5,False,False,0],[4,False,True,1]]
    assert not any('錯誤' in e for e in events)
    browser.close()
