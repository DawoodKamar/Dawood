## jury-dev: fixes

**Method.** Same as round 7, re-measured on the built preview.
- **Phone:** `jury-dev` at 390×844, 3×, every gesture a real touch event sent through CDP.
- **Desktop:** `jury-dev-d` at 1440×900.
- **Frames:** a frame log and long-task observer ran from document start. Timed runs took no screenshots. The filmstrips were made by pausing the five 1080 ms animations and setting their time directly, so they show exact positions.
- **Coverage:** 32 phone transitions (night and back) and 30 on desktop.
- **Clean:** no console errors and no horizontal overflow.
- **Files:** screenshots are in `/tmp/claude-1000/jury-dev/r7/`, prefixed `v4`. Both sessions are closed.

1. **Platform chart: fixed.** 707 is a short muted bar and 1,628 a full yellow bar, on phone and desktop.
2. **History: fixed.**
   - Night adds one entry, and each shore light adds one more (`?view=night&project=sky`, then `mac`, and so on).
   - Five Backs retraced phone, platform, mac, sky, then plain night. Forward reopened Sky.
   - Day job goes back to day in one action from any depth.
   - `?project=mac` opens Mac.
   - Going back to day with Back: 0 frames over 17 ms.
3. **Whole-page sunset: fixed on phone, mostly fixed on desktop.**
   - **Sampled every frame:** the circle grows from 0 to 801 px, never shrinking, centred at 27% on the horizon. It starts about 300 ms after the tap, while the sun is still sinking.
   - **Sun:** its opacity reaches 0 at about 590 ms. The lights start at about 690 ms, so the glow and the labels never overlap.
   - **Return:** the same path in reverse, and the sun rises again.
   - **Phone:** 32 transitions (sun tap, sun drag, link, Day job, Back) had one 33 ms frame, in one drag. Every other frame was 17 ms, with no long tasks. v3's return had three 50 ms tasks.
   - **Desktop:** 30 transitions had three 33 ms frames and one 50 ms frame, all near the end of sun clicks or drags, with no long task. That is close to noise, but not zero.
4. **Arabic name: fixed as the list asked, but the moment is less alive.**
   - **Cue:** "داوود قمر ↺" fades in at about 2.1 s, just after the pen's last stroke at 1.78 s.
   - **Pressed state:** the default tap highlight is gone. A designed tint box shows on press.
   - **Script:** Alexandria, joined correctly. The lake reflects داوود قمر, the night sign-off switches too, and tapping again makes the Latin pen write again.
   - **Frames:** 0 frames over 17 ms either way.
   - **My concern:** a heavy 520-weight sans revealed by a hard right-to-left wipe sits next to a thin hand-drawn pen line. It reads as a text swap, not as writing.
5. **Face and lake: fixed.** The portrait is 241 px wide on the phone and 315 on desktop. There are 170 px from the top of the photo to the shore. The sun is an unringed glow.
6. **Day imagery: fixed.**
   - 590 marks in rings around a real Home capture. "Show the weekly audit" lights 220 of them.
   - The Home, Neo and Demos thumbnails swap the capture and its caption.
   - 0 frames over 17 ms.
7. **Tour on a phone: fixed.**
   - Each stop keeps the whole Neo capture with a framed area and adds a 4 px-outlined enlargement.
   - There are three stops, and the last one hands focus to "Write to me".
   - The enlargements are upscaled crops and a little soft ("Book a Demo").
8. **Night: fixed.**
   - The Mac exhibit shows two rooms: 90–95% speaker accuracy in a normal room, 64–90% with glass walls.
   - On desktop the captures are shown whole, with their domain links.
   - **Stars:** 7 of 82 fade between 0.12 and 0.92 over 4.7 s. A pixel diff 2 s apart changed at 4 star positions. They stop under reduced motion and when the water is paused.
   - A still night ran 3 s with every frame at 17 ms.
   - The signature signs off the gallery.
9. **Day answers: fixed.** Five answers. Each opens in place on touch, words and tint together.
10. **Archive: fixed.**
    - Opened from the night view, it says "version 65 of 65", "Captured 14 Dec 2026" and one public line.
    - Escape closes it and focus returns to "Site history".
11. **Optional line: done.** The moon line is on, and the night menu says "Behind the sites". That is Dawood's call.

**My own round 7 findings:**
- **White-to-navy cut:** fixed.
- **Sun glow over Sky:** fixed.
- **Return to day as clean as going to night:** fixed on phone.
- **Arabic findability and tap highlight:** fixed.
- **Stars:** fixed.
- **Archive opens on 58/64:** fixed.
- **kite v1's costly fan:** not carried over. The rings measure clean.
- **Dragging the sun** is better than in v3. The glow stays within 1–3 px of the finger and fades as it touches the shore. A 20 px drag springs back in about 100 ms. A 35 px drag commits to night.

**Nothing in v4 is worse than v3,** apart from the Arabic losing its pen (item 4).

## jury-dev: score
kite v4: fit to his taste **9.5/10**, craft **9/10** (v3 was 9 / 8). Better than v3? **yes**

## Anything still worth fixing before Dawood sees it (max 5, ranked; mark blocking)
None of these is blocking.

1. **Switching projects is an instant swap that jumps.** The `hidden` swap has no transition, and the gallery is vertically centred, so the title moves by up to about 40 px between lights (on the phone it sits at y 135 for Mac and 175 for Platform). Pin the title's top edge and add a 150–200 ms crossfade, so it feels like the lake projecting a new picture.
2. **Make the Arabic match the pen.**
   - Drop Alexandria to about 300–380 weight so its stroke is close to the Latin line's.
   - Reveal it with a soft-edged mask moving right to left instead of the hard inset wipe.
   - Clear the hint's hover underline after a tap; it currently stays on.
3. **Flip state at the right moment.**
   - The "Side projects"/"Day job" label and the body background switch at t=0, about 300 ms before anything else moves. Switch both at the midpoint.
   - The background flip is hidden in the viewport. Check on a real iPhone whether Safari's toolbar turns navy early.
4. **Pick the twinkling stars by position, not by `nth-child(11n)`.** On the phone, two of the seven twinkle behind the paragraph text and one at the capture's edge, so only 3–4 are seen in open sky.
5. **Desktop sun drag:** the occasional 33 ms frame and one 50 ms frame remain (4 in 30 transitions). Confirm on real hardware before chasing it further.

## Would Dawood open it on his phone and feel it is his? yes
He gets a bigger ink portrait, his blue signature and a visible cue to his Arabic name. Above all, the sun follows his finger down into his own lake, and the night opens from the point where it sets, with no dropped frames on the phone. The projects are lights on the shore, and Back walks through them. What is left is polish.

### Critical Files for Implementation
- /home/devood/code/Dawood/src/lab/r7/kite/v4/shore.ts (project switch, timing of the label and world flip)
- /home/devood/code/Dawood/src/lab/r7/kite/v4/Lake.astro (gallery anchoring, star selection)
- /home/devood/code/Dawood/src/lab/r7/kite/v4/Signature.astro (Arabic weight and reveal, hint hover)
- /home/devood/code/Dawood/src/lab/r7/kite/v4/Panorama.astro (link label, sun)
- /home/devood/code/Dawood/src/lab/r7/kite/front.css (night body background flip)