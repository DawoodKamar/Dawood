# Neon (Gemini) — round 5c verdict
Anchor: garcy.studio 8.22 (bar ≥ 8.14).

| Candidate | D | U | Cr | Co | Weighted | Verdict | Better than previous? |
|---|---|---|---|---|---|---|---|
| sol v7 (cream) | 8.3 | 8.3 | 8.5 | 8.4 | 8.35 | SOTD | yes, clearly |
| lyra v9 | 8.3 | 8.3 | 8.3 | 8.3 | 8.30 | SOTD | yes, zero regressions |
| sol v5 (5b) | | | | | 8.21 | SOTD | |
| lyra v8 (5b) | | | | | 8.16 | SOTD | |

Final call: sol v7, SOTD by a safe margin (+0.21). Both would win today. No blocking items.

Non-blocking:
- Both: Chemistry post-reveal WebGL init spike in headless (250 ms phone / 316–350 ms desktop). Returns now 17–50 ms.
- sol v7: 44 px right gutter for the vertical edge tab shifts plates left on 390 px; rotated tab labels scan slower; no real-iPhone/Safari or live form test.
- lyra v9: "Full capture" dialog on phone opens 1440 px image cropped, no fit-to-width; Neo band still quietest; 13 px drag cue subtle; "I keep the last click." enters dim at the viewport edge.
- lyra v9 contact casing now matte with flat fields and a single red button (improved).
