"""核對原生配對與封存基準 / Verify the native pair against the archived control."""
import argparse
import gzip
import json
from pathlib import Path

parser = argparse.ArgumentParser()
parser.add_argument("pair", type=Path)
parser.add_argument("prior", type=Path)
args = parser.parse_args()


def read(path):
    payload = path.read_bytes()
    return json.loads(gzip.decompress(payload) if path.suffix == ".gz" else payload)


pair = read(args.pair)
prior = read(args.prior)
control, replacement = pair["records"]
assert pair["inputSHA256"] == prior["inputSHA256"]
assert control["initial"] == replacement["initial"] == prior["records"][0]["initial"]
for field in ("clock", "phase", "damage", "deaths"):
    assert control["end"][field] == prior["records"][0]["end"][field], field
assert not control["errors"] and not replacement["errors"]
purchase = replacement["investment"]
if not purchase:
    print(json.dumps({"pair": "PASS", "replacement": "NOT_TESTED", "reason": "未在截止時間前合法排隊"}))
    raise SystemExit()
before = purchase["before"]
for field in ("damage", "deaths"):
    baseline = [e for e in control["end"][field] if e["at"] <= before["at"]]
    observed = [e for e in replacement["end"][field] if e["at"] <= before["at"]]
    assert baseline == observed, field
assert before["naturalLosses"] and before["room"] and before["shopReady"]
assert purchase["deducted"] == before["cost"]
completed = replacement["end"]["replacement"].get("completed")
if not completed or completed["at"] >= 90:
    print(json.dumps({"pair": "PASS", "replacement": "INCONCLUSIVE", "completed": completed}))
    raise SystemExit()


def metrics(record):
    end = record["end"]
    hits = end["damage"]
    core = [hit for hit in hits if hit["id"] == 1]
    boss = [hit for hit in hits if hit["type"] == "warlord2"]
    rams = [hit for hit in core if hit["sourceType"] == "ram"]
    artillery = [hit for hit in boss if hit["sourceType"] == "mangonel"]
    unit = (end["replacement"] or {}).get("unitId")
    replacement_hits = [hit for hit in boss if unit and hit["source"] == unit]

    def total(events, cutoff=None):
        return round(sum(hit["loss"] for hit in events if cutoff is None or hit["at"] <= cutoff), 2)

    return dict(
        phase=end["phase"], endAt=end["clock"], bossHp=round(end["boss"], 2) if end["boss"] is not None else None,
        coreLoss90=total(core, 90), firstRamHit=rams[0]["at"] if rams else None, ramDamage90=total(rams, 90),
        ramDamageTotal=total(rams), bossMeleeAgainstCore90=total(
            [hit for hit in core if hit["sourceType"] == "warlord2" and hit["damageKind"] == "melee"], 90),
        bossDamage90=total(boss, 90), artilleryAgainstBoss90=total(artillery, 90),
        replacementBossDamage90=total(replacement_hits, 90), replacementBossDamageTotal=total(replacement_hits),
        replacementFirstBossHit=replacement_hits[0]["at"] if replacement_hits else None,
        bossKills=sum(death["type"] == "warlord2" and death["team"] == "enemy" for death in end["deaths"]),
        ramKills=sum(death["type"] == "ram" and death["team"] == "enemy" for death in end["deaths"]),
    )


print(json.dumps(dict(pair="PASS", inputSHA256=pair["inputSHA256"], build=pair["build"],
                      paid=purchase["deducted"], started=before["at"], completed=completed,
                      order=replacement["replacementOrder"], control=metrics(control),
                      replacement=metrics(replacement)), ensure_ascii=False, indent=2))
