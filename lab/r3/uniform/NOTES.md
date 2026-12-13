# uniform: "The system" (pass 3)

Route: `/lab/r3/front/uniform/`

Files:
- `src/pages/lab/r3/front/uniform/index.astro`
- `src/lab/r3/front-uniform/`: `data.ts` (every fact and number on the page), `uniform.css`, `uniform.js`, `Fig.astro`, `ContactForm.astro`
- `public/lab/r3/front-uniform/`: `fonts/fragment-mono-latin.woff2`, `face.webp`, `ink.webp` (unchanged from pass 2), and `wb-demo-2024-03.webp` and `wb-demo-2026-12.webp` (640×400 copies of the Wayback and live demo-page screenshots)
- Earlier passes are kept as `.txt` copies in `pass1/` and `pass2/`.

## Pass 3 in one line

The look and the band system are the same. The messaging is rebuilt around one idea: an engineer who owns a business metric. The lower third now runs as two more bands of the same system.

## Messaging, top to bottom

1. **Kicker:** "Website & Product-Led Growth Lead at Squirro. One-person web team." This is the exact title. The header carries only the name and Switzerland.
2. **Claim (builder verb first):** "I build where buyers find and try the product, and own the number it moves."
3. **First proof, right under it:** a giant **0.6% → 5.1%**, labelled "squirro.com conversion".
4. **The work behind the 8x** (filled from the Wayback evidence on 11 Dec). It is one strip across the hero:
   - **Left:** the demo page in March 2024, before he started. It has the full nav, two competing calls to action and a long pitch.
   - **Middle:** the conversion line on a true time axis, with readings at 0.6%, 2.4% and 5.1%. Three of his changes are pinned on the line by date, each with a dotted stem down to the axis:
     - **2024-06** One conversion goal (evidence rows 2, 3, 4: the no-nav demo page with the form above the fold; Pricing and the free trial removed);
     - **2024-09** Homepage demo form (row 6: the demo form opens in place, so visitors stay on the homepage);
     - **2025-03** Proof and product tours (rows 9, 10, 11: a proof-led headline, analysts and customers, then the first interactive tour).
   - **Under it:** "A/B testing throughout", with a row of small squares running the whole length. Testing is shown as a practice, as Dawood asked: not one test, and no test result claimed.
   - **Right:** the demo page today. It has no nav, and step 1 of 2 asks only for an email. That carries the two-step-form lever without words: the archive first shows two steps in Feb 2026, after the 5.1% reading, so it isn't pinned on the curve.

   The April 2024 rename is left out (it predates him). Only Wayback-dated changes he confirmed are pinned. The 19-demo Demo Center fact and the campaign bar didn't fit the word budget; both are still in BRIEF and on the CV.
5. **Second proof: the system.** Three real projects run as lanes down five bands (Spec, Agents, Gates, Person, Shipped), the same as pass 2.
   - "I manage AI agents the way I would manage a team" is gone. The Agents band now reads "Agents write PRs, answer calls, build pages."
   - Under "The AI proposes. A person applies." sits the gate story: "After a 37-minute outage I added the check that would have caught it: every page opens." The story has a small yellow square. The same check, "every page opens", carries the same yellow on the Gates band, because a person added that gate.
6. **Third proof: shipping discipline.**
   - The Gates band shows tests 707 → 1,628 and critical a11y errors 16 → 0.
   - The Shipped band counts 217 PRs, 10 real calls, and 33 pages in five weeks with zero broken links.
   - The Neo lane is framed as launch engineering: "Launch engineering: 38-page prototype, 79 review rounds."
   - Under the word "Shipped", on the same rail as the levers: **58 → 92** (Squirro blog, mobile performance) and **11.6 → 0.8 MB** (freelance homepage, first visit).
7. **Path:** a band with a lane. The line under the word is "Shipping software other businesses use since 2018."
   - The lane fills with the reader. It is grey through chemistry and hazardous waste, and turns ink at 2018, the first shipped software.
   - One unit rides the head of the fill. It shows as an outline before 2018 and as ink after.
   - The truck-mechanic row reads "First shipped software: a work-order app other mechanics and a fleet company used."
   - The three doors are unchanged.
8. **Contact:** the last band. It has the word "Contact", "Write to me.", LinkedIn, CV and Thoughts. The form sits in the band's lane.

Removed: the 8.2% → 10.8% AI-visibility gain and the separate "Also shipped" section. Its two numbers now sit in the Shipped band.

## How the trail moves

- The line wipes in from the left over 1 s.
- Each reading and pin lands as the line reaches its date, and its stem drops to the axis.
- The A/B row fills along with the line.
- The "before" page wipes in first and "Today" wipes in last, when the line arrives.

The whole hero settles in about 1.4 s and nothing in it waits on scroll. Below 1100px the two pages sit side by side above the line, and the pins become a numbered list; the numbers sit under the axis so they never cover a reading. Under reduced motion it is all static.

## The lower third, now part of the system

In pass 2 the lower third was three quiet sections on the grey ground. In pass 3 everything from the system down is one white field, so Path and Contact are bands like Spec and Shipped:
- the word is huge and sticky, starting as an outline that the gate wipe fills;
- a line sits under the word;
- a lane on the right carries the nodes.

The rail-with-nodes element is shared across the page:
- in the hero the time axis and the A/B row are the same rail with nodes;
- in the Shipped band it carries the also-shipped numbers;
- on the Path it is the lane itself;
- in Contact it holds the form.

So every proof sits on the same kind of rail.

## Type and colour (unchanged rules)

**Type**
- Switzer: d1 is 11.5vw for the band words; d2 is 5.3vw for the claim.
- The hero figure is now bold Switzer at 10.4vw. In mono, the fixed-width "." and the slashed zero made "0.6%" fall apart at that size.
- Fragment Mono is for the system's data only.

**Colour**
- Ink on `#F3F4F5`, and white from the system down.
- One yellow, `#FFE14A`, means a person's decision:
  - the Person band;
  - the gate story;
  - the gate he added;
  - the portrait block.
- No pink.

## Word count: 239 (limit 240)

Method (same as pass 2): `main.innerText` split on whitespace, at 1440 and at 390. The visible form labels (5 words) are excluded. The honeypot is `display:none`, so it isn't in `innerText`.

| Section | Words |
|---|---|
| Hero (kicker 10, claim 15, figure 3, label 2, page labels 4, readings 3, three dated pins 13, A/B 3) | 53 |
| System (lane names, 5 bands, story, Run again, also-shipped) | 136 |
| Path (line, 5 rows, work-order line, 3 "Step inside") | 41 |
| Contact (word, line, 3 links, button) | 9 |

To make room for the evidence: the lever labels and "What moved it:" went, the figure caption shrank to "squirro.com conversion", and "first visit" left the freelance figure.

## Checks run (dev server)

- **Console:** no page errors at 1440×900 or 390×844.
- **Door trip:**
  - Clicking hazmat leads into the room.
  - Escape returns to this page with focus on "Step inside: Hazardous waste, about a minute".
  - One run lost focus because a lab-wide dev reload landed mid-trip. The rerun was clean.
- **Form:**
  - The contract is exact: POST, `/lab/r3/thanks/`, `data-netlify="true"`, `netlify-honeypot="bot-field"`, and the fields `form-name, bot-field, name, email, message`.
  - Inline errors appear and focus moves to `cf-name`.
- **Text sizes:** 13px minimum at both widths, and AA contrast as in pass 2.
- **Reduced motion:**
  - All 7 bands are open and the counters are final: 707 → 1,628, 52, 16 → 0, 217, 10, 33.
  - The Path lane is full: grey nodes before 2018, ink from 2018.
  - "Run again" is hidden.
- **Layout below 1100px:** nothing sticks, and the rail lists stand up as vertical lanes. Below 768px nothing is pinned.
- **Frame budget:** as in pass 2. The Path lane is a single scroll-linked custom property that only updates when it changes.
- **Banned-word and em-dash scan:** clean in the page, the data, the styles, the script and this file.
- **Evidence screenshots (11 Dec):** `p3e-first-1440.png`, `p3e-first-390.png`, `p3e-evidence-1440.png`, `p3e-evidence-390.png`. Console clean. Under reduced motion every pin, reading and page is visible.

## Motion sheets (`screens/`)

- `u3-desktop-sheet-01..05` at 1440×900 and `u3-phone-sheet-01..05` at 390×844, plus the `.webm` files and `u3-*-first.png`.
- Stills: `p3-*` (desktop) and `p3m-*` (phone).
- What the sheets showed:
  - The hero settles in about 1.2 s.
  - The flow behaves as in pass 2.
  - The Path lane fills grey, then ink, with the reader. Phone rows tint as they cross the middle of the screen.
- One fix came out of the first desktop recording. The door windows opened as empty frames for about 2 s while their lazy images loaded. They now start loading when the Person band opens, two bands early, and the re-recorded desktop sheet shows them arriving with their pictures. No dev reloads landed during either recording.

## Honest scores

| Seat | Score | Why |
|---|---|---|
| Big-tech hiring manager | 9.5 | The first screen now carries the whole case: the exact title and "one-person web team", a builder claim tied to a metric, 0.6% → 5.1%, and the dated changes behind it on the curve. A/B testing is shown as a practice, and the demo page before and today makes the work visible. Then come the method on three real projects, the outage gate story, shipping discipline and a dated slope since 2018. |
| Awwwards, design | 8 | The page is coherent from top to bottom, and the trail gives the hero a real information-design moment. The lower third is the same system as the middle. The Path's left column is quiet for a long stretch. |
| Awwwards, creativity | 8 | The page is still the pipeline. The curve with pins and the two pages at either end is good evidence design, but not new as a form. There's still no WebGL. |
| Awwwards, usability | 8.5 | Fast and accessible: 13px text and up, AA contrast, no false numbers. The doors work as on `/lab/r3/` and nothing is pinned on phones. The page is long. |
| Awwwards, content | 9 | 239 words, every number real, every pin dated by an archive capture. There is no headroom left. |

Honest overall: **about 9.5 for the hiring manager and 8 for an Awwwards juror.**

## The CV

Unchanged. The 8.2% → 10.8% gain stays there, as decided on 11 Dec.
