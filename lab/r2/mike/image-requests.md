# Image requests: mike (Class 9)

Status: **waiting**. I started one batched job on the antigravity provider (gemini-4-neon) on 2026-12-10. All eight `generate_image` calls failed with HTTP 429 `RESOURCE_EXHAUSTED` (quota resets about 4h53m after the attempt). No files were written. The sketch runs on procedural placeholders until these exist.

Output folder: `public/lab/r2/mike/gen/`. Save as PNG at the exact path.

## How the images get used

Nothing is shown raw. Every photographic image on this site goes through one treatment: black halftone ink on coloured stock (the same shader as the portrait), or a multiply layer of paint wear over a flat colour. That keeps one style, hides the 1 megapixel limit, and means the set only needs clean silhouettes, strong tonal contrast and sharp focus.

## Rules for every image

No text, letters, numbers, logos, brand marks, labels, stickers, decals, people, hands or watermarks. Nothing that looks like writing, even blurred. One consistent set: the same neutral studio light, realistic worn industrial objects, no stylisation, no colour grading.

Shared style for images 1 to 6 (referred to below as [shared style]):

> Studio product photograph on a pure white seamless background (#FFFFFF, no vignette, no gradient, no horizon line). Hard, even, neutral lighting with only a small soft contact shadow directly under the object. High contrast, sharp focus across the whole object. The object is centred and fills about 80 percent of the frame, with clean white margin on all four sides, nothing cropped. Realistic, used, slightly worn industrial object, not new and not dirty.

## Requests

| # | Path | Aspect | Purpose |
|---|---|---|---|
| 1 | `gen/drum.png` | 3:4 | Intro panel of "Same verbs. Different load.": giant tone-on-tone halftone behind the placard |
| 2 | `gen/sample.png` | 1:1 | Sample panel (green): halftone object |
| 3 | `gen/inspect.png` | 1:1 | Inspect panel (yellow): halftone object |
| 4 | `gen/document.png` | 1:1 | Document panel (white): halftone object |
| 5 | `gen/respond.png` | 1:1 | Respond panel (red): halftone object |
| 6 | `gen/fix.png` | 1:1 | Fix panel (blue): halftone object |
| 7 | `gen/panel-orange.png` | 16:9 | Hero and footer: desaturated and multiplied over the flat orange, so the headline reads as paint on a trailer wall |
| 8 | `gen/enamel-white.png` | 1:1 | Wear map multiplied into the faces of the 3D placard |

No reference images are needed for any of them.

### 1. `gen/drum.png` (3:4)

[shared style] A single used 200 litre (55 gallon) steel drum standing upright, with two rolled hoops around the body and a bolt-ring closed lid. Painted plain dark navy blue enamel, scuffed, with a few small dents and scratches showing bare steel. Photographed at eye level from slightly above, three-quarter view so the lid ellipse is visible. Completely blank: no labels, no stencils, no markings.

### 2. `gen/sample.png` (1:1)

[shared style] Flat lay shot from directly above. A clear glass laboratory sample jar with a plain metal screw lid, lying on its side, half filled with fine dark grey ash. Next to it, laid diagonally, a stainless steel long-handled sampling scoop holding a small heap of the same grey ash, with a little ash spilled beside it. Blank jar, no label.

### 3. `gen/inspect.png` (1:1)

[shared style] A single safety hard hat, industrial style with a short front brim and a ridge along the top, in dark charcoal grey, scuffed from use. Three-quarter view from slightly above so the dome and the brim both read clearly. Completely blank shell, no stickers, no logo.

### 4. `gen/document.png` (1:1)

[shared style] Flat lay shot from directly above, rotated about 12 degrees. A worn aluminium clipboard with a strong steel clip, holding a thick stack of completely blank multi-part carbonless paper forms whose edges are slightly fanned so the separate sheets show. The top sheet has only empty ruled boxes and lines printed in dark ink, with absolutely no writing, no words and no characters inside them. A plain black ballpoint pen lies across the lower right corner.

### 5. `gen/respond.png` (1:1)

Top-down photograph from directly above of a clean, pure white floor. In the centre, a glossy black liquid spill with an irregular organic outline, fully enclosed by a ring made of one white tubular absorbent sock boom laid in a rough circle around it, the two ends of the boom overlapping. Two grey rectangular absorbent pads lie on the edge of the puddle, soaking up the liquid and darkening where they touch it. Hard, even, neutral light, small soft shadows, high contrast, sharp focus. The ring fills about 80 percent of the frame with white margin on all sides.

### 6. `gen/fix.png` (1:1)

[shared style] Flat lay shot from directly above. One large heavy-duty steel combination wrench (open end and ring end), drop-forged, worn with scratches and dark oil staining, laid diagonally from bottom left to top right. Beside its open end, one large heavy truck wheel lug nut. No engraved sizes, no markings on the wrench.

### 7. `gen/panel-orange.png` (16:9)

Perfectly flat, front-on photograph of a smooth sheet-steel wall panel, like the side of a truck trailer, painted in saturated safety orange enamel. The wall fills the entire frame edge to edge with no perspective, no horizon and no background. Two vertical seams of evenly spaced round rivet heads run from top to bottom, one about a quarter of the way in from the left and one about a quarter in from the right. The paint is real and used: fine hairline scratches, a few scuffs, small chips showing grey primer, faint vertical streaks of road grime darker toward the bottom, slight orange-peel paint texture. Even overcast daylight, no cast shadows, no reflections of the surroundings, no glare. No text, no logos, no decals, no reflective tape, no lights, no handles.

### 8. `gen/enamel-white.png` (1:1)

Macro, perfectly flat, front-on texture photograph of a white enamel-painted aluminium sign plate that has spent years outdoors on a truck. It fills the whole frame. Fine hairline scratches running in random directions, a few longer scuff marks, tiny chips, faint grey road dust in patches, very subtle uneven gloss. Even diffuse light, no shadows, no reflections, no edges of the plate visible, no holes, no rivets, no text.

## Acceptance

Reject and regenerate any image with text or lettering, a logo, a person or hand, or an object cropped at the frame edge.

## What happens when they arrive

One hook is already wired, the rest is a short job for the build stage.

- **Wired now.** Image 8, converted to greyscale and saved as `public/lab/r2/mike/gen/enamel-wear.webp` (1024 px square), is picked up on the next page load and multiplied into every face of the 3D placard (`Layout.astro` checks for the file, `faces.ts` applies it). Until it exists the faces use scuffs painted in canvas.
- **Not wired yet.** Images 1 to 6 go through the same live halftone shader as the portrait (`placard.ts`, `setPortrait`), one plate per panel of the pinned sequence, tone on tone behind the placard. Image 7 becomes a desaturated multiply layer over the orange of the hero and the footer. Neither has a slot in the sketch today, so nothing breaks while they are missing.

Nothing is preprocessed into dots ahead of time: the screen is drawn live so the dot size can follow the scroll, as it does on the portrait.
