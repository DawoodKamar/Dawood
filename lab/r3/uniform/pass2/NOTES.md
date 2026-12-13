# uniform: "The system" (pass 2)

Route: `/lab/r3/front/uniform/`

Files:
- `src/pages/lab/r3/front/uniform/index.astro`
- `src/lab/r3/front-uniform/`: `data.ts`, `uniform.css`, `uniform.js`, `Fig.astro`, `ContactForm.astro`
- `public/lab/r3/front-uniform/`:
  - `fonts/fragment-mono-latin.woff2`;
  - `face.webp`, a plain crop of `public/portrait.webp` with the face unchanged;
  - `ink.webp`, the lima ink portrait (`public/lab/r2/lima/gen/portrait-ink.webp`) redrawn in ink black on white. Only the levels and colour changed: the wine wash became ink, so there's no pink. The drawing and the face are untouched.
- Pass 1 is kept in `pass1/` as `.txt` copies.

## Pass 2 in one line

Pass 1 put the system in one widget. In pass 2 the system is the whole middle of the page, and its words are cut from 525 to 212.

## The idea

The middle of the page is one white band. Three real projects run down it as three lanes:
- the multi-tenant platform;
- the French AI phone agent;
- the Squirro Neo launch.

It crosses five bands, one per step: **Spec, Agents, Gates, Person, Shipped.** Each band's word is set huge, at 11.5vw, and sticks at the left while its band is on screen.

Each lane is a stream of square units, one per real thing:
- 217 pull requests;
- 60 evaluation calls, then 10 live calls;
- 33 pages.

How a unit moves:
- It keeps its distance from the unit ahead.
- It waits at any band that hasn't opened yet, so a queue forms.
- Scrolling opens each band, so **the reader releases the work, one step at a time**.

What a unit looks like at each step:
- an outline while it is an AI proposal;
- grey once the gates pass it;
- highlighter yellow once a person applies it;
- ink when it lands in its grid.

What the bands do:
- **Checks tick** as the first unit crosses them. The test counter runs 707 → 1,628, and the critical accessibility errors count down 16 → 0.
- **The eval grid** fills with 52 passes and 8 hollow units marked ×. Then 10 live calls go through.
- **The Shipped grids** count only the units that have landed.

**The person.** The Person band holds the only hand-made picture on the page. It is Dawood's ink portrait on a block of the highlighter yellow, the one colour that means "a person decided". That's why the ink portrait fits here and nowhere else: it is the human step in a page of machine units.

**The motion system** has two moves, and they run the length of the page:
1. **The gate wipe.** Display type is revealed left to right behind a 2px ink line, as if a check just passed over it. This covers:
   - the hero claim (four spans, staggered);
   - the conversion figure;
   - the band words;
   - "Also shipped", "Path" and "Write to me.";
   - the highlighter marks, and the yellow block and the ink under it.

   Each band word waits as an outline, which is the same state as an unworked unit, and the wipe fills it.
2. **Rails and units.** The rails fill in ink behind the work: the lanes, the "Also shipped" rails and the Path bars. The units are squares everywhere, including the points on the hero sparkline.

Nothing else moves, apart from the door rooms' own signatures. Those are unchanged from `/lab/r3/`.

**Colour.** There's ink on cool daylight `#F3F4F5`, and the system band is white. One yellow, `#FFE14A`, marks a person's decision and nothing else. No pink anywhere.

## Type

**Switzer** carries every word, with two display sizes and nothing between them and the text:
- d1: 700 weight, 11.5vw, -0.065em, for the band words;
- d2: 700 weight, 6vw, -0.052em, for the claim and the section heads.

**Fragment Mono** is used only for data: counts, gates, figures and years.

## Word count: 212

Method: `document.querySelector('main').innerText` split on whitespace, measured at 1440 and at 390. The form's field labels (5 words) and errors are excluded. With the labels counted, the total is 217, still under 220. The honeypot is `display:none`, so it isn't counted at all.

| Section | Words |
|---|---|
| Hero (claim, figure, caption) | 17 |
| System (screen-reader h2, lane names, 5 bands) | 129 |
| Also shipped | 34 |
| Path (5 rows, 3 "Step inside") | 24 |
| Contact (heading, 3 links, button) | 8 |

What was cut to get there:
- the bio paragraph and the stage definitions;
- every row description on the Path, and its axis labels;
- the contact note and the form note;
- "(opens in a new tab)".

The door's room name and length moved into its `aria-label`, which starts with the visible "Step inside".

## What's in

**Squirro**
- conversion 0.6% → 5.1%;
- the Neo run: 38-page prototype, 79 review rounds, about 20 agent skills, staged, audited, within 2px, critical accessibility errors 16 → 0, deploys stay manual, 33 pages, zero broken links;
- answer-engine visibility 8.2% → 10.8%;
- 19 demos on one tour system.

**Side projects and freelance**
- the platform run: Next.js 16, Postgres, EU hosting, 217 PRs in ten weeks, the five CI checks, tests 707 → 1,628, "I approve what ships.";
- the phone agent run: says it's an AI, reads the booking back, 52 of 60 at a median 1.3 s, staff approve by text, 10 real calls;
- the freelance homepage, 11.6 → 0.8 MB;
- the 35B model at ~53 tok/s.

**Unchanged**
- the Path doors (same markup, signatures and return behaviour as `/lab/r3/`);
- the CV link;
- the Netlify form.

## What's out (all still on the CV)

- the AI chat renderer;
- the Demo Center's AI skill;
- the marketplace app;
- the marathon app;
- the Mac tools;
- the other freelance sites;
- the backups;
- the role descriptions on the Path.

## Shared chrome this direction would need

This is unchanged from pass 1:
- The page hides `.r3-bar`, `.r3-menu` and `.r3-panel` and brings its own header and nav.
- If uniform wins, the shared nav becomes these anchors.
- The phone panel would move off Newsreader.
- Fragment Mono would move into `shared/fonts`.

The pills already follow the white band through `--scrim`.

## Checks run (dev server)

- **Console:** no page errors at 1440×900 or 390×844 across full scrolls. The only warning is Astro's own view-transition notice under reduced motion.
- **Door trip:** the hazmat row's hover tint, grain and leaf all work. The door grows into the room. Escape returns to this page with focus on the door ("Step inside: Hazardous waste, about a minute").
- **Form:**
  - The contract is exact: POST, action `/lab/r3/thanks/`, `data-netlify="true"`, `netlify-honeypot="bot-field"`, and the fields `form-name, bot-field, name, email, message`.
  - Inline errors appear and focus moves to `cf-name`.
- **Contrast:**
  - Body text uses `--ink`/`--ink-2`, at 7.4 to 8.1:1.
  - `--ink-3` is 6.0:1 on white and is used at 13px and up.
  - A counter that hasn't started shows its true total in `--ink-3` (AA), never a false zero.
  - Ink on the yellow is 13.6:1.
- **Text sizes:** 13px and up on both desktop and phones.
- **Reduced motion:** every band is open and filled, every unit has landed, every counter is final. There are no wipes, and "Run again" is hidden.
- **Frame budget:**
  - One canvas the size of the screen (`position: sticky`) draws only what's on screen.
  - Device pixel ratio is capped at 2.
  - The loop stops when nothing moves.
  - It pauses while the band is off screen; an IntersectionObserver tracks that.
  - Units off screen move 10× faster, so the work keeps up with the reader.
- **Below 1100px nothing sticks.** The band words and lane names scroll normally, and below 768px nothing is pinned. On phones the rails pass behind each band's head, like work going through a gate.
- **Banned-word and em-dash scan:** clean in the page, the data, the CV and this file.

## Motion sheets (`screens/`)

- `u2-desktop-sheet-01..` (1440×900) and `u2-phone-sheet-01..` (390×844) were re-recorded after the speed tuning.
- `final-1440-first.png` is the first screen at rest.
- What the first recording taught:
  - At a quick, even scroll, the Shipped grids were still filling as the reader left.
  - Fixes: bands now open at 80% of the screen instead of 62%; lanes run about 35% faster; units off screen hurry 10× instead of 6×; the portrait and "Also shipped" reveals start sooner.

## Honest scores

| Seat | Score | Why |
|---|---|---|
| Big-tech hiring manager | 8.5 | In the first screen: who, the title, "I build with AI agents and grow products." and one growth number. Then the method is shown working on three real projects: evals, CI checks, a person in the loop, and real counts landing. Fewer side projects than pass 1, so a little less range. |
| Awwwards, design | 8 | A real type system: two display sizes, outline words that fill, and one colour with one meaning. The yellow ink portrait is a true art-directed moment. The lower third (Also shipped, Path, Contact) is quieter than the middle. |
| Awwwards, creativity | 8 | The page is the pipeline, and scrolling releases the work through its gates. That idea belongs to him and to no template. There's no WebGL; the spectacle is in the system, not in effects. |
| Awwwards, usability | 8.5 | Fast and accessible, with no false numbers. The system is long (five bands), and a very fast scroller can outrun the units. "Run again" and the off-screen hurry soften that. |
| Awwwards, content | 9 | 212 words, and every number is real. Each sentence does one job. |

Honest overall: about **8.5 for the hiring manager and 8 for an Awwwards juror**. This is Honorable Mention territory. For Site of the Day it would need the lower third to carry the same idea: for example the Path drawn as one more lane that the units leave behind, and a contact form that "ships" a unit when it is sent.
