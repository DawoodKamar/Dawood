# Round 5c result (2026-12-13)

SOTD lines: AD ≈7.3, Dev 7.2, UX 7.4, Neon 8.14 (calibrated on live SOTD winners).

| Candidate | Art director | Creative dev | Mobile UX | Neon | Unanimous SOTD, safe margin? |
|---|---|---|---|---|---|
| **lyra v9** | **7.67 (pick)** | **7.55 (pick)** | **7.85 (pick)** | 8.30 | **yes** |
| **sol v7** (cream) | 7.63 | 7.45 | 7.85 | **8.35 (pick)** | **yes** |
| lyra v8 (5b) | 7.50 | 7.45 | 7.70 | 8.16 | yes, thin |
| sol v5 (5b) | 7.49 | 7.38 | 7.65 | 8.21 | yes, thin |

Both new versions beat their predecessors on every seat. Front-page pick: lyra v9 (3 of 4). Nothing blocking on either.

Open, non-blocking:
- lyra v9: archive swipe doesn't follow the finger (commits only at 78 px); 12–18 dropped 33 ms frames in a full phone scroll (archive, gear opening, year drums); generated gear image; Neo screenshot small on phone; contact still a translucent card (AD); full-width white dock is plain (UX); Full capture dialog not fit-to-width on phone (Neon).
- sol v7: rotated 90° edge-tab labels; one 50–67 ms frame per door swap; cover now 5 text levels; archive sheet's empty boxes look like real inputs; AD still prefers canary.
- Shared Chemistry: WebGL context creation costs one 230–320 ms frame (headless). 2026-12-13: now deferred until the visitor stops scrolling/touching, so it lands on a still page.
- Not verified anywhere: physical iPhone Safari, live Netlify form submission.

Verdicts: r5c-ad.md, r5c-dev.md, r5c-ux.md, r5c-neon.md.
