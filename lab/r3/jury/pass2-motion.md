## Motion and creativity
Summary: The rooms now live up to the door. Going in, the glimpse grows to fill the screen in about 480 ms on the in-out curve. The light turns warm or cold and grainy, the full-screen picture holds for a beat, then it dissolves into the room's opening screen. The place-and-time stamp ("Toronto, 2009–2014", "Ontario, 2016–2018", "Canada, 2018–2023") rises in from a 3 px blur. Coming back, the room sinks into its own colour, a short white flash brings back crisp daylight, the picture shrinks back into its window on the row, and "Today, Switzerland" appears. I timed the return at about 1.0 s. It landed on the same row every time (row top 260 px before and after, for all three doors) with keyboard focus on that row's door, including the phone's own Back gesture. The front page's special moment is now one idea. The Path runs full width as a timeline, and a row's light starts to turn on hover, which is the first step of the trip. Each window plays one signature: a drop into the flask, the placard's blank leaf dropping, the van's beacon turning. On touch screens it plays as the row reaches the middle of the screen. All three hands-on interactions work with mouse and keyboard and have a reduced-motion version. Four things still cost polish:
- The blank placard leaf floats alone on the page while the hazmat window opens.
- The chemistry drop is nearly invisible.
- Entering the truck room shows a double exposure of two different vans.
- On the way back from the truck room, a dark box frames the van as it shrinks.

Sheets and stills are in `/tmp/claude-1000/-home-devood-code-Dawood/e4ec366e-fde0-4cbd-b32e-d5fc2cea47fe/scratchpad/jury3b/motion/`, named `<piece>-d|m-sheet-NN.png`, `din-*.png`, `dout-*.png`, `hov*`, `tq-*`, `hz-*`, `tm-*` and `rm-*`. Headless Chromium draws WebGL in software, so I judged order and intent, not frame rate.

### Front page
Scores: Design 8 · Usability 8 · Creativity 7.5 · Content 8 · Weighted 7.9
Blocking: no
1. [should] Hazmat window opening as you scroll (`front.css:545-548`, `.sig--leaf { perspective }`). As the window's clip opens from the bottom, the blank leaf (white, with black diagonals) floats alone over the empty row for about 200 ms before the orange plate appears. It happens at both widths: `fd-haz-reveal.png` frames 3–5, and `front-m-sheet-02.png` frame 7. The leaf is 3D-transformed, so it escapes the window's `clip-path`. This may be partly a headless rendering quirk, but it showed in every recording. Fix: keep `.sig-leaf` hidden until the window's `clip-path` transition ends (`transitionend` on `.glimpse`, not `.is-in`), or put the clip on an inner wrapper with `overflow: clip`.
2. [should] The chemistry signature is too faint to read (`front.css:325-372`). The drop is 3.2% of a 316 px window, about 10 px, and the rings are 1.5 px white strokes on a pale grey plate (`hov-chemistry-*`; zoomed in `chem-sig-zoom.png`, where the ripple is barely there). Next to the leaf drop and the beacon sweep, chemistry's moment reads as "nothing happened". Fix: make the drop about 2× larger, give the rings a darker under-stroke (rgba(40,60,70,.45)) so they read on the pale grey, and add one visible meniscus dip.
3. [nit] The hazmat and trucks windows hang off the right edge of their rows at 1440 (the trucks window sits at x=720–1036, with the caption on the left). The Path now works well as the page's spine (`front-d-sheet-02.png` frames 8–12), and the beacon sweep (2.6 s, linear, two turns) is the best of the three signatures.
4. [nit] Reduced motion: no signatures play, and the rows only tint on hover. Correct.

### Chemistry
Scores: Design 8.5 · Usability 8 · Creativity 8.5 · Content 8 · Weighted 8.3
Blocking: no
1. [should] At 390, the first ambient drop blooms right over the "Chemistry" title and lede (`chem-m-sheet-01.png` frames 10–12). A dark magenta bloom sits on the end of the word for about a second. Fix: below 768 px, land the opening drop below the meta block, or hold it until the title has been on screen for about 1.5 s.
2. [nit] What works: six drops with coaching lines ("Longer again. Slow down." → "That's the endpoint…" → "Past the endpoint…"). Enter and Space both work, and focus stays on "Add a drop". The page floods pink at the endpoint (`ct-end.png`). Desktop: the pink-flood finale clears the chrome (`chem-d-sheet-03.png`).
3. [nit] The door's glimpse plate is 600×800 and gets scaled about 2.4× to cover 1440×900 during the grow, so it goes visibly soft (`din-chemistry.png`, row 3). The sepia hides it, but a 1200 px plate would be crisper.

### Hazmat
Scores: Design 8.5 · Usability 8.5 · Creativity 8 · Content 8.5 · Weighted 8.4
Blocking: no
1. [should] The decision gives the answer away. The first load is "Miscellaneous dangerous goods", and the opening screen has just shown a big class 9 placard, so the first right answer is the one you've already seen (`main.js:12`, `LOADS = ['class9', …]`). Fix: start on `class8` (corrosives), so the first match means reading the slip.
2. [should] A wrong choice changes only text: the split flap flips, and "NO MATCH" plus "The truck doesn't move." appear (`hz-grid.png`). Nothing physical answers the visitor. Fix: one short "refused" beat, such as the slip shaking 4 px twice (160 ms) or the slip's NO MATCH tag stamping in with a quick scale from 1.15. Keep it out of reduced motion.
3. [nit] With the placard beat in view, the beat-number tag "2" sits under the Back pill (`hz-0.png`, top left).
4. [nit] What works: the split-flap flip (about 350 ms, the top leaf turning down) is exact. The direct-load intro finishes in about 0.75 s with text there from first paint (`haz-d-sheet-01.png`). At 390, the slip, placard and choices share one screen (`haz-m-sheet-02.png` frame 3). The coloured beat bands (yellow, orange, grey, red, orange) are the best-paced sequence on the site.

### Truck room
Scores: Design 8 · Usability 8 · Creativity 8.5 · Content 8.5 · Weighted 8.15
Blocking: no
1. [should] "The same van at three distances" is built as stacked pictures, not a camera move. Scrolling out of the hero, a second, closer van rises from below while the hero van is still on screen, so two vans show at once (`truck-van-seq.png` frames 2–3). The hero is also a rear three-quarter view and the close-up is straight-on. Fix: pin the hero and scale or translate the same plate toward the rear doors (or crossfade at matched framing), so the beat reads as walking up to the van.
2. [should] The door trip in makes a double exposure. The glimpse (a pale, sepia close-up of the rear doors) fills the screen, then dissolves into a night hero where the van is small and at another angle. A giant ghost "DK Services" passes over "The shop was a van." (`din-workshop.png` row 3, frames 4–5). Fix: crop the glimpse to match the hero's framing, or for this room dissolve through the night ground (`#0B0F14`) rather than straight into the hero. Also drop the sepia filter on `tone: 'cold'` (`chrome.js:302`), so Canadian winter doesn't arrive warm.
3. [should] Truck room only: on return, a dark navy box frames the shrinking van image, because the overlay's clip shrinks behind the image (`dout-workshop.png` row 3, frames 5–6, and row 4, frames 1–2). It reads as a black card. The clip-path animates on the main thread and the transform on the compositor, so headless exaggerates the drift, but they can drift on real devices too. Fix: drive both from one animation (put the image inside the clipped layer and animate only the clip), or fade the ground out over the first 40% of the close.
4. [nit] What works: the van doors open onto real shelving while the beat is pinned. Torque takes about 4.3 s by mouse. The gauge climbs to SPEC and holds between pulls, the stripes run across nut and wheel face, and the reading held at "3 of 10" when released early. Space torques too, a single press does all ten under reduced motion, and "Back the nuts off" resets (`tq-grid.png`). The paper work order turns into the app's screen, then into other vans' forms (`truck-d-sheet-03.png`). The closing van in the cold clears the chrome.

### Door transition and shared chrome
Going in does feel like a trip into the past, and the return reads as today. Escape and Back land on the same row with focus on its door. The phone Back gesture plays the return and shows "Today, Switzerland" (`tm-out.png`).
1. [should] Return from chemistry: after the room fades, there are about 200 ms of plain beige (`dout-chemistry.png` row 4, frames 1–2) before the flask picture appears. It reads as a stall. Fix: start the image's full-screen state at the same moment the room sinks (`chrome.js` closing branch), or cut the room's sink from 240 to 160 ms.
2. [should] Reduced motion fades through the front page's pale ground even into the night room, so the screen flashes pale and then goes dark (`rm-in.png` frames 7–10). Fix: in `fadeIn()`, use the target room's `data-door-ground` when it is known (the link has it).
3. [nit] On phones, "Today, Switzerland" can sit on top of the next row's picture (`tm-rows.png`, last panel). Give the stamp a small ground chip, as the pills have.
4. [nit] The trip takes about 0.6 s from click to new URL and about 0.9–1.0 s to the settled room, never blocks input, and goes through the scroll guard. The stamp leaves on the first 80 px of scroll.

### What still stands between each piece under 8.0 and an 8
Front page (7.9), creativity is the gap:
- Fix the floating hazmat leaf while the window opens.
- Make the chemistry drop and ripple readable at row size.
- Make sure each signature plays in its first 300 ms, so a quick hover still gets the moment.

With those, Creativity reaches 8 and the weighted score passes 8.0.

All other pieces are at 8.0 or above from this seat. The truck room is the thinnest margin (8.15): fix the double exposure on the way in and the dark box on the way back first, then make the van's camera move real.

My browser logs and every capture went to the scratch folder; I wrote nothing in the project.

### Critical Files for Implementation
- /home/devood/code/Dawood/src/lab/r3/front/front.css
- /home/devood/code/Dawood/src/lab/r3/shared/chrome.js
- /home/devood/code/Dawood/src/lab/r3/workshop-sierra/main.js
- /home/devood/code/Dawood/src/lab/r3/hazmat/main.js
- /home/devood/code/Dawood/src/lab/r3/chemistry/chemistry.js