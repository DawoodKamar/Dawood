# Jury round 8: result

Candidates: kite v6 (`/lab/r7/kite/v6/`), juno v1 (`/lab/r8/juno/v1/`) and wren v1 (`/lab/r8/wren/v1/`), with kite v5 as the baseline. Verdicts: `r8-ad.md`, `r8-hm.md`, `r8-ux.md`, `r8-dev.md`, `r8-neon.md`.

## Ranking

| Seat | 1st | 2nd | 3rd |
|---|---|---|---|
| Art director | kite v6 | wren | juno |
| Growth hiring manager | juno | wren | kite v6 |
| Phone UX | kite v6 | wren | juno |
| Dev and facts | kite v6 | juno | wren |
| Neon (Gemini) | wren | kite v6 | juno |

Points (3 for first, 2 for second, 1 for third):

| Version | Points |
|---|---|
| kite v6 | 12 |
| wren | 10 |
| juno | 8 |

All three beat v5. Every seat answered "almost" to "would Dawood feel it is his?"

## Where the seats agree

**kite v6** has the best first screen, sunset and night. It is the lightest page: 532 visible words, against about 1,150 for juno and wren. Everything you press does something. It also has the fewest factual slips. Its weak spot is below the fold, where the go-to-market section is text plus a chart, with no visual proof. The "About 590" stack of sheets is abstract, and seven identical pen-link rows close the sections.

**wren** has the richest craft below the fold:
- the before/after sheets marked in pen;
- the wall of real pages;
- the night sketches (the running plan adapts, the server writes at 53 tokens a second);
- the letter with a stamp;
- the strongest positioning line.

Against it:
- the hero photo is cluttered and the tagline collides with it at 390×664;
- "+"/"×" glyphs on the notes look like the plus/minus he dislikes;
- the main result is mislabelled "demo request";
- customer logos and customer case-study tiles are visible;
- the draft links are broken.

**juno** shows the go-to-market reasoning most clearly, with "Three calls on how Squirro sells", and has the best pen-note markup and demo capture strip. Against it:
- pen scrawls ("which one?", "says who?") mock Squirro's earlier pages, including his own December 2024 work;
- the contact block has a job-hunting line;
- the 94-page group is invented and "8 fields → 1" is wrong;
- the night is a long scroll, a tap on the sun does nothing, and Back after the sunset leaves the site.

## Decision (organiser)

Take **kite v6** forward as **v7**, grafting the best of the two Fable versions:
1. Give the go-to-market section visual proof: before/after captures marked in pen, with neutral captions, no logos and no mocking. Model them on wren's sheets and juno's three named calls.
2. Make scale readable in two seconds. Use real pages, either wren's wall or juno's groups, with no customer case-study pages and no invented group.
3. Bring over wren's night sketches (the running plan and the server) and its "That was a tap" feedback. Fix the server arrows: the backups are pulled.
4. Use real captures in the demo section (juno's or wren's) instead of the HTML rebuild.
5. Vary how sections end. Use juno's inline pen notes, never "+" or "×".
6. Fixes:
   - filter drafts in production;
   - lazy-load the below-the-fold images, aiming for under 900 KB on a cold phone load;
   - "beside the form" becomes "with logos and testimonials";
   - hide "version 67 of 69";
   - change the "Week 1…28" ticks so they do something or no longer look like a control;
   - "shape" becomes "help decide" unless Dawood says otherwise.
7. Keep the visible words on the day side to about 700.

Dawood still decides: the lake photo (a stranger's licensed photo or his own clip), the "shape" wording, and whether he prefers wren or juno outright.

## v7 re-check (AD, HM, UX)
Verdicts: `v7-ad.md`, `v7-hm.md`, `v7-ux.md`.

| Seat | Fit | Craft | Verdict |
|---|---|---|---|
| AD | 8.5 | 8 | Better than v6 and wren |
| HM | 8 | 8 | Better than v6, juno and wren |
| UX | 8.5 | 8 | Better than v6 |

All three still say "almost". Nothing blocks. The polish list became the kite v8 brief.
