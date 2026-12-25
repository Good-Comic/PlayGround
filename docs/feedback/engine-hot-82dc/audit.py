import gzip, json, math, subprocess
from statistics import mean

head='1b7eeed24591b258393dfe438aea4f9a56dce254'
def read(path, rev=head):
    return subprocess.check_output(['git','show',rev+':'+path])

def visibility(rev):
    return read('js/renderer.js',rev).split(b'  drawVisibility(game) {')[1].split(b'  visibleBounds(game)')[0]

def report(label, rev, rows):
    assert visibility(rev)==visibility(head)
    assert read('js/vision-mask.js',rev)==read('js/vision-mask.js')
    assert all(0<=fog<=total+0.001 for total,fog,_ in rows)
    ordered=sorted(rows,reverse=True)
    tail=ordered[:math.ceil(len(rows)/10)]
    def stats(group):
        total,fog,unit=zip(*group)
        return [round(v,2) for v in (mean(total),mean(fog),sum(fog)/sum(total)*100)] + (
            [round(mean(unit),2)] if None not in unit else [])
    print(label,len(rows),len(tail),stats(rows),stats(tail),
          '慢幀視野過半',sum(f>t/2 for t,f,_ in tail))

print('組別、繪製次數、最慢一成次數、全體與慢幀各列主畫面平均毫秒、視野平均毫秒、視野占比%、單位平均毫秒（若有逐幀紀錄）')
d='docs/feedback/frame-cost-a621/'
for name in ('base','after'):
    rev=read(d+name+'.txt').decode().split()[0]
    frames=json.loads(read(d+name+'.json'))
    assert len(frames)==48 and all(x['alive']==250 for x in frames)
    assert read('js/renderer.js',rev)==read('js/renderer.js')
    report('250-'+name,rev,[(x['draw'],x['drawVisibility'],x['drawUnit']) for x in frames])

d='docs/feedback/vision-axis-7a42d9b1/'
runs=[r for r in json.loads(read(d+'performance.json'))['rows'] if r['mode']=='after']
assert len(runs)==4
for r in runs:
    key=str(r['n'])+'-'+r['runId']
    a=json.loads(gzip.decompress(read(d+'raw-'+key+'.json.gz')))['subsystems']
    assert not r['truncated'] and len(a['fog'])==len(a['renderInclusive'])==r['visionCache']['calls']
    print('提前快取命中',r['visionCache']['hits'])
    report(key,r['source'],[(t,f,None) for t,f in zip(a['renderInclusive'],a['fog'])])

# 唯讀載入既有幾何案例，在記憶體插入計數，保留所有實際運算。
source=read('js/vision-mask.js').decode()
fixture=read('tests/vision-axis.test.mjs').decode().splitlines()[3]
assert fixture.startswith('const dense=')
anchor='const distance = Math.hypot(x, y);'
assert source.count(anchor)==1
counted=source.replace(anchor,'''
      pairs++;
      if(Math.max(Math.abs(x),Math.abs(y))>other.radius+expanded) outside++;
      const a=ids.get(source),b=ids.get(other);
      if(seen.has(b*200+a)) reverse++;
      seen.add(a*200+b);
      '''+anchor)
script=fixture+'''
const c=dense(), ids=new Map(c.map((s,i)=>[s,i])),seen=new Set();
let pairs=0,reverse=0,outside=0,calls=0;
const original=Math.hypot;
'''+counted+'''
Math.hypot=(...args)=>{calls++;return original(...args)};
const result=pruneVisionCircles(c,4);
Math.hypot=original;
const ref=await import('data:text/javascript,'+encodeURIComponent('''+json.dumps(source)+'''));
const expect=ref.pruneVisionCircles(c,4);
if(calls!==33621 || expect.length!==60 || result.length!==expect.length ||
   result.some((v,i)=>v!==expect[i])) throw Error('既有案例不符');
console.log('斜邊總數、圓心距離、反向重算、單軸超界、保留圓',calls,pairs,reverse,outside,result.length);
'''
print(subprocess.check_output(['node','--input-type=module'],input=script.encode()).decode().strip())
