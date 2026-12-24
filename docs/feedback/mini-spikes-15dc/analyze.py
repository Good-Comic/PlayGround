import csv
import hashlib
import json
import math
from pathlib import Path
from statistics import median

out = Path(__file__).resolve().parent
raw = (out.parent / 'mini-warm-7e45/timing.json').read_bytes()
assert hashlib.sha256(raw).hexdigest() == '0cd18093fb88cc82152153dec3c3b6e507d3cdff91586481904f522e0ce3bca0'
data = json.loads(raw)
route = (out.parent / 'mini-cross-34cf/frames.json').read_bytes()
assert hashlib.sha256(route).hexdigest() == data['route']
archive = json.loads(route)
assert all(data[k] == archive[k] for k in ('browser','build','prototype','w','h'))
assert not data['errors']
frames = archive['rows'][1:54]
assert len(frames) == 53 and all(f['leg'] == 1 for f in frames)
cut = median(f['overlap'] for f in frames)

def rank(rows, key, q):
    return sorted(x[key] for x in rows)[math.ceil(q*len(rows))-1]

runs = data['runs']
assert len(runs) == 8 and {(r['block'], r['warm']) for r in runs} == {
    (i, w) for i in range(4) for w in (True,False)}
events = []
for run in runs:
    rows = run['rows']
    assert [x['i'] for x in rows] == list(range(1,54))
    bp, lp = (rank(rows,k,.95) for k in ('base','local'))
    mode = '暖' if run['warm'] else '冷'
    print(run['block'],mode,'原版、原型 P95 毫秒',round(bp,2),round(lp,2))
    for j,x in enumerate(rows):
        assert x['updates'] == 1 and x['baseFirst'] == (run['startBase'] ^ bool(j%2))
        neighbors = [rows[t]['base'] if 0 <= t < len(rows) else None for t in (j-1,j,j+1)]
        peak = max(v for v in neighbors if v is not None)
        events.append(dict(block=run['block'], mode=mode, i=j+1, overlap=frames[j]['overlap'],
                           baseFirst=x['baseFirst'], local=x['local'], near=neighbors,
                           lp=lp, bp=bp, b90=rank(rows,'base',.90), peak=peak))

with (out/'spikes.csv').open('w',newline='') as f:
    writer = csv.writer(f,lineterminator='\n')
    writer.writerow('輪,組,步,重疊數,原版先,原型毫秒,前步原版,同步原版,後步原版,原型P95,原版P95,原版P90,分類'.split(','))
    for e in events:
        if e['local'] < e['lp']:
            continue
        category = '同步共同' if e['near'][1]>=e['bp'] else '鄰步共同' if e['peak']>=e['bp'] else '原型特有'
        writer.writerow([e['block'],e['mode'],e['i'],e['overlap'],int(e['baseFirst']),
                         *['' if x is None else round(x,3) for x in
                           [e['local'],*e['near'],e['lp'],e['bp'],e['b90']]],category])

print('重疊數中位數',cut)
for mode in ('冷','暖'):
    group = [e for e in events if e['mode']==mode]
    spikes = [e for e in group if e['local']>=e['lp']]
    for threshold in ('bp','b90'):
        same = sum(e['near'][1]>=e[threshold] for e in spikes)
        shared = sum(e['peak']>=e[threshold] for e in spikes)
        print(mode,threshold,'同步共同、僅鄰步共同、原型特有',same,shared-same,len(spikes)-shared)
    for high in (True,False):
        subset = [e for e in group if (e['overlap']>=cut)==high]
        tail = [e for e in subset if e['local']>=e['lp']]
        print(mode,'高' if high else '低','樣本、原型尖峰、原型特有、原版尖峰',len(subset),len(tail),
              sum(e['peak']<e['bp'] for e in tail),sum(e['near'][1]>=e['bp'] for e in subset))
