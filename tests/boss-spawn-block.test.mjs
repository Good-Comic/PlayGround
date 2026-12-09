import '../tools/qa/ram-pick-065e2912/node-dom-fixture.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { Game } from '../js/game.js';

function blockedBoss() {
  const game = new Game();
  game.newRun(42, { civ: 'FRK' });
  game.waveIndex = 9;
  game.pendingWavePlan = null;
  game.startWave();
  game.waveSpawns = [{ at: 30, gate: 0, units: { warlord2: 1 }, spawned: false }];
  game.waveClock = 29;
  const spawn = game.spawnUnit.bind(game);
  game.spawnUnit = (type, ...args) => type === 'warlord2' ? null : spawn(type, ...args);
  return game;
}

test('部署受阻的末波首領不會被當成擊殺，讀檔後補生一次', () => {
  const game = blockedBoss();
  game.updateWave(1);
  game.updateWave(3);
  assert.equal(game.phase, 'wave');
  assert.equal(game.waveSpawns[0].spawned, false);
  assert(!game.bossAlive);

  const copy = new Game();
  copy.restore(JSON.parse(JSON.stringify(game.snapshot())));
  copy.updateWave(1);
  copy.updateWave(1);
  assert(copy.bossAlive);
  assert.equal(copy.units.filter(unit => unit.alive && unit.type === 'warlord2').length, 1);
  assert.equal(copy.waveSpawns[0].spawned, true);
});

test('永久受阻的首領仍遵守末波既有失敗時限', () => {
  const game = blockedBoss();
  game.updateWave(1);
  game.waveClock = 239;
  game.updateWave(1);
  assert.equal(game.phase, 'defeat');
});

test('同一批普通敵軍不因首領候補而重複生成', () => {
  const game = blockedBoss();
  game.waveSpawns[0].units.militia = 1;
  game.updateWave(1);
  game.updateWave(1);
  assert.equal(game.units.filter(unit => unit.team === 'enemy' && unit.type === 'militia').length, 1);
});

test('失敗的首領落點抽樣保留亂數，讀檔解堵後與未受阻部署一致', () => {
  const blocked = blockedBoss();
  const open = blockedBoss();
  delete open.spawnUnit;
  const before = [blocked.nextId, blocked.rng.state >>> 0];
  blocked.updateWave(1);
  blocked.updateWave(1);
  assert.deepEqual([blocked.nextId, blocked.rng.state >>> 0], before);

  const loaded = new Game();
  loaded.restore(JSON.parse(JSON.stringify(blocked.snapshot())));
  loaded.updateWave(1);
  open.updateWave(1);
  const arrival = game => {
    const boss = game.bossAlive;
    return [boss.id, boss.x, boss.y, game.rng.state >>> 0];
  };
  assert.deepEqual(arrival(loaded), arrival(open));
});
