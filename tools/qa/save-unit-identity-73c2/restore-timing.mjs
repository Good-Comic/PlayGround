import { pathToFileURL } from 'node:url';
import { performance } from 'node:perf_hooks';
import { packArmy } from './fixture.mjs';

globalThis.document ??= { documentElement: { dataset: {} }, dispatchEvent() {} };
globalThis.window ??= { innerWidth: 1440, innerHeight: 900 };
const [beforePath, afterPath] = process.argv.slice(2);
const [before, after] = await Promise.all([beforePath, afterPath].map(path => import(pathToFileURL(path))));
const source = new before.Game();
source.newRun(42, { civ: 'FRK', biome: 'steppe' });
packArmy(source);
const raw = JSON.parse(JSON.stringify(source.snapshot()));
const percentile = (samples, p) => [...samples].sort((a, b) => a - b)[Math.ceil(samples.length * p) - 1];

for (const count of [100, 200]) {
  const middle = raw.units.filter(unit => unit.id !== raw.heroId)
    .sort((a, b) => Math.hypot(a.x - 38, a.y - 38) - Math.hypot(b.x - 38, b.y - 38));
  const snapshot = { ...raw, units: [...middle.slice(0, count - 1), raw.units.at(-1)] };
  const variants = [{ name: 'before', Game: before.Game, samples: [] }, { name: 'after', Game: after.Game, samples: [] }];
  for (let round = -4; round < 16; round++) {
    const pair = round % 2 ? [...variants].reverse() : variants;
    for (const variant of pair) {
      const game = new variant.Game();
      const start = performance.now();
      game.restore(snapshot);
      const duration = performance.now() - start;
      if (round >= 0) variant.samples.push(duration);
      variant.restored = game.units.length;
    }
  }
  for (const { name, samples, restored } of variants) {
    const ms = value => +value.toFixed(2);
    console.log(JSON.stringify({ name, requested: count, restored, p50ms: ms(percentile(samples, .50)), p95ms: ms(percentile(samples, .95)), samplesMs: samples.map(ms) }));
  }
}
