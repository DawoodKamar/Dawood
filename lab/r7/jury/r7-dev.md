## jury-dev — ranking (all 9 + the two baselines, best first)

**Method.** Same as round 6.
- **Sessions:** `jury-dev` was 390×844 at 3× with touch. `jury-dev-d` was 1440×900. Both are closed.
- **Touch:** every gesture was a real touch event sent through CDP.
- **Frames:** a frame log and a long-task observer ran from document start.
- **Transition numbers come from runs with no screenshots.** Screenshots at 3× stall frames, so the timings on filmstrips are approximate.
- **Rendering:** headless software rendering, so compare pages with each other, not as absolute values.
- **Clean on all nine:** no horizontal overflow and no console errors at either size, and no first-screen control under 44px.
- **Files:** screenshots and harness scripts are in `/tmp/claude-1000/jury-dev/r7/`.

| # | Version | Fit to his taste /10 | Craft /10 | Beats kite r6 v1 and v3? | One line |
|---|---|---|---|---|---|
| 1 | **kite v3** | 9 | 8 | **Yes** | **The sunset is the best moment in seven rounds.** Drag the sun with a finger and the lake turns gold under it. Six labelled lights on the far shore open the projects, and each exhibit is reflected in the water.<br>**Tap the name** and the lake reflects داوود قمر.<br>**Water:** the first tap now costs a 17 ms frame (it was 217 ms). A drag paints ripples, and the reflection is smooth and upside down, no longer blocky.<br>**Frames:** going to night has no frame over 33 ms by the link and one 50 ms frame by tapping the sun. Coming back to day has 4 frames over 34 ms (three 50 ms tasks).<br>**Flaw:** the sunset happens only in the lake strip. At about 600 ms the rest of the page cuts from white to navy in one frame. |
| 2 | kite v1 | 8.5 | 7.5 | Yes, narrowly | **The pen:** no dots now (0 stray pixels at 300 ms; r6 had 318). Tapping the name writes داوود قمر right to left with 0 dropped frames.<br>**Night:** the moon opens constellations with real captures and the 52/60 waveform. Rich, but the switch is a hard cut followed by a roughly 0.3 s burst of points.<br>**Cost:** 67 ms going in, a 133 ms long task coming back.<br>**The page fan is janky:** pressing "The site" causes six ~100 ms long tasks. Reproduced twice. |
| 3 | kite v2 | 8 | 8 | Almost | **Language switch:** both of my r6 bugs are fixed. A tap previews مرحبًا in the balloon first. The language then changes in place, without a reload, and a graphite pen writes داوود قمر.<br>**Night:** a phone keypad. Well built, but less magical than the lake. |
| 4 | kite r6 v3 (baseline) | 8.5 | 7.25 | — | Re-measured on the frame-only harness: night switch max 83 ms. r7 v3 is better on every axis I measure. |
| 5 | kite r6 v1 (baseline) | 8 | 7 | — | The dots and the CV link at 19px wide are still there. |
| 6 | lark v1 | 7.5 | 8 | No | **The cleanest new control:** a slider of five moon phases. Drag, tap and the arrow keys all work, with 0 frames over 20 ms.<br>**But:** the night is just a section further down, so it is barely an egg. The clip-art stars and crescent around the ink portrait read cartoonish.<br>**Language:** a labelled, findable "⇄ داوود قمر" chip, set in plain type. |
| 7 | lark v3 | 6.5 | 7.5 | No | **Tour:** Exit is visible at every stop, the page is not dimmed, the caption sits below and focus is handed to the form.<br>**Fit:** his face is a thumbnail inside an "O". |
| 8 | juno v1 | 7 | 7 | No | **Best transition of the round:** the night grows in a circle from the moon (0 frames over 20 ms). The قمر = moon story is lovely.<br>**But:** the day moon is a near-black disc, and there is no signature moment.<br>**Tour:** it zooms into crops that cut words in half ("k, and / s in / pace.").<br>**Archive:** links to the internal `/lab/versions/` page, which shows "Showcase build-off" and "Round 2 studio". |
| 9 | lark v2 | 5.5 | 7.5 | No | **The option key:** it presses and the headline retypes in French or Arabic, with 0 dropped frames.<br>**But:** it opens on an object, which is round 5's mistake. |
| 10 | juno v2 | 6 | 7 | No | **Long page:** 7,300px on a phone, with the night as a band.<br>**Expand:** there is still a ~100 ms blank before the words fade in. |
| 11 | juno v3 | 5.5 | 7 | No | **Good scale idea:** the homepage capture shrinks into a field of 590 pages.<br>**But:** it opens on a capture, not on him. |

## Did they do what round 6 asked?
1. **Hybrid structure.**
   - Done well: kite v1, v2 and v3, and lark v1.
   - Partly done: juno v1 (no signature moment).
   - Missed: lark v2 and juno v3, which open on an object or a capture.
2. **Night world with pictures.**
   - Done well: kite v1, v2 and v3, and lark v1 and v2. They show the Musubi, Sky and SCG captures, the 52/60 waveform and 707 / 1,628 bars.
   - Kite v3 built the shore lights exactly as I asked.
   - Partly done: juno, where the agents, platform and Mac tools are text lines.
3. **Sunset.**
   - Done mostly well in kite v3: no CSS `filter` animation, frames at 33–50 ms, and a real sunset under the finger. The page still cuts from white to navy instead of crossfading.
   - Kite v1 is a hard cut, lark v1 slides, and juno v1 uses a circular reveal (well done, but not a sunset).
   - **No version has twinkling stars.** I compared screenshots 1.5 s apart on all four night skies: no pixel changed.
4. **Scale.**
   - "About 590 live pages" is in the lead of all nine, and all nine say Neo goes site-wide by 2027.
   - The visuals: kite v3's wave is smooth, while kite v1's fan stutters. Lark's ring and grid and juno's field are clean.
   - Missing: the day-mode shore lights.
5. **Expand in place.**
   - Done well: kite and lark. The text is there at once with the tint.
   - Juno v2 is almost there: there is still a short blank before the words fade in.
6. **Language egg.**
   - Done best: kite v2, with a preview on tap, an in-place swap and the pen.
   - Kite v1 and v3: the pen writes داوود قمر, but nothing on screen tells you the name can be tapped.
   - Lark v1 is labelled, in static type. Juno v2's corner swap is instant, with no transition.
7. **Tour.**
   - Done well: kite v3 and lark v3. The page stays readable, the exit is visible and focus goes to the form.
   - Done badly: juno. Its zoomed crops lose context.
8. **Versions archive.**
   - Kite and lark: proper modal dialogs. Escape closes them, focus returns and the copy is clean. But the trigger is still a footer link, and each entry says only "version N", with no date or line.
   - Juno: fails. It links to the internal page that shows studio labels.
9. **Craft floors.**
   - Pen dots: fixed.
   - Replay: done.
   - 44px targets: met.
   - Water: smooth, drag paints ripples, no first-tap stall, labelled pause.
   - Reduced motion: settles everything.
   - New finding: kite and lark keep the default tap highlight, so a box flashes over the signature on every tap. Juno already sets `-webkit-tap-highlight-color: transparent`.
   - **Correction to my r6 report:** the sideways-drag-to-Back is Chromium emulation, not a lake bug. A left-edge drag from x=30 triggers it on plain text too, on r6 kite v1 and on r7 kite v3. Inside kite v3's water strip (`pan-y`) it no longer fires.

## The best page so far, and what would make it the one
**kite v3** (`/lab/r7/kite/v3/`).
1. **Let the whole page take part in the sunset.** Today the lake sets over about 500 ms, then the page swaps to navy in one frame. Graft juno v1's circular reveal, centred where the sun meets the horizon (it measured 0 frames over 20 ms).
   - Check: an 80 ms filmstrip has no single-frame white-to-navy swap.
2. **Hide the sun as the lights come on.** Its glow sits over the "Sky" label for about 300 ms after the cut.
3. **Make coming back to day as clean as going to night.** Target: no frame over 33 ms on the phone harness. Today there are three ~50 ms tasks.
4. **Make the Arabic name findable on a phone.** Nothing shows that the name can be tapped. Graft lark v1's labelled "⇄ داوود قمر" chip, or add a small caption under the name. Replace the default tap highlight with your own pressed state.
5. **A few slow stars over the night lake.** Keep them still under reduced motion.
6. **Archive.**
   - Give each version a date and one public line, not just "version N".
   - Put a second trigger somewhere people look, for example in the night view.
   - It should open on the version being read. Today it opens on 58/64 while you are reading 59.

If kite v1's fan is carried over anywhere, fix its cost first. `fan()` in `scale.ts` rebuilds 590 gradients and stroked rounded rectangles on every frame for 475 ms. Draw the fan once per state and animate the cached image, or keep v3's wave.

## Would Dawood open it on his phone and feel it is his? yes
He sees kite v3 on his phone and gets his ink portrait, his name in blue pen and his own lake with a sun his finger can set. Behind it are his side projects as lights on the shore. The remaining fixes are craft, not direction.

### Critical Files for Implementation
- /home/devood/code/Dawood/src/lab/r7/kite/v3/Lake.astro
- /home/devood/code/Dawood/src/lab/r7/kite/v3/shore.ts
- /home/devood/code/Dawood/src/lab/r7/kite/Signature.astro
- /home/devood/code/Dawood/src/lab/r7/kite/History.astro
- /home/devood/code/Dawood/src/lab/r7/juno/Moon.astro (the circular reveal to graft)