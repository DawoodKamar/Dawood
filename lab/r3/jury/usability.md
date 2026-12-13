## Usability

Summary: The front page passes the 30-second test. On first paint at 1440 and at 390 a reader sees the exact title, "Switzerland", a one-line position and the CV pill. The proofs are one scroll down, with no long tasks and no frame loop running. The shared chrome mostly holds:
- Back and Escape restore the exact scroll position (desktop 3836 → 3836, phone 4243 → 4243).
- Deep links return to the right row with "Today, Switzerland".
- The `js`/`rm`/`fine` classes survive ClientRouter swaps, including under reduced motion.
- Nothing overflows at 390 or 360.
- Reduced motion and no-WebGL versions are complete everywhere.

Where it fails:
- Two experiences hide their opening copy for 0.6 to 1 second and run their intros past 1.2s.
- Tango breaks the frame budget badly.
- The browser or phone Back gesture skips the return trip and shows the past's place-and-time stamp on today's page.
- Chemistry becomes unreadable if WebGL is lost after the flood.

Measurements are from headless Chromium with software WebGL. Long-task durations on the WebGL pages are inflated by that. Loops that never rest are not inflated.

### Front page
Scores: Design 8 · Usability 8 · Creativity 7 · Content 8 · Weighted 7.8
Blocking: no
1. [should] "How I work" step facts (`.step-f`) and "All three fields are needed." (`.cf-note`) are #6A707C on #F1F2EE at 14px, which measures **4.42:1**, below AA. The tokens comment in `src/lab/r3/shared/tokens.css:38` claims 4.6. Use `--ink-2` or darken `--ink-3` to about #646A76.
2. [should] After Escape or Back from an experience, focus lands on `<body>`. The next Tab goes to "Skip to content" at the top while the view sits at the row. Focus the row's door link on `r3:door-closed` and on hash arrival (`src/lab/r3/shared/chrome.js:315`).
3. [should] At 390, the open phone menu doesn't trap focus. After "Close", Tab moves into the page behind ("Step into those chapters", then the Neo link). Make the page `inert` while the panel is open, or loop focus (`chrome.js:419`).
4. [nit] Each work item has two tab stops (image link plus text link) for the same URL. Give the image link `tabindex="-1"` (`src/pages/lab/r3/index.astro:95`).
5. [nit] Door labels and the experiences disagree on length: "Hazardous waste, about 90 seconds" vs "About a minute" on hazmat, and Trucks "about 90 seconds" vs sierra "About a minute" and tango "About 75 seconds" (`src/lab/r3/shared/experiences.ts:128,141`).
6. [nit] At 1440 nothing below the fold peeks into the first screen. A reader in a hurry gets no hint that the results are one scroll away.

### Chemistry
Scores: Design 8 · Usability 8 · Creativity 8 · Content 7 · Weighted 7.9
Blocking: no

What works:
- The title and facts are fully visible at first paint.
- The solver rests: 0 rAF calls per 5s after about 30s idle in headless. Wall-clock rest would be about 10s on a real GPU.
- DPR is capped at 2 (1.5 on mobile).
- "Add a drop" works by keyboard, with a polite status.
- Reduced motion (crossfades) and the no-WebGL `ch-static` version play through to 22.70 mL.

1. [should] WebGL loss after the flood leaves white text on #EEF2F1: "Pink means it worked." becomes nearly invisible. Evidence: `/tmp/claude-1000/-home-devood-code-Dawood/e4ec366e-fde0-4cbd-b32e-d5fc2cea47fe/scratchpad/jury3/usability/chem-ctxlost.png`. There is no `webglcontextlost` handler (`src/lab/r3/chemistry/chemistry.js:54`). On context loss, add `ch-static` so `.ch-wash` paints the pink.
2. [should] Long tasks on arrival: 642ms plus a run of about 150ms frames on direct load, and 112ms on a door arrival. That's mostly software GL, but shader compile on first frame is real. Warm the programs during the door overlay, before `r3:door-reveal`, and check on a mid-range phone.
3. [nit] `wake(9)` runs in simulation seconds with `dt` capped at 1/30. On a device running at 15fps each drop keeps the solver awake about 18s of wall time (`fluid.js:589-597`). Base the wake on `performance.now()`.

### Hazmat
Scores: Design 8.5 · Usability 7.5 · Creativity 8 · Content 8 · Weighted 8.1
Blocking: yes

What works: zero long tasks, zero rAF at rest, no canvas. "Flip the placard" works by Enter and Space with clear status text ("The placard matches the load. The truck can move."). Reduced motion is complete.

1. [blocking] The opening gates the copy on a direct load. The lede and the facts block (`.hz-open-foot`) stay at opacity 0 until about **950ms** and reach 1 at **1.55s**. The title rises from a mask until 1.35s. At load the first screen is an empty grey placard: `/tmp/claude-1000/-home-devood-code-Dawood/e4ec366e-fde0-4cbd-b32e-d5fc2cea47fe/scratchpad/jury3/usability/exp-first-1440.png`, tile 3. This breaks "visible from first paint, intro 1.2s at most" (`src/lab/r3/hazmat/styles.css:211-214`). Fix: drop the delays to 0, keep only the flood and the placard drop, and finish within 1.0s.
2. [nit] The placard face is also clickable but isn't a control. That's fine because the button exists, but the cursor should only show the pointer over the button.

### Truck: sierra
Scores: Design 8 · Usability 7.5 · Creativity 8 · Content 8.5 · Weighted 7.9
Blocking: yes

This is the most accessible hands-on in the set:
- Hold to torque is timed by the wall clock.
- Holding Space for 4s does 5 nuts.
- Status text is announced once per nut (5 changes for 5 nuts), not every frame.
- A screen-reader click does one nut.
- Reduced motion turns it into one press for all ten.

1. [blocking] Same gating as hazmat. The title lines rise from a mask until **1.14s**, and the lede and facts block is at opacity 0 until about **600ms**, full at 1.3s. At load the first screen is snow only (`exp-first-1440.png` and `exp-first-390.png`, tile 5). The rules are at `src/lab/r3/workshop-sierra/styles.css:395-398`. Same fix as hazmat.
2. [should] The snow canvas never rests. It is fixed and full-screen, and it ran 104 rAF calls in 3s at rest, forever (`main.js:80-86`). Drop to 30fps and stop after about 8s without scroll or pointer movement, crossfading to the existing `.ws-still` tile. Restart on input.
3. [nit] Two 56ms long tasks on load. Probably building flakes and the SVG; check on a phone.

### Truck: tango
Scores: Design 8 · Usability 6 · Creativity 7.5 · Content 6.5 · Weighted 7.2
Blocking: yes
1. [blocking] It breaks the frame budget:
   - A **3708ms** long task on load, then a long task on almost every frame while scrolling (150–450ms). Software GL inflates the magnitude, but `PMREMGenerator.fromScene(new RoomEnvironment())` plus physical materials (`fastener-gl.ts:367`) is a synchronous compile that will exceed 50ms on real phones too.
   - It never idles: about 100 rAF calls per 3s at rest, and **129 per 2s even under reduced motion**, where both Lenis and WebGL are off. The GSAP ticker or ScrollTrigger loop never sleeps.
   - It loads 763 KB of decoded JS (three, gsap, lenis) for a 90-second piece.
   - Fix: use a baked environment image, render only while the nut moves, drop Lenis, and remove the ticker callback when nothing is tweening.
2. [should] The bench doesn't work for screen readers. A plain `click()` leaves the status at "BARE THREADS · FASTENER HAND-STARTED AT 0%." There is no fallback for clicks without a press (`app.ts:615-640`); copy sierra's `e.detail === 0` path.
3. [should] Live-region flooding: **153 announcements in a 3.5s hold**. Both `[data-wt-status]` and `.wt-telemetry` are `aria-live` and rewrite every frame, in all-caps strings. Announce only the milestones, in sentence case, and take `aria-live` off the telemetry.
4. [should] Text below the floors:
   - 12px text on phones (gauge "100% SPEC", `.wt-check-num`).
   - `.wt-eyebrow` and `.wt-ledger-idx` at 12.5px and **4.22:1** on the light work-order section.
   - "All its operational data moved across…" at **3.94:1**.
5. [should] It overrides the shared chrome: 36px controls at a 12px inset on phones (`styles.css:90-113`). That breaks the "one set of controls" rule.
6. [should] It's 10,107px tall at 390, about 12 screens, against the brief's 60–90 seconds. It also retells other chapters (the Sharp Truck freelance work, the stack list, the Toronto marketplace), and the experience brief says no CV data. Its own "About 75 seconds" disagrees with the door's "about 90 seconds".

### Truck verdict
Keep **sierra** as the base. Its van, call, fix, work-order and software arc is the true story at the right length, and its hands-on is the only hold interaction here that works for mouse, keyboard, screen readers and reduced motion. From tango, take only the idea of the witness stripe as a closing beat: after the tenth nut, one press paints the stripes and the work-order row fills in. Draw it in sierra's SVG, not three.js.

To make Dawood love it:
- Fix the opening so the headline is on screen at first paint.
- Rest the snow when nothing moves.
- Set the registry's workshop `ground` to the night colour (#0B0F14). Today the door grows in #F1F2EE and then cuts to night (`experiences.ts:145`).
- Make the door say "about a minute" to match the piece.

### Door transition and shared chrome
Going in does feel like a trip back. The glimpse grows from the row, the light warms (hazmat) or fades (chemistry), grain comes up, and "Ontario, 2016–2018" settles in the corner. Coming back with Escape or the Back control is a crisp daylight flash, the door closes into the same row, "Today, Switzerland" shows, and the scroll position is exact. Under reduced motion the swap takes 334ms, and the `rm` class survives the swap and the return.

1. [should] The browser or phone Back gesture, which is how most phone visitors leave, skips the return trip. There is no closing door and no "Today, Switzerland". Instead the past stamp is still on today's page: after a hazmat visit the front page shows "Ontario, 2016–2018" bottom left. Evidence: `/tmp/claude-1000/-home-devood-code-Dawood/e4ec366e-fde0-4cbd-b32e-d5fc2cea47fe/scratchpad/jury3/usability/browser-back-stamp-crop.png`. In `astro:before-preparation`, treat a `traverse` from an experience to the front page as `closing` (`chrome.js:348-360`). At the least, hide the stamp on swap.
2. [should] Click to overlay gone measured **1.28s** (hazmat) and **1.37s** (chemistry) on a local server, just over the 1.2s budget. Input is never blocked. Shorten the 620ms grow to about 480ms.
3. [should] Focus is lost on return (see Front page 2).
4. [nit] The `no-gl` class only tests whether `WebGL2RenderingContext` exists, not whether a context can be created (`Shell.astro:76`). Both pieces still fall back correctly on their own.
5. [nit] The Sound control changes its label ("Sound off" / "Sound on") and also sets `aria-pressed`, so screen readers announce both. Keep one label and use `aria-pressed` alone.

### The three changes that would lift the weakest piece to 8+
The weakest piece is tango, at 7.2.
1. **Make it rest.** Remove Lenis and the always-on GSAP ticker, and replace PMREM with a pre-baked environment image, or a still render until the bench comes into view. Render only while the nut moves, and stop under reduced motion. Target: no task over 50ms, and 0 rAF at rest.
2. **Make the bench accessible.** Handle clicks that come from assistive tech, announce only milestones in sentence case, and take `aria-live` off the telemetry. Raise the 12px and 12.5px text to 13px, and darken the eyebrow and callout colours to 4.5:1.
3. **Cut it to the brief.** Use the shared chrome without overrides. Cut the stage ledger, the stack list and the marketplace beat, so it's about 5 phone screens, and make the door and the piece agree on the length.

If the jury keeps sierra instead, its only blocker is the opening timing; that fix plus resting the snow takes it to 8+.

### Critical Files for Implementation
- /home/devood/code/Dawood/src/lab/r3/shared/chrome.js
- /home/devood/code/Dawood/src/lab/r3/hazmat/styles.css
- /home/devood/code/Dawood/src/lab/r3/workshop-sierra/styles.css
- /home/devood/code/Dawood/src/lab/r3/workshop-tango/scripts/app.ts
- /home/devood/code/Dawood/src/lab/r3/chemistry/chemistry.js