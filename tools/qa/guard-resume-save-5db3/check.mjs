import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';

globalThis.document = { documentElement: { dataset: {} }, dispatchEvent() {} };
globalThis.window = { innerWidth: 1440, innerHeight: 900 };
const { Game } = await import('../../../js/game.js');
const raw = gunzipSync(fs.readFileSync(new URL('../../../docs/feedback/workshop-resume-6f82d4a1/combat-checkpoint.json.gz', import.meta.url)));
const ids = [16, 24, 70];

function load(snapshot) {
  const game = new Game();
  game.restore(JSON.parse(JSON.stringify(snapshot)));
  game.inMenu = false;
  game.paused = false;
  return game;
}
const unit = (game, id) => game.units.find(candidate => candidate.id === id);
const game = load(JSON.parse(raw));
const target = unit(game, 128);
game.setSelection(ids.map(id => unit(game, id)));
game.pickAt = () => target;
game.issueCommand(0, 0);
const engaged = game.snapshot();
for (let step = 0; target.alive && step < 2700; step++) game.update(1 / 60);
assert(!target.alive);
const transition = game.snapshot();
const protectedId = game.getTownCenter().id;
const row = snapshot => snapshot.units.find(saved => saved.id === ids[0]);

test('人工集火進行中仍保留原護衛與人工目標', () => {
  const loaded = load(engaged);
  for (const id of ids) {
    const actor = unit(loaded, id);
    assert.equal(actor.target.id, target.id);
    assert.equal(actor.manualAttack, true);
    assert.equal(actor.suspendedGuard.protectedId, protectedId);
    assert.equal(actor.tacticalOrder, null);
  }
});

test('封存戰鬥在擊破當幀存檔，三名護衛皆在讀回後接續', () => {
  const loaded = load(transition);
  for (const id of ids) {
    const actor = unit(loaded, id);
    assert.equal(actor.manualAttack, false);
    assert.equal(actor.suspendedGuard?.protectedId, protectedId);
  }
  loaded.update(1 / 60);
  for (const id of ids) {
    const actor = unit(loaded, id);
    assert.equal(actor.tacticalOrder?.protectedId, protectedId);
    assert.equal(actor.suspendedGuard, null);
  }
});

test('同一擊破當幀重存，再讀仍可接續原護衛', () => {
  const loaded = load(load(transition).snapshot());
  loaded.update(1 / 60);
  assert.equal(unit(loaded, ids[0]).tacticalOrder?.protectedId, protectedId);
});

test('新戰術命令優先於互斥的暫存護衛', () => {
  const copy = structuredClone(transition);
  const saved = row(copy);
  saved.tacticalOrder = { ...saved.suspendedGuard, type: 'patrol' };
  const actor = unit(load(copy), saved.id);
  assert.equal(actor.tacticalOrder.type, 'patrol');
  assert.equal(actor.suspendedGuard, null);
});

test('不會讓敵軍或陣亡單位繼承護衛命令', () => {
  const copy = structuredClone(engaged);
  copy.units.find(saved => saved.id === ids[0]).alive = false;
  copy.units.find(saved => saved.id === ids[1]).team = 'enemy';
  const loaded = load(copy);
  for (const id of ids.slice(0, 2)) assert.equal(unit(loaded, id).suspendedGuard, null);
});
