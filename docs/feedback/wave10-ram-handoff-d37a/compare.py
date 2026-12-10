"""比對封存補兵組與提早轉火組 / Compare archived production with early retarget."""
import gzip
import json
from pathlib import Path
import sys


def read(path):
    p = Path(path)
    raw = p.read_bytes()
    return json.loads(gzip.decompress(raw) if p.suffix == ".gz" else raw)


archive, experiment = (read(path) for path in sys.argv[1:])
original, baseline = archive["records"]
trial, = experiment["records"]
assert experiment["inputSHA256"] == archive["inputSHA256"]
for key in ("initial", "investment", "reinforcement", "replacementOrder"):
    assert baseline[key] == trial[key], key
assert not trial["errors"]
handoff, = [(step["at"], order) for step in trial["steps"] for order in step["actions"]
            if order["intent"] == "ram_handoff"]
at, order = handoff
assert order["target"] == 397 and set(order["accepted"]) == {137, 142, 206}
for key in ("damage", "deaths", "routes", "targetChanges"):
    before = lambda run: [event for event in run["end"][key] if event["at"] <= at]
    assert before(baseline) == before(trial), key


def summary(run):
    end = run["end"]
    core = [hit for hit in end["damage"] if hit["id"] == 1]
    ram = [hit for hit in core if hit["sourceType"] == "ram"]
    boss = [hit for hit in end["damage"] if hit["type"] == "warlord2"]
    crew = {137, 142, 206}
    engagement = next((hit for hit in end["damage"] if hit["id"] == 397
                       and hit["source"] in crew and hit["orderedTarget"] == 397 and hit["at"] > at), None)
    boss_total = sum(hit["loss"] for hit in boss)
    return {
        "phase": end["phase"], "endAt": end["clock"], "bossHp": end["boss"], "bossDamageTotal": boss_total,
        "damageBefore90": sum(hit["loss"] for hit in core if hit["at"] <= 90),
        "ramDamageTotal": sum(hit["loss"] for hit in ram), "ramHits": ram, "firstVerifiedFocusHit": engagement,
        "ramKills": [death for death in end["deaths"] if death["type"] == "ram"],
        "bossKills": [death for death in end["deaths"] if death["type"] == "warlord2"],
    }


print(json.dumps({
    "matchedThrough": at, "handoff": order, "build": experiment["build"], "chromium": experiment["chromium"],
    "original": summary(original), "archivedReplacement": summary(baseline), "earlyRetarget": summary(trial),
}, indent=2))
