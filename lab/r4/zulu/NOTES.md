# Zulu · The paper trail

[Front page](http://127.0.0.1:4321/lab/r4/zulu/) · [Thanks](http://127.0.0.1:4321/lab/r4/zulu/thanks/)

[1440 × 900](screens/home-1440.png) · [390 × 844](screens/home-390.png) · [Desktop page](screens/full-1440.png) · [Phone page](screens/full-390.png) · [Portal film](screens/motion/portal.webm) · [Portal sheet](screens/motion/portal.png)

## The idea in five sentences

Dawood builds the site where buyers try Squirro, and he can show what changed after he joined. The first mark in blue ink circles the result, 5.1%. The next marks check off the conditions for release, ending with his approval. Turning over the portrait brings up the mechanic, the field technician and the chemistry student. The same habit of checking and recording the work connects a lab notebook, a waste manifest, a work order and a release today.

## What made the cut

**239 words** in the initial main element at 1440 and 390. Splitting its innerText on whitespace gives 242, less Name, Email and Message. The retained line about knowing what to check comes from Dawood’s draft on meeting transcription.

The exact job title, one-person scope, specs, AI agents, approval, business result and CV are there immediately. The true quarter spacing on the plot stops at Q3 2025. The screenshot selector dates four actual captures, including the long in-place form in December 2024 and the email-first form and Demo Center in December 2026. The latter two show where the work went afterward. A/B testing was continuous. The archive does not establish the lift from any one change.

The outage explains why CI opens every page. The Neo launch, performance and accessibility figures belong to Squirro. PRs and tests belong to the separate platform. The French phone agent, the freelance SCG build and the first work-order app show selected work outside Squirro. I left out the other side projects, the short AI visibility comparison, invented test-by-test attribution and a full résumé on the front.

## Type, colour and movement

Switzer at 680 for headings, 500 for the body. Narrow Martian Mono for dates and record labels. Dark ink #101217 on #F8F9F7, white sheets and blue #1645F5 for actions, changes and pen strokes. Both fonts already ship with the rooms. The blue double check and the DK lettering are original graphic marks. I designed the lettering as a monogram. Dawood did not supply a handwritten signature.

The portrait uses his real photograph with a grayscale treatment. Flip record cycles through the three existing xray halftones with their role and years. The earlier records show the existing room photography. I used the existing assets and packages and left all shared files and rooms untouched.

The front end of the portal is local. A selected photograph lifts off the page, turns to its earlier document, takes a pen stroke and receives a stamp. The shared trip then splits the signed sheet open to reveal the live room. Back returns to that record. There is no automatic visit to the past. Reduced motion keeps instant portrait and screenshot selection, the finished chart and checklist, and the rooms’ standard short crossfade.

## Checks and judgment

- Chromium on the existing Astro dev server. Checked 18 widths from 360 to 1920. No horizontal scroll, visible front-page text at least 13px, no console errors. The three-line headline and two-line approval statement held at every width.
- Keyboard activation of the portrait, screenshot selection with arrows and Home/End, phone menu, room entry and focus on return. Tested all three destinations with Escape, room Back or browser Back. Tested reduced motion, including a room round trip.
- Empty submission flagged all three fields and focused Name. Valid local POSTs at both target sizes included the hidden form name and empty honeypot and reached the thanks page. Live Netlify processing and the production build remain unverified under the round rules.
- Reviewed both scroll recordings and a separate chemistry trip. The desktop has room to see the whole chart and all four changes together. The phone needs more scrolling and the archive pictures benefit from the full-size links. The compact phone sheet removes the recorder’s gray padding. The speed of the final room reveal depends on the shared room loading.
- Self-scores out of ten. Hiring manager **8.8**. Design **8.5**, usability **8.5**, creativity **8.6**, content **8.5**. Weighted Awwwards estimate **8.52**. The portrait and the release checklist feel most specific to Dawood. The quieter results rows are the least distinctive part. The CV and Thoughts keep the existing shared art direction.
