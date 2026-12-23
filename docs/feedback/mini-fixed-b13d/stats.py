from pathlib import Path
from statistics import median
from math import ceil
import json
data=json.loads(Path(__file__).with_name('pairs.json').read_text())
rows=data['rows']
assert len(rows)==120 and data['checks']==[[0,0],[0,0]]
assert all(r['fixed'][4]==0 and r['redraw'][4]==13 for r in rows)
def stats(xs):
    return [round(v,3) for v in (median(xs),sorted(xs)[ceil(.95*len(xs))-1])]
def compare(rs,j):
    a=[x['fixed'][j] for x in rs]
    b=[x['redraw'][j] for x in rs]
    d=[y-x for x,y in zip(a,b)]
    print(len(rs),stats(a),stats(b),stats(d),sum(x>1e-6 for x in d))
print('樣本數、固定與重畫及配對差各自的 P50／P95（毫秒）、重畫較慢對數')
for j,s in enumerate(['產生遮罩','合成','遮罩合計','完整小地圖']):
    print(s)
    compare(rows,j)
for key in ['block','first']:
    for value in [0,1]:
        subset=[x for x in rows if x[key]==value]
        assert len(subset)==60
        print('合成',key,value)
        compare(subset,1)
