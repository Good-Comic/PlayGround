import collections
import gzip
import json
import math
from pathlib import Path

root = Path(__file__).resolve().parents[3]
docs = root / "docs/feedback"
current = json.loads(gzip.decompress((docs / "blocker-stop-64ac/REPORT.json.gz").read_bytes()))
previous = json.loads(gzip.decompress((docs / "clear-blocker-7d31c8a6/REPORT.json.gz").read_bytes()))
row, original = current["rows"][0], previous["rows"][0]
observations = row["observations"]
truck = [step for step in observations["movement"] if step["id"] == 140]
guard = [step for step in observations["movement"] if step["id"] == 157]
stop = truck[-1]
guard_blocks = collections.Counter(
    blocker for step in guard
    if all(step[axis] == step["before"][axis] for axis in ("x", "y"))
    for blocker in step["blockers"]
)
checks = {
    "構建來源與172檔校驗": current["workflowPass"] and current["files"] == 172 and current["source"] == previous["source"],
    "相同原生初始狀態": row["initial"] == original["initial"],
    "相同原生命令與落點": row["events"] == original["events"],
    "12秒每秒狀態一致": row["progress"] == original["progress"],
    "投石車因抵達判定停止": stop["result"] == "arrived" and stop["status"] == "ready",
    "抵達替代節點而非指定位置": math.dist((stop["x"], stop["y"]), stop["goal"]) > .6 and math.dist((stop["x"], stop["y"]), tuple(stop["navGoal"][axis] for axis in ("x", "y"))) < .08,
    "投石車停滯時的主要阻擋者": sum(162 in step["blockers"] and step["x"] == step["before"]["x"] and step["y"] == step["before"]["y"] for step in truck) == 115,
    "護衛仍遭多名單位阻擋": all(guard_blocks[unit] > 0 for unit in (133, 111, 140)),
    "逐筆傷害一致且護衛157無命中": observations["hits"] == original["observations"]["hits"] and not any(hit["source"] == 157 for hit in observations["hits"]),
    "兩名工人死亡時間與來源一致": observations["deaths"] == original["observations"]["deaths"] and sorted(death["id"] for death in observations["deaths"]) == [92, 115],
}
for name, passed in checks.items():
    print(f"{'PASS' if passed else 'FAIL'} {name}")
assert all(checks.values())
print(json.dumps({"stop": stop, "guardBlockCounts": guard_blocks}, ensure_ascii=False))
