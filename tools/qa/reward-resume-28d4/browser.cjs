const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright-core');

const [, , build, archive, screenshot] = process.argv;
const root = path.resolve(build);
const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.png': 'image/png', '.svg': 'image/svg+xml' };

async function main() {
  const browser = await chromium.launch({ headless: true, executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const errors = [], missing = [];
    page.on('pageerror', error => errors.push(String(error)));
    await page.route('http://localhost/**', route => {
      const name = new URL(route.request().url()).pathname;
      const file = path.join(root, name === '/' ? 'index.html' : name);
      if (!fs.existsSync(file)) {
        if (name !== '/favicon.ico') missing.push(name);
        return route.fulfill({ status: 404 });
      }
      return route.fulfill({ body: fs.readFileSync(file), contentType: types[path.extname(file)] || 'application/octet-stream' });
    });

    async function mount(name) {
      const raw = fs.readFileSync(path.join(archive, name), 'utf8');
      await page.goto('http://localhost/');
      await page.evaluate(raw => localStorage.setItem('riftwatch.run.v1', raw), raw);
      await page.reload();
      await page.selectOption('#setup-locale', 'zh-Hant');
      return JSON.parse(raw);
    }

    const pending = await mount('final-wave4-pending-save.json');
    await page.click('#btn-continue');
    await page.waitForFunction(() => !ageOfAsh.game.inMenu);
    const restored = await page.evaluate(() => ({
      phase: ageOfAsh.game.phase,
      choices: ageOfAsh.game.boonChoices?.map(card => card.id) || [],
      visible: !document.querySelector('#boon-overlay').hidden,
      cards: document.querySelectorAll('#boon-grid .boon-card').length
    }));
    console.log(JSON.stringify({ restored }));
    assert.deepEqual(restored, { phase: 'boon', choices: pending.boonChoices, visible: true, cards: 3 });
    if (screenshot) await page.screenshot({ path: screenshot, animations: 'disabled' });
    await page.click('#boon-grid .boon-card:nth-child(2)');
    await page.click('#btn-claim');
    const claimed = await page.evaluate(() => ({
      phase: ageOfAsh.game.phase, wave: ageOfAsh.game.waveIndex, boon: ageOfAsh.game.boons.at(-1).id,
      overlayHidden: document.querySelector('#boon-overlay').hidden
    }));
    assert.deepEqual(claimed, { phase: 'prep', wave: 4, boon: pending.boonChoices[1], overlayHidden: true });
    console.log(JSON.stringify({ claimed }));

    await mount('latest-native-wave5-save.json');
    await page.evaluate(() => {
      const game = ageOfAsh.game, restore = game.restore;
      game.restore = function (...args) {
        const result = restore.apply(this, args);
        const tracked = new Set(this.projectiles);
        const shots = [];
        window.recoveredHits = shots;
        const damage = this.applyDamage;
        this.applyDamage = function (target, amount, attacker) {
          const shot = [...tracked].find(p => !p.alive && p.target === target && p.source === attacker);
          const before = target.hp;
          const result = damage.call(this, target, amount, attacker);
          if (shot) {
            tracked.delete(shot);
            shots.push({ id: attacker.id, target: target.id, loss: before - target.hp });
          }
          return result;
        };
        return result;
      };
    });
    await page.click('#btn-continue');
    await page.waitForFunction(() => window.recoveredHits?.length === 2, null, { timeout: 8000 });
    const hits = await page.evaluate(() => window.recoveredHits);
    assert.deepEqual(hits.map(hit => [hit.id, hit.target]), [[154, 1], [155, 1]]);
    for (const hit of hits) assert(Math.abs(hit.loss - 3.18) < 1e-8);
    assert.deepEqual(errors, []);
    assert.deepEqual(missing, []);
    console.log(JSON.stringify({ hits, errors, missing }));
  } finally {
    await browser.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
