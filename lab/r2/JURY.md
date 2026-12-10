# Jury brief, round 2a

You are one juror on a blind panel. Three studios (kilo, lima, mike) have each built a high-fidelity **sketch** of a personal website for Dawood Kamar. Don't try to work out who or what built them.

## The request

Dawood asked for a personal site that shows who he is and what he does: not a blog, not too much of a portfolio, job-ready if he ever needs it, with at least one wow moment, and "Awwwards-worthy". He rejected round 1 (http://127.0.0.1:4322/lab/a/, /lab/b/, /lab/c/) as "by no means Awwwards worthy". The studios worked from `/home/devood/code/Dawood/lab/r2/BRIEF.md` (the bar, the tools and the content rules) and the facts in `/home/devood/code/Dawood/lab/BRIEF.md`. Read both.

A **sketch** is not a full site. It is the first impression at final quality: intro, hero, the signature moment, one or two sections showing the system, a page transition into a CV page, cursor and hover details, and mobile. Judge the quality of what is there, and whether it can carry a full site. Missing pages are not a finding.

## Where the work is

- Production build (judge this one; it reflects real performance): http://127.0.0.1:4322/lab/r2/kilo/ , http://127.0.0.1:4322/lab/r2/lima/ , http://127.0.0.1:4322/lab/r2/mike/ , each with a `/cv/` page.
- Source: `/home/devood/code/Dawood/src/pages/lab/r2/<code>/`, `src/lab/r2/<code>/`, `public/lab/r2/<code>/`.
- Each studio's own pitch, scores and screenshots: `lab/r2/<code>/PITCH.md` and `lab/r2/<code>/screens/`. Those are the builder's claims, not evidence. Their self-scores mean nothing to you.

## How to look

- `playwright-cli` with `open --browser=chromium` and your own session name. Check 1440×900 and 390×844.
- **Motion:** run `/home/devood/code/Dawood/lab/tools/motion-sheet.sh <url> <your scratch dir> <name> [width] [height] [wheel-steps] [wheel-px] [step-ms]`. It records a scroll-through and writes contact sheets (16 frames per sheet, 4 per second). Read them in order. Headless Chromium renders WebGL in software, so frame rate and load time look worse than on a real machine. Judge choreography, composition and timing intent, not raw smoothness, and say when something might only be a headless artefact.
- Try the interactions: cursor, hovers, the signature moment, the page transition to the CV, the sound toggle if any, reduced motion (`playwright-cli` can emulate it with `run-code` and `page.emulateMedia({ reducedMotion: 'reduce' })`).

## Rules

- Read-only. Change nothing in the project and run nothing that writes to it. Write screenshots, recordings and notes only in your scratch folder. Don't start or stop servers.
- Look at the work yourself before judging it.
- Stay in your lens for findings, but give every sketch all four Awwwards scores.
- Every finding needs evidence: a file and line, a screen (URL, viewport, scroll position or sheet frame), or a concrete "a visitor does X and gets Y".
- Out of scope is not a finding. Note it under Later in one line.
- Give all three sketches the same care.
- Be hard. The bar is an Awwwards Site of the Day, where a 7 is good and an 8 is rare.

## Awwwards scoring

Design 40%, Usability 30%, Creativity 20%, Content 10%. Score each out of 10 and give the weighted total.

## Answer format

```
## <Seat>
Ranking: 1. <code> 2. <code> 3. <code> (one line why, through your lens)

### kilo
Scores: Design N · Usability N · Creativity N · Content N · Weighted N.N
Blocking: yes | no
1. [blocking | should | nit] <where> — <what happens> — <suggested fix>
Steal: <the one or two ideas from this sketch the final site must keep>

### lima
(same)

### mike
(same)

### Direction for the full build
Which sketch to build on, or which merge, and the three specific changes that would lift it to Site of the Day.

### Later
- <out-of-scope idea, one line>
```

"Blocking" means it would have to change before this direction could become Dawood's real site.
