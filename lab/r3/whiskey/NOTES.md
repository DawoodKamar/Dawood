# whiskey, front page, pass 3

Route: `/lab/r3/front/whiskey/` (thank-you page at `/lab/r3/front/whiskey/thanks/`)
Lens: the builder. Positioning: an engineer who owns a business metric.

## Word count

**240 words in `<main>`**, against a budget of 240. There is no margin left.

Counted as the brief says: `main.innerText` split on whitespace gives 246, and the contact form's field labels account for 6. The stream's raw JSON is inside `<main>` and is counted.

## The page, in order

1. **Hero.** Name, exact title, a black tag reading "One-person web team", Switzerland. Then the claim: "I build where buyers try the product. I own the number it moves."
2. **First proof, in the hero.** The stream panel draws the conversion chart from 0.6% to 5.1% (8x), then 19 demos onto 1 tour system and 590 live pages.
3. **What moved it.** The evidence, filled in this pass. See the next section.
4. **Second proof, "Agents, gated".** About 220 pages audited weekly by the agent workflow, one square a page.
5. **The gate.** A dark band. "The AI proposes. A person applies." and the 37-minute outage story with the CI check he added.
6. **Third proof, "Shipped".** Seven small figures. At Squirro: 58 to 92 mobile performance, 16 to 0 critical accessibility errors, 33 Neo launch pages. On my own: 217 pull requests through CI, 707 to 1,628 passing tests, 52/60 phone-agent evals at a median 1.3 s a turn, 11.6 to 0.8 MB on a freelance site (design by others).
7. **Before the web.** "Shipping software other businesses use since 2018." with the work-order app line, then the three doors.
8. **Write to me.** Links and the form.

## What moved it: the evidence

Source: `lab/r3/research/squirro-wayback/EVIDENCE.md` and the "Conversion work behind the 8x" bullet in `lab/BRIEF.md`.

One time axis runs from May 2024, when he started, to December 2026. The conversion line is drawn on it (0.6% in Q2 2024, 2.4% in Q1 2025, 5.1% in Q3 2025) and seven dated changes are pinned along it. Each date is the first archive capture that shows the change.

| Pin | Evidence row |
|---|---|
| 2024-06 One goal, nav-less demo page | rows 2 and 4 |
| 2024-09 Homepage rebuilt, form in place | row 6 |
| 2025-04 Proof blocks | row 10 |
| 2025-05 Interactive tours | row 11 |
| 2025-09 Demo links 4→14 | row 13 |
| 2026-02 Two-step form | row 17 |
| 2026-12 Demo Center leads | row 22 |

Under the axis:

- A full-width bar reads "A/B tests throughout: layout, pictures, headlines, buttons, forms". Testing is shown as a practice across the whole period. No single test and no test result is claimed.
- 22 ticks for the 22 campaign bar messages, each at its capture date.
- One before and after pair: `home-2024-03.png` and `home-2026-12-live.png` (the connectors scene, not the blank one), captioned with their dates. Alt text describes what changed.

Two things to know:

- **The line stops at Q3 2025 and two pins sit after it** (the two-step form and the Demo Center). That is deliberate. The page does not claim those two moved the 0.6% to 5.1% number; it shows them as later work on the same axis.
- **The April 2024 rename is left out**, as it predates him. The "before" screenshot is March 2024, also before him, which is what makes it a fair before.

The section is tied to scroll: the line draws left to right and each pin appears as the line passes its date. With reduced motion it is all there at once.

On phones the pins become a dated list under a small chart, so the dates are no longer positioned along the line there.

To pay for this within 240 words I cut: the note above the panel, the "1 person" stat, the panel chart's axis labels and "from 0.6%", and a few caption words. The five undated lever pills and the slot are gone.

## The look: moved to a light ground

Dawood finds bold type on a light ground the easiest to read, so the page moved. Ground `#EFEFE9`, ink `#0C0D0F`, weights up to 720, rules and outlines in full ink rather than hairlines.

What keeps it from becoming uniform: the two dark blocks. The stream panel and the gate band stay dark, as screens set into a light page. Lime still means a result, now used as a highlighter behind ink text on the light ground and as text only on the dark blocks, where it has the contrast.

Contrast: body ink on ground is about 17:1, secondary text 9:1, the smallest grey 5.3:1. Lime is never used as text on the light ground.

## The rhythm fix

In pass 2, plates 2 to 6 were five identical giant rows. Now no two neighbouring sections share a shape:

- one giant plate (≈220),
- a dark band with a headline quote and a strip of 37 squares,
- a grid of small tiles in three tones (white, ink, lime), three across then four across.

On phones the seven tiles sit two across, so "Shipped" is about one and a half screens instead of six.

## The motion system

Unchanged in principle, three devices:

1. **Stream.** The hero panel draws the JSON as it arrives at 53 tokens a second.
2. **Count.** Every figure is tied to scroll: the ≈220 squares, the 37 minutes, each tile's number and its bar or squares. Scroll back and they run backwards.
3. **Width.** Headlines open from 75% to 125% on the typeface's width axis.

With reduced motion or without JavaScript, everything rests finished. Checked: nothing hidden, no unlit squares, all headlines at full width.

## Ink portrait and the portal idea

The ink portrait is still left out. It is a magenta wash, and this page has a no-pink rule. On the new light ground it would sit better than it did on the dark one, so if the rule is relaxed it could go beside the name. I did not borrow the portal idea: the page has three doors already and the brief says the others don't have to.

## Checked, in Chromium against the dev server

- No sideways scroll at 360, 390, 768, 1024, 1280, 1440, 1920.
- No console errors. Smallest text 13px.
- Reduced motion: finished state, nothing hidden.
- Door trip into `/lab/r3/workshop/` and browser Back to the same scroll position (3677 before and after).
- Form errors inline with focus on the first bad field. Thank-you page.
- Banned-word and em-dash scan: clean.

Fixed during this pass: the lime highlight covered the descenders of the line above; "A person applies." was 4px wider than a phone.

## Shared chrome: notes, no changes made

- The page now uses `chrome="light"`.
- I still re-point the shared bar's links to local hashes and override chrome fonts in my own files. "Method" in the nav goes to "Agents, gated".
- The shared layout preloads Switzer and Newsreader, which this page does not use.
- The beacon glow anchor on `/lab/r3/` still points at the old truck picture. I override it on my page only.
- `Fig.astro` now holds the tile component. The name is stale.

## Honest scores

Out of 10, against Site of the Day.

| | Score | Why |
|---|---|---|
| Messaging | 9 | Title, scope, claim and the 8x are on the first screen, and the next screen shows the dated changes behind the number. |
| Readability | 9 | Bold ink on a light ground, nothing under 13px, no grey body text. |
| Text weight | 8.5 | 240 words. Denser than pass 2 because the brief asked for more proof. |
| Art direction | 7.5 | Confident and consistent. Closer to uniform's territory than before; the dark screens and the lime are what keep it its own. |
| Motion | 7.5 | Same three devices. The gate strip counting to 37 and then getting its check is the best new beat. |
| The special moment | 8 | Now carries the first proof instead of sitting beside it. Still about three seconds. |
| Phone | 8 | The long run is gone. The claim takes six lines, which is a lot of the first screen. |
| Wow | 7 | Clearer and easier to read than pass 2, and less dramatic. I traded some spectacle for readability on purpose. |

Weakest part now: the word budget is spent to the last word, so any new line needs a cut. On phones the dated list is clear but loses the picture of pins along the line.

## Not done, not checked

- No production build, no Lighthouse run.
- Chromium only. No Safari or Firefox, no real phone, no screen reader pass.
- I did not re-check the archive captures myself; the pins rely on EVIDENCE.md.
- The token count on the panel meter is an approximation.

## Screens

In `lab/r3/whiskey/screens/`, all re-recorded for pass 3:

- `desktop-sheet-01..04.png`, `desktop.webm`, `desktop-first.png` (1440×900)
- `phone-sheet-01..05.png`, `phone.webm`, `phone-first.png` (390×844)
- `home-1440-streaming.png`, `home-1440-first.png`, `home-1440-full.png`, and the same at 390
- `evidence-1440.png`, `evidence-390.png` (the "What moved it" section, finished state)
- `gate-1440.png`, `gate-390.png`
- `door-row-open-1440.png`, `door-trip-1440.png`
- `reduced-motion-1440.png`, `form-errors-1440.png`, `thanks-1440.png`
