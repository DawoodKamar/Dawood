# xray: "the portal"

Route: `/lab/r3/front/xray/` (form lands on `/lab/r3/front/xray/thanks/`).

## The idea

The present is a still, light page that says who he is and what he moved. The past shows only where the page is thin. Three rules hold the whole thing together:

1. **Ink is the present, colour is the past.** Everything about today is black on paper. Colour appears only in a past frame: teal for chemistry, orange for hazardous waste, amber and navy for the trucks.
2. **Hollow type is a "before", solid type is "now".** 0.6% is hollow and 5.1% is solid. "The AI proposes." is hollow and "A person applies." is solid. 58 is hollow and 92 is solid.
3. **The present never moves once it is set.** Only the past shows through, once per place, and nothing runs on a timer.

## Messaging (the Pass 3 list, in order)

- **Hero:** title and Switzerland, then "I build where buyers find and try the product." with 0.6% → 5.1% at the same size, the caption "Page view to form submission, squirro.com. About 8x." and "A one-person web team. I specify, direct, test and ship squirro.com with AI agents." The council voted 3 to 1 to drop "I own the number it moves."; the number does the owning. Under the portrait, always visible: "Before the web: chemistry, hazardous waste, trucks."
- **01 What moved it:** the three readings on a time axis that ends just after the last one, with three dated changes pinned where they happened (06.24 one goal, 09.24 form opens in place, 05.25 first interactive tour, which links to the Demo Center). The two-step form (02.26) and the Demo Center (11.26) are not pinned: both came after the last reading. The last point says "Last public reading: Q3 2025". Under it, squirro.com today with one strip where the March 2024 site shows, captioned "squirro.com, 03.24–today". Beside it: "A/B tested throughout: layout, headlines, forms."
- **02 The AI proposes. A person applies.** A chip row shows where the person sits: Spec, Agents, Gates (outlined), Person (solid), Shipped. Then "37 min" with the check he added, and 220 pages audited weekly.
- **03 Shipping discipline:** 58 → 92 and 16 → 0 under "squirro.com"; 217 PRs through CI and 707 → 1,628 under "My platform: multi-tenant, Next.js, Postgres"; the Neo launch as launch engineering.
- **04 Path:** two leads beside the title, "Three jobs before the web. Each still shows in my work." and "Shipping software other businesses use since 2018."; the three doors, with "Built the work-order app a fleet company ran on." under Truck mechanic; then Freelance (2023–now), Squirro (2024–now, a solid ink tile) and three side projects.
- **Proof links,** on existing words: squirro.com (hero caption and the Squirro tile), Squirro Neo (`/neo`), "First interactive tour" (`/demo-center`). They open in a new tab.
- Dropped as told: "I manage AI agents the way I would manage a team" and the 8.2% to 10.8% visibility gain.

**Word count: 255** by the brief's method (`main.innerText` split on whitespace, the contact form's field labels excluded); 260 raw with the five label words. The portrait stamps are not counted: each is visible only for the 0.6 s a past frame shows.

## Type

- **Unbounded** 700, tracking about -0.035em, for display: the hero headline, the figures and the section titles. Dawood's pick from the 13-face test; the condensed Bricolage is gone. Self-hosted as one variable woff2 (latin, 200 to 900) in `public/lab/r3/front-xray/fonts/`, `font-display: swap`, preloaded on both pages.
- It is wide, so sizes came down: the hero headline is 68px at 1440 and runs 3 lines there (also 3 at 768, 1100 and 1920), and 5 lines at 390 (35px) and 360 (32px) with balanced breaks. The four deltas in section 03 are now a 2×2 grid because four wide figures no longer fit one row.
- **Switzer** (the shared chrome's face) for reading text.
- **Martian Mono** at 87.5% width for stamps, years and the gate checks only. Kept: its narrow, even rhythm sits well against Unbounded's width.
- Hollow type is drawn with the stroke under a ground-coloured fill, so the variable font's overlapping contours don't show inside the letters (the fault visible in outlined Switzer).

## How the portal reads

- **It is explained in words:** the caption under the portrait and the first Path lead say the rule once each.
- **The portrait.** The real photo, greyscale, is the present. On desktop one past frame plays on the reader's first scroll. After that, and always on phones, a frame plays on hover, on a tap on the portrait, or from the caption, which is a button (keyboard focus or a tap). Each frame's stamp names its chapter: "Chemistry · Toronto, 2009–2014", "Hazardous waste · Ontario, 2016–2018", "Truck mechanic · Canada, 2018–2023". Phones show no stamp (116px portrait).
- **Stamp style:** Martian Mono, width 87.5%, weight 450, 12px on a 1.35 line, letter-spacing 0.01em, upper case, ground (#F6F6F3) on an ink (#0D0F13) block with 6px 9px 5px padding, square corners.
- **One seam,** directly above the Path. Closed, it has no height. It opens once for 0.7 s as the Path arrives and shows a slice of each of the three rooms, in door order. The three seams between content sections are gone; the hero has a plain rule that runs to the screen's edge, where the figure ends too.
- **The then/now strip** is a real slider (arrow keys, Home top, End bottom, mouse, tap, grip drag with pointer capture). It runs once to its rest at the top.
- **The doors** are 16:9 windows, one flat colour over a grey picture at rest, the photograph on hover, focus or open. Each is framed on its key object: the flask's neck and liquid line, the Class 9 numeral, the roof beacon. Each door's accessible name starts with its visible label and uses the same chapter name ("Step inside: Truck mechanic, about a minute").
- **Nothing replays on a return from a room.** Leaving by a door sets a session flag; the next load of this page reads and clears it, shows every reveal, window, chart and chip row already open with transitions off, and skips the seam, the strip's run and the first-scroll glimpse. Only the row the visitor left moves, which the shared trip does. The seam stays closed on return, because closed is its resting state.
- **Reduced motion:** no glimpse, no seam opening, no strip run, no reveals. The caption stays visible; its button is disabled. Checked: zero running animations and nothing hidden.

## The portrait glimpses: I tried them, and I think they work

Three frames: lab coat, hard hat and hi-vis vest, mechanic's coveralls. Each is a two-colour halftone flattened on the page's ground, in exactly three flat colours, so none could pass for a photo. They are 21 to 33 KB each at 560px wide (they were 345 to 459 KB), with 248px versions of 5 to 7 KB for phones.

The hard-hat frame was rechecked against `public/portrait.webp` after a reviewer said the face read older and heavier. The face was always the photograph's, but the hat's shadow and the orange plate darkened the skin. That frame now uses a lighter ink plate and keeps the orange out of the face. It reads closer to the photo; a halftone at this size is still only an approximate likeness, in all three frames. His face is not generated: the clothing edits came from an image-editing model, then `lab/r3/xray/tools/portrait.py` aligned each edit to the real photo and pasted the real head back over it before the halftone (the face only, below the brim, for the hard hat). The photoreal edits are kept out of `public/`, in `lab/r3/xray/gen-src/`; only the halftones ship. Prompts are in `lab/r3/xray/IMAGES.md`.

This is the part Dawood said may go too far. If it does, delete the `data-frames` attribute on the figure and the page keeps the seams and doors only.

## Left out, and open

- **Door framing and the shared trip.** The windows are framed off-centre (vertical centre at 43%, 64% and 26% of the picture). The rebuilt shared trip ("the present tears open") copies the window's picture by its painted box, so the framing holds through the trip. This page follows the door contract in `src/lab/r3/shared/README.md`: "Step inside" fills on `data-door-state="opening"`, the row no longer gets `is-returning` (the chrome refills the window, which lands tinted), and Martian Mono loads from the shared fonts folder.
- **Words cut to pay for the caption and the Path lead:** the Demo Center pin, "pictures" and "buttons" from the A/B line, "before release", "used" after "Launched", and "MB" after 11.6.
- **Freelance reads "2023–now"** because the one freelance fact on the page is from August 2026.
- **Marketplace row has no figure;** "319 database security checks" does not fit the cap.
- The hero headline is two lines at 1440 now (it is shorter), three at 390.
- Shared chrome: untouched. Both preloaded fonts are used on the first screen.

## Checks (round 4)

- Words: 255 by the brief's method, 260 raw. No horizontal scroll at 360, 390, 768, 1024, 1100, 1440 or 1920. No console errors.
- Door trips, all three: in, Escape, back on the page with focus on that door. Sampled every 0.3 s for 4 s after each return: no window clipped, no reveal dimmed, no chart label hidden, no seam, glimpse or hint. A full scroll after a return opened nothing. A fresh load animates again.
- Caption button: Enter plays a frame with its stamp on desktop; a tap plays one at 390; nothing plays by itself at 390.
- Form: an empty submit shows three inline errors; a filled one posts and lands on "Sent." on the dev server. A real Netlify submission is not tested here.
- Reduced motion: zero running animations, nothing hidden, caption visible.
- Motion sheets at 1440×900 and 390×844 in `screens/motion/`, re-recorded. Round 4 stills: `screens/r4-*.png` and `screens/hero-1440-stamp.png`.

## Honest scores

- **Hiring manager: 9.** The headline no longer claims sole credit, and the chart is cleaner without the empty axis.
- **Awwwards juror: about 8.5.** The portal now has one tear, one caption and one rule, so it reads as a system. The door trip is now the shared tear, in the same language as the seam and the portrait.
- **Phone: 8.5.**
