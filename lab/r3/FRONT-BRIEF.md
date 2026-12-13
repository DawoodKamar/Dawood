# Front page rethink

Three studios each design a full front page. Dawood picks one.

## Why

Dawood saw the round 3 front page at `/lab/r3/` and said, in his words:

> "I'm not totally in love with the home page. I'm not loving the serif font and the general feel and vibe. The home page should really promote me in this world as an AI developer, AI tool user, optimizer, product growth person."

> "If I were in theory to apply for a job at Google or OpenAI or whatever big tech company and they see my profile, they can see: hey, this is somebody who knows what they're doing and it's worth hiring."

So the current page is well made but has the wrong character. It reads as a calm editorial magazine. It should read as **a builder who ships with AI and moves numbers**.

## The reader

A hiring manager or senior engineer at a frontier AI or big-tech company. They have 30 seconds, they have seen a thousand portfolios, and they can tell real work from decoration. What convinces them:

- **Rigor.** Evaluation sets, tests and CI gates, plus "the AI proposes, a person applies".
- **Shipped outcomes, with numbers.** Conversion from 0.6% to 5.1%, about 8x.
- **Range.** Growth, product and front-end work at Squirro, AI systems on the side, and hardware-level resourcefulness from his past.
- **Taste.** The page itself is evidence: fast, precise, accessible, and with one moment that shows craft.

What loses them: buzzwords, decoration that hides thin content, slow pages, anything busy or confusing.

## What stays

- Facts: `lab/BRIEF.md`, which was updated on 11 Dec. Read its "Side projects and freelance work" section again. **Side projects and freelance sites are now fully showable.** Dawood says they don't conflict with his contract and he's proud of them. **The marketplace app launched and was used for a while.** Never name "Devood".
- His exact title, "Website & Product-Led Growth Lead at Squirro", and Switzerland with no city.
- The career path with **visible doors** to the three experiences (chemistry, hazardous waste, trucks), built with the shared door mechanism in `src/lab/r3/shared/` (read its README). The door rows must work exactly as they do on `/lab/r3/`. The past chapters are the "and he also has this story" layer. They are not the headline.
- The CV one click away, the contact form (the Netlify contract in `lab/BRIEF.md`), and a quiet link to Thoughts.
- No pink anywhere on the front page.
- Everything under "Fixes the jury requires" in `lab/r2/BRIEF-2b.md`: no gating, contrast and size floors, phones, reduced motion, frame budget.

## What changes

- **Character.** It should feel contemporary, technical and precise: the world of AI tools and product growth.
- **Type.** No serif as the primary voice. Choose the type deliberately, for example a strong grotesk with a technical mono for data. If your direction needs different shared chrome (pills, stamps), say so in NOTES.md. The shared chrome would follow the winning page.
- **Content.**
  - **Lead with who he is today:** he builds with AI and grows products.
  - **Show the work as evidence.** Squirro outcomes (conversion, the AI-agent web workflow, the AI chat with its streaming renderer, the Demo Center and its AI demo skill, answer-engine visibility). Side projects:
    - the multi-tenant platform (217 PRs, 1,628 tests, CI gates);
    - the French AI phone agent (52 of 60 at a median 1.3 s);
    - the on-device Mac tools;
    - the marathon app with a local model;
    - the home-server LLM setup;
    - the marketplace app;
    - the freelance sites (for example 11.6 MB to 0.8 MB, and a 2 KB WebGL shader).
  - **Choose; don't list everything.** About 350 words.
- **The special moment** must show his world, AI and optimization, not decorate it. One moment, done perfectly.

## Three lenses

Each studio takes a different lens so Dawood gets real options. The look is yours to decide.

- **uniform: "The system."** His way of working is the hero: spec, then agents, then gates, then a person applies, then shipped. The special moment makes that system visible and live, with real numbers flowing through it.
- **victor: "The operator."** The growth and optimization mind is the hero: baselines, deltas and the before and after of things he moved (conversion, page weight, performance, accessibility, answer-engine visibility). The special moment makes a number move in a way that teaches something.
- **whiskey: "The builder."** Range and shipped work are the hero: what he has built with AI, at work and on his own, presented the way the best engineers present their work. The special moment is yours to invent.

## Your sandbox

| Code | Route | Folders |
|---|---|---|
| uniform | `/lab/r3/front/uniform/` | `src/pages/lab/r3/front/uniform/`, `src/lab/r3/front-uniform/`, `public/lab/r3/front-uniform/`, `lab/r3/uniform/` |
| victor | `/lab/r3/front/victor/` | `src/pages/lab/r3/front/victor/`, `src/lab/r3/front-victor/`, `public/lab/r3/front-victor/`, `lab/r3/victor/` |
| whiskey | `/lab/r3/front/whiskey/` | `src/pages/lab/r3/front/whiskey/`, `src/lab/r3/front-whiskey/`, `public/lab/r3/front-whiskey/`, `lab/r3/whiskey/` |

You may import the shared chrome from `src/lab/r3/shared/` read-only, and copy anything from `src/lab/r3/front/` and earlier sandboxes.

**Doors.** Door links must point at the real rooms (`/lab/r3/chemistry/`, `/lab/r3/hazmat/`, `/lab/r3/workshop/`). The shared Back control returns to `/lab/r3/`, not to your sketch. That's expected while you sketch, so don't fix it in shared code.

## Rules

- Write only in your folders.
- Install packages only with `cd /home/devood/code/Dawood && flock lab/.npm.lock npm install <pkg>@<exact-version>`.
- No `npm run build`, no git commands that write, and don't start or kill servers. The dev server is at http://127.0.0.1:4321.
- Use `playwright-cli -s=<code> open --browser=chromium`.
- Images go through nano banana per `lab/r2/IMAGES.md`. Never change his face. The ink portrait at `public/lab/r2/lima/gen/portrait-ink.webp` and the cut-out `public/portrait.webp` exist. Use them only if they fit your direction.
- Never mention which AI model you are.
- Record motion sheets (`lab/tools/motion-sheet.sh`) at 1440×900 and 390×844 and judge them honestly. The bar: a big-tech hiring manager would want to talk to him, and an Awwwards juror would score it 8 or more.

## Hand back

Your route, `lab/r3/<code>/NOTES.md` (the idea, type choices, what you put in and left out, honest scores), screens in `lab/r3/<code>/screens/`, and a short report.

## Pass 2 (11 Dec, evening): Dawood's reaction to the three pages

> "The messaging is definitely better. It's definitely leaning more into work and achievements in AI agents and the future. I do agree it's still text heavy. In the design directions, nothing has blown me away yet. But I agree with your analysis of each of them. The inked image of me from the version you started with was kind of cool, a total character, but it doesn't fit any of the styles and you should not use it [he later clarified: use it if it fits]. Let's trim down the words while still delivering the message, and see where we land."

My analysis, which he agreed with:
- whiskey is the boldest and most AI-native, but long and plain lower down.
- uniform shows how he works most convincingly and is the most original idea, but runs to 525 words.
- victor is the safest, clear and credible, but closest to a polished SaaS template.

**Pass 2 rules (all three studios):**
1. **Word budget: 220 words at most**, counted as `document.querySelector('main').innerText` split on whitespace, with the contact form's field labels and errors excluded. Every label, caption, pill and door line counts. Report the count in NOTES.md. Let numbers, visuals and the one moment carry the message; every sentence has to earn its place.
2. **Make it blow him away.** Keep your lens and your strongest idea, then push the craft to Site of the Day: scale, a motion system across the whole page (not just one widget), and type set with conviction. Cutting words should leave room for the design, not leave a gap. Don't make it busy; he has rejected busy twice.
3. **Steal freely** from the other two pages if it makes yours better. The links are http://127.0.0.1:4321/lab/r3/front/uniform/, /victor/ and /whiskey/.
4. **The ink portrait is welcome if it fits** (correction from Dawood): "I like using it. It'd be cool. But only if it fits." Use `public/lab/r2/lima/gen/portrait-ink.webp` only if it truly belongs in your art direction. A real photo, or no face, is also fine.
5. Everything else in this brief still holds: the doors, the CV, the contact form, no pink and the jury fixes.

## Pass 3 (11 Dec, night): positioning from research, his look preference, and a fourth "portal" page

Read `lab/r3/RESEARCH-hiring.md` in full first. Two research rounds checked what big-tech and AI-lab hiring managers look for. **Messaging is the number one goal of the front page.** In Dawood's words: "the messaging should be the number one priority... who I am, accomplishments and matching what recruiters would be looking for."

**Positioning (all studios):** an engineer who owns a business metric. The builder leads and the business number is the proof. Don't pitch "leader" (the leadership roles at these companies want 10+ years or people management) and don't pitch pure developer (that throws away the funnel number).

1. **Hero:** a builder verb first, the metric right after. For example, he builds where buyers find and try the product, and owns the number it moves. State his exact title and say plainly that he is a one-person web team. "I build with AI" alone is the minimum expected now, not a differentiator.
2. **First proof:** 0.6% to 5.1% conversion, shown together with what he built to get there (the Demo Center, 19 demos on one shared tour system, and the conversion experiments). **The experiments behind the 8x** are the gap the research flagged. An agent is building dated before/after evidence from the Wayback Machine at `lab/r3/research/squirro-wayback/EVIDENCE.md`, with screenshots alongside. If it exists when you start, use it. If not, leave a clearly marked slot and I'll send it when it lands. Dawood's list of the levers: design changes, A/B tests, layout changes, a two-step form versus one long form, campaign promotion on the site and other conversion work.
3. **Second proof:** the agent system as engineering leverage, shown by what it produced, not by the fact that it exists. **Drop "I manage AI agents the way I would manage a team"**; readers don't count it as leadership. Keep "The AI proposes. A person applies." and put a real gate story right under it: after a 37-minute outage on his platform he added the check that would have caught it (the CI check that opens every page before a release).
4. **Third proof:** shipping discipline: mobile performance 58 to 92, accessibility errors 16 to 0, 217 PRs through CI, tests from 707 to 1,628. Keep the Neo launch (33 pages in five weeks, zero broken links), framed as launch engineering.
5. **The pre-AI line:** "Shipping software other businesses use since 2018." Put it next to the work-order app or on the Path, never in the hero. Never write "hand-coded", "real coding", "not dependent on AI" or anything aimed at vibe coders.
6. **Lower down:** the pre-tech path (one line saying the work-order app was the first software he shipped, used by other mechanics and a fleet company), the freelance sites, and the side projects. **Remove** the one-month AI-visibility gain (8.2% to 10.8%); it reads thin.
7. **Words:** 240 at most, counted as in pass 2.

**Look:** of the three pages, Dawood likes **uniform's** look best: "bold light tech, bold text, light background. I find that the easiest to read and the messaging is clear." uniform keeps it. victor and whiskey keep their own directions, but readability comes first, and moving toward a light ground is allowed.

**The portal idea (Dawood's, built by the new studio xray as an alternative; the others may borrow subtle hints but don't have to):**

> "I envisioned it as a portal to the past... the general feel or vibe can be like a portal glitching to the past. Then if you open the portal to the past, you get those flashbacks of where I was to get to where I am right now. There can be subtle hints and a subtle portal feel, but it should not take over the experience and the messaging. The messaging should be the number one priority... At some point I had a vision of my portrait, then in a subtle way putting a lab coat on me, or a hard hat, or a safety vest, to show little glimpses of where I was. These are ideas. Maybe the portrait one pushes it too far."
