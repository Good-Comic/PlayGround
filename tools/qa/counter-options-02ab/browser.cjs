const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { chromium } = require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright-core');
const plans = require('./plans.cjs');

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
      await page.evaluate(() => {
        const game = ageOfAsh.game;
        window.sim = { step: game.update.bind(game), tick: 0, hits: [] };
        game.update = () => {};
        const apply = game.applyDamage;
        game.applyDamage = function (target, amount, actor, ...args) {
          const before = Math.max(0, target.hp);
          const result = apply.call(this, target, amount, actor, ...args);
          const damage = before - Math.max(0, target.hp);
          if (damage > 0 && (target.type === 'core' || target.team === 'enemy' && target.type === 'ram')) {
            sim.hits.push({ target: target.id, source: actor?.id ?? null, damage, fatal: !target.alive, tick: sim.tick });
          }
          return result;
        };
      });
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

      for (const order of plan.orders) {
        let clock = await advance(order.at);
        if (clock.live && order.wait) clock = await advance(order.wait, order.target);
        const action = { ...order, sentAt: clock.at, accepted: [], status: 'unavailable' };
        actions.push(action);
        if (!clock.live) continue;
        if (order.ids) {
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
          const read = () => page.evaluate(() => {
            const game = ageOfAsh.game;
            return { hp: game.getTownCenter()?.hp, wood: game.resources.wood,
              mark: game.hero?.markCd, aegis: game.hero?.aegisCd,
              guard: game.units.filter(u => u.tacticalOrder?.protectedId === 1).map(u => u.id),
              attacks: game.units.filter(u => u.manualAttack).map(u => [u.id, u.target?.id]) };
          });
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
      const clock = await advance(limit);
      const outcome = await page.evaluate(({ coreId }) => {
        const game = ageOfAsh.game;
        const core = game.buildings.find(b => b.id === coreId);
        return { hp: Math.max(0, core?.hp ?? 0), phase: game.phase,
          rams: game.units.filter(u => u.alive && u.team === 'enemy' && u.type === 'ram').map(u => [u.id, u.hp]),
          hits: sim.hits, guards: game.units.filter(u => u.tacticalOrder?.protectedId === coreId).map(u => u.id) };
      }, { coreId });
      results.push({ item: index + 1, plan, actions, initial, clock, outcome, errors });
      fs.writeFileSync(output, JSON.stringify({
        source: JSON.parse(fs.readFileSync(path.join(root, 'build-metadata.json'))).commit,
        snapshot: createHash('sha256').update(raw).digest('hex'), results,
      }, null, 2) + '\n');
      console.log(index + 1, plan.label, actions.map(x => x.status).join('/'), outcome.hp.toFixed(3));
      await context.close();
    }
  } finally { await browser.close(); }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
