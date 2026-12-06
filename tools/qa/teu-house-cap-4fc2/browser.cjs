const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright-core');
const [root, photo] = process.argv.slice(2);
const types = { '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.html': 'text/html', '.png': 'image/png', '.svg': 'image/svg+xml' };
async function run() {
  const { prepare, fire } = await import('./fixture.mjs');
  const browser = await chromium.launch({ headless: true, executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const errors = [];
    page.on('pageerror', error => errors.push(String(error)));
    await page.route('http://localhost/**', route => {
      const url = new URL(route.request().url());
      const file = path.join(root, url.pathname === '/' ? 'index.html' : url.pathname);
      if (!fs.existsSync(file)) return route.fulfill({ status: 404 });
      return route.fulfill({ body: fs.readFileSync(file), contentType: types[path.extname(file)] || 'application/octet-stream' });
    });
    await page.goto('http://localhost/');
    await page.waitForFunction(() => /^SHA256_MATCH_/.test(ageOfAsh?.playtestBuild?.resourceVerification || ''));
    await page.selectOption('#setup-locale', 'zh-Hant');
    await page.click('#btn-start');
    const report = await page.evaluate(([setupString, fireString]) => {
      const game = ageOfAsh.game;
      const setup = Function(`return (${setupString})`)(), runFire = Function(`return (${fireString})`)();
      const { houses } = setup(game);
      game.inMenu = false;
      game.update = () => {};
      game.focusAt(12, 13);
      for (let frame = 0; frame < 90; frame++) game.updateCamera(1 / 60);
      const initial = runFire(game);
      const expected = houses.slice(1).map(b => b.id);
      houses.at(-1).alive = false;
      const after = runFire(game);
      return { initial, expected, after, replacement: houses[0].id };
    }, [prepare.toString(), fire.toString()]);
    console.log(JSON.stringify({ ...report, errors }));
    assert.deepEqual(report.initial, report.expected);
    assert.equal(report.after.length, 8);
    assert(report.after.includes(report.replacement));
    assert.deepEqual(errors, []);
    if (photo) await page.screenshot({ path: photo, animations: 'disabled' });
  } finally { await browser.close(); }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
