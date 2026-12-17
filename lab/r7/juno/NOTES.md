# juno, round 7

Three hybrid versions. Each has a calm first screen with one moment of its own, and a page underneath that shows more: the site at its real size, a tour you switch on, lines that open, and a night side with pictures.

| Version | Route | Idea in one line |
| --- | --- | --- |
| v1 | `/lab/r7/juno/v1/` | Day and night under tonight's real moon |
| v2 | `/lab/r7/juno/v2/` | Eight questions a visitor would ask, each answered in a line that opens |
| v3 | `/lab/r7/juno/v3/` | One of 590: the homepage shrinks into one mark among every live page |

Registered as `r7-juno-v1` to `r7-juno-v3`, round "Round 7 (Fable)". Thanks pages are at `/v1/thanks/`, `/v2/thanks/` and `/v3/thanks/`.

## What I took from the feedback

**Dawood, on round 6.** He liked that v2's lines could be opened ("lighter, skimmable, with a kind of Easter egg to expand") and that v3 had a tour, but the tour hid everything else. He found v1 too plain and wanted a hybrid, with kite's v1 first screen and v3 night mode as the favourites.

**The jury.** Four or five opening lines, one or two sentences each, quiet at rest, no "open all", and no empty tinted block before the words arrive. A tour that is opt-in, limited to one capture, dims the page to 60% at most and keeps its caption clear of what it explains. A first screen with more presence and one signature moment. The craft floors in section 9.

**What I did with it.**

- Lines: five work lines and four night lines per page, one paragraph each. A small plus is the only mark at rest. The tint sits on the words themselves, so nothing tinted appears before the text does. There is no "open all".
- Tour: off until you press "Tour this page in 4 stops". It stays inside the one Neo capture, the caption sits beside it (below it on a phone), the rest of the page drops to 60% opacity and stays readable, and "End the tour" is in the caption at every stop. The last stop hands focus to the name field of the form, which the jury liked in round 6.
- First screens: his face is on all three. Each has one moment: the Arabic name written in as the moon comes up (v1), the "about 590 live pages" detail typed into the headline (v2), the homepage shrinking into the field of pages (v3).
- Scale: "about 590 live pages" is in the first screen of all three. The field of 590 marks is counted, one mark per page. Neo is shown as the relaunch that reaches every page by 2027; "33 pages" only appears as the count of what has gone live so far.
- Night side with pictures: real captures of the Musubi, SCG and Sky sites, 60 dots for the phone agent's test calls (52 filled), 217 stars for the platform's 217 pull requests, and a two-bar chart of the transcriber's accuracy by room.
- Type tracking is -0.01em or 0 everywhere. Tap targets are 44px. Nothing is keyboard-only.

## The versions

### v1: day and night under tonight's moon

White page, Alexandria in Latin and Arabic, navy ink. The ink portrait and his name sit under a pale morning sky. Beside the portrait is a round window with the moon in it.

- The moon is a real photograph of tonight's phase, picked from 16 NASA frames by date. On 14 December 2026 it is a waxing crescent.
- Tapping the moon opens the night side from the moon's centre outwards. The night side has its own first screen (the free moon, the stars, his name in both scripts) and its own content: three site captures, then four lines for agents, the platform, the Mac tools and personal projects.
- Day side: the field of 590 pages, the Neo tour, five lines of delivered work, then a dark strip that leads to the night side.
- Writing, the "before the web" line and the form are on both sides.

### v2: questions

White page, Bricolage Grotesque, green accent. The headline says "Hi, I'm Dawood. I run the web at Squirro" and then ", about 590 live pages." is typed in letter by letter, already tinted green, the way an approved edit lands. Each section heading is a question a visitor would ask ("How big is 'the web at Squirro'?", "How does one person run all that?"), and the answer is a picture or a line that opens. The night side is a dark band in the page with the same moon, stars and captures.

### v3: one of 590

White page, Syne headings (the face his current site uses) with Hanken Grotesk text, cobalt accent. The first screen shows a real capture of the squirro.com homepage with the sentence "This is one page of squirro.com: the homepage." After a second and a half the capture shrinks until it is the first mark in a field of 590, and the sentence changes to "It is one of about 590 live pages. I run all of them." The pages relaunched so far then light up. The rest of the page follows v2's order without the questions.

## Easter eggs and how to find them

| Egg | Where | How |
| --- | --- | --- |
| Night side | v1 | Tap the moon by the portrait, or "See the night side" lower down. `?side=night` opens it directly. |
| Tonight's moon | all three | The moon photo and the phase name under it change with the date. |
| 217 stars | all three | The night sky has exactly 217 stars. The platform line says so when opened. |
| Evening note | v1 | Between 19:00 and 06:00 Swiss time, the first screen adds "I am probably on the night side." |
| His name in Arabic | v2 | Tap "Dawood Kamar" in the top corner. Tap again to switch back. v1 shows it in the first screen and footer. |
| Light up the site | all three | Four buttons under the field: relaunched so far, by 2027, audited every week, rewritten for AI answers. |
| Tour | all three | "Tour this page in 4 stops" beside the Neo capture. Arrow keys and Escape work once it is on. |
| Lines that open | all three | Any line with a plus. |
| Replay | v3 | "Play that again" under the field. |
| Versions archive | all three | The last line of the footer. |
| Console | all three | One line for anyone who opens the developer console. |

## Against kite v1 and kite v3 (round 6)

This is my own reading of side-by-side captures. Dawood and the jury decide.

- **kite v1** has a stronger single gesture in its first screen (the pen signature). Mine are quieter there, though none is empty: each has the portrait, the title, a dated line and one moment. Below the first screen kite v1 has two sentences. Mine have the field, the tour, the lines and the night side.
- **kite v3's night mode** is a text page on a navy lake video. v1's night side has tonight's real moon, a reason for it (his name), real captures, and counted artefacts. It also keeps his title on screen, where kite's night first screen had the name and one label.
- The other two studios also built moon and night ideas this round (kite v1 and lark v1 in the registry). I have not compared against their round 7 pages.

## Checks I ran

All on the dev server at `http://127.0.0.1:4321`, in headless Chromium. I could not run a production build or use a real phone.

| Check | Result |
| --- | --- |
| Horizontal overflow at 360, 390, 768, 1024, 1440, 1920 | None on v1 day, v1 night, v2, v3 or the three thanks pages |
| Smallest text | 13px (the "Draft" tag). Body text is 17px on a phone |
| Tap targets on a phone | All buttons and standalone links are at least 44px |
| Console errors | None on any page |
| Contrast | Every text colour is AA. Lowest: muted text on v1's sky, 5.5:1. Night text is 9.7:1 or better |
| Every egg by touch (390×844, touch emulation) | Lines open and close, field buttons, tour start, end and all four stops with the handoff to the form, moon flip both ways from all three buttons, name switch, replay: all pass |
| Every egg by keyboard (1440×900, Enter and Space, arrows and Escape in the tour) | Same list: all pass |
| Tab order | 28 to 38 stops per page, all with a visible focus ring, none off screen |
| Reduced motion | Nothing is hidden by a missing animation. v3 opens in its settled state. The night flip is instant |
| No JavaScript | All three render complete pages with every line open. v1 shows the night side as a dark band after the day side |
| Motion on a phone throttled 4x | No frame over 34ms in line opens, tour steps, the night flip or scrolling. Lighting all 590 marks has one or two frames of 50 to 67ms. Page load has two to six long frames in the dev build |
| Banned words, dashes, caps, monospace | None found in my source |

What I fixed along the way: two thanks pages imported the wrong stylesheet and returned 500; three links were under 44px; v3's buttons faded in late under reduced motion; v1 had no night side and a dead clock without JavaScript; v3's caption described a capture that was not there without JavaScript; a tap could switch the field off in the same moment it lit itself.

## What is not done, or that I would still change

- **Not tested in Safari or Firefox.** The night flip uses the View Transitions API and falls back to an instant swap. The tour dimming and v3's caption swap use `:has()`.
- **Not tested on the production build.** Posts are drafts, so the writing rows are listed and labelled but only link in dev, as in round 6.
- **No real captures of the Mac tools or the platform exist in the repo.** I used a chart of the transcriber's accuracy and the 217 stars instead. A screen recording of the dictation tool would be better than either.
- **"قمر means moon" is not on the fact sheet.** It is what the word means in Arabic, and v1's whole idea rests on it. If he would rather not make that link, the sentence is one line in `src/lab/r7/juno/content.ts` (`NIGHT_INTRO`), though v1 would then need a different reason for its moon.
- **Tonight's moon is a thin crescent,** so the day window in v1 is mostly dark. It will look fuller in a week. That is honest but uneven.
- **v1's desktop first screen** leaves about 180px of white under the text on a 900px-tall window.
- **Which test calls failed is not recorded,** so the eight hollow dots are spread evenly and their positions mean nothing. The component says so in a comment.
- The official captures show the dev toolbar at the bottom edge. That comes from the capture tool.

## Files

- Pages: `src/pages/lab/r7/juno/v1|v2|v3/index.astro` and `thanks.astro`
- Shared parts: `src/lab/r7/juno/` (`content.ts`, `parts.ts`, `parts.css`, `common.css`, and the components `Head`, `Lines`, `Field`, `Tour`, `Moon`, `Sites`, `Calls`, `Rooms`, `Posts`, `NightBand`)
- Styles per version: `src/lab/r7/juno/v1/v1.css`, `v2/v2.css`, `v3/v3.css`
- Assets: `public/lab/r7/juno/` (976 KB in total)
- Captures: `lab/r7/juno/screens/` and `public/lab/versions/shots/r7-juno-*.webp`
- Reused from round 6 by import, not edited: `src/lab/r6/juno/shared` (posts) and `src/lab/r6/juno/Contact.astro` (form)
- Outside my folders I changed one file: three lines appended to `src/lab/versions.ts`

## Asset sources

- **Moon:** 16 frames from NASA's Scientific Visualization Studio "Dial-A-Moon" 2025 set (public domain), cropped to 560px.
- **Site captures:** copied and resized from `public/lab/r2/oscar/shots/` (home, neo, demo, musubi, scg, sky). All are real captures.
- **Portrait:** the ink portrait at `/lab/r3/front/portrait-graphite.webp`, unaltered.
- **Fonts, self-hosted:** Alexandria (Latin and Arabic), Bricolage Grotesque, Syne, Hanken Grotesk. All under the SIL Open Font License.
