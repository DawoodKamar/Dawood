# Generated imagery (nano banana)

Gemini's image model (nano banana) is available. Use it to raise the imagery: backgrounds, materials, textures, objects, atmosphere, and stylised treatments of the portrait.

Example of what it makes: `lab/r2/_imagegen/test-nut.png`, a macro photo of a worn hex nut with a yellow torque stripe.

## What it can do

- Text prompt to image. Aspect ratios: 1:1, 2:3, 3:2, 3:4, 4:3, 9:16, 16:9.
- Output is about 1 megapixel (16:9 is 1344×756). There is no higher resolution. For anything full-bleed on desktop, design for that: grain, dither, halftone, blur, duotone, a shader displacement, parallax layers, or a cropped, smaller placement. Don't stretch a raw 1344px photo across a 2560px screen and call it done.
- Editing: it accepts reference images (local file paths), so it can restyle, extend or combine them. Convert `.webp` to PNG first (Pillow is installed).
- JPEG output. Convert and compress for the web yourself (WebP or AVIF through Pillow, or JPEG at sensible quality).

## Rules

- **Never fabricate reality.** No photorealistic images of Dawood in places or situations that didn't happen. No fake screenshots of his work. No images of real brands, logos, client sites or products. No invented "workplace" photos presented as his.
- **The portrait** (`public/portrait.webp`) may be restyled in ways that read as clearly stylised: an illustration, an engraving, a sculpture, a halftone or duotone, a 3D-print look. It must not change his face or body into someone else, or put him in a fake scene.
- **No text in images.** Type is set in HTML.
- **Generated is fine for:** materials (steel, enamel paint, glass, lab glassware, water, paper, concrete, rubber), objects (nuts, bolts, torque wrenches, beakers, molecules, test tubes, hazmat drums, spill kits), Swiss landscapes and atmosphere without identifiable people, macro textures, and abstract fields to feed shaders.
- One style per site. Generate a consistent set (the same light, lens and palette) rather than a mixed bag.
- Record every prompt you used in `lab/r2/<code>/IMAGES.md` next to the file name, so the set can be regenerated or extended later.

## How to get images

- **If you run on Gemini** and have the `image-generator` subagent (`generate_image`), use it directly.
- **If you have T3's `delegate_task` tool**, you may start image jobs yourself. Use target `{ "providerInstanceId": "antigravity", "model": "gemini-4-neon", "options": { "thought_level": "high" } }`, `isolation: "shared"`, `mode: "async"`, and a task like: "Use your image-generator subagent (generate_image, nano banana) to make these images. Save each one, converted to PNG, at the exact path given. Write nothing else. [list: path, aspect ratio, prompt, reference image paths]". Put a batch of images in one job, not one job per image. Save outputs under `public/lab/r2/<code>/gen/`. Then keep building while it runs.
- **Otherwise**, write your requests to `lab/r2/<code>/image-requests.md` (for each: output path under `public/lab/r2/<code>/gen/`, aspect ratio, prompt, reference images, purpose), keep building with a placeholder, and say in your report that the requests are waiting. The organiser will generate them.
