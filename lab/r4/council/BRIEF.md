## The request
Dawood Kamar is redesigning his personal site (Astro 5, repo /home/devood/code/Dawood, branch `redesign`). Competing studios built front pages. In his words: "if I were in theory to apply for a job at Google or OpenAI or whatever big tech company and they see my profile, they can see: hey, this is somebody who knows what they're doing and it's worth hiring." And: "the messaging should be the number one priority... who I am, accomplishments and matching what recruiters would be looking for." He wants the page Awwwards-worthy (Site of the Day bar) without being busy; he has rejected busy designs twice. He likes bold, readable type on a light background.

His own idea for the story is a "portal to the past": "subtle hints... should not take over the experience and the messaging." His latest note on the round 3 leader: the glitches "feel a little bit random", and the door should be "a portal moment... like a portal kind of glitch that takes you to that room". Each front page links through doors to three immersive rooms about his past (chemistry, hazardous waste, trucks). The rooms themselves are out of scope; the door trip into them and back is in scope.

This round asked for bold, different angles. Judge all eight pages and recommend which one should become the front page, and what to take from the others.

## Where the work is
Dev server (read-only for you): http://127.0.0.1:4321
| Code | URL | Source | Studio notes |
|---|---|---|---|
| xray (round 3 leader) | /lab/r3/front/xray/ | src/pages/lab/r3/front/xray/, src/lab/r3/front-xray/ | lab/r3/xray/NOTES.md |
| yankee | /lab/r4/yankee/ | src/pages/lab/r4/yankee/, src/lab/r4/yankee/ | lab/r4/yankee/NOTES.md |
| zulu | /lab/r4/zulu/ | same pattern | lab/r4/zulu/NOTES.md |
| nova | /lab/r4/nova/ | same pattern | lab/r4/nova/NOTES.md |
| atlas | /lab/r4/atlas/ | same pattern | lab/r4/atlas/NOTES.md |
| ember | /lab/r4/ember/ | same pattern | lab/r4/ember/NOTES.md |
| relic | /lab/r4/relic/ | same pattern | lab/r4/relic/NOTES.md |
| rogue | /lab/r4/rogue/ | same pattern | lab/r4/rogue/NOTES.md |

Motion recordings for each round 4 page are in `lab/r4/<code>/screens/motion/`. The only facts the pages may use: `lab/BRIEF.md`. Positioning: `lab/r3/FRONT-BRIEF.md` ("Pass 3") and `lab/r3/RESEARCH-hiring.md`. Evidence behind the conversion work: `lab/r3/research/squirro-wayback/EVIDENCE.md`. Earlier verdicts: `lab/r3/council/ROUND-1.md`, `lab/r3/council/VOTE.md`. Project instructions: `/home/devood/code/Dawood/CLAUDE.md`.

Look at the pages yourself in a real browser: `playwright-cli -s=<your-seat-name> open --browser=chromium <url>`, then `resize 1440 900` and `resize 390 844`, `screenshot --filename=/tmp/claude-1000/council4-<seat>-<page>-<n>.png`, scroll with `eval "() => window.scrollTo(0, N)"`, wait a few seconds for motion to settle, click one door and come back. Close your session at the end (`playwright-cli -s=<seat> close`).

## Rules
- Read-only. Change nothing in the repo; run nothing that writes, sends or deploys. Screenshots go in /tmp only.
- Read and look at the work yourself before judging it.
- Stay in your lens. Other seats cover the rest.
- Every finding needs evidence: a URL plus viewport and scroll position, a file and line, or a concrete "this reader does X and gets Y". No evidence, no finding.
- Out of scope is not a finding. Note it under *Later* in one line.

## Answer format
For each of the eight pages:

```
## <Seat> — <page code>
Score: N/10 (one line why)
Blocking: yes | no

### Findings (top 3–5 only)
1. [blocking | should | nit] <where> — <what happens> — <suggested fix>
```

Then:

```
## <Seat> — ranking
1. <code> — one line why
...
### Recommendation
- Base: <code>, and why in two lines
- Graft: <idea from another page>, one line each
### Later
- <out-of-scope idea, one line>
```
