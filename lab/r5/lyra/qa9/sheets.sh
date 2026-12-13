#!/usr/bin/env bash
set -eu
source lab/r5/lyra/qa9/env.sh
sheet="$r/qa/sheet.mjs"
node "$sheet" "$s/three-phones.webp" 314 680 3 "$s"/{first,webkit-normal-home,firefox}-390.png
node "$sheet" "$s/three-desktops.webp" 715 447 1 "$s"/{first,webkit-normal-home,firefox}-1440.png
node "$sheet" "$s/dates-390.webp" 260 563 5 "$s"/date-chromium-*-390.webp
node "$sheet" "$s/dates-1440.webp" 538 336 2 "$s"/date-chromium-*-1440.webp
node "$sheet" "$s/phone-scenes.webp" 265 574 4 "$s/first-390.png" "$s"/v9-{proof,march,launch}-390.webp "$s/gate-tests-390.png" "$s/door-workshop-390.png" "$s"/v9-{contact,footer}-390.webp
node "$sheet" "$s/desk-scenes.webp" 536 335 2 "$s/first-1440.png" "$s"/v9-{proof,march,launch}-1440.webp "$s/gate-tests-1440.png" "$s/door-workshop-1440.png" "$s"/v9-{contact,footer}-1440.webp
node "$sheet" "$s/readings.webp" 325 703 3 "$s"/rate-{6,24,51}-390.png
node "$sheet" "$s/doors-390.webp" 206 446 3 "$s"/{door,inside,back}-workshop-390.png "$s"/{door,inside,back}-hazmat-390.png "$s"/{door,inside,back}-chemistry-390.png
node "$sheet" "$s/doors-1440.webp" 390 244 3 "$s"/{door,inside,back}-workshop-1440.png "$s"/{door,inside,back}-hazmat-1440.png "$s"/{door,inside,back}-chemistry-1440.png
