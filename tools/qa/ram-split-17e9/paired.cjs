const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { chromium } = require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright-core');

const [build, checkpoint, output, screenshot] = process.argv.slice(2);
const root = path.resolve(build);
const raw = fs.readFileSync(checkpoint, 'utf8');
const source = JSON.parse(raw);
const scenarios = [
  { name: 'hold', ids: [] },
  { name: 'siege-only', ids: [131] },
  { name: 'siege-and-one-guard', ids: [131, 70] },
  { name: 'siege-and-three-guards', ids: [131, 16, 24, 70] }
];
const targetId = 127, guards = [16, 24, 70], limit = 30;
const rows = [];
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };

async function run() {
  const browser = await chromium.launch({ headless: true, executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] });
  try {
    for (const { name, ids } of scenarios) {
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
      await context.addInitScript(raw => localStorage.setItem('riftwatch.playtest.v227.run.v1', raw), raw);
      await page.goto('http://localhost/');
      await page.waitForFunction(() => /^SHA256_MATCH_/.test(ageOfAsh?.playtestBuild?.resourceVerification || ''));
      await page.selectOption('#setup-locale', 'zh-Hant');
      await page.evaluate(() => {
        const game = ageOfAsh.game;
        window.advance = game.update.bind(game);
        game.update = () => {};
      });
      await page.click('#btn-continue');
      const initial = await page.evaluate(({ targetId, guards }) => {
        const game = ageOfAsh.game, core = game.getTownCenter();
        const target = game.units.find(unit => unit.id === targetId);
        return { time: game.time, hp: core.hp, ramHp: target.hp, wave: game.waveIndex,
          rng: game.rng.state, visible: game.isVisible(target), threatensCore: target.target === core,
          guards: guards.map(id => game.units.find(unit => unit.id === id).tacticalOrder?.protectedId ?? null) };
      }, { targetId, guards });
      assert.equal(initial.time, source.time);
      assert.equal(initial.hp, source.buildings.find(building => building.type === 'core').hp);
      assert.equal(initial.ramHp, source.units.find(unit => unit.id === targetId).hp);
      assert(initial.threatensCore && initial.visible && initial.guards.every(id => id === 1));
      if (rows.length) assert.deepEqual(initial, rows[0].initial);

      async function click(id, button = 'left') {
        const point = await page.evaluate(async id => {
          const game = ageOfAsh.game, unit = game.units.find(unit => unit.id === id);
          game.focusAt(unit.x, unit.y);
          for (let tick = 0; tick < 90; tick++) game.updateCamera(1 / 60);
          const { defenseClickPoint } = await import('/js/core-defense.js');
          return defenseClickPoint(game, unit, p => document.elementFromPoint(p.x, p.y)?.tagName === 'CANVAS');
        }, id);
        assert(point, 'No native hit point for ' + id);
        await page.mouse.click(point.x, point.y, { button });
      }
      if (ids.length) {
        await click(ids[0]);
        await page.keyboard.down('Shift');
        for (const id of ids.slice(1)) await click(id);
        await page.keyboard.up('Shift');
        assert.deepEqual(await page.evaluate(() => ageOfAsh.game.selection.map(unit => unit.id)), ids);
        await click(targetId, 'right');
      }
      const accepted = await page.evaluate(({ ids, targetId, guards }) => {
        const game = ageOfAsh.game, byId = id => game.units.find(unit => unit.id === id);
        return {
          attackers: ids.filter(id => byId(id).manualAttack && byId(id).target?.id === targetId),
          retained: guards.filter(id => byId(id).tacticalOrder?.protectedId === 1),
          suspended: guards.filter(id => byId(id).suspendedGuard?.protectedId === 1)
        };
      }, { ids, targetId, guards });
      assert.deepEqual(accepted, { attackers: ids, retained: guards.filter(id => !ids.includes(id)),
        suspended: guards.filter(id => ids.includes(id)) });

      const outcome = await page.evaluate(({ ids, targetId, guards, limit }) => {
        const game = ageOfAsh.game, core = game.getTownCenter(), byId = id => game.units.find(unit => unit.id === id);
        const target = byId(targetId);
        const enemyHits = [], coreHits = [], samples = [];
        const apply = game.applyDamage;
        let killed = null;
        game.applyDamage = function (unit, amount, attacker, ...rest) {
          const before = Math.max(0, unit.hp);
          const result = apply.call(this, unit, amount, attacker, ...rest);
          const damage = before - Math.max(0, unit.hp);
          if (damage > 0 && (unit === core || unit === target)) {
            const hit = { time: this.time, attacker: attacker?.id ?? null, damage, lethal: !unit.alive };
            (unit === core ? coreHits : enemyHits).push(hit);
            if (unit === target && !unit.alive) killed = hit;
          }
          return result;
        };
        try {
          for (let tick = 0; tick < limit * 60 && core.alive; tick++) {
            advance(1 / 60);
            if (tick % 60 === 0) samples.push({ time: game.time, coreHP: core.hp, targetHP: target.hp,
              positions: ids.map(id => { const u = byId(id); return u ? [id, u.x, u.y, u.state, u.target?.id ?? null] : [id, null]; })
            });
          }
        } finally { game.applyDamage = apply; }
        return { stop: game.time, phase: game.phase, coreHP: Math.max(0, core.hp), targetHP: Math.max(0, target.hp),
          alive: target.alive, killed, enemyHits, coreHits, samples,
          endGuards: guards.map(id => [id, byId(id)?.tacticalOrder?.protectedId ?? null]),
          remainingRams: game.units.filter(unit => unit.alive && unit.team === 'enemy' && unit.type === 'ram').map(unit => unit.id) };
      }, { ids, targetId, guards, limit });
      rows.push({ name, ids, initial, accepted, outcome, errors });
      fs.writeFileSync(output, JSON.stringify({ sourceCommit: JSON.parse(fs.readFileSync(path.join(root, 'build-metadata.json'))).commit,
        sha256: crypto.createHash('sha256').update(raw).digest('hex'), targetId, limit, rows }, null, 2) + '\n');
      assert.deepEqual(errors, []);
      assert(outcome.stop - initial.time <= limit + 1e-6);
      if (screenshot && name === 'siege-only') await page.screenshot({ path: screenshot, animations: 'disabled' });
      await context.close();
    }
  } finally { await browser.close(); }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
