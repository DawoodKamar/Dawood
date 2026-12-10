# Round 2b brief: the full build

Read this together with `lab/r2/BRIEF.md` (the bar, the tools, the content rules and Dawood's decisions), `lab/r2/IMAGES.md` and `lab/BRIEF.md` (the facts). Everything there still applies.

## Where round 2a landed

A blind jury of five scored the three sketches on the Awwwards rubric (Design 40, Usability 30, Creativity 20, Content 10):

| | kilo | lima | mike |
|---|---|---|---|
| Average weighted score | 6.5 | **7.5** | 7.1 |

Every seat ranked **lima ("Conversion")** first except usability, which ranked it second. No sketch reached Site of the Day level (8 or more). The full verdicts are in this conversation's records. The consensus is below, so you don't need them.

The jury's direction: **build on lima's idea, with mike's "Same verbs. Different load." chapter and kilo's hold-to-apply gate folded in, and kilo's usability discipline throughout.** The sketches stay live for reference at http://127.0.0.1:4322/lab/r2/kilo/, /lima/ and /mike/ and their source is in `src/lab/r2/<code>/`. You may copy any of their code as a starting point. Credit nobody on the page; it's one site.

## The concept, fixed

**Conversion.** Chemistry and product-led growth share the word. The whole site is one vessel of clear water. Ink is evidence: a drop going in, the colour change that proves something worked. Type weight stands for concentration: thin goes in, heavy comes out. "Pink means it worked."

## What to build

1. **One persistent object.** The burette and its drop behave the way mike's placard did: one physical thing carries the site. It hangs in the hero, drops the endpoint readings, gathers the footer precipitate, and becomes the page transition into the CV (where the drop lands on the name). Keep one persistent water canvas.
2. **A layered hero, at scale.** "Dawood Kamar" set live in the DOM at 20vw or more, sitting between the cut-out ink portrait and the water, moving in depth with scroll and pointer. Use the ink-wash portrait idea from lima's CV (`public/lab/r2/lima/gen/portrait-ink.webp`), cut out of its paper rectangle. It keeps his likeness, which is the standard. Never regenerate his face into someone else (kilo's portrait was rejected for exactly that). The headline "I run the web at Squirro. I used to fix trucks." or a better true line, and the exact title somewhere on the first screen.
3. **One scene that changes: the career chapters.** The flask is the fixed scene. One layer changes per chapter, using mike's verbs paired with a real number from today (Sample, Inspect, Document, Respond, Fix, and "that is the number I use"). For example: an ash sample jar, a hazmat drum, a truck bench with a torque stripe, then his desk. Generate the plates with nano banana in one consistent ink-and-glass style, each on a plain ground so it can sit in the water. They can be objects only, no people. Make them arrive as ink blooming into the water, not as photos in boxes.
4. **An edited middle.** Cut lima's eleven reaction rows to the strongest six, and vary their scale and layout (one giant row). No dead gaps. Show shipped work at large scale, as DOM-synced planes that develop pink in the water, not as 310px hover cards. Capture screenshots at 2× so they're sharp. Credits appear in the text at every width ("an outside designer", "photos by others").
5. **The endpoint.** 0.6% to 2.4% to 5.1%, the flood. About two screens of scroll, with each reading triggered and finishing on its own, not scrubbed slowly.
6. **The gates get their own beat after the flood.** He writes the spec and decides the architecture, then four gates: tests, a CI check that opens every page, evaluation sets for anything a model decides, and a person applies what the AI proposes. The last gate is kilo's hold-to-apply, timed by wall clock (not frame count). It works with keyboard (hold Enter or Space) and has a reward the visitor can see in the water. The pink needs a second state here, so the section develops instead of sitting flat.
7. **Footer and contact.** The letters of his name settle like a precipitate, plus a real Netlify form styled as a sample label. Filled fields with visible borders, a clear button, first-person copy, the exact form contract from `lab/BRIEF.md`, and a thank-you route.
8. **Pages.** Home; CV (printable to A4, with the name on a gentler titration curve that still reads as two words); Thoughts index plus post page (quiet, with a designed empty state for production); thanks. The CV is one tap away everywhere.

## Fixes the jury requires (all blocking for this round)

- **Never gate the visitor.** Hero text, nav and CV are visible from first paint. The intro lasts 1.2s at most, plays once per session, never plays on /cv/, and never blocks scroll or keys.
- **ClientRouter lifecycle.** Re-apply the `<html>` state classes (js, reduced motion, no-gl, cursor) on `astro:after-swap`. Cross-page hash links land on the right section. Back restores the scroll position.
- **Type finish.** No glitchy part-glyph weight changes (blend smoothly or switch whole glyphs, with clean edges). No clipped descenders (revert SplitText masks after the reveal, or pad them). No widows or orphans in headlines and captions. Colours switch on every element after the flood.
- **Contrast and size.** Text is at least 12px on desktop and 13px on phones. Body text on pink is opaque white, at least 15px, and meets AA. Sections have a CSS background under the canvas, so text is readable if WebGL fails.
- **Frame budget.**
  - The fluid simulation stops stepping when the ink is at rest and pauses off screen or in a hidden tab.
  - No synchronous loop over 50ms, so no `presimulate(150)`. Use a pre-rendered image for reduced motion.
  - Device pixel ratio is capped at 2.
  - Load each texture once.
- **Phones.** Below 768px, unpin long scenes into a stacked read. Hidden panels and the tucked nav use `inert` or `visibility:hidden`, not opacity alone. No `touch-action:none` area wider than half the screen. Every control has a visible, accessible label (e.g. "Sound off", "Reset the ink").
- **Facts.** "a median 1.3 s a turn". "All its operational data moved across with zero downtime." The exact title, and Switzerland with no city. Only dictation is on-device. No availability line.

## The bar to pass

The jury will score the full builds blind, the same way. The target is a weighted score of **8.0 or more from every seat**, with no blocking finding. Record motion sheets (`lab/tools/motion-sheet.sh`) at 1440×900 and 390×844, look at them honestly, and keep going until you believe you're there.

## Your sandbox

Your codename and folders are in your task message. Same rules as before: write only there, install only through the flock command, don't run `npm run build` or git commands that write, `playwright-cli open --browser=chromium` with your own session name, and never mention which AI model you are.

## Hand back

The routes; `lab/r2/<code>/NOTES.md` (what you built, what you changed from the sketches and why, your honest rubric scores, the image prompts used); motion sheets and stills in `lab/r2/<code>/screens/`; and a short report with what's unfinished.
