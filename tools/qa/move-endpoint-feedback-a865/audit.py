import gzip
import json
import sys
from pathlib import Path

reports = Path(sys.argv[1])
evidence = Path(sys.argv[2])
baseline_dir = Path(__file__).resolve().parents[3] / "docs/feedback/blocker-stop-64ac"
baseline = json.loads(gzip.decompress((baseline_dir / "REPORT.json.gz").read_bytes()))["rows"][0]
messages = {
    "zh-Hant": "有單位停在替代落點，可重新指定目的地。",
    "zh-Hans": "有单位停在替代落点，可重新指定目的地。",
    "en": "Some units stopped short. Choose another destination.",
    "ja": "一部のユニットが手前で停止しました。目的地を指定し直せます。",
}
for locale, message in messages.items():
    raw = (reports / locale / "REPORT.json").read_bytes()
    report = json.loads(raw)
    assert report["workflowPass"] and report["files"] == 172, locale
    row = report["rows"][0]
    notices = [event for event in row["observations"]["notices"] if event["message"] == message]
    assert len(notices) == 1, (locale, notices)
    assert abs(notices[0]["at"] - 609.2667666665178) < 1e-7, locale
    for key in ("initial", "events", "progress", "final"):
        assert row[key] == baseline[key], (locale, key)
    for key in ("movement", "hits", "deaths"):
        assert row["observations"][key] == baseline["observations"][key], (locale, key)
    (evidence / f"{locale}.json.gz").write_bytes(gzip.compress(raw, mtime=0))
    print(f"PASS {locale} 右鍵移動結果提示一次，移動與救援事件一致")
