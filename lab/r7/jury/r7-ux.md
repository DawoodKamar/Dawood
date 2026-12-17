## jury-ux — ranking (all 9 + the two baselines, best first)

| # | Version | Fit to his taste /10 | Craft /10 | Beats kite r6 v1 and v3? | One line |
|---|---|---|---|---|---|
| 1 | r7 kite v3 | 9 | 8 | **Yes** | The first phone screen has the ink portrait, the blue pen name, the exact title, "about 590 live pages" and the Neo line. Below them, a strip of his own lake with a sun you can drag down, which turns the sky into a real sunset in about 1 s. Night is the lake after dark, with six lights on the far shore: Musubi, Sky, SCG, Phone, Mac, Platform. Each light opens a real capture or demo, and its reflection sits in the water. Weaknesses: the Platform chart is broken, back-swipe leaves the site, the Arabic name is hidden with no clue, and the portrait is smaller than in r6 v1. |
| 2 | r7 kite v1 | 8.5 | 8 | **Yes, narrowly** | The calm of r6 v1 is kept, and the title, scale, Neo line and a crescent on the end of the signature now sit in the first screen. Night: the name's points turn into stars, then five constellations you can pick, which is lovely. But night is a plain navy page, the site captures are 105px thumbnails, and about 100px of white is left at the bottom of the first phone screen. |
| 3 | r6 kite v3 (baseline) | 8 | 7 | — | Still the stronger idea of the two baselines. Round 7 kite v3 is that idea, finished. |
| 4 | r6 kite v1 (baseline) | 7.5 | 7.5 | — | Calm and his, but thin for a hiring manager. |
| 5 | r7 kite v2 | 7 | 7.5 | No | Switching to Arabic or French keeps the page loaded (no full reload), and the pen writes داوود قمر. On touch, the promised "preview" doesn't really happen: one tap switches straight away. The red balloon is still loud on a phone, and the night "switchboard" is a desk-phone prop that isn't his. |
| 6 | r7 juno v1 | 7 | 6.5 | No | It has the best story of the round: "In Arabic my family name is written قمر. It means moon." The moon is tonight's real phase, and the night side has big Musubi, SCG and Sky captures. Against it: the Arabic name is shown openly, so it isn't something you discover. Thin Montserrat type. The 590 is drawn as a spreadsheet grid. The archive link leaves for `/lab/versions/`, which shows "ROUND 6 (OPUS)", "(ASTRA)" and "Head of Web". |
| 7 | r7 lark v1 | 6.5 | 7.5 | No | Well built: a ring of 590 pages around a capture, annotated tabs, five questions that open in place, and side projects arranged as moon phases. But the clip-art moon, stars and orbit stuck around his portrait read as childish props. Its "night" link only scrolls down to a dark section of the same page. |
| 8 | r7 lark v3 | 5.5 | 7 | No | The tour is the best-behaved of the round: the whole capture stays visible, Exit sits on top, nothing is dimmed. But the hero is a heavy bottle-green wordmark, his face is a 130px "o", and "Change view" turns that "o" into an unreadable thumbnail. There is a ~50px empty band before the lake. |
| 9 | r7 juno v2 | 5.5 | 7 | No | The question headings work, and tapping his name in the corner gives داوود قمر. But the first screen is text, with the portrait pushed below it. The 590 grid looks like a chart. Juno's archive has the same internal-label leak. |
| 10 | r7 lark v2 | 5 | 7.5 | No | The orange Option key is fun to press: French, Arabic and English samples type themselves. But an object is the hero again, which is the round 5 mistake. His face is a 50px avatar, and the French sample replaces it. |
| 11 | r7 juno v3 | 4.5 | 6.5 | No | The metric is the hero: the homepage capture shrinks into a grid of 590 squares. His face is a 90px thumbnail. At 0.5 s the phone shows about 300px of empty white. |

All nine pass the phone basics I measured at 390×844 with touch: no horizontal overflow, every first-screen control at least 44px, 17 ms worst frame while scrolling in headless emulation, and drafts render on the built preview. One new floor failure: **kite v1, kite v3 and juno v1 change the URL to the night side without adding a history step.** On an iPhone, swiping back from night leaves the site instead of returning to day. I confirmed this with `history.length` (unchanged) and `goBack()`.

## Did they do what round 6 asked?
1. **Hybrid structure.**
   - Done well in kite v1 (the v1 day screen plus title, proof and crescent) and kite v3 (v1's signature woven into the lake).
   - Partly done in lark v1 and juno v1: the portrait is there but there's no single signature moment.
   - Missing in lark v2 and juno v3, which lead with an object and a metric.
2. **Night world with pictures.**
   - Done well in kite v3: Dev's shore lights, each opening a capture, the 52-of-60 call waveform, the dictation key or the platform chart. The platform chart is broken, though: the 707 bar is as wide as the 1,628 bar and the same colour (both 346px).
   - Done in kite v1 (small thumbnails), juno v1 (large captures, but agents and platform are text lines) and lark v1 (moon phases plus captures).
3. **Sunset.**
   - Done well only in kite v3: drag or tap the sun, a warm sky, about 1 s. On desktop I measured two frames at 33.4 ms; on the phone, 16.7 ms.
   - No other version has one.
4. **Scale.**
   - All nine say "about 590 live pages" in the lead and frame Neo as going site-wide by 2027.
   - Done well in kite (a wave of pages) and lark (a ring around a capture).
   - Done badly in juno: a grid of squares, and juno v3 makes it the hero.
5. **Skimmable and expandable.**
   - Done well in kite: question headings, a green tint, and the text is there the moment it opens.
   - Done well in lark.
   - Juno's openable lines are statements, not questions, except in v2.
   - No version has an "open all".
6. **Language egg (the pen writes داوود قمر).**
   - Done in kite v1 and v3, but there is no visible hint on a phone.
   - Done well in kite v2: the language changes without a full reload.
   - Lark v1 swaps the text in place with no pen.
   - Juno shows the Arabic openly (v1) or behind a tap on the corner name (v2).
7. **Tour.**
   - Done in kite v3: no dimming, End tour visible, and focus moves to the form at the end. But on a phone the highlighted areas are too small to read (step 1 frames a strip about 4px tall).
   - Done well in lark v3.
   - Done badly in juno v1 and v3: a soft 2× zoom with a white veil over the rest of the capture.
8. **Versions archive.**
   - Done in kite: a dialog with a slider. It says "version 61 of 64" but the slider opens on 60.
   - Done in lark: a dialog.
   - Done badly in juno: the link goes to the internal index, which shows model and studio labels and "Head of Web".
9. **Craft floors.**
   - Tap targets, drafts, tracking and pen strokes pass everywhere.
   - The new failure is back-swipe from night (see above).
   - Kite v3's lake is still soft at 1440 wide.

## The best page so far, and what would make it the one
**r7 kite v3.**
1. **Fix the Platform chart.** The 707 bar must be 43% wide and muted. Right now both bars measure 346px and are the same yellow, because the `.builds div.before` rule in `src/lab/r7/kite/Experiment.astro` isn't being applied.
2. **Make night a real history step.** Push a history entry for `?view=night`, ideally one per shore light too, so an iPhone back-swipe returns to day. Check: `history.length` goes up after tapping Side projects.
3. **Give the name egg a whisper on touch.** After the pen finishes, show one quiet clue under the signature (for example a faint "داوود قمر ↺") that fades after the first use. At the moment only the accessible label says it exists. A quieter version of lark v1's visible toggle would work.
4. **Make the face bigger.** The portrait is about 190px wide on a phone, against about 330px in r6 v1. Bring it to at least 240px, for example by taking about 40px off the lake strip.
5. **Make the tour readable on a phone.** At 390px, crop and zoom the capture inside its frame to the highlighted area, with no veil and no dimming of the page.
6. **Grafts.**
   - Juno v1's line "قمر means moon" as the opening sentence of the night side, if Dawood agrees. It gives the night side a reason that is truly his.
   - Rename the night nav item "More" to "Behind the sites".
   - Use a sharper lake still for desktop.

## Would Dawood open it on his phone and feel it is his? almost
It has his ink face, his blue signature, his own lake and the night side he called "very, very creative". It also finally shows Musubi, Sky, the agents and the scale. Fixes 1–3 above are what still stand between almost and yes.

Screenshots are in `/tmp/claude-1000/-home-devood-code-Dawood/e4ec366e-fde0-4cbd-b32e-d5fc2cea47fe/scratchpad/jury-ux-r7/`. Phone captures start with the version (`kite-v3-0.png`, `kite-v3-n-Platform.png`, `kite-v3-sundrag.png`), and desktop captures start with `d-` (`d-kite-v3-night.png`, `d-juno-v1-hist.png`). The `jury-ux` session is closed.

### Critical Files for Implementation
- /home/devood/code/Dawood/src/pages/lab/r7/kite/v3
- /home/devood/code/Dawood/src/lab/r7/kite/Experiment.astro
- /home/devood/code/Dawood/src/lab/r7/kite/projects.ts
- /home/devood/code/Dawood/src/lab/r7/kite/History.astro
- /home/devood/code/Dawood/src/lab/r7/juno/content.ts