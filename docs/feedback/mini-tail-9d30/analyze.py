from pathlib import Path
from statistics import median
import json
root=Path(__file__).parent
def read(name):
    return json.loads((root/(name+'.json')).read_text())
def summary(xs):
    assert len(xs)==120
    return [round(median(xs),4),round(sorted(xs)[113],4)]
for key in 'ab':
    rows=[r[key] for r in read('plain')['rows']]
    print(key,'未追蹤 重畫、合成、遮罩、完整小地圖',*[summary(col) for col in zip(*rows)])
    print(key,'五段遮罩 P95',[round(sorted(x[2] for x in rows[i:i+24])[22],3) for i in range(0,120,24)])
    marks=read('marks')
    def duration(i,start,end):
        a,b=[marks[f'rw/{i}/{key}{j}'] for j in (start,end)]
        return [(b[j]-a[j])/1000 for j in (0,1)]
    for name,start,end in [('重畫',0,1),('合成',1,2),('遮罩',0,2)]:
        samples=[duration(i,start,end) for i in range(120)]
        wall,cpu=zip(*samples)
        print(key,name,'經過、執行緒、差額',summary(wall),summary(cpu),summary([x-y for x,y in samples]))
    slow=sorted(range(120),key=lambda i:samples[i][0])[-6:]
    print(key,'最慢六次遮罩索引',slow)
    for name,start,end in [('重畫',0,1),('合成',1,2),('遮罩',0,2)]:
        print(name,'累計經過、執行緒',*[round(sum(col),3) for col in zip(*(duration(i,start,end) for i in slow))])
