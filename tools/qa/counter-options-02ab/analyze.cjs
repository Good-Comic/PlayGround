const fs = require('node:fs');
const assert = require('node:assert/strict');
const plans = require('./plans.cjs');
const [referenceFile, ...reportFiles] = process.argv.slice(2);
const reference = JSON.parse(fs.readFileSync(referenceFile));
const reports = reportFiles.map(file => JSON.parse(fs.readFileSync(file)));
const { source, snapshot } = reports[0];
assert(reports.every(report => report.source === source && report.snapshot === snapshot));
const results = reports.flatMap(report => report.results).sort((a, b) => a.item - b.item);
assert.equal(results.length, plans.length);
assert.equal(snapshot, reference.sha256);
assert.equal(reference.limit, 30);
const immediate = reference.results.find(row => row.name === 'siege-only');
assert(immediate);
const referenceHP = Number((results[0].initial.core - immediate.coreLoss).toFixed(3));
const round = value => Number(value.toFixed(3));
const tasks = results.map((row, index) => {
  assert.equal(row.item, index + 1);
  assert.deepEqual(row.plan, plans[index]);
  assert.deepEqual(row.initial, results[0].initial);
  assert.equal(row.actions.length, row.plan.orders.length);
  assert.deepEqual(row.errors, []);
  const coreDamage = round(row.outcome.hits.filter(hit => hit.target === 1)
    .reduce((sum, hit) => sum + hit.damage, 0));
  const targetIds = [...new Set(row.plan.orders.flatMap(order => order.target ? [order.target] : []))];
  const defeated = row.outcome.hits.filter(hit => hit.target !== 1 && hit.fatal)
    .map(hit => ({ id: hit.target, time: round(hit.tick / 60), source: hit.source }));
  const commandedDefeats = defeated.filter(defeat => targetIds.includes(defeat.id));
  const allAccepted = row.actions.every(action => action.status === 'accepted');
  const spentWood = row.actions.reduce((sum, action) => sum +
    (action.name === 'repair' && action.after ? action.before.wood - action.after.wood : 0), 0);
  const healthDelta = round(row.outcome.hp - referenceHP);
  const outcome = !allAccepted ? 'INCONCLUSIVE' : targetedOutcome(targetIds, commandedDefeats, healthDelta, row);
  const next = !allAccepted ? '先確認命令當時的合法目標與選取，再評估場景效果'
    : healthDelta < 0 ? '保留守軍，優先用投石車在這個起點直接反擊'
    : spentWood ? '城心有足夠木材時，可用一次修理爭取後續操作空間'
    : '保留此配置，對照其他已封存戰局';
  return { item: row.item, label: row.plan.label, outcome,
    process: row.actions.map(action => ({ time: round(action.sentAt), status: action.status,
      selected: action.ids || [], target: action.target ?? null, ui: action.name ?? null })),
    defeated, commandedDefeats, coreHP: round(row.outcome.hp), coreDamage, healthDelta,
    spentWood, remainingRams: row.outcome.rams, next };
});
function targetedOutcome(targetIds, commandedDefeats, delta, row) {
  if (row.clock.at !== 30 && row.outcome.phase !== 'defeat') return 'INCONCLUSIVE';
  if (row.outcome.phase === 'defeat' || delta < 0 || targetIds.length && !commandedDefeats.length) return 'FAIL';
  return 'PASS';
}
console.log(JSON.stringify({ source, snapshot, referenceHP, tasks }, null, 2));
