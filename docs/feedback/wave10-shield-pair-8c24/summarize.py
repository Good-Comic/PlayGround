"""比對同一份第九波恩賜存檔的四個尾段操作條件。"""
import gzip
import json
from pathlib import Path

folder = Path(__file__).resolve().parent
paths = {key: folder / key / 'boon.json.gz' for key in ('neither', 'retreat', 'shield')}
paths['both'] = folder.parent / 'wave10-gun-shield-90b1/escort/boon.json.gz'
runs = {key: json.loads(gzip.decompress(path.read_bytes())) for key, path in paths.items()}
assert len({run['inputSha'] for run in runs.values()}) == 1
assert len({run['chromium'] for run in runs.values()}) == 1
assert all(not run['errors'] for run in runs.values())

def actions_before(run, tick):
    return [row for row in run['actions'] if not isinstance(row[0], (float, int)) or row[0] < tick]

for run in runs.values():
    assert actions_before(run, 194) == actions_before(runs['both'], 194)

summary = {}
for key, run in runs.items():
    actions, end = run['actions'], run['end']
    reaction, = [row for row in actions if row[1] in ('late_shield', 'withheld_shield')]
    tick = reaction[0]
    hero_state = next(row[2]['hero'] for row in actions if row[:2] == [tick, 'position'])
    order, = [row for row in actions if row[:2] == [tick, 'focus'] and hero_state[0] in row[4]]
    pair = runs[{'both':'retreat', 'retreat':'both', 'shield':'neither', 'neither':'shield'}[key]]
    assert actions_before(run, tick) == actions_before(pair, tick)
    assert [r for r in end['hits'] if r[0] < tick] == [r for r in pair['end']['hits'] if r[0] < tick]
    gun_hits = [r for r in end['hits'] if 225 <= r[0] < 240 and r[2]=='warlord2' and r[4]=='mangonel']
    shield_events = [r for r in end['gunDamage'] if r['time'] >= tick and r['type']=='mangonel'
                     and (r.get('shield') or 0) > (r.get('afterShield') or 0)]
    guns = next(row[2]['guns'] for row in actions if row[:2] == [235, 'position'])
    summary[key] = dict(reaction=reaction, attackOrder=order, gunsAt235=[g[0] for g in guns],
                        bossGunHits225to240=len(gun_hits), bossGunDamage225to240=round(sum(r[5] for r in gun_hits),2),
                        gunShieldAbsorbed=round(sum(r['shield']-r['afterShield'] for r in shield_events),2),
                        shieldedGuns=sorted({r['id'] for r in shield_events}),
                        phase=end['phase'], waves=end['waves'], second=round(end['clock'],2),
                        coreHP=round(end['core'],2), bossHP=round(end.get('boss') or 0,2),
                        ramDamage=round(sum(r[5] for r in end['hits'] if r[2]=='core' and r[4]=='ram'),2))
print(json.dumps(summary, ensure_ascii=False, indent=2))
