from pathlib import Path
import json
root=Path(__file__).parent
def rows(name):
    return [json.loads(s) for s in (root/name).read_text().splitlines() if s.startswith(('[','{'))]
w=rows('withdraw.log')
assert w[0][7:9]==[True,119] and w[1][-1]==['unseen']
assert w[2][7:9]==[False,None] and w[-1][1:5]==[False,True,True,True]
for mode in ('base','hold'):
    end=rows('fog-'+mode+'.jsonl')[-2]
    assert end['phase']=='boon' and round(end['hp'],2)==850.28 and end['withdrawals']==6
n=json.loads((root/'native.json').read_text())
assert n[8]==[[127,True,115]] and n[6]['enemy115'] and not n[9]['enemy115']
assert [(round(t,2),d) for t,a,b,_,d in n[-1] if a==127 and b==115]==[(130.65,15),(131.6,15)]
for end in [n[-2],rows('counter.jsonl')[-2]]:
    assert end['phase']=='defeat' and round(end['clock'],2)==190.05
print('撤離、結算、改令與失守時點核對通過')
