const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { gunzipSync } = require('node:zlib');
const { chromium } = require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright-core');

const [build, screenshot, followReport, checkpointPath] = process.argv.slice(2);
const root = path.resolve(build);
const archive = path.resolve(__dirname, '../../../docs/feedback/workshop-resume-6f82d4a1/combat-checkpoint.json.gz');
const key = 'riftwatch.playtest.v227.run.v1';
const ids = [16, 24, 70], enemyId = 128, protectedId = 1;
const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };

async function main() {
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const errors = [];
    page.on('pageerror', e => errors.push(String(e)));
    await page.route('http://localhost/**', route => {
      const name = new URL(route.request().url()).pathname;
      const file = path.join(root, name === '/' ? 'index.html' : name);
      if (!fs.existsSync(file)) return route.fulfill({ status: 404 });
      return route.fulfill({ body: fs.readFileSync(file), contentType: types[path.extname(file)] || 'application/octet-stream' });
    });

    async function prepare() {
      await page.waitForFunction(() => /^SHA256_MATCH_/.test(ageOfAsh?.playtestBuild?.resourceVerification || ''));
      await page.evaluate(() => {
        const game = ageOfAsh.game;
        window.advance = game.update.bind(game);
        game.update = () => {};
      });
    }
    await page.goto('http://localhost/');
    await page.evaluate(([key, raw]) => localStorage.setItem(key, raw), [key, gunzipSync(fs.readFileSync(archive)).toString()]);
    await page.reload();
    await prepare();
    await page.selectOption('#setup-locale', 'zh-Hant');
    await page.click('#btn-continue');

    async function clickUnit(id, button = 'left') {
      const point = await page.evaluate(async id => {
        const game = ageOfAsh.game;
        const { defenseClickPoint } = await import('/js/core-defense.js');
        const unit = game.units.find(unit => unit.id === id);
        game.focusAt(unit.x, unit.y);
        for (let step = 0; step < 90; step++) game.updateCamera(1 / 60);
        return defenseClickPoint(game, unit, p => document.elementFromPoint(p.x, p.y)?.tagName === 'CANVAS');
      }, id);
      assert(point);
      await page.mouse.click(point.x, point.y, { button });
    }
    const phase = (stage, details) => console.log(JSON.stringify({ stage, ...details }));
    phase('INTENT', { ids, enemyId, protectedId });
    await clickUnit(ids[0]);
    await page.keyboard.down('Shift');
    for (const id of ids.slice(1)) await clickUnit(id);
    await page.keyboard.up('Shift');
    await clickUnit(enemyId, 'right');
    phase('COMMAND_SENT', { ids, enemyId });
    const accepted = await page.evaluate(() => ageOfAsh.game.selection.map(unit => ({
      id: unit.id, enemy: unit.target?.id, manual: unit.manualAttack, guard: unit.suspendedGuard?.protectedId,
    })));
    assert.deepEqual(accepted, ids.map(id => ({ id, enemy: enemyId, manual: true, guard: protectedId })));
    phase('COMMAND_ACCEPTED', { accepted });

    const damage = await page.evaluate(({ ids, enemyId }) => {
      const game = ageOfAsh.game, enemy = game.units.find(unit => unit.id === enemyId);
      const observed = [];
      const apply = game.applyDamage;
      game.applyDamage = function (target, amount, attacker, ...rest) {
        const before = target.hp;
        const result = apply.call(this, target, amount, attacker, ...rest);
        if (target === enemy && ids.includes(attacker?.id) && before > target.hp) {
          observed.push({ source: attacker.id, damage: Math.min(before, before - target.hp) });
        }
        return result;
      };
      for (let step = 0; step < 2700 && enemy.alive && game.phase !== 'defeat'; step++) advance(1 / 60);
      return { targetAlive: enemy.alive, time: game.time, observed };
    }, { ids, enemyId });
    assert(!damage.targetAlive);
    assert(damage.observed.length);
    phase('EXECUTED', damage);

    await page.keyboard.press('Escape');
    await page.click('#btn-save');
    const checkpoint = await page.evaluate(({ ids, key }) => {
      const snapshot = JSON.parse(localStorage.getItem(key));
      return snapshot.units.filter(unit => ids.includes(unit.id)).map(unit => ({
        id: unit.id, manual: unit.manualAttack, guard: unit.suspendedGuard?.protectedId, tactical: unit.tacticalOrder,
      }));
    }, { ids, key });
    assert.deepEqual(checkpoint, ids.map(id => ({ id, manual: false, guard: protectedId, tactical: null })));
    await page.reload();
    await prepare();
    await page.click('#btn-continue');
    const resumed = await page.evaluate(ids => {
      advance(1 / 60);
      return ids.map(id => {
        const unit = ageOfAsh.game.units.find(unit => unit.id === id);
        return { id, guard: unit.tacticalOrder?.protectedId ?? null, pending: unit.suspendedGuard ?? null };
      });
    }, ids);
    phase('EFFECT_OBSERVED', { threatRemoved: true, checkpoint, resumed, errors });
    assert.deepEqual(resumed, ids.map(id => ({ id, guard: protectedId, pending: null })));
    if (followReport) {
      const followGuard = require('../guard-spatial-2fe4/follow.cjs');
      const report = await page.evaluate(followGuard, { ids, seconds: 20 });
      fs.writeFileSync(followReport, JSON.stringify(report, null, 2) + '\n');
      assert.equal(report.protectedId, protectedId);
      assert.equal(report.phase, 'wave');
      assert(Math.abs(report.end - report.start - 20) < 1e-6);
      assert(report.guards.every(guard => guard.traveled > 0 && guard.hits.length > 0 && guard.guardAtEnd === protectedId));
    }
    if (checkpointPath) {
      await page.keyboard.press('Escape');
      await page.click('#btn-save');
      const raw = await page.evaluate(key => localStorage.getItem(key), key);
      assert(raw);
      fs.writeFileSync(checkpointPath, raw);
    }
    assert.deepEqual(errors, []);
    if (screenshot) await page.screenshot({ path: screenshot, animations: 'disabled' });
  } finally {
    await browser.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
