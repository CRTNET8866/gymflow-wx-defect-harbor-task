#!/usr/bin/env bash
# Reference solution for the GymFlow WeChat mini-program defect-fix task.
set -euo pipefail

APP_DIR="${GYMFLOW_ROOT:-/app}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

cd "$APP_DIR"
git apply --whitespace=nowarn "$SCRIPT_DIR/reference.patch"
node --test
echo "reference defect fixes applied and verified"
