// 可選v1存檔延伸：保留已決定的路線與交通／受阻計時，不改尋路規則。
// Optional v1 extension: preserve routing and traffic decisions, never alter pathfinding.
const timers=['_avoidCrowdUntil','_stuckTimer','_lastTargetDist'];
const maps=['blockedTargets','unreachableResources','unreachableDropoffs'];
const point=(p,size)=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.y>=0&&p.x<=size&&p.y<=size;
const finite=(o,keys)=>o&&keys.every(k=>Number.isFinite(o[k]));
const nonnegative=n=>Number.isFinite(n)&&n>=0;
export function movementSnapshot(u) {
  const result={};
  for(const key of ['_nav','_heading','_progress','_goalProgress','_yieldTo','_trafficPriority','_recalculated',...timers,...maps])
    if(u[key]!==undefined)result[key]=structuredClone(u[key]);
  return result;
}
export function restoreMovement(u, data, size) {
  if(!data||typeof data!=='object')return;
  for(const key of ["_nav","_heading","_progress","_goalProgress","_yieldTo"])if(data[key]===null)u[key]=null;
  const n=data._nav;
  if(n&&finite(n,['tx','ty','range','retryAt','stalled'])&&point({x:n.tx,y:n.ty},size)&&n.range>=0&&n.range<=size*2&&n.retryAt>=0&&n.stalled>=0
    &&['pending','ready','unreachable'].includes(n.status)&&Array.isArray(n.points)&&n.points.length<=512&&n.points.every(p=>point(p,size))&&(!n.goal||point(n.goal,size))) {
    u._nav={tx:n.tx,ty:n.ty,range:n.range,retryAt:n.retryAt,stalled:n.stalled,status:n.status,points:n.points.map(p=>({x:p.x,y:p.y}))};
    if(typeof n.crowdDetour==="boolean")u._nav.crowdDetour=n.crowdDetour;
    if(n.goal)u._nav.goal={x:n.goal.x,y:n.goal.y};
    if(nonnegative(n.expanded))u._nav.expanded=n.expanded;
  }
  if(finite(data._heading,['x','y'])&&Math.hypot(data._heading.x,data._heading.y)<=1.000001)u._heading={x:data._heading.x,y:data._heading.y};
  const p=data._progress;
  if(point(p,size)&&nonnegative(p.at)){u._progress={x:p.x,y:p.y,at:p.at};if(nonnegative(p.waitedAt))u._progress.waitedAt=p.waitedAt;}
  const goal=data._goalProgress;
  if(finite(goal,['distance','at'])&&goal.distance>=0&&goal.at>=0)u._goalProgress={distance:goal.distance,at:goal.at};
  const y=data._yieldTo;
  if(finite(y,['id','priority','until','dx','dy'])&&Number.isSafeInteger(y.id)&&y.id>0&&Number.isSafeInteger(y.priority)&&y.priority>0&&y.until>=0&&Math.abs(y.dx)<=size&&Math.abs(y.dy)<=size)u._yieldTo={id:y.id,priority:y.priority,until:y.until,dx:y.dx,dy:y.dy};
  if(Number.isSafeInteger(data._trafficPriority)&&data._trafficPriority>0)u._trafficPriority=data._trafficPriority;
  if(typeof data._recalculated==='boolean')u._recalculated=data._recalculated;
  for(const key of timers)if(nonnegative(data[key]))u[key]=data[key];
  for(const key of maps){if(data[key]===undefined)continue;const entries=data[key]&&typeof data[key]==='object'?Object.entries(data[key]):[];if(entries.length<=512&&entries.every(([id,at])=>/^\d+$/.test(id)&&nonnegative(at)))u[key]=Object.fromEntries(entries);}
}
