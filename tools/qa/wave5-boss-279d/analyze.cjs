const assert = require('node:assert/strict');
const fs = require('node:fs');
const { source, snapshot, results } = JSON.parse(fs.readFileSync(process.argv[2]));
assert.equal(results.length, 5);
const base = results[0];
const round = x => Number(x.toFixed(3));
const cases = results.map(row => {
  assert.deepEqual(row.initial, base.initial);
  assert.deepEqual(row.errors, []);
  assert.equal(row.clock.at, 30);
  const { outcome, actions } = row;
  const losses = outcome.hits.filter(hit => hit.target === 1);
  const coreDamage = losses.reduce((n, hit) => n + hit.damage, 0);
  const clicks = actions.filter(action => action.status !== 'control');
  assert(clicks.every(action => action.status === 'accepted'));
  const repair = clicks.find(action => action.name === 'repair');
  const healed = repair ? repair.after.hp - repair.before.hp : 0;
  const woodCost = repair ? repair.before.wood - repair.after.wood : 0;
  assert(Math.abs(row.initial.core + healed - coreDamage - outcome.hp) < 0.001);
  const damageByType = id => round(outcome.hits.filter(hit => hit.target === id && hit.source === 131)
    .reduce((n, hit) => n + hit.damage, 0));
  return { item: row.item, plan: row.plan.label, commands: actions,
    coreDamage: round(coreDamage), coreHP: round(outcome.hp), woodCost, healed,
    mangonelDamage: Object.fromEntries([160, 161, 171].map(id => [id, damageByType(id)])),
    threats: outcome.threats, kills: outcome.hits.filter(hit => hit.fatal), phase: outcome.phase };
});
console.log(JSON.stringify({ source, snapshot, cases }, null, 2));
