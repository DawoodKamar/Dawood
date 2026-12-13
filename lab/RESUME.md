# Lab: where we paused (10 Dec 2026, 22:45)

Paused for a planned power outage. Everything is committed on `redesign`. Large recordings and screenshots stay on disk only (see `lab/.gitignore`).

## Blind codenames

| Round | Codename | Studio |
|---|---|---|
| 1 | a | Fable |
| 1 | b | Neon |
| 1 | c | Opus |
| 2a | kilo | Neon |
| 2a | lima | Opus |
| 2a | mike | Fable |
| 2b | oscar | lima's studio (Opus) |
| 2b | papa | mike's studio (Fable) |

Kilo's studio builds nothing in 2b but keeps its jury seat.

## Scores so far

Round 1 council: C 7.3, A 7.2, B last. Dawood rejected all three as not Awwwards-worthy.

Round 2a blind jury (weighted, Awwwards rubric):

| Seat | kilo | lima | mike |
|---|---|---|---|
| Neon | 6.9 | 7.7 | 7.4 |
| Motion | 6.7 | 7.5 | 7.3 |
| Dawood | 6.2 | 7.5 | 7.2 |
| Design | 5.9 | 7.5 | 7.2 |
| Usability | 6.7 | 7.1 | 6.6 |
| Average | 6.5 | 7.5 | 7.1 |

## Round 2b state

`lab/r2/BRIEF-2b.md` holds the full-build brief. The direction is lima's "Conversion", plus mike's "Same verbs. Different load." chapter and kilo's hold-to-apply gate.

Both studios had just started when we paused, and both were cancelled. Anything in `src/**/lab/r2/oscar|papa` is a partial first pass.

To resume, send each studio thread a "continue round 2b" message. The previous T3 threads are "Round 2 · studio lima" (to become oscar) and "Round 2 · studio mike" (to become papa).

## After the builds

1. Run `npm run build`, then restart preview on port 4322.
2. Run the blind jury per `lab/r2/JURY.md`: design, motion, usability and Dawood seats, plus Neon.
3. Iterate until every seat scores 8.0 or more with no blocking findings, then show Dawood.

## Servers

Dev runs on 4321 and preview on 4322. Start them detached with `setsid nohup npx astro dev --port 4321 --host 127.0.0.1 &` (same for `astro preview --port 4322`) so they outlive the 2-hour background limit.

## Round 3 (11 Dec 2026): front page plus experiences

Dawood changed the structure. There is now a calm professional front page, plus separate experiences for chemistry, hazmat and the truck workshop behind visible doors. There's no pink on the front page, and the old headline is optional. `lab/r3/BRIEF.md` has the details.

| Codename | Studio | Builds |
|---|---|---|
| oscar | Opus | shared chrome, front page, CV, Thoughts, chemistry |
| papa | Fable | hazmat, truck sketch "sierra" |
| tango | Neon | truck sketch "tango" |

The jury picks between the truck sketches.

All three studios finished on 11 Dec, and the production build passes. The round 3 blind jury is running per `lab/r3/JURY.md`, with design, motion, usability, Dawood (including the fact check) and Neon seats. The jury's scratch output lives in the session scratchpad under `jury3/`.

Round 3 jury results (weighted averages): front 7.7, chemistry 7.9, hazmat 8.2, sierra 7.6, tango 6.8. All five seats picked sierra, so tango is retired. The verdicts are in `lab/r3/jury/`. Fix pass 1 (`lab/r3/FIXES-1.md`) went to oscar and papa on 11 Dec. Open question for Dawood: whose JotForm setup did the app replace?

Jury pass 2 averages: front 8.0, chemistry 8.2, hazmat 8.4, truck room 8.2. Five seat scores came in at 7.9, plus two blocking items. Fix pass 2 (`lab/r3/FIXES-2.md`) went to oscar and papa. A preview server for Dawood also runs at http://100.103.56.122:4322/lab/r3/ (tailnet IP; the hostname gets a 403). Pending from Dawood: click wrench or torque sticks, and the paint stripe.

## Front page rethink (11 Dec, afternoon)

Dawood didn't love the serif, editorial front page. He wants it to sell him as an AI developer, AI tool user, optimizer and product-growth person, the kind of profile a big-tech hiring manager would want to hire. Brief: `lab/r3/FRONT-BRIEF.md`. Three directions:

| Codename | Studio | Lens |
|---|---|---|
| uniform | Opus (oscar's thread) | "The system" |
| victor | Neon | "The operator" |
| whiskey | Fable | "The builder" |

Routes are `/lab/r3/front/<code>/`. Dawood picks one.

Other answers from Dawood on 11 Dec:
- Click torque wrench, and wheel-nut indicators rather than paint (papa has both).
- Side projects and freelance work are showable (but never name Devood).
- The marketplace app launched and was used for a while.

## 11 Dec, night: front page pass 3
- Research done: lab/r3/RESEARCH-hiring.md (two rounds). Verdict: engineer who owns a business metric; builder leads, 0.6%→5.1% is the proof.
- Wayback agent building lab/r3/research/squirro-wayback/EVIDENCE.md (experiments behind the 8x). Forward it to the studios when it lands.
- Dawood likes uniform's look best (light, bold). Pass 3 sent to uniform, victor, whiskey (FRONT-BRIEF "Pass 3").
- New studio xray = Fable, Dawood's "portal glitching to the past" alternative, /lab/r3/front/xray/.
- Truck room rebuilt on photo plates (papa); beacon re-anchored to 44.2%/16.1% on all front pages. Open: the disclosure line under generated photos, and real photos from Dawood if he has any.
- Pre-AI line chosen: "Shipping software other businesses use since 2018." Gate story: the 37-minute outage and the check he added.
- Council round 1 (four seats incl. Neon) ranked xray first unanimously; see lab/r3/council/ROUND-1.md. xray round 2 fixes sent; others parked.

## 12 Dec: round 4, Astra studios (codex_2 / gpt-6.3-astra, xhigh)
Brief: `lab/r4/BRIEF.md`. Seven studios, each in `/lab/r4/<code>/`:
- yankee: optical portal; zulu: paper trail; nova: scroll is time
- atlas: release history and version scrubber; ember: kinetic type, words morph into their past; relic: four photographic objects; rogue: free direction (three concepts, builds the boldest)
Next: each studio ranks all versions plus xray; Astra seat joins the council; iterate on the winner; promote only with Dawood's OK.
Outcome: council picked ember (round 2: HM 9, juror 8.4, skeptic 9, story 9.3, Neon 8.9; all ready). Final polish done; I restored the headline "I build the site and demos buyers use to try Squirro." and the truck line. Results: lab/r4/RESULTS.md. Waiting on Dawood: promote ember to /lab/r3/ front, restyle CV + Thoughts, commit.

## 12 Dec, late: Dawood rejected ember on his phone ("big downgrade... you had way better versions before")
- Versions archive: /lab/versions/ (src/lab/versions.ts, shots via lab/tools/version-shots.mjs against the preview :4322; dev :4321 had stale optimize-deps). Append-only.
- Calibrated Awwwards jury (art director, creative dev, mobile/UX, Neon), anchored on real SOTD portfolios: 0 of 19 versions SOTD. Consensus HMs: rogue 4/4, relic 3/4, ember 3/4, uniform 2/4. Baseline: lab/r5/jury/BASELINE.md.
- Round 5 (Astra, reasoningEffort persistent, lean brief lab/r5/BRIEF.md): sol (fresh), orion (rogue upgraded), lyra (front to the rooms' standard), vega (motion as proof). Each pass saved as /lab/r5/<code>/vN/ and registered in versions.ts.
- Loop: jury re-judges new versions; repeat until all jurors vote SOTD against their anchors. Then show Dawood.

### Shared rooms: door stall fixed (2026-12-13)
- Cause 1 (entering a room): Shell.astro's inline class script made a throwaway WebGL2 context on the first swap from a front page, inside the view-transition callback. Now a cheap `'WebGL2RenderingContext' in window` check; Chemistry already falls back to ch-static if its own context fails. Headless measure, lyra v8 → Chemistry: 530–2,250 ms frame → ~90 ms (the rest is the swap's own style/layout).
- Cause 2 (Back from Chemistry): cleanup called loseContext() synchronously in astro:before-swap. Now deferred ~1.4 s + idle. Back frame 1.9 s → ~300 ms, which is lyra v8's own forced layout on scroll restore (front page's cost; tell lyra: content-visibility on below-fold sections).
- Hazmat entry shows two ~200 ms frames with no script at all: software-raster artefact of headless swiftshader, not fixed.

### Round 5c (2026-12-13): jury target met
- lyra v9 and sol v7: all four calibrated jurors vote SOTD by a safe margin; lyra v9 is the front-page pick 3/4 (Neon picks sol v7). See lab/r5/jury/ROUND5C-RESULT.md.
- Chemistry WebGL start now waits for a quiet moment (no scroll/touch for 350 ms) after the door reveal.
- Waiting on Dawood: phone review, pick lyra v9 vs sol v7, cream vs canary. Then promotion/CV/Thoughts restyle/commit only with his OK.

### Round 6 (2026-12-13): fresh directions after Dawood's taste review
- Dawood wasn't happy with round 5 despite the jury's SOTD votes. He loves simplicity: white space, subtle, easy on the eyes. He liked his original and the r3 ink portrait front, and found relic a good angle. The metric was overkill as the hero, and kilo's face takeover must never happen again.
- His truck history was corrected (mechanic mainly 2018–20, then software to 2024) in lab/BRIEF.md, the r3 CV, experiences.ts and the workshop room.
- The brief is lab/r6/BRIEF.md and is intentionally loose. Each studio builds three lanes: v1 simple, v2 blank (no past), v3 free.
- Studios:
  - iris: Opus 5.5, high effort;
  - juno: Fable 5.2, high effort;
  - kite: Astra 6.3, persistent effort.
- Routes are /lab/r6/<code>/v1–v3/, round labels "Round 6 (Opus/Fable/Astra)".
- No jury yet. Dawood's taste is the first gate.
- Servers now run detached (setsid nohup), not as tool background tasks, which die after 30 min. Logs: /tmp/claude-1000/servers/{preview,dev}.log. Preview on :4322 (serves dist/, rebuild with npm run build), dev on :4321.
- Round 6 delivered (14 Dec): iris v1–v3 (Opus), kite v1–v3 (Astra; kite was restarted once after a dropped stream), juno v1–v3 and the juno lake study (Fable). All are registered, have shots, and are on the preview. iris v3, kite v3 and the juno study all chose the lake reflection on their own. Waiting on Dawood's picks.

### Round 7 (14 Dec, overnight while Dawood sleeps)
- Feedback: lab/r6/FEEDBACK-dawood.md. Brief: lab/r7/BRIEF.md (hybrid, night-mode second world, scale, skimmable+expandable, tour as an opt-in Easter egg). New facts in lab/BRIEF.md: Neo going site-wide by 2027, AI agents/automations for Musubi and Sky, Arabic name داوود قمر.
- Studios:
  - kite (Astra, continuing): three directions for the night mode;
  - lark (Astra, fresh): three hybrids;
  - juno (Fable, continuing): three hybrids built on its expand and tour ideas.
- Jury round 6 (AD, UX, Dev, Neon), brief lab/r6/jury/BRIEF.md: taste-calibrated ranking of the ten r6 versions, plus kite v1 vs v2. Next: pass the findings to the studios, jury round 7, one refinement pass, then a morning summary.
