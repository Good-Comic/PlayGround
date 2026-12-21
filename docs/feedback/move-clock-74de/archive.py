"""核對封存量測，保留實際時鐘與正式門檻。"""
import gzip,json,math
from pathlib import Path
root=Path(__file__).resolve().parents[1]/'rally-perf-6b93'
for path in sorted(root.glob('r?.json.gz')):
    with gzip.open(path) as stream:
        row=json.load(stream)
    raw=row['raw']
    dt=raw['simDt']
    sim=sum(dt)/1000
    times=row['first_move_latency_seconds']
    assert len(times)==250 and row['composition']['player:villager']==40
    # tiered_protocol.js 依序加入 209 護衛、40 工人與主將
    late=[i for i,t in enumerate(times) if t is None or t>15]
    assert late==list(range(209,249))
    assert math.isclose(sim,row['measured_sim_seconds'],abs_tol=1e-6)
    assert math.isclose(len(late)/250,1-row['moved_fraction_15s'])
    assert math.isclose(sim+raw['simStart'],row['sim_time'],abs_tol=1e-6)
    print(path.name,dict(samples=len(dt),at_cap=sum(t>=49.999 for t in dt),
          sim=round(sim,4),wall=round(row['measured_wall_seconds'],4),
          warmupEndSim=round(raw['simStart'],4),endSim=round(row['sim_time'],4),
          missed15=len(late),guardFirst=times[0],completed=row['tier']['input']['complete']))
