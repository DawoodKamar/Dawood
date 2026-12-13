## Skeptic — xray
Score: 5/10. It's the longest page (5,444px on desktop, 6,119px on a 390px phone), and it carries four one-use effects on top of a story that needs none of them.
Blocking: no

### Findings
1. [should] Main content of the page, 1440×900, scroll 0. 23 of the 66 text and image elements below the fold have opacity under 0.1 until the reader scrolls to them. On the first screen, "What moved it" sits over about 200px of empty space. The reveals only delay the proof. Fix: delete the reveal-on-scroll and render everything in place.
2. [should] The then/now strip in `#proof` (1,557px tall). It's a drag slider that plays once on its own, and the reader has to drag it to see the March 2024 site. Fix: show the two captures side by side and still, the way yankee does at scroll 900.
3. [should] The seam above Path opens once for 0.7s, and the portrait glimpse plays on the first scroll. Each is separate code that runs once (`src/lab/r3/front-xray/xray.js`). Dawood already called the glimpses "random". Fix: delete both. The caption line "Before the web: chemistry, hazardous waste, trucks." is the hint, and it costs nothing.
4. [nit] Path, scroll about 4,700 at 1440. The Squirro tile ("Joined 05.24… Lead since 11.26") repeats the title in the hero, and the Freelance/Squirro/side-projects row repeats the CV. Fix: keep the three doors and the work-order line, and leave the rest to the CV.

## Skeptic — yankee
Score: 8/10. It's the shortest page (3,910px desktop, 4,180px phone), and both evidence captures are visible without a click. One WebGL program does three jobs: the hero lens, the door discs and the trip aperture.
Blocking: no

### Findings
1. [should] Hero, 1440 scroll 0 and 390 scroll 0. The lens has its own ← → arrows and a chapter caption ("Truck mechanic 2018–2023") that links down to the door. That's a second picker for the same three rooms the door row offers at scroll about 2,700. Fix: drop the arrows and chapter switching. Leave one halftone under the lens with the line "The lens shows my work before the web." linking to `#path`, and keep the lens draggable.
2. [should] Door discs, 1440 scroll 2,447. Each door is a live WebGL canvas (4 canvases on the page) with rainbow fringing on the rim. It's decoration, since a circular crop of the same photo says the same thing. Fix: make the doors static circular images and start the lens only for the trip aperture.
3. [nit] The work section at scroll 1,800 splits the numbers into a "Squirro" table, a "platform" table and three cards. Fix: one list of four rows plus the three one-line cards. It reads the same in less height.

## Skeptic — zulu
Score: 7/10. The text is lean, but the past appears twice and a decorative mark appears three times.
Blocking: no

### Findings
1. [should] Hero "Flip record" (1440 scroll 0) and "Earlier records" (scroll about 3,400). The flip cycles through the three past roles with their years, and the record cards below show the same three chapters again. Fix: keep the cards as the doors. Make the hero card stack a still hint with one caption, and drop the flip.
2. [should] The DK monogram appears on the portrait (scroll 0), on the checklist (scroll 1,700) and under "Write to me." (scroll 3,500). It's ornament that says nothing new. Fix: keep it at most once.
3. [should] Work, scroll 850. The four dated rows swap a single screenshot, so the reader has to click four times to see what changed. Fix: show two captures, before and now, together.
4. [nit] The checklist card (scroll 1,700) repeats the sentence beside it: "Every page opens" next to "I made CI open every page before release." Fix: cut the card, or cut the sentence.

## Skeptic — nova
Score: 5/10. It has the least code (688 lines), but the past takes up 2,457 of 5,680px on desktop (43%), and 2,370 of 5,822px on phone. That's the opposite of "subtle hints".
Blocking: no

### Findings
1. [should] `.past` in `src/lab/r4/nova/Rooms.astro`, 1440 scroll 2,550 to 5,000. There are three full-bleed photo chapters, 819px each, with dark scenes and 100px headlines. The past takes over the second half of the page. Fix: put the three door frames in one row of about 600px, which keeps the photos and the "Step inside" links.
2. [should] Hero, 1440 scroll 0. The mountain and forest double exposure over the portrait is atmosphere made from generated plates. It doesn't tell the story ("Today / Switzerland" is already written beside it). Fix: drop the ridge and pines plates and keep the portrait plain.
3. [should] The "Scroll back in time" link, the graduated ruler and "Back to today" are concept machinery the reader never needs. Fix: delete them. Normal scrolling already goes from now to then.
4. [nit] Work, scroll 850. The three dated tabs swap one capture. Fix: show two captures together.

## Skeptic — atlas
Score: 3/10. The main mechanism lets the past replace the message, which the brief says must never happen, and it costs 5 portraits, 2 extra fonts, 4 alternate headlines and 18 controls inside `<main>`.
Blocking: yes

### Findings
1. [blocking] Hero, 1440 scroll 0, after clicking "2016" on the ruler. The H1 becomes "I MOVED HAZARDOUS WASTE.", the title becomes "Chemical field service technician in Ontario", and the whole hero turns orange. A recruiter who drags the ruler loses the title and 5.1% from the first screen. Fix: delete the deck and the ruler, and keep the "Today" hero still.
2. [should] There are two sets of doors: a "Step inside" in each past hero version (`History.astro` lines 21–25) and the permanent doors at scroll about 3,400. Fix: keep only the permanent doors.
3. [should] `atlas.css` lines 1–10 and 129–131 load the Archivo and Big Shoulders font files, plus a Martian Mono headline style, only for headlines most readers never see. Fix: these go away with the deck.
4. [should] "What changed", scroll 850. Four rows, each with a Before/After toggle, make 8 states behind clicks. Fix: one before/now pair shown together.

## Skeptic — ember
Score: 8/10. It's the closest to the smallest version: no images and no controls inside `<main>`, and the first screen at 1440 shows the title, the claim, 0.6% → 5.1% and three dated changes without any interaction. It just doesn't hint at the past until the doors.
Blocking: no

### Findings
1. [should] Hero, 1440 and 390 scroll 0. The giant "Dawood Kamar" name with 13 rippling ellipses that follow the pointer takes about a third of the first screen and duplicates the name in the nav. It impresses but says nothing about the past. Fix: shrink the name to the size of a heading and keep the blue "oo" still.
2. [should] Nothing hints at the past above the door rows (phone y=2,823). The request asks for subtle hints. Fix: add one caption line under the hero, as xray does ("Before the web: chemistry, hazardous waste, trucks."). It costs nothing.
3. [nit] Door rows, scroll about 3,400. The past word (TITRATION, TRANSPORT, TORQUE) only appears on hover or focus, so a touch reader goes straight into the room without seeing it. Fix: print both words ("TEST · TITRATION") and keep the letter morph for the trip.
4. [nit] `src/pages/lab/r4/ember/chemistry/` is a whole local route that only resizes one dye image. Fix: fix the sizing in the shared room, or accept 28px of overflow in reduced motion.

## Skeptic — relic
Score: 3/10. At 4,060 lines it's about four times the others: a forked chrome (744 lines, 362 lines different from shared), three local copies of the rooms and a WebGL turntable, all built around generated props.
Blocking: no

### Findings
1. [should] `src/lab/r4/relic/shared/`, `src/lab/r4/relic/rooms/` and `src/pages/lab/r4/relic/{hazmat,workshop,chemistry}`. That's three room copies plus a forked chrome just to run a camera move. Every later change to a room has to be made twice. Fix: use the shared trip and the original rooms, and delete the forks.
2. [should] Hero, 1440 scroll 0. A generated orange Return keycap fills half the first screen. Its only action is "See what changed", which jumps to the next section. It comes back as the fourth object, "Web & AI", which links back to the top (scroll 2,550). Fix: delete both. The past gets no hint on the first screen (only a 48px avatar), so put a portrait with one caption line in that space.
3. [should] Four objects, scroll 2,550. The flask, helmet and wrench are generic still lifes, and the WebGL turntable rotates them a few degrees. Fix: use static images, or the shared room photos as doors.
4. [nit] "What changed", scroll 850. Four date buttons swap one capture. Fix: show two captures together.

## Skeptic — rogue
Score: 6/10. The page below the hero is plain and cheap, but the hero centrepiece restates the number printed next to it, and nothing hints at the past before the doors.
Blocking: no

### Findings
1. [should] Hero, 1440 scroll 0. The 1,000-pin canvas (`pins.js`, 301 lines), with its quarter buttons and a Grid toggle, lets the reader work out "51 per 1,000", while "0.6% → 5.1%" is already printed in 100px type beside it. Fix: remove the field and use the space for the portrait plus a hint of the past.
2. [should] No hint of the past on the first screen. The doors are the first sign of it (phone y=2,838). Fix: add one caption line under the avatar.
3. [nit] Side projects, scroll 1,700. The 60-dot grid repeats "52/60 test calls passed", which is written beside it. Fix: cut the grid.

## Skeptic — ranking
1. yankee: the shortest page. Evidence is shown, not clicked. The past hint and the doors share one mechanism. It only needs things removed.
2. ember: the smallest build with every proof visible at rest, but it needs a hint of the past added and its showpiece name trimmed.
3. zulu: lean text, but the past is shown twice, the monogram three times, and the evidence sits behind clicks.
4. rogue: plain everywhere except a hero canvas that repeats its own headline number.
5. xray: a sound story under four one-use effects and the longest scroll.
6. nova: little code, but the past fills 43% of the page.
7. relic: four times the code of the others, with forked rooms and decorative props.
8. atlas: its main idea swaps out the message, which the brief rules out.

**Cheapest to finish: yankee.** Every change on its list deletes something (the lens arrows and chapter caption, the live door canvases). It adds no new parts and touches no shared files.

### Recommendation
- **Base: yankee.** It already does everything asked (title, proof, two dated captures, CV in the header, a hint of the past in the portrait, three doors, and a trip that returns to the door with focus restored) at the lowest page height. Trimming it is cheaper than repairing any other page.
- **Graft from ember:** the bridge line on each door ("I followed torque specs. Now I write specs."). One sentence per door ties the room to today's work.
- **Graft from xray:** the plain-text caption naming the three chapters under the portrait, so the hint reads without touching the lens.
- **Graft from rogue:** plain photo door cards as the fallback when WebGL is off, instead of a second rendering path.

### Later
- The CV and Thoughts pages still use the round 3 type direction on every page; matching them to the chosen front is a separate job.