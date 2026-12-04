"""Build the legacy static application from one source commit and verify each file."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess
import tarfile

ROOT = Path(__file__).resolve().parents[3]
ENTRY = ["index.html", "styles.css", "js", "assets"]


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("sha")
    parser.add_argument("out", type=Path)
    args = parser.parse_args()
    if not re.fullmatch(r"[a-f0-9]{40}", args.sha):
        parser.error("需要 40 字元完整提交 SHA")
    out = args.out.resolve()
    if out.is_relative_to(ROOT) or out.exists():
        parser.error("構建輸出必須是工作樹之外的新目錄")
    archive = subprocess.Popen(["git", "archive", args.sha, *ENTRY], cwd=ROOT, stdout=subprocess.PIPE)
    out.mkdir(parents=True)
    with archive.stdout, tarfile.open(fileobj=archive.stdout, mode="r|") as stream:
        stream.extractall(out, filter="data")
    if archive.wait():
        raise SystemExit("Git archive FAIL")

    resources = sorted(p for p in out.rglob("*") if p.is_file())
    for path in resources:
        if path.suffix in {".js", ".mjs"}:
            subprocess.run(["node", "--check", str(path)], check=True)
    hashes = {str(path.relative_to(out)): digest(path) for path in resources}
    metadata = out / "build-metadata.json"
    metadata.write_text(json.dumps({"source": args.sha, "files": hashes}, indent=2) + "\n")
    for name, expected in json.loads(metadata.read_text())["files"].items():
        if digest(out / name) != expected:
            raise SystemExit(f"SHA-256 FAIL: {name}")
    print(json.dumps({"source": args.sha, "files": len(hashes), "syntax": "PASS", "sha256": "PASS"}))


if __name__ == "__main__":
    main()
