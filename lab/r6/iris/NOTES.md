# iris, round 6

## Plan (written before code)

### Who this is for
A curious person, or a hiring manager, opens the site on a phone. In one screen they should know who Dawood is and what he does now. If they keep reading, they should come away trusting him, because every result has a date or a link next to it. His taste: white space, subtle, easy on the eyes. He chose Audiowide and Syne himself. He likes small hidden things.

### The shared Easter egg: release notes
He wrote 106 plain-language release notes in six weeks so a partner could follow every change. So every version ends with a quiet "Release notes" link in the footer. It opens a list of every version of this front page, read from `src/lab/versions.ts`, with "This page is version N" at the top. It's a true story in his own habit, and it's the versions archive the brief suggests.

### v1, simple: "The ink portrait, and edits"
- **Idea.** His original, moved onto white paper. The ink portrait he liked, Audiowide for the name and headings, Syne for reading. The results read like an edited sentence: the old number struck through, the new one after it (`<del>58</del> <ins>92</ins>`). Numbers over adjectives, set as copy edits.
- **Craft moments (two).** 1) The portrait soaks into the page on load: a soft mask rises from the wash at the bottom to the top of the head, like water wicking up paper. Nothing about the face moves or changes; it is only uncovered, and with reduced motion it is simply there. 2) Each strike line draws across its old number once, the first time that row reaches the screen.
- **Colours.** Paper `#FCFCFB`, ink `#1D2024`, graphite `#565B63` (secondary text, 6.4:1), hairline `#E3E4E2`, lake `#2A5B88` (links and focus only).
- **Type.** Audiowide: name (clamp 40–76px) and section headings (22–26px), sentence case. Syne 400/600: body 17px phone, 18px desktop, line-height 1.6, measure ≤ 62ch.
- **Wireframe.**
```
desktop                                        phone
Dawood Kamar          Writing Contact CV       Dawood Kamar         CV
                                               
Dawood Kamar                 ┌────────┐        Dawood Kamar (h1)
Website & PLG Lead           │  ink   │        Website & PLG Lead at Squirro
at Squirro                   │portrait│        I run the web at Squirro...
I run the web at Squirro...  │        │          ┌──────────┐
                             └────────┘          │ portrait │
───────────────────────────────────────          └──────────┘
What I do now     two short paragraphs         (then single column:
Results           date | sentence with ~~x~~ y  what I do, results,
Outside work      four lines                    outside work, writing,
Writing           two drafts                    contact)
Get in touch      form | LinkedIn, CV
footer: © · Release notes
```
- Left aligned throughout. A two-column rhythm on desktop: a narrow heading column, a reading column.

### v2, blank: "A letter with its receipts in the margin"
- **Idea.** No past at all. The page is one short letter in his voice, set large. Every claim that needs proof is underlined, and its proof sits in the margin beside it like a sidenote: the number, the date, the live link. On a phone the note opens in place when you tap the phrase. Results stay in proportion because they are footnotes to the story, not the headline.
- **Boldness.** The letter itself: large Syne at 22–34px, generous leading, a wide right margin holding the notes in small type.
- **Easter egg.** Press G (or the "Show the grid" link in the footer) to lay the page's grid over it. Caption: on the Neo launch every page was checked against its prototype to within 2px.
- **Colours.** White `#FFFFFF`, ink `#1B1E22`, note grey `#5E636B`, rule `#E6E7EA`, approved green `#1E6B57` for reference markers and focus (5.9:1 on white).
- **Type.** Syne only, one family: 400 for the letter, 700 for the name and headings, 400 at 15–16px for notes (16px on phone).
- **Wireframe.**
```
desktop                                          phone
Dawood Kamar                    Writing CV Write  Dawood Kamar      CV
                                                  
[photo]  Hi, I'm Dawood. I'm the Website &   ┊ 1  Hi, I'm Dawood. I'm the
         Product-Led Growth Lead at Squirro. ┊ note Website & PLG Lead...
         I look after squirro.com¹, about    ┊      squirro.com¹ [tap → note
         590 pages...                        ┊ 2     opens inline]
         ...the letter, 5 paragraphs...      ┊ ...
Writing          two drafts
Write to me      form
footer: Show the grid · Release notes
```

### v3, free: "Still water"
- **Idea.** He lives by a lake in Switzerland, and his own first redesign opened on the lake. Here the first screen is white paper above and the photographed lake below, meeting at one straight line. His name stands on that line in Audiowide, and the water reflects it. Touch or move over the water and it ripples, and the reflection wobbles with it. After the first ripple a small caption admits the trick: the water is a small WebGL shader, and he rebuilt a Figma water effect as a 2 KB shader for scggroupllc.com. The face is nowhere near the effect.
- **Boldness.** Only the water. Everything under it is calm: short sections on a pale mist, the same content as v1 in a different rhythm, and one sentence that opens the three rooms for anyone curious about the years before the web.
- **Colours.** Paper `#FFFFFF`, ink `#14212E` (lake-dark ink), mist `#F2F5F7`, slate `#55606B`, lake `#24557F`. The photo brings its own blues.
- **Type.** Audiowide for the name only (it reflects well: geometric, even strokes). Syne for everything else, with 600 for headings so the name stays the only display moment.
- **Wireframe.**
```
desktop                                      phone
Dawood Kamar     Writing Contact CV          Dawood Kamar        CV
                                             
                                             Website & PLG Lead
Website & PLG Lead at Squirro                at Squirro
I run the web at Squirro...                  I run the web...
                                             
Dawood Kamar                                 Dawood
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━      Kamar
≈≈ reflection ≈≈ (lake photograph) ≈≈        ━━━━━━━━━━━━━
≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈        ≈ reflection ≈
                                             ≈≈≈≈≈≈≈≈≈≈≈≈≈
Now / Results / Outside work / Writing / Contact (calm, left aligned)
```
- Performance: raw WebGL, no library. Device pixel ratio capped at 1.5, analytic ripples (no simulation buffers), the loop stops when the water is off screen or idle. Reduced motion: one still frame with the reflection, no ripples.

### Review against the brief (and what I changed)
- v1 started as "big name left, portrait right", which is the r3 front with different fonts. I kept that layout because he liked r3, but moved the proof away from a hero metric into struck-through edits, and kept the name at a modest size rather than a giant one. The struck-through number is the one idea; everything else is plain.
- v2 first had numbered "01 Spec / 02 Gates / 03 Ship" steps. That is the "01 / 02 / 03" habit, so I cut it. Footnote numbers stay, because they link a phrase to its note.
- v3 first put white Audiowide over the full lake photo, like his original. White on that sky is under 3:1, and it was a copy of his own page. Paper above and water below keeps the ink on white (AA) and makes the reflection the one bold thing.
- No pill buttons with arrows, no ALL-CAPS eyebrows, no monospace labels, no cream, no dock bar, no metric hero. Buttons are rectangular with a 4px radius and plain verbs ("Send message", "Open the CV").

---

## What was built

Routes: `/lab/r6/iris/v1/`, `/v2/`, `/v3/`, plus a shared writing home at `/lab/r6/iris/thoughts/` (index and post pages, drafts labelled) and `/lab/r6/iris/thanks/`. The writing and thank-you pages send you back to whichever version you came from (`?from=v2`). The CV link goes to `/lab/r3/cv/`.

Files: `src/pages/lab/r6/iris/**`, `src/lab/r6/iris/**` (data, Head, Contact, ReleaseNotes, Ref, Page, water.ts, base/v1/v2/v3/page CSS), `public/lab/r6/iris/` (a resized copy of the cut-out photo and a water-only crop of the lake photo), and three entries appended to `src/lab/versions.ts`.

### v1, simple
His original moved onto white paper. The ink portrait he liked, his own Audiowide and Syne, and nothing else on the first screen. Two quiet moments: the portrait's wash soaks up the paper to the collar and then the whole face fades in at once (it is never cut by an edge or moved), and in "What changed" each old number is struck through the first time its row reaches the screen, with the new number after it. One sentence and three links cover the years before the web.

### v2, blank
No past at all. The page is a short letter in his voice, set large in Syne. Every claim that needs proof is underlined, and the proof sits in the margin beside it with the number and the date. On a phone you tap the phrase and the note opens in place. The 0.6% to 5.1% figure is one footnote among twelve. Easter egg: press G (or "Show the grid" in the footer) to see the page's grid, with a line about the 2px prototype checks on the Neo launch.

### v3, free
Paper above, the lake below, meeting at one straight line. His name stands on that line in Audiowide and the water reflects it, broken into bands like a real reflection. Move over the water or touch it and it ripples. After the first ripple a caption explains that the water is a small WebGL shader, and that he rebuilt a Figma water effect as a 2 KB shader for scggroupllc.com. With reduced motion the reflection is a still frame and a tap still shows the caption. The water is also a focusable control, so Enter makes a ripple. Below the water the page is calm: one statement, six results of equal weight on a pale mist band, outside work, writing, contact, and a footer line that opens the three rooms.

### Shared Easter egg
"Release notes" in every footer opens the full list of front-page versions from `src/lab/versions.ts`, with "You are reading version N of M" and a link to `/lab/versions/`.

## What I took from earlier versions
- From his original (`/`): Audiowide and Syne, the cut-out portrait, the lake, and lots of white space.
- From r3: the ink portrait and the calm left-aligned page. v1 keeps that layout on purpose.
- From relic and round 5: one physical, touchable thing on the page. In v3 that is the water instead of an object. It uses his own photograph and his own shader story.
- Left behind: the metric as hero, counters, dials, docks, tickets, stamps, and monospace labels.

## Checks done
- 360, 390, 768, 1024, 1440 and 1920px on every route: no horizontal overflow, no console errors. The only console output is the headless GPU's "ReadPixels" performance warning while screenshots are taken on v3.
- Smallest text is 13.6px (the Draft label). Phone body text is 17px. The v2 footnote numbers are held at 13px or larger.
- Reduced motion: v1 shows the portrait and struck numbers at once, v2 has no motion to remove, v3 renders one still frame.
- Keyboard: skip link, visible focus on every link and field, the release notes dialog returns focus, the margin notes act as toggles on a phone, and the v3 water takes Enter.
- Contrast: secondary greys are 6:1 or better on their backgrounds, and accents are 6:1 or better on white.
- Screens are in `lab/r6/iris/screens/`, including motion strips (`motion-*.png`) and reduced-motion captures.

## What I'd still change
- v1: the portrait column could sit a little closer to the text on very wide screens. It's worth trying a slightly larger name on desktop too.
- v2: on desktop the margin notes are floats, so on a narrow desktop (960 to 1100px) a long note can end up a line or two below its phrase. A small script that pins each note to its phrase would make it exact.
- v3: the water crop is from a soft video frame. A sharper still of the same lake, taken by him, would make the reflection look even more real. On desktop the paper's upper right is empty; that's on purpose, but it could hold the date-free "Switzerland" line or nothing at all. I'd test both with him.
- All three: the CV and the three rooms are r3 pages, so their style differs from these versions.
