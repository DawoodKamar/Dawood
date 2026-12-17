## jury-ad — fixes
1. **Platform chart: fixed.** At night the 707 bar is a short, muted bar about 150px long, and the 1,628 bar fills the column in sun gold. The difference is clear on the phone.
2. **History: fixed.** Night pushes `?view=night`, and each shore light adds `&project=…` (history.length went to 5). `?project=mac` opens "Mac apps".
3. **Whole-page sunset: partly fixed.** Going to night on the phone works well. The sun sinks onto the ridge in a warm dusk, then a circle opens from the bottom left. The glow is gone once the lights are on. Two flaws:
   - At about 260ms, while the circle edge crosses the top bar, the day nav and night nav overlap and "Contact" shows twice.
   - On desktop I returned to day twice. In the first run, one frame at 250ms showed a full bright day sky over night water: navy, gold light columns and the Musubi reflection. In the second run the order was correct (grey, then dusk, then day).
4. **Arabic egg: partly fixed.**
   - Findable: yes. "داوود قمر ↺" sits under the pen on both widths, and the tap highlight is transparent.
   - The Arabic is correctly joined Alexandria. But at weight 520 and 43px in solid pen blue it reads as a logotype next to the thin monoline Latin pen. It doesn't read as the same hand.
   - The Arabic reflection in the water reads as blocky stair-steps.
5. **Face and lake: fixed.**
   - The portrait is 241px wide on the phone (was about 190).
   - Sky above the waterline is about 165px on the phone. On desktop, the brighter still brings back a real blue sky.
   - The sun is a soft glow with no ring.
   - At 3× the phone still looks compressed, but it is no longer muddy.
6. **Day imagery: fixed.**
   - Ten rings of marks surround a real Squirro home capture.
   - Under the ring are three real thumbnails (Home, Neo, Demos), each with a specific caption.
   - The ring reads a little like op-art (tilted rectangles in a vortex, drawn as an ellipse rather than a circle), but it carries proof, which the dot wave never did.
   - The audit state turns 220 marks rust orange. That colour isn't in his palette.
7. **Tour on a phone: fixed.** The full Neo capture stays in view with a thick framed highlight, and an enlarged crop sits below it. The enlargement is upscaled raster, though: "Explore the Demo Center" and "Book a Demo" are visibly soft at 3×.
8. **Night: fixed.**
   - The Mac slug works.
   - The Mac exhibit has two rooms (90–95% / 64–90%) and the key.
   - On desktop the captures now show in full, but they shrank to about 540px. About 200px of empty sky is left above the shore.
   - The stars twinkle.
   - A gold pen signature signs off every exhibit.
   - The Mac image is still a rendered Option key, not a real image.
9. **Day answers: fixed.** There are five question headings, and each opens in place with the green tint.
10. **Archive: fixed.**
    - It opens on "version 65 of 65".
    - Each entry has "Captured 14 Dec 2026" and one plain public line.
    - It has triggers in both the night bar and the footer.
11. **Optional line: done.**
    - The line is on, and the night nav says "Behind the sites".
    - But the قمر in that line has no `lang="ar"` and no Alexandria (`src/lab/r7/kite/v4/Lake.astro` lines 11 and 56). It falls back to the system Arabic font, which is heavier than the Switzer around it and doesn't match the signature's Alexandria.

**My own round 7 findings:**
- **Soft day photo:** mostly fixed.
- **Stiff Arabic:** replaced by Alexandria. It's properly set now, but it's heavy (see item 4).
- **Thin day page below the lake:** fixed.
- **Ringed sun:** fixed.
- **Tour hairline:** fixed.
- **Archive opening on 58:** fixed.
- **Green tint spilling about 12px left of the text column:** not fixed. It still starts at x≈10 while the text starts at 22.
- **Jagged name reflection:** unchanged from v3.

**Worse than v3:** nothing structural. The only new flaws are the transition frames in item 3.

## jury-ad — score
kite v4: fit to his taste 8.5/10, craft 8.0/10 (v3 was 8.0 / 7.5). Better than v3? **yes**

## Anything still worth fixing before Dawood sees it (max 5, ranked; mark blocking)
1. **Set قمر in the night opening line in Alexandria with `lang="ar"`.** It is the first line of the night side and now renders in a fallback font. This is a one-line fix. Not blocking, but do it first.
2. **Lighten the large Arabic signature.** Weight 300–400 would let it sit beside the monoline Latin pen as the same hand. At 520 it reads as a logotype. Not blocking.
3. **Keep the water in step with the sky on the return to day.** The sun's position, the sky and the water reflection should change together. Also hide whichever nav is outgoing while the circle edge crosses the top bar. Check this on the phone too. Not blocking.
4. **Cut the tour enlargements from a high-resolution capture.** The 3× upscale makes the framed crops soft, which undercuts a craft piece. Not blocking.
5. **Small polish:**
   - Make the audit marks sun gold instead of rust.
   - Pull the green answer tint back to the text column.
   - On desktop night, let the capture grow into the empty band above the shore.

   Not blocking.

## Would Dawood open it on his phone and feel it is his? **yes**
The first screen is now his face at full size, his blue pen and his name in his second script without guessing, over a bright, real Zürich lake with a soft sun. Below it are real Squirro pages instead of an abstract diagram. The night side is his Audiowide, his projects and his gold signature on the same water. What's left is finish, not identity.

Screenshots are in `/tmp/claude-1000/jury-ad-final/`. I closed my `jury-ad` and `jury-ad-desk` sessions and changed no project files. I didn't write this verdict into `/home/devood/code/Dawood/lab/r7/jury/` because I'm working read-only; it's all above for you to save.

### Critical Files for Implementation
- /home/devood/code/Dawood/src/lab/r7/kite/v4/Lake.astro
- /home/devood/code/Dawood/lab/r7/kite/NOTES.md
- /home/devood/code/Dawood/lab/r7/jury/RESULT.md
- /home/devood/code/Dawood/lab/r7/jury/r7-ad.md