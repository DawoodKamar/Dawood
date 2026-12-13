## Design
Summary: The site now holds together as one system. Every route shares Newsreader for serif display and closing lines, Switzer for body and chrome, the same pills, the same small italic place-and-year stamp, and the same "Next experience" footer. Each room adds its own display face and palette on top: violet and pink for chemistry, Big Shoulders on orange, yellow and red for hazmat, condensed Archivo with safety yellow on night `#0B0F14` for trucks. On the front page, the Path section breaks the template for real. It is a full-bleed time axis, and each room's window stands on its true start year with bars drawn to scale, so you can defend the layout line by line. Hazmat is still the strongest piece and the reference for material quality. The truck room has improved a lot: the open-van interior, the wheel and the clipboard are real illustrations now. It still sits below hazmat in finish. Its open-road scenes are murky, its van drawing mixes a flat rear with a side in perspective, two of its first three screens show nearly the same picture, and its window on the front page is a different kind of image from the other two windows. I found nothing blocking. Hazmat is the only piece at 8 or above.

### Front page
Scores: Design 7.8 · Usability 8.1 · Creativity 7.7 · Content 8.0 · Weighted 7.9
Blocking: no
1. [should] Path, truck window (`public/lab/r3/workshop/glimpse.webp`, 1440 at y≈4300) — The three windows are three different kinds of image: a photographic flask, a rendered placard with a metal frame and hinges, and a flat vector van. The van's lower half is a grey mottled spray that reads as dirt or fog, and its brown-gold haze doesn't read as night. Next to the flask and placard it looks like clip art, and it weakens the page's special moment. — Re-render the window at the flask and placard level: a lit rear three-quarter of the van with the beacon throwing light on falling snow against a true night sky, cropped from the same plate as the room's hero.
2. [should] Glimpse hover (`src/lab/r3/front/front.css:277-279`) — On hover the art drops to `scale(1)` and shifts ±7px, but its width is `max(100cqw, 75cqh)`, which is exactly 100cqw for a 5:6 window. The window's edge shows through: a 4px strip of ground on the chemistry window's left edge (`crop-row0-edge.png`) and a 2px strip on the truck window's right edge. — Keep a minimum scale of about 1.05 while hovered, or make the art 104cqw wide.
3. [should] Section headers at 1440 — "Label column left, content right" still runs four times: Results, Selected work, How I work, Contact. Path is the only break. The hero is also a conventional "name plus portrait" layout, with a dead band at y≈720–860 and only the top half of the "Results" glyphs cut off at the fold. — Break the pattern a second time, most naturally in How I work (the six numbers could run full-bleed like the Path axis). Let the fold show a rule and the 0.6%→5.1% figure rather than half a heading.
4. [nit] How I work lede (`src/pages/lab/r3/index.astro:222`, 1440 at y≈4900) — "I manage AI agents the way I would manage / a team." leaves an orphan. It's a `<p>`, so it gets `text-wrap: pretty` from `shared/tokens.css:83` instead of `balance`. — Add `text-wrap: balance` to `.method-lead`.
5. [nit] Selected work — The Demo Center piece starts at grid column 2 (x=172), the only element on that line. It's defensible as a stagger, but no caption or rule picks up the line. — Align its caption to column 2 as well, or move the shot to the content column.

### Chemistry
Scores: Design 7.9 · Usability 7.8 · Creativity 8.2 · Content 8.0 · Weighted 7.9
Blocking: no
1. [should] Phones, beat "Each drop flashes pink" (390×844, `m-ch-s02.png`) — The bloom lands on the body text and covers "the", "back", "so you" and "time" while it flashes. The cause: the stage sits about 70% across (`chemistry.css:303-306`), but the text only reserves `padding-right: 84px`. — Either give the text column a clear right margin that matches the bloom's radius (about 120px), or move the landing point under the copy block instead of beside it.
2. [should] Imagery on the light ground (1440, scroll steps s01–s05) — The door grows a photographic flask, but inside the room no flask is drawn. The bloom floats in empty paper under a photoreal burette. A ghost of the flask only appears once the water floods pink (`ch-drop8.png`). Screen s05 (1440) is almost empty apart from the final headline. — Draw the flask's glass outline faintly on the light ground, at the same level of finish as the burette, so the burette, the drop and the flask read as one apparatus.
3. [nit] Past the endpoint (1440, `ch-drop3.png`) — The over-titrated colour turns a mottled plum with dark smears that read as stains rather than solution. — Clamp the darkest concentration so the field stays an even magenta.

### Hazmat
Scores: Design 8.5 · Usability 8.2 · Creativity 8.3 · Content 8.3 · Weighted 8.4
Blocking: no
1. [nit] Closing line (`src/pages/lab/r3/hazmat/index.astro:251`, 1440 at the end) — "doesn't" is set with a straight apostrophe at about 72px in Newsreader, where it is very visible. The front page uses curly quotes ("There’s"). — Use ’ here, and in the truck room's "van's" (`workshop/index.astro:230`).
2. [nit] Hero (1440 first screen) — "I MOVED HAZARDOUS" sits so tight on top of "WASTE." that it reads as one block. The extra-bold W draws as two overlapping Vs. That's the typeface, but at this size it looks like a rendering fault. — Open the leading by about 0.04em, or set the W at a weight where its centre apex resolves.

On phones the placard, slip and choices now fit on one screen: placard top at 1910 to choices bottom at 2413, 503px of the 844px viewport.

### Truck room
Scores: Design 7.8 · Usability 8.0 · Creativity 8.0 · Content 8.2 · Weighted 7.9
Blocking: no
1. [should] Material level against hazmat — The open-van interior (shelving, bins, hose reel, wrench rail, first aid, extinguisher), the wheel with ten studs, its rust weeping from the nuts and the paint stripes, and the clipboard all reach hazmat's level. The road scenes don't. On the hero van (`crop-wk-van.png`) the rear doors are drawn straight-on while the side recedes in perspective. The snow and salt spray is a flat grey mottle across the bumper. The diagnosis plate (1440, s06–s07) is murky, its icicles hang like a comb, and the light finds no visible fault. — Make one pass on the road plates: build the van in true three-quarter perspective, use streaked, directional salt spray, and let the beacon actually light the snow around the van. In the diagnosis, have the flashlight stop on something wrong, such as a cracked air line or a frosted chamber with a visible leak.
2. [should] Camera continuity (1440, s01, scroll ≈600) — The hero's three-quarter van and beat 1's straight-on van are both on screen at the same time, so the "same van, camera moves" idea breaks into two different drawings. The call beat (s05) also repeats the hero's composition: van, trailer and work lamp, just further away. — Either move the hero camera to the straight-on rear (so beat 1 is a dolly-in), or crossfade fully between the plates before the second van enters. Give the call its own picture, for example the van pulling in with headlights or a wide yard view.
3. [should] Door arrival (`door-wk-sheet.png`, frames 1–2) — The window grows into a cream-lit, straight-on van rear, then dissolves into a three-quarter night hero. For about 150ms the two vans sit on top of each other at different scales and angles. Hazmat (placard into placard) and chemistry (flask into pale water) land cleanly; trucks doesn't. — Crop the window from the hero plate so the grow ends on the hero composition.
4. [nit] Torque end state (`tq-end.png`) — The thin yellow star-sequence web stays over the hub after all ten nuts are done. It reads as a UI annotation sitting on top of the paint stripes. — Fade the web out once the tenth nut clicks, and keep only the stripes.
5. [nit] Work-order beat (1440, s12) — The three "other vans" are the same plate tinted blue, red and grey, inside generic UI cards. It's the weakest image in the room. — Use three different van details (a different rack, a different lamp), or drop the photos and keep just the three cards.

### Door transition and shared chrome
Going in now reads as a trip into the past. The row warms or cools and grain comes up on hover, the window grows, and the room arrives with its stamp ("Ontario, 2016–2018", "Canada, 2018–2023"). Coming back lands on the same row, with "Today, Switzerland" and focus on the door link.
1. [should] Return to "crisp today" (`front.css:304-307`, `ret-wk-end.png`) — On return, focus is moved programmatically to the row's door, which triggers `:focus-within`. The row then stays tinted blue with grain moving across it, so the return lands on a past-tinted row rather than clean present-day light. — Trigger the open state on `:has(:focus-visible)` instead of `:focus-within`, or suppress it while `is-returning` is set.
2. [should] Truck window grows into a different picture — see Truck room, item 3.
3. [nit] Stamp on a mid-page reload (`rm-wk-0.png`) — On a reload that restores the scroll position, "Canada, 2018–2023" appears at the bottom-left over "4 The work order". — Show the stamp only when the page is at scroll 0, or hide it when the restored position is past 80px.
4. [nit] Top scrim — The progressive blur band smears display type at the top edge ("DOCUMENT", "Path"), which can look like a rendering fault. — Use a solid fade to the ground for the first 40px and blur only below it.

The CV, Thoughts and thanks pages use the same tokens and look like part of the same site.

### What still stands between each piece under 8.0 and an 8
- **Truck room (7.9):** One material pass on the road plates (true three-quarter van, directional spray, the beacon lighting the snow, a visible fault under the flashlight). One continuous camera from hero to open doors, with no two vans on screen at once. A window cropped from the hero plate, so the door lands on it.
- **Front page (7.9):** Redo the truck window at the flask and placard level. Fix the edge strips on hover and the "a team." orphan. Break the label-left pattern once more and tidy the fold.
- **Chemistry (7.9):** Draw the flask's glass on the light ground so the bloom has a vessel. Keep the bloom clear of the text on phones. Fill or tighten the near-empty screen before "Pink means it worked."

Screens and sheets are in /tmp/claude-1000/-home-devood-code-Dawood/e4ec366e-fde0-4cbd-b32e-d5fc2cea47fe/scratchpad/jury3b/design. Motion was judged from timed screenshot sequences rather than `motion-sheet.sh` recordings, and the phone screens are 390×844 resizes with a desktop pointer. The tap-to-open behaviour was therefore not exercised.

### Critical Files for Implementation
- /home/devood/code/Dawood/src/pages/lab/r3/workshop/index.astro
- /home/devood/code/Dawood/src/lab/r3/workshop-sierra/styles.css
- /home/devood/code/Dawood/src/lab/r3/front/front.css
- /home/devood/code/Dawood/src/lab/r3/chemistry/chemistry.css
- /home/devood/code/Dawood/public/lab/r3/workshop/glimpse.webp