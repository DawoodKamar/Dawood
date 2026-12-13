#!/usr/bin/env bash
set -eu
source lab/r5/lyra/qa6/env.sh
v="${1:?v6 or later}"
d="$s/$v/motion"
mkdir -p "$d"
for k in doors motion; do
  node lab/r5/lyra/qa9/film.mjs "$v" "$k" >"$s/$v/$k.log" 2>&1
  fps=4;[ "$k" = motion ] && fps=2
  for w in 390 1440;do
    ffmpeg -y -loglevel error -i "$d/$k-$w.webm" -vf "fps=$fps,scale=115:-1,tile=11x5:padding=2:color=white" -q:v 2 -frames:v 1 "$d/$k-$w-review.jpg"
  done
  tail -n 2 "$s/$v/$k.log"
done
