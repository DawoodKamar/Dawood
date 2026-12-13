# Lyra v9 review checks

Run commands from the repository root with the existing development site on port 4321. The scripts share the browser helper in `../qa`, the earlier interaction probes in `../qa6`, and the current version’s tests here. The local WebKit installation, Chromium, Firefox, ffmpeg and axe-core are test dependencies. No browser binaries are stored with these checks.

```bash
source lab/r5/lyra/qa9/env.sh
bash "$q/suite.sh" v9 opening:chromium opening:webkit trip:normal trip:reduced webkit:normal webkit:reduced
bash "$q/suite.sh" v9 widths:normal widths:reduced guard:chromium guard:webkit clearance:chromium clearance:webkit
bash "$q/suite.sh" v9 keyboard audit contrast links full:chromium full:webkit
bash "$q/suite.sh" v9 dated arc:chromium arc:webkit gestures carry physics lens gate curves edge
bash "$q/suite.sh" v9 flight:chromium flight:webkit history:chromium history:webkit next:chromium next:webkit
bash "$q/suite.sh" v9 interrupt:chromium interrupt:webkit resize:chromium resize:webkit
bash "$q/suite.sh" v9 shutter:chromium shutter:webkit
```

## Frame timing

Run the timing block by itself. The route comparison takes two passes through each room on the phone and desktop. All output, including v8 measurements for comparison, goes to `screens/v9`. The control for the desktop style and layout trace is the same Workshop route.

```bash
bash "$q/performance.sh" --baseline
node "$q/results.mjs"
node "$q/travel.mjs" v9 swaps-webkit 1 webkit
node "$q/travel.mjs" v8 swaps-webkit-v8 1 webkit
```

## Pictures and motion

Run the phone and desktop checks above before assembling the contact sheets. Run the recorder separately from the timing block. The comparison reads v8 in the browser. Its screenshots also stay in the new folder.

```bash
node lab/tools/version-shots.mjs http://127.0.0.1:4321 r5-lyra-v9
bash "$r/qa/firefox.sh" v9
bash "$q/compare.sh"
bash "$q/sheets.sh"
bash "$q/videos.sh" v9
node "$q/review.mjs"
node "$q/verify.mjs"
```
