# Round 3, fix pass 2

Second jury pass. Full verdicts are in `lab/r3/jury/pass2-*.md`. Neon's verdict is summarised in `pass2-neon.md`; the other four seats are there in full. Read the ones covering your pieces.

## Scores (weighted)

| Piece | Neon | Dawood | Motion | Design | Usability | Average |
|---|---|---|---|---|---|---|
| Front page | 7.9 | 8.1 | 7.9 | 7.9 | 8.1 | 8.0 |
| Chemistry | 8.4 | 8.3 | 8.3 | 7.9 | 8.0 | 8.2 |
| Hazmat | 8.3 | 8.5 | 8.4 | 8.4 | 8.5 | 8.4 |
| Truck room | 8.4 | 8.2 | 8.15 | 7.9 | 8.3 | 8.2 |

The gap is small. Five seat scores sit at 7.9, plus two blocking findings. Clear these and the site passes.

## Blocking

1. **"Back to Dawood Kamar" after "Next experience" returns to the previous room instead of the front page** (oscar, chrome.js:419 and :468). Only call `history.back()` when the stored row matches and isn't empty. Otherwise navigate to the front page row. This affects all three rooms.
2. **The hazmat window's leaf on the front page** (oscar, front.css:368–381, 417–420, 545–548). It paints outside the window's clip while the window opens, and at rest the white leaf covers the Class 9 stripes. Keep the real placard visible at rest. Play the leaf only on hover, open or mid-screen. Isolate it in an `overflow: clip` wrapper with its own stacking layer so it can never escape the reveal.

On focus after a return, the seats disagree. Usability made 24 return trips and focus landed on the door every time. Neon saw `BODY` in production. Oscar, retest Escape and `#row-*` arrival on the production build (4322) with a delay of 2.5s. If it fails there, refocus once ClientRouter has finished its own focus handling.

## Oscar: shared chrome

- **Return state.** After a return, the row stays warm and grainy forever, because `:focus-within` matches programmatic focus. Use `:has(.door:focus-visible)`, or suppress the effect while returning. The return has to land in crisp present-day light, with no animation left running.
- **Pills follow the band.** `.r3-back`, `.r3-menu` and `.r3-btn` take `color-mix(in srgb, var(--scrim, var(--page-ground)) 84%, transparent)` and switch to light ink on dark bands. The "Esc" hint must reach 4.5:1 on every ground, including orange.
- **Stamp.** Skip the arrival stamp when the page loads already scrolled past 80px (a reload or deep link). Give "Today, Switzerland" a small ground chip so it never sits bare over a row image.
- **Timing.**
  - Shrink the return from 560ms to about 480ms, so it stays under 1.2s.
  - On returning from chemistry, start the image's full-screen state at the same moment the room sinks, to remove the beige stall of about 200ms.
- **Reduced motion.** Fade through the target room's `data-door-ground`, not the front page's ground, so there's no pale flash before a dark room.
- **Truck door.** The window must grow into the room's hero picture: the same framing, or a dissolve through `#0B0F14`.
  - Don't apply sepia on `tone: 'cold'` (chrome.js:302); a Canadian winter shouldn't arrive warm.
  - Fix the dark box that frames the van on return by driving the clip and the image from one animation.
- **Top scrim.** Use a solid fade for the first 40px and blur only below that, so display type at the top edge isn't smeared.
- **Fonts.** Clear the remaining preload warnings. Don't preload the italic unless it appears above the fold, and don't re-add preloads on swaps.

## Oscar: front page

1. **The truck window.** Ask papa for a window cropped from the truck room's new hero plate (see papa's section). Until it arrives, keep the current one. Re-anchor the beacon overlay when it changes.
2. **The chemistry signature is too faint.** Make the drop about twice the size, give the rings a darker under-stroke so they read on pale grey, and add a visible meniscus dip.
3. **Signature timing.** Each signature must read within its first 300ms, so a quick hover still gets the moment.
4. **Hover edge strips.** Keep a minimum scale of about 1.05 while the art moves, so the window's edge never shows.
5. **Break the template a second time.** "How I work" is the natural place: let the six numbered lines run full-bleed, like the Path axis. Tidy the fold at 1440 so it shows a rule and the 0.6%→5.1% figure, not half of "Results".
6. **Copy.** Trim to about 320 words in `<main>`. The proof captions and Path descriptions are where to cut.
   - Add `text-wrap: balance` to `.method-lead`, to fix the "a team." orphan.
   - On phones, show "The gates" before step 3.
   - "My part" may read better than "Mine".
7. **The DK Services row reads 2018–2023**, matching the room and Dawood's own words. The CV keeps its exact months.
8. **The CV.** Hold back the three 2026 websites (scggroupllc.com, skygroupofcompanies.ca, musubirestaurant.com) and the multi-tenant platform until Dawood clears the employment-contract question, for the same reason the SCG card came off the front page. Keep his personal tools (dictation, the marathon app, the Mac tools).
9. **Nits.**
   - The 5.1% end dot passes under the CV pill as you scroll, so inset the plot.
   - The CV link in the contact list needs a target of at least 24px.
   - `#contact` lands at y=36 on a direct load.

## Oscar: chemistry

1. **Draw the flask.** Draw its glass faintly on the light ground at the burette's level of finish, so burette, drop and flask read as one apparatus. Fill the near-empty screen before "Pink means it worked."
2. **Phones.**
   - Below 768px, give the beat text a right margin that clears the burette and the bloom radius (about 136px), or land the bloom under the copy.
   - The opening drop must not bloom over the title.
3. **Arrival time.** Arrival currently takes 1.5s at 1440, because `fluid.warm()` compiles synchronously after the swap. Compile in idle time during the grow, or start the fluid after `r3:door-revealed` with the static wash showing.
   - Check the grid size at desktop widths: 101 long tasks over a scroll at 1440 (software GL inflates this).
4. **Nits.**
   - Past the endpoint, clamp the darkest concentration so it doesn't turn into plum stains.
   - When flooded, fade the burette's upper stem below the scrim.
   - The door plate is 600×800 and scaled 2.4×; use a 1200px plate.
5. **Content.** Optionally add one true personal line at the opening, without inventing anecdotes.

## Papa: truck room

Design scored this room 7.9. Every seat praised the van interior, the wheel and the clipboard, and every seat put the road scenes below hazmat's level.

1. **One continuous camera.** Never show two vans at once. Pin the hero and move the same plate in toward the rear doors (or crossfade at matched framing), so the beat reads as walking up to the van. Draw the van in true three-quarter perspective, with no flat rear joined to a receding side.
2. **Road plates at hazmat's material level.**
   - Streaked, directional salt spray instead of a grey mottle.
   - The beacon actually lights the snow around the van.
   - A true night sky.
   - Give the call its own picture: the van pulling in with headlights, or a wide yard view. It shouldn't repeat the hero further away.
3. **The diagnosis reads in one glance.** The flashlight lands on a readable air-brake chamber, clevis and air line, with a visible fault (a frosted chamber with a leak, or a cracked air line). Use varied icicles instead of a comb, and drop the magnifier glyph on the slack adjuster.
4. **Supply a new `public/lab/r3/workshop/glimpse.webp`.** Crop it from the new hero plate at about 1200px, so the door grows straight into the hero. Tell oscar the beacon's position in it.
5. **The work order looks filled in, not like a template.** Add Unit, Odometer, Parts, Labour and a signature scrawl, filled with neutral marks (no invented repair). Let the other vans' row run off the right edge so there's no count of three, or drop the van photos and keep only the cards.
6. **Copy fixes.**
   - "DK Services was my own business, and the van was the whole shop."
   - "All the operational data moved across with zero downtime."
   - Use curly apostrophes ("van’s").
   - On touch devices, say "Press and hold" instead of naming keys.
7. **Nits.**
   - On phones, beat 1's van peeks into the opening screen under the stamp; start beat 1 below the fold.
   - Add a breathing band between beats 1 and 2.
   - Fade the star-sequence web out after the tenth nut.
   - The wrench is a plain bar; if the copy keeps "clicks", draw a click-type torque wrench. This is pending Dawood's answer on click wrench versus torque sticks.
   - Shorten the pinned work-order beat (7.6 screens at 390).

## Papa: hazmat

1. **The first load is the answer already shown on the opening screen.** Start on corrosives (class 8), so the first match means reading the slip.
2. **A wrong choice needs a physical answer.** For example, the slip shakes 4px twice in 160ms, or NO MATCH stamps in, not shown under reduced motion.
   - Update the slip text at the flip midpoint.
   - Change the stamp's start scale from 1.8 to 1.25.
   - On phones, don't show a button as already chosen before the visitor presses one.
3. **Glimpse colour.** Re-export `glimpse.webp` on exact sRGB #FF6A00, so the door has no seams.
4. **Nits.**
   - Give the drum and berm plates the placard's material finish.
   - On the placard beat, the beat-number tag "2" sits under the Back pill.
   - Open the leading between "I MOVED HAZARDOUS" and "WASTE" by about 0.04em.
   - Use a curly apostrophe in "doesn’t".

## Rules and hand back

Same rules as before. Record motion sheets and read them. Retest your blocking items on the production build after asking me for a rebuild, or verify them on dev and say so. Update NOTES.md and report back.
