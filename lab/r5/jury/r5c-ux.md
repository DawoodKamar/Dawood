## jury-ux — anchor re-check
I re-checked https://herasymenkox.com/ live at 390×844 with touch emulation (3×) and it still scores **7.45**. Nothing has changed. The acid-green condensed "ZIRKA INTERCEPTOR" sits over the project film, and the Work (04) / Profile / Connect bar is still at the bottom edge (y≈807). My bar is unchanged: SOTD needs 7.4 or more, HM needs 7.0 to 7.39.

## jury-ux — previous findings
### lyra v9
1. **The title sat too far down, at y≈720 in grey 15px.** Fixed. "Website & Product-Led Growth Lead at Squirro" now sits directly under KAMAR at y≈171, in dark 16.3px at weight 665.
2. **The drag hint sat far from the scale (y≈200, top left).** Fixed. "Drag or hold ↔" now sits at y≈484, left of the counter body and about 50px above the arc. It disappears after the first drag. It's still 14px grey, but it's where the thumb is.
3. **"I keep the last click" sat over generated gears.** Not fixed. It's the same close-up of gears, about 390px tall on the phone and about 590px on desktop. It's still the one image on the page that isn't his.
4. **On desktop at scroll 1900, the dock covered "Inspect two pixels".** Fixed. The dock is now an opaque full-width strip (top at 829) and content scrolls under it. Nothing is covered.
5. **Return state.** Fixed.
   - No "Today, Switzerland" chip appeared after returning from Truck shop.
   - The URL now becomes `#row-workshop`, so a refresh lands on the doors, not on Work.
   - The return restored the exact position (3552 → 3552) with focus on the door.

### sol v7
1. **The dock hid when you scrolled down.** Fixed, with a cost. From scrollY 300 until the contact form, a yellow edge tab on the right holds CV ↗ (44×54) and Write to me (44×89). It's visible at every position I sampled and slides off at "One last form". The cost is that both labels are rotated 90°, so you tilt your head to read them. The tab also sits on the right edge only, and Work is no longer in the persistent nav.
2. **AI arrived late (y≈3600).** Fixed. "I direct AI agents and approve what ships." is now on the cover at y≈225. "I write the specs. AI agents write most of the code." now heads the receipt section.
3. **No real-device proof.** Not fixed. The studio still says physical iPhone Safari is unverified. In emulation my touch drag from 51 to 24 had a worst frame of 16.8 ms.
4. **The AI-proof moment was weak (217 PRs, text alone on a blue band).** Partly fixed. The band is unchanged at y≈4500–4800. The AI story now leans on the printer receipt instead, which helps.
5. **A long dark band ran from about y≈1950 to 3150.** Fixed. History is now cream, and the clipboard and three door photos sit in warm paper mounts. There's no dark run.
6. **The portrait 404'd (not scored).** Not seen this time. The stamp portrait loaded.

### Doors, re-measured
I timed both sites through the same shared rooms, with touch at 390×844. The figures are the worst frame between tapping the door and the room settling, and the same on the way back.

| Version | Truck/Workshop in → back | Chemistry in → back (browser Back) | Return position |
|---|---|---|---|
| lyra v9 | 17 → 17 ms on three trips (first trip measured 16.8 both ways) | 250–350 → 67–83 ms | exact, door focused |
| lyra v8 | 50–83 → 50–100 ms | (not re-run) | exact |
| sol v7 | 33 → 33 ms on two trips; one cold first return of 350 ms | 250–350 → 100–117 ms | exact, door focused |
| sol v5 | 33 → 33 ms | (not re-run) | exact |

Chemistry's cost on entry is the shared room's own graphics, measured in headless software rendering, and both sites pay it. Lyra's Workshop door improved most: it was the worst in 5b and is now the cleanest. Once each page settled after the trip, it ran at 16.8 ms per frame.

## jury-ux — scores
| Candidate | D | U | Cr | Co | Weighted | Verdict SOTD / HM / none | Better than previous? |
|---|---|---|---|---|---|---|---|
| lyra v8 (5b) | 7.5 | 8 | 7.5 | 8 | 7.70 | SOTD | n/a |
| sol v5 (5b) | 7.5 | 7.5 | 8 | 8 | 7.65 | SOTD | n/a |
| **lyra v9** | 7.5 | 8.5 | 7.5 | 8 | **7.85** | **SOTD** | **Yes.** Two "should" findings and two nits are fixed, and the Workshop door went from 50–100 ms to 17 ms. Work is now one large dated capture with its own date arc. My touch drag of the red pointer to Dec '24 swapped the capture and caption ("I put the booking form on the homepage"). One small regression: the floating pill dock became a heavier, full-width white tab bar. |
| **sol v7** | 7.5 | 8 | 8 | 8.5 | **7.85** | **SOTD** | **Yes.** There's now a persistent CV / Write to me tab, AI is on the cover, and the dark band is gone. The tear-off tells the 8-fields → "1 field first · Dec 2026" story in one tap, with no layout shift (1540 → 1540). Three small regressions: the hand-drawn "drag" became a typeset "Drag ↔", the cover gained a fifth text level, and the nav labels are rotated. |

Why the scores moved:
- **lyra, usability 8 → 8.5.** Each part of the first screen now sits where a phone reader looks for it: name, title, counter, the hint by the counter, the arc, two lines of message, then the dock. Every target is 44px or more. My touch drags settled on 024 and 006. The tap on "May 2024" (305×61) landed on Work. The doors now return at 17 ms.
- **sol, usability 7.5 → 8.** The missing persistent nav was my top complaint, and it's fixed. It stops at 8 because of the rotated labels and the right-edge-only placement.
- **sol, content 8 → 8.5.** AI is now on the cover. The tear-off is the clearest single piece of evidence in the round.

## What still stops a safe SOTD (per candidate, ranked; mark blocking-for-SOTD)

### lyra v9 (nothing blocking)
1. **[should] Physical iPhone in Safari is unverified.** The studio's own WebKit run still paused for 302 ms while entering a room. Dawood will open it on his iPhone first, so check one real device before calling it done.
2. **[should] The generated gears are still there** (phone y≈1830–2220, desktop about 590px). Replace them with something of his, or cut the image and let the headline stand on cobalt.
3. **[nit] The dock is now an app-style white tab bar** that spends 72px of every phone screen. It works, but it's plainer than the instrument it serves. Keep the four keys and lighten the strip.
4. **[nit] Chemistry return frames of 67–83 ms** come from the shared room.

### sol v7 (nothing blocking)
1. **[should] Physical iPhone in Safari is unverified,** the same as lyra.
2. **[should] The side tab labels are rotated 90°** (x=346, y≈689–832). You read "CV ↗" and "Write to me" by turning your head, and left thumbs can't reach the tab. Use short horizontal labels, or a compact bottom ticket.
3. **[nit] The cover got busier.** It now has five text levels above the fan: name, title, two-line headline, AI line, and the typeset "Drag ↔". The ballpoint "drag" scrawl was the cover's human touch. Bring the scrawl back and let the AI line take its place in the rhythm.
4. **[nit] The archive sheet's empty boxes look like real inputs.** They're spans inside a link to the capture, so tapping "Email" opens an image viewer. That jars on a page that ends with a real form. Make them read as printed, for example with hatched or dotted rules.
5. **[nit] "A check I added too late" (217) is still text alone on blue.**
6. **[nit] Door frames.** The Workshop door runs at 33 ms both ways, the same as v5, after one cold 350 ms first return. The Chemistry return runs at 100–117 ms, against lyra's 67–83 ms.

## Final call: which page should be Dawood's front page, and is it SOTD-worthy now, by a safe margin? yes

**For my seat, lyra v9 is the pick: yes.** The two pages tie at 7.85. That's 0.45 over my 7.4 line and 0.30 over the best anchor (Carter, 7.55), which I count as a safe margin. My lens is the phone, and lyra breaks the tie there:
- In five seconds you see his name, his exact title, one photographic object of his own reading 051, and three dated rates.
- Navigation is a horizontal, labelled bar under the thumb until the contact form, with nothing rotated.
- Its doors are now the smoothest in the round, with exact returns and focus put back on the door.

Sol v7 is the more distinctive and more delightful page, and its tear-off is the best second screen of the round. It loses the tie only on thumb ergonomics.

One condition applies to both: before Dawood sees either, test it on a physical iPhone in Safari. That's the one untested risk that could flip a phone-first verdict.

My screenshots are in `/tmp/claude-1000/-home-devood-code-Dawood/e4ec366e-fde0-4cbd-b32e-d5fc2cea47fe/scratchpad/jury-ux-r5c/`, for example `lyra9-0.png`, `lyra9-dec24.png`, `sol7-0.png`, `sol7-torn.png`, `lyra9-d0.png` and `sol7-d0.png`. The `jury-ux` session is closed.

### Critical Files for Implementation
- /home/devood/code/Dawood/src/lab/r5/lyra/v9/Layout.astro
- /home/devood/code/Dawood/src/lab/r5/lyra/v9/keys.css
- /home/devood/code/Dawood/src/lab/r5/sol/v7/Front.astro
- /home/devood/code/Dawood/src/lab/r5/sol/v7/Shell.astro
- /home/devood/code/Dawood/lab/r5/jury/r5b-ux.md