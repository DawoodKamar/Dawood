## jury-dev: anchor re-check
**Artemii Lebedev, https://artemiilebedev.com/: 7.15, unchanged.** I visited it live in an iPhone 13 profile at 390×844 with touch. Its 16 videos ran at a median 16.7 ms frame, p95 16.7 and max 16.8, while idle and during four touch drags. That matches my baseline and round 5, so my bar stays where it was: SOTD at 7.2 or above, HM at 6.8 or above.

**How I measured, same as round 5:**
- Sessions: `playwright-cli` sessions `jury-dev` (phone, 3× pixel density, touch) and `jury-dev-d` (1440×900). The Chrome channel isn't installed, so both used the bundled Chromium.
- Gestures: real touch drags sent through the Chrome DevTools Protocol, plus a frame log that ran from document start.
- Frame times come from headless software rendering. They compare these pages with each other, not with a real device.
- The tool wrote its usual logs into the gitignored `.playwright-cli/` folder. Both sessions are closed. I saved no captures; for visuals I used the studios' own stills.
- The built preview at 4322 dates from 01:22, after the last source edits at 01:16.

## jury-dev: previous findings

### lyra v8
1. **Motion system: four durations, and the door used an ease-in-out curve. Fixed.**
   - `motion.js` now has two durations, 320 ms and 800 ms, with one expo-out curve `cubic-bezier(.16,1,.3,1)`. The counter, year drums, case aperture, glint and door flight all use it.
   - The door layer appears 15 ms after the finger lifts. The page swaps at about 475 ms and the layer is gone at about 830 ms; the return takes about 850 ms.
   - The door no longer starts slowly after a tap.
2. **Only one moment moved while scrolling on a phone. Fixed.**
   - In a full touch-scroll (5,766 px), 8 of 9 steps had motion running. Each step logged 28 to 185 style changes, or a running 800 ms animation.
   - The motion is: the counter turns with scroll, the capture tilts, the gear scene opens through the counter window (800 ms), the gears move in parallax, the case front scales back, the door plates move in parallax, and the year drums and release counter run.
   - Scroll stayed at p95 16.7 ms with one 33 ms frame.
3. **The counter never swung under the finger. Fixed.** Drag speed now tilts the counter (up to 6.3°). After a slow drag, the last movement ended 364 ms after release (320 ms plus one frame of latency).
4. **14 px body copy. Fixed.** The studio's sweep reports 16 px body text and the poster hint is 16 px. I didn't re-measure every text element.

**New, measured today:**
- **Load:** first contentful paint at 56–96 ms. The load demo ends at about 870 ms. No long tasks and no layout shift.
- **Drag thresholds:** a slow 40 px drag (31% of a stop) springs back, and a slow 72 px drag commits to the next reading.
- **Flicks:** a flick at about 0.85 px/ms carries 51 → 6. **If the finger pauses 95 ms before lifting, it lands on 24.** The momentum window is 85 ms, the same defect I flagged on sol v4.
- **Doors:** each trip has one hitch when the page swaps.
  - Phone, going in: 50–100 ms at 460–520 ms.
  - Phone, coming back: 50 / 50 / 67 / 83 / 117 ms, at 80–220 ms after Back.
  - Desktop: 67–117 ms going in and 50–133 ms coming back.
  - Lyra v5 measures the same today (83–100 going in, 50–83 back), so this is not a regression. It now loses to sol, though.
- **Scroll position and focus:** Back restored the exact position and the focused door on every trip (3403, 3766, 4129 on the phone; 3600, 3754, 3900, 4229 on desktop).

### sol v5/v6
1. **[blocking in round 5] Phone frames and the return stall. Fixed.**
   - **First scroll after a drag:** max 33.3 and 16.8 ms across two runs; v4 had 50, 83 and 117.
   - **Scroll after the load demo:** p95 16.7, one 33 ms frame over 5,924 px.
   - **Return from Workshop or Hazardous waste:** 33 / 33 / 50 ms on v5 and 50 / 33 ms on v6; v4 had 117–150. Chemistry returns at 67 ms.
   - **Entering Chemistry:** 217 ms, the same in every studio, caused by the shared WebGL room.
   - **Desktop drag:** p95 16.8 with a max of 33–50 ms; v4 had p95 33 and a max of 100.
   - **One weaker spot:** a cold first load gave 33, 33, 33 and 50 ms frames during the opening fan. Warm loads were clean, with the demo ending at about 915 ms.
2. **A fast flick from 51 landed on 24. Fixed.** At about 0.9 px/ms, a flick with a 95 ms pause before lifting now carries 51 → 6 (120 ms window).
   - **New:** the slow-drag threshold is high. A deliberate 72 px drag springs back to 51, and the drag has to travel about 85 px to commit. That is the same "the object refuses" feel I flagged on vega.
3. **Condensed headings. Fixed.** Section heads are now wide and mixed-case ("Eight questions for a demo?", "I approve what ships."). The condensed caps remain only on the name, which the jury allowed.
4. **The room's Back link landed 25 px off. Partly fixed.**
   - Browser Back is exact on both sizes with real clicks (2300 → 2300, 2600 → 2600) and on the phone (2488, 2735, 2982).
   - The room's own link goes to `#row-workshop` (2484 on desktop), so it lands on the row, not where you left.

**New on the motion system:** the page defines 280 ms, 820 ms and one curve, but the tear door ignores them. It runs 365 ms and 508 ms with four separate curves (`.5,0,.18,1`, `.35,0,.7,.78`, `.39,.07,.46,1`, `.72,0,.32,1`). The pen circle uses plain `ease-out`. The tear starts 16 ms after the tap and takes about 930 ms going in and 900 ms back, about 100 ms slower than lyra.

## jury-dev: scores
| Candidate | D | U | Cr | Co | Weighted | Verdict SOTD / HM / none |
|---|---|---|---|---|---|---|
| **lyra v8** | 7.5 | 7.5 | 7.5 | 7.0 | **7.45** | **SOTD** |
| sol v5 (cream) | 7.5 | 7.25 | 7.5 | 7.0 | **7.38** | SOTD (just above the line) |
| sol v6 (canary) | 7.25 | 7.25 | 7.5 | 7.0 | **7.28** | SOTD (at the line) |

Both studios fixed every finding I gave them. Lyra v8 now sits above Herasymenko (7.40) and below Carter (7.50). It earned that by turning one object into a full scroll system:
- the counter on the first screen;
- the counter window opening into the gear scene;
- the 217 counter in the side-project section;
- the year drums on the doors.

All of it runs on one curve. Sol made the biggest jump on frames: its tear door is now cleaner than lyra's photo door.

## What still stops SOTD (per candidate, ranked; mark blocking-for-SOTD)

**lyra v8:** nothing is blocking.
1. **[should, fix before submitting]** One 50–117 ms frame at the page swap on every door, in both directions on phone and desktop. Sol proved this can be fixed in studio code. Fix: decode the destination image and install the flight layer in the new document before the swap, as sol does. The return hitch lands at the start of the reverse flight, where a thumb on a real phone will see it.
2. **[should]** The flick momentum window is 85 ms, so a natural 95 ms pause before lifting drops the carry. Widen it to about 120 ms.
3. **[nit]** The gear scene and the counter are still generated stills with DOM drums. The physics sells them, but the case body never moves as a 3D object.

**sol v5 / v6:** nothing is blocking.
1. **[should]** The door ignores the page's own motion tokens: four bespoke curves at 365 ms and 508 ms, about 930 ms in total. Fold it into 280 ms and 820 ms on `glide` and trim the trip to about 820 ms.
2. **[should]** The slow-drag threshold is about 85 px on the phone, so a 72 px pull springs back. Commit at about 25% of a stop.
3. **[should]** On a cold first load, the opening fan drops to 33–50 ms frames. Hold the demo until the first group of cached sheets is decoded.
4. **[nit]** The room's Back link returns to the row anchor, not the exact departure point. Browser Back is exact.

## Cream vs canary for sol (one paragraph)
Cream. Measured, they are the same page: the same code and the same frame results (v6 phone doors 33–67 ms, desktop scroll max 33 ms). Only the ground changes. On cream, the orange fan and the blue-circled 5.1% are the two loudest things on a 390 px screen, so the eye lands on the number. On canary, orange sits on yellow at close lightness, so the fan's edges blur into the ground. The page reads as a louder poster, and the result card becomes one more colour patch. Canary is more memorable across a room, but Dawood reviews on a phone. Keep yellow for the truck label and the side-project tab, as the studio suggests.

## Final call: which page should be Dawood's front page, and is it SOTD-worthy now? **yes**
**Lyra v8.** On my lens it is the only page whose motion is one coded system from load to door to return. Every section has its own scroll moment on that system, and the hero object answers a finger with drag, swing, settle and momentum. Its frames are clean on load, drag and scroll; the doors are the exception. It clears my 7.2 line at 7.45, but only narrowly, and only if the door swap hitch is fixed before submission. Sol v5 is a close second at 7.38: it now has the cleaner doors, and its door motion lacks the discipline lyra's has.

### Critical Files for Implementation
- /home/devood/code/Dawood/src/lab/r5/lyra/v8/portal.js
- /home/devood/code/Dawood/src/lab/r5/lyra/v8/roll.js
- /home/devood/code/Dawood/src/lab/r5/sol/v5/trip.js
- /home/devood/code/Dawood/src/lab/r5/sol/v5/fan.js
- /home/devood/code/Dawood/src/lab/r5/lyra/v8/motion.js