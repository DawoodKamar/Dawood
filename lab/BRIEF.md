# Build-off brief: a personal site for Dawood Kamar

Three contestants each build their own version of the same site. A review panel ranks them blind, so build the best site you can and don't mention which AI model you are anywhere (code, copy, comments or notes).

## What Dawood asked for

His words, lightly cleaned up:

> We no longer want a blog-style website. I don't have much interest in blogging right now. I'd like the site to be more of a showcase of who I am and what I do. I don't want it to feel too much like a portfolio, but it should highlight who I am and what I do. Keep the blog in case I want to revive it, but it shouldn't be the core feature. We can keep the current fonts and items or not, so explore changing them. I'm not looking for a job, but someone should be able to see what my interests are and how I work. If I do decide to apply for a job, the site should be ready for that too. It should have at least one wow-factor moment, but not be overwhelming. It should feel like it belongs to a talented creative person. Think Awwwards-worthy. Let's experiment.

What that means in practice:

- The site is about a person: who he is, what he does, how he works, what he cares about. A grid of project thumbnails is not the main event.
- It must be job-ready without looking job-hunting. A recruiter landing on it should find his current role, what he is good at, proof links and a clean CV within 30 seconds.
- Writing ("Thoughts") stays as a quiet, secondary section. Right now it has zero published posts (two drafts), so it must look fine empty.
- One clear wow moment. Craft everywhere else. Restraint beats spectacle.

## Facts you may use

Use only these facts and numbers. Don't invent hobbies, quotes, testimonials, clients, awards, dates or figures. If a section needs something that isn't here (a testimonial, a photo of the work), leave a visible, clearly marked placeholder like `[TODO: quote from a colleague]` instead of making it up.

### Who he is

- Dawood Kamar. **Lives in Switzerland.** Never name a city as where he lives, and never say he lives in Zurich. (Squirro is based in Zurich. That's the company, not his home.)
- **Website & Product-Led Growth Lead at Squirro**, an enterprise AI company, since November 2026. Use this exact title. Never write "Head of Web". The opening line "I run the web at Squirro." is fine as a headline, but any line that states his title must use the exact title.
- At Squirro since May 2024. He joined as Creative Website Developer to lead the overhaul of squirro.com, then was Website Manager and Developer (May 2024 to November 2026), then took the current role.
- His name in Arabic, as he spells it: داوود قمر (use this exact spelling on any Arabic page). **Dawood, 14 Dec:** the Arabic name shown on its own (as a signature trick) feels forced. Only use it as part of a real language switch for the whole site.
- Languages: English and Arabic (native), French (working level; he has shipped French-language sites and a French-speaking phone agent).
- An unusual path into the web (dates from his public LinkedIn):
  - B.Sc. in Chemistry, Toronto Metropolitan University, 2009 to 2014.
  - Environmental Specialist Assistant at Covanta Durham York Energy Centre (October 2015 to January 2016): ash sampling, emissions-monitoring data review and spill response at an energy-from-waste facility.
  - Chemical/Environmental Field Service Technician at Aevitas Inc. (September 2016 to September 2018): packed, transported and documented hazardous waste for recycling across Ontario, including spill response and site safety inspections.
  - **Corrected by Dawood, 13 Dec:** he was mainly a hands-on truck mechanic from 2018 to 2020. From 2020 to 2024, in the same business, he was mainly developing the work-order app and making it available to other mechanics. Never imply he was only a mechanic until 2024 and only then started developing.
  - Licensed truck and trailer mechanic on 18-wheelers in Canada, mainly 2018 to 2020, through his own business, DK Services: his own service van and a mobile service, with service calls in yards and on highways through Canadian winters. He fitted out and optimized the van himself and built his own workflows and work-order systems. He finished wheel nuts with a click-type torque wrench and fitted wheel-nut indicators (no paint stripes).
  - In the same business, the software side grew over time (DK Services; his LinkedIn title is Technical Lead and Software Developer, September 2018 to January 2024). Mostly trucks 2018 to 2020; mostly software 2020 to 2024. He built the work-order app to run his own business, then rolled it out to other mechanics. It replaced the JotForm setups that both his own business and a fleet maintenance company were running on (confirmed by Dawood, 11 Dec). LinkedIn describes it as: built a custom work-order web app for a fleet maintenance company, replacing its JotForm setup. React, Next.js and JavaScript, REST APIs, a data layer on Prisma, MySQL and PlanetScale with role-based access control. He migrated all operational data from JotForm with zero downtime.
  - Freelance web developer in Toronto (January 2023 to May 2024): a business website for Sharp Truck and Trailer Repair (React, TypeScript, Tailwind, technical SEO), and a WordPress content site for the Call of Duty community that he built and ran (later moved to a static site, codscope.com).
  - Squirro since May 2024.
  - Earlier, while studying: customer care at Tim Hortons (2009 to 2014, sometimes as acting supervisor) and a year co-running a small independent delivery business (2013 to 2014). Optional colour, use sparingly if at all.
- Studying Computer Science part-time (IU International University of Applied Sciences, started January 2022). Don't call it a finished degree.
- Few web leads have handled hazardous waste or run a workshop floor. That background explains a lot of how he works.

### How he works

His own description, usable nearly as is:

> I manage AI agents the way I would manage a team. I write the spec and decide the architecture. Then I set the gates: tests, a CI check that opens every page before a release, evaluation sets for anything a model decides, and a rule that the AI proposes and a person applies.

- He works as a one-person web team, using AI agent workflows he builds himself.
- On his side projects he reviews what agents propose and approves what merges. He confirmed "kinda yes" to merging every pull request himself, so say "I approve what ships", not "I merge every PR".
- He cares about measured results: performance scores, page weight, accessibility errors, broken links. Numbers over adjectives.
- He writes plainly. On one independent project he wrote 106 plain-language release notes in six weeks so a non-technical partner could follow every change. After a 37-minute outage he added the check that would have caught it.
- Most of his code is written by AI agents under his direction. Say he "specified, directed, tested and shipped" things. Never say "hand-coded".

### The day job at Squirro (public-safe)

- Runs squirro.com end to end: about 590 live pages, the interactive product demos and the Demo Center, SEO and AI search visibility, and the design system. In his words: "I own squirro.com and the parts of it where buyers find, explore and try Squirro's products on their own, before they talk to sales."
- When he joined, squirro.com had a low conversion rate, slow pages and messaging the company had outgrown. He led the redesign and rebuild in HubSpot CMS with designers, marketing, product and content writers, and set up HubSpot for lead capture, automation and analytics.
- Conversion (public on his LinkedIn): the page-view-to-submission rate went from 0.6% to 2.4% in his first year (Q2 2024 to Q1 2025), about 4x, and reached 5.1% by Q3 2025, about 8x where it was when he joined.
- Conversion work behind the 8x (confirmed by Dawood, 11 Dec; dated evidence in `lab/r3/research/squirro-wayback/EVIDENCE.md`): he stripped the demo page's navigation and put the form above the fold with logos and testimonials (by June 2024), cut the site to one conversion goal, "Book a Demo" (June 2024), ran a campaign bar above the nav that changed about monthly (22 messages from May 2024), rebuilt the homepage with a demo form that opens in place (autumn 2024), then moved toward proof and self-serve: testimonials, interactive tours, use-case cards linking to the demo (demo links 4 to 14), demos embedded on the homepage, and the Demo Center as the main hero button. The demo form went from one step with 8 required fields to two steps, with only email on step 1. He A/B tested continuously across layout, pictures, headlines, buttons and forms ("too many to count"), so present testing as a practice, not one test.
- **Dawood, 14 Dec: leadership and go-to-market (under-told in every version so far).** He is part of Squirro's marketing team and works on strategy and go-to-market. He is involved in the decisions on how Squirro is marketed, how it goes to market, how to build product-led growth, how Squirro is communicated (the messaging) and the campaigns. The web is one part of his job. The other big part is this strategic and communication work, and his next role may lean more that way than technical. Give it real weight, at least equal to the web build. State it at this level. Don't invent decisions, campaign names, numbers or internal strategy. Existing facts can serve as evidence: cutting the site to one conversion goal, a campaign bar with 22 messages from May 2024, the move toward proof and self-serve (Demo Center as the main hero button), rewriting the 14 agent pages as direct answers, the web go-to-market strategy for the Neo launch, and the 0.6% to 5.1% result.
- **Dawood, 14 Dec (cont.): many hats.** He works closely with sales, sales enablement and product, and takes part in product decisions and direction, including the product-led growth product. In his words: "I wear many hats." On the site, write it as wearing many hats across marketing, sales, sales enablement and product. Don't use the word "startup". Existing evidence: the AI skill that turns a seller's description of a prospect meeting into a tailored, clickable demo (sales enablement), the Demo Center, where buyers try the product before they talk to sales (product-led growth), and the Chrome extension colleagues use to file Jira tickets. Invent no other specifics.
- **Dawood, 15 Dec: corrections. These override anything above.**
  - **His hats.** His work with sales *is* sales enablement, so don't list "sales" and "sales enablement" as two hats. With product, he does product positioning and demo generation related to the website. He does **not** work on the product itself (yet; maybe in his future). Other areas that are fair to list: technical SEO and AI answer-engine visibility (agent visibility).
  - **Don't credit him with the free trial.** Both removing it and the "one goal / Book a Demo only" choice were company decisions. He had nothing to do with removing the free trial. Personally he would bring it back as a product-led growth approach. Don't present "one goal" or the trial removal as his decision or as an achievement.
  - **Don't mention removing navigation from the demo page.** It was pushed on him and he doesn't like it. Don't mention the demo form either.
  - **Conversion (0.6% → 5.1%)** stays a result he can show. Credit it to UX, layout, design, messaging and continuous testing, not to navigation removal, the single goal or the trial.
  - **How he works with AI.** Never write "my agents write most of my code" or anything that makes him sound like he doesn't know what the agents do. Frame it as: he lays the foundations (architecture, spec, standards, gates), AI agents take on the manual steps, and the work moves faster. He stays the one who decides and approves.
  - **Ownership of website decisions (confirmed by Dawood, 15 Dec):**
    - Making the Demo Center the main homepage button: "That's definitely me." This is his strongest decision, so lead with it.
    - Rewriting the 14 agent pages for AI answer engines: yes, "in collaboration with the SEO consultant". Always credit that collaboration.
    - Running the campaign bar is true but "really not impressive". Don't feature it as a headline decision.
  - **His role areas (Dawood, 15 Dec: "look at my CV and see what's relevant"):** always name marketing strategy and go-to-market, sales enablement, product positioning and demos for the website, and technical SEO and AI search visibility. These are approved public facts from his CV:
    - He wrote the web go-to-market strategy for Squirro Neo: an 11-competitor benchmark, category positioning and an evidence-rated claims register.
    - Sales enablement: the seller AI skill ("Demo Studio") lets salespeople describe a meeting and get a tailored, clickable demo in 5 languages, with a talk track.
    - Before the new homepage, he benchmarked 7 competitor homepages and surveyed about 190 live homepages.
    - Still don't mention internal briefs for leadership or investors.
  - **Water motion:** no visible pause button on the first screen. Reduced motion stills it automatically. Meet WCAG 2.2.2 with a small toggle in the footer.
  - **Side projects:** the French phone agent sits next to the platform's voice receptionist and reads as redundant. Don't give it its own exhibit next to the platform.
  - **Meeting transcriber.** Drop the speaker-accuracy figures and the glass-walled room. They aren't impressive or relevant to him. The tool may still be listed by name.
- Built the squirro.com style guide that every new page starts from.
- Led the website side of the Squirro Neo product launch: rebuilt 33 pages in four release blocks over five weeks (6 November to 9 December 2026). Each page was staged, audited and compared with the prototype to within 2px before going live. Built a 38-page clickable prototype first and took it through 79 recorded review rounds. Zero broken links at launch. AI agents worked on the build under his direction (confirmed by Dawood, 11 Dec).
- **Dawood, 14 Dec: the Neo relaunch is going site-wide.** The first 33 pages launched in Dec 2026, and he is working towards rolling the new look and system out across all of squirro.com, expected by 2027. In drafts, present Neo as the site-wide relaunch he is leading (rolling out, site-wide by 2027). Don't make "33 pages" the headline. He likes it when the page shows the **scale** of what he runs: about 590 live pages.
- New homepage: shortened from 13,080px to 8,309px with no claims lost.
- A lightweight template system took the blog's mobile performance score from 58 to 92 and its Largest Contentful Paint from 6.0s to 2.7s.
- Built the Squirro Demo Center in React and TypeScript: interactive guided product demos on sample data. He moved 19 of them onto one shared guided-tour system, so one fix ships to every demo. Also built an AI skill that lets sellers describe a prospect meeting and get a tailored, clickable demo.
- **Dawood, 14 Dec:** he is proud of the Demo Center, and it brings in more qualified leads (buyers try the product before they talk to sales). There is no public number for this, so state it in words and invent no figure.
- Shipped the site's first AI chat, with a renderer that turns streaming AI output into charts and page elements as it arrives.
- Added structured data to 31 templates. Set up tracking for visibility in AI answer engines, which rose from 8.2% to 10.8% in a month.
- An audit-and-fix loop took launch pages from 16 critical accessibility errors to 0 and the accessibility score from 92 to 97.
- Ran the site's first audit of how AI crawlers and answer engines read squirro.com, then rewrote the 14 agent pages as direct answers with schema for each agent.
- Set up an AI-agent workflow for the whole web practice: project instructions, about 20 reusable skills, and MCP connections to HubSpot, Figma and Jira. It runs a weekly site-health audit of about 220 pages, drafts the weekly progress report and checks changes on the live page. Deploys stay manual.
- Also built a nine-role AI "web team" workflow with approval gates, a Chrome extension that lets colleagues file a Jira ticket with an AI-ready fix prompt in one click, and a Remotion video system for on-brand social videos.
- Proof links: https://www.squirro.com, https://www.squirro.com/neo, https://www.squirro.com/graphite, https://www.squirro.com/demo-center, https://www.squirro.com/about

### Side projects and freelance work (outside the day job)

**Updated 11 Dec 2026 by Dawood:** these are things he built and is proud of, and they don't conflict with his contract. Show them openly as **side projects**, and call the websites built for others **freelance work**. They are strong proof of him as an AI developer. Still: never mention "Devood", never link devood.com, and don't use the words agency, startup, co-founder, clients pipeline, revenue or pricing. Product names that start with "Devood" must be described generically ("an on-device dictation tool").

- **A multi-tenant web platform** he built and runs on Next.js 16, Postgres and Vercel, hosted in the EU (Frankfurt): 217 pull requests merged in ten weeks, each through a CI gate (typecheck, lint, tests, build, and a check that opens every page). Passing tests grew from 707 to 1,628 in four weeks. It includes an AI voice receptionist that takes table bookings, passkeys and EU data residency.
- **Three websites launched in 2026**:
  - scggroupllc.com (live 25 August 2026). Built from an outside designer's Figma handover. Cut the homepage's first visit from 11.6 MB to 0.8 MB. Rebuilt a Figma water effect as a 2 KB WebGL shader.
  - skygroupofcompanies.ca (live October 2026). Merged seven company websites into one site of about 50 pages. Outside designer involved.
  - musubirestaurant.com (live 9 November 2026). A bilingual French and English site for a two-location Montréal restaurant, with reservation and catering forms, live four weeks after the brief. Photos and illustrations are by others.
  - **Dawood, 14 Dec: show no dates for the freelance sites** (no launch dates, no "in 2026"), so their timing never reads as a conflict with the day job. Still show them proudly.
  - SCG and Sky Group are one group. Credit the outside designers. Claim the build, the performance work and the process.
- **Dawood, 14 Dec: AI agents and automations.** He builds AI agents and automations for his side projects, including the work for Musubi and for SCG/Sky Group, and wants them talked about more ("we don't talk about them enough"). Name them at that level, and use the specifics listed here (the French reservation phone agent, the voice receptionist on the multi-tenant platform, his agent workflows). Don't invent other automations or numbers. The phone agent "has no customers" still holds, so don't say it is deployed at a restaurant.
- **A marketplace app** that sends licensed mobile truck mechanics to drivers and dispatchers around Toronto. React Native on Expo, Supabase with PostGIS, Stripe Connect. 319 database security assertions. **It launched and was used for a while** (Dawood, 11 Dec; this replaces the old "code-complete, not launched" wording). Give no user numbers. It comes straight out of his years as a truck mechanic.
  - **Dawood, 16 Dec: this app belongs to his old job (DK Services), not his side projects.** Never show it among the side projects or night lights. It may appear only as part of the DK Services career story (CV, "how I got here"). From kite v12 the night shows five projects: Run, Server, Mac, Platform, Sites. He said five is enough.
- **An AI phone agent** that takes restaurant reservations in French. It says it is an AI in its first sentence, reads the booking back, and staff approve by text. Live models passed 52 of a 60-call evaluation set at a median 1.3 seconds a turn. A live phone demo took ten real calls in French. It has no customers. Never quote 60 of 60.
- **Mac tools that run fully on the device**: push-to-talk dictation (in daily use since July 2026, 74 tests), a meeting transcriber that separates speakers (90 to 95% accurate in normal rooms, 64 to 90% in a glass-walled one), read-aloud, a clipboard manager in native Swift, and an image converter. The speech models are other people's. His work is the apps around them.
- **A marathon training app**: reads Apple Watch data and adapts a 28-week plan. A local model answers questions through tool calls without seeing the database. 8,100 lines of Python, 170 tests.
  - **Dawood, 14 Dec:** he is proud of it. In his words, it "changed my life in terms of getting more fit, losing weight". Say that in plain words, and give no weight, pace or race numbers.
- **Family apps**: a meal planner and a French phrase trainer.
- **Dawood, 14 Dec, on the side projects:** they show the range of what interests him. He builds practical things that solve his own problems. Running a home server, with his own local LLM for private things he wants to keep local, is something he "wouldn't imagine doing" a few years ago. Lead the side projects with that range (the running app, the home server and local LLM, the productivity apps), not with one freelance client.
- **A home server** as his only development machine, reached over a private network. Nightly encrypted backups keep three copies, two pulled by other machines so the server can't alter them, all restore-tested. A local LLM server runs on a 12 GB laptop GPU at about 53 tokens a second on a 35B model.
- **codscope.com**: a gaming blog he moved from WordPress to a static site in a day. Optional.

### Writing

Blog categories: "AI & Work", "Focus & Discipline", "Culture & Place", "Clarity & Communication". Two drafts exist in `src/content/blog/` (both `draft: true`): "The tools I kept meaning to build" and "A meeting note-taker, and what a room does to a microphone". Read them. They are the best source for his voice.

### Skills (for the CV)

Core: HubSpot CMS, JavaScript, TypeScript, HTML/CSS, React, Next.js, Astro, Postgres and SQL, multi-tenant architecture, CI release gates, Claude Code (skills, hooks, subagents), multi-agent workflow design, LLM evaluation sets, Claude and OpenAI APIs, Core Web Vitals and Lighthouse, structured data, answer-engine optimisation, WCAG and axe-core, Playwright, interactive product demos, design systems, prototyping, website go-to-market for a product launch, competitive benchmarking.

Also: Tailwind, React Native and Expo, Supabase, Stripe Connect, Twilio voice and SMS, Python and FastAPI, Swift, Chrome extensions, MCP servers with OAuth 2.1, voice agents, local LLMs with Ollama, WebGL shaders, Remotion, Linux and Tailscale.

### Contact and links

- LinkedIn: https://linkedin.com/in/dawood-kamar
- No public email address. Use a contact form posting to Netlify Forms. Keep this contract exactly: `<form name="contact" method="POST" data-netlify="true" netlify-honeypot="bot-field">`, a hidden `<input type="hidden" name="form-name" value="contact">`, a hidden honeypot field `bot-field`, and fields named `name`, `email`, `message`. Point `action` at a thank-you route inside your own folder. See `src/components/ContactForm.astro` for the current version. You may restyle it completely.
- No GitHub, X or YouTube links. Don't invent any.

### Things you must never claim

- Don't name Squirro customers, internal traffic figures or confidential proposals. Squirro strategy work is internal: you may say he wrote the web go-to-market strategy for the Neo launch, nothing more.
- Don't claim time saved in hours or percentages. It was never measured.
- Don't claim the RFI/RFQ prototype or the shared Squirro Claude config. Colleagues built those.
- Don't name anyone who received a proposal and didn't sign.
- Don't claim "20% increase in company profits" or any other figure not listed above.
- **Dawood, 16 Dec:** squirro.com's `/solutions` pages are outdated and will be removed. Never mention, show, link or screenshot them. The page wall shows the blog, the podcast and the agent catalog only (from kite v11).
- **Dawood, 16 Dec: keep "About 590 live pages"** (still roughly right after the solutions pages go). **From kite v14 the page wall leads with the new Neo pages** instead of the agent catalog: 12 product pages, 8 team pages and 8 industry pages from squirro.com's live menu, all on the new design (`launch-lite`), then the blog and podcast. The team pages live under `/solutions/<team>` on squirro.com; they are the new pages, not the outdated ones. Call the groups Products, Teams and Industries.

## Assets you may use

- `public/portrait.webp`: a cut-out portrait with a transparent background, 1433×1799. Dawood smiling, looking off to the left of frame, black T-shirt, bright sunlight.
- `public/poster.webp` (1920×1080) and `public/bgvd-compressed.mp4`: a sunny video of Lake Zurich with the city, hills and a Ferris wheel on the shore. The current site uses it as the hero.
- `public/favicon.svg`, `public/og-default.png`.
- The current site uses Syne (body) and Audiowide (headings). Keep them, swap them, or mix. Google Fonts or self-hosted woff2 files in your public folder are both fine.
- Look at the current site at http://127.0.0.1:4321/ for reference. Don't copy it. You're building an alternative.

## Technical rules

- Stack: Astro 5.17 (static output), Tailwind CSS v4 (add `@import "tailwindcss";` to your own CSS file if you want it), and three animation libraries already installed: `gsap` (3.15, all plugins including ScrollTrigger and SplitText are free), `lenis` and `three`. Use them or don't. **Don't install anything** and don't touch `package.json` or the lockfile. If you need something else, write it yourself.
- Your sandbox, with `<x>` as your letter:
  - Routes: `src/pages/lab/<x>/`
  - Components, layouts, styles, scripts: `src/lab/<x>/`
  - Static assets: `public/lab/<x>/`
  - Notes and screenshots: `lab/<x>/`
- Write only inside your sandbox. Everything else is read-only: `src/content/`, `src/components/`, `src/layouts/`, `src/styles/global.css`, `astro.config.mjs`, other contestants' folders. Don't open the other contestants' folders at all. Build your own idea.
- Don't import `src/layouts/BaseLayout.astro` or `src/styles/global.css`. Build your own layout with its own `<html>`, `<head>` and styles. You may read `src/components/BaseHead.astro` for meta and OG tags.
- Blog posts: `getCollection('blog', ({ data }) => import.meta.env.PROD ? data.draft !== true : true)`, then `render(post)` from `astro:content`. `remarkPluginFrontmatter.minutesRead` gives the reading time. The schema is in `src/content.config.ts`.
- A dev server is already running at http://127.0.0.1:4321 and reloads on save. Don't start another one, and don't stop it. If it's down, start it once in the background with `npx astro dev --port 4321 --host 127.0.0.1` from the project root.
- Don't run `npm run build`, `npm install` or any git command that writes (commit, stash, checkout, reset, clean, add). The organiser runs the production build and commits at the end.
- Screenshots: `playwright-cli` is installed (run `playwright-cli --help`). Save to `lab/<x>/screens/`.

## Routes to build

- **Dawood, 16 Dec: earlier designs are screenshots only.** The "Earlier designs" window must never open or link to an old version. He hasn't checked the copy on every old version. When this merges, the lab pages won't be hosted; only their screenshots (`public/lab/versions/shots/`) are kept. Don't publish old page addresses in `designs.json` (from kite v13).

- `/lab/<x>/`: the home page, the main event.
- `/lab/<x>/cv/`: a job-ready CV. It must print cleanly to A4 from the browser (`@media print`: black on white, no motion, no nav, sensible page breaks, links shown).
- `/lab/<x>/thoughts/` and `/lab/<x>/thoughts/[id]/`: the writing index and post page. Secondary, quiet, and good-looking when there are no posts.
- A contact form somewhere, plus a thank-you route.
- Anything else you think the site needs.

## Quality bar

- **Craft.** Typography, spacing and rhythm at Awwwards level. Motion with a purpose. One memorable wow moment, and the rest calm.
- **Performance.** Fast first paint. No scroll jank: Dawood recently spent a whole round removing it from the current site. Lazy-load anything heavy. Use a poster image for video. Don't block the main thread.
- **Reduced motion.** Respect `prefers-reduced-motion` with a complete, good-looking static version, not a broken one.
- **Native scrolling.** Smooth scrolling is fine. Scroll-jacking that fights the user is not.
- **Responsive.** 390px to 1920px wide with no horizontal scroll. Mobile gets as much care as desktop.
- **Accessibility.** Semantic landmarks, a sensible heading order, visible keyboard focus, AA contrast, alt text, everything reachable by keyboard.
- **Clear affordances.** Dawood's standing feedback: form fields must look like fields (a visible fill or boundary, not just a hairline that looks like a divider), buttons must look clickable, and decorative motifs must be instantly recognisable, not cropped into abstract blobs.
- **Copy.** First person, in his voice: plain, direct, specific, short sentences, numbers from the facts above. No em dashes. None of these words: passionate, crafting, digital experiences, innovative, cutting-edge, seamless, leverage, elevate, journey, delve, showcase, vibrant, testament, pivotal, unlock, empower, "not just X but Y". No sentence that could appear unchanged on another developer's site.
- **Metadata.** A proper title, description and OG tags on every page.

## What to hand back

1. The working routes.
2. `lab/<x>/CONCEPT.md`: a name for your concept, the idea in five sentences or fewer, what the wow moment is and why it fits Dawood, your type and colour choices, and what you'd do next with more time. Don't mention which AI model you are.
3. Screenshots in `lab/<x>/screens/`: home at 1440×900 (first screen and full page), home at 390×844 (first screen and full page), the CV page, and the thoughts page.
4. A short final report: routes built, the files you created, known gaps, and anything you'd want the organiser to check.
