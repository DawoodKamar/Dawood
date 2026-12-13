# Jury baseline: every version against real Sites of the Day (12 Dec 2026)

Four jurors judged on the phone first, each calibrated on real recent SOTD portfolios: an art director, a creative developer, a mobile/UX juror and an all-round senior juror on a second model. Full reports: `ad.md`, `dev.md`, `ux.md`, `neon.md` in this folder.

**Anchors**
- herasymenkox.com: SOTD 11 Dec 2026, official score 7.41
- carterogunsola.com: SOTD 19 Nov 2026, official score 7.51
- garcy.studio: SOTD 4 Dec 2026, official score 7.31
- artemiilebedev.com: SOTD 22 Nov 2026, official score 7.27
- arcmarumo.com

On the official scale, Site of the Day starts at about **7.3**, and an Honourable Mention at about 6.7–7.0. Neon scores about 0.7 higher across the board, so its SOTD line sits at about 8.1.

## Result: no version is Site of the Day
| Version | Art director | Creative dev | Mobile/UX | Neon | HM votes |
|---|---|---|---|---|---|
| rogue | 6.72 HM | 6.90 HM | 7.30 HM | 8.06 HM | **4/4** |
| relic | 6.76 HM | 6.65 | 7.20 HM | 7.70 HM | 3/4 |
| ember | 6.66 | 6.95 HM | 7.00 HM | 7.50 HM | 3/4 |
| uniform | 6.58 | 7.00 HM | 6.95 | 7.58 HM | 2/4 |
| nova | 6.86 HM | 6.25 | 6.85 | 6.82 | 1/4 |
| atlas | 6.57 | 6.65 | 7.30 HM | 7.09 | 1/4 |
| zulu | 6.52 | 6.55 | 7.20 HM | 6.58 | 1/4 |
| whiskey | 6.20 | 6.95 HM | 6.85 | 7.25 | 1/4 |
| xray | 6.16 | 6.45 | 6.80 | 7.43 HM | 1/4 |
| kilo | 6.46 | 6.60 | 6.45 | 7.40 HM | 1/4 |
| everything else | under 6.7 | | | | 0 |

Every juror said the shared rooms (`/lab/r3/workshop/` especially) have better art direction than any front page.

## Why nothing wins (all four agree)
- **One template, reskinned.** Twelve of the round 3 and 4 pages share the same grotesk on off-white, the same CV pill and Menu, the same headline, the same stat row, the same "AI proposes" band, the same three era cards and the same section order. A juror sees one theme, not a person. A screenshot must be recognisable with the name covered.
- **A hero widget on top of a spec sheet.** Each page has one animated part and the rest is static ruled rows.
- **Busy phone first screens.** They stack five to seven tiers. The winners have one focal point.
- **Filtered portraits.** Halftone, costume composites, a pasted mountain and the lens blob all read as fake or as blobs on a phone.
- **No motion system and no load-to-hero hand-off.** Doors are mostly page jumps.

## What the best versions got right (take these)
- **rogue:** the data is the object. A 1,000-pin field with 6, 24 and 51 lit, a Grid toggle that makes it countable, and orange used only as signal. It weighs 130 KB. Its quarter chips sit in thumb reach.
- **relic:** one consistent photographic still-life series, generous whitespace, and an object that lifts into its room.
- **ember:** the blue OO logotype, and the O-shaped door. The circle grows from the O into the room and shrinks back on return; the best door in the set. Also its proof line "6 → 24 → 51 submissions per 1,000 page views".
- **uniform:** the only designed scroll choreography (Spec, Agents, Gates, Person, Shipped). Packets move, counters tick and "Run again" replays it. It is the fastest two-second read on a phone, with real before/after captures.
- **whiskey:** motion as proof. The hero streams his AI chat renderer instead of describing it.
- **nova:** full-bleed photographic plates in one cold, cinematic grade.
- **r1 a:** the only real story spine, "Same shape, three trades" (benzene ring, then hex nut, then six gates).
- **zulu:** the only human, handmade detail (inked approval).
- **The rooms:** the workshop van at night, the wheel hub, "Hold to torque" and honest labelling.

## What a winner must do
1. **Own one art direction from first pixel to footer.**
   - Use a distinctive display face as a logotype on a light ground, with bold, readable type.
   - Carry one system everywhere: the nav, the proof, the doors, the transitions and the contact form.
   - Leave the r3/r4 template behind.
2. **Treat the phone's first screen as a complete poster with one focal point.**
   - Show his name or one line, one image or object, and the CV.
   - The signature control must sit in thumb reach.
   - The proof may get the second screen to itself.
3. **Make the signature the message: true, and touch-first.**
   - Drag or scrub with momentum and a settle, not just buttons.
   - Build it from the real readings: 0.6% → 2.4% → 5.1%, or 6 → 24 → 51 per 1,000.
4. **Use one photographic series, graded consistently.**
   - Draw on the rooms' plates, real product captures and real objects.
   - The portrait stays an honest photograph. No halftone, no costume composites, no collage.
5. **Let one crafted portal be the only portal.**
   - It is a shared-element transition into each room and back, with the same easing both ways.
   - The return lands at the exact scroll position.
   - The rooms' art direction may leak onto the front page as quiet hints. The front must be built to the rooms' standard.
6. **Use one motion system.**
   - Two durations, for example 700–900 ms expo-out for hand-offs and 250–350 ms for controls.
   - A load-to-hero hand-off under 1.2 s that never delays first paint.
   - Three or four choreographed sections before contact.
7. **Give the story a spine.** One through-line that every section advances. The headline says something only he could say, without reading like a Squirro careers page, and the proof stays.
8. **Get the phone polish right.**
   - Design pressed states and set `-webkit-tap-highlight-color: transparent`.
   - Targets of at least 44px, and a CV / Write to me pill in the thumb zone.
   - No frosted-header ghosting, mono labels of at least 12px, native scroll and steady frames.
9. **Treat facts as a gate.** Round 1's "Head of Web" and "Zurich" disqualify a page outright.
