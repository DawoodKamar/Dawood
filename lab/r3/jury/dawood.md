## Dawood
Summary: I'd send this front page to an executive. It's calm and well set. It opens with "I own the part of Squirro where buyers find, explore and try the product before they talk to sales", which is his own sentence, and it shows real numbers with no pink. Hazmat is still the best experience and the one he already loved. The problem is the truck room, the chapter that matters most to him. Sierra tells the true story in his voice: the van, the call, the fix, the work order he designed, and then other mechanics using his app. But it looks like a thin vector explainer, and it states an invented 475 lb-ft. Tango looks tough but reads like a CV and a dashboard: stage tables, stack chips, the Sharp Truck freelance job and the marketplace app. It also gets facts wrong ("five years"). That is the "busy and confusing" he already turned down. Neither one would make him love it yet. Sierra is the right base.

### Front page
Scores: Design 8 · Usability 8 · Creativity 7 · Content 8 · Weighted 7.8
Blocking: no
1. [should] Contact block, "CV, one page" (`src/pages/lab/r3/index.astro:186`): the CV prints to 3 A4 pages (I checked with a print to PDF). Drop "one page" or make the CV fit one page.
2. [should] Selected work, scggroupllc.com card: it sits beside two Squirro pieces with no label. An executive will read it as freelance client work done during the Squirro years, which looks like a second job. Add "Independent project" to the credit line, or swap it for a third Squirro piece.
3. [should] Copy length: about 420 visible words between the hero and the form, against a target of about 250. The six-step method with its sub-facts and the path descriptions carry most of it. Cut the method sub-facts down to one line.
4. [should] Hover glimpse on the DK Services row (1440, scroll ≈3000): a glass hex nut with a glass wrench. It's elegant, but it looks like a perfume still life, not a winter van, so it doesn't preview his world. It also covers the row's timeline bar and hangs about 8px below the row. Use something from the van, keep it inside the row, and keep the bar visible.
5. [nit] The "Deploys stay manual" fact under gate 6 comes from the Squirro workflow, but gates 3–5 use examples from his own projects. That mixes two contexts in one list.
6. [nit] Results chart (1440, scroll 900): Q2 2024 and Q1 2025 are labelled, but the 5.1% end point has no dot or Q3 2025 label.

### Chemistry
Scores: Design 8 · Usability 6.5 · Creativity 8.5 · Content 8 · Weighted 7.6
Blocking: yes
1. [blocking] "Your turn" beat (1440×900): an ordinary scroll finishes the titration for you. The `endIo` observer (`src/lab/r3/chemistry/chemistry.js:331`) fires as soon as `.ch-end` (top 3456px) passes 88% of the viewport, which happens at scrollY ≈2664. At that point the "Add a drop" button is still on screen at y≈286. On two separate walks I arrived at 22.70/22.75 mL with "Past the endpoint" showing, without clicking anything. The one thing the visitor was supposed to do themselves was done for them. Fix: fire the fallback only once the turn section has fully left the top of the viewport, or put a real gap or a pin between the turn and the end.
2. [should] The "Sound off" pill shows a "…" glyph before the label on every route. It reads as a stuck loading state.
3. [nit] The next-experience link says "Hazardous waste, 2015–2018", but the hazmat piece itself says 2016 to 2018.

### Hazmat
Scores: Design 8.5 · Usability 8.5 · Creativity 8.5 · Content 8 · Weighted 8.5
Blocking: no
1. [should] Running time disagrees: the front-page door says "about 90 seconds" while the opener and meta description say "About a minute" (`src/pages/lab/r3/hazmat/index.astro:24,50`). Pick one.
2. [nit] Opener (1440×900): the Class 9 placard sits over the "E" of WASTE, so the first read is "WAST". Nudge the placard right or make the overlap clearly intended.
3. [nit] The placard flip works with mouse, Enter and Space, and the status text announces each step. The closing line "Today the load is a website…" is his best bridge line on the site. Keep it.

### Truck: sierra
Scores: Design 7.5 · Usability 8 · Creativity 7.5 · Content 7.5 · Weighted 7.65
Blocking: no
1. [should] Fix beat: "ten nuts, a star pattern, 475 lb-ft" and the readout "10 of 10 torqued to 475 lb-ft" (`src/pages/lab/r3/workshop/sierra/index.astro:332`, `src/lab/r3/workshop-sierra/main.js:8`). The figure isn't in his facts. Say "to spec" and have the gauge land on a "SPEC" mark.
2. [should] Software beat: "I built a work-order app to run it, in place of a JotForm setup" (`index.astro:380`). LinkedIn says the JotForm setup belonged to a fleet maintenance company, so this wording says his own van ran on JotForm. Use the brief's wording, or drop JotForm here and keep "All its operational data moved across with zero downtime."
3. [should] Look and feel (1440, scrolls 900–5400): a flat vector night with large empty dark stretches. The hero vehicle is a small pickup-style silhouette, not a fitted-out van. Snow streaks cross the body text in beat 1. It comes across as an illustration, not a place he stood.
4. [should] Torque "stripes" are drawn as yellow rays pointing out from each nut. A real torque stripe runs across the nut onto the stud. He will notice.
5. [nit] The readout is "000" in the wide face and becomes "475" in the condensed face once you start, so the glyph style jumps mid-interaction.
6. [nit] Mouse hold, Space hold and the reduced-motion "Torque all ten" all work. The pill says "About a minute" but the door says "about 90 seconds".

### Truck: tango
Scores: Design 7 · Usability 6.5 · Creativity 6.5 · Content 5.5 · Weighted 6.6
Blocking: yes
1. [blocking] Facts: "For five years in Canada…" (`index.astro:133`), but 2018 to the end of 2023 is six. Stage 03 puts "Sharp Truck & Trailer Repair (2023–2024)" under "Other mechanics ran on it" (`:566`), which suggests Sharp Truck ran on his app. It also adds the invented "rolled out to other mechanics running fleet service calls" (`:570`), and "a custom work-order web app for fleet maintenance" (`:549`) garbles the LinkedIn line.
2. [blocking] The brief says experiences are short, carry no CV data and don't retell other chapters. Tango lists the stack (React, Next.js, Prisma, MySQL, PlanetScale), retells the freelance chapter, and adds a whole marketplace beat with "319 database security assertions" and "Stripe Connect for payouts". It's about 1,300 words and labelled "About 75 seconds".
3. [should] No van, no truck, no snow on screen. The hero is a bolt, the van is four text cards, and one large image is a vernier caliper on gauge blocks (`index.astro:195–200`), which isn't a van tool. With several interactions (bay picker, torque, "Check vibration slip", "Test highway load"), mono labels and mismatched numbering ("01 / Fitted-out" next to a rail reading "02 / THE VAN"; "02 / YARD" next to "03 / DIAGNOSE"), it is the busy feel he rejected.
4. [should] At 390×844 the motion sheet stayed on the hero for about 12 seconds of wheeling before the page moved (`tango-m-sheet-01..03`). The desktop recording took 56s against about 20s for the others, and the page loads three.js (about 208 KB JS). This may partly be a headless-WebGL artefact, but it is the heaviest route.
5. [nit] The torque interaction itself works with mouse and keyboard, and "Torque it. Mark it." is a good line.

### Truck verdict
Keep **sierra** and borrow tango's material grit, not its structure. What would make him love it:
- **Make the van the hero.** Open on the rear doors of a fitted-out van at night on a shoulder: work-lamp light, frost, bins. The doors swing open as the first scroll. Right now the van shows up in beat 2 as a flat diagram.
- **Use real materials.** Swap the flat vectors for rendered or photographic steel, rubber, salt-stained paint and a 22.5" steel wheel. Draw the torque stripe across the nut onto the stud, and land the wrench on "SPEC", not 475. Use the existing sound toggle for an air hiss, the wrench click and wind.
- **Make the work order the bridge.** His Complaint / Cause / Correction card turns from paper into the app's screen in his hand. Then the same form appears in other vans, with no count. That shows "the mechanic became the developer" instead of telling it. Keep sierra's closing line, which sounds like him.
- **Keep it short and true.** One interaction, about four beats, "2018 to the end of 2023", DK Services named, and no stack, Sharp Truck or marketplace.

### Door transition and shared chrome
It works and it's grown-up. Through the chemistry door, the clicked row's glimpse grows over a warm, grainy wash before the chemistry page settles in (frame at 300ms). Escape brings you back to the same scroll position (3860 → 3860), with the row still highlighted and "Today, Switzerland" in the corner. Under reduced motion the hazmat door took 663ms and Escape returned to the row. Place stamps are present and true: "Toronto, 2009–2014", "Ontario, 2016–2018", "Canada, 2018–2023". It's more of a warm crossfade than a felt trip into the past, though. Very little changes in light or colour temperature between today and then.
1. [should] Shared chrome, all experiences: make the "past" side clearly warmer and grainier, and make the return a visible step into crisp light, within the 1.2s limit.
2. [should] `src/lab/r3/shared/experiences.ts:46–60` gives "about 90 seconds" for hazmat and trucks, but the pieces say "About a minute", "About a minute" (sierra) and "About 75 seconds" (tango). Take the length from one source.
3. [nit] "Sound off" shows a "…" glyph on every route.

### The three changes that would lift the weakest piece to 8+
Tango is the weakest. Sierra is the one to lift, so these apply to the truck room as a whole:
1. Cut it to sierra's four beats and one interaction. Remove the stack chips, the Sharp Truck stage, the marketplace beat and the "five years" line.
2. Put a real fitted-out van in winter at the centre of the opening, in a material style rather than flat vector, with the rear doors opening as the first scroll and the bins and tools lit by the work lamp.
3. Make the work order the hands-on moment and the bridge: paper turns into his app, then into other mechanics' vans. Drop the invented 475 lb-ft and the JotForm mix-up.

## Fact check
Every visible string on all eight routes was pulled with curl and an HTML-to-text pass and checked against `lab/BRIEF.md` and `lab/r3/BRIEF.md`. None of the pages use "Devood", devood.com, Zurich or another city as his home, "Head of Web", agency/startup/revenue words, "hand-coded", "60 of 60", time-saved claims or em dashes in visible copy. The exact title is right everywhere.

| # | Route | Exact text | Problem |
|---|---|---|---|
| 1 | /lab/r3/workshop/sierra/ | "Take a wheel: ten nuts, a star pattern, 475 lb-ft." and "10 of 10 torqued to 475 lb-ft, each one striped." | Invented torque figure. Not in the facts. |
| 2 | /lab/r3/workshop/sierra/ | "I built a work-order app to run it, in place of a JotForm setup." | Says his own business ran on JotForm. LinkedIn says the JotForm setup was a fleet maintenance company's. |
| 3 | /lab/r3/workshop/tango/ | "For five years in Canada I ran my own mobile truck and trailer service" | Wrong length. 2018 to the end of 2023 is six years. |
| 4 | /lab/r3/workshop/tango/ | "Other mechanics ran on it / DK Services · Sharp Truck & Trailer Repair (2023–2024)" | Puts the freelance website client under the app rollout, implying Sharp Truck used his app. |
| 5 | /lab/r3/workshop/tango/ | "rolled out to other mechanics running fleet service calls" | "fleet service calls" is invented detail. |
| 6 | /lab/r3/workshop/tango/ | "I built a custom work-order web app for fleet maintenance, replacing its JotForm setup" | Garbled from LinkedIn ("for a fleet maintenance company"). "its" has nothing to refer to. |
| 7 | /lab/r3/workshop/tango/ | "Stripe Connect for payouts" and "PostGIS for dispatch coverage" | Invented purposes. The facts give only the stack names. The beat also breaks the "no CV data / don't retell another chapter" rule. |
| 8 | /lab/r3/workshop/tango/ | Image alt "Precision steel vernier caliper jaws holding dark machined gauge blocks…" | A made-up tool scene that isn't part of a truck mechanic's van kit. |
| 9 | /lab/r3/ | "CV, one page" | The CV prints to 3 A4 pages. |
| 10 | /lab/r3/ | scggroupllc.com card with no "independent project" label, next to Squirro work | Reads as freelance client work during the Squirro years, which looks like a second job. |
| 11 | /lab/r3/chemistry/ | "Next experience: Hazardous waste, 2015–2018, about 90 seconds" | Hazmat piece says "2016 to 2018" and "About a minute". |
| 12 | /lab/r3/hazmat/ and /lab/r3/workshop/sierra/ | "About a minute" | Contradicts "about 90 seconds" on the front-page doors and next-experience links. |
| 13 | /lab/r3/workshop/tango/ | "About 75 seconds" | Contradicts "about 90 seconds" on the front-page truck door and hazmat's next link. The page holds about 1,300 words. |
| 14 | /lab/r3/ | Gate 6 "Deploys stay manual." | True, but it's the Squirro workflow fact sitting under examples from his own projects. Minor mixed context. |

Checked and correct: 0.6% → 2.4% → 5.1% (Q2 2024, Q1 2025, Q3 2025, "about eight times"); about 590 pages; 16 → 0 accessibility errors; about 20 skills and about 220 pages; 33 pages, four blocks, five weeks, 2px, 38-page prototype, 79 rounds, zero broken links; 19 demos; 11.6 MB → 0.8 MB; 707 → 1,628 tests; 217 PRs; 52 of 60 at a median 1.3 s; 319 assertions marked "code-complete, not launched"; all CV dates, titles and employers; Covanta and Aevitas wording; part-time CS "in progress"; only dictation described as on-device. The titration maths (22.70 mL × 0.100 M / 25.00 mL = 0.0908 M) is correct.

I wrote nothing in the project. Everything I made is in /tmp/claude-1000/-home-devood-code-Dawood/e4ec366e-fde0-4cbd-b32e-d5fc2cea47fe/scratchpad/jury3/dawood: screenshots in its `shots` folder, motion sheets in `motion`, and the extracted page text in `text`.

### Critical files for implementation
- /home/devood/code/Dawood/src/pages/lab/r3/workshop/sierra/index.astro
- /home/devood/code/Dawood/src/lab/r3/workshop-sierra/main.js
- /home/devood/code/Dawood/src/lab/r3/chemistry/chemistry.js
- /home/devood/code/Dawood/src/lab/r3/shared/experiences.ts
- /home/devood/code/Dawood/src/pages/lab/r3/index.astro