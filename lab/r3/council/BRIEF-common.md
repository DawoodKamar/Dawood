## The request
Dawood Kamar is redesigning his personal site (Astro 5, repo /home/devood/code/Dawood, branch `redesign`). Four studios built competing front pages. In his words: "if I were in theory to apply for a job at Google or OpenAI or whatever big tech company and they see my profile, they can see: hey, this is somebody who knows what they're doing and it's worth hiring." And: "the messaging should be the number one priority... who I am, accomplishments and matching what recruiters would be looking for." He also wants the page to be Awwwards-worthy (Site of the Day bar) without being busy; he has rejected busy designs twice. The front page links through "doors" to three immersive rooms about his past (chemistry, hazardous waste, trucks), which are out of scope here except as links.

## Where the work is
Production preview (read-only, already built): 
- http://127.0.0.1:4322/lab/r3/front/uniform/
- http://127.0.0.1:4322/lab/r3/front/victor/
- http://127.0.0.1:4322/lab/r3/front/whiskey/
- http://127.0.0.1:4322/lab/r3/front/xray/
Source: `src/pages/lab/r3/front/<code>/index.astro` and `src/lab/r3/front-<code>/`.
The brief the studios worked to: `lab/r3/FRONT-BRIEF.md` (read the whole file, especially the "Pass 3" section). Hiring research behind it: `lab/r3/RESEARCH-hiring.md`. The only facts the pages may use: `lab/BRIEF.md`. Evidence behind the conversion timeline: `lab/r3/research/squirro-wayback/EVIDENCE.md`.
Look at the pages yourself in a real browser: `playwright-cli -s=<your-seat-name> open --browser=chromium <url>`, then `resize 1440 900` and `resize 390 844`, `screenshot --filename=/tmp/claude-1000/council-<seat>-<page>-<n>.png`, scroll with `eval "() => window.scrollTo(0, N)"`, wait a few seconds for motion to settle. Close your session at the end (`playwright-cli -s=<seat> close`). Project instructions: `/home/devood/code/Dawood/CLAUDE.md`.

## Rules
- Read-only. Change nothing in the repo; run nothing that writes, sends or deploys. Screenshots go in /tmp only.
- Read and look at the work yourself before judging it.
- Stay in your lens. Other seats cover the rest.
- Every finding needs evidence: a URL plus viewport and scroll position, a file and line, or a concrete "this reader does X and gets Y". No evidence, no finding.
- Out of scope is not a finding. Note it under *Later* in one line.

## Answer format
Repeat this block for each of the four pages (uniform, victor, whiskey, xray), then add the ranking.

```
## <Seat> — <page code>
Score: N/10 (one line why)
Blocking: yes | no

### Findings
1. [blocking | should | nit] <where> — <what happens> — <suggested fix>
```

Then:

```
## <Seat> — ranking
1. <code> — one line why
2. ...
### Borrow
- <what one page does better that another should take, one line each>
### Later
- <out-of-scope idea, one line>
```
