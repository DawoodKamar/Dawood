# Neon seat, round 3 (summary of verdict)

The full verdict is in the T3 thread "Round 3 jury · Neon seat".

| Piece | Design | Usability | Creativity | Content | Weighted | Blocking |
|---|---|---|---|---|---|---|
| Front page | 8.0 | 7.0 | 7.0 | 8.0 | 7.5 | yes |
| Chemistry | 8.0 | 6.5 | 8.5 | 8.0 | 7.7 | yes |
| Hazmat | 8.5 | 6.5 | 8.5 | 8.5 | 7.9 | yes |
| Truck: sierra | 7.0 | 8.0 | 8.0 | 8.5 | 7.7 | no |
| Truck: tango | 7.5 | 6.5 | 7.5 | 6.0 | 7.1 | yes |

## Blocking findings

**Front page.** At 390px, `.hero-name` keeps `align-self: end` (front.css:49, 390–396), so the name sits flush right.

**Chemistry.**
- At scroll bottom, "Pink means it worked." slides under the fixed chrome (chemistry.css:233–249).
- The flooded stamp is white on the light exit strip, at about 1.1:1 contrast (chemistry.css:277).

**Hazmat.** On phones the placard sits above the flip button and scrolls off screen while you use the button (styles.css:237–240).

**Tango.**
- Seven labels are 12px on phones.
- The torque hold uses clamped `dt`, so it reaches only 64% after 2.3s; release subtracts 4%.
- The page runs 1,007 words, with CV stacks, freelance work and a marketplace table, which breaks the room shape.

**Shared chrome.**
- The "Today, Switzerland" stamp is not cleared when `openDoor()` runs, so it shows over the trip into the next room (chrome.js:186–201, 253–268).
- The glimpse images are hard-edged grey studio rectangles that contradict the rooms behind them (experiences.ts, tokens.css:260–264).

## Should

- Front page:
  - The glimpses overflow their row band.
  - The reveal threshold leaves #method invisible after a return. Use threshold 0.02 and reveal anything already on screen at page-load.
  - The page runs 513 words against a target of about 250.
  - The mobile CV and Menu pills float over the path rows.
- Chemistry: check for per-frame ReadPixels stalls (may be a headless artefact).
- Hazmat:
  - The flip observer lags a beat behind the scroll. Use threshold 0.25 and an 80ms delay.
  - The length label disagrees with the registry.
- Sierra:
  - The van interior is drawn in cartoon-flat primary colours.
  - The "Another mechanic" cards look like grey wireframe placeholders.
  - The torque readout resets to 000 between nuts. Use `performance.now() - pullStart`.
- Tango:
  - The cursor badge covers button labels.
  - The 3D nut escapes its stage.
  - The procedural metal looks plastic.
  - It shares Big Shoulders with hazmat.
- Shared chrome:
  - Fade the stamp out on first scroll.
  - Read every length label from experiences.ts.
  - Fix the font preload mismatch.

## Truck verdict

Keep **sierra** as the base, with its story, Archivo, the star-pattern torque, and about 480 words. Merge in from tango:
- a photographic dark-steel van plate with the four-bay shelf selector, in place of sierra's cartoon van;
- the paper-to-software contrast, in place of sierra's grey wireframe cards.

Mention the marketplace app in one line at most, as "code-complete, not launched".
