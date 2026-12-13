# Neon seat, round 3 pass 2 (summary)

The full verdict is in the T3 thread "Round 3 jury pass 2 · Neon seat".

| Piece | Design | Usability | Creativity | Content | Weighted | Blocking |
|---|---|---|---|---|---|---|
| Front page | 8.0 | 8.0 | 7.5 | 8.0 | 7.9 | yes |
| Chemistry | 8.5 | 8.0 | 8.5 | 8.5 | 8.4 | no |
| Hazmat | 8.0 | 8.5 | 8.5 | 8.5 | 8.3 | no |
| Truck room | 8.0 | 8.5 | 8.5 | 9.0 | 8.4 | no |

## Blocking

- **Front page, hazmat glimpse.** The `.sig-leaf` 3D layer paints outside the `.glimpse` clip-path when `.is-in` is added, so a white triangle floats in the air. At rest, the unflipped leaf covers the Class 9 stripes (front.css:368-381, 417-420, 545-548).
- **Shared chrome, focus.** `focusDoor` doesn't hold in production. `activeElement` stays BODY after an Escape return and after a `#row-*` hash arrival. ClientRouter's post-swap focus reset likely overrides it (chrome.js:321-324, 372, 448-456).

## Should

- **Front page.** 392 words in `<main>`. The CV still lists scggroupllc.com. The 5.1% dot runs under the CV pill while scrolling.
- **Chemistry.** On phones the beat text collides with the burette; increase `.ch-beat` right padding below 768px. When flooded, the burette turns murky under the scrim. The stamp shows on a mid-page reload.
- **Hazmat.**
  - The pills use `--page-ground` instead of `--scrim`, so orange pills sit over the yellow, white and red bands.
  - The slip text updates late; update it at the flip midpoint.
  - The stamp's start scale is 1.8; use 1.25.
  - The drum and berm plates look flatter than the placard.
- **Truck room.** On phones beat 1's van peeks into the opening screen under the stamp. The diagnosis needs a readable chamber, clevis and air line, and softer icicles. The cut between beat 1 and beat 2 needs more breathing room.
- **Shared chrome.**
  - Font preload warnings remain (switzer, newsreader, the italic).
  - Hazmat glimpse.webp isn't exact #FF6A00, so seams show in the door.
  - Pills should take `color-mix(var(--scrim, var(--page-ground)) 84%)`.
