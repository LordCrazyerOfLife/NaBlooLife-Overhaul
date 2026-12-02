#!/bin/bash
# Probes opencode every 10 min; when the free quota is back, runs the pending French batches.
cd "$(dirname "$0")/.." || exit 1
while true; do
  out=$(cd fr/batches && timeout 90 opencode run --auto -m opencode/big-pickle "Reply with just: ok" 2>&1)
  if ! echo "$out" | grep -q "usage limit"; then break; fi
  echo "$(date +%H:%M) quota still out"; sleep 600
done
echo "$(date +%H:%M) quota back, running"
python -I scripts/fr_run.py --prefix ui,ev --jobs 4
