# wren, round 8

Route: `/lab/r8/wren/v1/` (thanks page at `/lab/r8/wren/v1/thanks/`).

## The idea in four sentences

The first screen stays: ink portrait, blue pen name, exact title, a real lake, and the sun you lower to reach the night side. Below it, one rule decides every mark on the page: **by day he marks things in blue pen, by night things are lit by lamps.** The pen is how he approves work, so every interactive thing on the day side is a pen mark on something real (an archived capture, a line of his own writing, a wall of his pages). After sunset the same gestures are lamps on the far shore, and each lamp opens something he built for himself that you can try.

## Plan (written before building)

### Tokens

Six colours, each with one job:

| Name | Hex | Job |
|---|---|---|
| Paper | `#ffffff` | The page by day. White, lots of it. |
| Ink | `#10263b` | Text. Taken from the darkest wash in the portrait. |
| Pen | `#1a4fc4` | His signature, and every mark or control on the day side. Nothing else is blue. |
| Wash | `#e9f1fa` | Field fills and quiet bands. Lake water thinned out. |
| Night | `#07182f` | The page after sunset. |
| Lamp | `#ffd58a` | Every mark or control on the night side. Nothing else is amber. |

Two supporting greys are derived, not new colours: `#52677a` (ink at 70% on paper, small print) and `#b9cde2` (night small print).

Type, self-hosted from Fontshare (ITF Free Font Licence):

- **Excon** (variable, 100–900) for headings, navigation and controls. A wide geometric face with a single-storey a. It keeps the technical character Dawood chose himself in Audiowide and Syne, but it is calm enough to sit beside a signature.
- **Gambetta** (variable roman and italic, 300–700) for everything you read. A bookish serif, so the body reads like a letter he wrote. The italic in pen blue is the voice of his margin notes. No handwriting font: the only handwriting on the page is the signature and the drawn strokes.
- Scale (phone → desktop): body 17 → 20px / 1.58; note 16 → 17px italic; section title 34 → 62px Excon 480 at 1.04; small print 14 → 15px. Nothing under 13px (13px is used only for two labels inside the night demos).

Spacing: an 8px step. Section breath `clamp(5.5rem, 11vw, 10rem)`. Reading measure 34rem. Page width 74rem. Gutter `clamp(1.25rem, 5vw, 5rem)`.

Layout: a manuscript. Text sits in a left column and the right third is a real margin, where pen notes, small figures and captions land. Full-width "plates" (the lake, the wall of pages, the demo) break the column on purpose. Left aligned everywhere except the first screen, which keeps the composition he liked.

### Wireframes

First screen (kept from kite v5, minus the Arabic toggle, with a new photo):

```
phone 390                         desktop 1440
┌──────────────────────┐          ┌────────────────────────────────────────────┐
│ + Switzerland  nav   │          │ + Switzerland             Work Thoughts .. │
│      [portrait]      │          │   Dawood Kamar (pen)        [portrait]     │
│   Dawood Kamar (pen) │          │   Website & Product-Led                    │
│   title              │          │   Growth Lead at Squirro                   │
│   one line           │          │   one line                                 │
│ ~~~~ lake, sun ~~~~~ │          │ ~~~~~~~~~~~~~ lake, sun ~~~~~~~~~~~~~~~~~~~│
│ pause      projects  │          │ pause water                  Side projects │
└──────────────────────┘          └────────────────────────────────────────────┘
```

Go-to-market (new, first section, equal weight with the build):

```
phone                              desktop
┌──────────────────────┐          ┌──────────────────────────┬─────────────────┐
│ How Squirro goes to  │          │ How Squirro goes         │ many hats:      │
│ market               │          │ to market                │ marketing, sales│
│ lead paragraph       │          │ lead paragraph           │ enablement,     │
│ ┌─ two sheets ─────┐ │          │                          │ product         │
│ │ after (on top)   │ │          ├──────────────────────────┴─────────────────┤
│ │ pen circles it   │ │          │ ┌ before ┐┌ after ┐   One goal.            │
│ └──────────────────┘ │          │ │ sheets, stacked │   why, in two lines    │
│ One goal. why        │          │ └─────────────────┘   [Before] [After]     │
│ [Before] [After]     │          │ (x3, sheet side alternates)                │
│ (x3)                 │          │ result line with a pen-drawn chart         │
└──────────────────────┘          └────────────────────────────────────────────┘
```

Demo Center:

```
┌──────────────────────┐          ┌─────────────────────┬──────────────────────┐
│ Try it before you    │          │ Try it before you   │ ┌ real capture ────┐ │
│ talk to sales        │          │ talk to sales       │ │ lamp ring + note │ │
│ ┌ real capture ────┐ │          │ what it is, why     │ │ step 2 of 4      │ │
│ │ step note, Next  │ │          │ 19 demos, 1 system  │ └──────────────────┘ │
│ └──────────────────┘ │          │ seller skill        │ Back   Next          │
│ 19 small demos: ship │          ├─────────────────────┴──────────────────────┤
│ one fix, all change  │          │ 19 small demo tiles   [Ship one fix]       │
└──────────────────────┘          └────────────────────────────────────────────┘
```

The web build (scale):

```
┌──────────────────────┐          ┌────────────────────────────────────────────┐
│ Then I build it.     │          │ Then I build it.            caption in the │
│ ▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪ │          │ ▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪  margin: what │
│ ▪▪▪ every tile is a ▪│          │ ▪▪▪ real page captures ▪▪▪▪▪▪  a tile is   │
│ ▪▪▪ real page ▪▪▪▪▪▪ │          │ ▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪              │
│ Blog · Podcast · ... │          │ section names (press one: the rest fade)   │
│ tile → title + link  │          │ pressed tile → larger capture, title, link │
└──────────────────────┘          └────────────────────────────────────────────┘
```

How I work (the questions, without an accordion):

```
┌──────────────────────┐          ┌──────────────────────────┬─────────────────┐
│ I manage agents the  │          │ I manage agents the way  │                 │
│ way I'd manage a team│          │ I would manage a team.   │                 │
│ Para with phrases    │          │ Para with phrases        │ ╭ pen line to   │
│ underlined in pen.   │          │ underlined in pen. ──────┼─╯ note in italic│
│ ┆ note opens here,   │          │ Next para ...            │   pen blue      │
│ ┆ under its sentence │          │                          │                 │
└──────────────────────┘          └──────────────────────────┴─────────────────┘
```

Then: "In short" (five results as rows, each with a small pen-drawn figure, no boxes), "How I got here" (one quiet sentence that opens four small photographs), Thoughts (two drafts), the turn to night, and the letter.

Contact: a letter, not a form block. "Dear Dawood," then a large message field, then "Signed," with the name field on a signature line and the reply address under it. Fields are filled with Wash and have a full 1.5px Ink boundary.

Night first screen:

```
┌──────────────────────┐          ┌────────────────────────────────────────────┐
│ nav                  │          │ nav                                        │
│ Title (Excon light)  │          │ Title             ┌ the thing itself ────┐ │
│ two lines            │          │ two lines         │ a demo you can press │ │
│ ┌ demo you can try ┐ │          │ small print       └──────────────────────┘ │
│ └──────────────────┘ │          │                                            │
│ •   •   •   •   •   •│          │  •      •      •      •      •      •      │
│ ~~~ night lake ~~~~~ │          │ ~~~~~~~~~~~~ night lake ~~~~~~~~~~~~~~~~~~~│
└──────────────────────┘          └────────────────────────────────────────────┘
```

### Defaults I am avoiding, and what replaces each

- Centred hero over a gradient → the lake is a photograph and the only gradient is the sunset itself.
- Card grids of three → the three go-to-market decisions are pairs of real captures stacked like sheets of paper.
- Plus/minus accordion → phrases underlined in pen; pressing one draws a line into the margin and the note appears there.
- Pill tags → section names are plain words with a pen underline when pressed.
- Generic contact form → a letter with a signature line.
- Stat boxes → five sentences, each with a small figure drawn in pen strokes.
- Timeline with dots → "How I got here" is one sentence and four photographs.
- Inter, Poppins, Switzer, Audiowide → Excon and Gambetta.
- All-caps eyebrows, "01 / 02" numbers, middle-dot meta strings, "→" on buttons, a fade-and-slide on every section → none. The only scroll-triggered motion is the pen drawing a mark once, when its sheet first comes into view.

### Review of the plan against the brief (before building)

- First draft had "I'm the web team" as the first section. Dawood's point 10 arrived while I was planning: the day side must read as a marketing, growth and go-to-market lead who also builds. Changed: go-to-market is now the first and largest section, the line under his name leads with it, and the build sections are framed as how he executes ("Then I build it").
- First draft had the three decisions as three columns. That is the card grid of three. Changed to stacked sheets, one decision per row, alternating sides.
- First draft put a conversion chart at the top of the go-to-market section. He called the metric "overkill" as a hero. Changed: it is the last line of that section, at text size.
- The essay's margin notes are close to r6 juno v2, which he liked. What makes this one belong here is that the reveal is drawn in his pen and lands in a real margin.


## What was built (v1)

Route: `/lab/r8/wren/v1/` and `/lab/r8/wren/v1/thanks/`. Night side: `?view=night`, one exhibit: `?project=run|server|mac|platform|phone|sites`.

Changes to the plan while building:

- The plan had the page wall beside a fixed preview panel. On screen the tiles were too small to read as "a lot of pages". The wall now runs the full width and a pressed page lifts out of it, right where it sits.
- The Demo Center taste was planned from desktop captures only. At phone width the real coach mark was unreadable, so the replay uses a second set of captures taken from the real demo at phone size.
- A "Neo pages light up" control on the wall was dropped. I can't tell from outside which pages have the new look, and marking tiles would have been a guess. The relaunch is told in words in a margin note.
- No v2. I did not find a second idea that was really different and as strong.

## One line per point (lab/r7/kite/BRIEF-v6.md)

1. **Arabic name.** Removed: no toggle, no reflection, no moon line.
2. **Lake photo.** Replaced the phone clip with a 3648×2736 photograph across the lake from Utoquai: Fraumünster, St. Peter and the Grossmünster towers on the skyline, sharp at 2560px. The towers rise out of the page instead of being cut by a box. Only the water moves. Boats, buoys and the far shore stay as sharp as the photo. Before and after at 100%: `screens/lake-before-after-100pct.jpg`. The page never says where he lives.
3. **Scale.** A wall of real page captures of squirro.com, one tile per page. Section words dim everything else. Press a tile and that page lifts out with a link to the live page. Arrow keys move through it. Nothing on it is inert.
4. **Accordion.** Gone. A phrase underlined in pen is a button, and pressing it writes a note in the margin (below the paragraph on a phone). Real buttons with `aria-expanded` and `aria-controls`. Without JavaScript every note is simply there.
5. **Voice and results.** "How I work with AI" is seven short statements: the spec, the gates, autonomy earned one job at a time, the limits said out loud, "I approve what ships". The evidence sits in the margin notes. "In short" lists the five results once, in the heading face with a pen underline, not as a hero.
6. **Demo Center.** Its own section: what it is, why (buyers try before they talk to sales, more qualified leads, no number), a seven-step replay made from captures of the real demo with the pen circling the real button to press, "one system under 19 demos" with a Ship one fix button, the seller skill, and links to the real thing.
7. **Type and form.** Switzer and Audiowide are out. Excon (headings, controls) and Gambetta (reading text, with its italic in pen blue as the margin-note voice), both self-hosted. The contact form is a letter: "Dear Dawood," on a sheet with a stamp, ruled message field, filled and bordered fields, exact Netlify contract.
8. **Night side.** Order: running app, home server and local model, Mac tools, platform, French phone agent, freelance sites. No dates on the freelance sites. AI agents and automations for Musubi and SCG/Sky Group are in the freelance stop and in a note below. Every exhibit has a control that visibly does something, each labelled as a sketch, replay or demo. Dictation is press and hold, and the words appear.
9. **How I got here.** One quiet sentence. Four phrases open notes, three with a door to the r3 rooms. Mechanic mainly 2018 to 2020, software mainly 2020 to 2024.
10. **Go-to-market leader who also builds.** The line under his name is "I help decide how Squirro goes to market. Then I build it." The first and largest section is "How Squirro goes to market": the marketing team, strategy, messaging, campaigns and product-led growth, the many hats across sales, sales enablement and product, then three decisions shown as before-and-after captures marked up in pen (one ask; proof first, then ask for less; let them try it), then the result. The web build comes third and opens "Then I build it". The word "startup" is not used.

## Credits

- **Lake photograph:** "Käferberg - Zürichsee - Utoquai Zürich 2012-03-26 15-48-46 (P7000).JPG" by Roland zh, Wikimedia Commons, CC BY-SA 3.0. Credited in the page footer with links to the source and the licence. The crops and the night grade are adaptations and carry the same licence.
- **Type:** Excon and Gambetta by the Indian Type Foundry, from Fontshare, under the ITF Free Font Licence (free for personal and commercial use). Self-hosted woff2 in `public/lab/r8/wren/fonts/`.
- **Squirro screens:** captured from the public site in December 2026 (`tools/capture-site.mjs`, `capture-retry.mjs`, `capture-tour.mjs`, `capture-center.mjs`). The before-and-after sheets are the archived captures in `lab/r3/research/squirro-wayback/`.
- **Portrait and freelance captures:** reused from earlier rounds, unchanged.

## Checks run

`node lab/r8/wren/tools/verify.mjs [widths|short|use|keys|reduce|nojs|copy]`. Every group passed on its last run. One earlier full run lost the page in the middle of the touch group (the document had no state at all, which looks like the shared dev server reloading). The same group passed when run again, twice.

- Widths 360, 375, 390, 768, 1024, 1440, 1920, day and night: no horizontal overflow, no console errors, no text under 13px, phone body text 16px or more.
- First screen fits at 390×664, 375×667, 360×640, 390×844, 1280×720 and 1440×900, day, night and three exhibits.
- Every control pressed by touch (390) and by mouse (1440): sheets, demo replay, ship one fix, wall tile, next, filter, close, notes, open every note, form contract, bottom link to night, switch back to day (returns to the place left), six lights, every button in every exhibit.
- Keyboard: full tab order with a visible focus ring on each stop, day and night. Arrow keys and Escape on the wall. Enter on the sun, a light and hold-to-dictate with Space.
- Reduced motion: nothing hidden, every pen mark drawn, no animation running, water paused.
- No JavaScript: every section and every note visible, no dead controls.
- Copy: no em dashes and none of the banned words, exact title present.

## Known gaps

- Chromium only. I could not run Safari here. The water mask uses `mask-image` with the `-webkit-` form as well, and should be looked at once on an iPhone.
- The wall shows the 496 pages in the public sitemap. The brief's figure is "about 590 live pages", so the caption says the tiles are from the sitemap and the whole site is about 590. The page never prints 496.
- Captures of squirro.com show what the public site shows, including customer logos and a model name in the product's own model picker. No customer is named in the page's own text, and page titles are not printed for that reason.
- The lifted page on the wall shows a section and a number ("Blog, page 35"), not the page's title, for the same reason.
- The Thoughts links go to the r3 reading pages. This version has no reading page of its own.
- The demo replay is seven still captures, not the live app. It says so under the frame.
- The Open Graph image is the old shared one (`/lab/c/img/og.jpg`).
