# Round 6: Dawood Kamar's personal site, in your own direction

## What he wants, in his words (13 Dec)
> "My goal here is to have a portfolio that explains a bit about myself and somebody who's curious will open it and will learn about me. Then if I apply for a job, hypothetically in the future, if they visit my website, it should help boost my credibility. Based on results that I've delivered."

> "I like simplicity... lots of white space, easy to see, simple, like subtle, just easy on the eyes. Just simplicity is what I love."

> "The Awwwards standard is just a standard I hold myself to whenever I'm building a website. So we shouldn't force it, we shouldn't feel fake and... just over the top."

> "I like the idea of having little hidden Easter eggs here and there, while maintaining the professional."

He reviewed every earlier version (http://127.0.0.1:4322/lab/versions/; the routes are in `src/lab/versions.ts`, and all the source code is in this repo). Here is what he said about them:
- **The original redesign (`/`)** was his own idea: simple, lots of white space, subtle. He chose the type himself (Audiowide headings, Syne body) because it felt unique, and he accepts that the body text isn't the most readable.
- **Round 1: scrap it.** Nothing there works for him.
- **Round 2: kilo's animation took over his face and made it look disturbing.** "Don't ever do that, ever, again."
- **Round 3, `/lab/r3/`, stands out.** The ink portrait of him (`public/lab/r3/front/portrait-graphite.webp`) is "really cool", and the page is simple and close to his original.
- **Round 4: relic (`/lab/r4/relic/`) is "a good angle".**
- **Round 5 looked more interesting, different and unique,** so keep pushing that energy.
- **The metric was everywhere.** From round 3 on, every version was "hooked on" 0.6% → 5.1% as the main thing. He finds that overkill. Results belong on the site for credibility, but in proportion, as one proof among several. They are not the hero.
- **The past may be too much.** His years before the web (hazardous waste, chemistry, trucks) may have been holding the site back. At least one of your versions leaves the past out completely.

Earlier briefs prescribed too much, and every studio ended up with the same page. This one doesn't. You decide the idea, the structure, the type and the motion.

## What the site must do
- **Who he is.** A curious visitor learns who he is and what he does now, how he works (he directs AI agents and approves what ships), and what he has delivered.
- **Credibility.** A hiring manager who lands on it comes away more confident in him, because the results are real and dated.
- **Writing.** Thoughts (writing) is coming back. Make it visible and give it a home that will last.
  - Read posts from the `blog` content collection. Include drafts in your lab page so he can see the section with posts in it, and label them as drafts.
  - Right now there are two drafts, so the section should also look right with one or two posts.
- **Contact.** People can get in touch, and the CV is one click away.
- **Craft.** It should be crafted to his own Awwwards standard: the craft is felt, not shouted. Small Easter eggs are welcome; the versions archive could be one of them. Don't overthink it.

## What you have
- **Facts:** `lab/BRIEF.md` is the only source of facts and numbers; read its "Facts you may use". Note the corrected truck years: he was mostly a mechanic 2018 to 2020, then mostly built the work-order app and made it available to other mechanics until 2024.
- **Dated evidence of the conversion work:** `lab/r3/research/squirro-wayback/EVIDENCE.md`.
- **Real photos:**
  - `public/portrait.webp`;
  - the ink portrait `public/lab/r3/front/portrait-graphite.webp`;
  - the lake photos in `public/lab/c/img/`;
  - the plates under `public/lab/r3/`.
- **Pages you can link to:**
  - the CV at `/lab/r3/cv/`;
  - Thoughts at `/lab/r3/thoughts/`;
  - three rooms about his past, which you may link or leave out: `/lab/r3/chemistry/`, `/lab/r3/hazmat/` and `/lab/r3/workshop/`.
- **Libraries:** gsap (all plugins), lenis and three are installed. Don't install anything.
- **Images:** if you need a new one, generate it with Gemini's image model through T3's `delegate_task`; the rules are in `lab/r2/IMAGES.md`.
- **Browser:** `playwright-cli -s=<code> open --browser=chromium <url>`. The dev server is at http://127.0.0.1:4321.

## Rules that don't bend
- **Facts:** only from `lab/BRIEF.md`.
- **Title:** exactly "Website & Product-Led Growth Lead at Squirro", never "Head of Web".
- **Location:** he lives in Switzerland. Never name a city as where he lives.
- **Never write:**
  - "Devood";
  - "hand-coded";
  - agency, startup, clients, revenue or pricing words;
  - which AI model you are.
- **Wording:** side projects and freelance work are fine. The marketplace app "launched and was used for a while".
- **His face:**
  - Never warp, melt, displace, morph or otherwise take over his face or portrait, and never alter it.
  - Faithful renderings like the ink portrait are fine.
- **Images and colour:** real-world scenes must look photographic, not illustrated. No pink on the front page.
- **Contact form:** `<form name="contact" method="POST" data-netlify="true" netlify-honeypot="bot-field" action="<your thanks route>">` with a hidden `form-name`, a `bot-field`, and fields `name`, `email` and `message`. Fields must look like fields.
- **Floors:**
  - no horizontal overflow from 360 to 1920px;
  - phone body text at least 16px and nothing under 13px;
  - AA contrast;
  - full keyboard use;
  - a reduced-motion version that hides nothing;
  - no console errors;
  - smooth on a phone.
- **Where you may write:** only in `src/pages/lab/r6/<code>/`, `src/lab/r6/<code>/`, `public/lab/r6/<code>/` and `lab/r6/<code>/`. The one exception is appending entries to `src/lab/versions.ts`.
- **What you may not do:** build, write to git, or start or stop servers.

## Habits that made earlier versions look alike
Don't spend your freedom on these unless the idea truly needs one:
- a giant metric counter or "0.6% → 5.1%" as the hero;
- the name as a condensed all-caps logotype;
- a fixed bottom dock bar;
- perforated paper, tickets and stamps;
- spec-sheet grids;
- monospace data labels, ALL-CAPS eyebrows, "01 / 02 / 03" section numbers and "A · B · C" meta strings;
- an italic or coloured accent word in a headline;
- pill buttons with "→";
- a cream background with a serif;
- near-black with one acid accent;
- SaaS card grids;
- a fade-and-slide-up on every section;
- a hero widget sitting on a CV.

Before you write code, write a short plan in your NOTES: 4–6 colours, type roles, and a rough wireframe for phone and desktop. Check the plan against this brief, and revise anything generic before you build. While you build, take screenshots and critique them. Spend your boldness in one place.

## Your versions
Make three versions, each at its own route. Never overwrite one.
1. **`v1`: simple.** Forget everything else and start from his taste: white space, subtle, easy on the eyes, one or two quiet moments of real craft.
2. **`v2`: blank.** No past at all: no trucks, hazmat, chemistry or rooms. Just who he is now, what he does, what he has delivered, his writing and how to reach him.
3. **`v3`: your own direction.** It can be close to round 5's energy or the relic angle, or something nobody has tried. It is still simple at heart.

**Register each version** by appending it to `src/lab/versions.ts` with the round label your task gives you and an angle that starts with the lane ("Simple:", "Blank:" or "Free:"). Then run `node lab/tools/version-shots.mjs http://127.0.0.1:4321 <id>`.

## Done means
- **Checked:** you have looked at every version yourself, on a phone (390×844, touch) and on a desktop, in motion. You compared it with his original (`/`) and the r3 front (`/lab/r3/`), and fixed what fell short.
- **The question:** would Dawood, who loves simplicity, open this on his phone and feel it is his?

When you're done:
1. Write `lab/r6/<code>/NOTES.md`: the idea behind each version in a few sentences, what you took from earlier versions, and what you'd still change.
2. Report back with the three phone and desktop first screens.
