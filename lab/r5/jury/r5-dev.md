## jury-dev — anchor re-check

I re-checked two anchors live at 390×844 with touch emulation today. Both still sit where I put them, so my bar stays the same: Site of the Day (SOTD) from 7.2, Honourable Mention (HM) from 6.8.

- **https://carterogunsola.com/: 7.50 (unchanged).** The WebGL deck does not scroll, and it runs at a 67 ms median frame in headless software rendering. That is the same "heavy on emulation" signal as last time.
- **https://artemiilebedev.com/: 7.15 (unchanged).** Its 16 videos run at a steady 16.7 ms per frame (p95 16.7), the same as in my baseline.

**How I measured.** The shared T3 preview browser would not start: the host's AppArmor blocks it. I used `playwright-cli` sessions `jury-dev` (iPhone 13 profile at 390×844, 3× pixel density, touch) and `jury-dev-d` (1440×900).
- Every gesture was a real touch-event drag or swipe sent through the Chrome DevTools Protocol. Synthesized scroll gestures did not scroll in this setup, so I didn't use them.
- I logged every animation's duration and easing, and counted rAF calls per 100 ms.
- This seat is read-only this round, so I saved no new captures or motion files. For visual reading I used the studios' own stills in `lab/r5/*/screens` and `lab/r5/*/study`.
- `playwright-cli` wrote its usual console logs and two snapshot files into the gitignored `/home/devood/code/Dawood/.playwright-cli/` folder. Both sessions are closed.
- Frame times come from headless Chromium, so they compare the candidates with each other. They are not real-device numbers.

## jury-dev — round 5
| Candidate | Phone first impression | D | U | Cr | Co | Weighted | Verdict | Beats best earlier on phone? |
|---|---|---|---|---|---|---|---|---|
| **vega v6** | Wide custom "Dawood Kamar" lettering with a joined OO. Below it, a glossy blue tape prints 5.1%. Over 800 ms it runs 0.6 → 2.4 → 5.1 and stops. You pull it with a finger, and a flick moves it one stop. | 7.5 | 7.5 | 7.0 | 7.0 | **7.35** | **SOTD** | **Yes.** It is the only one with a coded motion system (300 / 800 ms and one curve, shared by the hero, the settle and the door). The door is ember's O done properly. All four hero frame runs had a 16.8 ms max. |
| **lyra v5** | The clearest poster of the four. A blue tally counter hangs from the O of a blue condensed name. Its drums roll the readings in 900 ms with a mechanical wobble, and a press settles in 320 ms. | 7.5 | 7.0 | 7.0 | 7.0 | **7.20** | **SOTD (at the line)** | **Yes.** It is the cleanest on frames: 16.8 ms max on load, drag and the whole scroll. The poster has one focal point, which none of the earlier versions had. |
| **orion v4** | Rogue's pin bed now spells his name. Dragging prints 6, 24 or 51, and a flick glides one stop and settles exactly. The first screen is busy: about eight tiers. | 7.0 | 7.0 | 7.5 | 7.5 | **7.15** | HM | **Yes, against rogue.** The pins now take a drag with momentum, and three more pin pieces assemble as you scroll. But its phone first screen is busier than rogue's. |
| **sol v4** | Yellow ground, a condensed black caps name and a hand-rendered orange fan of forms. On load it sweeps 6 → 24 → 51 and a "drag" cue is scribbled in. It is the boldest poster and the heaviest renderer. | 7.0 | 7.0 | 7.5 | 7.0 | **7.10** | HM | **Yes, narrowly.** It does everything uniform didn't (load demo, scrub, matched door), but frames drop on the phone and it reads louder than relic or uniform. |

**What all four now do** (none of the 19 earlier versions did this):
- The headline paints in the first frame (first contentful paint at 64–132 ms).
- A load demo of 0.8–1.1 s runs the real readings on the hero object and stops by about 1.1 s.
- The hero object takes a horizontal finger drag (`touch-action: pan-y`) and settles on a stop in 300–500 ms.
- The door is a shared-element view transition in, with the same transition reversed on Back. Back restores the exact scroll position (sol 2502, orion 4657, lyra 3618, vega 3395) and focus returns to the door.
- Reduced motion leaves no animations running and no hidden text.
- Tap highlight is transparent, and pressed states exist.

The rest of this report is about how they differ.

**Shared-code note (all four, not scored).** Each studio's 710–820 ms door runs over the shared rooms' own animations: a 340 ms door edge, a 600 ms `html` animation and a 1,000 ms old-page fade on exit. Entering Chemistry on desktop gives one 300 ms frame in all four. That belongs to `/lab/r3/` and should be fixed once there.

## Per candidate: what stops it being SOTD (if anything)

### vega v6
1. [blocking-for-SOTD] **Phone, 560–3,900 px.** The four sections below the hero don't move while you scroll. Only tapping does anything ("Open form", the launch stops, "Check these pages", which runs for about 1.6 s). The page-rAF probe found no scroll-triggered motion, and the same blue tape appears four times (5.1%, the 33-mark ruler, 0/5, 2018). **Fix:** give each section one scroll-linked tape move on the same 800 ms glide, for example:
   - the tape feeds into the ruler;
   - the 0/5 tape advances as you arrive;
   - the 2018 roll turns face-on as it enters view.
2. [should] **Phone hero.** A deliberate slow 72 px drag lets go and springs back to 5.1%. On a 390 px tape that feels like the tape is refusing. **Fix:** commit to the next stop at about 25% of a stop's width, or follow the finger 1:1 until release.
3. [nit] **Controls.** Button colour and opacity transitions use `ease` instead of the `--glide` token. Use the token everywhere.

### lyra v5
1. [should] **Motion system.** It uses four durations (320 / 710 / 800 / 900 ms) and two curve families. The door uses an ease-in-out, `cubic-bezier(.64,.04,.19,1)`, so it starts slowly after the tap. **Fix:** reduce to 320 ms and 800 ms, and give the door an expo-out curve so it moves as soon as you tap.
2. [should] **Phone scroll.** There is one scroll-entry moment, the gear plate at about 2,240 px (about 750 ms of rAF). Everything else is a still plate or a tap, and nothing moves after the first second. **Fix:** give the counter a role in the 217 section and the rooms list as they scroll in, the way orion does.
3. [should] **Phone hero.** The counter is a still generated image with DOM drums, so the body never tilts under the finger. **Fix:** add a small swing of the hanging counter driven by drag velocity, settling in 320 ms.
4. [nit] **Phone.** Body copy is 14 px. Use 16 px.

### orion v4
1. [blocking-for-SOTD] **Phone first screen.** Eight tiers: avatar and title, "Drag to compare", the pin bed, a two-line headline, 51 with Grid, the rail, three readings and the dock. At 390 px the pin lettering reads as texture before it reads as a name. **Fix:** drop the avatar row and the hint, and let the pins be the name and the hint.
2. [should] **Door, phone and desktop.** The door runs 800 ms on a symmetric `cubic-bezier(.74,0,.26,1)`. After about 160–200 ms of routing, the ring barely moves for another ~150 ms, so the tap feels late. **Fix:** use expo-out going in and the same curve reversed coming back.
3. [should] **Section heads.** Big Shoulders in uppercase (see the type question below).
4. [nit] **Hero.** The pins switch from the number back to the name 1.85 s after you let go, on a timer and without any input. **Fix:** switch back when the bed scrolls away, not while someone is reading the number.

### sol v4
1. [blocking-for-SOTD] **Phone frames.**
   - At 280–570 px on the first scroll, as the fan leaves the screen, I saw 50, 83 and 117 ms frames in one of two runs.
   - Returning from a room stalls for 117–150 ms in both runs, the worst of the four.
   - On desktop the hero drag has a p95 of 33 ms and a max of 100 ms (a 1,500 px canvas buffer).

   **Fix:**
   - Keep the motion-resolution buffer until scrolling has been idle for at least 300 ms.
   - Draw the 2× face off the main path.
   - Pre-render the settled face before the return transition starts.
2. [should] **Phone hero flick.** A fast 180 px flick (about 0.94 px/ms) from 51 lands on 24 and never carries to 6. Momentum only counts if the finger lifts within 92 ms of its last move. Orion and lyra carry the same flick to the next stop. **Fix:** use a wider velocity window (about 120 ms) and project at least one stop.
3. [should] **Type.** A condensed caps name plus condensed headlines at 66% width (see the type question below).
4. [nit] **Desktop.** The room's own Back link lands 25 px off (2,448 → 2,473). The browser's Back is exact.

## Type question
The condensed face does work as a logotype that carries the object: lyra's counter hangs from the O of its name. But three of the four repeat the pattern Dawood rejected in every section head: Sol at 66% width and weight 900, Lyra's "Meter" at 69% width, and Orion's Big Shoulders in uppercase. On a phone that turns every section into the same shouting poster.

Vega's answer is the right one: wide, mixed-case custom lettering whose joined OO sets up the door. Orion's other answer also works: the name built from the signature object itself.

My advice: keep a condensed face only for one logotype moment, if at all. Set the section heads in the wide or text family. For Sol and Lyra, the name itself should change too.

## Ranking and which one to iterate
1. **vega v6: 7.35, SOTD.** Iterate this one.
2. lyra v5: 7.20, SOTD at the line.
3. orion v4: 7.15, HM.
4. sol v4: 7.10, HM.

Vega is the only one whose motion is one system in code (`motion.js`: 300 ms, 800 ms and one `glide` curve, shared by the hero settle, the opening move and the door). Its door is the circular aperture from the year roll, reversed exactly on Back. That is the shared-element door I asked for in round 4. It also held clean frames everywhere and already answers the type question.

What to bring into Vega:
- orion's one assembly per section as you scroll;
- lyra's mechanical detail, meaning the drum-style ease and hold to rewind, applied to the tape;
- a fix for the slow-drag stop threshold.

Do that and it clears the anchors outright instead of only just.

### Critical Files for Implementation
- /home/devood/code/Dawood/src/lab/r5/vega/v6/motion.js
- /home/devood/code/Dawood/src/lab/r5/vega/v6/portal.js
- /home/devood/code/Dawood/src/lab/r5/vega/v6/page.js
- /home/devood/code/Dawood/src/lab/r5/orion/v4/instrument.js
- /home/devood/code/Dawood/src/lab/r5/lyra/v5/roll.js