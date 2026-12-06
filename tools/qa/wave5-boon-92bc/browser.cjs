const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { chromium } = require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright-core');

const [root, snapshotPath, output] = process.argv.slice(2);
const raw = fs.readFileSync(snapshotPath, 'utf8'), snapshot = JSON.parse(raw);
const key = 'riftwatch.playtest.v227.run.v1';
const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };
const rows = [];
const response = process.argv.includes('--response') ? require('../wave5-response-70b1/compare.cjs') : null;
const choiceIds = response ? ['retreat_standard'] : snapshot.boonChoices;
const scenarios = response ? ['keep', 'counter', 'repair', 'aegis'] : ['compare-boons'];

async function run() {
  const browser = await chromium.launch({ headless: true, executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] });
  try {
    for (const scenario of scenarios) for (const id of choiceIds) {
      const index = snapshot.boonChoices.indexOf(id);
      assert(index >= 0);
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(String(error)));
      await page.route('http://localhost/**', route => {
        const url = new URL(route.request().url());
        const file = path.join(root, url.pathname === '/' ? 'index.html' : url.pathname);
        if (!fs.existsSync(file)) return route.fulfill({ status: 404 });
        return route.fulfill({ body: fs.readFileSync(file), contentType: types[path.extname(file)] || 'application/octet-stream' });
      });
      await context.addInitScript(([key, raw]) => localStorage.setItem(key, raw), [key, raw]);
      await page.goto('http://localhost/');
      await page.waitForFunction(() => /^SHA256_MATCH_/.test(ageOfAsh?.playtestBuild?.resourceVerification || ''));
      await page.selectOption('#setup-locale', 'zh-Hant');
      await page.evaluate(() => {
        const game = ageOfAsh.game;
        window.advance = game.update.bind(game);
        game.update = () => {};
      });
      await page.click('#btn-continue');
      const choices = await page.evaluate(() => ageOfAsh.game.boonChoices.map(card => card.id));
      assert.deepEqual(choices, snapshot.boonChoices);
      const card = page.locator('#boon-grid .boon-card').nth(index);
      const text = await card.innerText();
      await card.click();
      await page.click('#btn-claim');
      const claimed = await page.evaluate(() => {
        const game = ageOfAsh.game, core = game.getTownCenter();
        const militia = game.units.find(unit => unit.id === 16);
        const siege = game.units.find(unit => unit.id === 131);
        return { id: game.boons.at(-1).id, phase: game.phase, wave: game.waveIndex, coreHP: core.hp,
          militiaMax: militia.maxHp, siegeSpeed: game.unitSpeed(siege), cost: game.unitCost('spearman'),
          retreat: !!game.effects.retreat, trainSpeed: game.effects.trainSpeedMul };
      });
      assert.equal(claimed.id, id);
      assert.equal(claimed.phase, 'prep');
      assert.equal(claimed.wave, 4);
      const point = await page.evaluate(async () => {
        const game = ageOfAsh.game, barracks = game.buildings.find(building => building.id === 2);
        game.focusAt(barracks.x + barracks.w / 2, barracks.y + barracks.h / 2);
        for (let i = 0; i < 90; i++) game.updateCamera(1 / 60);
        const { defenseClickPoint } = await import('/js/core-defense.js');
        return defenseClickPoint(game, barracks, p => document.elementFromPoint(p.x, p.y)?.tagName === 'CANVAS');
      });
      assert(point);
      await page.mouse.click(point.x, point.y);
      const command = page.locator('[data-command="train:spearman"]');
      const paidBefore = await page.evaluate(() => ({ ...ageOfAsh.game.resources }));
      await command.click();
      const paid = await page.evaluate(before => {
        const game = ageOfAsh.game, building = game.buildings.find(b => b.id === 2);
        return { food: before.food - game.resources.food, wood: before.wood - game.resources.wood,
          order: building.queue.at(-1) };
      }, paidBefore);
      assert.equal(paid.food, claimed.cost.food);
      assert.equal(paid.wood, claimed.cost.wood);
      assert(paid.order.manual);
      const result = response ? await response(page, scenario) : await page.evaluate(() => {
        const game = ageOfAsh.game, core = game.getTownCenter();
        const apply = game.applyDamage;
        let coreDamage = 0, waveTicks = 0, retreatAt = null, ticks = 0;
        game.applyDamage = function (target, amount, source, ...rest) {
          const before = Math.max(0, target.hp);
          const result = apply.call(this, target, amount, source, ...rest);
          if (target === core) coreDamage += Math.max(0, before - Math.max(0, core.hp));
          return result;
        };
        try {
          for (; ticks < 60 * 65 && waveTicks < 25 * 60; ticks++) {
            if (!['prep', 'wave'].includes(game.phase)) break;
            advance(1 / 60);
            if (game.phase === 'wave') waveTicks++;
            if (game.retreatUsed && retreatAt === null) retreatAt = ticks / 60;
          }
        } finally { game.applyDamage = apply; }
        return { waveTicks, coreDamage, retreatAt, coreHP: Math.max(0, core.hp), phase: game.phase,
          resources: { ...game.resources }, trained: game.stats.trained };
      });
      assert.deepEqual(errors, []);
      rows.push({ index, id, text, claimed, paid, result, errors });
      fs.writeFileSync(output, JSON.stringify({ sha256: createHash('sha256').update(raw).digest('hex'), rows }, null, 2) + '\n');
      console.log(response ? [scenario, result.issued, result.result.phase, result.result.core] : [id, paid.food, paid.wood, result.phase, result.coreHP]);
      await context.close();
    }
  } finally { await browser.close(); }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
