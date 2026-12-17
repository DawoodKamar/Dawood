# Round 7 jury result (14 Dec, overnight)

**Unanimous #1: r7 kite v3, "Lower the sun".** It beats both of Dawood's round 6 favourites on all four seats.

| | AD | Dev | UX | Neon |
|---|---|---|---|---|
| kite v3 (fit / craft) | 8.0 / 7.5 | 9 / 8 | 9 / 8 | 9.6 / 9.3 |
| Would he feel it is his? | almost | **yes** | almost | **yes** |

Places 2 to 4 differed by seat:
- **Seat by seat:**
  - AD, Dev and UX had kite v1 second.
  - Dev had kite v2 third; Neon had lark v1 fourth.
  - juno v1 had the best story (قمر = moon) and the best night transition (Dev), but no signature moment.
- **What every seat agreed on:**
  - lark v2 and juno v3 repeat round 5's mistake: an object or metric as the hero.
  - juno's archive leaks the internal /lab/versions/ labels.

## Fix list for kite v4, the hardening pass on r7 kite v3
1. **Platform chart:** fix the CSS specificity bug in `src/lab/r7/kite/Experiment.astro` (707 and 1,628 render as identical full-width bars).
2. **History:** make night a real history step (push `?view=night`, and ideally one step per shore light), so an iPhone back-swipe returns to day.
3. **Whole-page sunset:**
   - Use a circular reveal from where the sun meets the horizon (graft from juno v1), so there is no one-frame white-to-navy cut.
   - Hide the sun's glow as the lights come on.
   - Make the return to day as clean as going to night, with no frame over 33 ms on the phone harness. Remove the occasional 33 ms desktop sunset frames.
4. **Arabic egg:**
   - Make it findable on touch: a quiet "داوود قمر ↺" hint after the pen, or lark v1's labelled chip.
   - Write the Arabic as real handwriting with varied stroke weight, matching the Latin pen, or typeset it in Alexandria.
   - Replace the default tap highlight with a designed pressed state.
5. **Face and lake:**
   - The portrait should be at least 240px wide on a phone (it is about 190 now).
   - Leave at least 120px of sky above the shore.
   - Use a sharper lake still (lark v3's bright lake).
   - Make the sun a soft glow, not a ringed disc.
6. **Day imagery:** replace the generic dot wave with real-capture scale: lark v1's ring of 590 marks around a real capture, the annotated Home/Neo/Demos captures, and/or a strip of real page thumbnails.
7. **Tour on a phone:** crop and zoom the capture to the highlighted area inside its frame, with a thick high-contrast frame and the context kept.
8. **Night:**
   - Fix the `?project=mac` slug (it falls back to Musubi).
   - Enrich the Mac exhibit with the two-room transcriber comparison.
   - Stop the desktop captures being cut off.
   - Add a few slow twinkling stars (still under reduced motion).
   - Keep his presence at night (the signature as sign-off).
9. **Day answers:** go from 3 to 5 expandable answers.
10. **Archive:**
    - Open on the current version.
    - Give each entry a date and one public line.
    - Add a second trigger in the night view.
11. **Optional (Dawood decides):** juno v1's "In Arabic my family name is written قمر. It means moon." as the first line of the night side. Rename the night nav "More" to "Behind the sites".

Verdicts: r7-ad.md, r7-dev.md, r7-ux.md, r7-neon.md.
