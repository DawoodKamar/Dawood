# Image requests, studio oscar (round 3)

The round 3 image job failed: nano banana returned 429 RESOURCE_EXHAUSTED on all three tries. Nothing was saved. The site runs on interim images (below), so nothing is blocked.

## Fix pass 1 changes

- The hazardous waste and truck glimpses are now papa's job (FIXES-1). The registry uses `public/lab/r3/hazmat/glimpse.webp` and `public/lab/r3/workshop/glimpse.webp` as soon as they exist. Until then it falls back to:
  - hazmat: `public/lab/r3/shared/doors/hazmat-placard.webp`, a 600×800 crop of the Class 9 placard from papa's `public/lab/r3/hazmat/og.jpg` on his orange;
  - trucks: tango's `public/lab/r3/workshop-tango/glimpse.webp`, a steel nut with a torque stripe.
- The glass drum and glass wheel nut glimpses were deleted. Glass stays only for chemistry.
- Only the chemistry request below is still open.

## Shared style line (append to the prompt)

> Studio still life. Every object is made entirely of clear borosilicate laboratory glass. Seamless, flat, pale warm-grey paper background (hex F1F2EE) filling the whole frame edge to edge, no horizon line, no table edge, no props, no text. Soft, even, diffused light from the upper left, gentle caustics, only a faint soft contact shadow. Shot on a 100mm macro lens at f/8, everything sharp, calm and precise.

Convert the result to WebP at 900×1200 (3:4) and save it at the path given. (Fix pass 2: the interim is now a 900×1200 upscale of the round 2 flask, same crop, so the front-page drop still lines up.) It replaces the interim file with the same name, so no code changes are needed.

| Output path | Aspect | Prompt (then the style line) | Purpose |
| --- | --- | --- | --- |
| `public/lab/r3/shared/doors/chemistry.webp` | 3:4 | One wide-bottomed Erlenmeyer flask of clear lab glass, filling about 70 percent of the frame height, holding perfectly clear water. | Door to the chemistry experience. Interim: the round 2 flask, cropped. No pink in the plate or on the front page. The front page draws a clear drop and ripple over it on hover, aligned to the water surface at (50.2%, 49%); if the flask moves, those coordinates in `front.css` need updating. |

Reference image that keeps the light and lens: `lab/r2/oscar/gen-src/flask.png`.

## Not needed

The chemistry experience itself uses no new generated images. Its burette, falling drop, fallback bloom and (fix pass 2) the faint flask over the water are cut from round 2 plates (see `lab/r3/oscar/NOTES.md`).
