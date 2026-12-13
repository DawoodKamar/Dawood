#!/usr/bin/env bash
set -eu
source lab/r5/lyra/qa6/env.sh
v=${1:?Specify a revision}; shift
case "$v" in v[6789]|v[1-9][0-9]) :;; *) echo 'Expected v6 or newer'; exit 1;; esac
mkdir -p "$s/$v"
code=0
for entry in "$@"; do 
  script="${entry%%:*}"
  params=()
  if [[ "$entry" = *:* ]]; then params=("${entry#*:}");fi
  file="$s/$v/${entry//:/-}.log"
  run="$q/$script.mjs"
  if [[ ! -f "$run" ]]; then run="lab/r5/lyra/qa/$script.mjs"; fi
  if node "$run" "$v" "${params[@]}" >"$file" 2>&1 && ! grep -q '^FAIL' "$file"; then
    echo "Pass $v $entry"
  else
    echo "Failure on $v $entry"; tail -n 15 "$file";code=1
  fi
done
exit "$code"
