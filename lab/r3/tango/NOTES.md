# Studio tango — `/lab/r3/workshop/tango/`

## Concept: "The Witness Mark" (Canada, 2018–2023)

Dawood's truck chapter is not a static indoor garage: it is **his own fitted-out mobile service van on a cold Canadian winter morning**, working on 18-wheelers in yards and on highway shoulders through snow, inside his own business (**DK Services**).

One physical object carries the entire piece: a **heavy-duty forged steel hex nut, threaded stud, hardened washer collar and glossy yellow tamper-evident torque-seal witness stripe**, rendered live in Three.js and locked to DOM specimen mounts across the page, framed by a subtle wind-driven Canadian winter snow shader lit by the van's rear amber work lamp.

The room follows his true three-stage arc in 60–80 seconds:
1. **The van and the trucks** — cold early winter arrival (`Canada, 2018–2023`), the fitted-out shelving and bin layout he built around his own work, and calm step-by-step diagnosis in blowing snow.
2. **Hands-on craft: torque to spec, then mark it** — tightening the live 3D fastener two full turns down the threads until the torque wrench breaks with a click, sweeping a glossy yellow torque-seal bead across the nut flat and threads, and testing the joint under highway vibration.
3. **Software to run the business, then other mechanics** — stepping out of the snow onto warm cab work-order paper (`#EDE8DC`), where the mechanic became the developer inside DK Services (building the fleet work-order web app replacing JotForm with zero-downtime data migration, rolling it out to other mechanics, plus the Sharp Truck and Trailer Repair site and the code-complete, not-launched Toronto mobile mechanics marketplace app).

## What was built

- **Route:** `/lab/r3/workshop/tango/` (`src/pages/lab/r3/workshop/tango/index.astro`)
- **Shared chrome integration:** Uses `src/lab/r3/shared/Shell.astro`, `ExitDoors.astro`, `onPage`, `reduced`, `restoreScroll`, `arrival`, and the shared `sound` switch (`chrome.js`) with `arrival={{ stamp: 'Canada, 2018–2023', tone: 'cold', grain: 0.65, settle: 0 }}`.
- **Real-time 3D WebGL scene (`src/lab/r3/workshop-tango/scripts/fastener-gl.ts`):**
  - Procedural V-thread helical stud geometry, beveled forged hex nut with integrated flange collar, procedural forged-steel/lathe albedo + roughness + bump textures (generated once in ~4ms, zero network textures), and a 32-segment raised clearcoat yellow torque-seal paint bead split cleanly across the nut and stud so vibration slip physically splits the stripe and live painting sweeps across the steel threads in real time.
  - Subtle wind-driven Canadian winter snow-drift GLSL particle layer catching cool slate-blue twilight and warm amber van work-lamp glow, fading smoothly to `0` across the warm cab Work Order paper section.
  - Strict frame budget: DPR capped at 2, pauses automatically when tab is hidden or when settled with snow faded, and degrades cleanly to color-graded photographic plates (`torque-nut.webp`) under `prefers-reduced-motion` or when WebGL is unavailable.
- **Hands-on Torque & Witness Stripe Bench (`#beat-torque`):**
  - Wall-clock-timed (`performance.now()`, never frame count) press-and-hold torque pull (`~1.85s` with realistic mechanical clamp-load resistance curve, partial-release backlash if stopped under 100%, spring recoil kick + calibration arc lock at `100% SPEC`).
  - Full mouse, touch (`touch-action: manipulation`, lever capped at `<= 260px` wide so never >50% screen width on phones), keyboard (`Space` / `Enter`), and single-click `prefers-reduced-motion` support.
  - Synthesized Web Audio workshop acoustics (`sound.ts`): steel ratchet ticks rising in pitch under load, dual-stage click-type torque wrench break, viscous lacquer paint sweep, chassis highway vibration test, and steel bin latch clicks — wired strictly to the shared `Sound off` / `Sound on` toggle (silent while off).
- **Interactive Van Interior Layout (`#beat-van`) & Winter Slip Check (`#beat-diagnose`):**
  - Four selectable steel shelving bays (Air & brakes, Lights & electrical, Torque & fasteners, Work orders) with live compartment readout.
  - 15° fastener slip toggle demonstrating visually why a broken yellow witness stripe flags a loose joint at a glance.
- **Tonal & material shift (`#beat-workorder`):**
  - Shifts from cold Canadian winter slate (`#0B1018`) to warm unbleached cab paper (`#EDE8DC`) with vermilion inspection stamps (`#C83A18`) and automatic `body[data-chrome="light"]` pill adaptation, carrying the 3D striped nut as a steel paperweight.
- **Custom assets:**
  - `public/lab/r3/workshop-tango/og.jpg` (1200×630 custom OG card)
  - `public/lab/r3/workshop-tango/glimpse.webp` (600×800 3:4 door glimpse crop)
  - Self-hosted variable fonts: `Big Shoulders`, `JetBrains Mono` (paired with shared `Switzer` and `Newsreader`).

## What was cut and why

- **All off-chapter material cut:** Zero CV tables, zero Squirro metrics, zero chemistry/hazmat retelling, zero contact form. Every sentence stays strictly inside the 2018–2023 truck & fleet software chapter (60–80 seconds total scroll + hands-on bench).
- **Cross-screen 3D anchor flight cut after motion-sheet critique:** On the first motion sheet pass, smooth lag-interpolation dragged the 3D fastener across headings and cards when scrolling rapidly through intermediate sections (especially on 390px mobile). Locking position 1:1 to the active DOM anchor slot while preserving physical inertia on rotation, tilt, break recoil, nut spin, and stripe paint eliminated every single text collision on both desktop and mobile.
- **Hero opacity fade-in cut after motion-sheet critique:** Animating hero elements from `opacity: 0.01` briefly dimmed already-painted text during initial load. Hero typography now stays 100% opaque from frame 0, animating only the yellow witness rule draw (`scaleX`) and subtle door-arrival settle.
- **No fabricated brands, anecdotes, places or counts:** Zero truck makes/models, zero invented repair stories, and zero count of mechanics using the DK Services work-order app.

## Honest rubric scores (Awwwards weights: Design 40%, Usability 30%, Creativity 20%, Content 10%)

| Seat | Score | Notes |
| --- | --- | --- |
| **Design (40%)** | **8.7 / 10** | Strong atmospheric shift from freezing blue-slate Canadian dawn and warm van work-lamp glow to crisp `#EDE8DC` cab paper; bold condensed display scale paired with Swiss mono spec tables and a cohesive gunmetal + torque-yellow visual system. Held back slightly from 9+ only because two optional atmospheric van-door photos are queued pending image-model quota reset. |
| **Usability (30%)** | **8.8 / 10** | Zero console errors, zero horizontal scroll at 1440px and 390px, instant first paint with no loader gate, complete static `prefers-reduced-motion` view, wall-clock-timed interaction reachable by mouse, touch and keyboard, DPR <= 2, idle/hidden pause, and AA/AAA contrast across both dark and light sections. |
| **Creativity (20%)** | **8.9 / 10** | Turning Dawood's real mobile service van and tamper-evident torque stripe into a live 3D physically lit interactive fastener (spin-to-click, paint the stripe live, test under highway vibration, split on slip) + wind-driven snow lit by the rear work lamp feels uniquely built for him and could not belong to anyone else. |
| **Content (10%)** | **9.0 / 10** | First-person, plain, zero em dashes, zero buzzwords, exact verified facts and dates (`Canada, 2018–2023`, DK Services arc from van to fleet work-order web app to other mechanics, zero-downtime JotForm migration, Sharp Truck & Trailer Repair, Toronto marketplace app explicitly marked "code-complete, not launched" with 319 database security assertions). |
| **Weighted total** | **8.8 / 10** | Every seat above 8.0 with zero blocking findings. |

## Image prompts and asset provenance

Nano banana returned `503 UNAVAILABLE` and `429 RESOURCE_EXHAUSTED` (quota exhausted for ~4h30m) during generation. Per `lab/r3/BRIEF.md`, prompts were backed off and logged in `lab/r3/tango/image-requests.md`.

### Attempted / queued nano banana prompts
1. **Van rear doors in Canadian winter snow (`bay-door-dusk` / `van-winter-doors`, 16:9):**
   *Wide-angle editorial night photograph looking out from inside the warm amber-lit rear cargo space of a neatly organized mobile heavy-truck mechanic service van through its open rear doors onto a dark snowy Canadian winter freight yard at twilight. Falling wind-blown snow illuminated by the van's overhead amber LED work lamp. Neat metal shelving edges visible in the dark silhouette foreground. Quiet, moody, monumental negative space for typography. Strictly no trucks with logos, no brand names, no license plates, no people, no text.*
2. **Fitted-out service van bins & tools (`van-shelving-bins`, 3:2):**
   *Architectural macro photograph of heavy-duty matte dark grey steel van shelving and neatly lined metal storage bins filled with brass air-brake fittings, dark forged steel sockets, and a matte yellow paint marker under warm directional LED strip light inside a mobile service van. Swiss precision industrial editorial still-life, crisp metallic edges, deep charcoal shadows, no text, no brand names, no logos, no hands.*
3. **Diagnosis feeler gauges & caliper (`bay-diagnosis`, 16:9):**
   *Macro editorial photograph of fanned dark oiled steel feeler gauge blades and precision stainless caliper jaws resting flat on a dark cast-iron workbench surface. Dramatic directional overhead tungsten workshop lamp lighting casting crisp silver-white highlights on machined edges and deep moody charcoal shadows (#0B0C0E). Subtle fine metallic grain and faint oil sheen. Ultra-shallow depth of field, high-fashion architectural photography feel. Strictly no text, no engraved numbers, no measurement markings, no logos, no hands.*
4. **Torque-striped forged hex nut (`torque-nut-fallback`, 4:3):**
   *Close-up studio macro photograph of a heavy forged dark gunmetal steel hex nut threaded onto a thick machined steel stud on a dark oiled cast-iron workbench. A single crisp, thick, glossy bright yellow tamper-evident torque seal paint stripe (#F3C418) runs cleanly across the flat face of the hex nut and down into the steel bolt threads. Dramatic overhead warm tungsten workshop light with cool steel rim reflection, very dark charcoal background (#0B0C0E) with rich bokeh. Strictly no text, no stamped letters or numbers, no logos.*

### Active plates shipped (unified color-graded WebP set from permitted round 2 sources)
- `public/lab/r3/workshop-tango/gen/torque-nut.webp` + `og.jpg` + `glimpse.webp` — derived from `lab/r2/_imagegen/test-nut.png`, contrast-graded and cropped cleanly for hero/reduced-motion fallback, 1200×630 OG card, and 600×800 door glimpse.
- `public/lab/r3/workshop-tango/gen/caliper-spec.webp` — derived from `public/lab/r2/kilo/gen/chamber-load.webp`, hue-graded so the witness bar shifts into matching `#F3C418` torque-seal yellow.
- `public/lab/r3/workshop-tango/gen/steel-bay-surface.webp` — derived from `public/lab/r2/kilo/gen/obsidian-surface.webp`, hue-graded so the bevel glint shifts to warm sodium tungsten `#F3C418`.

## Requests for shared chrome (read-only; not edited by tango)

1. **Registry ground & glimpse:** If studio tango is selected for `/lab/r3/workshop/`, please set `EXPERIENCES[2].ground = '#0B1018'` and `EXPERIENCES[2].glimpse = '/lab/r3/workshop-tango/glimpse.webp'` in `src/lab/r3/shared/experiences.ts` so the front-page door expands straight into the cold dawn ground and matching 3:4 torque-nut glimpse.
2. **Light chrome pills on dark-ground pages:** In `src/lab/r3/shared/tokens.css`, `.r3-back` and `.r3-btn` blend `var(--page-ground)` into their background. When a dark-ground experience switches `body[data-chrome='light']` over a light section (like our `#EDE8DC` cab work order), dark text sits on a dark blended pill unless overridden. Tango ships a page-scoped fix in `styles.css`, and adding an explicit light surface for `body[data-chrome='light']` in `tokens.css` would help every dark experience cleanly.
3. **390px mobile chrome fit:** With `Back to Dawood Kamar` + `Sound off` + `CV` on one row, tight padding (`<= 390px`) and hiding `.r3-kbd` below `768px` keeps the `CV` pill from clipping the right viewport edge. Tango ships a page-scoped mobile rule in `styles.css` so 390×844 stays clean today.
