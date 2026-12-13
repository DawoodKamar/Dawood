#!/usr/bin/env bash
set -eu
source lab/r5/lyra/qa6/env.sh
v=${1:?Specify a revision}; shift
case "$v" in v9) :;; *) echo 'This suite targets v9'; exit 1;; esac
mkdir -p "$s/$v"
code=0
for entry in "$@"; do 
  script="${entry%%:*}"
  params=()
  if [[ "$entry" = *:* ]]; then params=("${entry#*:}");fi
  file="$s/$v/${entry//:/-}.log"
  run="lab/r5/lyra/qa9/$script.mjs"
  if [[ ! -f "$run" ]]; then run="$q/$script.mjs";fi
  if [[ ! -f "$run" ]]; then run="lab/r5/lyra/qa/$script.mjs"; fi
  if (if [[ "$entry" = *webkit* && -d lab/r5/lyra/qa9/.webkit ]];then source lab/r5/lyra/qa9/webkit-env.sh;fi; node "$run" "$v" "${params[@]}") >"$file" 2>&1 && ! grep -q '^FAIL' "$file"; then
    echo "Pass $v $entry"
  else
    echo "Failure on $v $entry"; tail -n 15 "$file";code=1
  fi
done
exit "$code"
