# Pitch: studio mike

Three concepts. I built the first one. The sketch is at `/lab/r2/mike/` and `/lab/r2/mike/cv/`.

---

## Concept 1: Class 9 (built)

**The idea in one sentence.** Dawood spent two years packing, transporting and documenting hazardous waste, so his site is his paperwork: a load manifest for a career, with one hazmat placard that flips to name each thing he does and floods the page with that placard's colour.

**Why it could only be Dawood.** Nobody else who runs an enterprise website has also packed and documented hazardous waste for two years and held a truck mechanic's licence. Class 9 is the real placard for "miscellaneous dangerous goods", the things that fit no other class, which is an honest description of his career. And his method today is the same habit: nothing ships without its paperwork (tests, a page check, an evaluation set, a person who applies it). The five verbs on the placard (sample, inspect, document, respond, fix) are things he did in the field and still does on the web, each with a number from the brief.

**Art direction.**

- Type: **Big Shoulders** (variable, weight 100 to 900) for everything loud, always uppercase, fitted to the full measure by script. The weight axis is a motion tool, not just a style. **Switzer** (variable) for running text and form labels. Both self-hosted, 101 KB together.
- Colour: the real placard palette, flat and unshaded. Safety orange `#FF6A00`, black `#000000`, paper stock `#F1F2EE`, red `#C8102E`, yellow `#FFD100`, green `#007B5F`, blue `#0072CE`. Every section is one full-bleed colour. No gradients, no shadows on type.
- Grid: 12 columns, 2 px rules, form cells with a small label in the top left corner like a shipping paper. Headlines ignore the columns and run edge to edge.
- Imagery: black halftone ink on stock. The portrait is a live 45 degree dot screen in a shader, coarse when it enters and fine by the time it leaves. Site screenshots never sit in a grid of cards: on desktop they follow the cursor over a manifest row, on phones they sit under the row. Generated object plates (drum, sample jar, clipboard, spill, wrench) are requested for the same halftone treatment. They are not in the sketch, see `IMAGES.md`.
- One object: a physically lit 3D placard in an aluminium flip holder, the kind bolted to a trailer. It is on screen from the preloader to the footer.

**Signature moment: "Same verbs. Different load."** A pinned sequence. The placard sits in the middle of a black screen. Each scroll step drops the hinged leaf of the holder, the new face slams down (Sample, Inspect, Document, Respond, Fix), and the colour of that face pours out of the placard through a diamond opening until it fills the viewport. Two giant numbers flank it, the before and the after: 52 and 60, 16 and 0, 6 and 106, 37 and 1, 0.6 and 5.1. Under them, one line for the field and one for the web.

How it is built:

- One fixed full-viewport WebGL canvas (three.js, loaded lazily). The camera is set so one world unit equals one CSS pixel at z = 0, so the placard can be pinned to any DOM element marked `data-placard-anchor` and follows layout on every breakpoint.
- The placard is two static half plates plus one hinged leaf. The front of the leaf carries the top half of the current face. Its back carries the bottom half of the next face with a mirrored V coordinate, so one 180 degree rotation about the hinge is a true mechanical flip. Fall is `power2.in`, then a spring rebound on the whole holder.
- Faces are painted at run time into 1024 px canvases (stripes, icons, words, wear), so there are no texture downloads and the same data drives the static SVG fallback.
- The colour flood is a `clip-path` polygon on the next panel: a diamond centred on the placard that grows to cover the viewport. The numbers inside it animate their font weight from 100 to 900 as the colour arrives.
- ScrollTrigger pins the stage for 0.78 viewport heights per panel. Flips are triggered, not scrubbed, so a flip always completes at its own speed however fast the wheel moves.
- With reduced motion, no WebGL or no JavaScript, the six panels become six stacked posters with SVG placards. Nothing is lost but the movement.

**Motion system.**

- Scroll: Lenis for inertia. The placard flies between its mounts (hero, the "Class" cell of the form, the pinned stage, the footer) and banks as it goes. The hero word "TRUCKS." thins from weight 900 to 100 as you scroll away, and each letter thins when the cursor comes near it.
- Page transitions: a black diamond closes from the point you clicked. In the dark the placard flips to the next page's face. The new page opens through a diamond from behind the placard.
- Cursor: a small diamond. It grows into a labelled diamond on links ("CV", "Visit", "Home"), becomes an inspection lens on the portrait that shows the untouched photo inside the halftone, and a pen on the signature box. Buttons are magnetic.
- Preloader: the seven stripes of the Class 9 placard are the progress bar, tied to real load steps (fonts, WebGL, first bind). The 9 stamps in, the mark flies to its mount in the hero, and it turns into the lit object as the black opens around it.
- Sound: off by default, toggle in the nav. One synthesised sound, plate on plate, on every flip. No audio files.
- Footer: "Sign for it." A signature box you can draw in, like the receiver's line on a manifest, next to the two real actions (LinkedIn and the CV).

**The CV path.** A CV button is fixed top right on every page. When you scroll down the rest of the nav tucks away and the CV button stays. The footer repeats it. The CV page is set as a data sheet with the placard stamped across the header rule, and it has a print button and a print stylesheet.

**Biggest risk.** It is loud. Full-bleed safety orange and hazmat diamonds could read as a costume for someone whose day job is an enterprise AI website, and a visitor who misses the first two lines may wonder what the placards are for. The copy has to keep earning the metaphor on every panel, and the site needs a calmer register for long reading pages.

---

## Concept 2: Proposed / Applied

**The idea in one sentence.** The whole site is one pull request against Dawood: a line rides across the viewport, everything below it is what the AI proposed (raw, grey, monospace, boxes with crosses) and everything above it is what a person applied (set type, colour, the real image).

**Why it could only be Dawood.** "The AI proposes. A person applies." is his actual operating rule, and he can back it with numbers most people cannot: 217 pull requests through a CI gate in ten weeks, tests from 707 to 1,628, a phone agent he reports at 52 of 60 because that is what it scored, and deploys on squirro.com that stay manual. The site would not describe the rule. It would run on it.

**Art direction.**

- Type: **Geist Mono** below the line, 13 px, with visible diff marks. **Newsreader** (variable serif, optical sizes) for applied headlines and **Geist** for applied text. The same sentence exists in both states.
- Colour: below the line, unpainted grey `#D9DBD6`, pencil `#7B807A`, removed `#CF222E`, added `#1A7F37`. Above the line, white `#FFFFFF`, black `#000000`, and one colour, the blue of the pen that signs, `#1F3AFF`. The line itself is 2 px of that blue.
- Grid: 8 columns. Below the line the grid, the box model and the spacing values are drawn. Above it they disappear.
- Imagery: below the line, grey boxes with a diagonal cross and the alt text. Above it, the real screenshot or the portrait. The portrait's proposed state is its depth map.

**Signature moment: the gate line.** A fixed line at 62 percent of the viewport height with a tab that reads "Applied by a person". Content rises through it and is finished as it crosses. You can grab the line and drag it up to un-apply the page, or down to see it all raw.

How I would build it: every section is rendered twice at build time from one data source, a proposed variant (hidden from assistive tech) and an applied variant, stacked in the same grid cell. The applied layer is clipped with `clip-path: inset(0 0 calc(100% - var(--gate)) 0)` and the proposed layer with the inverse, so one custom property moves the whole page between states. The line is a WebGL strip 80 px tall that samples both layers and displaces them, so letters appear to resolve as they pass. Headlines get a per-letter FLIP (SplitText, positions measured in both layers) from the monospace grid to the set line. Four ticks on the line (tests, page check, evaluation set, a person) light up as each section's top crosses it. The last tick never lights by itself. At the contact section the visitor has to press "Apply".

**Motion system.** Scroll: Lenis, and the line lags behind scroll velocity like a needle. Transitions: the line drops to the bottom of the screen (the whole page falls back to its proposal), the route changes, the line rises again. Cursor: a crosshair with coordinates below the line, a plain dot above it. Preloader: the real checks, printed as they pass (fonts, shaders, both pages opened), then the line rises for the first time. Sound: off by default, a relay click per gate.

**The CV path.** The nav sits above the line by definition, so the CV link is always in its applied state, top right. The CV page lists each role as a merged change with its date, and prints clean.

**Biggest risk.** At any moment a third of the screen is deliberately unfinished. If the raw layer is not beautiful in its own right the design score drops, and a recruiter who does not read code may see a broken page. It also doubles the DOM.

---

## Concept 3: One bench

**The idea in one sentence.** One workbench, seen from straight above, never moves for the whole visit, and scrolling only changes what lies on it: lab glass, then a drum seal and sample jars and paperwork, then a wheel nut and a wrench, then a laptop.

**Why it could only be Dawood.** His path is four changes of load on the same bench: a chemistry degree, hazardous waste field work, a truck mechanic's licence, software. Most career pages have to explain a path like that. This one shows that the person and the habits stayed put while the objects changed. It also follows the imagery direction Dawood gave for the next stage (one scene that changes through his story, a layered hero with live type between the planes).

**Art direction.**

- Type: **Redaction 35** for headlines, a serif whose cuts are degraded on purpose, which pairs with dithered images. **Hanken Grotesk** for text. Captions set as strips of label tape.
- Colour: bench shadow `#17191A`, zinc `#8D9496`, paper `#E4E7E6`, and one accent, the yellow of floor tape, `#F5C400`.
- Grid: the scene is full bleed and fixed. Text lives in one column five units wide, pinned left, like a job sheet taped to the bench.
- Imagery: generated at about 1 megapixel, each object on a plain background, cut out and composited in WebGL with one light and real-time contact shadows. Everything passes through an ordered dither and grain shader, which hides the resolution and makes it plain these are illustrations, not photographs of his workplaces.

**Signature moment: the bench changes and nothing else does.** Scroll into the next chapter and the outgoing objects slide to the nearest edge as if an arm cleared them, then the new ones are set down one at a time. The bench, the light, the scratches and the camera are pixel-locked throughout.

How I would build it: one fixed WebGL plane for the bench, and one textured quad per object with an alpha mask and a per-object exit vector. A chapter change is a scrubbed timeline: exits translate and rotate along their vectors with their shadows trailing, entries scale from 1.04 to 1 while their shadow tightens, which reads as being put down. Headline type is real DOM text between two canvases (bench below, objects above), so words pass behind a wrench and stay selectable. Pointer position moves the light, so shadows lean away from the cursor. The four gates are four work lamps over the last chapter that switch on one by one.

**Motion system.** Scroll: soft snap per chapter. Transitions: the bench persists across routes, the lamp dims, the page content changes, the lamp returns. Cursor: it is the lamp. Preloader: a filament warming up while the textures decode. Sound: off by default, a set-down thud per object and a faint hum.

**The CV path.** A clipboard lies in the top right corner of the bench in every chapter. It is the CV link, labelled in the nav as well. Clicking it slides it to the centre and it becomes the CV page, which prints.

**Biggest risk.** It lives or dies on generated images holding one consistent look at 1 megapixel, and my first image job failed on quota before producing a single file. One object that looks fake sinks the whole scene. It is also the heaviest of the three and the hardest to crop for a phone.

---

## Which one I built, and why

**Class 9.** Three reasons.

1. It owns the fact about him that nobody else has, and it turns that fact into a system (colour, type, grid, object, transitions) instead of a single trick.
2. It is led by type and code, not by images. With image generation unavailable during this stage it was the only concept that could reach final quality.
3. Its signature moment carries content. Every flip states a thing he does and proves it with two numbers, so the motion is the argument.

What the sketch contains: preloader, hero, the about block with the halftone portrait and inspection lens, the full pinned sequence (intro plus five verbs), the manifest of six shipped things with hover images and credits, the four gates, the signature footer, the nav with the CV button, the page transition, and a CV page. Desktop, phone and a complete reduced-motion version.

## Honest scores for the sketch

| | Score | Why not higher |
|---|---|---|
| Design | **8** | The system is coherent from preloader to footer and the type is confident at both sizes. What holds it back: the manifest section is the most conventional screen, and there is no photographic layer yet because the image job failed. |
| Usability | **7.5** | CV is one click from everywhere, keyboard focus is visible, and scroll is smoothed but only taken over in the one pinned section. I checked three fallbacks in a browser: reduced motion gets a full static layout, with WebGL blocked the placards fall back to flat SVG, and with JavaScript off the page still reads top to bottom with every headline fitting at 390, 820, 1440 and 1920 px. But I could not run a production build, so there is no Lighthouse number, and the preloader runs about 4 seconds on the dev server (longer on the cold-cache recording, where the first sheet is mostly the empty plate). It has not been on a real phone or in Safari. |
| Creativity | **8** | A physical placard as navigation mark, loader, transition and narrator is new for a portfolio, and the colour flood tied to a mechanical flip is the part people would describe to someone else. The hover image in the manifest is a known pattern. |
| Content | **8** | Every number is from the brief, in first person, and each one sits next to the field habit it came from. Only two short paragraphs of prose so far, and the writing section and project pages do not exist. |

## What I would change first in the next stage

- Get the preloader under 2.5 seconds on a built page, and let the hero open before WebGL is ready if a device is slow.
- Run the image batch and give the hero and the pinned panels their halftone plates. That also answers Dawood's direction on imagery, which this sketch does not yet.
- Replace the manifest hover with something only this site could do. First idea: each row is a drum label that peels to show the screenshot.
- Give long reading pages (CV, thoughts) a quiet register: stock background, one rule colour, the placard small in the margin.
