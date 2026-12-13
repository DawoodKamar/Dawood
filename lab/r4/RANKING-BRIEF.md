# Round 4 ranking: every studio ranks every version

All seven studios are finished. Rank all eight front pages, including your own, as honestly as if you had no stake in it. Dawood will read these.

## The eight pages (dev server, http://127.0.0.1:4321)
| Code | Angle | URL | Notes |
|---|---|---|---|
| xray | Round 3 leader: portal glimpses, shared "present tears open" trip | /lab/r3/front/xray/ | lab/r3/xray/NOTES.md |
| yankee | Optical lens, the past refracts through glass | /lab/r4/yankee/ | lab/r4/yankee/NOTES.md |
| zulu | The paper trail, records flip | /lab/r4/zulu/ | lab/r4/zulu/NOTES.md |
| nova | Scroll is time, double exposure descent | /lab/r4/nova/ | lab/r4/nova/NOTES.md |
| atlas | Release history, version scrubber | /lab/r4/atlas/ | lab/r4/atlas/NOTES.md |
| ember | The words remember, kinetic type | /lab/r4/ember/ | lab/r4/ember/NOTES.md |
| relic | Four photographic objects | /lab/r4/relic/ | lab/r4/relic/NOTES.md |
| rogue | A thousand views, pin field | /lab/r4/rogue/ | lab/r4/rogue/NOTES.md |

## How to judge
- Actually use each page in a browser at 1440×900 and 390×844: first screen, scroll, the signature interaction, at least one door trip and return. Use your own `playwright-cli -s=<yourcode>-rank` session and close it at the end. Each studio's `screens/motion/` recordings help too.
- Check claims against `lab/BRIEF.md`. A wrong or stretched fact is a blocking flaw.
- Score each page 1–10 on:
  - **Hire:** would a big-tech or AI-lab hiring manager want to talk to him after 30 seconds?
  - **Story:** does the past-to-present idea make sense, and does it fit his real path, his portal idea and "subtle hints, never taking over"?
  - **Craft:** an Awwwards juror's view of art direction, motion, detail and phone.
  - **Overall.**
- Name the single best idea in each page that the winner should steal, and any blocking flaw.

## Write
`lab/r4/<yourcode>/RANKING.md`:
- the ranked list, with scores for each page;
- the best idea to steal from each page;
- the blocking flaws you found;
- your recommendation: which page should be the base, and what to graft onto it from the others.

Read-only on every folder except `lab/r4/<yourcode>/`. No code changes in this step. Never mention which AI model you are.
