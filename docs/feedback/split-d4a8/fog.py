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
        page.add_init_script('localStorage.setItem("riftwatch.playtest.v227.run.v1",'+json.dumps(raw.decode())+')')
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
    page.click("#btn-continue",timeout=15000)
    log(page.evaluate("""()=>{
      const {game:g,ui}=ageOfAsh;
      window.unit=id=>g.units.find(u=>u.id===id);
      window.point=id=>{
        let u=unit(id),p=g.screenPos(u.x,u.y),x=Math.round(p.x),y=Math.round(p.y-18*g.camera.zoom);
        return [x,y,g.pickAt(x,y)?.id]
      };
      window.subject=unit(120);
      window.read=()=>{
        ui.update(g);
        const panel=document.querySelector('#command-readback');
        return {time:g.waveClock,alive:subject.alive,visible:g.isVisible(subject),
          selected:g.selection.map(u=>u.id),manual:unit(113)?.manualAttack,target:unit(113)?.target?.id??null,
          hud:panel.innerText,focus:document.activeElement.id}
      };
      for(let i=0;i<227;i++)tick(.05);
      return [ageOfAsh.playtestBuild,read()]
    }"""))
    def click(uid,btn):
        x,y,hit=page.evaluate(f'point({uid})')
        log([uid,btn,x,y,hit])
        assert hit==uid
        page.mouse.click(x,y,button=btn)
        state=page.evaluate('read()')
        log(state)
        assert state['selected']==[113]
        if btn=='right':assert state['manual'] and state['target']==uid
    click(113,'left')
    click(120,'right')
    for i in range(4):
        s=page.evaluate('tick(.05);read()')
        log(s)
        if not s['visible'] and s['target']!=120:break
    page.screenshot(path=out/(name+'.png'))
    assert s['alive'] and not s['visible'] and s['target']!=120
    click(119,'right')
    log(page.evaluate('tick(.05);read()'))
    browser.close()
