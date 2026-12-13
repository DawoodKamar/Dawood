## jury-dev: anchor re-check
**Artemii Lebedev, https://artemiilebedev.com/: 7.15, unchanged.** I visited it live today at 390×844, 3× density, with touch. All 16 videos ran at a median frame of 16.7 ms, p95 16.7 and max 16.8, both idle and during four touch drags. My bar stays where it was: SOTD at 7.2 or above, HM at 6.8 or above.

**Method (same as rounds 5 and 5b):**
- Sessions: `playwright-cli` `jury-dev` (iPhone 13 profile resized to 390×844, 3×, touch) and `jury-dev-d` (1440×900, 1×). Both run on bundled Chromium 153.
- Gestures: every gesture was a real touch drag sent through the Chrome DevTools Protocol. A frame log ran from document start, and I read event times in the page.
- Cold loads: fresh browser contexts.
- Doors: the same 12 round trips per version and size. Workshop returned by its own Back link, Hazardous waste by Escape, Chemistry by browser Back.
- I ran v8 and v5 again today against the new shared rooms, so every comparison below is like for like.
- Frame times come from headless software rendering. They compare the pages with each other, not with a real phone.
- The build was made at 02:54. No source file is newer.
- Both sessions are closed. I saved no captures. The tool wrote its usual logs to the gitignored `.playwright-cli/`.

## jury-dev: previous findings

### lyra v9
1. **Door swap hitch: fixed. This was my biggest "should".**
   - Phone, going in: 4 of 6 trips had no frame over 20 ms, and 2 had one 33 ms frame. v8 today: 67, 67, 83 and 66.7 ms at the swap.
   - Phone, coming back: **0 of 6 trips had a frame over 20 ms.** v8 today: 117, 67, 67, 100, 33 and 50.
   - Desktop, going in: 0–50 ms (v8: 67–100). Desktop, coming back: 0–33 ms, except Chemistry (v8: 50–133).
   - The swap now lands at about 337 ms and the photo layer leaves at about 815 ms going in and 845–875 ms coming back.
   - Back restored the exact scroll position and the focused door on all 12 trips.
2. **Flick momentum window: fixed.** At about 0.85 px/ms, a pull from 51 carried to 6 when the finger lifted 85, 98, 102, 114 or 117 ms after its last move. At 122, 130 and 133 ms it stayed on 24, so the window is 120 ms in code and in practice. Slow drags: 40 px and 55 px spring back, and 72 px commits.
3. **[nit] The counter body never moves as a 3D object: not fixed, and not attempted.** The swing is still a flat rotation of a still image, capped at 6.3°.

### sol v7
1. **The door ignored the page's motion tokens: fixed.** Every studio animation in the trip is on `glide` (`cubic-bezier(.19,.95,.2,1)`).
   - It takes 280 ms to cover the page, then the rest of the 820 ms budget to uncover it (465–477 ms legs).
   - The whole trip lasts 796–838 ms in and 809–831 ms back on both sizes. v5 today took 931–1014 ms in.
   - The sheet appears 10–27 ms after the tap.
   - **Door hitch:** each swap still costs one frame of 50–67 ms on the phone.
     - Going in: 50, 67, 50 and 67 ms on Workshop and Hazardous waste.
     - Coming back: 50, 67, 33, 50, 50 and 33 ms. That is slightly worse than v5 today (33, 50, 0, 33, 50, 0).
     - The frame lands at 277–295 ms, just as the 280 ms covering leg ends. The paper is opaque and almost still at that point, so it reads as a held beat rather than a stutter.
2. **Slow-drag threshold: fixed.** A slow 36 px drag holds, and 40, 44, 55 and 72 px all commit to 24. A stop is about 159 px, so this matches the studio's quarter-stop rule. Flick window: at 0.92–0.95 px/ms, gaps of 103, 113 and 119 ms all carried 51 to 6.
3. **Cold-load fan: fixed.** In four fresh contexts, v7 had no frame over 20 ms while the fan moved (one 33 ms frame at 7 ms, before any motion). In two of three fresh contexts, v5 dropped a 33 ms frame at 257–266 ms, mid-fan. First paint is at 52–72 ms and the demo ends at about 940–970 ms, with no long tasks and no layout shift.
4. **[nit] The room's own Back link landed on the row anchor: fixed.** Desktop went 2506 to 2506 and phone 2473 to 2473, both exact.

**Shared rooms (not scored against either studio):**
- The swap is now clean, so the throwaway WebGL context is gone.
- Chemistry still freezes for 233–283 ms on the phone and 300–317 ms on the desktop, about 60 ms after the door finishes uncovering the room, in both studios. The cost has moved from behind the door to in front of the visitor.
- On desktop, Chemistry also delays the swap back by 400–580 ms.

## jury-dev: scores
| Candidate | D | U | Cr | Co | Weighted | Verdict SOTD / HM / none | Better than previous? |
|---|---|---|---|---|---|---|---|
| lyra v8 (5b) | 7.5 | 7.5 | 7.5 | 7.0 | 7.45 | SOTD | n/a |
| **lyra v9** | **7.75** | 7.5 | 7.5 | 7.0 | **7.55** | **SOTD** | **Yes.** It has the cleanest doors in the set (phone returns 0 of 6 frames over 20 ms, against 33–117 ms on v8), and the flick now carries. There are two small regressions: the new archive swipe (see below), and the desktop Chemistry return slowed from 1.28 to 1.37–1.40 s. |
| sol v5 (5b) | 7.5 | 7.25 | 7.5 | 7.0 | 7.38 | SOTD | n/a |
| **sol v7** | 7.5 | **7.5** | 7.5 | 7.0 | **7.45** | **SOTD** | **Yes, modestly.** All four of my findings are fixed. Its scroll is the cleanest measured: no frame over 20 ms in a full touch scroll, where lyra drops 10–18 frames of 33 ms. But each door swap still costs a 50–67 ms frame, and phone returns are slightly worse than v5's. |

## What still stops a safe SOTD (per candidate, ranked; mark blocking-for-SOTD)

**lyra v9: nothing blocking.**
1. **[should] Phone scroll frames.** In a full touch scroll where the finger rests briefly before lifting, v9 dropped 12–18 frames of 33 ms and one of 50 ms. v8 dropped 10 under the same gesture, so this is not new.
   - They cluster in the work archive (1367–1487 px), the gear scene opening (1876–1936 px) and the door year drums (3372–4015 px).
   - Sol v5 and v7 dropped none under the same gesture.
   - **Fix:** run the drums and the gear opening on compositor-only transforms, and avoid style changes inside the scroll handler.
2. **[should] The new archive swipe refuses the finger.**
   - The picture doesn't follow the finger at all (its transform stays `none` while dragging).
   - It switches only after 78 px, half a slot, whatever the speed. Fast 50 px and 60 px flicks do nothing.
   - A horizontal swipe makes the next capture roll in vertically.
   - This is the "the object refuses" feel I flagged on vega and sol, and it sits right after a counter that answers the finger well.
   - **Fix:** track the finger 1:1 horizontally, reuse the counter's 120 ms velocity rule, and commit at 25% of a slot.
3. **[nit] Desktop Chemistry return takes 1.37–1.40 s** (v8 1.28 s, sol 0.82 s). The photo holds still for about 570 ms while it waits for the swap, then contracts for 800 ms. **Fix:** give the return one time budget, as sol does.

**sol v7: nothing blocking.**
1. **[should] Each door swap still costs a 50–67 ms frame on the phone, in both directions.** It lands at the end of the 280 ms covering leg, under an opaque sheet that is almost still, so the visible cost is small. Lyra v9 shows that zero is achievable. Returns are slightly worse than v5. **Fix:** decode the photographs and install the incoming sheet before the swap, as lyra v9 now does.
2. **[should] Desktop hero drag:** p95 16.8 ms, max 50 ms, 7 frames over 20 ms. Lyra under the same drag: max 33 ms, 3 frames. Unchanged from 5b.
3. **[nit] Flick speed floor.** A 0.45 px/ms pull (180 px in about 400 ms, still a deliberate swipe) gets no carry, because the speed cutoff is 0.46 px/ms. Lyra's carry is proportional to speed, so a slower swipe still adds momentum. Consider lowering the cutoff to about 0.35 px/ms.

**Both: shared code (no studio fix).** The Chemistry graphics start costs a 233–317 ms frame about 60 ms after the room appears. Warm the simulation behind the open sheet, or spread the start over idle frames.

## Final call: which page should be Dawood's front page, and is it SOTD-worthy now, by a safe margin? **yes**

**Lyra v9.** On my lens it is now the only page where every part of the motion runs on one curve with clean frames: the load (first paint at 64–104 ms, demo done by about 870 ms, no long tasks, no layout shift), the hero drag with its swing and 120 ms carry, the scroll moments, and the door both ways. Its door was its one real defect, and that hitch is gone on both sizes.

At 7.55 it clears my 7.2 line by 0.35 and edges past my highest anchor, Carter (7.50). That is a safe margin on this seat, but only just above Carter.

Sol v7, at 7.45, is a real improvement and the cleaner scroller. It loses on the door swap and the desktop drag.

Two caveats on the "yes":
- The frame numbers come from headless Chromium, not a physical iPhone.
- Lyra should fix the archive swipe and the scroll drops before submission, because a juror's thumb will find both.

### Critical Files for Implementation
- /home/devood/code/Dawood/src/lab/r5/lyra/v9/archive.js
- /home/devood/code/Dawood/src/lab/r5/lyra/v9/portal.js
- /home/devood/code/Dawood/src/lab/r5/lyra/v9/release.js
- /home/devood/code/Dawood/src/lab/r5/sol/v7/trip.js
- /home/devood/code/Dawood/src/lab/r3/chemistry/chemistry.js