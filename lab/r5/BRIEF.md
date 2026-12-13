# Round 5: build a front page that wins Site of the Day

## The goal
Build the front page of Dawood Kamar's personal site. Two things count:
1. A big-tech or AI-lab hiring manager understands within seconds who he is, what he owns and the proof, and wants to talk to him.
2. A calibrated Awwwards jury, judging on a phone and on a desktop, votes it Site of the Day.

The last round's winner fell short. A lenient internal council called it ready; Dawood opened it on his phone and called it "a big downgrade... really shameful... You had way better versions before." So:
- It has to be clearly better than **every** earlier version, on a phone first. Dawood reviews on his phone.
- The jury won't accept "clean and safe". It needs a real idea, art direction and a motion system with finish.

## What you have
- **Every earlier version**, with phone and desktop screenshots: http://127.0.0.1:4322/lab/versions/. The list and routes are in `src/lab/versions.ts`, and all of their source code is in this repo, under `src/pages/` and `src/lab/`. Study the best ones and take anything that works. It's all Dawood's.
- **The jury's baseline**: `lab/r5/jury/BASELINE.md`. Each juror calibrated on real recent Sites of the Day, then scored every version. It covers what the best versions got right and what a new version must do to win. Read it before you settle on a direction.
- **The facts**: `lab/BRIEF.md`. This is the only source of facts and numbers. Don't invent any.
- **Positioning**: `lab/r3/FRONT-BRIEF.md` ("Pass 3") and `lab/r3/RESEARCH-hiring.md`. Lead with an engineer who owns a business metric; 0.6% → 5.1% is the proof.
- **The dated conversion evidence**: `lab/r3/research/squirro-wayback/EVIDENCE.md`, with screenshots.
- **The three rooms** about his past, reached through doors from the front page: `/lab/r3/chemistry/`, `/lab/r3/hazmat/`, `/lab/r3/workshop/`. The shared door trip is in `src/lab/r3/shared/` (see its README). Copy it into your own folder if you want a different trip.
- **A design skill** worth reading: `lab/r5/skills/frontend-design.md`.
- **Tools**: gsap (all plugins), lenis and three are installed. For images, use Gemini's image model through T3's `delegate_task`; the rules are in `lab/r2/IMAGES.md`. Real photos: `public/portrait.webp` and the plates under `public/lab/r3/`. Browser: `playwright-cli -s=<code> open --browser=chromium <url>`. Motion sheets: `lab/tools/motion-sheet.sh`.

## What Dawood has said
- On the audience: "If I were in theory to apply for a job at Google or OpenAI... they can see: hey, this is somebody who knows what they're doing and it's worth hiring."
- On priorities: "The messaging should be the number one priority."
- On the look: he likes bold, readable type on a light background, and called it "easiest to read".
- On his portal idea: a portal to the past, with subtle hints that "should not take over the experience and the messaging". He wants a real portal moment into each room, "like a portal kind of glitch that takes you to that room".
- On scale: "Go nuts, go crazy", with ambition in the idea and the craft, never noise. He has rejected busy designs twice.

## Rules that don't bend
- **Facts**: only from `lab/BRIEF.md`.
- **Title**: exactly "Website & Product-Led Growth Lead at Squirro", never "Head of Web".
- **Location**: he lives in Switzerland; never name a city as where he lives.
- **Never**: name "Devood", say "hand-coded", or mention which AI model you are, anywhere.
- **Colour**: no pink on the front page.
- **Images**: real scenes must look photographic, not illustrated. Never alter his face.
- **The page must have**:
  - his exact title;
  - the CV one click away (`/lab/r3/cv/`);
  - a quiet link to Thoughts (`/lab/r3/thoughts/`);
  - visible doors to the three rooms;
  - the contact form: `<form name="contact" method="POST" data-netlify="true" netlify-honeypot="bot-field" action="<your thanks route>">` with a hidden `form-name`, a `bot-field`, and fields `name`, `email`, `message`.
- **Floors**:
  - no horizontal overflow from 360 to 1920px;
  - phone text at least 13px;
  - AA contrast;
  - full keyboard use;
  - a reduced-motion version that hides nothing;
  - no console errors;
  - smooth frames on a phone.
- **Where you may write**: only in `src/pages/lab/r5/<code>/`, `src/lab/r5/<code>/`, `public/lab/r5/<code>/` and `lab/r5/<code>/`. The one exception is appending entries to `src/lab/versions.ts`.
- **What you may not do**: build, write to git, or start or stop servers. The dev server is at http://127.0.0.1:4321.

## Keep every version
- **New folder for every pass.** Build each pass at `/lab/r5/<code>/v1/`, then `/v2/`, and so on. Never overwrite a version Dawood might want to compare.
- **Register each version** by appending it to `src/lab/versions.ts` with round "Round 5 (Astra)". Then run `node lab/tools/version-shots.mjs http://127.0.0.1:4321 <id>` to add its screenshots to the versions page.

## Done means
The page is built and you have looked at it yourself:
- on a phone (390×844, touch) and on a desktop;
- recorded in motion;
- side by side with the best earlier versions and with the real Sites of the Day the jury calibrated on.

You then fixed what fell short and kept going until you believe the jury will vote it Site of the Day.

Write `lab/r5/<code>/NOTES.md` with:
- the idea in five sentences;
- what you took from earlier versions;
- the versions you made and what changed between them;
- honest scores against the jury's anchors.

Report back with your phone and desktop first screens.
