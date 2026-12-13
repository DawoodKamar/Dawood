# Round 3 brief: a front page and three experiences

Read this first, then `lab/BRIEF.md` (the facts, which still apply in full), `lab/r2/BRIEF.md` (the craft bar, tools and content rules), `lab/r2/BRIEF-2b.md` (the jury's blocking fixes, which all still apply) and `lab/r2/IMAGES.md`.

## What changed, in Dawood's words

He saw the round 2 builds. "Very impressive, especially the hazardous one, well done and well thought out. But it still feels very busy and confusing." His new structure:

- **A front page that is light, with little copy, straight to the point,** written as if he's someone working toward upper-management roles. Professionally done, but still with a special moment. "Spend the same amount of time and attention on the front page... make it feel premium and almost award-worthy, just as a portal to the other experiences."
- **Experiences behind it.** When someone is curious about a past chapter, they step into the experience for it: hazardous waste, chemistry, and the truck workshop. "The front of the house looks professional... the experiences are what make it pop in the back, and when somebody stumbles upon it, it creates a bigger, satisfying response."
- **Trucks matter.** "I didn't see anything I love with the trucking experience. I spent a lot of time doing that, and it's unique to my identity."
- **No pink on the front page.** "I'm not super in love with the pink thing, especially on the front page. I don't mind it in the experience page, as it hints at the chemistry side." No ink drop or pink flood on the front page.
- **The headline is free.** "Don't feel like you have to stick with 'I run the web at Squirro, I used to fix trucks', it feels a bit silly sometimes." Write a better true line.

## Decisions already made

**Doors are visible, not hidden.** Every reviewer agreed: a pure Easter egg goes unfound and wastes the best work. On the front page, his career path is a short list of rows. The chemistry, hazardous waste and truck rows each carry a quiet but unmistakable "Step inside" door. A hurried reader can skip them; a curious one can't miss them.

**Experiences are short.** Each tells only its own chapter, not his whole career. The shape:
1. An opening screen that says what this is: the job, the years where known, and roughly how long the piece takes.
2. Three to five beats of the actual work, with one hands-on interaction the visitor does themselves.
3. One closing line that bridges to what he does today (one sentence, not a recap).
4. A door out: back to the same row on the front page, and on to the next experience.

60 to 90 seconds at a normal scroll. No CV data, no metrics tables, no contact form inside an experience. Cut anything that retells another chapter.

## The front page

**Reader:** a senior leader deciding in 30 seconds whether to keep reading, and a curious peer who might open a door. About 250 words in all.

**Content, in this order (you may refine it):**
1. His name, the exact title "Website & Product-Led Growth Lead at Squirro", "Switzerland", and one true positioning line you write.
2. Three or four proofs, real numbers only: conversion 0.6% to 5.1% (Q2 2024 to Q3 2025); about 590 live pages run end to end; launch pages from 16 critical accessibility errors to 0; the AI-agent workflow (about 20 skills, a weekly audit of about 220 pages). Use the exact wording rules in `lab/BRIEF.md`.
3. Selected work: two or three shipped pieces shown large, with credits in the text.
4. The career path as short rows, with the three doors.
5. How he works, in about six lines: he writes the spec and decides the architecture, then four gates, the last being "a person applies what the AI proposes".
6. A quiet link to Thoughts, the contact form (the Netlify contract in `lab/BRIEF.md`), and the CV one click away from everywhere.

**Craft bar.** This page is scored on the same Awwwards rubric as the experiences and must reach 8.0 on its own. Restraint is not an excuse for a template: the round 1 sites were rejected for exactly that look (headline, photo in a box, buttons, a strip of stats). Earn "premium" through:
- type with real character, set with care (scale contrast, tabular figures, optical sizes, no widows or orphans);
- a grid and spacing system you could defend line by line;
- motion that is quiet and exact: easing, timing and stagger chosen, not defaulted;
- details on hover and focus that reward attention;
- page transitions into and out of each experience that feel like opening a door, built from the row the visitor clicked.

**The special moment** must not be pink or an ink drop. It should hint that there is more behind the doors. One strong option the team liked: when a career row is hovered or focused (tapped on phones), a glimpse of that experience's world comes into the page, and clicking expands that glimpse into the experience. Propose something better if you have it, but keep it to one moment.

**Performance.** No WebGL or heavy script before the first interaction; load an experience's assets only when its door is approached. The front page should score 90 or more on Lighthouse performance on mobile.

## Shared chrome (every route)

- One type system and one set of controls across the site. Each experience may have its own art direction inside, but the chrome stays the same.
- In every experience, a fixed "Back to Dawood Kamar" control (Escape works too) returns to the same row on the front page with the scroll position restored, plus the CV pill and a "Next experience" link at the end.
- **The door transition is a trip into the past and back (Dawood's idea, 11 Dec).** Going through a door should feel like being taken back to where he was at that point in his life; coming back should feel like returning to the present, where he is today. Keep it grown-up: no wormholes, clocks or sci-fi effects. Carry it through what changes: light, colour temperature, grain, texture and sound, plus a quiet place-and-time stamp where it's true. For example, "Ontario, 2016" for hazmat and "Canada, 2018–2023" for trucks. The return brings back today's crisp, clean front page, with a small "Today, Switzerland" note. The transition takes about 1.2 seconds or less, never blocks input, and becomes a simple crossfade under reduced motion. Oscar builds the mechanism in the shared chrome; each experience supplies its own "arrival" state and look.
- Each experience has its own title, description and OG image, makes sense when opened from a shared link, survives a reload, and has a reduced-motion version.
- Everything in `lab/r2/BRIEF-2b.md` under "Fixes the jury requires" applies to every route.

## Truck workshop facts (keep it true)

Known: he was a licensed truck mechanic, 2018 to the end of 2023, through **his own business, DK Services** (confirmed by Dawood on 11 Dec). In the same business the software side grew (September 2018 to January 2024): at first it was mostly trucks, later mostly software. He built a work-order app to run his own business, then rolled it out to other mechanics (no count known, so give none). LinkedIn describes it as: he built a work-order web app for a fleet maintenance company, replacing its JotForm setup, and moved all its operational data across with zero downtime. As a freelancer he built the website for Sharp Truck and Trailer Repair. He's building a marketplace app that sends licensed mobile truck mechanics to drivers and dispatchers around Toronto: always "code-complete, not launched".

**In his own words (added 11 Dec):** he was a truck and trailer mechanic on 18-wheelers in Canada. He had his own service van and ran his own mobile service, doing service calls in yards and on highways, through Canadian winters, in cold and snow. He loved having his own van, business and tools, setting up and optimizing the van for the best work, and building workflows and work-order systems to get the most out of his time. He was the reliable expert who always knew how to deal with the situation.

So the room is **a mobile mechanic's van at work, not a shop bay**: the fitted-out van and its tool layout, a call coming in, a yard or highway shoulder in snow and cold, the diagnosis, the fix, the work order he designed for himself. The room's arc, all true (Dawood, 11 Dec): at first it was the van and the trucks; then he built software to run his own business; then other mechanics ran on it. The mechanic became the developer inside the same business, and that's the closing truth and the thread to today. Give no count of mechanics.

Don't invent specific anecdotes, brands, models, places or named repairs. Use the craft itself: diagnosis, inspection, air brakes, lights, torque specs and torque stripes, the work order, the van's shelving and bins. The business may be named (DK Services). Dates: 2018 to the end of 2023. Write his self-description as a feeling the room earns, not as a boast in the copy.

## Who builds what

All routes live under `/lab/r3/`. Write only in your own folders.

| Studio | Builds | Routes | Folders |
|---|---|---|---|
| oscar | Shared chrome, front page, CV, Thoughts, thanks, chemistry experience | `/lab/r3/`, `/lab/r3/cv/`, `/lab/r3/thoughts/` and `[slug]`, `/lab/r3/thanks/`, `/lab/r3/chemistry/` | `src/pages/lab/r3/` (except `hazmat/` and `workshop/`), `src/lab/r3/shared/`, `src/lab/r3/front/`, `src/lab/r3/chemistry/`, `public/lab/r3/shared/`, `public/lab/r3/front/`, `public/lab/r3/chemistry/`, `lab/r3/oscar/` |
| papa | Hazardous waste experience, plus a truck workshop sketch | `/lab/r3/hazmat/`, `/lab/r3/workshop/sierra/` | `src/pages/lab/r3/hazmat/`, `src/pages/lab/r3/workshop/sierra/`, `src/lab/r3/hazmat/`, `src/lab/r3/workshop-sierra/`, `public/lab/r3/hazmat/`, `public/lab/r3/workshop-sierra/`, `lab/r3/papa/` |
| tango | A truck workshop sketch | `/lab/r3/workshop/tango/` | `src/pages/lab/r3/workshop/tango/`, `src/lab/r3/workshop-tango/`, `public/lab/r3/workshop-tango/`, `lab/r3/tango/` |

The two truck sketches compete. The jury picks one (or a merge), and it becomes `/lab/r3/workshop/`. Point the front page's truck door at `/lab/r3/workshop/` for now.

**Shared chrome is oscar's first job.** Oscar writes `src/lab/r3/shared/` (layout shell, fonts, tokens, the Back control, the CV pill, the door transition hooks) with a `README.md` saying how to use it, then moves on. Other studios import it read-only. Until that README exists, use a local stand-in and switch to the shared one once it does. Ask for changes in your NOTES.md rather than editing it.

## Reuse

Copy freely from any earlier sandbox (`src/lab/a|b|c/`, `src/lab/r2/*/`, `public/lab/r2/*/`), but don't edit them. The oscar and papa round 2b folders hold useful parts: cut-out portraits, flask plates, 2× screenshots, a fluid simulation that rests when the ink is still.

## Rules

- Write only in your folders. Install packages only with `cd /home/devood/code/Dawood && flock lab/.npm.lock npm install <pkg>@<exact-version>`.
- No `npm run build`, no git commands that write, and don't start or kill servers. Dev runs at http://127.0.0.1:4321.
- Browser: `playwright-cli -s=<your codename> open --browser=chromium`.
- Images through nano banana per `lab/r2/IMAGES.md`. Never change his face. Back off on quota errors; if it still fails, write `lab/r3/<code>/image-requests.md`.
- Never mention which AI model you are.
- `screens/` folders stay out of git; keep anything worth committing elsewhere in your `lab/r3/<code>/` folder.
- Record motion sheets (`lab/tools/motion-sheet.sh`) at 1440×900 and 390×844 and judge them honestly. Keep going until you believe every jury seat would give 8.0 or more with no blocking finding.

## Hand back

Your routes; `lab/r3/<code>/NOTES.md` (what you built, what you cut and why, honest rubric scores per route, image prompts used); motion sheets and stills in `lab/r3/<code>/screens/`; and a short report of what's unfinished.
