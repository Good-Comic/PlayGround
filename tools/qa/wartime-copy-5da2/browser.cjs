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

async function run() {
  const browser = await chromium.launch({ headless: true, executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] });
  try {
    const index = snapshot.boonChoices.indexOf('wartime_rotation');
    assert(index >= 0);
    const labels = {
      'zh-Hant': '訓練成本 -10%',
      'zh-Hans': '训练成本 -10%',
      ja: '訓練コスト -10%',
      en: 'cost 10% less to train',
    };
    const id = 'wartime_rotation';
    for (const [locale, label] of Object.entries(labels)) {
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
      await page.selectOption('#setup-locale', locale);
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
      assert(text.includes(label), locale + ': ' + text);
      assert.deepEqual(claimed.cost, { food: 28, wood: 12 });
      assert.deepEqual(errors, []);
      rows.push({locale, text, cost: claimed.cost, errors});
      fs.writeFileSync(output, JSON.stringify({ sha256: createHash('sha256').update(raw).digest('hex'), rows }, null, 2) + '\n');
      await context.close();
    }
  } finally { await browser.close(); }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
