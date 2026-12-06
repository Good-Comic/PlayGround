const assert = require('node:assert/strict');
const fs = require('node:fs');
const { source, snapshot, results } = JSON.parse(fs.readFileSync(process.argv[2]));
assert.equal(results.length, 5);
assert.equal(snapshot, 'e8f337cc9192a2178935345064ad331fd1acc5bef217cb596f9529db41aab2c5');
const baseline = results[0];
const round = value => Number(value.toFixed(3));
const openingKill = ({ outcome }) => outcome.hits.find(hit => hit.target === 160 && hit.fatal);

const cases = results.map(row => {
  assert.deepEqual(row.initial, baseline.initial);
  assert.deepEqual(row.errors, []);
  assert.equal(row.clock.at, 30);
  assert.equal(row.outcome.phase, 'wave');
  const trigger = openingKill(row);
  assert(trigger);
  assert.equal(trigger.source, 131);
  assert.equal(trigger.tick, openingKill(baseline).tick);
  for (const action of row.actions) assert.equal(action.status, 'accepted');
  const afterTrigger = row.outcome.hits.filter(hit => hit.tick > trigger.tick);
  const coreDamage = round(row.outcome.hits.filter(hit => hit.target === 1)
    .reduce((total, hit) => total + hit.damage, 0));
  assert(Math.abs(row.initial.core - coreDamage - row.outcome.hp) < 0.001);

  const followOrders = row.actions.slice(1).map(action => {
    assert.equal(action.trigger.tick, trigger.tick);
    const directHits = afterTrigger.filter(hit => hit.target === action.target && action.ids?.includes(hit.source));
    return {
      action, firstHit: directHits[0] ?? null,
      confirmedDamage: round(directHits.reduce((total, hit) => total + hit.damage, 0)),
      removed: directHits.some(hit => hit.fatal),
    };
  });

  return {
    case: row.plan.label, trigger, followOrders, coreDamage, coreHP: round(row.outcome.hp),
    coreHPDelta: round(row.outcome.hp - baseline.outcome.hp), threats: row.outcome.threats,
    guards: row.outcome.guards,
  };
});
console.log(JSON.stringify({ source, snapshot, cases }, null, 2));
