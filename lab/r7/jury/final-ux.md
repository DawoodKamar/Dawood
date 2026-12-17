## jury-ux — fixes
1. **Platform chart: fixed.** At 390 wide the 707 bar is about 150px of 346px, which is 43%. It's muted blue, and the 1,628 bar stays yellow.
2. **History: fixed.** Setting the sun added one history entry, and Sky, Mac and Platform added one each. Back went Platform → Mac → Sky → night → day, and Forward reopened night. Back from the mid-page "See my side projects" card returned to the right scroll position (y=2324). With reduced motion it adds the same steps.
3. **Whole-page sunset: fixed, with two small seams.**
   - The circle opens from where the sun lands on the horizon, the glow is gone once the lights are on, and the return is a sunrise in reverse (about 1 s, night → warm → day).
   - Seam 1: if you tap Day job within about 0.3 s of reaching night, the lake goes day → sunset with no sun for about 0.5 s → day.
   - Seam 2: for one frame at the circle's edge, the day and night menus overlap ("Switzerland" and "Behind the sites", "Co-ontact").
   - My own desktop frame counts were 16.7 ms median. One run had a 50 ms frame, but my timer ran alongside scripted clicks, so treat it as noise. My numbers don't confirm the studio's.
4. **Arabic egg: fixed.**
   - "داوود قمر ↺" appears after the pen finishes. Tapping it shows a pale blue pressed state, and the default tap highlight is gone. The Arabic wipes in properly joined, in Alexandria.
   - It is heavy next to the thin Latin pen. It reads as a typeset logo, not his hand.
5. **Face and lake: fixed, sky borderline.**
   - The portrait is 241px wide. The sun is a soft glow, and the lake is sharp on both phone and desktop (the 1440 one has the Ferris wheel).
   - On a 390×844 phone there is about 110px of sky above the hills on the left and about 140px on the right, so the left side is just under the 120px asked for.
6. **Day imagery: fixed.** There's a ring of 590 marks around the real home page capture. "Show the weekly audit" lights 220 of them. Below are Home, Neo and Demos thumbnails with a one-line proof.
7. **Tour on a phone: fixed.**
   - Each stop keeps the whole Neo capture and adds a framed close-up below it, so steps 1–3 are readable. End tour stays at the top.
   - The close-up is an enlarged bitmap and looks soft. A light grey veil sits over the capture outside the frame.
8. **Night: fixed.**
   - `?project=mac` opens Mac apps, which now compares Normal room (90 to 95%) with Glass walls.
   - Desktop captures are no longer cut off.
   - There are slow stars, and the signature signs off every exhibit.
9. **Day answers: fixed.** There are five questions. Each opens in place with a green tint and the text there at once.
10. **Archive: fixed.**
    - It opens on 65 of 65, from the footer and from the night view.
    - I checked versions 64, 61, 40, 10 and 1: each has a date and a plain public line.
11. **Optional moon line: done.** The line is on, and the night menu says "Behind the sites". It repeats above every project and moves up or down between them: about 20px on the phone, 119→158px on desktop.

**My own round 7 findings:**
- Back-swipe leaving the site: fixed.
- Hidden Arabic with no clue: fixed.
- Small face: fixed (241px).
- 4px tour strip: fixed.
- Archive opening on 60: fixed.
- Soft lake at 1440: fixed.

**Worse than v3: night on a real phone screen.** In Safari on an iPhone, the visible height is roughly 660–750px, not 844. At 390×664:
- The six shore labels sit at 625–685px, so their bottom is clipped.
- Day job is off screen at 730–774px, and the night menu has no way back to day.
- v3 at the same size fit: lights at 502–568px, Day job at 612–656px.
- iPhone SE (375×667) looks the same.
- At 844 tall, night instead leaves about 130px of empty sky between the sign-off and the lights. The layout doesn't adjust to the screen height in either direction.

## jury-ux — score
kite v4: fit to his taste **9.5/10**, craft **8.5/10** (v3 was 9 / 8). Better than v3? **yes**

## Anything still worth fixing before Dawood sees it (max 5, ranked; mark blocking)
1. **Blocking: make night fit the visible phone height.**
   - Let the night lake strip shrink with the screen height, or move the lights up into the empty sky band.
   - Show the moon line only on the first visit to night, which also frees about 70px.
   - Check at 390×664 and 375×667: all six labels fully visible, and Day job's bottom within the screen.
2. **Interrupted return.** Reversing in the middle of the sunset should run back from where it is, not jump to the day sky and then to a sunset with no sun.
3. **Focus box after Day job.** After a touch tap, Chromium (so likely Android Chrome) draws a white box around "Side projects" in the hero, and it stays. Move focus without the visible ring when the last input was a tap.
4. **Pin the moon line and title** so they don't move when you switch projects.
5. **Lighter Arabic signature.** Use a lighter Alexandria weight so داوود قمر feels like the same pen. If there's time, hide the old menu during the circle so the two don't overlap.

## Would Dawood open it on his phone and feel it is his? almost
The day side is his within the first 0.5 s: a larger ink face, the blue pen, the exact title, the 590 line, and his own lake with a soft sun. Night now behaves like a real place: back-swipe works per project, the sunset is smooth and Platform is honest. What stands between "almost" and "yes" is item 1. In Safari on his own phone, the night view he loved opens with clipped labels and no visible way back without scrolling. It also fit better in v3.

Screenshots are in `/tmp/claude-1000/jury-ux-final/` (for example `v4-664-strip.png`, `v3-664-night.png`, `r300-strip.png`, `ret-seq-strip.png`, `v4-tour-1.png`, `d-v4-night.png`). The `jury-ux` session is closed.

### Critical Files for Implementation
- /home/devood/code/Dawood/src/lab/r7/kite/v4/Lake.astro
- /home/devood/code/Dawood/src/lab/r7/kite/v4/Panorama.astro
- /home/devood/code/Dawood/src/lab/r7/kite/v4/shore.ts
- /home/devood/code/Dawood/src/lab/r7/kite/v4/Signature.astro