# Round 3, fix pass 1

A blind jury of five scored every piece. Full verdicts are in `lab/r3/jury/` (design, motion, usability, dawood, neon). Read the verdicts for your pieces in full; this file is the merged list and the decisions.

## Scores (weighted)

| Piece | Neon | Dawood | Motion | Design | Usability | Average |
|---|---|---|---|---|---|---|
| Front page | 7.5 | 7.8 | 7.7 | 7.5 | 7.8 | 7.7 |
| Chemistry | 7.7 | 7.6 | 8.2 | 7.9 | 7.9 | 7.9 |
| Hazmat | 7.9 | 8.5 | 8.1 | 8.2 | 8.1 | 8.2 |
| Truck: sierra | 7.7 | 7.65 | 7.5 | 7.4 | 7.9 | 7.6 |
| Truck: tango | 7.1 | 6.6 | 6.9 | 6.4 | 7.2 | 6.8 |

The target is still 8.0 or more for every piece from every seat, with no blocking finding.

## Decisions

- **All five seats picked sierra.** It becomes the truck room at `/lab/r3/workshop/` and papa owns it. Tango is retired: leave its folders in place as a parts bin. Papa may copy from them, but nobody links to them.
- **No independent-project work on the front page for now.** Dawood's employment-contract question about showing outside work is still open, and the Dawood seat flagged that the scggroupllc.com card reads like freelance client work during his Squirro years. Remove the SCG card and the "How I work" sub-facts taken from his own projects (the 707 to 1,628 tests, the 217 pull requests, the 52 of 60 phone agent). Keep the gates themselves. This also helps the word count. These items can come back once he clears it.
- **JotForm, confirmed by Dawood on 11 Dec:** both his own business and the fleet maintenance company ran on JotForm, and his app replaced both setups, with all operational data moved across with zero downtime. You may say so, for example "it replaced the JotForm forms my business and a fleet maintenance company were both running on".
- **Lengths come from one source**: the registry in `src/lab/r3/shared/experiences.ts`. Each room reads its length from it. Values: chemistry "about 75 seconds", hazmat "about a minute", trucks "about a minute".
- **Years.** The front-page row for environmental field work is 2015–2018 (Covanta, then Aevitas). The hazmat room is the Aevitas years, 2016–2018. Oscar, give the registry a separate room-years field, or otherwise keep the row years and the room's stamp both true.

## Oscar: shared chrome

Do this first, because papa depends on it.

1. **Stamp lifecycle.**
   - Clear the stamp, its timer and its animations inside `openDoor()` and `fadeIn()`. "Today, Switzerland" currently shows over the trip into the next room.
   - Fade it out on first scroll (past 80px).
   - Hide it on every swap.
   - When a visitor uses the browser or phone Back gesture from an experience to the front page (a `traverse`), play the return trip ("Today, Switzerland"), not a plain swap. The past stamp currently stays on today's page.
2. **The glimpse grows into the world.**
   - Scale the glimpse to cover the screen as the clip opens, then cross-dissolve it into the room's first screen. It currently stays a small card.
   - Each room's door ground is the colour of its arrival screen: hazmat is papa's orange and trucks are night `#0B0F14`.
   - Make the trip into the past more clearly warmer and grainier, and make the return a visible step into crisp light.
   - Shorten the grow to about 480ms, so click to overlay gone is 1.2s or less.
   - Allow a small `settle` grain (0.1 to 0.15) that rooms can keep.
3. **Top safe zone.** Put a soft scrim behind the fixed pills on every route, so text never shows through them, including headline endings and page ends at both widths.
4. **Focus.**
   - On return (`r3:door-closed`) and on hash arrival, move focus to the row's door link.
   - Make the page behind the phone menu `inert` while the menu is open.
5. **Sound pill.** Remove the "…" glyph in the off state. Use one fixed label plus `aria-pressed`.
6. **Contrast.** Make `--ink-3` at least 4.5:1 on the ground. #6A707C currently measures 4.42.
7. **Small fixes.**
   - Fix the font preload mismatch (`crossorigin`).
   - Make `no-gl` detection try to create a real context.
8. **Registry.** Apply the decisions above (lengths, years, workshop `href` `/lab/r3/workshop/`, grounds), plus the glimpse images papa supplies:
   - `public/lab/r3/hazmat/glimpse.webp`
   - `public/lab/r3/workshop/glimpse.webp`

   Until papa's files exist, use tango's `public/lab/r3/workshop-tango/glimpse.webp` (a steel nut with a torque stripe) for trucks. Keep the glass only for chemistry.

## Oscar: front page

1. **Mobile hero.** At 390px "Dawood Kamar" sits flush right, because `.hero-name` keeps `align-self: end` (front.css:49, 390–396). Fix it to align left.
2. **Lift the special moment.** This is the main creative gap: two seats gave the front page 6.5 for creativity.
   - Anchor the glimpse to the grid, make it larger, and keep it inside the row (it currently hangs over the row edge and covers the mini timeline).
   - The row's tint and grain should start to turn on hover, so the hover is the first beat of the trip.
   - Give each glimpse one short signature motion from its world: a clear drop rippling into the flask (no pink on the front page), a placard leaf dropping once, a van beacon turning.
   - On touch devices, play the glimpse as the row reaches the middle of the screen; a tap enters.
3. **Break the template once.** The "label column left, content right" pattern repeats five times. Break it at least once. The suggestion is to let the Path run full-bleed as the page's spine, so the glimpses grow out of it.
4. **Copy.**
   - Bring it to about 300 words: career rows at one line each, and the method as six short lines without sub-facts.
   - Remove the SCG card (see Decisions). Two Squirro pieces shown large is enough; recrop the Demo Center shot so no carousel card is cut.
   - Drop "one page" from the CV link (the CV prints to 3 A4 pages) and aim for the CV to print on 2.
5. **Results chart.** On phones the labels render at 9–10px; make them at least 13px. Add the 5.1% end dot and its Q3 2025 label.
6. **Reveals.**
   - Use about 0.5s opacity, an 8px rise and an earlier trigger, and reveal anything already on screen at page-load. #method stays invisible after a return.
   - Add `scroll-margin-top: 30vh` on door rows.
7. **Nits.** Give the image link `tabindex="-1"` on each work item. At 1440, let the results peek into the first screen.

## Oscar: chemistry

1. **Never finish the titration while "Add a drop" is on screen.** Only auto-finish once the turn section has fully left the top of the viewport (chemistry.js:331).
2. **The end screen.** It must clear the chrome: "Pink means it worked." currently sits under the Back pill at the bottom. The stamp must never be white on the light exit strip.
3. **Phones.** Keep the full bloom in frame (landing point around x≈70%). Bring back the apparatus callouts as a short caption.
4. **Resilience.**
   - On `webglcontextlost`, add `ch-static` so the pink wash paints.
   - Warm the shader programs during the door overlay.
   - Base `wake()` on wall-clock time.
5. **Readability.** The callout "25.00 mL of acid…" sits over the bloom; move it or give it a chip.

## Papa: hazmat

1. **Blocking: no gating.** The opening copy must be visible at first paint and the intro must finish within 1.0s (styles.css:211–214).
2. **Blocking, phones:** the placard, the slip and the flip button must share one 390×844 screen (styles.css:237–240).
3. **Make the interaction a decision.** Offer the faces as choices against a load slip, so matching means reading the load. A wrong face gets "The truck doesn't move."
4. **Authenticity.** "PACK 1" and "DOCUMENT 3" are invented placards that imitate real UN classes. Show beat numbers as a separate tag beside a blank placard holder.
5. **Pacing.**
   - Flip observer: threshold 0.25 and an 80ms delay, so each beat shows its own placard.
   - The end frame must clear the chrome and the red band.
   - Nudge the placard off the "E" of WASTE.
6. **Supply** `public/lab/r3/hazmat/glimpse.webp`, a placard detail on your orange, plus your exact orange hex for the registry. Note both in NOTES.md.

## Papa: the truck room

Sierra moves to `/lab/r3/workshop/`. You own `src/pages/lab/r3/workshop/index.astro` and `public/lab/r3/workshop/`. Keep using `src/lab/r3/workshop-sierra/` for the sources, and delete the `/sierra/` page once the new route works. Every seat's verdict on the truck room is worth reading in full. This is the piece Dawood cares about most.

1. **Blocking: no gating.** The title, lede and facts must be on screen at first paint, with the intro at 1.0s or less (styles.css:395–398).
2. **The van is the hero.**
   - Draw one detailed rear three-quarter service van: DK Services on the door, amber beacon, ladder rack, parked behind an 18-wheeler on a snowy shoulder at night, with the beacon lighting the snow.
   - Use the same van at three distances (hero, the call, rear doors opening as the first scroll beat) so the camera moves, not the art.
   - The open van shows real shelving, bins and a work lamp.
3. **Raise the material level to hazmat's.** Use lit, textured steel, rubber, salt-stained paint and a 22.5" steel wheel. Nano banana plates are allowed (objects and places only, no people). Its quota reset around 14:20 CET, so back off on errors. Otherwise use detailed SVG with real lighting. Use a darker, filmic grade.
4. **Show the diagnosis in one image:** a flashlight on an air-brake chamber or a marker lamp. "A truck is down" currently shows no truck.
5. **Torque, made true.**
   - Say "to spec" with no figure, and have the gauge land on a SPEC mark.
   - Draw the stripe across the nut onto the wheel face.
   - A click on each nut when sound is on (take tango's ratchet ticks).
   - The whole sequence takes about 4s.
   - Hold the reading between pulls, and keep one typeface for the readout.
   - Keep the wall-clock timing, the keyboard and screen-reader paths and the reduced-motion single press.
6. **The work order is the bridge.** The paper work order from the fix beat morphs into the app's screen with the same fields, then the same form appears in other vans. No skeleton cards and no count. Close in the cold, with the beacon dimming.
7. **Frame budget.** No snow over text, and mask the near layer behind the text. The snow canvas runs at 30fps, rests after about 8s without input (crossfading to the still) and restarts on input. The end cards must clear the chrome.
8. **Keep it short.** About 500 words, one interaction, about a minute. No stack, no Sharp Truck, no marketplace app.
9. **Supply** `public/lab/r3/workshop/glimpse.webp`: the van's beacon in snow, or a steel nut with a torque stripe, on the night ground.

## Rules and hand back

The same rules as `lab/r3/BRIEF.md`. Record motion sheets again at both sizes and read them. Update your `lab/r3/<code>/NOTES.md` with what you fixed, what you didn't and why, and your honest scores. Report back when done.
