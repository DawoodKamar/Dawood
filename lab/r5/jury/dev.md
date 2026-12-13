## jury-dev — calibration

All three were seen live at 390×844 with touch emulation and at 1440×900. The official jury averages were 7.27 to 7.51, which matches my anchors.

| SOTD site | URL | Design | Usability | Creativity | Content | Weighted |
|---|---|---|---|---|---|---|
| Yehor Herasymenko (SOTD 11 Dec 2026) | https://herasymenkox.com/ | 8.0 | 6.5 | 8.0 | 6.5 | **7.40** |
| Carter Ogunsola (SOTD 19 Nov 2026) | https://carterogunsola.com/ | 7.5 | 7.0 | 8.5 | 7.0 | **7.50** |
| Artemii Lebedev (SOTD 22 Nov 2026) | https://artemiilebedev.com/ | 7.5 | 7.0 | 7.0 | 6.5 | **7.15** |

What these three do on motion, which no version here matches:
- **A real load moment that hands straight into the first screen.** Carter counts 9 to 100, then cards fly into a curved WebGL deck. Herasymenko loads to 30%, then the 3D scene pulls back from a laptop.
- **Live, always-on motion.** Herasymenko's case video plays under the title. Lebedev's reel changes with an RGB-split cut. Carter shows other visitors' cursors live and text scrambles in as it loads.
- **Lebedev's 16 videos held a steady 17 ms per frame on the phone profile**, with no dropped frames.

My bar from this: **SOTD at 7.2 or above, HM at 6.8 or above.**

## jury-dev — verdicts

| Version | Phone first impression (one line) | D | U | Cr | Co | Weighted | Verdict |
|---|---|---|---|---|---|---|---|
| Original home | Lake video and Audiowide name, then the page ends at 1,690px with nothing in it; the canvas costs 83 ms a frame in headless | 6.0 | 5.0 | 5.0 | 3.0 | 5.20 | none |
| r1 a | Benzene ring turns into a hex nut, then six gates, in a pinned section: a real idea but slow-paced. It says "Head of Web" and "Zurich" | 6.0 | 6.5 | 6.5 | 5.0 | 6.15 | none |
| r1 b | A tidy document with a dark "release gate bench"; almost no motion | 6.0 | 7.0 | 5.0 | 6.0 | 6.10 | none |
| r1 c | Touch-the-water shader is cute; the hero text starts blank (frame 0 is empty); wrong title | 6.0 | 7.0 | 6.0 | 6.0 | 6.30 | none |
| r2 kilo | Best WebGL craft overall (point-cloud portrait, rendered objects), but dark, smooth-scroll library, 936 KB, 33 ms median frames | 7.0 | 5.5 | 7.5 | 6.5 | 6.60 | none |
| r2 lima | Pipette drop and pink ink in water: pink on the front page breaks the brief; 67 ms median frames | 6.5 | 5.5 | 7.0 | 6.0 | 6.25 | none |
| r2 mike | Hazmat placards turning on full-bleed colour slabs: bold, but it is all portal and drowns the message | 7.0 | 6.0 | 7.0 | 6.5 | 6.65 | none |
| r3 front | Calm serif and an ink portrait; the door opens with a solid image hand-off (about 500 ms) and comes back to the same scroll position | 6.5 | 7.0 | 6.0 | 7.0 | 6.60 | none |
| uniform | Typed headline, then the page itself runs a pipeline as you scroll: yellow packets move through Spec, Agents, Gates, Person; the eval counter ticks 17 to 52 of 60; the portrait inks in | 7.0 | 7.0 | 7.0 | 7.0 | **7.00** | **HM** |
| victor | A bench with tabs, a before/after scrubber and a dot matrix: competent, busy, and the portrait is washed out | 6.5 | 6.5 | 6.5 | 7.0 | 6.55 | none |
| whiskey | The hero streams JSON and renders 5.1% and a chart as it arrives: the most on-message motion in the set; the dark box eats half the phone hero | 7.0 | 6.5 | 7.5 | 7.0 | **6.95** | **HM** |
| xray | Outline numbers that fill to solid: elegant on desktop; the outlined "0.6%" is hard to read on a phone | 6.5 | 6.5 | 6.0 | 7.0 | 6.45 | none |
| yankee | The glass lens is small on a phone; tapping to the next chapter swaps the picture instead of refracting it; the page is short | 6.5 | 6.5 | 6.5 | 6.5 | 6.50 | none |
| zulu | Hand-drawn ring around 5.1% and a "DK" signature that draws itself, nice; the photo-record flip takes about 400 ms; the page soon turns into the contact form | 6.5 | 7.0 | 6.0 | 6.5 | 6.55 | none |
| nova | Double-exposure mountain reads as stock; the "descent" barely moves while you scroll on a phone | 6.0 | 7.0 | 5.5 | 6.5 | 6.25 | none |
| atlas | The scrubber re-themes the whole hero per era (type, colour, portrait): a real tactile wow, but it takes over, and the halftone portraits of him in a hard hat or lab coat look generated | 6.5 | 6.5 | 7.5 | 6.0 | 6.65 | none |
| ember | Kinetic type; the O in TITRATION opens as a circle that becomes the room. Best door in the set, though the page jumps sideways for a moment mid-open | 7.0 | 7.0 | 7.0 | 6.5 | **6.95** | **HM** |
| relic | Product-render objects; tapping one lifts it and it becomes the orange room behind a skewed wipe; the keycap "press" is only a jump link to #work | 7.0 | 6.5 | 6.5 | 6.0 | 6.65 | none |
| rogue | A WebGL pin field of submissions; "Grid" turns the camera to top-down in about 400 ms with clean easing; 130 KB; it ends quickly | 7.0 | 6.5 | 7.5 | 6.5 | **6.90** | **HM** |

**No version reaches SOTD.** The best is uniform at 7.00, against anchors of 7.15 to 7.50.

## What the best versions got right
- **uniform, scroll section after the hero (Spec, Agents, Gates, Person, Shipped).** It is the only page where scroll timing is designed rather than a stagger of fade-ups. The packets and counters move with the scroll, "Run again" replays it, and it held 17 ms frames on the phone profile.
- **whiskey, first screen.** The streamed render shows him doing the work (his AI chat renderer) instead of describing it. Motion as proof.
- **ember, "Before the web" rows.** The O-shaped door: tap the arrow, the circle grows from the O to full screen with the room photo inside, then shrinks back into the same row on return. That gives the portal idea a hint-sized way in.
- **rogue, hero.** A small (130 KB) WebGL object that is data, with one clear control and a camera tween that settles cleanly. The right size of wow for a light page.
- **relic, "Four objects".** The tapped object lifts out and turns into the room. Good continuity between the object and the room.
- **All r3 and r4 rooms.** Photographic, and browser Back returns to the exact scroll position (4,298px on r3 front, 2,391px on ember). The rooms' own back links go to the version you came from. Reduced motion leaves no hidden text on uniform, rogue, ember, atlas or kilo.

## What a new version must do to win SOTD
1. **One motion system, not a set of tricks.** Pick two durations and one easing family: for example 700–900 ms expo-out for doors and hand-offs, 250–350 ms for buttons and controls. Use them for every reveal, door and return. Today each version has one animated part and the rest is static.
2. **A load-to-hero hand-off under 1.2 s that never holds back the first paint.** The headline paints at once and the signature object assembles into place, like Carter's counter into the deck. Of the r3/r4 pages, only uniform and zulu do anything at load, and neither hands into the signature.
3. **Make the signature the message, and touch-first.** Rogue's pin field built from the real 0.6% to 2.4% to 5.1% readings, or whiskey's streaming renderer as the hero. On a phone it needs a drag or scrub with momentum and a settle, not a button that switches states. Nothing here responds to a finger dragging on the object itself (only atlas has a scrubber, and it jumps between five fixed stops).
4. **Keep ember's O door for the past and make it the only portal.** Shared-element in and out, the same easing both ways, and fix the sideways jump mid-open. Never re-theme the hero (atlas, mike).
5. **Phone polish the SOTDs have and these don't:**
   - Set `-webkit-tap-highlight-color: transparent` and design a pressed state. Every r3/r4 button flashes a default highlight.
   - Fix the frosted header on atlas, yankee and relic: once the name collapses, it smears ghosted content behind it.
   - Don't drop to 33–67 ms frames on scroll (kilo, lima, home). Keep native scroll.
6. **Rhythm and length.** The r4 pages are 3,700–4,500px on a phone and about a third of that is the contact form. Give three or four choreographed sections before contact, each with its own scroll moment, as uniform does once.
7. **Type that moves.** A bold display face on light with one kinetic treatment (ember's name, uniform's typed line). No outlined numbers at hero size (xray).
8. **Facts are a gate, not a score:**
   - a, b and c say "Head of Web" and Zurich, which disqualifies them.
   - Atlas's era portraits risk looking fabricated.
   - Lima's pink breaks the front-page rule.

Calibration, phone, door and interaction captures are in `/tmp/claude-1000/jury-dev/`:
- `cal*-grid.png`: calibration sites
- `m-<version>-grid.png`: phone scroll sequence per version
- `d-<version>-*.png`: desktop captures
- `door-r3front-grid.png`, `door-ember-grid.png`, `door-relic-grid.png`: door transitions
- `tap-*-grid.png`, `atlas-scrub.png`, `uniform-fine.png`: signature interactions

Frame timings come from a headless browser with software rendering, so they are only a relative signal between versions, not real-device numbers. The playwright-cli session is closed.

### Critical Files for Implementation
- /home/devood/code/Dawood/src/pages/lab/r3/front/uniform/
- /home/devood/code/Dawood/src/pages/lab/r4/ember/
- /home/devood/code/Dawood/src/pages/lab/r4/rogue/
- /home/devood/code/Dawood/src/pages/lab/r3/front/whiskey/
- /home/devood/code/Dawood/src/pages/lab/r3/workshop/