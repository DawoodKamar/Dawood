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
- Round 7 jury (lab/r7/jury/RESULT.md): r7 kite v3 "Lower the sun" was unanimous #1 and beats both r6 favourites. Dev and Neon say "yes", AD and UX say "almost". Kite is building v4 from the 11-fix list. Next: a final jury on kite v4, then the morning summary.
- 14 Dec, early morning: kite v4, then v5. All four jurors say "yes" (lab/r7/jury/V5-RESULT.md). The organiser fixed the v5 label trap in shore.ts. Waiting on Dawood: his phone review of /lab/r7/kite/v5/, the moon line ("قمر means moon"), whether to keep the language and versions eggs, and the next step (promotion only with his OK).
- 14 Dec, morning: Dawood reviewed kite v5. He likes the direction and the sunset, but it's "not quite yet". His notes are in lab/r7/kite/BRIEF-v6.md:
  - remove the Arabic name;
  - make the lake sharper, or use a recognisable real photo of the lake view;
  - make the scale view clear;
  - replace the accordion with a creative reveal;
  - use the xAI-guide voice for how he works with AI, plus the key results;
  - turn the tour into a Demo Center section;
  - make the type and form less generic;
  - lead the night side with the running app, home server and Mac apps, and put no dates on freelance work;
  - fix the dictation demo;
  - optionally add "How I got here".
  New facts are in lab/BRIEF.md (14 Dec). Kite (Astra) is building v6 at /lab/r7/kite/v6/.
- 14 Dec: Dawood asked for Fable versions too, for variety ("we can go with the strongest"). Brief: lab/r8/BRIEF.md (built on lab/r7/kite/BRIEF-v6.md).
  - juno (Fable, continuing): /lab/r8/juno/
  - wren (Fable, new): /lab/r8/wren/
  - kite (Astra): v6 at /lab/r7/kite/v6/
  When all three are back: rebuild the preview, check them myself, run a jury with Dawood's notes as the first gate, and send him the links.
- 14 Dec, late morning: kite v6, juno r8 v1 and wren r8 v1 are all done. The preview is rebuilt (214 pages). The organiser removed juno's sitemap-split claim. The round 8 jury is running with seats AD, HM (growth hiring manager, new), UX, Dev and Neon; brief at lab/r8/jury/BRIEF.md. Leave wren's raw/ folder (49 MB of crawl scratch) out of any commit.
- Round 8 jury result (lab/r8/jury/RESULT.md): kite v6 12 points, wren 10, juno 8; every seat said "almost". Kite is building v7 on top of v6, with grafts from wren and juno.
- v7 re-check: AD 8.5/8, HM 8/8, UX 8.5/8. All rank it above v6, wren and juno; all say "almost"; nothing blocks. Kite is building v8 (v7 plus 9 polish items). v7 is left untouched for Dawood's review.
- Kite v8 is done (the v7 polish; v7 confirmed unchanged by checksum). Preview rebuilt. Waiting on Dawood: his phone review of v7/v8, the lake photo (licensed photo vs his own clip, or he sends the original), and the "help decide" wording. Nothing is committed or promoted.
- 15 Dec: Dawood reviewed v8 ("Looks great") and sent corrections, now in the "Dawood, 15 Dec" block of lab/BRIEF.md: hats, no credit for the free trial or the one-goal decision, no demo-page navigation, the AI framing, 50 dictation lines, the platform rethink, no transcriber stats, a CV redesign (refs r3/cv, r2/lima/cv). Kite is building v9.
- Kite v9 is done; the preview is rebuilt. Waiting on Dawood to confirm three decisions are his: the campaign bar, the 14 agent pages rewritten for answer engines, and the Demo Center as the main homepage button.
- 15 Dec: Dawood on v9. Demo Center main button: "definitely me". Agent pages: done with the SEO consultant. Campaign bar: not impressive. Phone light: redundant next to the platform. CV: remove the timeline. Kite is building v10 (Demo Center first, consultant credit, a new third decision, truck-mechanic marketplace app replaces Phone, CV without timeline).
- Kite v10 is done; the preview is rebuilt. Demo Center leads; SEO consultant credited; third decision is 'Keep every claim' (the homepage); role areas restored; Trucks replaces Phone; water toggle moved to the footer; CV has no timeline. Waiting on Dawood.
- 16 Dec: kite v11 = v10 with the Solutions group taken off the page wall (Dawood: /solutions pages are outdated and will be removed). Agent catalog is now a full-width row; 132 examples. Rule added to BRIEF.md. Build Complete, v11 + cv 200.
- 16 Dec: kite v12 = v11 without the Trucks light (Dawood: the truck app was his old job, not a side project; five lights is enough). Night: Run, Server, Mac, Platform, Sites. ?project=trucks falls back to Run. Build Complete, lights tested desk + phone, no errors.
- 16 Dec: kite v13 = v12 with Earlier designs as screenshots only (no Open link, no routes in designs.json). Dawood: lab pages won't be hosted at merge, only screenshots kept. Dialog tested desk + phone, no errors.
- 16 Dec: kite v14 = v13 + page wall leads with the new Neo pages (Products 12, Teams 8, Industries 8; captured live by lab/r7/kite/pages-v14.mjs, strips by wall-v14.mjs), then Blog and Podcast (148 examples); agent catalog dropped. Dictation: every press (tap or hold) plays the whole line with the typing animation. Tested desk + phone, no errors.
- 16 Dec: workshop v2 (/lab/r3/workshop/v2/, sources src/lab/r3/workshop-sierra-v2/): removed the closer 'approach' photo from the pinned desktop walk. It was shot from another angle, and its 0.32s crossfade at ~540px of scroll made the van jump (nose ~170px, roof rack, trailer). The hero now zooms smoothly about the van's back until the designed open-doors cut at ~885px. Phone (stacked) was already continuous. Hazmat checked quickly: no photo swaps or jumps, unchanged.
- 16 Dec: chemistry v2 (/lab/r3/chemistry/v2/, src/lab/r3/chemistry-v2/): the pink flood now follows the scroll (eased each frame, lima-style) and drains back to white on scroll-up; your own endpoint keeps the turn pink until it scrolls out of view; a scroll-only catch-up rewinds quietly once you're back above the turn. Static/reduced-motion wash is scroll-linked too. v1 untouched.
- 17 Dec: kite v15 = v14 + fix for black water on first load. Cause: the lake layout ran once the photo's size was known but before its pixels arrived (half-loaded copy → black lake), and the load event was skipped because the size key hadn't changed. Now waits for still.complete and re-runs on load. Reproduced on v14 at 150–600 KB/s (black every time), v15 ok on desk and phone. v10–v14 still have the bug.
- 17 Dec: v15 + chemistry v2 + workshop v2 + field work promoted (commit 66bfbd9): src/site/, public/assets/, routes /, /cv/, /thoughts/, /thanks/, /chemistry/, /field-work/, /workshop/. Prod build drops /lab/ (build:lab keeps it). SEO head, JSON-LD, OG image, llms.txt, robots, _redirects, _headers, new 404. Launch reviews by Astra and Neon running.
- 17 Dec: launch reviews: Astra 8.5/10 (no blockers), Neon 8/10 (1 blocker: lights grid 6 vs 5 cols). Fixes in e138ed4. Netlify form detection was OFF for the site (ignore_html_forms:true): switched on with Dawood's OK (free plan, no cost). Draft deploy https://6b23fffd7a561470cf566593--dawoodkamar.netlify.app; test submission arrived (Netlify filed it as spam). No email notification hook for form submissions yet: Dawood to add in Netlify > Notifications. Not merged to main.
- 17 Dec: bot protection: netlify.toml rate limits (/thanks/ 6/min/IP, /* 400/min/IP), tested on draft 3 (429 then recovers). reCAPTCHA held in reserve.
- 17 Dec: analytics. PostHog EU, cookieless ('always'), loaded after idle from src/site/analytics.ts on dawoodkamar.com only; key via PUBLIC_POSTHOG_KEY (empty = off). Custom events world_switched, project_viewed, section_seen, contact_started, contact_submitted; manual $pageview (also on Astro page-load in rooms); request_batching off. /privacy/ page, linked in footers. ?ph=off opts a browser out. Tested with a fake key: all events arrive, no cookies or storage.
- 18 Dec: launched. Fast-forwarded main to redesign (2fe1b1a) at his request; Netlify production deploy ready. Live check: all routes 200, redirects ok, form detected, no errors desktop/phone, analytics sends events. Form email notification set (Forms > Submission notifications).
- 18 Dec: PostHog dashboard (11 charts) + weekly email built via API; dead clicks/errors/toolbar/timezone set. Site: CSS inlined (phone FCP 0.9s -> 0.5s locally, pixel-identical), heatmap toolbar loads silently for opted-out browser, frame-ancestors CSP lets PostHog frame the site. Location not recorded while IP discard is on (decision pending).
