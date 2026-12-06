export function prepare(game) {
  game.newRun(42, { civ: 'TEU', biome: 'steppe' });
  game.buildings = [];
  game.units = [];
  game.world.resources = [];
  for (const tile of game.world.tiles) tile.terrain = 'grass';
  const core = game.addBuilding('core', 26, 26, true);
  const houses = [];
  for (const x of [9, 11, 13]) {
    for (const y of [9, 11, 13]) houses.push(game.addBuilding('house', x, y, true));
  }
  const enemy = game.spawnUnit('militia', 12, 15.3, 'enemy');
  enemy.x = 12;
  enemy.y = 13;
  return { core, houses, enemy };
}
export function fire(game) {
  game.projectiles = [];
  for (const building of game.buildings) building.cooldown = 0;
  game.updateBuildings(1 / 60);
  return game.projectiles.filter(p => p.source?.type === 'house').map(p => p.source.id).sort((a, b) => a - b);
}
