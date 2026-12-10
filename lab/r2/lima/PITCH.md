# Studio lima: three pitches

## 1. Conversion (built)

**The idea in one sentence.** The whole site is one vessel of clear water, everything Dawood has done is a reaction that turned one thing into another, and halfway down the page one drop turns the whole site pink.

**Why it could only be Dawood.** He has a chemistry degree, and his job title now says Product-Led Growth, a job measured in conversion. Chemists measure conversion too. His record already reads like a list of reactions: JotForm into a work-order app, 11.6 MB into 0.8 MB, seven websites into one, his voice into text on his own Mac, a French phone call into a table booking, 0.6% into 5.1%. Nobody else in his field can claim both meanings of the word.

**Art direction.**
- Type: **Switzer** (Fontshare, variable 100 to 900) for display, UI and every number, with tabular figures. Weight means concentration: what goes into a reaction is set hairline thin, what comes out is set heavy. **Sentient** italic (Fontshare, variable) for sentences in his own voice.
- Colour: Distilled `#EEF2F1` (the water, the page), Reagent `#1C1233` (text, a violet ink), Endpoint `#DB0F76` (phenolphthalein pink, the one bold colour), Stain `#5A0530` (dense ink), Graduation `#5E6A70` (scales and secondary text), Blush `#F6C6DC` (ink at its palest).
- Grid: 12 columns, 24 px gutters, 5vw margins. Left-weighted and asymmetric. Reaction schemes run across the grid: reactant in columns 1 to 4, the arrow and its conditions in 5 to 8, the product in 9 to 12.
- Notation as ornament: every number on the site is set as a reaction, with the conditions written above the arrow and the catalyst below it, the way a chemistry paper writes a synthesis step. No icons, no cards.
- Imagery: the water itself, simulated. One generated glass burette, photographed in studio light and cut out, hangs over the hero and the endpoint. Screenshots of his shipped sites appear only on hover, developing through a pink tint like a print in a tray. Generated stills of ink in water (one style throughout, logged in `IMAGES.md`) texture the flood, stand in for the simulation when WebGL is off, and an ink-wash portrait sits on the CV.

**Signature moment: the endpoint.** A pinned scene on squirro.com's conversion rate. A glass burette hangs at the right. Scrolling releases drops from its tip into the water behind the page. Each drop blooms pink, and the colour fades as the water takes it, the way a titration behaves before its endpoint. The figure in the middle counts 0.6%, 2.4%, 5.1%, and its weight rises with it from 100 to 900. On the last drop the pink stays: a flood with a turbulent edge spreads from where the drop landed and the rest of the site is pink. Built as a WebGL2 stable-fluids simulation (advection, curl and vorticity confinement, buoyancy so the ink sinks in tendrils, 20 Jacobi pressure iterations) at 128 cells for velocity and up to 1024 for dye. The display shader maps dye density through a five-stop ramp (water, blush, pink, stain, violet), draws the hero name itself from a three-weight text texture (150, 400, 760), choosing the weight from how much ink sits around each letter, so the name gets heavier where it is wet, and holds a `flood` uniform scrubbed by ScrollTrigger, so scrolling back up clears the water again.

**Motion system.**
- Scroll: Lenis. Scroll velocity pushes the water, so ink trails upward when you scroll fast and settles when you stop.
- Type: line reveals with masks; each reaction arrow draws itself, then the product "precipitates" by animating the weight axis from 100 to its final weight.
- Cursor: a small meniscus ring. Over open water it reads "Add a drop" and a click drops ink. Over work rows it reads "See it" and blooms the screenshot. Buttons are magnetic. On touch, a tap adds a drop and work rows show their image inline.
- Preloader: the burette lowers in, a single drop forms at its tip, falls and lands in the name. Its bloom is the hero. About three seconds on a first visit and under two after, and the name reveals as it lands. The ink fades, like every drop before the endpoint.
- Page transition: clicking any page link drops dense ink from the click point that covers the screen, then drains downward off the next page.
- Sound: off by default, toggle in the nav. A synthesised drop, nothing recorded.

**CV path.** A CV pill sits in the nav on every page and the transition into it is the same drop. The footer is the precipitate: what is left at the bottom of the vessel when the reaction is done is a single page, the CV.

**Biggest risk.** The fluid simulation on cheap phones, and keeping text legible when ink drifts under it. Mitigations: adaptive resolution that drops when frames run slow, ink kept mostly to open water, a still frame for reduced motion, and a CSS-only version without WebGL.

---

## 2. Exploded view

**The idea in one sentence.** The site is one machine on a workshop stand, and scrolling takes it apart into an exploded-view drawing where every part is a piece of how he works.

**Why it could only be Dawood.** He is a licensed truck mechanic who now decides the architecture for a team of AI agents. An exploded view is both the mechanic's manual and the architect's diagram. It also carries the fleet-maintenance app and the mobile mechanic marketplace without forcing them.

**Art direction.**
- Type: **Panchang** (Fontshare, wide, variable) for headlines, read like stamped plate lettering; **General Sans** for text.
- Colour: cast iron `#262C2E`, primer `#5D6669`, machined steel `#C9CED0`, drawing paper `#F3F4F2`, threadlocker red `#C8102E` used only on parts that are "set" (the gates).
- Grid: a technical drawing frame with a title block in the bottom-right corner of every page. The title block holds his name, title, revision date and the CV link.
- Imagery: a procedural Three.js assembly (housing, shaft, four bearing seals, fasteners) drawn as line art with a normal-edge post-process, so it reads like an engineering drawing rather than a product render.

**Signature moment.** A pinned scene where the assembly explodes along its axis as you scroll. The housing is the spec, the shaft is the architecture, and the four seals are the four gates. Leader lines run from each part to DOM callouts; hovering a callout isolates its part and turns it red. Built with three.js InstancedMesh, EdgesGeometry, a matcap material, and callout positions projected to screen space each frame.

**Motion system.** Lenis; stepped "torque wrench" easing (CustomEase in clicks); a crosshair cursor with a coordinate readout; magnetic buttons; a preloader where bolts are torqued in a star pattern; a roll-up garage door as the page transition; ratchet clicks as optional sound.

**CV path.** The title block in every corner: "Drawing: Dawood Kamar. Revision 2026. CV."

**Biggest risk.** Procedural 3D needs a lot of modelling polish not to look cheap, gears and bolts are an easy cliché, and it puts the truck years ahead of the work he does now.

---

## 3. Push to talk

**The idea in one sentence.** The site is a live transcript: you hold a key to talk to it, and every page is written the way his dictation and meeting tools write, with speakers, timestamps and confidence.

**Why it could only be Dawood.** He builds voice tools: on-device push-to-talk dictation he uses every day, a meeting transcriber that separates voices, a read-aloud tool, a phone agent that speaks French. He works in English, Arabic and French.

**Art direction.**
- Type: **Bricolage Grotesque** (Google, variable width and weight), with each word's weight driven by the loudness at the moment it was "spoken"; **Instrument Serif** for speaker names.
- Colour: studio white `#F7F8FA`, graphite `#202227`, one bold ultramarine `#1F3BFF`, and a recording red `#F23B2E` used only when the mic is hot.
- Grid: a two-column transcript. Speaker and timestamp in a narrow left rail, words in a wide column, a waveform pill fixed at the bottom of the screen like his dictation tool.

**Signature moment.** The meeting-room demo. Drag a microphone across a plan of a room: carpet, bare walls, glass. Two voices are drawn as clouds of points. As the room gets livelier their similarity climbs from 0.68 to 0.79 and, against a threshold of 0.80, they merge into one speaker. It is his real test, with his real numbers. Built in canvas 2D with the numbers from his draft post; the transcript beside it re-attributes its lines live.

**Motion system.** Words arrive like captions, blurred at low confidence and sharpening as they settle; the cursor is a level meter; page transitions are audio-edit cuts on a timeline; sound is central but still off by default.

**CV path.** A persistent "CV" pill in the transcript rail, plus "Read me the CV", which reads the page aloud.

**Biggest risk.** It depends on sound and a hold gesture that many visitors won't try, and it shrinks the day job into one tool among many.

---

## Which one I built and why

Conversion. It is the only one of the three that joins where he started (chemistry) and where he is now (product-led growth) with one honest word, and it gives every number he has a place in one notation. It also produces a single, unmistakable image: pink ink blooming through clear water. Exploded View explains the mechanic but not the growth lead, and Push to Talk is the best demo but the weakest first impression.

## Self-assessment

Scores are at the bottom of this file, after the motion sheets.

Recorded with `lab/tools/motion-sheet.sh` at 1440×900 and 390×844: `screens/final/home-desktop-sheet-*.png` and `screens/final/home-mobile-sheet-*.png`, with key stills in `screens/final/still-*.png`. Headless Chromium renders WebGL in software here, so the recordings run slower than a real browser and the drop takes longer to form than it does on a laptop. The grey band on the right of each frame is a recorder artefact.

| Awwwards criterion | Score | Why |
| --- | --- | --- |
| Design (40%) | 8 | One idea carries the whole page: type weight means ink concentration, one pink, one photographed burette, the hero name drawn inside the water and getting heavier where it is wet, and a flood that turns the rest of the site pink. Sentient italic for his voice against Switzer from 150 to 900 gives real contrast. Held back from 9 by the conversion rows, which are long and quiet, and by the heavy letters in the hero, which can break up raggedly at the edge of a bloom. |
| Usability (30%) | 7.5 | CV pill on every screen (it stays when the nav tucks away), real DOM text everywhere, visible focus, a designed reduced-motion still, a no-WebGL version with generated ink stills, a printable CV, lazy images, DPR capped at 2, rendering paused when the tab is hidden, adaptive resolution that keeps the ink on screen. Costs: a first-visit intro of about three seconds, a pinned endpoint that runs for three and a half screens, and fluid performance on cheap phones that I could only test in software rendering. |
| Creativity (20%) | 8.5 | Conversion is the word that joins his chemistry degree and his growth job, and the site acts it out: a titration whose endpoint is squirro.com's 0.6% to 5.1%. The details all follow from it: hover prints develop over the reaction arrow where the conditions go, his name on the CV is set on a titration curve, the footer letters precipitate, and the page transition is ink that drains away. |
| Content (10%) | 8 | Every number comes from the brief and each one is written as a reaction, with what went in, what came out and the conditions. First person, plain, no banned words, title exactly right, no city. |

Design 8 and Creativity 8.5, both at or above the bar of 8.
