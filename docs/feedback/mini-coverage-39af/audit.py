from pathlib import Path
from math import floor, ceil
import csv, hashlib, json

out=Path(__file__).resolve().parent
def read(path, digest):
    data=(out.parent/path).read_bytes()
    assert hashlib.sha256(data).hexdigest()==digest
    return json.loads(data)

probe=read('mini-copy-6d82/timing.json','05651ad991fbbb34e9d6d03bbcd8094d4e81390e937ce558300984983a547e6a')
route=read('mini-cross-34cf/frames.json',probe['route'])
assert all(route[k]==probe[k] for k in ('build','prototype','w','h'))
w,h=route['w'],route['h']
rows=route['rows']
assert len(rows)==178 and rows[0]['leg']==0 and route['mover']==132

def box(row):
    x,y=row['x']/50*w,row['y']/50*h
    rx,ry=7/50*w,7/50*h
    raw=[floor(x-rx)-2,floor(y-ry)-2,ceil(x+rx)+2,ceil(y+ry)+2]
    left,top,right,bottom=max(0,raw[0]),max(0,raw[1]),min(w,raw[2]),min(h,raw[3])
    assert left<right and top<bottom
    return [left,top,right-left,bottom-top],raw!=[left,top,right,bottom],min(left,top,w-right,h-bottom)

def merge(p,q):
    end1,end2=p[1]+p[3],q[1]+q[3]
    if p[0]==q[0] and p[2]==q[2] and max(p[1],q[1])<min(end1,end2):
        top=min(p[1],q[1])
        return [p[0],top,p[2],max(end1,end2)-top]

for check in probe['checks']:
    a,b=box(rows[22])[0],box(rows[23])[0]
    if check['step']==22:
        a,b=b,a
    assert [[a*2,b*2],[merge(a,b)*2]]==check['calls']

data=[]
for i,r in enumerate(rows[1:],1):
    assert r['local']==1 and r['mask']==r['map']==0
    a,c,d=box(rows[i-1])
    b,e,f=box(r)
    u=merge(a,b)
    data.append(dict(step=i,leg=r['leg'],changed=r['changed'],eligible=int(bool(u)),
                     both=int(bool(u and r['changed'])),clipped=int(c or e),margin=min(d,f),
                     before=a,after=b,union=u))
with (out/'frames.csv').open('w',newline='') as stream:
    writer=csv.DictWriter(stream,fieldnames=list(data[0]),lineterminator='\n')
    writer.writeheader()
    writer.writerows(data)
print('路段、移動、遮罩改變、可合併、兩者皆是、裁剪、最小邊距、變動像素總數、符合的變動像素數')
for leg in [1,2,3,4,0]:
    group=[x for x in data if not leg or x['leg']==leg]
    print(leg or '總計',len(group),sum(x['changed']>0 for x in group),
          *[sum(x[k] for x in group) for k in ('eligible','both','clipped')],
          min(x['margin'] for x in group),sum(x['changed'] for x in group),
          sum(x['changed'] for x in group if x['both']))
print('符合且變動的步驟與像素數',[(x['step'],x['changed']) for x in data if x['both']])
