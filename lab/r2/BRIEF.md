# Round 2 brief: make it Awwwards-worthy

Round 1 produced three clean, accurate sites. Dawood's verdict: "These are by no means Awwwards worthy. Keep iterating, throw ideas to each other, build examples until you have something worthy to show me. Feel free to use the tools other creators use."

This round is about design. Facts still matter, but the bar is now an Awwwards Site of the Day.

## Why round 1 failed

Look at the round 1 sites before you start (http://127.0.0.1:4322/lab/a/, /lab/b/, /lab/c/) so you don't repeat them:

- **No art direction.** All three used the same marketing layout: a headline, a photo in a box, two buttons and a strip of stats. Swap the name and they could belong to anyone.
- **Weak imagery.** A still from a phone video and a cut-out portrait pasted onto a rectangle.
- **Motion bolted on.** Each site had one widget or one pinned explainer. There was no motion system, no page transitions, no type in motion, no cursor, no texture. Nothing made the site feel like one made object.
- **Over-cautious.** The round 1 brief said "restraint beats spectacle" and optimised the home page for a recruiter's 30 seconds. The result was polite and forgettable. That instruction is withdrawn.

## The bar

Awwwards scores Design 40%, Usability 30%, Creativity 20% and Content 10%. A Site of the Day has:

- **One committed idea.** The whole site is one world, object or material, not a set of sections. Everything (type, colour, motion, sound if any, transitions, cursor, footer) serves that idea.
- **Typography as image.** Display type at extreme scale (15 to 30vw), variable-font axes animated by scroll or cursor, line and character reveals (GSAP SplitText), masks, scale contrast between huge and tiny.
- **WebGL that belongs to the layout.** Not a widget in a box. Examples: image planes synced to DOM elements and distorted by scroll velocity; a persistent 3D object that changes as you move through the site; a fluid, ripple or displacement cursor; the portrait rebuilt as particles, halftone, dither or depth; post-processing with grain, dithering or chromatic aberration used with taste.
- **A motion system.** Smooth scroll (Lenis), pinned scenes (ScrollTrigger), Flip, scroll-velocity skew. Seamless page transitions, either Astro's `<ClientRouter />` with GSAP or a custom overlay. A preloader only if it earns its time, ideally one that becomes the hero.
- **Interaction details.** A custom cursor with contextual states, magnetic buttons, image reveals when you hover list rows, tactile press states. Sound is optional, off by default, with a visible toggle.
- **Composition.** Editorial, asymmetric grids, lots of negative space, considered colour (one bold colour, or a rich dark palette), texture.
- **A footer that is a final moment**, not a link list.

Study how the people who win do it: Lusion, Active Theory, Immersive Garden, Locomotive, Cuberto, Resn, Bruno Simon's portfolio, the Codrops demos. If you have web access, look at the current Awwwards Sites of the Day, Godly and Codrops to calibrate. Learn techniques. Don't copy any one site.

## Material you have

- **The story, in `lab/BRIEF.md` (updated from his LinkedIn, read it again).** Chemistry degree, then environmental and chemical field work (ash sampling, emissions data, packing and transporting hazardous waste, spill response), then licensed truck mechanic, then a fleet-maintenance web app that replaced a JotForm setup, then freelance, now Website & Product-Led Growth Lead at Squirro, an enterprise AI company. He lives in Switzerland. He directs AI agents like a team and puts the work through gates. He cares about numbers: conversion from 0.6% to 5.1%, 58 to 92, 11.6 MB to 0.8 MB, 16 errors to 0, 217 pull requests, 1,628 tests. The workshop floor. Spill response. English, Arabic, French. On-device tools. A phone agent that speaks French. A marathon training app. These are rich metaphors. Find the one idea that only fits him.
- Dawood likes the round 1 line "I run the web at Squirro. I used to fix trucks." You may reuse it, adapt it, or beat it.
- `public/portrait.webp`: a cut-out portrait with a transparent background.
- `public/poster.webp` and `public/bgvd-compressed.mp4`: a lake in Switzerland on a sunny day (it's Lake Zurich). Use them, transform them, or leave them. Don't label it as his home city.
- **His real shipped work.** You may take screenshots and screen recordings of these live sites with playwright-cli and use them as project imagery: squirro.com (homepage, /neo, /graphite, /demo-center, /about), scggroupllc.com, skygroupofcompanies.ca, musubirestaurant.com. Credit the outside designers (SCG, Sky Group) and the photographers and illustrators (Musubi) as "an outside designer" and "photos by others" where you show their work.
- **Generated imagery (nano banana).** See `lab/r2/IMAGES.md` for what it can do, the rules and how to request images.
- **Anything you generate.** Shaders, SVG, procedural 3D in Three.js, generative graphics drawn from his real numbers. Numbers must be real.
- **Fonts.** Google Fonts, or Fontshare (free for commercial use, for example Clash Display, Cabinet Grotesk, Satoshi, General Sans, Switzer, Zodiak, Erode, Gambetta, Boska, Panchang, Tanker). Self-host the woff2 files in your public folder. No commercial fonts without a licence.

## Tools

Already installed: `gsap` 3.15 (every plugin is free, including ScrollTrigger, SplitText, Flip, MorphSVG, DrawSVG, ScrambleText, Observer, CustomEase, InertiaPlugin), `lenis`, `three` 0.187 (its `examples/jsm` addons included: EffectComposer, shaders and loaders).

You may install more, for example `postprocessing`, `ogl`, `@theatre/core`, `matter-js`, `lil-gui` or `splitting`. Three studios share one checkout, so always install through the lock and pin exact versions:

```
cd /home/devood/code/Dawood && flock lab/.npm.lock npm install <package>@<exact-version>
```

List what you installed in your report. Don't edit `package.json` by hand and don't remove anything.

**Seeing motion.** Screenshots can't show motion. Use `lab/tools/motion-sheet.sh <url> <out-dir> <name> [width] [height] [wheel-steps] [wheel-px] [step-ms]`. It records the page while scrolling with the mouse wheel and writes contact sheets (16 frames per sheet, 4 frames per second) plus the video. Read the sheets to judge your own motion. Run it at 1440×900 and 390×844. With `playwright-cli`, always pass `--browser=chromium` to `open` and use your own session name (`-s=<your code>`).

## Content rules (still absolute)

- Every fact and number comes from `lab/BRIEF.md`, including its "never claim" list and the independent-projects framing (no Devood, no agency, no co-founder, nothing that reads as a second job).
- Corrections since round 1:
  - His title is **Website & Product-Led Growth Lead** at Squirro. Never "Head of Web".
  - He lives in **Switzerland**. Never say Zurich (or any city) is where he lives.
  - Never call him a "chemist". He has a chemistry degree and worked as a chemical technician.
  - Only the dictation tool is confirmed to run fully on the device. Don't claim nothing leaves the Mac for the other tools.
  - Credit outside designers as "an outside designer". Never show `[TODO]` text on a page: leave out what you don't know.
  - Don't write any availability line ("not looking for a job", "open to work"). Dawood hasn't decided.
  - The six-step method is: he writes the spec and decides the architecture, then four gates (tests, a CI check that opens every page, evaluation sets for anything a model decides, a person applies what the AI proposes). Spec and architecture are not gates.
- Copy stays first person, plain and true, with no em dashes. Headlines may be bold, poetic or strange, as long as they are true.
- The CV must stay one click away from every page.

## Usability (30% of the score)

- Performance: lazy-load WebGL and heavy assets, cap device pixel ratio at 2, pause rendering when off-screen or in a hidden tab. No long blocking main-thread work.
- `prefers-reduced-motion`: a complete, designed static version.
- Keyboard and screen readers: real text in the DOM (not only in canvas), visible focus, sensible headings.
- Mobile is designed, not shrunk. Touch replaces hover deliberately.
- Smooth scroll is fine. Scroll that fights the user is not.

## Round 2a: pitch and sketch (this stage)

You are one of three studios, working blind under a codename. In this stage:

1. **Pitch.** Write three very different concepts in `lab/r2/<code>/PITCH.md`. For each: a name; the idea in one sentence; why it could only be Dawood; the art direction (named fonts, hex colours, grid, imagery treatment); the signature moment and exactly how you'd build it; the motion system (scroll, transitions, cursor, preloader, sound); how the CV path works; and the biggest risk. Make them genuinely different from each other and from round 1.
2. **Pick and sketch.** Build the strongest concept as a high-fidelity sketch at `/lab/r2/<code>/`. A sketch is not a full site. It is the first impression at final quality:
   - the intro or preloader (if any) and the hero
   - the signature moment, fully working
   - one or two further sections showing the type, grid, colour and motion system
   - the nav with a visible CV link
   - one page transition into a second page (a minimal `/lab/r2/<code>/cv/` is fine)
   - the cursor and hover details
   - desktop and mobile
   Spend your time on art direction and polish, not page count.
3. **Judge yourself honestly.** Record motion sheets at 1440×900 and 390×844 into `lab/r2/<code>/screens/`, plus stills of the key moments. Look at them. Score your sketch on the Awwwards rubric (Design, Usability, Creativity, Content, each out of 10). If you wouldn't give yourself at least 8 on Design and Creativity, keep working until you would.

Your sandbox (write nowhere else):

- routes: `src/pages/lab/r2/<code>/`
- components, styles, scripts: `src/lab/r2/<code>/`
- assets: `public/lab/r2/<code>/`
- notes and screenshots: `lab/r2/<code>/`

You may read anything in the project, including the round 1 sites. Don't look at the other studios' round 2 folders in this stage. Divergent ideas are the point, and you'll see everyone's work in the next stage. Never edit outside your sandbox. Don't run `npm run build`, git commands that write, or restart the dev server at http://127.0.0.1:4321 unless it's down (check with curl first; if down, start it once in the background with `npx astro dev --port 4321 --host 127.0.0.1`). Don't mention which AI model you are anywhere.

## Dawood's decisions (apply from stage 2b on)

- **Imagery direction.** Two nano banana techniques, from a video Dawood shared:
  - **One scene that changes through his story.** A single fixed scene where only one layer changes per chapter (for example lab glass, then the workshop bench, then his desk, or a dark workshop whose lights come on one by one as the four gates pass). Everything else stays pixel-locked.
  - **A layered hero.** The portrait is already a cut-out, so live headline text can sit between him and a layered, clearly stylised background that moves in depth with scroll and pointer.
  - **Small hover surprises are allowed but light.** Restrained motion beats over-the-top.
- **No 4K.** There's no API key, so images stay at about 1 megapixel with no automatic layer split. Build layers by generating each plane separately on a plain background and cutting it out, or by editing from a shared reference so they line up. Treat large images with grain, dither, shaders or parallax.
- **Only dictation is "fully on the Mac".** Make no on-device claim for the meeting tool or the others.
- **Credits** are "an outside designer" and "photos by others".
- **No availability line** of any kind.
- **No "20% profit" claim.**

## What happens next

A jury scores the three sketches blind on the Awwwards rubric, using the motion sheets and the live pages. Then every studio sees every sketch and the jury notes. Ideas get swapped, the strongest direction (or a merge) gets built into the full site, and the jury keeps scoring until it reaches Site of the Day quality. Only then does Dawood see it.

## Hand back

- `lab/r2/<code>/PITCH.md` with the three concepts, which one you built and why, and your honest rubric scores.
- The sketch routes.
- Motion sheets and stills in `lab/r2/<code>/screens/`.
- A short report: what you built, the packages you installed, what's unfinished, and what you would steal from round 1 if anything.
