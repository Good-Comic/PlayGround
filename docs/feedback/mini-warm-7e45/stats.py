import json, math
from pathlib import Path
from statistics import median
data=json.loads(Path(__file__).with_name('timing.json').read_text())
runs=data['runs']
assert len(runs)==8 and not data['errors']
assert len({(r['slot'],r['warm'],r['startBase']) for r in runs})==8
keys=['base','local']
def pair(f):
    return [round(f(k),2) for k in keys]
def p95(rows):
    return pair(lambda k: sorted(x[k] for x in rows)[math.ceil(.95*len(rows))-1])
def cost(rows):
    return pair(lambda k: sum(x[k] for x in rows))
print('單位毫秒，每對依序為原版、原型。組別、首繪、預熱、移動 P95、含全部繪製總和')
for r in runs:
    w,m=r['warmup'],r['rows']
    assert [x['i'] for x in w]==([1,2,3,4,5,6,5,4,3,2,1,0] if r['warm'] else [])
    assert [x['i'] for x in m]==list(range(1,54))
    assert r['init']['updates']==0
    for j,x in enumerate(w+m):
        assert x['updates']==1 and x['scratchBefore']==(j>0)
        assert x['baseFirst']==(r['startBase'] ^ bool(j%2))
    r['total']=cost([r['init']]+w+m)
    print(r['block'], '暖' if w else '冷','原版先' if r['startBase'] else '原型先',cost([r['init']]),cost(w),p95(m),r['total'])
for warm in [False,True]:
    group=[r for r in runs if r['warm']==warm]
    rows=[x for r in group for x in r['rows']]
    print('暖' if warm else '冷',len(rows),'移動 P95',p95(rows),'移動 P50',pair(lambda k:median(x[k] for x in rows)))
    for b in [True,False]:
        print('首步原版先' if b else '首步原型先',p95([x for r in group if r['startBase']==b for x in r['rows']]))
    for field in ['warmup','rows']:
        print(field,'總耗時中位數',pair(lambda k:median(sum(x[k] for x in r[field]) for r in group)))
    print('含全部繪製總和中位數',[round(median(r['total'][i] for r in group),2) for i in range(2)])
for r in runs:
    print(r['block'],'暖' if r['warm'] else '冷','原型最慢三步與毫秒',[(x['i'],round(x['local'],1)) for x in sorted(r['rows'],key=lambda x:-x['local'])[:3]])
