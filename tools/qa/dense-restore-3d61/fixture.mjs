// Deliberately packed battle fixture. Keep the normal world, save and restore implementations.
export function packArmy(game) {
  const hero = game.hero;
  const sample = game.units.find(unit => unit.type === 'militia');
  const army = [];
  for (let row = -10; row <= 10; row++) {
    for (let column = -10; column <= 10; column++) {
      const x = 38 + column * .5, y = 38 + row * .5;
      if (!game.isWalkable(x, y, sample) || (row === 0 && column === 0)) continue;
      army.push({ ...sample, id: game.nextId++, x, y, target: null, targetPos: null, hold: true, state: 'idle' });
    }
  }
  hero.x = 38;
  hero.y = 38;
  hero.hold = true;
  // Place the commander at the end of the restoration order, after the surrounding force.
  game.units = [...game.units.filter(unit => unit !== hero), ...army, hero];
  return { ids: game.units.map(unit => unit.id), hero: hero.id };
}
