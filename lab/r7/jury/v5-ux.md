## jury-ux — fixes

**My v4 blocker: night on a real phone screen. Fixed.**

I checked all six projects at each phone size. Numbers are CSS px from the top of the screen.

| Screen | Six lights | Day job bottom | Sign-off bottom |
|---|---|---|---|
| 390×664 | 522–582 | 656 | 508 |
| 375×667 | 524–584 | 659 | 508 |
| 360×640 | 508–568 | 632 | 494 |
| 390×844 | 617–677 | 836 | 584 |
| 430×932 | 664–724 | 924 | 650 |

- Nothing in any project, whether text, capture, experiment or Visit link, runs past its box.
- At 360×640 I also checked Phone at step 3/3 and Mac with Glass walls selected. Both fit.
- At 844 tall, the 130px of empty sky from v4 is down to 33px between the sign-off and the lights.
- Changing the height live (664 → 735 → 664) moves the lights and Day job and keeps the circle fully open. Nothing jumps.
- The day view fits at 664 too. v4 cut its lake off at the bottom. v5 shows the sun, the water and both controls.

**The 10 items**

1. **Phone fit: fixed.** See the table above.
2. **Interrupted return: fixed.**
   - I logged every frame. Tapping Day job 300ms into a sunset runs the same playhead backwards (367 → 0ms) with no jump.
   - A full sunrise runs 1080 → 0 with the circle, lights, grade and menus all moving together.
   - One of my 2× screenshots caught a white page over a night lake. The frame logs and a repeat run at 1× didn't show it, so I put it down to the capture.
3. **Project switch: fixed.**
   - Both tracks fade over 180ms: Musubi 1.00 → 0 while Mac goes 0 → 1.00.
   - The title stays at 105px on the short phones. The moon line stays at 54px on the short phones and 64px at 844 tall.
   - The moon line shows only on the first night visit. On the second visit the title moves up to 54px and the capture gets the space.
4. **Arabic: fixed.** It's Alexandria at weight 340 and wipes in right to left through a soft edge. It now reads as the same pen, not a logo. After a tap there's no underline and no tap highlight.
5. **Timing of the flip: fixed.**
   - The label and the background change at 50.9% of the sunset.
   - The day menu has faded out by 62%, and the night menu only starts at 85%. The two never show together.
6. **Focus after Day job: fixed.** After a touch tap, focus goes to the day section with no outline (it doesn't match `:focus-visible`). The same holds after a return through the mid-page card.
7. **Tour: fixed.**
   - The close-ups are sharp: the source images are 990px and 1300px wide for a 328px box.
   - Stop 1 includes the whole campaign line, and stop 3 frames only the orange button.
   - End tour stays at the top, and Next stays on screen at 664 tall.
8. **Stars: fixed.** I saw no star on any text or capture across six projects and five phone sizes.
9. **Night links: fixed.**
   - Each site shows "Visit domain ↗" under its capture on the phone.
   - On desktop the capture is bigger, and I found no overlaps at 1440×900, 1280×720, 1024×768 or 768×1024.
10. **Small items: fixed.** The audit marks are sun gold. The open answer and its tint both start at x=22. Platform's 707 bar is still 43% of the 1,628 bar.

**Regressions I checked**

- History: Back goes Mac → Musubi → day, and Forward works.
- The mid-page card returns to y=2129 with focus on "See my side projects".
- The archive opens at 66 of 66.

**Worse than v4: one minor case.** On a phone turned sideways (844×390), night still needs a scroll, as it did in v4. Because v5's capture is bigger, the sign-off and the Visit link now sit below the first screen, where v4 showed both.

## jury-ux — score

kite v5: **fit 9.7/10, craft 9.3/10** (v4 was 9.5 / 8.5). Better than v4? **yes**

## Still worth fixing (max 3; none blocking)

1. **Check it once on a real iPhone.** All of this is Chromium emulation at the right heights. Day job sits only 8px above the bottom edge, so look at Safari's collapsing toolbar and the edge swipe on an actual device.
2. **Night on a phone turned sideways (844×390, 667×375).** The scene's minimum height of 40–42rem pushes the lights and Day job below the first screen. A compact rule for short landscape screens would fix it, for example hiding the moon line and shrinking the capture when the height is under 28rem.
3. **The outer shore labels sit close to the screen edge.** At 360 wide, "Musubi" starts about 8px in and "Platform" ends about 5px from the edge. Another 6–8px of side padding on the light row would help.

## Would Dawood open it on his phone and feel it is his? yes

The thing that held v4 at "almost" is gone. In a short Safari-sized window the night is one complete view:
- the moon line, then the project and its proof
- his signature and Site history
- all six lights
- Day job, about 8px above the bottom edge.

Nothing needs a scroll, and the transitions in both directions no longer break. The day side is still clearly his, and the Arabic now looks like the same pen. I'd ship it after one check on a real iPhone.

Screenshots are in `/tmp/claude-1000/jury-ux-v5/`, for example `n-390x664-musubi.png`, `n-390x664-mac.png`, `strip-360.png`, `strip-sunset.png`, `strip-sr-p.png`, `d-390x664.png`, `ar-done.png`, `strip-day.png` and `n-land-844x390.png`. The `jury-ux` session is closed.

### Critical Files for Implementation
- /home/devood/code/Dawood/src/lab/r7/kite/v5/Lake.astro
- /home/devood/code/Dawood/src/lab/r7/kite/v5/Panorama.astro
- /home/devood/code/Dawood/src/lab/r7/kite/v5/shore.ts
- /home/devood/code/Dawood/src/lab/r7/kite/v5/Signature.astro