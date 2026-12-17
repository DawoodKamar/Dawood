## UX: ranking (kite v6, juno v1, wren v1, plus kite v5 as baseline; best first)

I tested in Chromium with iPhone 13 emulation (touch, 3× pixels, 390×664), then at 375×667, 360×640 and 1440×900. WebKit isn't installed on this machine, so nothing here was checked in real Safari. Screenshots are in `/tmp/claude-1000/jury-ux-r8/`.

| # | Version | Fit to his taste /10 | Craft /10 | Beats v5? | One line |
|---|---|---|---|---|---|
| 1 | kite v6 | 8 | 7 | Yes | Everything I pressed did something visible, and it is still light: 532 visible words and 5,955px at 390 wide. Below the fold it is mostly plain white text. |
| 2 | wren v1 | 7.5 | 8 | Yes, if trimmed | It has the best night side: each light opens a sketch that works and fits on one screen. The day side is twice kite's length, and the inline notes open with a "+" that turns into "×". |
| 3 | juno v1 | 7 | 7.5 | Almost | The pen system is clear, the "Lower the sun" label is the clearest of the three, and the site map is the best. Some boxes look like buttons but do nothing, the relaunch slider's effect is off-screen on a phone, and the night side is one long scroll. |
| 4 | kite v5 (baseline) | 7 | 6.5 | n/a | Light (233 words, 3,765px), but it has the dead screenshot ring, the dictation button with no effect, and the Arabic toggle. |

**Things that are clear to tap and do something (touch, 390×664):**
- **kite v6:** I tapped all of these and saw a change each time:
  - the sun, dragged by touch, to night
  - all six lights (each one changes `?project=` and the exhibit, with no scrolling)
  - the dictation key: one tap types the whole sample ("Typing the sample…")
  - a pen note: the bracket draws and `aria-expanded=true`
  - the whiteboard demo: tapping note 2 shows owner and due date
  - One page / 33 launched / About 590
  - One fix for all 19 demos
- **juno:** the sun drag, all six lights, pen phrases, Before/After, the in-picture "Start the tour", map groups (the capture scrolls into view), Ship one fix, Follow one question, and a short dictation burst on tap.
- **wren:** the sun drag, all six lights, every Before/After, tile tap (the page lifts out), filters, the notes, Ship one fix, "Miss this week" (the plan visibly re-flows), and hold-to-dictate.

**Things that look tappable and do nothing (his top complaint):**
- **juno, Running exhibit:** the four bordered boxes "My question | Local model | Tool | Database" look like a tab bar, with the first one highlighted. They are `<li><span>`. Tapping "Local model" changed nothing (`juno-flowbox-tap.png`).
- **juno, demo capture:** "Skip tour" and the minimise dash are part of the image. Tapping (110,352) hit an `IMG` and nothing happened (`juno-demo-skiptap.png`).
- **juno and wren, the 19-demo grids:** before you press Ship one fix, the boxes look like empty checkboxes, but they are not controls.
- **kite v6, running exhibit:** the "Week 1 ||||| Week 28" tick row reads like a scrubber. It is a `figcaption` and inert. This is a minor point.
- **juno, relaunch slider:** on a phone, dragging it to 408 only changes the number. The marks it fills are about 700px further up, off-screen (`juno-slider-after.png`). The notes admit the mark positions "carry no meaning".
- **wren, page wall:** the 496 tile buttons are 20×15px each. They work, but you can't aim at one with a finger. Any tile opens a page, so a near-miss doesn't do much harm.

**Dictation, his specific complaint:**
- **kite v6:** one tap types the full sentence. Best of the three.
- **juno:** a tap plays about 6 words, then shows "Hold to go on".
- **wren:** a tap types no words at all. It only shows "That was a tap. Press and hold." Holding works. On iPhone, where people tap first, the first press shows no dictated words, which is close to what he complained about.
- All three suppress the long-press callout (`-webkit-touch-callout:none` plus `contextmenu` preventDefault).

**Short heights (390×664, 375×667, 360×640, day and night):**
- There is no horizontal overflow anywhere.
- **kite v6** fits cleanly: portrait, pen name, title, line, lake, Pause water and Side projects. At night, the exhibit, six labelled lights and Day job all fit even at 360×640.
- **wren** fits, but the tagline sits over the photo: at 360×640, "Then I build it." crosses a lamp post and a tower (`fit-wren-day-360x640.png`, `wren-tagline-zoom.png`). Its night nav at 360 has 5px between "Contact" and "Versions".
- **juno**'s day view at 360×640 cuts off the water. Its night first screen is only the scene and the lights, and each light scrolls down the page rather than opening an exhibit in place.

**Reading and skimming (visible words in `main` at 390 wide):**

| Version | Visible words | Page height |
|---|---|---|
| v5 | 233 | 3,765px |
| kite v6 | 532 | 5,955px |
| wren | 1,127 | 11,148px |
| juno | 1,176 | 11,014px |

- Body text is 17px in all three, and the smallest text is 13–14px.
- Kite keeps v5's lightness. Juno and wren are both about 18 phone screens of scrolling.

**Contact form:**
- All three are clearly forms, with visible labels and bordered, filled fields.
- Field text is 17–19px, which stops iOS zooming in.
- Fields use the right types (`email`, `required`) and `autocomplete=name/email`.
- Each points `action` at its own thanks page.

**Keyboard and reduced motion:**
- **Keyboard:** every stop I tabbed to had a visible ring, and wren's wall uses a single tab stop (two `tabIndex=0` among 496 tiles). There is one keyboard bug: in juno, pressing Enter on the sun slider sends focus to `BODY`. Its text switch keeps focus correctly. In kite and wren, Enter moves focus to the "Side projects" region.
- **Reduced motion:** all three had 0 running animations and no hidden content, and the switch to night happened within 150ms.
- **Scrolling from the lake:** the full-width ripple button in kite and wren uses `touch-action:pan-y`, so a swipe that starts on the lake still scrolls (scrollY 438 and 420).

## His ten points

1. **Arabic name.** All three removed it: no toggle and no moon line on any first screen. v5 still shows it. None misses.
2. **Lake.** All three now use a sharp photograph.
   - Best on a phone: **kite v6**, with a clean crop and no text over it.
   - **wren** is the most distinctive, with the towers rising into the page, but its tagline overlaps the photo at 360 wide.
   - **juno** loses the water at 360×640.
3. **Scale (about 590 pages).**
   - Best: **juno**. Seven groups with counts ("Blog 183"); tapping a group brings up its real capture.
   - Misses: **kite v6**. "About 590" as a stack of sheets doesn't read as 590 in two seconds.
   - **wren**'s wall is impressive, but the tiles are 20×15px.
4. **No plus/minus accordion.**
   - Best: **juno**. Pen-underlined phrases open handwritten-headed notes under the paragraph ("what we say", "try, then talk").
   - Misses: **wren**. Each phrase ends in "+", which turns into "×" when open (`wren-note.png`). That is the plus/minus signal he called lazy.
   - **kite v6** ends almost every section with the same pen-icon link row, so it reads like a list of identical disclosure rows.
5. **Voice and results.**
   - Best for skimming: **wren**'s "In short": five results, each with a pen underline and one line.
   - **kite v6** has a 0.6 / 2.4 / 5.1 chart and "6.0s → 2.7s", which is the quickest read.
   - **juno**'s handwritten figures work but sit deeper in the page.
6. **Demo Center.**
   - Best on a phone: **wren**. Captures taken at phone size are readable, and a tap anywhere on the frame advances.
   - **kite**'s whiteboard is honest, and every element in it works.
   - Misses partly: **juno**. Only the circled button works, and the other buttons drawn in the capture are inert.
7. **Type and form.** All forms are clearly forms. Best: **wren**'s letter with a stamp and ruled message lines. None misses.
8. **Night side.**
   - Best: **wren**. Each light swaps the exhibit in place, every exhibit has a working sketch, and all of it fits at 360×640.
   - **kite v6** is close, and has the best dictation tap.
   - Misses: **juno**. Lights are anchor links into a long scroll, the flow boxes are inert, and the exhibits are not in the first night screen.
9. **How I got here.** All three keep it small.
   - Best: **juno**: one sentence with three pen phrases.
   - **wren** repeats the "+" markers.
   - **kite** has a single pen link.
10. **Leadership and go-to-market.** All three now open with it.
    - Best on a phone: **juno**. "Three calls on how Squirro sells", with zoomed, marked-up captures readable at 390 wide ("which one?", "one ask").
    - **wren** is equivalent.
    - **kite v6** is the quickest to skim, but the section is all text, with no visual proof of the decisions.

## Fact and risk check
This is outside my lens, so I only list what I saw while tapping:
- **juno writes on his employer's old pages.** The scrawls "says who?" on Squirro's December 2024 hero and "which one?" on the 2024 buttons, plus the line "Four doors is a way of not deciding", criticise the earlier site. Dawood must confirm them.
- **juno shows a number that isn't a fact.** After a drag, the slider displays a count like "408 of about 590 pages in the new design". That figure is not a fact and could be screenshotted as one.
- **wren shows customer logos.** Its Before/After captures show customer logos, including "Bank of England" and "helvetia" (`scroll-wren-01.png`).
- **kite v6 shows a person's name.** The whiteboard demo shows the name "Lea Vogel", from the public demo's sample data. Confirm it can be shown.
- **juno's contact text reads as job-hunting:** "If you are hiring for marketing, growth or go-to-market…".
- **wren has a missing space.** It renders "…by others.Visit musubirestaurant.com". Astro dropped the space after `{s.line}` in `src/lab/r8/wren/night/Thing.astro:94`.

## The one to take forward
**kite v6.** It is the only version where nothing I pressed was dead and nothing lacked a visible result. It also keeps v5's lightness. Fixes:
1. **Replace the "About 590" sheet stack with juno's grouped map** (7 groups with counts; a tap brings that group's capture into view). Check: at 390×664, a visitor can name the total and the biggest section without scrolling.
2. **Add visual proof to "What should a buyer do next?"** Take juno's or wren's zoomed, pen-circled before/after captures, using juno's filled chip for the selected state. Check: the circled button is readable at 390 wide without zooming.
3. **Stop ending every section with the same pen-icon link row.** Move some notes inline into sentences, as juno does. Never use "+" or "×". Check: no two adjacent sections end with the same pattern.
4. **Fix the running exhibit's week ticks.** Take wren's adapting plan sketch ("Miss this week" / "Run further than planned"), or remove the "Week 1 … Week 28" scrubber look. Check: tapping that area either changes something or it no longer looks like a control.
5. **Hold the budget:** no more than about 700 visible words on the day side, and every night exhibit still fits at 360×640, as it does now.

Grafts: from wren, the night sketches (server "Write at 53 tokens a second", running plan) and the letter-with-stamp form detail. From juno, the "Lower the sun / for my side projects" label next to the sun, which is the clearest way to make the gesture visible.

## Would Dawood open it on his phone and feel it is his? almost