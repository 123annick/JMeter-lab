#!/usr/bin/env bash
# Runs ONE SauceDemo test in non-GUI mode and builds its HTML Dashboard.
# Usage: ./scripts/run_test.sh baseline|load|peak|stress|endurance [users] [seconds]
set -euo pipefail
cd "$(dirname "$0")/.."
TEST="${1:-baseline}"; PLAN_TEST="$TEST"; [ "$TEST" = "load" ] && PLAN_TEST="medium"
EXTRA=""; [ -n "${2:-}" ] && EXTRA="-Jusers=$2"; [ -n "${3:-}" ] && EXTRA="$EXTRA -Jduration=$3"
mkdir -p "reports/$TEST"; rm -rf "reports/$TEST/dashboard" "reports/$TEST/$TEST.jtl"
jmeter -n -t jmeter/SauceDemo_Performance_Test.jmx -Jtest="$PLAN_TEST" $EXTRA \
  -Jjmeter.reportgenerator.apdex_satisfied_threshold=2000 \
  -Jjmeter.reportgenerator.apdex_tolerated_threshold=4000 \
  -l "reports/$TEST/$TEST.jtl" -e -o "reports/$TEST/dashboard"
echo "Done. Dashboard: reports/$TEST/dashboard/index.html"
