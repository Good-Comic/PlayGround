"""Run the Node integration gate with the real browser-global and replay prerequisites."""
import argparse
import os
from pathlib import Path
import subprocess
import tempfile


ROOT = Path(__file__).resolve().parents[2]
FIXTURE = "./tools/qa/ram-pick-065e2912/node-dom-fixture.mjs"
HEROES = ("BYZ", "KOR", "SPA", "TUR", "MNG", "BRI", "MAG")
MATRIX = "tests/remaining-hero-atlas.test.mjs"
REPLAYS = {
    "RIFTWATCH_NARROW_REPLAY": "docs/evidence/v228-nav/native-before-per-update.json.gz",
    "RIFTWATCH_PLANNER_SAVE": "docs/feedback/natural-7e91/evidence/natural/final-wave4-pending-save.json",
}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--focused", action="store_true", help="Run the two replay gates, ally detour, and hero matrix.")
    args = parser.parse_args()
    with tempfile.TemporaryDirectory(prefix="riftwatch-node-gate-") as scratch:
        env = dict(os.environ)
        for key, relative in REPLAYS.items():
            present = ROOT / relative
            if not present.is_file():
                target = Path(scratch) / present.name
                with target.open("wb") as output:
                    subprocess.run(["git", "show", f"HEAD:{relative}"], cwd=ROOT, stdout=output, check=True)
                present = target
            env[key] = str(present)
        base = ["node", "--import", FIXTURE, "--test", "--test-concurrency=4"]
        tests = sorted(str(path.relative_to(ROOT)) for path in (ROOT / "tests").glob("*.test.mjs"))
        if args.focused:
            tests = ["tests/narrow-native-replay.test.mjs", "tests/planner-grid-recovery.test.mjs", "tests/ally-attack-detour.test.mjs"]
        jobs = [("integration", [name for name in tests if name != MATRIX], env)]
        jobs.extend((hero, [MATRIX], dict(env, HERO_CIV=hero)) for hero in HEROES)
        failure = False
        for label, files, job_env in jobs:
            print(f"Running {label}", flush=True)
            result = subprocess.run(base + files, cwd=ROOT, env=job_env, check=False)
            print(f"{label}: {'PASS' if result.returncode == 0 else 'FAIL'}", flush=True)
            failure |= result.returncode != 0
        return int(failure)


if __name__ == "__main__":
    raise SystemExit(main())
