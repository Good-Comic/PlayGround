import assert from 'node:assert/strict';
import test from 'node:test';

globalThis.document ??= { documentElement: { dataset: {} }, dispatchEvent() {} };
globalThis.window ??= { innerWidth: 1440, innerHeight: 900 };
const { Game } = await import('../js/game.js');
const { Renderer } = await import('../js/renderer.js');

test('地形預警外圈覆蓋所有會受到地形傷害的地面位置', () => {
  const game = new Game();
  game.newRun(42, { civ: 'FRK', biome: 'steppe' });
  const edges = [];
  const renderer = Object.assign(Object.create(Renderer.prototype), {
    w: 1440, h: 900,
    ctx: new Proxy({ ellipse: (...args) => edges.push(args) }, {
      get: (target, key) => target[key] ?? (() => {})
    }),
  });
  const zone = { x: 38, y: 39, r: 3, kind: 'hazard', elapsed: 0.5, delay: 1, damage: 20 };
  game.zones = [zone];
  const troop = game.spawnUnit('militia', 40.7, 39);
  troop.x = 40.7;
  troop.y = 39;
  const outside = game.spawnUnit('militia', 41.1, 39);
  outside.x = 41.1;
  outside.y = 39;
  renderer.drawZones(game, 0);
  const [x, y, rx, ry] = edges[0];
  const inPreview = unit => {
    const p = renderer.screen(game, unit.x, unit.y);
    return Math.hypot((p.x - x) / rx, (p.y - y) / ry) <= 1;
  };
  const hp = troop.hp, outsideHp = outside.hp;
  game.updateZones(0.5);
  assert(troop.hp < hp);
  assert.equal(outside.hp, outsideHp);
  assert(inPreview(troop));
  assert(!inPreview(outside));
});
