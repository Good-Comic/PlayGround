const fs = require('node:fs');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { chromium, boot, click } = require('../tactical-controls-6d21e8a4/harness.cjs');

async function run(root) {
  const metadata = JSON.parse(fs.readFileSync(root + '/build-metadata.json'));
  for (const [file, hash] of Object.entries(metadata.files)) {
    assert.equal(crypto.createHash('sha256').update(fs.readFileSync(root + '/' + file)).digest('hex'), hash);
  }
  const browser = await chromium.launch({executablePath:'/usr/bin/chromium', headless:true, args:['--no-sandbox']});
  try {
    const {p} = await boot(browser, root);
    await p.click('#btn-continue');
    await p.waitForFunction(() => Number(getComputedStyle(document.querySelector('#menu-screen')).opacity) < .01);
    // 受控占位構造。之後兩道命令都以原生點擊發送。
    const fixture = await p.evaluate(() => {
      const g = ageOfAsh.game, units = g.units.filter(u => u.team === 'player' && u.type === 'militia' && u.alive);
      const [mover, blocker] = units;
      for (let y=5; y<g.world.size-6; y++) for(let x=5; x<g.world.size-6; x++){
        const a={x,y}, goal={x:x+2,y}, clear={x:x+2,y:y+3};
        if(!g.isWalkable(x,y,mover)||!g.segmentWalkable(a,goal,mover)||!g.segmentWalkable(goal,clear,blocker)) continue;
        if(g.units.some(u=>u.alive&&u!==mover&&u!==blocker&&Math.hypot(u.x-goal.x,u.y-goal.y)<4)) continue;
        for(const [u,pos] of [[mover,a],[blocker,goal]]) Object.assign(u,pos,{state:'idle',targetPos:null,target:null,tacticalOrder:null,suspendedGuard:null,guardOrigin:{...pos},stance:'passive',_nav:null});
        g.crowd?.rebuild(g.units);
        window.__resumeNotices=[];
        const toast=g.toast;
        g.toast=function(text,...args){__resumeNotices.push(text);return toast.call(this,text,...args);};
        return {mover:mover.id,blocker:blocker.id,goal,clear};
      }
      throw Error('缺少可用的受控空地');
    });
    const ground = async point => {
      const screen = await p.evaluate(({x,y}) => {
        const g=ageOfAsh.game;g.focusAt(x,y);
        for(let i=0;i<90;i++) g.updateCamera(1/60);
        return g.screenPos(x,y);
      },point);
      await p.mouse.click(screen.x,screen.y,{button:'right'});
    };
    await click(p,fixture.mover);
    await ground(fixture.goal);
    const read = () => p.evaluate(({mover,goal})=>{
      const g=ageOfAsh.game,u=g.units.find(u=>u.id===mover);
      return {state:u.state,target:u.targetPos,distance:Math.hypot(u.x-goal.x,u.y-goal.y),notices:__resumeNotices};
    },fixture);
    const advance = frames => p.evaluate(n=>{for(let i=0;i<n;i++)__advance(1/60);},frames);
    await advance(360);
    const waiting=await read();
    assert.equal(waiting.target?.retryOriginal,true);
    assert.equal(waiting.notices.filter(n=>n==='等待友軍讓出通道，移動命令仍有效。').length,1);
    await click(p,fixture.blocker);
    await ground(fixture.clear);
    await advance(300);
    const finished=await read();
    assert.equal(finished.state,'idle');
    assert(finished.distance < .08);
    console.log(JSON.stringify({source:metadata.commit,files:Object.keys(metadata.files).length,fixture,waiting,finished},null,2));
  } finally {
    await browser.close();
  }
}

run(process.argv[2]).catch(error=>{ console.error(error);process.exitCode=1; });
