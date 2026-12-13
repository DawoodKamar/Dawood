# Council vote: headline, portal story, Awwwards chance

## The request, in Dawood's words
> "First point is the messaging itself at the headline. Although it makes sense, do you think it's just too much, selling me too much? Or do people in my position, or hiring managers looking at portfolios for roles like mine, expect something like that? If so, just keep it."

> "The portal glitches and things like that are almost there, but just not quite there yet, because it feels a little bit random and the general explanation is not there. Someone would not understand why the glitches are happening on my portfolio. Maybe there should be a portal moment instead of just an animation to open those doors, like a portal kind of glitch that takes you to that room. That's the general experience."

> "Would this whole portfolio even be considered for an Awwwards? Messaging and storyline are always the priority. But if we can do that while being Awwwards-worthy, that could be the differentiator."

Background: Dawood (Website & Product-Led Growth Lead at Squirro, lives in Switzerland) built this site to be job-ready for big-tech and AI-lab readers. The front page is a "portal" design: the present is crisp, and his past (chemistry, hazardous-waste field work, truck mechanic) "shows through" as subtle glitches (portrait frames in a lab coat, hard hat and vest, coveralls; thin seams in the section rules; a then/now slider on the squirro.com screenshots). The three doors on the Path lead to immersive rooms about each past chapter. Hiring research behind the messaging: `lab/r3/RESEARCH-hiring.md`. The facts the site may use: `lab/BRIEF.md`.

## Where the work is
Production preview, read-only:
- Front page: http://127.0.0.1:4322/lab/r3/front/xray/ (source `src/pages/lab/r3/front/xray/`, `src/lab/r3/front-xray/`)
- Rooms, reached from the front page's doors ("Step inside"): http://127.0.0.1:4322/lab/r3/chemistry/, http://127.0.0.1:4322/lab/r3/hazmat/, http://127.0.0.1:4322/lab/r3/workshop/
- The door transition ("trip") is shared code in `src/lab/r3/shared/` (read `README.md` there).
- CV: http://127.0.0.1:4322/lab/r3/cv/

Look at it yourself in a real browser: `playwright-cli -s=<your-session> open --browser=chromium <url>`, `resize 1440 900` and `resize 390 844`, `screenshot --filename=/tmp/claude-1000/vote-<seat>-<n>.png`, scroll with `eval "() => window.scrollTo(0, N)"`, and wait for motion. **Take at least one full trip:** on the front page, click a door's "Step inside", go through the room, then press Escape or Back. Close your session at the end.

## Rules
- Read-only. Change nothing and run nothing that writes, sends or deploys. Screenshots go in /tmp only.
- Look at the work yourself before judging it. Stay in your lens.
- Every point needs evidence: a URL with viewport and scroll position, a file and line, or "this reader does X and gets Y".
- Proposals may use only facts in `lab/BRIEF.md`. Never name a city where he lives. No pink on the front page. Messaging stays the priority, and he has rejected busy designs twice.

## Answer format
```
## <Seat>

### Vote 1: the headline
Vote: keep | adjust | replace
Why: <2–4 sentences, with evidence>
If adjust or replace: up to 3 alternative hero lines (headline plus the line under it), using only the facts file.

### Vote 2: the portal
Vote: keep as is | needs a story | needs a story and a real portal moment | cut it
Why: <2–4 sentences: does a first-time visitor understand why the past glitches through? quote what they'd see>
Proposal: <how the page should explain the portal in at most ~12 words of copy, or none, and what the door → room "portal moment" should be, concretely: what the visitor sees, how long it lasts, how it comes back. Keep it calm, not busy.>

### Vote 3: Awwwards
Would the whole site (front page, the trip and the rooms) be considered, and at what level? none | Honorable Mention | Site of the Day | Developer Award
Score: design /10, usability /10, creativity /10, content /10
The 1 to 3 things that would most change the outcome, concretely.

### Later
- <one line each>
```
