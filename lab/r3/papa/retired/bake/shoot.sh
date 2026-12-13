#!/usr/bin/env bash
# Bake the plates: write one page per plate and light pass, then photograph each page to a PNG.
# Usage: shoot.sh <scratch-dir> [name-prefix ...]
#   e.g. shoot.sh /tmp/bake            (everything)
#        shoot.sh /tmp/bake a- c-      (only the plates whose names start with a- or c-)
# Needs a browser session first: playwright-cli -s=papa open --browser=chromium
set -e
mkdir -p "$1"
OUT=$(cd "$1" && pwd); shift
HERE=$(cd "$(dirname "$0")" && pwd)
node "$HERE/bake.mjs" "$OUT" "$@"
LIST=$(cat "$OUT/list.json")
# the van first: bundle the model, render it from each plate's camera, and save the pictures beside the pages
ROOT=$(cd "$HERE/../../../../.." && pwd)
"$ROOT/node_modules/.bin/esbuild" "$HERE/van3d.mjs" --bundle --format=iife --outfile="$OUT/van3d.bundle.js" --log-level=warning
VANS=$(cat "$OUT/vans.json")
cat > "$OUT/vans.js" <<JS
async page => {
  const jobs = $VANS;
  if (!jobs.length) return 'no vans';
  await page.setViewportSize({ width: 1200, height: 750 });
  await page.goto('file://$OUT/van3d.html');
  await page.evaluate(() => window.vanReady);
  for (const j of jobs) {
    await page.evaluate((job) => window.renderVan(job), j);
    const [dl] = await Promise.all([page.waitForEvent('download'), page.evaluate((n) => window.saveVan(n), j.file)]);
    await dl.saveAs('$OUT/' + j.file);
  }
  return jobs.length + ' van pictures';
}
JS
playwright-cli -s="${PW_SESSION:-papa}" run-code "$(cat "$OUT/vans.js")" 2>&1 | sed -n 1,3p
cat > "$OUT/shoot.js" <<JS
async page => {
  const list = $LIST;
  for (const j of list) {
    await page.setViewportSize({ width: j.w, height: j.h });
    await page.goto('file://$OUT/' + j.file + '.html');
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(250);
    await page.screenshot({ path: '$OUT/' + j.file + '.png', omitBackground: false });
  }
  return list.length + ' shot';
}
JS
playwright-cli -s="${PW_SESSION:-papa}" run-code "$(cat "$OUT/shoot.js")" 2>&1 | sed -n 1,3p
