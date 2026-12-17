# Round 8: Fable studios on Dawood's review of kite v5

Dawood's favourite page so far is **kite v5**, "Lower the sun", at http://127.0.0.1:4321/lab/r7/kite/v5/. Open it on a phone (390×844 and 390×664) and on a desktop (1440×900). Drag the sun down to the lake to reach the night side.

He reviewed it on 14 Dec: "starting to materialize... but not quite yet." His notes for each section, in his own words, are in `lab/r7/kite/BRIEF-v6.md`. Read all of it. It is your brief too.

The kite studio is building its own v6 from those notes. You are building **alternatives** so Dawood can see variety and pick the strongest. Don't open `src/lab/r7/kite/v6/`. Build your own answer.

Also read:
- `lab/BRIEF.md`: facts, rules and the Netlify form contract. The lines marked "Dawood, 14 Dec" are new. Use only these facts.
- `lab/r6/BRIEF.md`: the habits that made earlier versions look alike.
- `lab/r6/FEEDBACK-dawood.md`: his round 6 verdict.

## What stays and what is open

**Stays:** the idea of the first screen and its signature moment:
- the ink portrait (`/lab/r3/front/portrait-graphite.webp`), which must never be animated, warped or covered;
- his name in blue pen;
- his title, exactly "Website & Product-Led Growth Lead";
- a real lake photo;
- lowering the sun to turn the page to night, where the side projects live.

He loved that transition. Your version must keep a gesture that turns day into a night side for the side projects. It can be kite's or a better one.

**Open:** everything below the first screen. That is where he said v5 was weakest:
- the scale view was confusing;
- the plus/minus accordion was "the laziest implementation";
- the copy about working with AI could be stronger;
- the guided tour should be a Demo Center section;
- fonts and the form felt "generic... boring";
- the night side led with a client, not his own interests;
- the dictation button did nothing.

He also wants an optional, quiet "How I got here", and a sharper or more recognisable lake photo. He suggested a real view across the lake where you can tell it's Zurich. Use freely licensed photos only, credited in your notes, and never say he lives there.

## Starting point

You may copy kite v5 into your sandbox as a starting point. Its code is `src/pages/lab/r7/kite/v5/` and `src/lab/r7/kite/v5/`, plus the shared files it imports from `src/lab/r7/kite/`. Copy only. Never edit kite's files. You may also rebuild from scratch. What matters is the result.

## How to work (best practice for this model)

1. **Use the design skill.** Invoke the `frontend-design:frontend-design` skill before you design.
2. **Plan before you build.** Write in your NOTES:
   - a token plan: 4–6 colours, type roles (self-hosted fonts with character, not the defaults), spacing;
   - a wireframe for each section on a phone and a desktop;
   - the specific defaults you are avoiding: centred hero over a gradient, card grids of three, plus/minus accordions, pill tags, a generic contact form, stat boxes, a timeline with dots, Inter or Poppins.
3. **Critique screenshots while you build.** After each section, screenshot it at 390 px and 1440 px, look at it as Dawood would, and fix what is generic or unclear. Anything that looks pressable must do something visible when pressed.
4. **Finish the whole task.** Don't stop at a draft. Done means built, run, checked on phone and desktop in motion, every interaction tried by touch and keyboard, reduced motion checked, and the short phones (390×664, 375×667, 360×640) fitting.

## Sandbox and versions

- **Where you may write:** only in `src/pages/lab/r8/<code>/`, `src/lab/r8/<code>/`, `public/lab/r8/<code>/` and `lab/r8/<code>/`, plus appending one entry per version to `src/lab/versions.ts`. Use round `'Round 8 (Fable)'`.
- **What to build:** v1 is your strongest answer. Build a v2 only if you have a really different second idea for the lower page.
- **Archive shots:** capture them with `node lab/tools/version-shots.mjs http://127.0.0.1:4321 <id>`.
- **Server, installs and git:** the dev server is at http://127.0.0.1:4321. Don't start another one. Don't run `npm install`, `npm run build` or git writes.
- **What not to mention:** never say on the site which AI model built it.

## Hand back

1. **NOTES:** `lab/r8/<code>/NOTES.md`, with the token plan, a one-line answer for each of his points, and the photo credits.
2. **Screens:** saved in `lab/r8/<code>/screens/`.
3. **A short report:** routes, known gaps, and what the organiser should check.
