() => {
  const live = ageOfAsh.game;
  const saved = JSON.parse(localStorage.getItem('riftwatch.run.v1'));
  const resumed = new live.constructor();
  resumed.restore(saved);
  resumed.inMenu = false;
  const result = { first: {}, samples: [] };
  function describe(g) {
    return {
      queue:g.navigationQueue, zones:g.zones.length,
      shots:g.projectiles.map(p=>[p.source?.id,p.target.id,p.damage]),
      paths:g.units.filter(u=>u.alive && u._nav).map(u=>u.id),
      rng:g.rng.state, boons:g.boons.map(b=>b.id)
    };
  }
  result.live = describe(live);
  result.restored = describe(resumed);
  const keys = new Set();
  for (const u of live.units.filter(u=>u.alive)) {
    const v = resumed.units.find(v=>v.id===u.id);
    for(const key of Object.keys(u)) if(u[key]!=null && v?.[key]==null)keys.add(key);
  }
  result.omitted=[...keys];
  for(let frame=0;frame<=600;frame++) {
    function check(key,a,b,id) {
      if(!(key in result.first) && a!==b) result.first[key]={frame,id,a,b};
    }
    check('rng',live.rng.state >>> 0,resumed.rng.state >>> 0);
    check('core',live.getTownCenter()?.hp,resumed.getTownCenter()?.hp);
    for(const a of live.units) {
      if(!a.alive)continue;
      const b=resumed.units.find(u=>u.id===a.id);
      for(const key of ['x','y','hp','state','cooldown','_stuckTimer'])check(key,a[key],b?.[key],a.id);
      check('target',a.target?.id,b?.target?.id,a.id);
    }
    if(frame%200===0) {
      result.samples.push([frame,live.getTownCenter()?.hp,resumed.getTownCenter()?.hp]);
      if(frame===600)break;
      for(const g of [live,resumed]) { g.heroMark(); g.heroAegis(); }
    }
    tick(.05);
    resumed.update(.05);
  }
  return result;
}
