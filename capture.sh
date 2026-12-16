#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "$0")"
python3 ./deploy-release.py verify
: "${RUNTIME_DIR:?OmGithub runtime is required}"
: "${CAPTURE_URL:?CAPTURE_URL is required}"
: "${CAPTURE_DIR:?CAPTURE_DIR is required}"
CAPTURE_AUTO_START=false CAPTURE_READY_SELECTOR='#game' node "$RUNTIME_DIR/scripts/default-capture.mjs"
python3 ./deploy-release.py verify
