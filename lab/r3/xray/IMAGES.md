# xray images

Shipped, in `public/lab/r3/front-xray/`:

| File | What it is |
|---|---|
| `now.webp` | The real photo (`public/portrait.webp`), greyscale, cut out. No generation. |
| `past-chemistry.webp` | Two-colour halftone (violet ink, teal). Lab coat. |
| `past-hazmat.webp` | Two-colour halftone (black ink, orange). Hard hat and hi-vis vest. |
| `past-workshop.webp` | Two-colour halftone (navy ink, amber). Mechanic's coveralls. |

Rebuild them with `python3 lab/r3/xray/tools/portrait.py` (`--no-gen` halftones the real photo with no clothing edit).

## How the past frames are made

1. An image-editing model edits the real photo's clothing only (prompts below). Raw edits: `lab/r3/xray/gen-src/_raw-<id>.png`. They are photoreal, so they stay out of `public/` and must not be published.
2. The script fits each edit to the real photo (scale and shift, by matching the face area) and pastes the **real head** back over it with a soft mask: the whole head for chemistry and workshop, brow to chin for hazmat, where the hat covers the crown. `gen-src/_check-<id>.png` shows the result before the halftone.
3. Two halftone plates: the accent colour carries the mid-tones, the ink only the darks, set slightly out of register. The result is flattened on the page's ground (#F6F6F3) and reduced to exactly three colours, then saved as lossless WebP at 560px (`past-<id>.webp`, 21 to 33 KB) and 248px (`past-<id>-s.webp`, 5 to 7 KB).
4. The hazmat frame uses a lighter ink plate and keeps the orange plate out of the skin, so the face under the hat keeps the photograph's light and shape.

## Prompts (one image-editing job, reference `gen-src/_ref-portrait.png`, 3:4)

Shared rules: change only the clothing (headwear only where stated); keep the face, head, expression, stubble, head angle, pose, scale and framing exactly as in the reference; plain pure white background; no scene, props, text, logos or badges; soft daylight matching the reference.

- **chemistry:** replace the black T-shirt with a plain white cotton laboratory coat, buttoned, with a simple collar, worn over a dark shirt. No goggles, no headwear.
- **hazmat:** replace the black T-shirt with an orange high-visibility safety vest with silver reflective stripes over a dark long-sleeve work shirt, and add a plain white hard hat (the face below the brim stays exactly as in the reference).
- **workshop:** replace the black T-shirt with dark navy-blue mechanic's work coveralls with a zip front and a collar, slightly worn, with a reflective stripe across the chest. No headwear.
