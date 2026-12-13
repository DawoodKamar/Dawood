# Front page rethink (Pass 3 + Wayback Evidence): victor ("The operator")

Route: `/lab/r3/front/victor/` (with Netlify thank-you route at `/lab/r3/front/victor/thanks/`).

## Word count (Pass 3 budget: 240 max)

Counted in Chromium on the rendered page as `document.querySelector('main').innerText.trim().split(/\s+/).filter(Boolean).length`, excluding contact form `<label>` and `.vcf-error` elements:

- **Counted words in `<main>` (excluding form field labels & errors): `236`** (4 words under the 240 budget)
- Raw `main.innerText` including form field labels (`Name`, `Email`, `Message` + honeypot): `244`

Every heading, eyebrow, mode tab, caption, before/after date & label, metric, axis tick, and door line is counted inside `236`.

## Wayback evidence integration (replacing the TODO slot)

Using `lab/r3/research/squirro-wayback/EVIDENCE.md` (with Dawood's confirmations) and the updated "Conversion work behind the 8x" facts in `lab/BRIEF.md`:

1. **Dated conversion levers pinned on the `0.6% -> 2.4% -> 5.1%` plotter:**
   - Four verified milestones from May 2024 onward are plotted directly onto the true-time curve with dashed stems and curve nodes that illuminate emerald as the curve crosses each date:
     - `JUN '24`: `Nav-less · 1 CTA · Bar` (campaign bar above nav from May 2024, nav-less `/book-a-demo` and Pricing removed Jun 15, single CTA after self-serve trial removal Jun 25)
     - `SEP '24`: `Redesign · Modal form` (Sep 2024 homepage redesign and in-page modal demo form)
     - `MAY '25`: `Proof · 1st tour` (Apr 2025 "Backed by Analysts, Trusted by Customers" proof section and May 2025 first Guideflow interactive tour)
     - `SEP '25`: `110w demo · 14 CTAs` (Jun 2025 demo page trimmed to 110 words on the new HubSpot form editor and Sep 2025 use-case cards bringing demo links from 4 to 14)
   - The April 2024 header CTA rename predates Dawood's May 2024 start and is excluded.
2. **Continuous A/B testing practice:**
   - Presented explicitly as an ongoing testing practice across layout, images, headlines, buttons, and forms (`A/B TESTS CONTINUOUS: LAYOUT · IMAGES · HEADLINES · BUTTONS · FORMS` on the plotter and `Continuous A/B tests (layout, images, headlines, buttons, forms), nav-less demo, 2-step form, Demo Center.` in the readout), without singling out one test or claiming a specific test result.
3. **One interactive before/after `squirro.com` pair:**
   - Optimized WebP plates inside victor's sandbox (`public/lab/r3/front-victor/squirro-2024-03.webp` from `home-2024-03.png` and `public/lab/r3/front-victor/squirro-2026-12.webp` from `home-2026-12-live.png`, showing the connectors scene rather than the blank-video capture).
   - Placed directly beneath the scrubber (`Mar 2024` / `2 CTAs` vs `Dec 2026` / `Demo Center`). Clicking either frame scrubs the plotter to `0.6%` baseline or `5.1%` shipped and toggles the active amber/emerald frame highlight.

## Pass 3 structure ("Calibrated Light")

1. **Positioning: an engineer who owns a business metric.**
   - **Hero (Act I):** Leads with a builder verb and the funnel number right underneath: **`I build where buyers try Squirro.`** / **`0.6% -> 5.1% conversion.`**, with exact title and IC scope at the top (`Website & Product-Led Growth Lead at Squirro` | `One-person web team` | `Switzerland`).
   - **First proof (Act II, `#bench`):** `0.6% -> 2.4% -> 5.1%` (~8x, 6 to 51 per 1,000 views) with dated Wayback pins, continuous A/B testing practice, and the Mar 2024 vs Dec 2026 screenshot pair, plus `Speed` (`6.0 s -> 2.7 s` mobile LCP), `Weight` (`11.6 MB -> 0.8 MB` with live 2 KB shader), and `Quality` (`16 -> 0` a11y errors, `707 -> 1,628` tests across `217 PRs`). The thin one-month AI-visibility claim was removed.
   - **Second proof (Act III, `#method`):** **`The AI proposes. A person applies.`** paired with the concrete gate story (*"After a 37-minute outage, I added the CI check that opens every page before release."*), output leverage (`~590 pages, ~20 skills, 220/wk audit.`), and the interactive 5-stage optical pipeline (`Spec -> Agents -> CI/evals -> [ Apply ] -> Shipped`).
   - **Third proof (Act IV, `#work`):** **`Shipping discipline.`** Neo launch engineering (`33 pages, 5 weeks, 0 broken links`), Demo Center & AI chat (`19 demos on 1 tour, streaming chat`), and four full-width kinetic telemetry rows (`217 PRs`, `Mobile 58 -> 92` & `16 -> 0` a11y errors, `52/60 evals` at `1.3 s` median French AI phone agent, and side/freelance builds including `scggroupllc.com` `2 KB` shader from an outside designer's Figma).
   - **Pre-AI proof & Path (Act V, `#path`):** **`Shipping software other businesses use since 2018.`** above `Before the web.`, `Trucks & code` (*"First software: work-order app for mechanics and a fleet company."*), and all three shared career doors (`/lab/r3/chemistry/`, `/lab/r3/hazmat/`, `/lab/r3/workshop/`).
2. **Bold light architectural ground and feathered portrait.**
   - Daylight ground (`#F5F6F4`, `chrome="light"`, pure `#FFFFFF` edge-to-edge plotter band, `#0A0E16` 18.2:1 ink, `#047857` emerald, `#B45309` amber, zero pink, zero serif, zero SaaS cards).
   - Dual-gradient 2D CSS mask (`mask-composite: intersect` / `-webkit-mask-composite: source-in`) on `portrait-900.webp` / `portrait-540.webp` softly feathers both bottom and right vertical crop edges into `#F5F6F4`.

## Shared chrome notes (if victor wins)

`Shell.astro` (`chrome="light"`, `ground="#F5F6F4"`) and `chrome.js` work natively without modification on this light ground. If promoted to `/lab/r3/`:
1. Drop `newsreader-var.woff2` preload on site pages in `Shell.astro` and preload `archivo-var.woff2` + `jetbrains-mono-var.woff2`.
2. Switch `.r3-panel nav a` and `.r3-stamp[data-kind='past']` in `tokens.css` from Newsreader serif to `Archivo` / `Switzer`, and update `--ground` from `#F1F2EE` to `#F5F6F4`.

## Honest scores (Awwwards rubric, Pass 3 + Wayback Evidence)

Evaluated from `home-desktop-sheet-01..03.png`, `home-mobile-sheet-01..03.png`, `desktop-first.png`, `mobile-first.png`, `evidence-conversion.png`, `evidence-before.png`, and `mobile-evidence.png` in `lab/r3/victor/screens/`:

| Criterion | Weight | Score | Honest assessment |
| --- | --- | --- | --- |
| **Design** | 40% | **9.0** | Bold light architectural ground integrates the real feathered portrait, the Mar 2024 vs Dec 2026 `squirro.com` comparison pair, the Neo/Demo Center plates, and the three pre-tech doors into one calibrated visual system with zero card clutter and zero hard portrait crop edge. |
| **Usability** | 30% | **9.1** | High-contrast daylight legibility (`18.2:1` ink), zero console errors, zero failed requests, zero horizontal overflow at `1440px` and `390px`, `13px` minimum mobile body text, clicking either before/after screenshot directly scrubs the plotter between `0.6%` and `5.1%`, DPR capped at 2, rAF pauses offscreen/hidden, full keyboard and reduced-motion support. |
| **Creativity** | 20% | **8.9** | True-time Swiss plotter bench where dated Wayback milestones light up along the `0.6% -> 2.4% -> 5.1%` curve in sync with the 1,000-view wave matrix, variable-axis expanding `Archivo` numerals, interactive before/after screenshot triggers, 6 s mobile LCP race, live 2 KB shader, scroll aperture wipes, and human `Apply` gate. |
| **Content** | 10% | **9.4** | Complete hiring-manager argument in `236` words (`<= 240`), zero remaining placeholders: builder-first hero + funnel metric, one-person web team scope, dated Wayback levers and continuous A/B testing practice backed by real before/after screenshots, 37-minute outage CI gate story, Neo launch engineering, 2018 business software proof, zero thin claims. |
| **Weighted total** | 100% | **9.1** | Replaces the placeholder cleanly with dated, verifiable proof while keeping the page crisp, readable, and strictly inside the 240-word cap. |
