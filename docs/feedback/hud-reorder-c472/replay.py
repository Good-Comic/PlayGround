"""從候選分支根目錄執行，參數為上輪封存的 input.json.gz。"""
import gzip
import hashlib
import json
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright

out = Path(__file__).resolve().parent
raw = gzip.decompress(Path(sys.argv[1]).read_bytes())
digest = hashlib.sha256(raw).hexdigest()
assert digest == 'eb7fd76841114c9d06e0ac3c811a58a946774812e77b0627296ed9eb36e5c0c0'
report = {'存檔雜湊': digest, '畫面座標': [912, 397], '事件': {}, '瀏覽器錯誤': []}
with ThreadingHTTPServer(('127.0.0.1', 0), SimpleHTTPRequestHandler) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    report['Chromium'] = browser.version
    page = browser.new_page(viewport={'width': 1440, 'height': 900})
    page.on('pageerror', lambda e: report['瀏覽器錯誤'].append(str(e)))
    page.add_init_script('localStorage.setItem("riftwatch.run.v1",' + json.dumps(raw.decode()) + ')')
    page.goto(f'http://127.0.0.1:{server.server_port}/')
    page.select_option('#setup-locale', 'zh-Hant')
    page.evaluate("""() => {
        const {game, ui} = ageOfAsh;
        window.step = game.update.bind(game);
        game.update = () => {};
        window.advance = n => { for(let i = 0; i < n; i++) step(1/60); ui.update(game); };
        window.snapshot = () => ({
            time:game.waveClock, hero:game.hero.id, heroAlive:game.hero.alive,
            selected:game.selection.map(u => u.id), state:game.hero.state,
            manual:game.hero.manualAttack, target:game.hero.target?.id ?? null,
            targetType:game.hero.target?.type ?? null, trackedAlive:window.tracked?.alive,
            trackedHP:window.tracked?.hp, label:document.querySelector('#selection-sub').textContent
        });
    }""")
    page.click('#btn-continue')
    page.keyboard.press('Tab')
    page.evaluate('advance(1)')
    page.keyboard.down('s')
    page.evaluate('advance(120)')
    page.keyboard.up('s')
    page.keyboard.press('Tab')

    def click_command(command):
        page.locator(f'[data-command="{command}"]').click()
        page.evaluate('advance(1)')

    def record(key):
        report['事件'][key] = page.evaluate('snapshot()')

    click_command('hold')
    click_command('hero:aegis')
    page.mouse.move(912, 397)
    page.evaluate('advance(1)')
    page.mouse.click(912, 397, button='right')
    page.evaluate('advance(1)')
    page.evaluate('window.tracked=ageOfAsh.game.hero.target; void 0')
    record('指定敵軍')
    click_command('hold')
    record('改令固守')
    page.mouse.click(912, 397, button='right')
    page.evaluate('advance(1)')
    record('再次指定')
    report['死亡觀測'] = page.evaluate("""() => {
        for(let i=0; i<1200; i++){
            const before = snapshot(); step(1/60);
            if(!tracked.alive) {
                ageOfAsh.ui.update(ageOfAsh.game);
                return {before, after:snapshot(), frames:i+1};
            }
            ageOfAsh.ui.update(ageOfAsh.game);
        }
        return {after:snapshot(),frames:1200};
    }""")
    if 'before' not in report['死亡觀測']:
        report['受控死亡'] = page.evaluate("""() => {
            const {game,ui} = ageOfAsh;
            const before = snapshot();
            game.applyDamage(tracked, tracked.hp + (tracked.shield || 0) + 100, null);
            ui.update(game);
            const after = snapshot();
            advance(1);
            return {before,after,next:snapshot()};
        }""")
    page.screenshot(path=out/'after.png')
    (out/'events.json').write_text(json.dumps(report, ensure_ascii=False, indent=2)+'\n')
    browser.close()

events = report['事件']
first, hold, again = events.values()
assert first['manual'] and first['label'] == '指定目標：弓騎兵'
assert hold['trackedAlive'] and not hold['manual'] and hold['target'] is None and hold['label'] == '固守陣地'
assert again['target'] == first['target'] and again['label'] == first['label']
death = report.get('受控死亡', report['死亡觀測'])
assert death['before']['target'] == first['target'] and death['before']['label'] == first['label']
assert not death['after']['trackedAlive'] and death['after']['label'] != first['label']
assert death['after']['heroAlive'] and death['after']['selected'] == [first['hero']]
assert not report['瀏覽器錯誤']
