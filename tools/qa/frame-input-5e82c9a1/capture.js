window.__captureFrame=(g,u,tx,ty,range)=>{
 const copy=x=>JSON.parse(JSON.stringify(x));
 const fields=v=>({id:v.id,x:v.x,y:v.y,team:v.team,type:v.type,state:v.state,alive:v.alive,radius:v.typeDef.radius||.24,heading:copy(v._heading||null),yield:copy(v._yieldTo||null),trafficPriority:v._trafficPriority,avoid:v._avoidCrowdUntil,target:v.target?.id,unitRange:g.unitRange(v)});
 const nearby=g.crowd&&u._avoidCrowdUntil>g.time?g.crowd.nearby(u,2):[];
 const occupied=nearby.filter(v=>{if(['idle','hold','gather'].includes(v.state))return true;if(v.team!==u.team||v.state!=='attack'||!v.target?.alive||v.target.team===v.team)return false;const r=g.unitRange(v)+(v.target.w?(v.team==='player'?-.1:0):(v.target.typeDef.radius||.2));return g.distanceTo(v,v.target)<=r;});
 const walk=(x,y)=>g.isWalkable(x,y,u)&&occupied.every(v=>{const r=(u.typeDef.radius||.24)+(v.typeDef.radius||.24);return Math.abs(x-v.x)>=r||Math.abs(y-v.y)>=r||Math.hypot(x-v.x,y-v.y)>=r;});
 walk.segment=(a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,len=dx*dx+dy*dy,step=Math.sqrt(len);return occupied.every(v=>{const r=(u.typeDef.radius||.24)+(v.typeDef.radius||.24)-.015;if(Math.abs(v.x-a.x)>r+step||Math.abs(v.y-a.y)>r+step)return true;const t=len?Math.max(0,Math.min(1,((v.x-a.x)*dx+(v.y-a.y)*dy)/len)):0;return Math.hypot(v.x-a.x-t*dx,v.y-a.y-t*dy)>=r;})&&g.segmentWalkable(a,b,u);};
 const native=window.__findPath(u,{x:tx,y:ty},walk,g.world.size,{range});
 const pts=[{x:u.x,y:u.y},...native.points],n=pts.length,d=Array(n).fill(Infinity),parent=Array(n).fill(-1),checks=[];d[0]=0;
 // 只比較同一條路線節點的合法直連，不宣稱全域最短，也不套用至遊戲。
 for(let b=1;b<n;b++)for(let a=0;a<b;a++){const legal=walk(pts[b].x,pts[b].y)&&walk.segment(pts[a],pts[b]);checks.push({a,b,legal});const cost=d[a]+Math.hypot(pts[b].x-pts[a].x,pts[b].y-pts[a].y);if(legal&&cost<d[b]){d[b]=cost;parent[b]=a;}}
 const candidate=[];for(let i=n-1;i>=0;i=parent[i]){candidate.push(pts[i]);if(i===0)break;}candidate.reverse();
 window.__frameCapture={at:g.time,sourceSnapshot:g.snapshot(),mover:fields(u),goal:{x:tx,y:ty,range},units:g.units.map(fields),neighbours:nearby.map(fields),occupied:occupied.map(fields),native,checks,candidate,candidateLength:d[n-1],nativeLength:pts.slice(1).reduce((s,p,i)=>s+Math.hypot(p.x-pts[i].x,p.y-pts[i].y),0),semantics:'使用同幀既有點與segment碰撞謂詞；僅比較原路徑節點直連，非全域最短或後續動態可走保證'};
};
