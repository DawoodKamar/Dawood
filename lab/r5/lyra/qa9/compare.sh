#!/usr/bin/env bash
set -eu
source lab/r5/lyra/qa9/env.sh
node "$q/compare.mjs" >"$s/comparison.log"
sheet="$r/qa/sheet.mjs"
bash "$r/qa/compare.sh" v9
node "$sheet" "$s/v8-v9-phone.webp" 390 844 2 "$s"/v{8,9}-hero-390.webp
node "$sheet" "$s/v8-v9-desktop.webp" 890 556 1 "$s"/v{8,9}-hero-1440.webp
node "$sheet" "$s/v8-v9-evidence.webp" 314 680 4 "$s"/v{8,9}-proof-390.webp "$s"/v{8,9}-march-390.webp
node "$sheet" "$s/v8-v9-contact.webp" 296 641 4 "$s"/v{8,9}-contact-390.webp "$s"/v{8,9}-footer-390.webp
node "$sheet" "$s/v8-v9-large.webp" 628 393 2 "$s"/v{8,9}-march-1440.webp "$s"/v{8,9}-launch-1440.webp "$s"/v{8,9}-contact-1440.webp
node "$sheet" "$s/round5-phone.webp" 302 654 4 public/lab/versions/shots/r5-{sol-v6,sol-v7,lyra-v8,lyra-v9}-390.webp
node "$sheet" "$s/round5-desktop.webp" 626 391 2 public/lab/versions/shots/r5-{sol-v6,sol-v7,lyra-v8,lyra-v9}-1440.webp
