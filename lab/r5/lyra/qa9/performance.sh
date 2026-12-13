#!/usr/bin/env bash
set -eu
source lab/r5/lyra/qa9/env.sh
# Run this on its own. Video encoding changes the frame intervals.
if [[ ${1:-} == --baseline ]]; then
  node "$q/travel.mjs" v8 baseline-v8 2 > "$s/baseline-v8.log" 2>&1
fi
node "$q/travel.mjs" v9 swaps-final 2 > "$s/swaps-final.log" 2>&1
node "$q/trace.mjs" workshop trace-control v8 1440 >"$s/trace-control.log" 2>&1
node "$q/trace.mjs" workshop trace-final v9 1440 >"$s/trace-final.log" 2>&1
bash "$q/suite.sh" v9 profile:1 profile:3
