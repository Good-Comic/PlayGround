const assert = require('node:assert/strict');
const fs = require('node:fs');
const { source, snapshot, results } = JSON.parse(fs.readFileSync(process.argv[2]));
assert.equal(results.length, 5);
const baseline = results[0];
const round = value => Number(value.toFixed(3));
const cases = results.map(row => {
  assert.deepEqual(row.initial, baseline.initial);
  assert.deepEqual(row.errors, []);
  assert.equal(row.followKill.target, 161);
  assert.equal(row.followKill.tick, baseline.followKill.tick);
  assert.equal(row.actions[0].status, 'accepted');
  assert.equal(row.actions[1].status, 'accepted');
  const repairs = row.actions.filter(action => action.name === 'repair' && action.status === 'accepted');
  const actualHealing = repairs.reduce((total, action) => total + action.after.hp - action.before.hp, 0);
  const wood = repairs.reduce((total, action) => total + action.before.wood - action.after.wood, 0);
  const afterSecondGuard = row.outcome.hits.filter(hit => hit.tick > row.followKill.tick);
  const coreDamage = row.outcome.hits.filter(hit => hit.target === 1).reduce((total, hit) => total + hit.damage, 0);
  assert(Math.abs(row.initial.core + actualHealing - coreDamage - row.outcome.hp) < 0.001);
  return {
    label: row.plan.label, afterSecondGuardAt: row.followKill.tick / 60, endedAt: row.clock.at,
    result: row.outcome.phase, coreHP: round(row.outcome.hp), coreDamage: round(coreDamage),
    actualHealing, wood, repairs: repairs.length,
    bossDamageByCatapults: round(afterSecondGuard.filter(hit => hit.target === 171 && [131,159].includes(hit.source))
      .reduce((total, hit) => total + hit.damage, 0)),
    bossHitsFromCatapults: afterSecondGuard.filter(hit => hit.target === 171 && [131,159].includes(hit.source)),
    threats: row.outcome.threats, commands: row.actions.slice(2),
  };
});
console.log(JSON.stringify({ source, snapshot, cases }, null, 2));
