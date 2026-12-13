# Sol v4 · One last form

The first thing I can do with the result is pick it up. The white pages interrupting the orange sheets mark 6 and 24. The blue ring follows the thumb and settles on the reported quarter. On desktop, putting Kamar below Dawood let the fan grow almost to the edges of the page. In the [phone comparison](../study/v3-v4-against-phone.webp) the important difference from v3 is one small line on the paper. It now tells you whose result you're holding.

## What I kept honest

| Quarter | Form submissions per page view | Sheets per 1,000 views |
| --- | ---: | ---: |
| Q2 2024 | 0.6% | 6 |
| Q1 2025 | 2.4% | 24 |
| Q3 2025 | 5.1% | 51 |

These are normalized readings from [the fact sheet](../../../BRIEF.md). Only the sheet motion interpolates. The old eight-field modal is from December 2024 and the email-first step is from December 2026. The [dated archive](../../../r3/research/squirro-wayback/EVIDENCE.md) shows the design changes. A capture from 2026 cannot establish what caused a rate measured in 2025. The text describes the earlier work and the continuing tests separately. The 37-minute outage and 217 pull requests belong to a side project. The orange receipt is explicitly for Squirro Neo.

## What moves

The first six sheets are already in the HTML as a poster. The intro reaches 51 in 960ms. During motion the high-density display can keep the print face in a separate layer while the renderer draws the overlapping stock at lower resolution. At rest it composites once at high resolution and stops. A horizontal gesture on the object or dates has velocity and a damped landing. A vertical one scrolls the page normally. Tapping, arrow keys, Home and End also select a quarter.

The archive starts from the actual position and angle of the front sheet. A pen follows the email field from the earlier form to the later one. The room photograph enlarges from its visible crop, peels along a perforation and closes in reverse. A small printer feeds a check for each page. The portrait lands beside the blank form. Controls use 280ms and longer handoffs use 820ms. Reduced motion shows all the evidence immediately. In a browser without view transitions the rooms remain ordinary links.

## Review material

* [Phone tour](motion/tour-390.webm) and [desktop tour](motion/tour-1440.webm)
* [Workshop](motion/workshop-390.webm), [hazmat](motion/hazmat-1440.webm) and [chemistry](motion/chemistry-390.webm) round trips
* [Full phone page](screens/final-390-full.webp) and [full desktop page](screens/final-1440-full.webp)
* [Narrow phones](../study/v4-narrow.webp), [landscape](../study/v4-edges-b.webp), [archive reader](../study/v4-reader.webp), [print replay](../study/v4-replay.webp) and [Work and Write landings](../study/v4-jumps.webp)
* [No script](screens/nojs.png), [thank-you page](screens/thanks.png) and Firefox reduced-motion first screens at [390](screens/firefox-390.png) and [1440](screens/firefox-1440.png)

## Checks

* [Layout](sweep.json) passed for all 1,561 integer widths from 360 to 1920 plus 24 additional viewport combinations with script disabled. Zero horizontal overflow, 13px minimum sampled type, 44px minimum target. The narrowest gap between the quarter selector and navigation measured 12.75px.
* [Chromium](test-all.json) passed at 38 sampled sizes with script. In all nine room tests the scroll position and focused link matched on return. The shared rooms produced graphics performance warnings and Astro reported the reduced-motion preference. No console or page errors.
* [Access and copy](access.json) covers 16 colour pairs with a minimum of 6.44 to 1, the exact title, 236 words excluding contact field labels, both navigation targets, native vertical scrolling through the fan, a rotation and changing motion preference mid-page. The [additional checks](extra-all.json) cover drag from the quarter text, keyboard panning, replay, drafts and back navigation through the workshop, CV and Thoughts.
* The 390 × 844 test at 2× scale recorded 184 animation frames in 3.2 seconds of quarter changes. The median interval was 16.7ms and the 95th percentile was 16.8ms. Two exceeded 34ms. A [heavier run](frames-final.json) reached 49.9ms at the 95th percentile, while [two](frames-repeat1.json) [repetitions](frames-repeat2.json) held 16.8ms. The opening fold was the other expensive part. These are local frame intervals, with recording disabled. They cannot establish device performance.
* I intercepted the contact POST in Chromium and checked the target path, field names and payload. I loaded the actual thank-you route separately. The brief excludes a production build. Live Netlify delivery, Safari and a physical phone remain untested.

The following checks use the existing development server from the repository root.

```sh
node lab/r5/sol/tools/sweep.mjs v4
node lab/r5/sol/tools/test.mjs v4 all
node lab/r5/sol/tools/extras.mjs v4 all
node lab/r5/sol/tools/access.mjs v4
```
