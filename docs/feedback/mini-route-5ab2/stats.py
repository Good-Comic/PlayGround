from pathlib import Path
import hashlib,json,math,statistics
root=Path(__file__).parent
raw=(root.parent/'mini-cross-34cf'/'frames.json').read_bytes()
data=json.loads((root/'timing.json').read_text())
assert data['route']==hashlib.sha256(raw).hexdigest() and not data['errors']
archive=json.loads(raw)
assert len(archive['rows'])==len(data['rows'])==178
for i,(a,r) in enumerate(zip(archive['rows'],data['rows'])):
    assert i==r['index'] and r['baseFirst']==(i%2==0) and r['updates']==a['local']==int(i>0)
    assert all(a[k]==r[k] for k in ['x','y','leg','overlap'])
    assert all(math.isfinite(r[k]) and r[k]>=0 for k in ['base','local'])
def show(name,rs):
    a,b=([r[k] for r in rs] for k in ['base','local'])
    def summary(s):
        return [round(statistics.median(s),3),round(sorted(s)[math.ceil(len(s)*.95)-1],3)]
    x,y=summary(a),summary(b)
    print(name,len(rs),x,y,round(100*(1-y[1]/x[1]),1),sum(i>j for i,j in zip(a,b)))
    return y[1]<x[1]
print('分組、對數、原版及原型的 P50／P95 毫秒、P95 降幅百分比、原型較快對數')
rows=data['rows'][1:]
ok=show('四段移動',rows)
for leg in range(1,5):
    show('路段'+str(leg),[r for r in rows if r['leg']==leg])
for first in [True,False]:
    show('原版先' if first else '原型先',[r for r in rows if r['baseFirst']==first])
show('至少三重',[r for r in rows if r['overlap']>=3])
show('含起始幀',data['rows'])
assert ok,'四段移動 P95 未改善'
