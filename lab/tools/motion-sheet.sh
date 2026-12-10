#!/usr/bin/env bash
# Record a page while scrolling it with the mouse wheel, then turn the video
# into contact sheets so motion can be judged from still images.
#
# Usage: lab/tools/motion-sheet.sh <url> <out-dir> <name> [width] [height] [wheel-steps] [wheel-px] [step-ms]
# Example: lab/tools/motion-sheet.sh http://127.0.0.1:4321/lab/x/ /tmp/out home-desktop 1440 900 40 300 180
#
# Writes into <out-dir>:
#   <name>.webm               the recording
#   <name>-sheet-NN.png       contact sheets, 4 columns, 4 frames per second of video, in time order
#   <name>-first.png          the first screen after load (preloader / intro state)
# Read the sheets left to right, top to bottom. Each sheet holds 16 frames (4 seconds).
set -euo pipefail

URL=${1:?url}; OUT=${2:?out-dir}; NAME=${3:?name}
W=${4:-1440}; H=${5:-900}; STEPS=${6:-40}; PX=${7:-300}; MS=${8:-180}
S="ms-${NAME//[^a-zA-Z0-9]/-}-$$"

mkdir -p "$OUT"
OUT=$(cd "$OUT" && pwd)
cd "$OUT"

cleanup() { playwright-cli -s="$S" close >/dev/null 2>&1 || true; }
trap cleanup EXIT

playwright-cli -s="$S" open --browser=chromium about:blank >/dev/null
playwright-cli -s="$S" resize "$W" "$H" >/dev/null
playwright-cli -s="$S" video-start "$OUT/$NAME.webm" >/dev/null
playwright-cli -s="$S" goto "$URL" >/dev/null
playwright-cli -s="$S" run-code "async page => {
  await page.waitForTimeout(2500);
  await page.screenshot({ path: '$OUT/$NAME-first.png' });
  await page.mouse.move($W / 2, $H / 2);
  for (let i = 0; i < $STEPS; i++) { await page.mouse.wheel(0, $PX); await page.waitForTimeout($MS); }
  await page.waitForTimeout(1200);
  return 'scrolled';
}" >/dev/null
playwright-cli -s="$S" video-stop >/dev/null

VID="$OUT/$NAME.webm"
if [ ! -s "$VID" ]; then
  # Some versions save the video under the session folder; pick the newest webm.
  CAND=$(find "$OUT" -name '*.webm' -newer "$OUT/$NAME-first.png" -printf '%T@ %p\n' 2>/dev/null | sort -n | tail -1 | cut -d' ' -f2-)
  [ -n "$CAND" ] && mv "$CAND" "$VID"
fi
[ -s "$VID" ] || { echo "no video recorded" >&2; exit 1; }

rm -f "$OUT/$NAME"-sheet-*.png
ffmpeg -loglevel error -y -i "$VID" -vf "fps=4,scale=480:-1,tile=4x4:padding=4:color=white" "$OUT/$NAME-sheet-%02d.png"
echo "video:  $VID"
ls "$OUT/$NAME"-sheet-*.png
