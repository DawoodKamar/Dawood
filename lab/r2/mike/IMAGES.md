# Image log: mike (Class 9)

## Generated images

**None are in the sketch.** One batched job was started and it failed on quota, so the sketch you are looking at uses no generated imagery at all.

| When | Provider and model | Request | Outcome |
|---|---|---|---|
| 2026-12-10 | antigravity, gemini-4-neon, one shared batch of 8 | The eight prompts in `image-requests.md`, sent word for word | All eight `generate_image` calls returned HTTP 429 `RESOURCE_EXHAUSTED`. The error said the quota resets about 4h53m after the attempt. No files were written. |

I did not retry, and I did not swap in another image source. The requests are waiting in `lab/r2/mike/image-requests.md` with the full prompts, aspect ratios, target paths and the rule for rejecting an output. Running that file as one batch is all that is left to do.

| # | Target path | Aspect | Prompt | Status |
|---|---|---|---|---|
| 1 | `public/lab/r2/mike/gen/drum.png` | 3:4 | `image-requests.md`, request 1 | Failed (429), waiting |
| 2 | `public/lab/r2/mike/gen/sample.png` | 1:1 | request 2 | Failed (429), waiting |
| 3 | `public/lab/r2/mike/gen/inspect.png` | 1:1 | request 3 | Failed (429), waiting |
| 4 | `public/lab/r2/mike/gen/document.png` | 1:1 | request 4 | Failed (429), waiting |
| 5 | `public/lab/r2/mike/gen/respond.png` | 1:1 | request 5 | Failed (429), waiting |
| 6 | `public/lab/r2/mike/gen/fix.png` | 1:1 | request 6 | Failed (429), waiting |
| 7 | `public/lab/r2/mike/gen/panel-orange.png` | 16:9 | request 7 | Failed (429), waiting |
| 8 | `public/lab/r2/mike/gen/enamel-white.png` | 1:1 | request 8 | Failed (429), waiting |

## How the rules in `lab/r2/IMAGES.md` are met

- **Never fabricate reality.** The requests are for anonymous objects and surfaces only: a drum, a sample jar, a hard hat, a clipboard, a contained spill, a wrench, a painted steel wall, an enamel plate. None of them is presented as a photo of his work, his sites, his employers or a place he lives.
- **No text in images.** Every prompt forbids lettering, numbers, labels and decals, and the acceptance rule rejects any output that has them. All words on the site are set in type.
- **No portrait generation.** The portrait is his real photo. It is never sent to a model.
- **No brands or logos.** Forbidden in every prompt.
- **One style.** Every photographic image gets one treatment: black halftone ink on coloured stock, or a greyscale wear layer multiplied over flat colour.
- **About 1 megapixel.** Nothing is shown raw or stretched. Halftone dots and multiply layers are resolution-independent at the sizes used.

## What the sketch uses instead, today

Everything visible is either real or drawn in code.

| Asset | Source | Treatment |
|---|---|---|
| `public/lab/r2/mike/portrait-900.webp` | His real portrait, `public/portrait.webp`, scaled down | Live halftone shader. The inspection lens shows the untouched photo. |
| `public/lab/r2/mike/work/*.webp` (6 files) | My own screenshots of the six live sites, taken on 2026-12-10 | Shown as they are, with a credit label where an outside designer or other people's photos are involved |
| Placard faces, stripes, icons, wear | Painted in canvas and SVG at run time | None |
| Paper grain | Generated noise, drawn once in canvas | Multiply over the whole page |
