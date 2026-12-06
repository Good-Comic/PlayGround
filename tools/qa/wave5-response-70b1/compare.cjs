const assert = require('node:assert/strict');

async function response(page, method) {
  const trigger = await page.evaluate(() => {
    const game = ageOfAsh.game, core = game.getTownCenter();
    let elapsed = 0;
    while (['prep', 'wave'].includes(game.phase) && elapsed < 70 * 60 && !game.retreatUsed) {
      advance(1 / 60);
      elapsed++;
    }
    const view = ageOfAsh.ui.coreDamageReadback.view();
    const source = game.units.find(u => u.id === view?.sourceId);
    return { elapsed: elapsed / 60, time: game.time, core: core.hp, wood: game.resources.wood, used: game.retreatUsed,
      enemyId: source?.id ?? null, enemyHp: source?.hp ?? null, enemy: source?.type ?? null, impact: view?.loss ?? null };
  });
  assert(trigger.used);
  assert(trigger.enemyId, 'No visible source at the retreat trigger');

  async function select(id) {
    const point = await page.evaluate(async id => {
      const game = ageOfAsh.game;
      const entity = [...game.units, ...game.buildings].find(u => u.alive && u.id === id);
      if (!entity) return null;
      const { defenseClickPoint } = await import('/js/core-defense.js');
      game.focusAt(entity.x + (entity.w || 0) / 2, entity.y + (entity.h || 0) / 2);
      for (let frame = 0; frame < 90; frame++) game.updateCamera(1 / 60);
      return defenseClickPoint(game, entity, p => document.elementFromPoint(p.x, p.y)?.tagName === 'CANVAS');
    }, id);
    if (!point) return false;
    await page.mouse.click(point.x, point.y);
    return true;
  }

  let issued = method === 'keep' ? 'control' : 'unavailable';
  if (method === 'repair' && await select(1)) {
    await page.evaluate(() => {
      const { game, ui } = ageOfAsh;
      ui.renderCommands(game);
      ui.updateCommandAffordability(game);
    });
    const repair = page.locator('[data-command="repair"]');
    if (await repair.isVisible() && await repair.isEnabled()) {
      await repair.click();
      issued = await page.evaluate(hp => ageOfAsh.game.getTownCenter().hp > hp ? 'accepted' : 'rejected', trigger.core);
    }
  }
  if (method === 'aegis') {
    const prior = await page.evaluate(() => ageOfAsh.game.hero?.aegisCd);
    await page.keyboard.press('e');
    issued = await page.evaluate(prior => ageOfAsh.game.hero?.aegisCd > prior ? 'accepted' : 'rejected', prior);
  }
  if (method === 'counter' && await select(131)) {
    await page.evaluate(() => ageOfAsh.ui.coreDamageReadback.update());
    const attack = page.locator('[data-source-kind="last"][data-source-action="attack"]');
    const view = page.locator('[data-source-kind="last"][data-source-action="view"]');
    if (await view.isVisible() && await attack.isEnabled()) {
      await view.click();
      await page.evaluate(() => { for (let frame = 0; frame < 90; frame++) ageOfAsh.game.updateCamera(1 / 60); });
      await attack.click();
      issued = await page.evaluate(id => {
        const unit = ageOfAsh.game.units.find(u => u.id === 131);
        return unit?.manualAttack && unit.target?.id === id ? 'accepted' : 'rejected';
      }, trigger.enemyId);
    }
  }

  const result = await page.evaluate(({ enemyId, core: startingHP, wood: startingWood }) => {
    const game = ageOfAsh.game, core = game.getTownCenter(), target = game.units.find(u => u.id === enemyId);
    const apply = game.applyDamage;
    const hits = [];
    let steps = 0;
    const healed = core.hp - startingHP;
    const spentWood = startingWood - game.resources.wood;
    game.applyDamage = function (entity, amount, attacker, ...rest) {
      const before = Math.max(0, entity.hp);
      const value = apply.call(this, entity, amount, attacker, ...rest);
      const damage = before - Math.max(0, entity.hp);
      if (damage > 0 && (entity === core || entity === target)) {
        hits.push({ at: steps / 60, entity: entity.id, source: attacker?.id ?? null, damage, defeated: !entity.alive });
      }
      return value;
    };
    try {
      for (; steps < 1800 && game.phase === 'wave'; steps++) advance(1 / 60);
    } finally { game.applyDamage = apply; }
    return { healed, spentWood, phase: game.phase, steps, core: Math.max(0, core.hp), targetLives: target.alive,
      targetHp: Math.max(0, target.hp), coreDamage: hits.filter(h => h.entity === core.id).reduce((n,h) => n+h.damage, 0), hits };
  }, trigger);
  return { method, trigger, issued, result };
}

module.exports = response;
