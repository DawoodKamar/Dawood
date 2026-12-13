# Round 4: the Astra studios

Dawood Kamar's personal site has gone through three rounds by Claude and Gemini studios, with a blind council judging each. You are a new studio, brought in fresh with the whole history. Your job: **design and build your own complete version of the site's front experience**, from an angle nobody has tried, then help judge everyone's work. Dawood's words when he asked for you: "do a full context aware redesign, their own versions, their own rankings... Explore different angles. Just go nuts, go crazy."

Going nuts means ambition in the idea and the craft, **not** noise. He has rejected busy designs twice, and messaging is always the number one priority.

## Read first, in this order
1. `lab/BRIEF.md`: **the only facts and numbers you may use.** Respect every rule in it: his exact title "Website & Product-Led Growth Lead at Squirro" (never "Head of Web"), he lives in Switzerland (never name a city as where he lives), never "Devood", never "hand-coded", the Netlify form contract. Don't invent anything.
2. `lab/r3/FRONT-BRIEF.md`, especially "Pass 3": who the reader is and the positioning.
3. `lab/r3/RESEARCH-hiring.md`: what big-tech and AI-lab hiring managers look for. Verdict: **an engineer who owns a business metric.** The builder leads, and 0.6% → 5.1% is the proof.
4. `lab/r3/research/squirro-wayback/EVIDENCE.md` (with its screenshots): the dated conversion work behind the 8x, and Dawood's confirmations at the end.
5. The council's verdicts: `lab/r3/council/ROUND-1.md` and `lab/r3/council/VOTE.md`. What won, what failed and why.
6. The current leader, studio xray's "portal" page, and its notes: http://127.0.0.1:4321/lab/r3/front/xray/ and `lab/r3/xray/NOTES.md`. Also look at the parked pages: `/lab/r3/front/uniform/`, `/victor/`, `/whiskey/`.
7. The three "experience" rooms about his past, reached through doors: `/lab/r3/chemistry/`, `/lab/r3/hazmat/`, `/lab/r3/workshop/`. The shared door mechanism ("the trip") is in `src/lab/r3/shared/` (read its `README.md`). The CV is at `/lab/r3/cv/`.

## What Dawood has said that you must honour
- "If I were in theory to apply for a job at Google or OpenAI... they can see: hey, this is somebody who knows what they're doing and it's worth hiring."
- Messaging is the number one goal: who he is, accomplishments, matching what recruiters look for. Few words. Pass 3 capped the front page at about 250 words.
- He likes bold, readable type on a light background (uniform's and xray's look) and dislikes serif or editorial vibes. Treat this as a preference, not a cage. A dark direction must earn it.
- His own idea: a **portal to the past**. The present is crisp, and the past glitches through. Opening a door gives a flashback of where he was, then returns to today. It must never take over the messaging. He liked the portrait glimpses (lab coat, hard hat and vest, mechanic gear) "only if it fits". His latest note: the glitches feel random and unexplained, and the door should be a real **portal moment**, "like a portal kind of glitch that takes you to that room."
- No pink on the front page (pink is fine inside the chemistry room). Real-world scenes (van, trucks, places) must look **photographic, not cartoonish or illustrated**.
- He wants it Awwwards-worthy (Site of the Day bar) as the differentiator, but story and messaging come first.

## Your angle
Your launch message gives you an angle. Push it all the way. You may also redesign the door transition and the rooms' entry and return for your version, but only in **your own copies**. Never edit shared code or another studio's folders.

## Sandbox
Use your codename as `<code>`:
- Route: `/lab/r4/<code>/`, plus `/lab/r4/<code>/thanks/` for the form. You may add sub-routes under it.
- Write only in `src/pages/lab/r4/<code>/`, `src/lab/r4/<code>/`, `public/lab/r4/<code>/` and `lab/r4/<code>/`.
- Read anything. To change shared behaviour (the door trip, the chrome), copy `src/lab/r3/shared/` into `src/lab/r4/<code>/` and change your copy. Doors may lead to the existing rooms (`/lab/r3/chemistry/` etc.). If your portal needs a different arrival in the room, you may build your own copy of a room's entry under your route instead.

## Rules
- Install packages only with `cd /home/devood/code/Dawood && flock lab/.npm.lock npm install <pkg>@<exact-version>`. gsap, lenis and three are installed.
- Don't run `npm run build`, don't run git commands that write, and don't start or kill servers. The dev server is at http://127.0.0.1:4321; it reloads when others save, so retry a recording that a reload spoils.
- Browser: `playwright-cli -s=<code> open --browser=chromium <url>`. Close your session at the end.
- Images: Gemini's image model (nano banana) is available. Read `lab/r2/IMAGES.md` for its rules: never fabricate reality, never change his face, no text in images. To get images, start a job with T3's `delegate_task` (target `{ "providerInstanceId": "antigravity", "model": "gemini-4-neon", "options": { "thought_level": "high" } }`, `isolation: "shared"`, `mode: "async"`) and save under `public/lab/r4/<code>/gen/`. Existing assets you may reuse: `public/portrait.webp` (his real photo), the xray halftone frames in `public/lab/r3/front-xray/`, the truck photo plates in `public/lab/r3/workshop/photo/`, the squirro.com screenshots in `lab/r3/research/squirro-wayback/`.
- Never mention which AI model you are, anywhere: code, copy, comments or notes.
- Required on the page: his exact title, the CV one click away (`/lab/r3/cv/`), the contact form (Netlify contract above, `action` pointing at your own thanks route), a quiet link to Thoughts (`/lab/r3/thoughts/`), and visible doors to the three rooms.
- Quality floors: no horizontal overflow from 360 to 1920 px, text at least 13px on phones and 12px on desktop, AA contrast, full keyboard use with visible focus, a `prefers-reduced-motion` version that hides nothing, no console errors, and smooth frames.
- Record motion sheets with `lab/tools/motion-sheet.sh <url> <outdir> <name> 1440 900` and again at `390 844`, then judge them honestly. The bar: a big-tech hiring manager would want to talk to him, and an Awwwards juror would give it 8 or more.

## Hand back
- Your route, and `lab/r4/<code>/NOTES.md`: the idea in five sentences, the angle, type and colour choices, the portal moment, what you put in and left out, the word count, and honest scores.
- Screens in `lab/r4/<code>/screens/`.
- A short report with your 1440 and 390 first screens.
