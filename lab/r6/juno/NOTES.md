# juno, round 6

## Plan (written before any code)

One rule for all three: the page is mostly white, and each version gets exactly one bold thing. The conversion figure appears once per page, as one line among several results.

### v1 simple: the ink portrait, and nothing competing with it

- **Colours:** white `#FFFFFF`; graphite `#1B1F26` (the darkest tone in the ink portrait); wash grey `#5C636E` (its mid tone, AA on white); hairline `#E3E6EA`; lake blue `#1B5A9C` for links and focus only.
- **Type:** Unbounded at weight 290 for the name and section headings. It is the grown-up relative of his own Audiowide: wide, rounded, technical, but light enough to be quiet. Geologica at a light weight for everything else. It shares Unbounded's open, round shapes, so the page reads as one voice. (The plan said Atkinson Hyperlegible Next. Its slashed zero cannot be switched off, and on a page full of figures like 590, 0.6% and 6.0s it looked like a terminal. Changed after seeing it on a phone.)
- **Layout:** a centred hero (portrait, name, title), then one left-aligned reading column about 640px wide. No grid, no cards.

```
phone                      desktop
[time]      [3 links]      [time]                         [3 links]
   ( ink portrait )                  ( ink portrait )
   Dawood Kamar                D a w o o d   K a m a r
   title                              title
   lede                    |      lede (640px column)      |
   Delivered (6 rows)      |      Delivered                |
   How I work              |      How I work               |
   Writing                 |      Writing                  |
   Before the web (1 par)  |      Before the web           |
   Write to me             |      Write to me              |
```

- **Bold thing:** the portrait. **Quiet craft:** the name's stroke weight settles on load like ink soaking in; the local time in Switzerland ticks in the corner.

### v2 blank: one paragraph that opens where you're curious

- **Colours:** white `#FFFFFF`; carbon `#1D1D1F`; grey `#56565A` for opened detail; rule `#E5E5E5`; review green `#19703E` with tint `#DDF2E1` (the colour of an added line in a code review, because he approves what ships).
- **Type:** Literata only, large for the paragraph, small for everything else. One family, a face made for reading on screens.
- **Layout:** no past anywhere. A three-sentence paragraph about now. Nine phrases open in place and add their detail to the sentence (StretchText). Writing and the form follow in the same column.

```
phone                      desktop
Dawood Kamar   CV  Write   Dawood Kamar                    CV   Write to me
[small photo] title
I'm Dawood Kamar. I        I'm Dawood Kamar. I run squirro.com+,     [photo by
run squirro.com+, ...      direct AI agents+ ... approve what        the lake]
[Open all nine]            ships+. ...
Writing                    [Open all nine]
Write to me                Writing / Write to me
```

- **Bold thing:** the paragraph. Opened text arrives word by word on a green tint that fades, like a proposed change being accepted.

### v3 free: the page gives a tour of itself

- **Colours:** white `#FFFFFF`; deep water `#0E2740` (text and the caption); lake blue `#1B5A9C` (links and the lens ring); mist `#55657A` (secondary); glint `#EEF4FA` (field fill); line `#D9E2EC`.
- **Type:** Funnel Display for the headline and headings, Funnel Sans for text. One family in two cuts, plain and a little wide, made for product interfaces. It suits a page that behaves like a product demo.
- **Layout:** a left-aligned sentence about what he builds, one button, and the photograph of him by the lake. Below: two real captures of the Squirro site with a short list beside each, the other results as sentences, how he works, writing and the form.

```
phone                      desktop
Dawood Kamar  [3 links]    Dawood Kamar                        [3 links]
title                      title
I build the part of        I build the part of        [ him by the lake ]
Squirro that buyers try    Squirro that buyers try
before they talk to sales. before they talk to sales.
[Start the tour]           [Start the tour]  Seven stops, about a minute.
[him by the lake]
[capture, numbered dots]   [capture, numbered dots] | what changed, 2 3 4
what changed, 2 3 4        [capture, dot 5]         | the Demo Center
...                        results / how / writing / form
```

- **Bold thing:** the tour. He built guided tours of Squirro's product and moved 19 demos onto one shared tour system, so his own page runs one. Pressing the button sends a lens from the button across the page. The rest fades to white, the capture enlarges around the detail he changed, and a caption says what he did there in one or two sentences. Seven stops, and the last one hands the cursor to the form. Without it the page is a plain, complete read.

### Check against the brief, and what I changed

- First draft of v1 had the name left and the portrait right. That is r3's hero. Changed to a centred hero with a narrow reading column.
- First draft of v1 also had a lake strip. Removed: v1 is stronger with one image.
- v2's first draft was a sticky sidebar with content on the right, the standard developer-portfolio layout. Replaced with one column.
- v3's results were a table of before and after figures. That is a spec sheet. Replaced with two real captures and sentences.
- v3's button was first a solid blue block, which read as a software landing page. It is now the lens at rest: white with the same blue ring, so the tour visibly starts from it.
- No version uses a counter, a dock, numbered sections, capital-letter eyebrows, monospace labels, or arrows on buttons. The tour's lens frames his photograph on the first stop and never alters it; his portrait is never animated.

## What happened to the lake version

My first v3 put his name in Audiowide on the waterline of his own lake video, with a live reflection in the water that ripples when touched. I built it fully. Then I saw in `src/lab/versions.ts` that iris had registered the same idea as its v3 (I looked only at the public archive captures, not at iris's code), and kite's v3 is also on the lake. Three near-identical free versions would have wasted the lane, so I kept mine as an unregistered study at `/lab/r6/juno/lake/` and built the tour instead. The study works and passes the same checks. It is there if the lake idea wins and a second take on it is useful.

## The idea behind each version

**v1, simple.** The ink portrait he liked, centred, with his name set light and wide underneath, and then one quiet column you read top to bottom. Results are sentences with the figure in bold and the date in the margin. Two small craft moments: the name gains a little weight as it loads, like ink soaking into paper, and the corner shows the current time in Switzerland.

**v2, blank.** No past at all, and almost no layout either. Three sentences in one serif say who he is, how he works and what he has measured. Nine phrases are underlined. Tap one and its detail and date are written into the sentence on a green tint that fades, the way a proposed change looks when it is accepted. That is his own job: the AI proposes, he approves. "Open all nine" turns the paragraph into the full account.

**v3, free.** The page gives a guided tour of itself, because guided tours are what he builds. It shows the work on real captures instead of describing it, and it ends by handing the visitor to the form.

## What I took from earlier versions

- From r3: the ink portrait, and the confidence to leave most of the page white.
- From the original: the lake and the photograph of him beside it (v2, v3 and the lake study), and his taste for a wide, rounded display face. Unbounded in v1 is a quieter relative of his Audiowide.
- From rounds 4 and 5: real captures of the Squirro site are more convincing than any drawn stand-in, so v3 uses two of them and builds its interaction on top.
- From the list of habits to avoid: the conversion figure is one sentence among several in every version, never the hero. No counters, docks, tickets, numbered sections, capital-letter labels or arrows on buttons. The only numbers on v3's captures mark real tour stops in order.

## Checks run

- No horizontal overflow at 360, 390, 768, 1024, 1440 and 1920 on all three pages and their thanks pages. No console errors.
- Smallest text is 13px (the Draft label and the stop numbers). Phone body text is 16px or larger.
- Contrast computed for every text and field colour: all text passes AA, field edges are at or above 3:1.
- Every page tabbed through from top to bottom with a visible focus ring on each stop. v2's phrases open with Enter and Space. v3's tour runs with the arrow keys and Escape, returns focus to where it started, and the last stop puts focus in the name field.
- With reduced motion: v1's name is simply there, v2's detail appears at once, v3's lens jumps from stop to stop with no zoom animation. Nothing is hidden.
- With scripts off: v1 drops the clock and keeps "Switzerland", v2 shows every detail opened, v3 hides the tour and reads as a plain page.
- Looked at each on a 390 by 844 touch screen and at 1440, in motion, and beside `/` and `/lab/r3/`.

## What I would still change

- v1 shares its portrait with iris v1 and kite v1. Mine is the centred, most reduced of the three. If two feel too close, v1 could lose the portrait from the first screen and lead with the name alone.
- v3 on a phone: the captures are 350px wide, so the tour has to enlarge them up to three times to make a button readable. It works, but purpose-made phone crops of the two captures would be sharper.
- v3's stop positions are percentages measured on today's captures. If the captures are replaced, the five regions need measuring again.
- The two posts are drafts. They link to the reader in development and are plain titles with a Draft label in a production build, as the brief asks. With one published post the Writing blocks still look right. With zero they would need an empty line.
- The CV and "All thoughts" links point at the r3 routes (`/lab/r3/cv/`, `/lab/r3/thoughts/`), since those pages exist and are not mine to copy.
- v2's lake photograph is small on desktop on purpose. If he wants more of himself on the blank version, it can grow without touching the paragraph.

## Small things to find

- The footer of each page says which version of the site it is and links to the archive.
- v1's corner clock keeps Swiss time.
- v2 says something at the end if all nine phrases are opened by hand.
- The browser console has one line for whoever opens it.

## Files

- Pages: `src/pages/lab/r6/juno/{v1,v2,v3,lake}/`
- Styles and scripts: `src/lab/r6/juno/`
- Fonts and the water clip: `public/lab/r6/juno/`
- First screens: `lab/r6/juno/screens/`
