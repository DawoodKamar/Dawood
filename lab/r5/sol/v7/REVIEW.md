# Sol v7 · The tear-off

[Visit the front](http://127.0.0.1:4321/lab/r5/sol/v7/) · [Compare v7 with v5](compare.html) · [Phone](screens/final-390.png) · [Desktop](screens/final-1440.png) · [Studio notes](../NOTES.md)

## The moment I changed

On a 390 px phone I could read just four questions on the [old pair of cards](screens/v5-archive-390.png). The date, the headline and the line between them were doing the explaining. I wanted to feel how much work a visitor was being asked to do.

The [December 2024 sheet](screens/proof-390-1.png) carries all eight labels. A pull at the perforation leaves [one email field](screens/proof-390-2.png) and room for the Demo Center. The handoff from cream to blue marks the start of the file. On small landscape screens four rows of two keep the last question and the next email field in view. The page stays square at rest. Even a small rotation softened the print on a standard-density screen.

I re-typeset the field names. They are a reading aid, with a link on the entire sheet and **View original** on its lower edge. Both dates open the actual captures. [December 2024](screens/source-0-390.png) and [December 2026](screens/source-1-390.png) show the surrounding sites, with zoom, panning and a date switcher. The newer page asks for email in the first of two steps. The measured series on the cover ends in Q3 2025. The later capture documents the flow at that date and makes no claim about what caused the earlier increase. [Source record](../../../r3/research/squirro-wayback/EVIDENCE.md)

Scroll forward and up, or use **Tear off** and **Put back**. Both paths use the same turning corner, moving crease and perforated edge as the room photographs. Keyboard focus and deliberate taps can hold a page open. The position of the surrounding text stays fixed when the sheet changes. [Reduced motion](screens/quiet-work-390.png) and [no script](screens/nojs-work-390.png) lay out both sheets in order. [Phone film](motion/tear-390.webm) · [Desktop film](motion/tear-1440.webm) · [Archive tests](tear.json)

## What stayed and what moved

* The first reading still starts with six submissions per thousand views. The figure and the stack advance through 24 to 51. The hero adds one sentence about directing AI agents and approving releases. The only two pen circles are around the selected quarter and “Eight”.
* The cover’s three keys fold into **CV** and **Write to me** in a reserved 44 px margin. The yellow tab remains beside the photographs, labels, receipt and side project. It clears the contact form. The original portrait sits over the lake inside the stamp, without retouching. The receipt still prints 33 checks. The outage and 217 pull requests stay under **Side project**.
* The existing three photographs and clipboard now have warm paper mounts. Each door takes one 280 ms mark to cover the outgoing document. It uses the remainder of the 820 ms turn to uncover the destination, on the same easing curve as the archive. Back feeds the print in immediately. I reversed the sequence of poses to avoid running an ease-out backwards.
* One frame in the desktop film showed an empty mount beside the returning photo. On Back the incoming document now requests the mounts eagerly. Decoding can use at most 70 ms of the opaque portion of the trip. The visible photographs were ready before the sheet moved away in all six [return traces](measure/developed.json). [Before the change](measure/lazy.json)
* The studio restores the previous scroll position when the room link refers to the same plate. After a room reload the existing visit record is used only when its source, destination and visible plate agree. Following **Next experience** to another room lands at that room’s own row. Within a live visit the selected quarter, keyboard focus and unsent draft are restored. The draft stays in memory.

[Workshop and its Back link](motion/workshop-390.webm) · [Hazardous waste and Escape](motion/hazmat-390.webm) · [Chemistry and browser Back](motion/chemistry-1440.webm)

## Performance

I used local Chromium, a 390 × 844 touch profile at 3× pixel density and a 1440 × 900 desktop at 1×. Browser input drove the fan. The measurements were made separately from the films. The same current shared rooms served both versions. I also checked the reduced-motion covers in Firefox at [390 px](screens/firefox-390.png) and [1440 px](screens/firefox-1440.png).

* With HTTP caching disabled the [v5 fan](measure/v5-cold-phone.json) had a 33.4 ms interval during two of five openings. In [eight v7 openings](measure/v7-cold-phone.json) the slowest interval **during motion** was 16.8 ms. The first motion started 160 to 222 ms after navigation. A longer loading frame can still occur before motion starts. All eight runs settled on 5.1% with zero layout shift.
* Printing each group of six on top of the previous group reduces the cold drawing work from 216 individual leaves to 48. The opening clock waits for the moving layers, ink and first print to be ready. Artificially delaying the middle ink by 550 ms kept the initial six in place and the ink in step with the selected quarter. [Handoff checks](measure/handoff.json)
* A deliberate pull commits at a quarter of a stop. In the [12 touch trials](v7-flick.json) 39 px held the selection, 42 px advanced one stop and 72 px worked in both directions. A fast 180 px pull went from 51 to 6 even with 110 ms between the last movement and lift.
* Fast taps exposed one more issue after those runs. Chrome can evict a print after its first decode. I saw a 66.7 ms frame when showing a previously used print. V7 now keeps the moving sheet visible while a returning face decodes again. In [three subsequent runs](measure/v7-redecode.json), each with a flick, a slow pull, a full drag in both directions and six quarter taps, every gesture interval was at most 16.8 ms.

### Time to uncover the next page

I timed from Astro’s navigation start until the paper overlay left the document. Each cell covers two entries into each of the three rooms, plus the six trips back. The gallery and the videos were captured separately.

| Chromium profile | Median v5 | Median v7 | V7 range | Longest frame entering v7’s rooms | Longest frame returning to v7 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Touch | 990.5 ms | **822 ms** | 795–831 ms | 83.4 ms | 66.7 ms |
| Desktop | 1041.5 ms | **812 ms** | 792–836 ms | 50 ms | 66.6 ms |

These numbers include slow frames. On the phone, document swaps can take several frames while the print covers the page. The worst return to v5 in this run was 50 ms on phone and 116.7 ms on desktop. The faster trip still has room to improve on phone. In the v7 touch trials the slowest frame while dragging, first scrolling or touring the page was 16.8 ms. On desktop those three maxima were 33.3, 16.8 and 33.3 ms.

The room can keep starting after the sheet has cleared. In headless Chromium the shared Chemistry simulation gave a worst frame of 250 ms on phone and 316.7 ms on desktop **after reveal**. With v5 and the same room those were 250 and 333.3 ms. I would check GPU behaviour on a physical phone before presenting this as device performance.

[Summary](measure/measured-summary.json) · [V7 frame intervals and event times](measure/v7-measured.json) · [V5 door comparison](measure/v5-overlay.json) · [Test method](../tools/jury7.mjs)

## Verification

* [One continuous width sweep](sweep.json) covers all 1,561 integer widths from 360 through 1920 plus 24 short and tall windows. Zero horizontal overflow, minimum tested text size 13 px, minimum target dimension 44 px. A [second sweep](clearance.json) checks 1,009 combinations of width and height. A narrow 559 × 707 window exposed a collision with the quarter dates. The compact cover now keeps both clear.
* [Dock checks](attention.json) include 1,038 hit tests at 668 scroll positions, including the plate labels, short windows and reduced motion. [Keyboard, contrast and title checks](access.json) include changing motion preferences during the visit. [Additional checks](extra-all.json) include replaying the printer and visiting the CV and Thoughts.
* [All three rooms](routes.json) were entered by touch and mouse with the middle quarter selected and a local draft filled in. I tested each room’s own link, Escape and browser history. [Eight more cases](measure/v7-link.json) isolate the link, a native fragment navigation and a reload. With the fragment path, [v5](measure/v5-rc1.json) returned from 2350 to 2671 px on the phone. V7 returned from 2334 to 2334 px. [Forward, stale fragments and chained rooms](chain.json) · [Native transitions unavailable](no-native-transition.json)
* [The local form test](test-size-gesture-keys-evidence-form-nojs.json) intercepted the POST and checked its fields and the dedicated thanks route. No message was sent. I did not verify hosted delivery, a physical phone or Safari. I ran no production build, changed no shared room code and checked the [133 saved hashes](measure/frozen.sha256) for v5 and v6.
* [Phone against the anchors](../study/v5-v7-against-phone.webp) · [Desktop against the anchors](../study/v5-v7-against-desktop.webp) · [Short covers](../study/v7-shorts.webp) · [Archive in landscape](../study/v7-landscape.webp) · [Both tours in frames](../study/v7-motion-review.webp) · [Full phone film](motion/tour-390.webm) · [Full desktop film](motion/tour-1440.webm)

The [jury’s round 5b result](../../jury/ROUND5B-RESULT.md) was for v5 and v6. My vote is v7. Its strongest change is the second screen. It takes one action to understand what was removed, and one more to inspect the source. My own score and the comparisons are in the [studio notes](../NOTES.md).
