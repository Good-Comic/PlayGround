// Run inside Chromium immediately after the first simulation step following Continue.
module.exports = function followGuard({ ids, seconds }) {
  const game = ageOfAsh.game;
  const core = game.getTownCenter();
  const cx = core.x + core.w / 2;
  const cy = core.y + core.h / 2;
  const radius = Math.hypot(core.w, core.h) / 2 + 1;
  const distance = entity => Math.hypot(entity.x - cx, entity.y - cy);
  const start = game.time;
  const hpBefore = core.hp;
  const rows = ids.map(id => {
    const unit = game.units.find(unit => unit.id === id);
    const initial = distance(unit);
    return { unit, initial, closest: initial, traveled: 0, previous: [unit.x, unit.y],
      firstInside: initial <= radius ? start : null, path: [], hits: [], contacts: [], lastTarget: null };
  });
  const apply = game.applyDamage;
  game.applyDamage = function (target, amount, source, ...args) {
    const row = rows.find(row => row.unit === source);
    const before = target.hp;
    const result = apply.call(this, target, amount, source, ...args);
    if (row && target.team === 'enemy' && before > target.hp &&
        source.tacticalOrder?.protectedId === core.id && !source.manualAttack) {
      row.hits.push({ time: this.time, target: target.id, type: target.type,
        targetDistance: distance(target), damage: Math.min(before, before - target.hp), killed: !target.alive });
    }
    return result;
  };
  try {
    for (let step = 0; step <= seconds * 60; step++) {
      if (step) advance(1 / 60);
      for (const row of rows) {
        const { unit } = row;
        if (!unit.alive) continue;
        const [x, y] = row.previous;
        const current = distance(unit);
        row.traveled += Math.hypot(unit.x - x, unit.y - y);
        row.previous = [unit.x, unit.y];
        row.closest = Math.min(row.closest, current);
        if (row.firstInside === null && current <= radius) row.firstInside = game.time;
        const target = unit.target?.alive ? unit.target.id : null;
        const guard = unit.tacticalOrder?.protectedId ?? null;
        if (target !== row.lastTarget) {
          row.contacts.push({ time: game.time, target, state: unit.state, guard });
          row.lastTarget = target;
        }
        if (step % 15 === 0) row.path.push({ time: game.time, x: unit.x, y: unit.y,
          distance: current, state: unit.state, target, guard, orderFailure: unit.orderFailure ?? null });
      }
      if (game.phase === 'defeat') break;
    }
  } finally {
    game.applyDamage = apply;
  }
  return {
    start, end: game.time, radius, protectedId: core.id, hpBefore, hpAfter: core.hp, phase: game.phase,
    guards: rows.map(({ unit, previous, lastTarget, ...row }) => ({
      id: unit.id, alive: unit.alive, guardAtEnd: unit.tacticalOrder?.protectedId ?? null,
      orderFailure: unit.orderFailure ?? null, ...row
    }))
  };
};
