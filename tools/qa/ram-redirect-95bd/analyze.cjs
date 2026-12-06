const assert = require('node:assert/strict');
const fs = require('node:fs');

const report = JSON.parse(fs.readFileSync(process.argv[2]));
assert.equal(report.results.length, 3);
const [baseline] = report.results;
const round = n => Number(n.toFixed(3));
const results = report.results.map(row => {
  assert.deepEqual(row.initial, baseline.initial);
  assert.deepEqual(row.firstKill, baseline.firstKill);
  assert.deepEqual(row.errors, []);
  const [initialOrder, decision, repair] = row.actions;
  assert.deepEqual(initialOrder.accepted, [131, 133]);
  assert(decision.impact?.alive);
  assert.deepEqual(decision.impact, baseline.actions[1].impact);
  const decisionTick = Math.round(decision.impact.at * 60);
  const prefix = item => item.outcome.hits.filter(hit => hit.tick <= decisionTick);
  assert.deepEqual(prefix(row), prefix(baseline));
  const hits = row.outcome.hits.filter(hit => hit.tick > decisionTick);
  const nextId = decision.impact.target;
  const impacts = hits.filter(hit => hit.target === nextId);
  const throws = impacts.filter(hit => hit.source === 131);
  const woodSpent = repair?.after ? repair.before.wood - repair.after.wood : 0;
  const repaired = repair?.after ? repair.after.hp - repair.before.hp : 0;
  const coreLoss = sum(row.outcome.hits.filter(hit => hit.target === 1));
  assert(Math.abs(row.initial.core + repaired - coreLoss - row.outcome.hp) < 0.001);
  const removed = impacts.find(hit => hit.fatal) ?? null;
  return {
    plan: row.plan.label, accepted: decision.status, hud: decision.label ?? null,
    firstKillAt: round(row.firstKill.tick / 60), commandAt: round(decision.impact.at),
    nextId, aliveAtCommand: decision.impact.alive, targetHPAtCommand: decision.impact.targetHP,
    nextAttackerLastHit: round(decision.impact.damage), guardsRetained: decision.after?.guard ?? null,
    hitsByMangonel: throws.length, damageByMangonel: round(sum(throws)), removed,
    coreHP: round(row.outcome.hp), coreLoss: round(coreLoss),
    repaired: round(repaired), woodSpent, phase: row.outcome.phase, until: round(row.clock.at),
    remainingRams: row.outcome.rams
  };
});
function sum(hits) { return hits.reduce((n, hit) => n + hit.damage, 0); }
console.log(JSON.stringify({ source: report.source, snapshot: report.snapshot, results }, null, 2));
