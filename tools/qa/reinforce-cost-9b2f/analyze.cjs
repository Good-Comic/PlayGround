const assert = require('node:assert/strict');
const fs = require('node:fs');
const { source, snapshot, results } = JSON.parse(fs.readFileSync(process.argv[2]));
assert.equal(results.length, 3);
const report = results.map((row, index) => {
  const [training, first, counter] = row.actions;
  assert.deepEqual(row.initial, results[0].initial);
  assert.deepEqual(row.errors, []);
  assert.deepEqual(first.accepted, [131, 133]);
  assert.equal(counter.after.targetId, 135);
  const { hits, births, phase, hp, rams } = row.outcome;
  const added = training.after.queue.length - training.before.queue.length;
  assert.equal(added, [0, 1, 4][index]);
  assert.equal(births.length, added);
  assert.equal(training.status, index === 0 ? 'rejected' : 'accepted');
  const recruits = births.map(unit => ({ ...unit, bornAt: unit.tick / 60,
    damage: hits.filter(hit => hit.source === unit.id).reduce((total, hit) => total + hit.damage, 0) }));
  const coreDamage = hits.filter(hit => hit.target === 1);
  const kill = coreDamage.find(hit => hit.fatal);
  assert.equal(Boolean(kill), phase === 'defeat');
  assert(Math.abs(row.initial.core - hp - coreDamage.reduce((n, hit) => n + hit.damage, 0)) < 0.001);
  return { item: index + 1, plan: row.plan.label, hud: training.hud, queue: added, paid: training.paid,
    shortfall: Object.fromEntries(Object.entries(training.before.cost).map(([r, cost]) =>
      [r, Math.max(0, cost - training.before.resources[r])])),
    recruits, coreHP: hp, phase, endAt: row.clock.at, defeatedBy: kill?.source ?? null,
    killed: hits.filter(hit => hit.target !== 1 && hit.fatal), rams };
});
console.log(JSON.stringify({ source, snapshot, report }, null, 2));
