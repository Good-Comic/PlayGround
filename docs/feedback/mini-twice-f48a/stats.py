from pathlib import Path
import json,math,statistics
data=json.loads(Path(__file__).with_name('pairs.json').read_text())
rows=data['rows']
assert len(rows)==120 and all(r['fills']==13 for r in rows)
assert len(data['checks'])==2 and all(c['diff']==0 and c['changed']>0 for c in data['checks'])
def summary(xs):
    return [round(x,3) for x in (statistics.median(xs),sorted(xs)[math.ceil(.95*len(xs))-1],max(xs))]
def compare(label,rs):
    a=[r['one'] for r in rs]
    b=[r['two'] for r in rs]
    d=[x-y for x,y in zip(a,b)]
    print(label,len(d),summary(a),summary(b),summary(d),
          sum(x>1e-6 for x in d),sum(abs(x)<=1e-6 for x in d),sum(x< -1e-6 for x in d))
print('組別、對數、首次／第二次／逐對差各自的 P50、P95、最大值（毫秒），首次較慢、同值、第二次較慢對數')
compare('全部',rows)
for i in range(2):
    compare('先合成'+str(i),[r for r in rows if r['first']==i])
    for j in range(2):
        s=[r for r in rows if r['first']==i and r['preparedFirst']==j]
        assert len(s)==30
        compare('先合成'+str(i)+'先鋪底'+str(j),s)
