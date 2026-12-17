# Final check on kite v4 (14 Dec)

| Seat | Fit / craft (v3 → v4) | Better than v3 | Feels like his? |
|---|---|---|---|
| Art director | 8.0/7.5 → 8.5/8.0 | yes | yes |
| Creative dev | 9/8 → 9.5/9 | yes | yes |
| Mobile UX | 9/8 → 9.5/8.5 | yes | almost (1 blocker) |
| Neon | 9.6/9.3 → 9.8/9.6 | yes | yes |

## Polish list for kite v5
1. **[blocking, UX] Night must fit the real visible phone height.** Safari's visible area is about 660–750 px. At 390×664 and 375×667, all six shore labels must be fully visible, with the bottom of Day job on screen. Use svh/dvh, move the lights into the empty sky band, and show the moon line only on the first visit to night. At 844 tall, leave no 130 px dead band.
2. **Interrupted return.** Reversing mid-sunset runs back from where it is: no day-sky jump and no sun-less sunset.
3. **Project switch.**
   - Pin the moon line and the title's top edge so they don't move between lights.
   - Add a 150–200 ms crossfade.
4. **Arabic as the same pen.**
   - Use Alexandria at about 300–380 weight, revealed by a soft-edged right-to-left mask.
   - In the moon line, set قمر with `lang="ar"` in Alexandria.
   - Make the Arabic reflection smoother.
   - Clear the hint's hover underline after a tap.
5. **Timing of the flip.**
   - Switch the label and the body background at the midpoint, not at t=0.
   - Hide the outgoing nav while the circle crosses the top bar, so the menu never doubles up.
   - On the return, keep the water in step with the sky.
6. **Focus.** No visible focus ring after a touch tap on Day job (use focus-visible behaviour).
7. **Tour.**
   - Make the enlargements from a high-res capture.
   - Stop 1's crop should include the campaign text.
   - Stop 3's box should frame only the orange button.
   - Dim the desktop surround to 45–55%.
8. **Stars.** Pick the twinkling stars by position in open sky, and keep stars off the body copy.
9. **Night links and layout.**
   - Show a compact "Visit domain ↗" on phone night exhibits.
   - On desktop, let the capture use the empty band above the shore.
10. **Small.**
    - Audit marks in sun gold, not rust.
    - Pull the green answer tint back to the text column.
    - Desktop sun drag: the occasional 33–50 ms frame.

Verdicts: final-ad.md, final-dev.md, final-ux.md, final-neon.md.
