# Sol v5 · Manila

[Open the page](http://127.0.0.1:4321/lab/r5/sol/v5/) · [Phone](screens/final-390.png) · [Desktop](screens/final-1440.png) · [Compare the three covers](../study/compare.html)

## What to try

- Pull the fan left, then give it a quick flick. The blue circle follows your thumb. A slow drag can stop at 24. A fast 180px flick from 51 carries through to 6. The [touch samples](v5-flick.json) include a measured 95ms pause before lift. The arrow keys and Home and End work on the quarter buttons.
- Scroll past the result. The white sheet opens out under the [two dated requests](../study/v5-unfold-final-390.webp). A pen finds the email field and draws its arrowhead only when the line gets there. The first crop says “8 required” at reading size. Open either image to see the full capture, change the date, zoom or pan with the keyboard.
- Open [Truck repair](motion/workshop-390.webm), [Hazardous waste](motion/hazmat-390.webm) or [Chemistry](motion/chemistry-1440.webm). The selected photograph and its label lift from the stack, pause on a row of perforations and pull away from the left corner. Back feeds the print under the same binding and into its plate. [Frame by frame](motion/workshop-390.webp) · [Desktop return](motion/workshop-1440.webm)
- Print the Squirro Neo receipt again. Each of its 33 marks represents a rebuilt page. A separate blue section labelled Side project carries the outage and the 217 pull requests. The neutral stamp uses the original portrait. The dock leaves the form and footer clear.

The three results are submissions per 1,000 page views, normalized from 0.6% in Q2 2024, 2.4% in Q1 2025 and 5.1% in Q3 2025. Only these three quarters can be selected. The [dated screenshots](../../../r3/research/squirro-wayback/EVIDENCE.md) show how the request changed. The December 2026 image postdates the 2025 reading, so the story makes no claim that the two-step form produced that result. [Fact sheet](../../../BRIEF.md)

## Frame times

I measured the same interactions in fresh Chromium contexts on the existing dev server. The phone profile used touch input at 390 × 844 with a device pixel ratio of 3. Desktop used a mouse at 1440 × 900 with a ratio of 1. I recorded animation frame intervals without simultaneous video capture or profiling. These are the highest per-run p95 and maximum intervals across two runs per profile, in milliseconds. Lower is better.

| Interaction | v4 p95 | v5 p95 | v4 max | v5 max |
| --- | ---: | ---: | ---: | ---: |
| Phone scroll after dragging, four passes | 33.4 | 16.8 | 133.4 | 16.8 |
| Phone return from a room, six trips | 16.8 | 16.8 | 166.6 | 50.0 |
| Desktop drag | 33.3 | 16.8 | 150.1 | 33.4 |
| Desktop scroll after dragging, four passes | 33.4 | 16.8 | 249.9 | 16.8 |
| Desktop return from a room, six trips | 16.8 | 33.3 | 183.3 | 116.7 |

[Baseline](measure/v4-baseline.json) · [Final measurement](measure/v5-printed.json) · [History fix](measure/v5-verify.json) · [Earlier run](measure/v5-repeat.json) · [Replay script](../tools/juror.mjs)

On the final desktop runs, both Workshop and Hazardous waste peaked at 50ms on return. Chemistry reached 116.7ms. It also produced a 183.3ms return on an earlier run, including a 159ms task before the page swap. Entering Chemistry can still cost a frame as its WebGL simulation starts. The final peak was 266.7ms on the emulated phone and 283.3ms on desktop. In [longer visits](measure/v5-settled.json) with the fluid already moving, returns peaked at 66.7ms on phone and 99.9ms on desktop. Desktop p95 rose to 83.3ms while the simulation rendered behind the sheet. I left that shared room code alone.

Across the three pairs of runs, the slowest phone return varied from 50.0 to 66.8ms and the slowest desktop drag varied from 33.3 to 33.4ms. Scrolling after using the fan stayed at or below 16.8ms throughout. These measurements cannot predict hardware Safari performance.

I also tried a swipe as the very first action in fresh tabs. Interrupting the opening animation peaked at 66.6ms on [v4](measure/v4-first-scroll.json) and 33.3ms on [v5](measure/v5-first-scroll.json). On both interrupted runs v5 kept a 352px buffer and switched to the sharp 51 print after 351ms of scroll silence. Waiting for the fan to finish gave a peak of 116.7ms on v4 and 33.4ms on v5. The v5 p95 was at most 16.8ms in all four cases.

## How the fan works

The three settled prints and the front faces are [drawn in advance](../tools/stock.mjs) from the original paper artwork. Only the motion buffer, 352 or 430 pixels wide, changes on a gesture. The printer caches the overlapping sheets in batches of six and keeps the top print sharp in its own layer. Once warm, a moving frame needs a single cached group and at most six loose sheets. Scroll waits for 340ms of quiet before switching to the settled print. The chosen image is prepared at departure and installed in the returning document before the swap.

The fresh artwork totals 590kB. About 440kB covers the regular entrance. The middle print can load when selected. The 120ms velocity window tolerates a small gap between the last movement and lift. A flick adds one stop in the direction of travel.

## Checks

- [Opening frames](../study/v5-entry.webp), [recorded motion](../study/v5-entrance.webp) and [image timing](measure/handoff.json) cover the first static six, the moving paper and the settled 51. With one image delayed 550ms, the selected quarter and visible print still matched throughout. The test then selected six more readings and verified that the reusable images let go of the old page on the way to the CV.
- [Layout](sweep.json) covered every integer width from 360 to 1920 plus 24 additional viewports without JavaScript. No overflow, 13px minimum sampled text and 44px minimum target. [Scripted checks](test-all.json) covered touch, keyboard, reduced motion, room visits, the archive, input validation and the thank-you route. The Netlify POST was intercepted locally. No message was sent.
- [Contrast](access.json) covered 18 text and background pairs. The lowest ratio was 6.44 to 1. [Dock and ink](attention.json) includes the first 100px of scroll, headings, all plates and a shorter viewport while entering a message.
- [Direct returns](routes.json) covered the room link, browser Back and Escape for all three rooms on both screens. Each restored the selected quarter, draft, focus and exact scroll position. In the jury’s desktop case, 2,448px returned to 2,448px. The return stamp sits on the selected photo at least 89px above its label in these tests and fades after 1.1 seconds.
- [Longer visits](chain.json) cover browser Forward, Next experience and an earlier row in the URL. The paper animation also passed [without native View Transitions](no-native-transition.json). Reduced motion keeps the information and controls, with no moving sheet.
- [Replay and drafts](extra-all.json) cover the printer button, CV, Thoughts, field values and a zoomed keyboard reader. The shared rooms produced graphics performance warnings. I found no page or console errors in the completed checks.
- [Frozen v4](measure/frozen.sha256) lists the 46 original source, public, gallery and review files checked before and after this pass.

## Review material

[Phone tour](motion/tour-390.webm) · [Desktop tour](motion/tour-1440.webm) · [Full phone](screens/final-390-full.webp) · [Full desktop](screens/final-1440-full.webp)

[Phone frames](../study/v5-390-video.webp) · [Desktop frames](../study/v5-1440-video.webp) · [Short screens](../study/v5-edges-final.webp) · [Tablets](../study/v5-tablets-final.webp) · [Reader](../study/v5-reader.webp) · [Printer](../study/v5-replay.webp) · [Links](../study/v5-jumps.webp)

[Without script](screens/nojs.png) · [Thank you](screens/thanks.png) · [Firefox at 390px](screens/firefox-390.png) · [Firefox at 1440px](screens/firefox-1440.png)
