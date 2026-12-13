## jury-ux — anchor re-check
I re-checked https://herasymenkox.com/ live at 390×844 with touch emulation and it still scores **7.45**, the same as my baseline. The acid-green condensed "ZIRKA INTERCEPTOR" still sits over the product film, and the Work/Profile/Connect bar is still at the bottom edge (y≈806). My bar hasn't moved: SOTD needs 7.4 or more, HM needs 7.0 to 7.39.

## jury-ux — previous findings
### lyra v8
1. **Phone first screen had seven text levels and the name came third.** Partly fixed. The name now comes first, and the separate "6 → 51" line is gone because the units are printed along the arc. The order is now name, counter, scale, two-line headline, title, dock. But the title still isn't directly under the name. It sits sixth, at y≈720, in grey at 15px.
2. **A sound toggle held dock key 1.** Fixed. The dock is Work / My past / CV ↗ / Write to me, every key 46px tall. "Sound off" has moved to the footer.
3. **The generic gear macro ran about 700px.** Partly fixed. It's now about 390px and opens from the counter's chrome window. A footer line admits it ("Generated scenes and instruments. Real screenshots."). It's still a stock-looking close-up of gears.
4. **The chrome loop disappeared behind the letters on a phone.** Fixed. The wire visibly threads through the second O of the stacked DAWOOD.
5. **Inline links were 24–25px tall.** Fixed. At 390px I found no control in main or footer under 44px. The new "March 2025 ↓" link on the arc is 305×61.

### sol v5/v6
1. **Dock key 1 was an unlabelled "cards" icon.** Fixed. There are now three labelled keys: Work ↓ (111×52), CV ↗ (98×52) and Write to me (138×52).
2. **The 8-field screenshot took about 600px with 9px labels.** Fixed. It's now cropped to an "8 required · Dec 2024" card about 310px tall, and the field labels can be read. "Step 1 of 2 · Dec 2026" lands on the same phone screen. The pen line from Email to Email is a lovely touch.
3. **Perforated rails ran down both section edges.** Fixed. Perforations now appear only on the contact sheet and on the door labels' binding.
4. **The fan hadn't been tested on a real iPhone in Safari.** Partly fixed. The emulated frame times improved a lot (phone scroll after dragging: p95 33.4 → 16.8 ms, max 133 → 16.8 ms). My touch drags settled cleanly on 24 and 6, with the ink circle following the thumb. The studio still says physical Safari is unverified, and so do I.
5. **The "Today, Switzerland" chip covered the Hazardous waste label after a return.** Fixed on sol. After returning from Truck repair it wasn't visible at 450ms or at 2.6s. The page restored scroll exactly (2260 → 2260) and put focus back on the door.

## jury-ux — scores
| Candidate | D | U | Cr | Co | Weighted | Verdict SOTD / HM / none |
|---|---|---|---|---|---|---|
| lyra v8 | 7.5 | 8 | 7.5 | 8 | **7.70** | **SOTD** |
| sol v5 (cream) | 7.5 | 7.5 | 8 | 8 | **7.65** | **SOTD** |
| sol v6 (canary) | 7.5 | 7.5 | 8 | 8 | **7.65** | **SOTD** (I prefer it to v5, see below) |

Why the scores moved since round 5:
- **lyra, v5 7.55 → v8 7.70.** Usability rose to 8. The dock stays put and every target is 44px or more. The smallest text is 13.7px, and only on the three quarter labels. A tap on "March 2025" glides to the cobalt Work section, and the matching capture is already up. The door trip went into the van room and back to exactly 3462px with focus on the door.
- **sol, v4 7.60 → v5/v6 7.65.** Content rose to 8 for the crop and the story spine: "The first form I replaced was mine", the printer receipt, "A check I added too late", "One last form". Usability stays at 7.5 because the dock now hides while you scroll down. That costs thumb reach on the very things a recruiter came for.

## What still stops SOTD (per candidate, ranked; mark blocking-for-SOTD)

### lyra v8 (nothing blocking)
1. **[should] Title too far down (phone, first screen).** "Website & Product-Led Growth Lead at Squirro" is grey, 15px, at y≈720, under the headline. A hiring manager reads "DAWOOD KAMAR → counter → 0.6/2.4/5.1" before learning his role. Move the title into the gap under KAMAR (y≈170–190, left of the wire).
2. **[should] Drag hint far from the scale (phone).** "Drag or hold to rewind ↔" sits at y≈200 in small grey text, top left. The scale the thumb actually uses is at y≈500–620. Put the hint beside the arc, or let the needle nudge once on load.
3. **[nit] Generated gears (phone, y≈1630–2030).** "I keep the last click" still sits over a generated close-up of gears. It's shorter and framed now, but it's the one image on the page that isn't his.
4. **[nit] Dock covers a control (desktop, 1440×900, at scroll ≈1900).** The centred dock overlaps the "Inspect two pixels" key.
5. **[nit] Return state.**
   - After coming back from Truck shop, the shared "TODAY, SWITZERLAND" chip sits just above the "Ontario 2016–2018" label on the barrels strip.
   - The URL keeps `#work`, so a refresh jumps to the Work section, not the doors.

### sol v5 / v6 (nothing blocking)
1. **[should] Dock hides on scroll-down (phone).** From scrollY≈400 down, the dock is translated 134px off-screen at opacity 0, and it only comes back on an upward scroll. Lyra and both anchors keep their nav under the thumb. Keep it visible and hide it only over the contact form.
2. **[should] AI arrives late (phone).** The first screen says "I build and run squirro.com. I used to fix 18-wheelers." It's the best hook in the set, but AI only shows up at y≈3600 ("I approve what ships. AI agents write most of the code"). For an AI-lab hiring manager, add half a line to the hero.
3. **[should] No real-device proof yet.** Test the fan on a physical iPhone in Safari before calling it SOTD. Dawood will drag it on his phone first.
4. **[nit] Weak AI-proof moment (phone, y≈4680).** "A check I added too late" (217 PRs, 37 minutes) is text alone on a blue band. The proof he most needs for AI-lab readers is the least visual moment on the page.
5. **[nit] Long dark band (phone).** From about y≈1950 to 3150, the "first form" section, the clipboard plate and three door photos run together as roughly 1,200px of dark. It's heavy for someone who prefers light pages. The door labels are excellent, though.
6. **[not scored] Missing portrait on first load.** The stamp portrait 404'd on my first load because `dist/` was rebuilt at 01:25 while I was testing. A reload fixed it, so I didn't count it.

## Cream vs canary for sol (one paragraph)
Hold the two side by side on a phone. Cream makes the orange fan crisper, and the blue 51 and the ink circle lead. It's calmer and probably what Dawood will call "easy to read". Canary is the one you remember. Orange on yellow blends the fan's edges a little, but the white 51 sheet stands out harder, and the screen passes the test I set in round 1: you know it's his with the name covered. Cream also moves sol toward the bone-and-cream editorial look that half of Awwwards already uses. The rest of the page is identical, and v6 already keeps the reading sections off-white, with yellow only on the cover and the last form. So the loud colour appears only where the page needs identity. My scores tie at 7.65 because cream's legibility gain and canary's identity gain cancel out. **I'd ship canary (v6).** That keeps my round 5 advice to "change nothing on sol's first screen".

## Final call: which page should be Dawood's front page, and is it SOTD-worthy now? yes | no
**lyra v8: yes.** It scores 7.70, above Carter Ogunsola (7.55 on my scale) and Herasymenko (7.45). On a phone it now does everything I asked:
- His name comes first.
- One photographic object of his own, with the proof built into it: the counter reads 051, and the arc names the quarters and links to the dated captures.
- The headline says he owns conversion **and** directs AI agents, the line an AI-lab manager is looking for.
- The bottom dock is under the thumb.
- Every target is 44px or more, the smallest text is 13.7px, and the doors return to the exact pixel.

It wins on usability and message more than on spectacle, which is the right trade for his phone review. Move the title up under the name before shipping.

Sol v6 is SOTD-worthy too, only 0.05 behind and the more distinctive art direction. If Dawood picks it, keep the dock visible and put AI in the hero.

Screenshots are in `/tmp/claude-1000/jury-ux-r5b/` (for example `lyra-0.png`, `sol5-0.png`, `sol6-0.png`, `lyra-d0.png`, `sol6-d0.png`). The `jury-ux` browser session is closed.

### Critical Files for Implementation
- /home/devood/code/Dawood/lab/r5/lyra/NOTES.md
- /home/devood/code/Dawood/lab/r5/sol/NOTES.md
- /home/devood/code/Dawood/lab/r5/sol/v5/REVIEW.md
- /home/devood/code/Dawood/src/lab/r5/sol/v5/Front.astro
- /home/devood/code/Dawood/lab/r5/jury/r5-ux.md