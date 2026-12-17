## jury-dev: calibration

**What his taste rewards and punishes:**
- **He wants to see himself first.** Both pages he likes open on him (his lake photo, the ink portrait). Every round 5 page opened on an object (the blue tally counter, the orange paper fan) with the metric printed on it. He rejects any hero that isn't him.
- **Simple, but not empty.** He likes white space and a light touch. But on round 6 he said "we went too far into the simplistic one" and asked for "a little bit more hybrid". Pages that are only white with one column (juno v1, iris v1) read to him as nothing new.
- **He wants something to find, not something performed at him.** Every Easter egg he named (night mode, expandable details, a tour he can switch on, the language switch, the archive) is something the visitor chooses. Anything that takes over the page or the visitor (round 2's face animation, the tour that hid everything) loses him.
- **Results in proportion.** The 590 pages show scale and he likes that. 0.6% → 5.1% should be one sentence, not a hero.
- **He wants it more visual,** with real pictures and his side projects (Musubi, Sky, the agents) shown, not just described.

**Why round 5 failed him, and my part in it.** I scored frame timing, drag physics and door swaps, and those were excellent. But I was grading the craft of a toy that he never wanted on his page. Condensed caps, a metric object as the hero, docks and arrow pills are loud, and the craft was obvious. His bar is craft you feel without noticing it. So this round I only credit craft when it serves a moment he would choose to have.

**SOTD anchor today: Artemii Lebedev (artemiilebedev.com), re-checked live** at 390×844, 3× density, with touch through the Chrome DevTools Protocol. Six touch swipes cycle the projects without page scroll (scrollY stays 0, as last round). Frames: median 16.7 ms, p95 16.8 ms, one frame of 100 ms. It is still the standard: one screen, everything answers your finger, nothing shouts.

**Method:**
- Same as round 5: session `jury-dev` (iPhone 13 profile at 390×844, 3×, touch) and `jury-dev-d` (1440×900).
- Every gesture was a real touch event sent through the DevTools Protocol, with a frame log running from document start.
- Headless Chromium uses software rendering, so the WebGL lakes look worse here than on a real phone. Use the numbers to compare pages with each other, not as absolute values.
- All ten pages: no horizontal overflow and no console errors on either size.
- Both sessions are closed. Screenshots are in `/tmp/claude-1000/jury-dev/`.

## jury-dev: ranking (all 10, best first)

| # | Version | Fit to his taste /10 | Craft /10 | One line |
|---|---|---|---|---|
| 1 | **kite v3** | 8.5 | 7.25 | **The moment:** the night mode is the best Easter egg of the round, and it is labelled, so people find it.<br>**Frame cost:** switching to night drops 16 of 41 frames, one at 267 ms. That is the photo and the water canvas animating a CSS `filter` for 0.8 s. With the water paused, the switch still drops 14 frames on desktop.<br>**Water:** the first tap on the water costs 217 ms, and later taps 50–83 ms frames. The reflection breaks into hard-edged blocky bands that look like a glitch, not water.<br>**Touch:** dragging a finger across the water makes no ripple. The page lets the browser take the drag, so only the touch-down ripples. In my touch emulation, a sideways drag triggered history Back.<br>**Night content:** the night sky's 88 stars never move, and night mode is text only. |
| 2 | **kite v1** | 8.0 | 7.0 | **The moment:** the name is written by a blue pen stroke by stroke in about 1.8 s. It ran with no long tasks and no layout shift (max frame 29 ms on the phone), and it is the most "felt, not forced" moment in the round.<br>**Bug:** before each stroke draws, its round line cap shows as a dot, so 11 stray blue dots sit ahead of the pen (filmstrip at 300 / 700 / 1100 ms).<br>**Everything else:** the name can't be replayed. The versions archive is a plain footer link nobody will find. About a fifth of the phone's first screen is empty. |
| 3 | **kite v2** | 7.5 | 7.0 | **The moment:** the language switch is a real idea and works by keyboard. Focusing a language previews the greeting.<br>**Touch:** pressing a language shows no preview. The tap does a full page reload (new page loaded 78 ms after the tap), with no transition between languages.<br>**Arabic:** the RTL layout is correct, but the h1 still reads "أنا Dawood Kamar". He asked for داوود قمر. |
| 4 | juno v2 | 7.0 | 7.5 | **Cleanest interaction measured:** I opened all nine phrases by touch with 0 frames over 20 ms across 480 frames, and the page scroll didn't jump on the first three. The word-by-word arrival on a fading green tint is a good small moment, and opening all nine by hand gets a closing line.<br>**But:** fully opened, the text is a wall and no longer skimmable. During the arrival, a blank tinted block sits where the words are about to appear. |
| 5 | juno v3 | 6.0 | 7.0 | **Works:** the tour runs by touch and by the arrow keys, Escape ends it, focus starts on Next and the last stop puts focus in the form's name field (10 frames over 20 ms, max 50). The handoff to the form is the best-built focus flow in the round.<br>**Fails him:** the rest of the page fades almost to white and a panel covers about a third of the screen, which is exactly what confused him. |
| 6 | iris v3 | 6.0 | 6.75 | **Lake:** the lightest of the three lakes on the phone (tap frames mostly 33 ms after a 167 ms first tap). The caption that owns up to the shader trick after the first ripple is charming.<br>**Phone screen:** the first screen is two-thirds empty paper and the name sits low, on the waterline. |
| 7 | juno v1 | 6.0 | 6.75 | Two moments, both correct and both too quiet to register: the Swiss clock and the name's 1.6 s "soak". He called it "very simplistic". |
| 8 | iris v1 | 5.5 | 6.5 | **The struck-through numbers:** they draw once and work, but small: "~~0.6%~~ 5.1%" leaves the old figure unreadable, and the new number is in a heavier face than the sentence around it.<br>**Layout:** it is r3's layout again. |
| 9 | juno lake | 5.5 | 6.0 | Heaviest page measured: the phone's median frame is 33 ms even when idle (video plus shader), with 114 frames over 20 ms during load. It adds nothing over kite v3. |
| 10 | iris v2 | 5.0 | 6.5 | **Note layout:** on a phone the margin note opens as a block that splits the sentence in two ("I own squirro.com [note] and the parts…").<br>**Grid egg:** the toast says "Press G to hide it" on a touch screen.<br>**Release notes:** this archive Easter egg exposes "Round 6 (Opus)", "Round 6 (Astra)" and the "Simple:/Blank:" lane labels. It can't go public as it is. |

## kite v1 vs kite v2: which first viewport, and why

**kite v1.** It is the only first screen in the round that is unmistakably his and also has a moment of real craft. It has the ink portrait he called "really cool", a pen that writes his name, and two lines that double as routes into the site. It is the closest thing here to his own original: quiet, white, and him first. It is also cheap: one CSS animation on the SVG strokes (`stroke-dashoffset`), and the phone load drops one frame, max 29 ms.

**What v2 does better:**
- It invites the visitor to act in the first screen. The language choice sits right there, while v1's only moment plays at the visitor and then stops.
- It says who he is in a full sentence ("I'm Dawood Kamar. I live in Switzerland. I run the website and build the product demos at Squirro.").
- Its desktop composition is stronger, with the cut-out photo cropped large at the right edge.
- It shows more personality: a warm photo, and the three languages he actually speaks.

**The way out of the tie:** keep v1's first screen and make v2's languages the Easter egg inside it. Tap the handwritten name and the same blue pen writes داوود قمر right to left, then Dawood Kamar again. That joins the moment he liked best in v1 with the touch he found "very interesting and cool" in v2, and neither one has to be the hero.

## What round 7 should do

1. **Expand kite v3, and make night mode visual.**
   - When the moon is tapped, his side projects (Musubi, Sky, the dictation app, the agents and automations) should appear as real captures. One idea: lights coming on along the far shore, each one opening a project.
   - The 590 pages of squirro.com could be the day-mode version of the same idea: lights spread along the shore, a quiet picture of scale with no counter.
   - Keep the moon labelled ("Side projects"). That label is why people find it.
2. **Fix the cost of the night switch before adding anything.**
   - Replace the 0.8 s CSS filter animation on the photo and the WebGL canvas with an opacity crossfade to a night still that is graded once, in advance.
   - Pass the night state to the shader as a value instead of filtering the canvas.
   - Let a few stars twinkle slowly, and keep them still under reduced motion.
   - Target: no frame over 33 ms during the switch, on the same harness.
3. **Make the water feel like water under a finger.**
   - Smooth the reflection: continuous sine displacement with a little vertical smear, not hard bands. Iris v3's reflection is closer.
   - Let a drag paint ripples: `touch-action: pan-y` on the water, then use `pointermove` while the finger is down. Vertical scrolling still works and a sideways drag can't trigger history Back.
   - Warm the shader at load so the first tap doesn't cost 217 ms.
4. **Carry kite v1's pen into round 7, and fix it.**
   - Hide each stroke until its delay starts (start the dash offset slightly above 1, or start at opacity 0) so the 11 dots go away.
   - Let a tap replay the name, and add the Arabic name as the second writing (see above).
   - It could sign the night view, or sign the form after a message is sent.
5. **Use juno v2's expandable phrases as the "learn more" layer.**
   - It is the most reliable interaction in the round (nine touch opens, zero dropped frames). It is also exactly what he asked for: "text lighter, skimmable, but with a kind of Easter egg to expand".
   - Cap each opened detail at one or two sentences so the page never becomes a wall.
   - Fill the space before the words arrive, so no empty tinted block shows.
6. **Bring back juno v3's tour only as an opt-in Easter egg, and never hide the page.**
   - Dim the rest of the page to about 60%, not near-white. Use a smaller caption that leaves the page readable.
   - Start it from a small, discoverable trigger, and keep the focus handoff into the form, which is the best-built flow here.
   - No tour step should depend on a keyboard shortcut on a phone.
7. **The versions archive:** build it like iris's Release notes dialog (opens as a modal, Escape closes it, focus returns), but write each entry for the public. No studio names, no "Opus/Astra", no lane labels. Put the trigger where people will find it, not as an unmarked footer name.
8. **Language switch done properly** (if it stays past the name idea): swap the language on the page with a short View Transition instead of a full reload. Give touch a preview (for example, the balloon cycles its greeting when tapped once). Use داوود قمر in Arabic.

**Easter egg ideas with the most life, ranked:**
1. Night mode with visual side projects.
2. The pen writing his name in two scripts.
3. Expandable phrases.
4. The opt-in tour.
5. The release-notes archive.

The grid overlay and the corner clock are pleasant, but they won't get any bigger.

**Caveats:** the frame numbers are from headless software rendering, not a physical iPhone. The sideways-drag-to-Back happened in Chromium's touch emulation; iPhone Safari only goes back on an edge swipe, so check it on an Android phone.

### Critical Files for Implementation
- /home/devood/code/Dawood/src/lab/r6/kite/Lake.astro
- /home/devood/code/Dawood/src/lab/r6/kite/water.ts
- /home/devood/code/Dawood/src/lab/r6/kite/Lettering.astro
- /home/devood/code/Dawood/src/pages/lab/r6/juno/v2/index.astro
- /home/devood/code/Dawood/src/lab/r6/iris/ReleaseNotes.astro