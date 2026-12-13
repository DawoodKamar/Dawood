## Motion and creativity
Summary: The shared door is grown-up and works. Going in, a warm or faded wash, grain and a serif place-and-time stamp settle in after about 1.1 s. Coming back, the page dims, a short daylight flash brings back the crisp front page with "Today, Switzerland", and the visitor lands on the same row: it sat at 300 px before the door and at 300 px after, by Escape and by the Back button on a phone. The weak spot is the middle of the trip. The glimpse photo never fills the screen; it stays a small card floating on a plain ground, so "the glimpse grows into the experience" is only half there. Chemistry has the best hands-on moment, a titration that ends in the pink flood. Hazmat has the strongest choreography (diagonal orange wipe, the placard following you through the beats). Sierra's torque-the-wheel is the truest and most meaningful interaction on the site, but its drawings are a level below the rest. Tango is a polished hardware product page, not a memory. The front page's special moment is tasteful but a familiar pattern, and phones don't get it at all. Every motion sheet is in `/tmp/claude-1000/-home-devood-code-Dawood/e4ec366e-fde0-4cbd-b32e-d5fc2cea47fe/scratchpad/jury3/motion/` as `<piece>-d-sheet-NN.png` and `<piece>-m-sheet-NN.png`. Headless Chromium draws WebGL in software, so I judged intent and order, not frame rate.

### Front page
Scores: Design 8 · Usability 8 · Creativity 6.5 · Content 7.5 · Weighted 7.7
Blocking: no
1. [should] Path rows at 390×844 (`front.css:431-433`): on phones the glimpse is a static 76 px thumbnail, with no colour wash and no grain. Tapping a door goes straight through, so phone visitors never get the special moment. The brief asked for "tapped on phones". Fix: the first tap on a door row plays the glimpse and wash (or let it play as the row scrolls to the middle of the screen), and the second tap enters.
2. [should] The special moment is the well-worn "hover a list row and a photo appears" pattern. The slit opening like a door (`clip-path: inset(0 50% 0 50%)`) and the warm or cold wash lift it, but only a little (`own-hz-hover-move.png`). Fix: let the glimpse carry each world's signature, for example a faint pink plume rising in the flask, the placard leaf dropping once, or the van's beacon blinking. One short motion each, so the moment hints at the doors and doesn't just show a picture.
3. [should] Scroll reveals (`front.css:366`): 0.9 s opacity and 1.1 s rise at a 12% threshold. In `front-m-sheet-02.png` and `front-d-sheet-01.png` frames 14-16, sections such as Results, the ledger, How I work and Contact pass by half-transparent at a normal flick. Fix: about 0.5 s opacity, an 8 px rise, and fire earlier (`rootMargin: 0px 0px 5% 0px`).
4. [should] Escape from a directly opened experience goes to `/lab/r3/#row-hazmat` and lands with the row at top 0. The CV pill sits on the row's timeline and the glimpse is caught as a thin slit (`esc-direct-hazmat-.png`). Fix: `scroll-margin-top: 30vh` on `.row--door` so both return paths land the same way.
5. [nit] The hover glimpse (230 px tall) hangs 20-40 px past the 186 px chemistry row and crosses the hairlines (`rm-front-focus.png`). It reads as half intended. Either commit to it with a shadow or clamp it to the row height.
6. [nit] What works: the door icon's leaf narrowing on hover (`front.css:235`) is a lovely detail. The ink-wash portrait "develops" in over 1.8 s, and it is the only entrance motion on the hero, which is the right restraint.

### Chemistry
Scores: Design 8.5 · Usability 7.5 · Creativity 8.5 · Content 8 · Weighted 8.2
Blocking: no
1. [should] `chemistry.js:331-337` finishes the titration for the visitor (rootMargin −12%) as soon as the heading "Your turn." scrolls just above the top: the button is then at 282 px on desktop and 159 px on a phone. Scrolling at wheel speed in a fresh tab, the reading jumped from 22.40 to 22.70 "That's the endpoint" without a click (`own-chem-reach-1440.png`). The one hands-on moment gets taken from anyone who scrolls a little too far. Fix: only finish automatically once the end section is above 50% of the screen, or once the turn section has fully left the top. Never do it while "Add a drop" is on screen.
2. [should] The final resting frame at both sizes: "Pink means it worked." is cut off at the top and sits under the Back and Sound pills (`own-chem-end-d.png`, `chem-m-sheet-03.png`). The emotional payoff ends clipped. Fix: make the end section and the exit doors fit one screen, or add `padding-top: var(--bar)` and shrink the title so it clears the chrome.
3. [should] At 390 px the burette and the landing point sit at the right edge, so each bloom is half off screen (`chem-m-sheet-02.png`, row 2). Fix: below 768 px, put the landing point around x≈70% and keep the full bloom in frame.
4. [nit] The interaction itself is excellent: six drops, the pink lingering longer each time, status lines that coach you ("Longer again. Slow down."), keyboard Enter and Space both work, focus stays on the button, and overshooting gives "Past the endpoint" (`own-chem-drop3.png`, `own-chem-drop6.png`). Reduced motion keeps the whole story with a still pink flood (`rm-chem-end.png`).

### Hazmat
Scores: Design 8.5 · Usability 8 · Creativity 7.5 · Content 8 · Weighted 8.1
Blocking: no
1. [should] The interaction is shallow: two presses of "Flip the placard" (or clicks on the placard) cycle class 3, then 8, then 9, and there is no choice to make (`own-hz-placard-0.png`, `own-hz-flip1-300.png`, `own-hz-placard-match.png`). The split-flap holder is a true, lovely detail, but the visitor never has to read the load. Fix: offer the three faces as choices against a load slip that differs per beat (or shuffle it), so matching is a decision. Wrong faces get "The truck doesn't move."
2. [should] The end frame at both sizes: a band of the RESPOND red, with the last placard's tip, stays at the top and collides with the chrome pills (`hazmat-m-sheet-03.png`, `hazmat-d-sheet-03.png`). Fix: let the close section own the full screen, or retire the placard before the close.
3. [nit] Inventing placards that read "PACK 1" and "DOCUMENT 3" (`hazmat-d-sheet-02.png`) bends a real regulatory sign. It's clever, but a hazmat professional would wince. Consider beat numbers on a placard holder's blank face instead.
4. [nit] What works: the diagonal orange wipe behind the class 9 drop, the type rising in rows, and the placard carried from beat to beat are the best-timed sequence on the site (`hazmat-d-sheet-01.png`, frames 4-8).

### Truck: sierra
Scores: Design 7 · Usability 7.5 · Creativity 8 · Content 8.5 · Weighted 7.5
Blocking: no
1. [should] The illustrations are flat and toy-like. The hero van at 160 px wide reads as a pickup (`sierra-d-first.png`), the "A truck is down" beat shows no truck, and the van doors open on a kiosk-like cabinet (`own-sr-y1700.png`). For the room Dawood cares most about, the drawing has to earn love. Fix: one well-drawn rear three-quarter service van, "DK Services" on the door, amber beacon, ladder rack, parked behind the 18-wheeler on the shoulder. Then reuse that same van at three distances (hero, call, open doors), so the camera moves rather than the art changing.
2. [should] Final frame: the row of work-order cards sits under the Back and Sound pills (`sierra-d-sheet-04.png`, every frame). Fix: pad the close section by `--bar` or end the card row before the close.
3. [should] Hero snow falls over the headline and the body text at full opacity (`sierra-d-first.png`). Fix: thin the near layer of snow behind the text block or mask it there.
4. [nit] The interaction is the best idea in the round: hold to torque ten nuts in a star pattern to 475 lb-ft, each stripe appearing, "Back the nuts off" to reset, Space and Enter working, one press under reduced motion (`own-sr-torque-1500.png`, `own-sr-torque-done.png`). The "Wheel nuts: To spec, striped" line on the work order then ties the hands-on part to the write-up. Keep it. Snow that thickens with scroll speed is a good quiet touch.

### Truck: tango
Scores: Design 7.5 · Usability 6.5 · Creativity 6.5 · Content 6.5 · Weighted 6.9
Blocking: no
1. [should] It reads as a hardware product page: monospace HUD labels, telemetry readouts, a "service van interior layout" card grid, and the same CG nut shown four times (`tango-d-sheet-02.png` to `tango-d-sheet-08.png`). There is no van, no truck, no snow on screen. It isn't a trip into his winters.
2. [should] Length: 987 words and 7.3 screens on desktop, 10,074 px on a phone, plus the marketplace app section. That goes well past "60-90 s, one chapter".
3. [should] The hero shows a photo of a nut, then swaps it about 5 s in for a different-angle WebGL render (`tango-d-sheet-02.png`, row 2 col 4). It's a visible pop. Wheel scrolling also stalled for several seconds in the recording. That is likely a software-WebGL artefact, but it points to main-thread weight on the hero.
4. [nit] `app.ts:571` caps dt at 0.06 s, so on slow devices the "wall-clock" torque hold is tied to frame rate (85% after a 3 s hold in headless).

### Truck verdict
Keep **sierra**. Its arc is true and carried by motion: night shoulder, the call, the van doors opening, torque to spec, the work order filling in, then one work order multiplying into other mechanics' work orders. Its interaction means something, and it feeds the work order. From tango, take only three things: the material fidelity of the torque-stripe close-up (a real yellow paint stripe across nut and stud), the ratchet sound ticks, and a darker, filmic grade. Changes that would make Dawood love it:
- Redraw the van properly and make it the recurring hero (the same van, closer each beat), with DK Services on the door.
- Show the diagnosis in one image: a flashlight on an air-brake chamber or a marker lamp.
- Leave the snow off the text.
- Clear the end screen of the chrome.

### Door transition and shared chrome
Going in: yes, in tone. Frame by frame (`door-hz-in-01.png`): the row slit opens, then the clip grows to full screen over 620 ms with the in-out curve. The warm wash and grain come up, and the "Ontario, 2016–2018" italic stamp settles bottom left. Coming back (`door-hz-out-01.png`): the orange page dims into its ground, the front page returns crisp with a white flash, the screen closes into the row, and "Today, Switzerland" appears. Escape to settled front page takes about 0.85 s, and the row lands where it was. Reduced motion is a plain crossfade (`rm-*`). On a phone the trip works, but it is too fast to read (`m-door-in-strip.png`).
1. [should] `chrome.js:261` caps the glimpse scale at 1.45, so the photo stays a small card on a blank ground for about 0.6 s while the page loads (`door-hz-f2.3.png`). It feels like a museum card, not a step into a world. Fix: scale the glimpse to cover the screen as the clip opens, and cross-dissolve it into the experience's first screen.
2. [should] `experiences.ts:50,63`: the hazmat and workshop door grounds are `#F1F2EE`, but hazmat's world is orange and both truck rooms are navy (`#0B0F14` and `#0B1018`). The return "closes into the row" in the same colour as the front page, so it reads as content wiping in, not a door closing. Once `/workshop/` is wired, the trip in will flash pale and then cut to night. Fix: set each experience's door ground to the colour of its arrival screen (dark navy for trucks).
3. [nit] With `settle: 0` everywhere, the past look is gone about 1 s after arrival, and hazmat then plays as a bright modern poster. A small `settle` (0.1-0.15 grain) on hazmat and trucks would keep the time travel alive inside the room.

### The three changes that would lift the weakest piece to 8+
Tango scores lowest, but it should be dropped. The weakest piece that stays is the sierra truck room (7.5).
1. Redraw the van and its scenes in one consistent, detailed style (one van, three distances, DK Services lettering, a visible 18-wheeler on the shoulder), so Design goes from 7 to 8+.
2. Add one diagnosis image to "A truck is down" and keep the torque and work-order link as the single interaction. Bring in tango's torque-stripe close-up and ratchet ticks to make the hold feel physical.
3. Clean up the frame: no snow over text, the end cards and closing line clear of the chrome, and fix the registry door ground to `#0B0F14` so the trip in arrives in the night, not in a pale flash.

### Critical Files for Implementation
- /home/devood/code/Dawood/src/lab/r3/shared/chrome.js
- /home/devood/code/Dawood/src/lab/r3/shared/experiences.ts
- /home/devood/code/Dawood/src/lab/r3/front/front.css
- /home/devood/code/Dawood/src/lab/r3/chemistry/chemistry.js
- /home/devood/code/Dawood/src/pages/lab/r3/workshop/sierra/index.astro