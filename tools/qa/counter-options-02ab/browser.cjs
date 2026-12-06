const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { chromium } = require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright-core');
const redirect = process.argv.includes('--redirect');
const reinforcement = process.argv.includes('--reinforce');
const thirdRam = process.argv.includes('--third-ram');
const boss = process.argv.includes('--wave5-boss');
const followUp = process.argv.includes('--wave5-guard-followup');
const lastLine = process.argv.includes('--wave5-last-line');
const bossReinforce = process.argv.includes('--wave5-boss-reinforce');
const screenshots = process.argv.find(arg => arg.startsWith('--screenshots='))?.slice('--screenshots='.length);
const plans = bossReinforce ? require('../wave5-boss-reinforce-913b/plans.cjs')
  : lastLine ? require('../wave5-last-line-e31a/plans.cjs')
  : followUp ? require('../wave5-guard-followup-143c/plans.cjs')
  : boss ? require('../wave5-boss-279d/plans.cjs')
  : thirdRam ? require('../third-ram-8dc4/plans.cjs')
  : reinforcement ? require('../reinforce-cost-9b2f/plans.cjs')
  : redirect ? require('../ram-redirect-95bd/plans.cjs') : require('./plans.cjs');

const [build, snapshot, output, startArg = '0', endArg = String(plans.length)] = process.argv.slice(2);
const root = path.resolve(build);
const raw = fs.readFileSync(snapshot, 'utf8');
const expected = JSON.parse(raw);
const key = 'riftwatch.playtest.v227.run.v1';
const coreId = 1;
const limit = 30;
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };
const results = [];

async function run() {
  const browser = await chromium.launch({ headless: true, executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] });
  try {
    for (let index = Number(startArg); index < Number(endArg); index++) {
      const plan = plans[index];
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await context.newPage();
      const errors = [];
      const actions = [];
      page.on('pageerror', error => errors.push(String(error)));
      await page.route('http://localhost/**', route => {
        const name = new URL(route.request().url()).pathname;
        const file = path.join(root, name === '/' ? 'index.html' : name);
        if (!fs.existsSync(file)) return route.fulfill({ status: 404 });
        return route.fulfill({ body: fs.readFileSync(file), contentType: types[path.extname(file)] || 'application/octet-stream' });
      });
      await context.addInitScript(([key, raw]) => localStorage.setItem(key, raw), [key, raw]);
      await page.goto('http://localhost/');
      await page.waitForFunction(() => /^SHA256_MATCH_/.test(ageOfAsh?.playtestBuild?.resourceVerification || ''));
      await page.selectOption('#setup-locale', 'zh-Hant');
      await page.evaluate(({ reinforcement, boss, bossReinforce }) => {
        const game = ageOfAsh.game;
        window.sim = { step: game.update.bind(game), tick: 0, hits: [], births: [] };
        if (reinforcement) {
          const spawn = game.spawnUnit;
          game.spawnUnit = function (type, x, y, team, ...args) {
            const producer = team === 'player' && this.buildings.find(building => building.alive &&
              building.queue[0]?.manual && building.queue[0].type === type && building.queue[0].remaining <= 0);
            const unit = spawn.call(this, type, x, y, team, ...args);
            if (producer && unit) sim.births.push({ id: unit.id, type, producer: producer.id, tick: sim.tick });
            return unit;
          };
        }
        game.update = () => {};
        const apply = game.applyDamage;
        game.applyDamage = function (target, amount, actor, ...args) {
          const before = Math.max(0, target.hp);
          const result = apply.call(this, target, amount, actor, ...args);
          const damage = before - Math.max(0, target.hp);
          if (damage > 0 && (target.type === 'core' || target.team === 'enemy' &&
            (target.type === 'ram' || boss && [160, 161, 171].includes(target.id) ||
             bossReinforce && sim.births.some(unit => unit.id === actor?.id)))) {
            sim.hits.push({ target: target.id, source: actor?.id ?? null, damage, fatal: !target.alive, tick: sim.tick });
          }
          return result;
        };
      }, { reinforcement: reinforcement || bossReinforce, boss: boss || followUp || lastLine || bossReinforce, bossReinforce });
      await page.click('#btn-continue');
      const initial = await page.evaluate(() => ({ time: ageOfAsh.game.time, rng: ageOfAsh.game.rng.state,
        core: ageOfAsh.game.getTownCenter().hp, wave: ageOfAsh.game.waveIndex }));
      assert.equal(initial.time, expected.time);
      assert.equal(initial.rng >>> 0, expected.rngState >>> 0);
      assert.equal(initial.wave, expected.waveIndex);
      assert.equal(initial.core, expected.buildings.find(b => b.id === coreId).hp);

      async function advance(at, target) {
        return page.evaluate(({ at, target }) => {
          const game = ageOfAsh.game;
          const available = () => game.units.some(u => u.id === target && u.alive && game.isVisible(u));
          while (sim.tick < at * 60 && game.phase === 'wave' && !(target && available())) {
            sim.tick++;
            sim.step(1 / 60);
          }
          return { live: game.phase === 'wave', at: sim.tick / 60, visible: target ? available() : null };
        }, { at, target });
      }

      async function click(id, button = 'left') {
        const point = await page.evaluate(async id => {
          const game = ageOfAsh.game;
          const unit = [...game.units, ...game.buildings].find(unit => unit.id === id && unit.alive);
          if (!unit) return null;
          game.focusAt(unit.x + (unit.w || 0) / 2, unit.y + (unit.h || 0) / 2);
          for (let frame = 0; frame < 90; frame++) game.updateCamera(1 / 60);
          const { defenseClickPoint } = await import('/js/core-defense.js');
          return defenseClickPoint(game, unit, p => document.elementFromPoint(p.x, p.y)?.tagName === 'CANVAS');
        }, id);
        if (!point) return false;
        await page.mouse.click(point.x, point.y, { button });
        return true;
      }

      async function waitForRamImpact() {
        return page.evaluate(() => {
          const game = ageOfAsh.game;
          const firstKill = () => sim.hits.find(hit => hit.target === 127 && hit.fatal);
          const read = () => {
            const killed = firstKill();
            const view = ageOfAsh.ui.coreDamageReadback.view();
            const hit = sim.hits.at(-1);
            if (!killed || !hit || hit.target !== 1 || hit.tick <= killed.tick || view?.sourceId !== hit.source) return null;
            const unit = game.units.find(unit => unit.id === hit.source);
            return unit?.alive && unit.type === 'ram'
              ? { firstKillTick: killed.tick, target: unit.id, at: sim.tick / 60, damage: hit.damage, alive: true, targetHP: unit.hp }
              : null;
          };
          let impact = read();
          while (!impact && sim.tick < 32 * 60 && game.phase === 'wave') {
            sim.tick++;
            sim.step(1 / 60);
            impact = read();
          }
          return impact;
        });
      }

      async function waitForKill(id) {
        return page.evaluate(id => {
          const game = ageOfAsh.game;
          const read = () => sim.hits.find(hit => hit.target === id && hit.fatal);
          let kill = read();
          while (!kill && sim.tick < 65 * 60 && game.phase === 'wave') {
            sim.tick++;
            sim.step(1 / 60);
            kill = read();
          }
          return { kill: kill ?? null, at: sim.tick / 60, live: game.phase === 'wave' };
        }, id);
      }

      for (const order of plan.orders) {
        let clock = await advance(order.at);
        if (clock.live && order.wait) clock = await advance(order.wait, order.target);
        const impact = order.afterRamHit && clock.live ? await waitForRamImpact() : null;
        if (order.afterKill && clock.live) clock = await waitForKill(order.afterKill);
        const action = { ...order, sentAt: impact?.at ?? clock.at, accepted: [], status: 'unavailable' };
        actions.push(action);
        if (!clock.live || order.afterRamHit && !impact || order.afterKill && !clock.kill) continue;
        if (impact) action.impact = impact;
        if (clock.kill) action.trigger = clock.kill;
        if (order.name === 'observe') {
          action.status = 'control';
        } else if (order.name === 'hud-retarget') {
          if (!await click(131)) continue;
          await page.evaluate(() => ageOfAsh.ui.coreDamageReadback.update());
          const view = page.locator('[data-source-kind="last"][data-source-action="view"]');
          const attack = page.locator('[data-source-kind="last"][data-source-action="attack"]');
          if (!await view.isVisible() || !await attack.isEnabled()) continue;
          action.label = await attack.getAttribute('aria-label');
          await view.click();
          await page.evaluate(() => {
            for (let frame = 0; frame < 90; frame++) ageOfAsh.game.updateCamera(1 / 60);
          });
          await attack.click();
          action.after = await page.evaluate(() => {
            const game = ageOfAsh.game, unit = game.units.find(u => u.id === 131);
            return { targetId: unit.target?.id ?? null, manual: unit.manualAttack,
              guard: game.units.filter(u => [16,24,70].includes(u.id) && u.tacticalOrder?.protectedId === 1).map(u => u.id),
              wood: game.resources.wood };
          });
          action.status = action.after.manual && action.after.targetId === impact.target ? 'accepted' : 'rejected';
        } else if (order.name === 'train') {
          if (!await click(order.buildingId)) continue;
          await page.evaluate(() => {
            const { game, ui } = ageOfAsh;
            ui.renderCommands(game);
            ui.updateCommandAffordability(game);
          });
          const button = page.locator(`[data-command="train:${order.unitType}"]`);
          if (!await button.isVisible() || !await button.isEnabled()) continue;
          const read = () => page.evaluate(({ buildingId, unitType }) => {
            const game = ageOfAsh.game, building = game.buildings.find(b => b.id === buildingId);
            return { resources: { ...game.resources }, queue: building.queue.map(item => ({ ...item })),
              cost: game.unitCost(unitType) };
          }, order);
          action.before = await read();
          action.hud = await button.getAttribute('title');
          await button.click({ modifiers: order.batch ? ['Shift'] : [] });
          action.after = await read();
          action.paid = Object.fromEntries(Object.keys(action.before.cost)
            .map(resource => [resource, action.before.resources[resource] - action.after.resources[resource]]));
          const added = action.after.queue.length - action.before.queue.length;
          action.status = added > 0 ? 'accepted' : 'rejected';
          if (added > 0) for (const [resource, cost] of Object.entries(action.before.cost)) {
            assert(Math.abs(action.paid[resource] - cost * added) < 1e-6);
          }
        } else if (order.ids) {
          if (!await click(order.ids[0])) continue;
          await page.keyboard.down('Shift');
          try { for (const id of order.ids.slice(1)) await click(id); }
          finally { await page.keyboard.up('Shift'); }
          action.selection = await page.evaluate(() => ageOfAsh.game.selection.map(u => u.id));
          if (JSON.stringify(action.selection) !== JSON.stringify(order.ids)) { action.status = 'selection-mismatch'; continue; }
          if (!await click(order.target, 'right')) continue;
          action.accepted = await page.evaluate(target => ageOfAsh.game.selection
            .filter(u => u.manualAttack && u.target?.id === target).map(u => u.id), order.target);
          action.status = action.accepted.length === order.ids.length ? 'accepted' : 'rejected';
        } else {
          if (order.name === 'repair' && !await click(coreId)) continue;
          const read = () => page.evaluate(lastLine => {
            const game = ageOfAsh.game;
            return { hp: game.getTownCenter()?.hp, wood: game.resources.wood,
              mark: game.hero?.markCd, aegis: game.hero?.aegisCd,
              ...(lastLine ? { marks: game.units.filter(u => u.team === 'enemy' && u.alive && u.marked > 0 && game.isVisible(u)).map(u => [u.id, u.marked]) } : {}),
              guard: game.units.filter(u => u.tacticalOrder?.protectedId === 1).map(u => u.id),
              attacks: game.units.filter(u => u.manualAttack).map(u => [u.id, u.target?.id]) };
          }, lastLine);
          action.before = await read();
          if (order.name === 'repair') {
            await page.evaluate(() => ageOfAsh.ui.renderCommands(ageOfAsh.game));
            const button = page.locator('[data-command="repair"]');
            if (!await button.isVisible() || !await button.isEnabled()) continue;
            await button.click();
          } else if (order.name === 'defend') {
            const button = page.locator('#btn-core-defense');
            if (!await button.isVisible() || !await button.isEnabled()) continue;
            await button.click();
          } else await page.keyboard.press(order.name === 'aegis' ? 'e' : 'q');
          action.after = await read();
          action.status = JSON.stringify(action.before) === JSON.stringify(action.after) ? 'no-effect' : 'accepted';
        }
      }
      const [firstKill, followKill] = await page.evaluate(id =>
        [127, id].map(target => sim.hits.find(hit => hit.target === target && hit.fatal) ?? null), plan.followKill ?? 127);
      const deadline = plan.followSeconds && followKill ? followKill.tick / 60 + plan.followSeconds : limit;
      const clock = await advance(deadline);
      const outcome = await page.evaluate(({ coreId, boss }) => {
        const game = ageOfAsh.game;
        const core = game.buildings.find(b => b.id === coreId);
        const threats = boss ? game.units.filter(u => [160, 161, 171].includes(u.id)).map(u => ({
          id: u.id, hp: Math.max(0, u.hp), alive: u.alive, rage: u.rageStage ?? 0,
        })) : undefined;
        return { hp: Math.max(0, core?.hp ?? 0), phase: game.phase, wood: game.resources.wood, threats,
          rams: game.units.filter(u => u.alive && u.team === 'enemy' && u.type === 'ram').map(u => [u.id, u.hp]),
          hits: sim.hits, births: sim.births, guards: game.units.filter(u => u.tacticalOrder?.protectedId === coreId).map(u => u.id) };
      }, { coreId, boss: boss || followUp || lastLine || bossReinforce });
      results.push({ item: index + 1, plan, actions, initial, firstKill, followKill, clock, outcome, errors });
      fs.writeFileSync(output, JSON.stringify({
        source: JSON.parse(fs.readFileSync(path.join(root, 'build-metadata.json'))).commit,
        snapshot: createHash('sha256').update(raw).digest('hex'), results,
      }, null, 2) + '\n');
      console.log(index + 1, plan.label, actions.map(x => x.status).join('/'), outcome.hp.toFixed(3));
      if (screenshots) {
        fs.mkdirSync(screenshots, { recursive: true });
        await page.screenshot({ path: path.join(screenshots, `scenario-${index + 1}.png`) });
      }
      await context.close();
    }
  } finally { await browser.close(); }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
