# Generated images, studio oscar

All generated with nano banana through one antigravity job. Sources (PNG, 1024×1024) are in `lab/r2/oscar/gen-src/`. The web versions in `public/lab/r2/oscar/gen/` are made by `lab/r2/oscar/process_images.py`: it fits the studio ground as a smooth surface, divides it out and turns white into alpha, so glass, ink and ash keep their own transparency and sit in the water.

## Shared style line (appended to every prompt)

> Studio still life. Every object is made entirely of clear borosilicate laboratory glass, with magenta-pink ink (hex DB0F76) diffusing in water where the prompt says. Seamless, flat, pale grey-green paper background (hex EEF2F1) filling the whole frame edge to edge, no horizon line, no table edge, no props. Soft, even, diffused light from the upper left, gentle caustics, only a faint soft contact shadow. 85mm lens, straight-on, centred, generous empty space around the subject. Quiet, precise, scientific, very high detail. No people, no hands, no text, no labels, no logos, no numbers, no writing of any kind.

## The fixed scene

| File | Aspect | Prompt |
| --- | --- | --- |
| `flask.png` | 1:1 | One large wide-bottomed Erlenmeyer flask of clear lab glass, filling about 70 percent of the frame height, filled to the shoulder with perfectly clear water. The inside of the flask is empty. No ink. + style |

## One layer changes per chapter

Each is an edit of `flask.png`, used as the reference image. Every prompt starts: "Keep the flask, the water line, the background colour, the light and the framing exactly identical to the reference. Change nothing else. Inside the flask, submerged in the water and filling about half of the flask's round body, add:" then the item, then the style line.

| File | Chapter | Item |
| --- | --- | --- |
| `scene-sample.png` | Sample | a lidded sample jar of clear glass holding grey ash, with a thin thread of magenta ink rising from the ash. |
| `scene-inspect.png` | Inspect | a safety hard hat made of clear glass, with a little magenta ink pooled in its crown. |
| `scene-document.png` | Document | a ribbed industrial waste drum made of clear glass, half full of magenta ink. |
| `scene-respond.png` | Respond | a tipped-over glass beaker spilling a ribbon of magenta ink, which is caught and contained by a curled white absorbent spill sock. |
| `scene-fix.png` | Fix | a large hexagonal truck wheel nut made of clear glass, with a single bold magenta torque-marker stripe painted across the nut, and a glass torque wrench resting against it. |
| `scene-desk.png` | Today | a small open laptop made of clear glass, its screen glowing a soft pink. |

## Standalone objects (same items without the flask, 1:1, object filling about 55 percent of the frame)

`obj-sample.png`, `obj-inspect.png`, `obj-document.png`, `obj-respond.png`, `obj-fix.png`, `obj-desk.png`. Same item text as above, written as a full sentence, plus the style line. Kept as spares; the site uses the flask scenes.

## Reused from the round 2a sketch (studio lima)

- `portrait-ink.png`: the ink-wash portrait made from `public/portrait.webp`. Here it is only cut out of its paper (`portrait-cut.webp`). Nothing about his face was regenerated.
- `burette-glass-a.webp`, `burette-drop-a.webp`: the burette and its drop.
- `ink-flood.webp`: ink texture inside the flood.
- `ink-bloom-wide.webp`, `ink-bloom-tall.webp`: still ink blooms, used as the reduced-motion and no-WebGL water. `bloom-mask.webp` is made from the tall one and drives the ink-bloom reveals.

Prompts for those are in `lab/r2/lima/IMAGES.md`.
