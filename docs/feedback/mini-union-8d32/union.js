// 僅用於隔離的 UI 實例，保留原方法處理首次、尺寸、視距及多來源變更。
function localSight(game, w, h) {
  const fog = this.minimapFog, s = this.minimapSightShapes;
  const full = () => this.fullSight(game, w, h);
  if (!fog || this.minimapSightSource !== fog || fog.width !== w || fog.height !== h) return full();
  const size = game.world.size;
  let moved = -1, nx, ny, i = 0;
  for (const group of [game.units, game.buildings]) {
    for (const e of group) {
      if (!e.alive || e.team !== 'player') continue;
      const x = (e.x + (e.w || 0) / 2) / size * w;
      const y = (e.y + (e.h || 0) / 2) / size * h;
      const r = game.sightRadius(e) / size;
      if (s[i+2] !== r*w || s[i+3] !== r*h) return full();
      if (x !== s[i] || y !== s[i+1]) {
        if (moved >= 0) return full();
        moved = i;
        nx = x;
        ny = y;
      }
      i += 4;
    }
  }
  if (s.length !== i) return full();
  if (moved < 0) return fog;
  const rx = s[moved+2], ry = s[moved+3];
  const box = (x,y) => [Math.floor(x-rx)-2, Math.floor(y-ry)-2,
                         Math.ceil(x+rx)+2, Math.ceil(y+ry)+2];
  const a = box(s[moved],s[moved+1]), b = box(nx,ny);
  const target = fog.getContext('2d');
  const scratch = this.unionScratch ??= document.createElement('canvas');
  if (scratch.width !== w) scratch.width = w;
  if (scratch.height !== h) scratch.height = h;
  const ctx = scratch.getContext('2d');
  this.minimapSightSource = null;
  s[moved] = nx;
  s[moved+1] = ny;
  // 保持整張畫布座標，不讓裁剪邊界改變橢圓的反鋸齒結果。
  const regions = [a,b].map(([x,y,r,d]) => {
    x = Math.max(0,x);
    y = Math.max(0,y);
    return [x,y,Math.min(w,r)-x,Math.min(h,d)-y];
  }).filter(r => r[2]>0 && r[3]>0);
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#10150e';
  for (const region of regions) ctx.fillRect(...region);
  ctx.globalCompositeOperation = 'destination-out';
  for (let j=0; j<i; j+=4) {
    const x=s[j], y=s[j+1], u=s[j+2], v=s[j+3];
    const hits = r => x+u+2>r[0] && x-u-2<r[2] && y+v+2>r[1] && y-v-2<r[3];
    if (!hits(a) && !hits(b)) continue;
    ctx.beginPath();
    ctx.ellipse(x,y,u,v,0,0,2*Math.PI);
    ctx.fill();
  }
  target.globalCompositeOperation = 'source-over';
  for (const region of regions) {
    target.clearRect(...region);
    target.drawImage(scratch,...region,...region);
  }
  this.localCount++;
  this.minimapSightSource = fog;
  return fog;
}
