import assert from 'node:assert/strict';
import fs from 'node:fs';

const { rows, sourceCommit, sha256, targetId, limit } = JSON.parse(fs.readFileSync(process.argv[2]));
assert.equal(rows.length, 4);
assert.deepEqual(rows.map(row => row.name), ['hold', 'siege-only', 'siege-and-one-guard', 'siege-and-three-guards']);
const sum = events => events.reduce((total, hit) => total + hit.damage, 0);
const round = value => Number(value.toFixed(3));
const baseline = rows[0];
const ledger = [];
const results = rows.map(row => {
  const issues = [];
  const { initial, accepted, outcome, ids, name } = row;
  const log = (kind, verdict, evidence, action) => {
    ledger.push({ item: ledger.length + 1, name, kind, verdict, evidence, action });
    if (verdict === 'FAIL') issues.push(kind);
  };
  assert.deepEqual(initial, baseline.initial);
  assert(initial.visible && initial.threatensCore);
  assert.deepEqual(row.errors, []);
  assert(Math.abs(outcome.stop - initial.time - limit) < 1e-6);
  log('場景配對', 'PASS', '同一原生存檔、波次、RNG、城心與目標生命', '下一輪沿用相同起點比較時機');
  assert.deepEqual(accepted.attackers, ids);
  log('輸入與接受', ids.length ? 'PASS' : 'CONTROL', accepted.attackers, '持續使用可點選的敵軍與原生命令');
  const expectedRetained = [16, 24, 70].filter(id => !ids.includes(id));
  assert.deepEqual(accepted.retained, expectedRetained);
  assert.deepEqual(accepted.suspended, [16, 24, 70].filter(id => ids.includes(id)));
  log('護衛分工', 'PASS', { ...accepted, atEnd: outcome.endGuards }, '保留沒有出擊的護衛，單獨驗證命令與回防');
  const commanded = outcome.enemyHits.filter(hit => ids.includes(hit.attacker));
  const damage = round(sum(commanded));
  assert(Math.abs(sum(outcome.enemyHits) - (initial.ramHp - outcome.targetHP)) < 1e-6);
  log('有效傷害', !ids.length ? 'CONTROL' : damage > 0 ? 'PASS' : 'FAIL',
    { hits: commanded.length, damage }, '以命中來源核對指令是否生效，避免只看指令接受');
  assert.equal(outcome.alive, !outcome.killed);
  log('解除指定威脅', outcome.killed ? 'PASS' : 'FAIL',
    outcome.killed ?? { targetHP: outcome.targetHP }, '目標仍存活則記錄殘血與剩餘時間');
  const coreLoss = round(initial.hp - outcome.coreHP);
  const deltaFromControl = round(baseline.outcome.coreHP - outcome.coreHP);
  assert(Math.abs(sum(outcome.coreHits) - coreLoss) < 0.001);
  const coreVerdict = name === 'hold' ? 'CONTROL' : deltaFromControl <= 0 ? 'PASS' : 'FAIL';
  log('城心代價', coreVerdict, { coreLoss, deltaFromControl }, '優先保留城心生命，再衡量是否擊破指定目標');
  return { name, commanded: ids, retained: accepted.retained, targetHP: outcome.targetHP, hits: commanded.length, damage,
    killAt: outcome.killed ? round(outcome.killed.time) : null, killedBy: outcome.killed?.attacker ?? null,
    coreLoss, deltaFromControl, remainingRams: outcome.remainingRams, issues };
});
console.log(JSON.stringify({ sourceCommit, sha256, targetId, limit, results, ledger }, null, 2));
