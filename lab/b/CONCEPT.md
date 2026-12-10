# Concept: Swiss Inspection Bench

## The Idea

This design treats Dawood Kamar's personal site like a Swiss architectural specification sheet rather than a dark-mode portfolio or a blog. It opens on warm sunlit limestone so his bright outdoor portrait over Lake Zurich looks genuinely photographed into the page while he faces directly toward his name, role, proof links, and CV button. A recruiter landing on the page finds his current role at Squirro, his languages, live proof links, measured results, and an A4-printable CV within seconds, without any tone of job hunting. The layout shifts once into an anodized dark carbon workshop plate for how he works, then returns to calm, structured daylight for his Squirro record, independent projects, quiet Thoughts notebook, and direct contact form. Every claim and metric is grounded in measured output, keeping the voice plain, direct, and specific.

## The Wow Moment and Why It Fits Dawood

The centerpiece is the **Release Gate Inspection Bench**, an interactive verification console modeled on Swiss measuring instruments and directly built around Dawood's rule: *AI proposes, a person applies.* Visitors switch between four real shipped cases and inspect each one through a bespoke interactive artifact:

1. **Squirro Neo launch**: a draggable before/after caliper comparing the real homepage trim (13,080px to 8,309px), blog mobile score (58 to 92, LCP 6.0s to 2.7s), critical axe-core errors (16 to 0), and AI search visibility (8.2% to 10.8%).
2. **SCG Group rebuild**: a live custom GLSL WebGL water-surface shader (under 2 KB of fragment source, responding to pointer and click ripples, with a static reduced-motion frame and 2D fallback) paired with the 11.6 MB to 0.8 MB payload comparison, echoing his real Figma-to-WebGL rebuild.
3. **Multi-tenant platform CI**: the five mandatory pull-request gates behind 217 merged PRs in 10 weeks and test growth from 707 to 1,628.
4. **French AI phone agent**: a 60-cell evaluation grid showing 52 passed calls in green and 8 missed calls in amber, turning his refusal to inflate numbers into an immediate visual proof of honesty.

At the bottom of the bench, visitors can sweep the automated gates and explicitly click **Apply release (Human sign-off)** to flip the release from proposed to applied. It fits Dawood because no other developer has the exact mix of chemistry lab rigor, truck-mechanic checklist discipline, and one-person AI web-team operations.

## Typography and Colour Choices

- **Typography**: `Newsreader` (variable optical-size serif) for editorial headlines, Dawood's direct method quote, and long-form Thoughts reading; `DM Sans` for crisp UI controls, CV lists, and descriptions; `IBM Plex Mono` with tabular numerals for coordinates, release-gate telemetry, measurements, and dates.
- **Colour**: Warm Swiss limestone ground (`#F5F2EB`) with crisp ivory raised surfaces (`#FCFBF8`) and deep carbon ink (`#151618`) to harmonize with the sunlit portrait and print cleanly. The Release Gate bench drops to anodized workshop carbon (`#111315`) with high-contrast stone type (`#F4F1EA`). Accents stay strictly functional and WCAG AA compliant: Swiss signal vermilion (`#B8321A` on light / `#F06449` on dark) for active indicators and focus rings, pass emerald (`#156341` / `#42C488`) for verified checks, and honest amber (`#E2A43B`) exclusively for the 8 missed cells in the 52/60 voice evaluation matrix.

## What I Would Do Next With More Time

- Add interactive keyboard-accessible audio/waveform previews or short screen recordings for the five on-device Mac utilities once Dawood records them.
- Build a real downloadable PDF export pipeline (for example, pre-rendering the A4 CV via headless Chromium at build time alongside browser print) so recruiters have both one-click PDF download and native print.
- Add subtle ambient French/English language toggle support for the short intro or Musubi/voice-agent notes to highlight his working French without cluttering the English primary experience.
- Replace the SCG shader specimen's flat water plane with a subtle Lake Zurich shoreline reflection map derived from `poster.webp` while keeping the total shader payload strictly under 2 KB.
