const assert = require('node:assert/strict');
const fs = require('node:fs');

const { source, snapshot, results } = JSON.parse(fs.readFileSync(process.argv[2]));
assert.equal(results.length, 4);
const baseline = results[0];
const round = number => Number(number.toFixed(3));
const sum = rows => rows.reduce((total, row) => total + row.damage, 0);
const cases = results.map(row => {
  assert.deepEqual(row.initial, baseline.initial);
  assert.deepEqual(row.errors, []);
  assert.deepEqual(row.actions.slice(0, 2), baseline.actions.slice(0, 2));
  assert.deepEqual(row.firstKill, baseline.firstKill);
  assert.deepEqual(row.followKill, baseline.followKill);
  assert(row.followKill?.fatal, 'Second ram was not defeated');
  const after = row.outcome.hits.filter(hit => hit.tick > row.followKill.tick);
  const core = after.filter(hit => hit.target === 1);
  const third = row.actions.slice(2).find(action => action.target);
  const repairs = row.actions.filter(action => action.name === 'repair' && action.after);
  const wood = repairs.reduce((n, action) => n + action.before.wood - action.after.wood, 0);
  const healed = repairs.reduce((n, action) => n + action.after.hp - action.before.hp, 0);
  const deaths = after.filter(hit => hit.fatal && hit.target !== 1);
  const hits = after.filter(hit => third && hit.target === third.target && third.ids.includes(hit.source));
  const initialCore = row.initial.core - sum(row.outcome.hits.filter(hit => hit.target === 1 && hit.tick <= row.followKill.tick));
  const otherRecovery = row.outcome.hp - (initialCore + healed - sum(core));
  assert(Math.abs(otherRecovery) < 0.002 || row.outcome.phase === 'boon' && otherRecovery > 0);
  return { task: row.item, plan: row.plan.label,
    startAt: round(row.followKill.tick / 60), endAt: round(row.clock.at),
    actions: row.actions.slice(2), directHits: hits.length, directDamage: round(sum(hits)), ramsDefeated: deaths,
    coreBefore: round(initialCore), coreHP: round(row.outcome.hp), coreDamage: round(sum(core)),
    spentWood: wood, healed: round(healed), waveRecovery: round(otherRecovery), phase: row.outcome.phase, coreKiller: core.find(hit => hit.fatal)?.source ?? null };
});
console.log(JSON.stringify({ source, snapshot, cases }, null, 2));
