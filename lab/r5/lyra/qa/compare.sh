#!/usr/bin/env bash
set -eu
v=${1:-v5}
root=lab/r5/lyra
q=$root/qa/sheet.mjs
s=$root/screens/$v
shots=public/lab/versions/shots
# Reference crops come from the jury's calibration screenshots.
node "$q" "$s/against-winners-phone.webp" 269 582 5 "$s/first-390.png" "$root"/ref/{yehor,carter,artemii,garcy}-phone.webp
node "$q" "$s/against-winners-desktop.webp" 610 382 2 "$s/first-1440.png" "$root"/ref/{yehor,artemii,garcy}-desk.webp
node "$q" "$s/against-earlier-phone.webp" 269 582 5 "$s/first-390.png" "$shots"/r4-{rogue,relic,ember,nova}-390.webp
node "$q" "$s/against-earlier-desktop.webp" 498 311 3 "$s/first-1440.png" "$shots"/r4-{rogue,relic,ember,nova}-1440.webp "$shots/r3-uniform-1440.webp"
