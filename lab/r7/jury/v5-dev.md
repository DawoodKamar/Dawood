## jury-dev: fixes

**Method.** I used my own `jury-dev` session on the preview at :4322, now closed.
- **Phone:** 390×844 and the short Safari heights 390×664 and 375×667, all at 3×. Every gesture was a real touch event sent through CDP.
- **Desktop:** 1440×900 with mouse events.
- **Frames:** timed runs recorded only frame intervals and long tasks. Layer positions were sampled in separate runs. No screenshots were saved; I measured stroke weight and the reflection from in-memory pixel captures.
- **Coverage:** about 100 sunset runs and 72 project switches, with no console errors and no horizontal overflow.
- **Harness fix:** my first desktop pass stacked rAF loops and over-counted dropped frames. Only numbers from the fixed harness appear below.

**My v4 findings**
1. **Project switch jumps: fixed.**
   - The title and moon line stay put on all six lights: 116/64 px at 390×844, 105/54 at both short heights, 181/103 on desktop. The lights and Day job do not move either.
   - Each switch runs two opposing 180 ms opacity tracks. Three taps 60 ms apart settle on the last one, with matching URL and `aria-pressed`.
   - **Timing:** phone 0 frames over 17 ms in 24 switches (6 of them rapid). Desktop had one 33 ms frame, the same as v4.
   - **Left over:**
     - At about 90 ms both titles sit near 50% opacity on the same line, so the text ghosts.
     - Stars change at the start and end of the fade without fading (26 → 23 → 29 visible).
     - The water reflection swaps at once while the picture fades.
2. **Arabic as the same pen: partly.**
   - **Done:**
     - Alexandria at 340, confirmed as the font actually used through CDP.
     - A soft right-to-left mask with a feather about 57 px wide on the phone.
     - No underline and no tap highlight after a touch.
     - In the moon line, قمر has `lang="ar"` and renders in Alexandria.
   - **Still off:**
     - **Stroke:** the Arabic stroke measures about 4 CSS px against the pen line's 2.3 px, so 1.7× heavier. v4 was 6 px, or 2.6×.
     - **Timing:** the reveal decelerates and covers the full name by about 0.7 s, while the Latin pen takes 1.78 s. It reads as a soft sweep, not writing.
     - **Reflection:** with the water paused, the lake shows the finished name within 90 ms of the tap (6,311 pixels changed) and then does not change. The reflection runs ahead of the pen in both scripts. This is the same as v4.
   - **Frames:** 0 over 17 ms in 18 toggles across three sizes.
3. **Flip at the right moment: fixed, but the change introduced a new trap (see "worse" below).**
   - The label and body background flip in the same frame, when the circle is at 423–455 of 800 px.
   - The day menu has gone before the night menu starts (from 85%), so the menus never double up.
   - Grade, dusk and sun move together in both directions.
4. **Stars by position: fixed in code.** There is a fixed sky map and the masks are recomputed at layout changes. I did not check each star against the text again.
5. **Desktop sun drag: mostly fixed.** With the same harness on both, v5 had 2 frames at 33 ms in 36 runs. v4 had 17 slow frames, up to 50 ms. There were no long tasks.

**The 10 items**
1. **Short Safari heights: fixed, as far as I measured.** The lights sit at 522–582 px at 664 tall and 524–584 at 667, and Day job ends at 656 and 659. I did not check the 844 dead band.
2. **Interrupted return: fixed.**
   - I reversed at 300, 540, 750 and 1000 ms with Day job, at 600 ms with Back, and re-reversed a return with the link and with the rising sun.
   - Every layer ran back from where it was. The largest step in one frame was 37 px of circle, 4 px of sun and 0.04 of grade. There was no jump to day sky, and the sun came back.
   - 0 frames over 17 ms on all three phone sizes.
3. **Project switch: fixed.** See finding 1.
4. **Arabic: partly.** See finding 2.
5. **Flip timing: fixed.** See finding 3.
6. **Focus after a touch tap:** not re-measured. The code removes the outline for pointer input.
7. **Tour:** not re-measured.
8. **Stars:** fixed in code. See finding 4.
9. **Night links and layout:** not re-measured.
10. **Desktop drag:** improved. See finding 5.

**Worse than v4: one new trap.**
- Because the label now flips at the midpoint, the link still reads "Side projects" for the first ~540 ms of a sunset. During that time it sends the reader back to day, because it toggles on `!dark` (`shore.ts:299`, `shore.ts:305`).
- I confirmed it at both 390×664 and 1440×900. 350 ms after tapping the sun, the circle is 10 px on the phone and the label says "Side projects". Tapping it returns to day.
- A reader who taps the sun, sees almost nothing for 300 ms, then taps "Side projects" to be sure gets the opposite of what the label says.
- In v4 the label read "Day job" by then, so the action matched it.

## jury-dev: score
kite v5: fit **9.5/10**, craft **9.4/10** (v4 was 9.5 / 9). Better than v4? **yes**

## Still worth fixing (max 3; mark blocking)
None of these is blocking.
1. **Make the link do what its label says during the outbound half.** While the label still says "Side projects", tapping it should keep going to night (or do nothing). Reversing stays available through Back, Escape, and the link once it reads "Day job". This is new in v5, so fix it first.
2. **Make the Arabic look written.**
   - Drop the weight to about 260–280 to reach the 2.3 px pen stroke.
   - Use near-linear timing over about 1.2–1.4 s.
   - Hold `surface.sign()` until the reveal or the last pen stroke finishes, so the lake doesn't show the name before it is written.
3. **Polish the switch.**
   - Stagger the crossfade (out 0–110 ms, in 70–180 ms) so the two titles never sit at 50/50.
   - Fade stars instead of toggling `hidden`.
   - Blend the night texture in the worker over the same 180 ms.

## Would Dawood open it on his phone and feel it is his? yes
The sunset can now be changed in the middle without a seam and stays at 16.8 ms frames on every phone height I tried. The projects change in place on a still stage. What is left is the label trap, which only shows up if someone taps twice in the first half-second, and an Arabic name that sweeps in instead of being written.

### Critical Files for Implementation
- /home/devood/code/Dawood/src/lab/r7/kite/v5/shore.ts (link handlers at lines 282–306; `choose()` crossfade, `fitStars` and `surface.light` at lines 183–211)
- /home/devood/code/Dawood/src/lab/r7/kite/v5/Signature.astro (Arabic weight at line 31, reveal timing at line 55, `kite:ink` dispatch at line 80)
- /home/devood/code/Dawood/src/lab/r7/kite/v5/surface.ts (`sign()` and `light()` swap textures at once)
- /home/devood/code/Dawood/src/lab/r7/kite/v5/waves.ts (where a timed blend of the night texture would go)
- /home/devood/code/Dawood/src/lab/r7/kite/v5/stars.ts (stars toggle `hidden` with no fade)