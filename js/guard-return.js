// 人工集火暫存原護衛；不保留巡邏／攻擊移動，也不更改索敵政策。
export function validGuardOrder(order, size) {
  const point = p => p && Number.isFinite(p.x) && Number.isFinite(p.y) && p.x >= 0 && p.y >= 0 && p.x < size && p.y < size;
  return order?.type === 'guard' && point(order.destination) && point(order.origin) && [0,1].includes(order.leg) && Number.isSafeInteger(order.protectedId);
}
export function suspendGuard(g, u) {
  const order = u.suspendedGuard || u.tacticalOrder;
  u.suspendedGuard = validGuardOrder(order, g.world.size) ? JSON.parse(JSON.stringify(order)) : null;
}
export function resumeGuard(g, u) {
  const order = u.suspendedGuard;
  u.suspendedGuard = null;
  if (!validGuardOrder(order, g.world.size)) return false;
  const ally = [...g.units, ...g.buildings].find(e => e.id === order.protectedId && e.alive && e.team === 'player');
  if (!ally) return false;
  u.tacticalOrder = { ...order, engaged: false };
  u.target = null; u.targetPos = null; u.manualAttack = false; u.state = 'idle';
  u._nav = null; u._progress = null; u._goalProgress = null; u._yieldTo = null; u.orderFailure = null;
  u._orderScanAt = g.time + .25;
  return true;
}
