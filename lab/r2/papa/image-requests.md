# Image requests waiting (papa)

The nano banana quota was exhausted when I tried (HTTP 429, RESOURCE_EXHAUSTED, "quota will reset after 4h55m", 11 Dec, two attempts 60 s apart). Nothing was generated. The site runs today on plates I drew myself (`lab/r2/papa/tools/make-plates.mjs`), so these requests upgrade it; they do not unblock it.

When the images exist, run `node lab/r2/papa/tools/process-plates.mjs`. It turns each raw PNG into the web file the site already loads, at the same path the drawn plate uses, so no code changes are needed.

Target: `{ "providerInstanceId": "antigravity", "model": "gemini-4-neon", "options": { "thought_level": "high" } }`, one batch, save as PNG at the exact paths.

## Shared style for plates 1 to 6

Repeat this in every prompt so the set matches:

> A hand-painted ink wash illustration on smooth, flat, pure white paper. Painted only in magenta-pink ink (close to #DB0F76) that deepens to a dark wine (#5A0530) where the ink is dense, with loose visible brush strokes, soft wet-in-wet blooms at the edges and one or two small ink drips. One single object, centred, filling about 60 percent of the frame, seen in three-quarter view from slightly above. The background is plain flat pure white with nothing else on it: no table, no horizon, no border, no frame, only a faint pale wash under the object. No people, no hands. Absolutely no text, letters, numbers, labels, logos or watermarks.

| # | Save to | Ratio | The object (append to the shared style) | Used for |
|---|---|---|---|---|
| 1 | `lab/r2/papa/raw/plate-jar.png` | 1:1 | a glass laboratory sample jar with a metal screw lid, one third full of fine ash, with a small steel sampling scoop leaning against it | Chapter "Sample" |
| 2 | `lab/r2/papa/raw/plate-hardhat.png` | 1:1 | a scuffed industrial safety hard hat sitting upright, with a pair of safety glasses resting in front of it | Chapter "Inspect" |
| 3 | `lab/r2/papa/raw/plate-drum.png` | 1:1 | a steel 200-litre hazardous waste drum standing upright, with a ring-clamp lid, two rolling hoops around its body and one blank diamond-shaped label on its side. The label is empty | Chapter "Document" |
| 4 | `lab/r2/papa/raw/plate-spill.png` | 1:1 | a steel pail tipped over on its side with a pool of liquid spreading from its mouth, and a long absorbent spill sock curled around the edge of the pool to contain it | Chapter "Respond" |
| 5 | `lab/r2/papa/raw/plate-nut.png` | 1:1 | a heavy truck wheel lug nut standing on end, marked with one stripe of torque paint across its flats, with a long steel torque wrench lying behind it | Chapter "Fix" |
| 6 | `lab/r2/papa/raw/plate-desk.png` | 1:1 | an open laptop computer with a completely blank screen and no logo anywhere, with a plain ceramic mug beside it | Chapter "Now" |

No reference images. Objects only, no people, nothing that reads as a real brand.

## Optional

| # | Save to | Ratio | Prompt | Used for |
|---|---|---|---|---|
| 7 | `lab/r2/papa/raw/flask.png` | 3:4 | Studio macro photography of one empty clear glass Erlenmeyer flask (conical laboratory flask) standing upright, seen straight on at eye level, perfectly centred and symmetrical, the whole flask visible with a margin of empty space around it. Thin clear borosilicate glass with crisp dark edges and a few soft white highlights, no liquid inside, no stopper, no printed graduations. Pale cool grey-white seamless background close to #EEF2F1, completely even and flat with no gradient, no visible table edge and no horizon, only a very faint soft contact shadow under the base. Soft diffused daylight from the upper left, very fine detail, calm and clinical. Absolutely no text, numbers, labels, logos or watermarks. | Would replace the drawn flask in the chapters scene. Only worth using if it comes out symmetrical. |
