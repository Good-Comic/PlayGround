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
        window.advance=n=>{for(let i=0;i<n;i++)tick(.05);ui.update(g)};
        window.statusNow=()=>({phase:g.phase,wave:g.waveIndex,clock:g.waveClock,hp:g.getTownCenter()?.hp??0,
            hero:g.hero?.id,selected:g.selection.map(u=>u.id),manual:g.hero?.manualAttack,target:g.hero?.target?.id,
            label:document.querySelector('#selection-sub').textContent});
    }""")
    page.click('#btn-continue')
    def order(unit,x,y):
        a,b,c,d=page.evaluate("""([id,x,y])=>{
          const g=ageOfAsh.game,u=g.units.find(u=>u.id===id)
          const p=g.screenPos(u.x,u.y),d=g.screenPos(x,y)
          return [p.x,p.y-18*g.camera.zoom,d.x,d.y]
        }""",[unit,x,y])
        page.mouse.click(a,b)
        page.mouse.click(c,d,button='right')
        state=page.evaluate('ageOfAsh.game.selection.map(u=>[u.id,u.state,u.targetPos])')
        log([[a,b,c,d],state])
        assert state[0][:2]==[unit,'move']
    if name!='stay':
        page.evaluate('advance(290)')
        order(56,36,24)
        page.evaluate('advance(70)')
        order(47,30,29)
        page.keyboard.down('ArrowRight')
        page.evaluate('advance(10)')
        page.keyboard.up('ArrowRight')
    log(page.evaluate("""()=>{
      const g=ageOfAsh.game, ignite=g.igniteFire.bind(g), damage=g.damageZone.bind(g)
      window.trace={fires:[],ticks:[],attempts:{},groups:[]}
      const spawn=g.spawnWaveGroup.bind(g)
      g.spawnWaveGroup=group=>{
        const before=new Set(g.units)
        spawn(group)
        trace.groups.push({at:g.waveClock,archers:g.units.filter(u=>!before.has(u)&&u.typeDef.category==='ranged').map(u=>u.id),id:group.fireArcherId})
      }
      g.igniteFire=(s,t)=>{
        trace.attempts[s.id]=(trace.attempts[s.id]||0)+1
        const n=g.zones.length
        ignite(s,t)
        if(g.zones.length>n){
          trace.fires.push({time:g.waveClock,id:s.id,target:t.id,type:t.type,distance:Math.hypot(s.x-t.x,s.y-t.y),sight:s.typeDef.sight*(g.effects.sandstorm>0?.8:1)})
          window.worker=t;window.fire=g.zones.at(-1)
        }
      }
      g.damageZone=z=>{
        const hp=worker.hp
        damage(z)
        if(z===fire)trace.ticks.push({id:z.source.id,time:z.elapsed,loss:hp-worker.hp,dist:Math.hypot(worker.x-z.x,worker.y-z.y)})
      }
      for(let i=0;i<1200&&!trace.fires.length;i++)tick(.05)
      advance(6)
      const p=g.screenPos(worker.x,worker.y),d=g.screenPos(worker.x-4,worker.y+2)
      window.points=[p.x,p.y-18*g.camera.zoom,d.x,d.y]
      return [statusNow(),trace,points,g.pickAt(...points)?.id,worker.hp,worker.state]
    }"""))
    if name!='cover': page.screenshot(path=out/(name+'.png'))
    if name in ('hold','exit'):
        x,y,dx,dy=page.evaluate('points')
        page.mouse.click(x,y)
        page.locator('[data-command="hold"]').click(timeout=2500)
        log(page.evaluate('advance(3);[worker.id,worker.hold,worker.state]'))
        if name=='exit':
            page.mouse.click(dx,dy,button='right')
            log(page.evaluate('ageOfAsh.game.selection.map(u=>[u.id,u.state,u.targetPos])'))
    if name=='dodge':
        x,y,dx,dy=page.evaluate('points')
        page.mouse.click(x,y)
        page.mouse.click(dx,dy,button='right')
        log(page.evaluate('ageOfAsh.game.selection.map(u=>[u.id,u.state,u.targetPos])'))
    log(page.evaluate('advance(80);[trace,worker.hp,worker.state,ageOfAsh.game.units.find(u=>u.id===47)?.hp??0]'))
    if name=="stay": log(page.evaluate('advance(720);trace'))
    browser.close()
