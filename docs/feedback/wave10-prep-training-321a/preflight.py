"""第十波備戰軍事人口預檢 / Wave 10 preparation capacity preflight."""
import argparse
import gzip
import json
from functools import partial
from hashlib import sha256
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass


parser = argparse.ArgumentParser()
parser.add_argument('build', type=Path)
parser.add_argument('archive', type=Path)
parser.add_argument('out', type=Path)
args = parser.parse_args()
args.out.mkdir(parents=True, exist_ok=True)
raw = gzip.decompress(args.archive.read_bytes())
save = json.loads(raw)
assert save['phase'] == 'boon' and save['waveIndex'] == 8

with ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=str(args.build.resolve()))) as server:
    Thread(target=server.serve_forever, daemon=True).start()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
        context = browser.new_context(viewport={'width': 1440, 'height': 900})
        context.add_init_script("localStorage.setItem('riftwatch.playtest.v227.run.v1'," + json.dumps(raw.decode()) + ");")
        page = context.new_page()
        errors = []
        page.on('pageerror', lambda exc: errors.append(str(exc)))
        page.goto(f'http://127.0.0.1:{server.server_address[1]}/')
        page.wait_for_function("typeof ageOfAsh !== 'undefined' && /^SHA256_MATCH_/.test(ageOfAsh.playtestBuild?.resourceVerification || '')")
        page.select_option('#setup-locale', 'zh-Hant')
        page.evaluate("""async () => {
          const {game:g,ui}=ageOfAsh;
          const {manualTrainingState}=await import(new URL('js/training-feedback.js',location.href));
          window.advance=g.update.bind(g);
          g.update=()=>{};
          window.preflight=()=>{
            const producers=g.buildings.filter(b=>b.alive&&b.team==='player'&&b.construction>=1&&g.trainableFor(b).length);
            return {at:g.time, phase:g.phase, prep:g.prepTimer, civ:g.civ.id, wave:g.waveIndex+1,
              resources:{...g.resources}, housing:g.popCap, civCap:g.effects.militaryPopCap,
              military:g.militaryPopulation, queued:g.queuedPopulation(false), cap:g.militaryPopCap,
              economic:g.economicPopulation,economicCap:g.economicPopCap,
              spearIds:g.units.filter(u=>u.alive&&u.team==='player'&&u.type==='spearman').map(u=>u.id),
              buildings:producers.map(b=>({id:b.id,type:b.type,
                queue:b.queue.map(q=>({...q})),
                options:g.trainableFor(b).map(type=>({type,...manualTrainingState(g,b,type)}))}))};
          };
        }""")
        page.click('#btn-continue')
        page.locator('.boon-card').nth(save['boonChoices'].index('night_watch')).click()
        page.click('#btn-claim')
        start = page.evaluate('preflight()')
        assert start['phase'] == 'prep' and start['wave'] == 10, start

        def click_entity(entity_id):
            point = page.evaluate("""async id=>{
              const {game:g}=ageOfAsh;
              const {defenseClickPoint}=await import(new URL('js/core-defense.js',location.href));
              const e=[...g.buildings,...g.units].find(x=>x.alive&&x.id===id);
              g.focusAt(e.x+(e.w||0)/2,e.y+(e.h||0)/2);
              for(let i=0;i<92;i++)g.updateCamera(1/60);
              return defenseClickPoint(g,e,p=>document.elementFromPoint(p.x,p.y)?.id==='game');
            }""", entity_id)
            assert point, entity_id
            page.mouse.click(point['x'], point['y'])

        # During the baseline opening, the western group receives exactly the original ground order.
        click_entity(137)
        page.keyboard.down('Shift')
        try:
            click_entity(142)
            click_entity(206)
        finally:
            page.keyboard.up('Shift')
        ground = page.evaluate("""() => {
          const {game:g,renderer}=ageOfAsh;
          g.focusAt(16.5,29.5);
          for(let i=0;i<92;i++)g.updateCamera(1/60);
          if(g.selection.map(u=>u.id).join(',')!=='137,142,206')return null;
          const p=renderer.screen(g,15.5,30.5),x=Math.round(p.x),y=Math.round(p.y);
          return document.elementFromPoint(x,y)?.id==='game'&&!g.pickAt(x,y)?{x,y}:null;
        }""")
        assert ground
        page.mouse.click(ground['x'], ground['y'], button='right')
        assert page.evaluate("ageOfAsh.game.selection.every(u=>u.targetPos?.manualGroundMove)")

        click_entity(109)
        button = page.locator('[data-command="train:mangonel"]')
        button.wait_for()
        active = {'status': button.get_attribute('data-training-status'), 'tooltip': button.get_attribute('title')}
        assert active['status'] == 'population', active
        before = page.evaluate('preflight()')
        button.click()
        after = page.evaluate('preflight()')
        page.screenshot(path=args.out/'workshop-blocked.png')

        observed = page.evaluate("""() => {
          const {game:g,ui}=ageOfAsh, initialTime=g.time, points=[], open=[];
          let key=null;
          for(let frame=0;frame<3601;frame++){
            const state=preflight();
            const prepElapsed=state.at-initialTime;
            for(const b of state.buildings)for(const option of b.options){
              if(state.phase==='prep'&&option.type!=='villager'&&option.status==='ready')
                open.push({prepElapsed,building:b.id,type:option.type,seconds:option.seconds,
                  secondsIncludingQueue:option.seconds+b.queue.reduce((n,q)=>n+Math.max(0,q.remaining),0),prepLeft:state.prep});
            }
            const signature=JSON.stringify([state.phase,state.military,state.queued,state.cap,
              state.buildings.map(b=>[b.id,b.queue.map(q=>q.type),b.options.map(o=>o.status)])]);
            if(signature!==key)points.push({prepElapsed,...state});
            key=signature;
            if(state.phase!=='prep'){ui.update(g);return {frames:frame,points,open};}
            advance(1/60);
          }
          throw Error('未能完成備戰倒數 / preparation did not advance to wave');
        }""")
        page.screenshot(path=args.out/'wave-start.png')
        evidence = {'build': json.loads((args.build/'build-metadata.json').read_text())['commit'],
                    'inputSHA256': sha256(raw).hexdigest(), 'chromium': browser.version, 'start': start,
                    'attempt': {'building': 109, 'unit': 'mangonel', 'commandSent': True,
                                'accepted': before != after, 'ui': active, 'before': before, 'after': after},
                    'observed': observed, 'pageErrors': errors}
        (args.out/'result.json').write_text(json.dumps(evidence, indent=2, ensure_ascii=False)+'\n')
        assert not errors, errors
        print(json.dumps({'military': start['military'], 'queued': start['queued'], 'cap': start['cap'],
                          'commandAccepted': evidence['attempt']['accepted'], 'frames': observed['frames'],
                          'openingFrames': len(observed['open'])}, ensure_ascii=False))
