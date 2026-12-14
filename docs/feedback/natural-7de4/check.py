"""參數一為網站根目錄。提供第二參數原生存檔時驗收目標死亡，否則由第一波開始。"""
import sys, json, gzip, hashlib, functools, threading
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright

out = Path(__file__).resolve().parent
saved = len(sys.argv)>2
name = 'target' if saved else 'campaign'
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
    if not saved:
        page.fill('#setup-seed','Riftwatch7DE4')
        log({k:page.input_value('#setup-'+k) for k in ['civ','biome','seed']})
        page.click('#btn-start')
        for _ in range(360):
            s=page.evaluate('statusNow()')
            log(s)
            if s['phase'] in ('victory','defeat'): break
            if s['phase']=='boon':
                card=page.locator('.boon-card').first
                log({'選擇':card.inner_text()})
                card.click()
                page.click('#btn-claim')
                assert page.evaluate('statusNow().phase') != 'boon'
            if s['phase']=='wave':
                page.keyboard.press('q')
                page.keyboard.press('e')
            page.evaluate('for(let i=0;i<200;i++)tick(0.05)')
        page.screenshot(path=out/'campaign.png')
        assert s['phase'] in ('victory','defeat')
    else:
        page.click('#btn-continue')
        page.keyboard.press('Tab')
        page.evaluate('advance(1)')
        page.keyboard.press('Tab')
        for _ in range(90):
            pos=page.evaluate("""()=>{
                const {game:g,renderer:r}=ageOfAsh;
                for(const u of g.units.filter(u=>u.alive&&u.team==='enemy'&&u.hp<=35).sort((a,b)=>a.hp-b.hp)){
                    const {x,y}=r.screen(g,u.x,u.y);
                    if(x>80&&x<1360&&y>160&&y<660&&g.pickAt(x,y)===u)
                        return {x,y,id:u.id,hp:u.hp,type:u.type};
                }
            }""")
            if pos: break
            page.evaluate('advance(30)')
        log(pos)
        assert pos
        page.mouse.click(pos['x'],pos['y'],button='right')
        page.evaluate('advance(1)')
        log(page.evaluate('statusNow()'))
        page.screenshot(path=out/'before.png')
        result=page.evaluate("""()=>{
            const g=ageOfAsh.game, enemy=g.hero.target;
            for(let i=0;i<1200;i++){
                const before={...statusNow(),hpEnemy:enemy.hp};
                advance(1);
                if(!enemy.alive||!g.hero.manualAttack||g.hero.target!==enemy)
                    return {before,after:{...statusNow(),hpEnemy:enemy.hp,alive:enemy.alive},id:enemy.id};
            }
        }""")
        log(result)
        page.screenshot(path=out/'after.png')
        assert result and result['before']['target']==pos['id']==result['id']
        assert not result['after']['alive'] and result['before']['manual'] and not result['after']['manual']
        assert result['before']['label'].startswith('指定目標') and '指定目標' not in result['after']['label']
        assert result['after']['selected']==[result['before']['hero']]
    browser.close()
