## Design
Summary: The site works as one site. All routes share one set of chrome: the Back pill, the Sound switch, the CV pill, the Newsreader serif and the Switzer sans. Chemistry and hazmat each have a committed look of their own: chemistry is glass and pink ink, hazmat is a safety-orange placard poster. The trip through the door is grown-up and lands back on the right row. The front page is the problem. It is well made, quiet and clean, with a strong ink portrait. But below the first screen it falls into a familiar editorial template: a label column on the left with content on the right (Results, Selected work, Path, How I work, Contact), a ledger of big numbers and a staggered set of screenshots. Its one special moment, the glimpse on a hovered row, is small and sits at the page edge. Premium in finish, not yet award-level in idea. On the trucks, sierra has a single clear look and arc. Tango is busy in the way Dawood already rejected, and it uses the same display face and black-and-yellow industrial look as hazmat.

### Front page
Scores: Design 7.5 · Usability 8 · Creativity 6.5 · Content 8 · Weighted 7.5
Blocking: no
1. [should] 1440×900, every section below the hero — the same pattern repeats five times: a 3-column section label on the left with a hairline, content on the right. The look reads as a tasteful template, close to the round 1 look he rejected (headline, portrait, stats, cards). — Break the system at least once. For example, let Path run full-bleed as the page's spine: a larger timeline that each row's glimpse grows out of. Or set the Results figures across the full grid width instead of a right-aligned ledger.
2. [should] Path rows (fs-05, hover-row-*.png) — the special moment is a 200×270 image that appears at the far right edge. It overhangs the row band by about 20px top and bottom and covers the row's mini timeline. It is quiet to the point of being missable, and it is the only moment on the page. — Make the glimpse a real reveal: larger, anchored to the row's grid columns, with the row's tint and grain starting to turn, so the hover already feels like the first beat of the trip.
3. [should] Glimpse images (`public/lab/r3/shared/doors/hazmat.webp`, `workshop.webp`) — the glass still-life set is lovely as a set, but it misdescribes two of the three worlds. Hazmat is an orange placard poster with no glass anywhere. The trucks are snowy night steel, and a glass hex nut and wrench is the wrong material for heavy work. The door shows a glimpse of the front page's world, not the room behind it. — Keep the glass only for chemistry. Use a placard detail for hazmat, and for trucks a steel nut with a torque stripe (tango's `glimpse.webp` already is one) or the van's beacon in snow.
4. [should] 390×844, Results chart — the SVG labels (0.6%, Q2 2024 and the rest) render at about 9–10px (bounding box 10px against 14px at 1440). That breaks the 13px phone minimum in BRIEF-2b. — Set the labels in HTML, or scale the viewBox so they stay at 13px or more.
5. [should] 390×844 at any scroll position (m-front-strip0/1) — the fixed CV and Menu pills sit straight on top of body text as it scrolls ("Zero broken links", "against a"). The same happens at 1440 at fs-03, where the CV pill covers "against a". — Add a soft ground-coloured fade behind the top 64–72px, or hide the pills while scrolling down.
6. [nit] Selected work — the SCG screenshot ("YOUR VISION OUR EXPERTISE") is a stock-looking hero and cheapens the set. The Demo Center shot cuts a carousel card at its right edge. — Crop to a stronger detail of each site, for example the WebGL water effect for SCG.

### Chemistry
Scores: Design 8 · Usability 7.5 · Creativity 8 · Content 8.5 · Weighted 7.9
Blocking: no
1. [should] 1440×900, page bottom (chem-bottom.png) — the white "Pink means it worked." headline runs under the frosted Back pill, and letterforms poke out around it. Every visitor ends on this screen. — Add more top padding to `.ch-end`, or end the scroll with the headline clear of the top 72px.
2. [nit] Beat "Base above, acid below" (chem-b1.png) — the callout "25.00 mL of acid, two drops of phenolphthalein" sits directly over the pink bloom and is hard to read. — Move the callout left of the bloom, or give it a ground-coloured chip.
3. [nit] Display type is the front page's Newsreader, so the art direction comes only from the glass and the ink. That is fine and committed. A little more contrast with the front page (tighter tracking, a heavier optical cut for "Chemistry") would make arriving feel more like a different room.
4. Praise: the flask-to-faded-wash-to-burette door (door/sheet-chemistry-in.png) is the best transition on the site, and the pink flood at the endpoint is a well-earned payoff. Both work with mouse and keyboard and under reduced motion.

### Hazmat
Scores: Design 8.5 · Usability 8 · Creativity 8 · Content 8 · Weighted 8.2
Blocking: no
1. [should] Door in (door/sheet-hazmat-in.png, frames 3–5) — the trip goes from a beige wash with a glass drum straight to a full orange poster. The orange world arrives as a cut, not a reveal. The registry `ground` is `#F1F2EE` (src/lab/r3/shared/experiences.ts:57) while the first screen is orange. — Set the door ground to the orange and show a placard glimpse, so the door opens straight into the world as the README asks.
2. [nit] Beats 1, 3 and 4 — "PACK 1", "DOCUMENT 3" and "RESPOND 4" are made-up placards drawn in the style of real ones (Class 3 and 4 are real classes). As a design device it is clever. Someone who worked in hazmat may read it as wrong. — Make the beat numbers clearly a label, not a UN class (for example a separate tag beside a blank placard).
3. [nit] The page and the door disagree on length: "About a minute" on the page against "about 90 seconds" on the door.

### Truck: sierra
Scores: Design 7 · Usability 7.5 · Creativity 7.5 · Content 8 · Weighted 7.4
Blocking: no
1. [should] Opening screen (sierra-d-first.png) — the van and trailer on the shoulder are a thin silhouette strip across the top 25% of the screen. The identity moment (his van, the beacon, snow, an 18-wheeler) is the smallest thing on the screen. — Make the scene the hero: larger, closer, with the beacon lighting the snow, and the headline set over it.
2. [should] Van and wheel beats (sierra-van.png, sierra-fix-mouse.png) — the illustration is flat vector with labelled bins, closer to an explainer video than a premium piece. Hazmat's material placards set a higher bar. — Raise the rendering to match hazmat: real lighting and materials on the van interior and the 22.5" steel wheel, in the same night palette.
3. [should] Beat 5 (sierra-soft.png) — the "other mechanics" cards are skeleton grey bars, so the turn to software reads as a UI wireframe. — Morph the paper work order from beat 4 into the app screen, same fields, so the mechanic-to-developer thread is shown rather than told.
4. [should] Page end (sierra-close.png) — the work-order cards scroll under the Back and Sound pills and collide with them. This is the same chrome issue as chemistry.
5. [nit] Torque: about 5.5s of mouse hold gave "7 of 10 torqued" (7s of Space gave 8 of 10), so finishing takes roughly 8–9s of holding. Shorten it to about 4s total.

### Truck: tango
Scores: Design 6.5 · Usability 6.5 · Creativity 6.5 · Content 5.5 · Weighted 6.4
Blocking: yes
1. [blocking] src/pages/lab/r3/workshop/tango/index.astro:550–577 and 599–618 — tech-stack chips and paragraphs (React, Next.js, PlanetScale, "React & TypeScript"), the Sharp Truck freelance job and the Toronto marketplace app. These are CV data and other chapters, both of which the brief forbids inside an experience. — Cut them. End on the van-to-software truth.
2. [blocking] 390×844, 10,107px tall, against 4,264–5,646px for the others, while the page says "About 75 seconds" (line 121) — far longer than claimed and dense. Bay grids, diagnostic cards, step lists, mono labels and tag chips make it the "busy and confusing" feel Dawood rejected (tango-wt-van-title.png, tango-wt-wo-title.png).
3. [should] Art direction — it uses Big Shoulders (src/lab/r3/workshop-tango/styles.css:5,44), the same display face as hazmat, plus black-and-yellow industrial cues, so two rooms look related. It also ships its own copy of Switzer, which splits the shared type system.
4. [should] Hero (ms/tango-d-sheet-01→03) — the photographic steel nut is replaced by a glossy navy 3D nut in a different visual language. The timing may be a headless artefact, but the style clash is not. The same 3D nut then repeats in four beats. There is no van imagery anywhere, although the brief says the room is a van.
5. [nit] Its own top stamp "CANADA, 2018–2023" duplicates the shared arrival stamp at the bottom left.

### Truck verdict
Keep **sierra**. It has one look (winter night, the beacon's yellow, a wide extended display face that sets it apart from hazmat), a clean five-beat arc and the right closing truth. From tango, take only its photographic steel nut with the yellow torque stripe (`public/lab/r3/workshop-tango/glimpse.webp`). Use it as the truck door glimpse and as the material reference for sierra's torque beat. To make Dawood love it:
1. Open on his van. A big, lit scene on a snowy shoulder at night, beacon turning, an 18-wheeler alongside, the headline over it. The van is the hero, not a strip above the headline.
2. Raise the illustration to hazmat's material level: the van's open rear doors with real shelving, bins and a work lamp, and a real steel wheel and nuts.
3. Make the torque stripe true and satisfying. The paint line crosses nut and wheel face, there is a click on each nut (with sound on), and the full sequence takes about 4s.
4. Let the paper work order he designed turn into the app on screen, then show it running in other vans. No counts, no skeleton cards.
5. Close in the cold with the beacon dimming as "Back to Dawood Kamar" brings today's daylight.

### Door transition and shared chrome
Going in feels like a trip back, and coming back feels like today. A click turns the light (faded for chemistry, warm for hazmat), raises the grain and shows a place-and-time stamp. Escape returns to the exact row: scrollY was the same before and after for both hazmat and chemistry (3401 and 3901), and "Today, Switzerland" appears at the bottom left (door/sheet-hazmat-out.png). Reduced motion gives a plain change on every route. The chrome is consistent everywhere.
1. [should] Glimpse-to-world mismatch for hazmat and trucks (see the front page and hazmat findings). Going in should look like the world you arrive in.
2. [should] The frosted pills sit over scrolling text and headlines on every experience at both widths. Add a shared top scrim, or keep the 72px safe zone clear of text, not just of controls.
3. [nit] The glimpse never fills the screen. It stays a small centred card while the wash fills the screen (door/*-in-03.png), although the README says it grows to fill.
4. [nit] In its off state the Sound icon collapses to three dots and reads as "… Sound off", like an ellipsis or a loader (chem-sound-zoom.png).
5. [nit] Lengths differ between door and page: hazmat says "about 90 seconds" on the door and "About a minute" on the page, sierra does the same, and tango says 75 seconds. Take them from the registry only.

### The three changes that would lift the weakest piece to 8+
Tango is the lowest score, but it should be dropped, so these are for the weakest piece that stays, **sierra**:
1. Replace the opening strip with a full-scene hero of his van and beacon on a snowy shoulder next to an 18-wheeler, and raise the van and wheel art from flat vector to lit, material rendering on par with hazmat's placards.
2. Turn beat 5's skeleton cards into the paper work order from beat 4 morphing into the app on screen, so the move from mechanic to developer is shown in one gesture.
3. Fix the arrival. Give the truck door a steel nut with a torque stripe, or a beacon-in-snow glimpse, on the night ground, so the door opens into the cold, and keep the top 72px clear of text so the closing screen ends clean.

For the front page, the matching change is to turn the row glimpse from a small edge thumbnail into a real, grid-anchored preview of each world, and break the left-label section pattern at least once.

Screenshots, motion sheets and door frames are in `/tmp/claude-1000/-home-devood-code-Dawood/e4ec366e-fde0-4cbd-b32e-d5fc2cea47fe/scratchpad/jury3/design/` (motion sheets in its `ms/` folder, door frames in `door/`, reduced-motion captures in `rm/`).

### Critical Files for Implementation
- /home/devood/code/Dawood/src/pages/lab/r3/index.astro
- /home/devood/code/Dawood/src/lab/r3/front/front.css
- /home/devood/code/Dawood/src/lab/r3/shared/experiences.ts
- /home/devood/code/Dawood/src/lab/r3/shared/tokens.css
- /home/devood/code/Dawood/src/pages/lab/r3/workshop/sierra/index.astro