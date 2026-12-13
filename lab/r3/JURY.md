# Jury brief, round 3

You are one juror on a blind panel. Don't try to work out who or what built anything.

## The request

Dawood Kamar's personal site is now **a calm, professional front page plus separate immersive "experiences"** for chapters of his past, behind visible doors. He found the earlier all-in-one immersive builds "very busy and confusing". Read these before you look:

- `/home/devood/code/Dawood/lab/r3/BRIEF.md`: his own words, the decisions, the experience shape and the door transition ("a trip into the past and back").
- `/home/devood/code/Dawood/lab/BRIEF.md`: the facts.
- `/home/devood/code/Dawood/lab/r2/BRIEF-2b.md`, the section "Fixes the jury requires". These rules apply to every route.

Key points from Dawood:
- The front page is written for upper-management readers: light, little copy, straight to the point. It still has to feel premium and near award level as a portal.
- No pink or ink drop on the front page; pink is fine inside chemistry.
- He loved the earlier hazmat piece.
- The truck room matters most to his identity. He wants one he loves.

## What to judge

Production build, port 4322:

| Piece | URL |
|---|---|
| Front page | http://127.0.0.1:4322/lab/r3/ |
| Chemistry experience | http://127.0.0.1:4322/lab/r3/chemistry/ |
| Hazardous waste experience | http://127.0.0.1:4322/lab/r3/hazmat/ |
| Truck room, sketch **sierra** | http://127.0.0.1:4322/lab/r3/workshop/sierra/ |
| Truck room, sketch **tango** | http://127.0.0.1:4322/lab/r3/workshop/tango/ |
| Supporting pages | `/lab/r3/cv/`, `/lab/r3/thoughts/`, `/lab/r3/thanks/` |

The two truck sketches compete, and one will become `/lab/r3/workshop/`. The front page's truck door points at that route, so it currently 404s. That 404 is known; don't report it. Open the sketches directly.

Source is in `src/pages/lab/r3/`, `src/lab/r3/` and `public/lab/r3/`. The studios' notes are in `lab/r3/<code>/NOTES.md`. Those notes are claims, not evidence, and their self-scores mean nothing to you.

## How to look

- Use `playwright-cli -s=<your seat> open --browser=chromium`, at 1440×900 and 390×844.
- Motion: `/home/devood/code/Dawood/lab/tools/motion-sheet.sh <url> <your scratch dir> <name> [width] [height] [wheel-steps] [wheel-px] [step-ms]`. Headless Chromium draws WebGL in software, so judge choreography and intent, not raw frame rate, and flag anything that may be a headless artefact.
- Walk the doors: from the front page, open each door (chemistry and hazmat), go through, press Escape or use Back, and check that you land on the same row with "Today, Switzerland".
- Do each hands-on interaction with mouse and with keyboard. Check reduced motion (`page.emulateMedia({ reducedMotion: 'reduce' })` via `run-code`).

## Rules

- Read-only. Change nothing in the project. Write only to your scratch folder. Don't start or stop servers.
- Look at the work yourself. Every finding needs evidence: a file and line, a screen (URL, viewport, scroll position or sheet frame), or a concrete "a visitor does X and gets Y".
- Score every piece on all four Awwwards criteria, even when your lens is narrow. Give the pieces equal care.
- Be hard. The bar is an Awwwards Site of the Day, where a 7 is good and an 8 is rare. The target is **8.0 or more for every piece from every seat**, with no blocking finding.

## Awwwards scoring

Design 40%, Usability 30%, Creativity 20%, Content 10%. Score each out of 10 and give the weighted total.

## Answer format

```
## <Seat>
Summary: one paragraph through your lens.

### Front page
Scores: Design N · Usability N · Creativity N · Content N · Weighted N.N
Blocking: yes | no
1. [blocking | should | nit] <where> — <what happens> — <fix>

### Chemistry
(same)

### Hazmat
(same)

### Truck: sierra
(same)

### Truck: tango
(same)

### Truck verdict
Which truck sketch to keep (or which merge), and the changes that would make Dawood love it.

### Door transition and shared chrome
Does going in feel like a trip into his past, and coming back like returning to today? Findings as above.

### The three changes that would lift the weakest piece to 8+
```
