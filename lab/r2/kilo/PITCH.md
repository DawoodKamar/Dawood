# Round 2 Pitch: Studio Kilo

Three genuinely distinct Awwwards-level directions for Dawood Kamar. None of them repeat round 1's light-mode marketing layout, pasted portrait rectangle, or isolated widget-in-a-box.

---

## Concept 1: UNDER LOAD

**The idea in one sentence**
A dark, anodized-carbon mechanical instrument (`#090A0C`) stamped with colossal variable typography (`Clash Display` at 14 to 22vw) and international safety orange (`#FF4518`), where a single persistent Three.js particle field assembles Dawood's sunlit portrait out of iron-filing dust on entry and morphs on scroll through his three trades, real compression metrics, and live WebGL-warped screenshots of his shipped work.

**Why it could only be Dawood**
In hazardous-waste field response, every container has a load manifest. In diesel truck repair, you test an engine under load on the bay floor and paint a torque mark when a bolt passes inspection. As Website & Product-Led Growth Lead at Squirro, Dawood tests ~590 pages and AI agent outputs under load before shipping: 0.6% to 5.1% conversion, 11.6 MB to 0.8 MB, 58 to 92 mobile score, 16 to 0 accessibility errors, 52 of 60 calls on his French voice eval set. Nobody else in web leadership owns the intersection of chemical spill containment, truck-bay tolerances, and gated AI-agent production.

**Art direction**
- **Fonts (self-hosted variable woff2)**: `Clash Display` (weights 200 to 700) at 14 to 22vw for monumental headlines, chapter numerals, and the edge-to-edge kinetic footer; `Satoshi` (weights 300 to 900) for Swiss editorial prose and CV hierarchy; `JetBrains Mono` (weights 400 to 700, `tabular-nums`) for live tolerances, scroll velocity, Swiss clock, and before/after measurements.
- **Colour**: Workshop carbon void `#090A0C`, raised gunmetal `#121418`, machined warm bone `#F1EDE4` (16.8:1 contrast), cool steel `#8B929D`, hairline rule `rgba(241, 237, 228, 0.13)`, and one unmistakable functional accent: international safety orange `#FF4518` (torque stripes, containment tape, live calipers, active release seal).
- **Grid**: Asymmetric 12-column Swiss editorial grid with wide negative space, full-bleed typographic bands that collide purposefully with the WebGL plane, and stark 1px ruled telemetry ledges.
- **Imagery treatment**: `portrait.webp` is never pasted as a cutout photo. Its luminance and alpha channels are sampled at runtime into ~26,000 interactive WebGL particles (desktop; adaptive count on mobile) displaced in Z-depth so his sunlit cheekbones and dark ribbed shirt form a tactile monochrome-bone relief with international-orange rim sparks under velocity. Live screenshots of `squirro.com/neo`, `squirro.com/demo-center`, `scggroupllc.com`, `skygroupofcompanies.ca`, and `musubirestaurant.com` are rendered on DOM-synchronized Three.js planes with a custom GLSL scroll-velocity bend, chromatic edge dispersion, and cursor ripple shader, shifting from architectural monochrome grade to true colour on inspection.

**Signature moment and build plan**
Two linked WebGL systems sharing one viewport-fixed Three.js renderer (`dpr <= 2`, paused via `visibilitychange` and `IntersectionObserver`):
1. **Ignition Portrait & Morphing Load Field**: During a 1.1-second preloader ignition, scattered particles snap magnetically into Dawood's 3D portrait while a single monospace gauge counts through his real ratios (`11.6 MB -> 0.8 MB`, `0.6% -> 5.1%`, `TOLERANCE +/-2PX`). Moving the pointer parts the particles via spring-damped magnetic curl physics in the vertex shader. Scrolling into the pinned `340vh` ScrollTrigger chamber ("UNDER LOAD") continuously morphs the exact same particle buffer between four procedural 3D targets driven by `uMorph` and Lenis velocity:
   - *0.00*: Sunlit portrait relief
   - *0.33*: Rotating hexagonal molecular/containment lattice (Chemistry degree & chemical field technician)
   - *0.66*: Chamfered heavy flywheel ring with orange torque indicator (Licensed truck mechanic & DK Services fleet app)
   - *1.00*: Precision 6-node architectural gate matrix (Website & Product-Led Growth Lead at Squirro: spec and architecture, then four gates)
   Inside the final chapter of the chamber, a tactile **Hold to Apply Release** control lets the visitor perform Dawood's fourth gate ("a person applies"), charging an SVG torque ring, firing a radial particle shockwave across the WebGL field, and locking the ledger state to `APPLIED`.
2. **DOM-Synced Shader Gallery**: Below the chamber, featured shipped projects sit on an asymmetric editorial canvas where each `<img>` anchor drives a pixel-accurate `THREE.PlaneGeometry` mesh in camera space with a custom GLSL fragment/vertex shader: vertical velocity wave bending, RGB edge aberration proportional to Lenis velocity, and damped pointer ripple refraction.

**Motion system**
- **Scroll**: `Lenis` smooth scrolling coupled tightly to `gsap.ticker` and `ScrollTrigger.update`, feeding smoothed scroll velocity into both CSS skew/variable-weight transforms and GLSL uniforms.
- **Typography**: `GSAP SplitText` masked line and character reveals, continuous scroll-scrubbed variable `font-weight` (`250 -> 700`) across display headers, and magnetic letter-lift in the full-bleed footer.
- **Preloader**: No dead screen. A 1.1s calibration sweep that literally magnetizes the hero's WebGL particle portrait into focus, immediately clearing into the live viewport (skipped instantly under `prefers-reduced-motion`).
- **Transitions**: Custom GSAP blast-shutter curtain (obsidian + international orange tolerance bar) intercepting internal route changes between `/` and `/cv/`, revealing the destination page cleanly without flash.
- **Cursor**: Custom inertial ring + precision crosshair dot (`pointer: fine` only) with contextual pill states (`DRAG FIELD`, `INSPECT`, `HOLD GATE`, `OPEN CV`, `LINK`) and magnetic pull on primary buttons and nav actions.
- **Sound**: Off by default with a crisp top-bar `AUDIO OFF / ON` toggle; procedural Web Audio API synthesis (zero external audio files) producing subtle low-passed mechanical detents on hover, caliper ticks across chapter shifts, and a resonant relay lock when the human release gate completes.

**How the CV path works**
A persistent top-right magnetic pill (`CV`) stays pinned one click away on every viewport (desktop and mobile) and repeats in the hero bar and monumental footer. Clicking it runs the shutter transition into `/lab/r2/kilo/cv/`, a stark high-contrast typographic record built from the same design system on screen and paired with dedicated `@media print` A4 rules (black on white, clean page breaks, full URLs printed).

**Biggest risk**
Keeping two WebGL features (26k particle morphing field + DOM-synced textured planes) rock-solid at 60fps across both 1440px desktop and 390px mobile without fighting native scroll or losing legibility when type overlaps particles. Mitigation: single shared WebGL renderer, adaptive particle density by viewport/CPU, strict `dpr <= 2`, dark vignette backing behind editorial copy, and a complete designed static fallback for `prefers-reduced-motion` and non-WebGL contexts.

---

## Concept 2: CHROMATOGRAPH

**The idea in one sentence**
A laboratory porcelain (`#F4F1EA`) and Prussian-ink (`#0B1622`) editorial optical instrument inspired by Dawood's chemistry degree and emissions analysis, where a continuous refractive Three.js borosilicate glass bar bends 24vw high-contrast serif headlines (`Boska`) and separates his career and shipped sites into measured spectral bands as you scroll.

**Why it could only be Dawood**
Chromatography separates a complex mixture into pure, measurable components. Dawood studied chemistry, sampled ash and emissions data, tested microphone speaker separation across four room acoustics (95% quiet room down to 64 to 90% in a glass-walled room), and refuses to inflate his 52 of 60 voice-agent eval set. Treating the site as a literal analytical instrument honours his habit of measuring what is actually there.

**Art direction**
- **Fonts**: `Boska` (Fontshare variable editorial serif, weights 200 to 900) at 18 to 26vw for sculptural headlines; `Switzer` for crisp Swiss UI and body; `IBM Plex Mono` for analytical tables and chromatographic indices.
- **Colour**: Porcelain lab ground `#F4F1EA`, optical ivory `#FCFBF8`, deep Prussian ink `#0B1622`, cool borosilicate tint `#DCE9EE`, laboratory cyan `#007C99`, and spectral prism dispersion (subtle cyan/amber/vermilion fringes appearing exclusively inside WebGL refraction edges).
- **Grid**: Tall museum-column asymmetric ledger with 1px graduated ruler margins (`00mm` to `100mm`) along the left rail that track scroll depth like a pipette scale.
- **Imagery treatment**: `portrait.webp` is re-lit and duotoned inside a custom GLSL optical depth shader as a soft monochrome silver-gelatin photogram viewed behind ribbed glass; project screenshots sit inside clean unframed glass specimen plates that sharpen from frosted optical blur to razor clarity when swept by the cursor loupe.

**Signature moment and build plan**
A persistent WebGL refractive glass plane spanning the hero and scrolling sections, built with Three.js multi-pass offscreen `WebGLRenderTarget` capture and a custom GLSL chromatic dispersion fragment shader (`ior` offset across R, G, B channels + curved cylinder normal map). As you scroll through a pinned "Separation Column" section, a tall vertical glass lens sweeps horizontally across stacked bands of Dawood's metrics (`0.6% -> 5.1%`, `11.6 MB -> 0.8 MB`, `95% -> 64% room acoustics`, `52 / 60 eval calls`), physically refracting and magnifying the hidden proof notes inside the band under the lens.

**Motion system**
- **Scroll**: Lenis smooth scroll with velocity-linked optical shear and gentle vertical parallax between ruler scale, prose, and glass refraction normals.
- **Typography**: `SplitText` vertical aperture masks paired with variable serif weight breathing (`300 -> 700`) as headlines pass behind the glass cylinder.
- **Preloader**: A 0.9s frosted-glass focus pull from blurred silhouette to razor-sharp typography.
- **Transitions**: A horizontal glass-prism wipe that refracts the current screen away while pulling `/cv/` into focus.
- **Cursor**: Circular optical loupe ring with live magnification coordinate readout; expands into a crisp borderless lens over screenshots.
- **Sound**: Optional toggle using Web Audio API sine harmonics mimicking glassware resonance on major transitions.

**How the CV path works**
A graduated index tab pinned to the top-right ruler (`RECORD // CV`) opens `/lab/r2/kilo/cv/` through the optical wipe transition. Because the entire site already speaks the language of precision porcelain and dark ink, the CV feels like an authentic laboratory dossier that prints directly to A4 with minimal restyling.

**Biggest risk**
A pale porcelain canvas risks reading too close to round 1's cautious light-mode sites at first glance unless the glass refraction shader is extraordinarily crisp, and accurately capturing live DOM text into a WebGL refraction render target is fragile across fonts, zoom levels, and mobile Safari.

---

## Concept 3: BAY 04 / SIGNAL

**The idea in one sentence**
A full-bleed industrial safety-manual cinema that flips the entire viewport across three physical colour worlds as you scroll, driven by a real-time 8x8 Bayer-dithered WebGL camera shader over Lake Zurich and Dawood's portrait plus a scroll-scrubbed horizontal inspection gantry of his shipped work.

**Why it could only be Dawood**
His biography splits into three stark visual environments: chemical hazard containment (high-visibility yellow), the heavy diesel workshop bay (oxide red and stamped steel), and late-night AI agent engineering from his home server in Switzerland (void carbon). Turning those three real environments into a relentless chromatic sequence makes his biography impossible to mistake for a generic web designer's portfolio.

**Art direction**
- **Fonts**: `Panchang` (Fontshare extended wide display) at 13 to 20vw stacked edge to edge; `General Sans` for dense utilitarian captions; `Space Mono` for stamped bay tags and pass/fail logs.
- **Colour**: Three full-bleed chapter grounds animated smoothly via GSAP CSS custom properties: Hazard Acid `#E8FF2A` (with `#0A0B0C` ink) for hero and chemical field work; Workshop Oxide `#C93218` (with `#F4EFE6` ink) for truck mechanic and fleet systems; Server Void `#0B0C0E` (with `#F4EFE6` ink and `#E8FF2A` signal ticks) for Squirro, AI agent gates, and footer.
- **Grid**: Full-bleed poster framing with thick 2px architectural dividers, stamped corner registration crosses, and zero rounded cards.
- **Imagery treatment**: `bgvd-compressed.mp4` (Lake Zurich, unlabeled) and `portrait.webp` are never shown raw; both pass through a live Three.js post-processing fragment shader executing ordered 8x8 Bayer matrix dithering with threshold quantization synced to the active chapter palette, turning phone footage and a sunlit cutout into high-fashion risograph print cinema.

**Signature moment and build plan**
A pinned horizontal "Gantry Inspection" strip built with GSAP `ScrollTrigger` (`pin: true`, horizontal translate tied to vertical scroll) paired with a fullscreen WebGL Bayer-dither canvas. Each shipped site (`squirro.com/neo`, `demo-center`, `scggroupllc.com`, `skygroupofcompanies.ca`, `musubirestaurant.com`) slides through a fixed central caliper window; inside the window, the dither shader dissolves smoothly into crisp full-colour detail while outside the window it reverts to two-tone dithered print, exposing Dawood's 2px visual parity check as a literal scroll mechanic.

**Motion system**
- **Scroll**: Lenis smooth scroll with pronounced horizontal velocity skew (`skewX`) on poster typography and stepped palette shifts between sections.
- **Typography**: Aggressive `SplitText` character staggers and `ScrambleText` telemetry headers flipping between languages (`EN / AR / FR`) on hover.
- **Preloader**: A 0.8s ordered-dither threshold sweep from 0% black pixels to full hero revelation.
- **Transitions**: Pixelated Bayer-threshold dissolve into `/cv/`.
- **Cursor**: Industrial square stencil bracket `[ + ]` that snaps tightly around the bounding box of links and buttons.
- **Sound**: Optional toggle playing crisp relay-switch clicks and subtle low-frequency servo hums during horizontal gantry motion.

**How the CV path works**
A permanently anchored corner stamp (`CV // RECORD`) sits in the top-right registration block across every palette state and transitions via Bayer dissolve into a stark monochrome service-record CV route with clean black-on-white A4 printing.

**Biggest risk**
Full-bleed acid yellow (`#E8FF2A`) and oxide red (`#C93218`) surfaces can feel visually aggressive and distract from Dawood's calm, plain-spoken, evidence-first voice, risking a loud graphic poster rather than a controlled technical masterpiece.

---

## Chosen Concept: Concept 1 (UNDER LOAD)

**Why we built UNDER LOAD**
1. **Unmistakable distance from round 1**: Obsidian carbon, warm bone, and surgical international safety orange immediately establish an Awwwards studio-grade visual world instead of a polite light-mode resume.
2. **Solves the portrait problem at the root**: Rebuilding `portrait.webp` as a live 3D luminance-displaced particle relief turns its harsh sunlight contrast into sculptural depth, making the portrait a signature WebGL artifact rather than a pasted cutout.
3. **Unifies Dawood's whole story in one material**: One continuous particle field flows seamlessly from his face into a chemistry lattice, a truck-bay flywheel with a torque mark, and a six-node AI release matrix, culminating in the interactive human sign-off gate and DOM-synced WebGL planes of his real shipped websites.
4. **High usability ceiling**: Extreme typographic contrast (`#F1EDE4` on `#090A0C`), real DOM text for screen readers and search, native-feeling Lenis scroll, adaptive DPR/particle budgets, and a deliberate static fallback for `prefers-reduced-motion`.

---

## Honest Self-Evaluation (Awwwards Rubric)

Scored strictly against the Site of the Day bar after three review iterations using the 4fps desktop (`1440x900`) and mobile (`390x844`) motion sheets plus interactive stills in `lab/r2/kilo/screens/`.

| Criterion | Weight | Score | Honest Notes |
|---|---|---|---|
| **Design** | 40% | **8.8 / 10** | Cohesive darkroom material world (`#090A0C` obsidian, `#F1EDE4` machined bone, `#FF4518` international safety orange), self-hosted variable `Clash Display` + `Satoshi` + `JetBrains Mono`, unified dark-studio macro photography set (`portrait-sculpture`, `chamber-load`, `chamber-chem`, `chamber-torque`, `chamber-gates`, `obsidian-surface`), and a monumental variable-weight kinetic footer. What keeps it under 9.5: the Thoughts section and case-study deep dives are not built yet (sketch scope), and the transition from the Chamber exit into the Shipped Work marquee could gain one more choreographed shutter beat. |
| **Usability** | 30% | **8.7 / 10** | Real semantic DOM text everywhere (zero canvas-only copy), 16.8:1 body contrast, 0px horizontal overflow across `1440x900` and `390x844`, 0 console/page errors, capped `dpr <= 2`, `visibilitychange` + `IntersectionObserver` render pausing, native-feeling Lenis scroll that never traps the wheel, one-click CV pill always pinned in top bar and A4-printable at `/lab/r2/kilo/cv/`, keyboard-operable Hold-to-Apply gate (`Enter`/`Space`), filled Netlify form fields with clear focus states, and a designed static `prefers-reduced-motion` edition featuring the full sculptural portrait. |
| **Creativity** | 20% | **9.0 / 10** | Unmistakably Dawood: a single Three.js scene fusing a clearly stylised cast-graphite sculptural relief with 24,000 live magnetic particles at 0px registration drift, morphing through chemistry, diesel torque, and 4-gate formations behind four cohesive macro plates; an interactive human sign-off hold gate that triggers a radial orange particle shockwave and procedural Web Audio relay lock; DOM-synced Three.js planes bending real screenshots of `squirro.com/neo`, `demo-center`, `scggroupllc.com`, `skygroupofcompanies.ca`, and `musubirestaurant.com` by scroll velocity; and a variable-weight kinetic `DAWOOD KAMAR` nameplate. |
| **Content** | 10% | **9.2 / 10** | Verified by automated DOM audit: zero em dashes, zero buzzwords, zero `[TODO]` markers, zero availability lines, exact title (**Website & Product-Led Growth Lead**), location **Switzerland** (no city), chemistry degree and field technician framing (never "chemist"), clear distinction between spec/architecture and the four gates, 52 of 60 phone eval honesty matrix, "code-complete, not launched" for the mechanic app, only dictation confirmed fully on-device, and explicit credits ("an outside designer", "photos by others") on every third-party collaboration. |

**Weighted composite: 8.85 / 10.**

### Iterations Made After Reviewing Motion Sheets
1. **Fixed WebGL gallery scaling bug**: Initial `PLANE_VERT` applied velocity bend in unit plane space before `modelMatrix` scaling, stretching screenshots vertically; moved bend into world pixel space and dialed chromatic edge glint down to a restrained `0.0042` max UV shift.
2. **Fixed hero fold fit & Clash Display word spacing**: Tightened hero display scale to a clean 3-line lock (`clamp(2.85rem, 7.35vw, 7.1rem)`) with `word-spacing: 0.08em` so the full hero, CTAs, and 4-cell telemetry ledge fit cleanly inside `1440x900` and `390x844`.
3. **Fixed mobile Independent Systems Ledger grid & cursor suppression**: Changed mobile ledger rows to single-column stack and disabled the custom hover cursor under `900px` so mobile never renders a floating hover capsule.
4. **Fixed footer right-edge clipping**: Calibrated kinetic `DAWOOD KAMAR` font scaling (`clamp(1.95rem, 8.45vw, 8.8rem)`) so all 12 letters fit edge-to-edge without clipping the final `R`.
5. **Folded in cohesive Nano Banana studio imagery with 0px portrait lock**: Generated six dark-studio assets in one lighting/colour system (`lab/r2/kilo/IMAGES.md`) and mounted the sculptural portrait directly inside `webgl-field.ts` at the exact same Three.js transform as the 24,000-particle relief so both lock seamlessly on every viewport.

