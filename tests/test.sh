#!/usr/bin/env bash
# Verifier for the GymFlow WeChat mini-program defect-fix task.
# 1) SHA-256 guard over the shipped baseline test files and their helpers,
# 2) node --test over the baseline tests and the verifier cases,
# 3) one reward.txt / reward.json write.
set -uo pipefail

ROOT="${GYMFLOW_ROOT:-/app}"
CASES_DIR="${GYMFLOW_CASES_DIR:-/tests/cases}"
OUT_DIR="${GYMFLOW_OUT_DIR:-/logs/verifier}"

cd "$ROOT" || { echo "ENV_ERROR: workspace $ROOT missing"; exit 1; }

mkdir -p "$OUT_DIR"
LOG="$OUT_DIR/test.log"
: > "$LOG"

# Guard: the shipped baseline tests (and their helpers) must be byte-identical.
declare -A EXPECTED=(
  [test/helpers/page-harness.js]=5fe3a57fdf3143c0e79f1a50702ba8d58be5bcd6bad46a1407219a817b7ab67c
  [test/helpers/wx-mock.js]=83a5ce5381db84ce41e027bf341d5900c2c95a2d8b4333ead1f6946a07476e50
  [test/pages.test.js]=8ff4dc2180fc571dabc9b26863bea0bae426f3831552b9190dcd5d26aecbb6d3
)

baseline_ok=1
for f in "${!EXPECTED[@]}"; do
  if [ ! -s "$f" ]; then
    echo "GUARD_FAIL: $f missing or empty" | tee -a "$LOG"
    baseline_ok=0
    continue
  fi
  got=$(sha256sum "$f" | cut -d' ' -f1)
  if [ "$got" != "${EXPECTED[$f]}" ]; then
    echo "GUARD_FAIL: $f was modified (sha256 $got)" | tee -a "$LOG"
    baseline_ok=0
  fi
done

# The case files are black-box: they read the public store, stats helpers,
# page factories and the wx double, so they run from test/ next to the
# baseline tests.
for f in "$CASES_DIR"/*.js; do
  cp "$f" "test/verify_$(basename "$f")" 2>>"$LOG"
done

echo "== node --test ==" | tee -a "$LOG"
node --test >>"$LOG" 2>&1
test_rc=$?

fails=$(grep -c "^not ok" "$LOG" || true)

score=0.0
if [ "$baseline_ok" -eq 1 ] && [ "$test_rc" -eq 0 ] && [ "$fails" -eq 0 ]; then
  score=1.0
fi

echo "test_rc=$test_rc fails=$fails baseline_ok=$baseline_ok" >> "$LOG"
echo "$score" > "$OUT_DIR/reward.txt"
printf '{"reward": %s, "test_rc": %s, "failing_tests": %s, "baseline_ok": %s}\n' \
  "$score" "$test_rc" "$fails" "$baseline_ok" > "$OUT_DIR/reward.json"
echo "reward=$score (written once to $OUT_DIR/reward.txt and $OUT_DIR/reward.json)"
exit 0
