import assert from 'node:assert/strict';
import fs from 'node:fs';

globalThis.document = { documentElement: { dataset: {} }, dispatchEvent() {} };
globalThis.window = { innerWidth: 1440, innerHeight: 900 };
const { Game } = await import('../../../js/game.js');
const scene = new URL('../../../docs/feedback/guard-return-7c42b9e1/scene.json', import.meta.url);
const { ids, snapshot } = JSON.parse(fs.readFileSync(scene));
function load(raw) {
  const game = new Game();
  game.restore(JSON.parse(JSON.stringify(raw)));
  game.inMenu = false;
  game.paused = false;
  return game;
}

const game = load(snapshot);
const unit = game.units.find(unit => unit.id === ids.actor);
const enemy = game.units.find(unit => unit.id === ids.target);
const ally = game.buildings.find(ally => ally.id === ids.ally);
game.setSelection([unit]);
game.pickAt = () => ally;
game.command('order:guard');
game.issueTacticalCommand(0, 0);
assert.equal(unit.tacticalOrder?.protectedId, ids.ally);
game.pickAt = () => enemy;
game.issueCommand(0, 0);
assert.equal(unit.target, enemy);

for (let tick = 0; tick < 1200 && enemy.alive; tick++) game.update(1 / 60);
assert(!enemy.alive);
const checkpoint = game.snapshot();
const saved = checkpoint.units.find(unit => unit.id === ids.actor);
assert.equal(saved.manualAttack, false);
assert.equal(saved.suspendedGuard?.protectedId, ids.ally);
const restored = load(checkpoint);
const actor = restored.units.find(unit => unit.id === ids.actor);
const radius = Math.hypot(ally.w, ally.h) / 2 + 1;
const distance = () => Math.hypot(actor.x - ally.x - ally.w / 2, actor.y - ally.y - ally.h / 2);
const initial = distance();
assert(initial > radius);
for (let tick = 0; tick < 1200 && distance() > radius; tick++) restored.update(1 / 60);
const result = { actor: ids.actor, ally: ids.ally, killTime: game.time, entered: restored.time,
  initial, after: distance(), radius, order: actor.tacticalOrder?.protectedId ?? null };
console.log(JSON.stringify(result));
assert.equal(result.order, ids.ally);
assert(result.after <= radius);
