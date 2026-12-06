const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright-core');

const root = path.resolve(process.argv[2]);
const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.png': 'image/png', '.svg': 'image/svg+xml' };

async function main() {
  const { packArmy } = await import('./fixture.mjs');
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
    await page.goto('http://localhost/');
    await page.selectOption('#setup-locale', 'zh-Hant');
    await page.locator('#setup-seed').fill('exact67b2');
    await page.click('#btn-start');
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => ageOfAsh.game.paused);
    const fixture = await page.evaluate(source => {
      const game = ageOfAsh.game;
      const army = Function(`return (${source})`)()(game);
      game.setSelection([game.hero]);
      return { count: army.ids.length, id: army.hero };
    }, packArmy.toString());
    await page.click('#btn-save');
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('riftwatch.playtest.v227.run.v1')));
    assert.equal(saved.units.length, fixture.count);
    assert.equal(saved.heroId, fixture.id);
    await page.reload();
    await page.click('#btn-continue');
    await page.waitForFunction(() => !ageOfAsh.game.inMenu);
    const loaded = await page.evaluate(() => {
      const { units, hero, selection } = ageOfAsh.game;
      return { count: units.length, id: hero?.id ?? null, selection: selection.map(unit => unit.id) };
    });
    console.log(JSON.stringify({ fixture, loaded, errors, missing }));
    assert.deepEqual(loaded, { ...fixture, selection: [fixture.id] });
    assert.deepEqual(errors, []);
    assert.deepEqual(missing, []);
    if (process.argv[3]) await page.screenshot({ path: process.argv[3] });
  } finally {
    await browser.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
