## Dawood

**Method note.** This session ran read-only, which bans creating files anywhere, /tmp included. So I did not create the `jury3b/dawood` scratch folder, did not open a Playwright session `j3bdawood`, and did not record my own motion sheets.

What I used instead:
- **Text:** every route on :4322, pulled with curl and an HTML-to-text pass and printed to stdout (production build, 14:09).
- **Source:** the code for each piece.
- **Studio frames:**
  - Truck room and hazmat: papa's frames in `lab/r3/papa/screens/`, 13:58–14:02.
  - Front page and chemistry: oscar's `fx1-*` frames in `lab/r3/oscar/screens/`, 11:41–11:54. `front.css` changed again at 14:09, after those frames were recorded.

I have not walked the doors, keyboard paths or reduced motion myself. Treat my usability scores as provisional. One seat with a browser should repeat the door walk.

Summary: I would send this front page to an executive. It is calm and exact: the correct title, Switzerland, his own sentence about buyers, four real numbers, two Squirro pieces and no pink. The ink-wash portrait is grey. The SCG card and the side-project facts are gone, so nothing on it reads as a second job. The site sounds like him: short sentences, plain words, and "Today the load is a website…" and "to spec, checked, and written up" are his best lines. He would love the truck room now. It has a DK Services van with beacon and ladder rack behind an 18-wheeler on a snowy shoulder at night, a fitted-out interior, a correct 10-nut star pattern, a stripe across nut and wheel, his complaint/cause/correction work order turning into his app, and the true JotForm line. All four asks are met: no pink on the front page, visible "Step inside" doors, short rooms (197, 253 and about 445 words), and the trip out and "Today, Switzerland" back.

What is left:
- The trucks row says 2018–2024, but the room says 2018–2023.
- The CV still lists the 2026 independent websites with live links, which is the same second-job worry that took the SCG card off the front page.
- A few truck-room wording and realism nits.

### Front page
Scores: Design 8 · Usability 8 · Creativity 8 · Content 8.5 · Weighted 8.1
Blocking: no
1. [should] Path, DK Services row: it reads "2018–2024", from `years: '2018–2024'` at `src/lab/r3/shared/experiences.ts:76`. The room says "2018 to the end of 2023", the stamp says "Canada, 2018–2023" and hazmat's next door says "Trucks 2018–2023". A visitor sees one date on the door and another inside. Dawood's own words are "2018 to the end of 2023", so set the row to 2018–2023. The CV's "Sep 2018 to Jan 2024" stays as it is.
2. [nit] At 1440×900 the first screen ends on the top half of the word "Results" (`fx1-front-desktop-first.png`, y≈890), which looks like an accident rather than a peek. Show one whole line, such as "0.6% to 5.1%", or end the screen clean.
3. [nit] How I work: on phones `.steps-group { display: none; }` (`front.css:603`) hides "Four gates", so steps 3–6 read as a plain list of six with nothing saying they are gates. "Mine" also sounds a little clipped for him. Show "The gates" before step 3 on phones and try "My part" for "Mine".
4. [nit] Copy is about 377 words inside `<main>`, chart labels included, against about 300. It is fine for an executive, and the four proof captions are where any trimming should happen.

### Chemistry
Scores: Design 8.5 · Usability 8 · Creativity 8.5 · Content 7.5 · Weighted 8.3
Blocking: no
1. [should] Content: this is the room that says least about him. It is a good titration, but the only personal line is the close. The opening could carry one true line from the degree, such as "Four years of lab work taught me to stop at the endpoint", without inventing anecdotes.
2. [nit] The auto-finish fix is in the code: the `gone()` guard at `chemistry.js:347` waits until the button is above the screen. I haven't seen it run myself.
3. [nit] The stamp "Toronto, 2009–2014" is the university's city, not where he lives, so it is fine under the no-city rule.

### Hazmat
Scores: Design 8.5 · Usability 8.5 · Creativity 8.5 · Content 8.5 · Weighted 8.5
Blocking: no
1. [should] Phone, placard beat (`hazmat-phone-still-02-placard.png`): before the visitor does anything, Class 3 already shows as the selected black button, with "No match". It reads as if the visitor already chose wrong. Show the last load's placard without marking a button as chosen until a press.
2. [nit] The "Esc" chip in the Back pill is faint on orange (`hazmat-still-01-open.png`). If the shared `--ink-2` (#4F5561) applies there, it measures about 2.7:1 on #FF6A00. Use black, as the label does.
3. [nit] The close, "Today the load is a website…", is still the best bridge line on the site. Keep it.

### Truck room
Scores: Design 8 · Usability 8 · Creativity 8.5 · Content 8.5 · Weighted 8.2
Blocking: no
1. [should] Work order beat (`workshop-still-09/10/11`): the rows are labels pretending to be values: "What the driver told me / What I found / What I did, to spec", and "As reported / As found / To spec" in the other vans. A mechanic sees a blank template, not a job he closed. Keep the values generic, but add the fields a real work order carries: Unit, Odometer, Parts, Labour, Signature. Fill them with neutral marks such as "Unit ____", a time in and out, and a signature scrawl. That makes it his form without inventing a repair.
2. [should] "All its operational data moved across with zero downtime" follows "my business and a fleet maintenance company", so "its" has no single owner. The CV already says "their". Use "All the operational data moved across with zero downtime."
3. [should] "The van was my own business, DK Services, and it was the whole shop." A van is not a business. Use "DK Services was my own business, and the van was the whole shop."
4. [should] The other-vans row shows exactly three vans in blue, red and grey (`workshop-still-11-other-vans.png`). That reads as a count of three. Run the row off the right edge, as papa suggests, so the number stays open.
5. [nit] Diagnosis plate (`workshop-still-06-diagnosis.png`): the slack adjuster carries a round magnifier-like glyph, and the icicles hang like a comb of identical teeth. Both pull it toward cartoon. Drop the glyph and vary the ice.
6. [nit] The text says "pulled until the wrench clicks", but the tool drawn is a plain bar. A click-type torque wrench, with a visible handle scale or lock collar, would match the line.

### Door transition and shared chrome
1. [should] CV, Independent projects: it lists scggroupllc.com, skygroupofcompanies.ca and musubirestaurant.com with live links. It includes "from an outside designer's Figma" and "live four weeks after the brief", next to a "built and run" multi-tenant platform with an AI receptionist for table bookings. For a reader that is restaurant and company client work during the Squirro years, the exact concern that removed the SCG card. Keep the personal tools: dictation, marathon app and Mac tools. Hold the three 2026 sites and the platform off the CV until Dawood clears the contract question, or let him decide explicitly.
2. [nit] From the code, the mechanism matches the fix list: 480ms grow, a sepia and grain push, a reversed 560ms shrink, a daylight flash, "Today, Switzerland", focus back to the door, and the return trip on `traverse` (`chrome.js:290–380`). Oscar's `fx-trip-sheet.png` shows the flask growing warm and returning with "Today, Switzerland". This predates the van glimpse, so check the hazmat and truck doors live.
3. [nit] Production now serves papa's van glimpse on the front page and on hazmat's next door. The beacon overlay is re-anchored at `50% 20%` (`front.css:386–395`), which matches the dome in `public/lab/r3/workshop/glimpse.webp`. Papa's hazmat close still showed tango's nut only because of the stale dev server.

### What still stands between each piece under 8.0 and an 8
No piece is under 8.0 from this seat. The pieces closest to the line, and what would hold them:
- **Front page (8.1):** the 2018–2023 row fix, and a clean first-screen edge.
- **Truck room (8.2):** a work order that looks filled rather than templated, the "its/their" and "van was my business" wording, and an open-ended row of vans.
- **Chemistry, content (7.5 within an 8.3):** one true personal line at the opening.

## Fact check

I checked all seven routes (front page, chemistry, hazmat, workshop, CV, thoughts, thanks) against `lab/BRIEF.md` and `lab/r3/BRIEF.md`. The full HTML has no "Devood" or devood.com, no Zurich or other home city, no "Head of Web", no agency/startup/revenue/pricing words, no "hand-coded", no "60 of 60", no time-saved claims, no banned words and no em dashes. The exact title is right everywhere.

| # | Route | Exact text | Problem |
|---|---|---|---|
| 1 | /lab/r3/ | "2018–2024 / DK Services, my own business" | The room, its stamp and hazmat's next door all say 2018–2023, and Dawood says "2018 to the end of 2023". It is defensible from LinkedIn's Jan 2024, but inconsistent. |
| 2 | /lab/r3/workshop/ | "All its operational data moved across with zero downtime." | Unclear after two JotForm setups. The CV's "their" is right. |
| 3 | /lab/r3/workshop/ | "The van was my own business, DK Services" | The business was DK Services, not the van. |
| 4 | /lab/r3/workshop/ | Three drawn vans under "open in other mechanics' vans" | Implies a count. The brief says give none. |
| 5 | /lab/r3/cv/ | "Three websites launched in 2026" with live links; "from an outside designer's Figma"; "live four weeks after the brief"; "Built and run… an AI voice receptionist for table bookings" | Reads like client work and a second job during his Squirro years. Same reason the SCG card left the front page. |

Checked and correct:
- **Results:** 0.6% → 2.4% → 5.1% (Q2 2024, Q1 2025, Q3 2025, "about eight times"); about 590 pages; 16 → 0 accessibility errors; about 20 skills and a weekly audit of about 220 pages.
- **Neo and Demo Center:** 33 pages, four blocks, five weeks, 2px, 38-page prototype, 79 rounds, zero broken links; 19 demos.
- **CV:** all dates, titles and employers; the JotForm wording on the CV and in the room (both setups, zero downtime); "Wrote the web go-to-market strategy for the Neo launch"; 52 of 60 at a median 1.3 s; "Code-complete, not launched"; only dictation called on-device; CS "part-time, in progress".
- **Rooms:** Aevitas "two years" and 2016 to 2018; Covanta "emissions data"; chemistry 0.100 × 22.70 / 25.00 = 0.0908 M.
- **Stamps:** "Toronto", "Ontario" and "Canada" are places of past work, not his home.

### Lines for Dawood to confirm (papa NOTES.md)

| Line | Safe? |
|---|---|
| "Ten nuts, a star pattern, each one pulled until the wrench clicks." | Safe. Ten-stud wheels and a star pattern are standard on North American Class 8 trucks, and the on-screen order matches the 1-6-3-8 sequence. Only question: did he finish with a click wrench or torque sticks on an impact gun? If sticks, change "clicks" to "to spec". |
| Paint stripe across the nut onto the wheel | Confirm. It is common practice but not universal, since some shops use plastic indicators. The copy states it as his habit, so it needs his yes. |
| Work-order rows ("What the driver told me", "As reported / As found / To spec") | Safe, nothing invented, but they read as a template (see Truck room finding 1). Complaint/cause/correction is the industry standard, so that line is safe too. |
| "Highway shoulder" in the Where row | Safe. He said "service calls in yards and on highways". |
| Hazmat Class 3, 8 and 9 | Safe. Real classes used as examples, with no specific load claimed. |
| Three manifest signatures (site, carrier, receiver) | Safe. That is how Ontario waste manifests are structured (generator, carrier, receiver). |

Lines I would add to his list: the three vans (count); "every job ended on a work order"; "Truck and trailer mechanic, licensed" (safe, from his brief).

### Critical Files for Implementation
- /home/devood/code/Dawood/src/lab/r3/shared/experiences.ts
- /home/devood/code/Dawood/src/pages/lab/r3/workshop/index.astro
- /home/devood/code/Dawood/src/pages/lab/r3/cv/index.astro
- /home/devood/code/Dawood/src/lab/r3/front/front.css
- /home/devood/code/Dawood/src/lab/r3/hazmat/styles.css