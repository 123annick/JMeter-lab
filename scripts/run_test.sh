#!/usr/bin/env bash
# Runs one test and builds its HTML Dashboard (Linux, macOS and GitHub Actions).
# Usage:   ./scripts/run_test.sh TEST [USERS] [SECONDS]
# TEST is: baseline, load, peak, stress or endurance
set -e
cd "$(dirname "$0")/.."

# 1. Read the options
TEST="${1:-baseline}"
OPTIONS="-Jtest=$TEST"
if [ -n "$2" ]; then OPTIONS="$OPTIONS -Jusers=$2"; fi
if [ -n "$3" ]; then OPTIONS="$OPTIONS -Jduration=$3"; fi

# 2. Delete the old results of this test (JMeter needs an empty dashboard folder)
OUT="reports/$TEST"
mkdir -p "$OUT"
rm -rf "$OUT/dashboard" "$OUT/$TEST.jtl"

# 3. Run: -n no GUI, -t test plan, -q settings, -l results file, -e -o dashboard
jmeter -n -t jmeter/SauceDemo_Performance_Test.jmx -q jmeter/report.properties $OPTIONS \
  -l "$OUT/$TEST.jtl" -e -o "$OUT/dashboard"
echo "Done. Open $OUT/dashboard/index.html"
