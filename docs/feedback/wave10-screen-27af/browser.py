"""Validate Wave 10 pending Boss save/continue on an exact private build."""
import argparse
import json
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass


parser = argparse.ArgumentParser()
parser.add_argument('build', type=Path)
parser.add_argument('out', type=Path)
args = parser.parse_args()
args.out.mkdir(parents=True, exist_ok=True)

with ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=str(args.build.resolve()))) as server:
    Thread(target=server.serve_forever, daemon=True).start()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
        page = browser.new_page(viewport={'width': 1440, 'height': 900})
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(f'http://127.0.0.1:{server.server_address[1]}/')
        page.wait_for_function("typeof ageOfAsh !== 'undefined' && /^SHA256_MATCH_/.test(ageOfAsh.playtestBuild?.resourceVerification || '')")
        page.click('#btn-start')
        before = page.evaluate("""() => {
          const g=ageOfAsh.game;
          g.update=()=>{};
          // Directed fixture, isolating only blocked deployment from live unit and terrain updates.
          g.waveIndex=9;
          g.pendingWavePlan=null;
          g.startWave();
          g.waveSpawns=[{at:30,gate:0,units:{warlord2:1},spawned:false}];
          g.waveClock=29;
          const check=g.isWalkable.bind(g);
          g.isWalkable=(x,y,u)=>!u?.typeDef?.boss&&check(x,y,u);
          const start={id:g.nextId,rng:g.rng.state>>>0};
          g.updateWave(1);
          g.updateWave(1);
          return {start,rng:g.rng.state>>>0,id:g.nextId,phase:g.phase,group:g.waveSpawns[0]};
        }""")
        assert before['phase']=='wave' and not before['group']['spawned'], before
        assert before['start']=={'id':before['id'],'rng':before['rng']}, before
        page.click('#btn-pause')
        page.click('#btn-save')
        saved = page.evaluate("""() => {
          const s=JSON.parse(localStorage.getItem('riftwatch.playtest.v227.run.v1'));
          return {groups:s.waveSpawns,nextId:s.nextId,rng:s.rngState>>>0,phase:s.phase,clock:s.waveClock,
            units:s.units.map(u=>[u.id,u.x,u.y])};
        }""")
        page.screenshot(path=args.out/'pending-saved.png')
        page.reload()
        page.wait_for_function("typeof ageOfAsh !== 'undefined' && /^SHA256_MATCH_/.test(ageOfAsh.playtestBuild?.resourceVerification || '')")
        page.evaluate('ageOfAsh.game.update=()=>{}')
        page.click('#btn-continue')
        loaded=page.evaluate("""() => {
          const g=ageOfAsh.game;
          return {groups:g.waveSpawns,nextId:g.nextId,rng:g.rng.state>>>0,phase:g.phase,clock:g.waveClock,
            units:g.units.map(u=>[u.id,u.x,u.y])};
        }""")
        assert loaded==saved,(loaded,saved)
        released=page.evaluate("""() => {
          const g=ageOfAsh.game;
          g.updateWave(0.5);
          const early=!!g.bossAlive;
          g.updateWave(0.5);
          g.updateWave(1);
          return {early,phase:g.phase,group:g.waveSpawns[0],count:g.units.filter(u=>u.alive&&u.type==='warlord2').length,
            bossId:g.bossAlive?.id,rng:g.rng.state};
        }""")
        assert not released['early'] and released['count']==1 and released['group']['spawned'], released
        assert released['bossId']==saved['nextId'] and not errors, (released,errors)
        page.screenshot(path=args.out/'deployed-after-continue.png')
        print(json.dumps(dict(chromium=browser.version,before=before,saved=saved,loaded=loaded,
                              released=released,pageErrors=errors),ensure_ascii=False,indent=2))
