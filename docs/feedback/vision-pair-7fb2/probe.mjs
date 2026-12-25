import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const hash=s=>createHash('sha256').update(s).digest('hex');
const source=readFileSync(new URL('../../../js/vision-mask.js',import.meta.url),'utf8');
assert.equal(hash(source),'07bdec53e1515052bb8cc94806b523e788cc81c3b1bc988169be65f4a98a368e');
const anchor='const distance = Math.hypot(x, y);';
assert.equal(source.split(anchor).length,2);
const candidate=source.replace(anchor,`const limit = other.radius + expanded;
      if (Math.abs(x) > limit || Math.abs(y) > limit) continue;
      ${anchor}`);
async function load(s){
  return (await import('data:text/javascript,'+encodeURIComponent(s))).pruneVisionCircles;
}
const base=await load(source), axis=await load(candidate);
const cases=[];
for(const n of [100,200]) for(const step of [30,120]){
  const circles=Array.from({length:n},(_,i)=>({x:i%10*step,y:Math.floor(i/10)*step,radius:180}));
  cases.push({label:n+(step===30?'密集':'疏散'),circles});
}

let checked=0;
function verify(c,inset=4){
  const copy=structuredClone(c),refs=c.slice();
  const a=base(c,inset);
  assert.deepEqual(c,copy);
  const b=axis(c,inset);
  assert.deepEqual(c,copy);
  assert.equal(a===c,b===c);
  assert.equal(a.length,b.length);
  for(let i=0;i<a.length;i++) assert.equal(a[i],b[i]);
  for(let i=0;i<c.length;i++) assert.equal(c[i],refs[i]);
  checked++;
}
function validate(){
  for(const {circles} of cases) verify(circles);
  const p={x:0,y:0,radius:10};
  for(const c of [[],[p],[p,p],[p,null],[p,{...p,x:NaN}],[p,{...p,radius:0}],
    [{...p,x:1e308},{...p,x:-1e308}],[{...p,radius:1e308},{...p,radius:1e308}]]) verify(c);
  for(const i of [0,-1,Infinity,NaN,Number.MIN_VALUE]) verify([p,{...p,x:25}],i);
  for(const d of [24-4e-15,24,24+4e-15]) for(const dir of [-1,1])
    for(const key of ['x','y']) verify([p,{...p,[key]:dir*d}]);
  let seed=0x7fb2;
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
  for(let k=0;k<2000;k++){
    const s=[1e-300,1e-150,1e-6,1,1e6,1e150,1e300][k%7];
    verify(Array.from({length:8+k%21},()=>({x:(rnd()-.5)*600*s,y:(rnd()-.5)*600*s,
      radius:(20+rnd()*300)*s})),4*s);
  }
  console.log('輸出物件與順序、輸入不變 PASS',checked);
}

if(process.argv[2]){
  const flip=Number(process.argv[2]),rows=[];
  if(flip) cases.reverse();
  for(const {label,circles} of cases){
    const expected=base(circles,4).length;
    function time(fn){
      const start=process.hrtime.bigint();
      const result=fn(circles,4);
      const ms=Number(process.hrtime.bigint()-start)/1e6;
      assert.equal(result.length,expected);
      return ms;
    }
    for(let i=-24;i<40;i++){
      const first=!!((i+flip)&1);
      const pair=first?{axis:time(axis),base:time(base)}:{base:time(base),axis:time(axis)};
      if(i>=0) rows.push({label,flip,i,axisFirst:first,...pair});
    }
  }
  console.log(JSON.stringify(rows));
}else{
  validate();
  const rows=[0,1].flatMap(flip=>JSON.parse(execFileSync(process.execPath,[fileURLToPath(import.meta.url),String(flip)])));
  assert.equal(rows.length,320);
  const counts=[];
  // 另行計數，不讓替換 Math.hypot 影響計時。
  for(const {label,circles} of cases){
    function count(fn){
      const original=Math.hypot;
      let n=0;
      try{
        Math.hypot=(x,y)=>{n++;return original(x,y)};
        fn(circles,4);
      }finally{Math.hypot=original}
      return n;
    }
    const record={label,base:count(base),axis:count(axis)};
    counts.push(record);
    console.log(label,'斜邊次數',record.base,record.axis);
    if(label==='200密集') assert.deepEqual([record.base,record.axis],[33621,29581]);
    for(const flip of [0,1,null]){
      const group=rows.filter(r=>r.label===label&&(flip===null||r.flip===flip));
      const stats=key=>{
        const a=group.map(r=>r[key]).sort((x,y)=>x-y);
        return [(a[a.length/2-1]+a[a.length/2])/2,a[Math.ceil(a.length*.95)-1]]
          .map(x=>x.toFixed(4)).join('/');
      };
      console.log(flip??'合計','原版及候選 P50/P95 毫秒',stats('base'),stats('axis'),
        '候選較快',group.filter(r=>r.axis<r.base).length,'/',group.length);
    }
  }
  writeFileSync(new URL('timing.json',import.meta.url),JSON.stringify({
    node:process.version,source:hash(source),candidate:hash(candidate),checked,counts,rows
  },null,2)+'\n',{flag:'wx'});
}
