# juno, round 8: "The pen keeps going"

Route: `/lab/r8/juno/v1/` (thanks page: `/lab/r8/juno/v1/thanks/`)

This file was started before any page code. Part 1 is the plan. Part 2 (answers to Dawood's ten points, checks, credits, gaps) is filled in at the end.

## Part 1. Plan, written before building

### The idea in one sentence

The blue pen that signs his name does not stop at the first screen. It marks up real pages to show a decision, underlines the phrases that open, writes the figures in the margin and addresses the letter at the bottom. It is the only decoration on the page and the only reveal mechanism.

Why this and not something else: a strategist's working tool is a printout and a pen. Circling the two competing buttons on a real 2024 capture says "I decided this" faster than a paragraph. It also answers point 4 (a reveal that belongs to this site) and point 7 (one hand drew every section) with the thing he already liked.

### Who the page is for and what it has to do

A hiring lead for a marketing, growth or go-to-market role, reading on a phone. In the first screen they must learn: he decides how a product is positioned and sold, and he can also build it. The web build is the evidence, not the headline (point 10).

### Token plan

Colour (six named values)

| Name | Hex | Used for |
|---|---|---|
| Paper | `#ffffff` | Day ground |
| Ink | `#10202f` | Day text, the portrait's own tone |
| Pen | `#1c4fc4` | The signature, every pen mark, links, the things you can press |
| Lake | `#e4eef8` | Fills: form fields, the map's resting marks, quiet panels |
| Sun | `#f2a93b` | The sun, and at night the shore lights (`#ffd89a` when lit) |
| Night | `#071a33` | Night ground, with night text `#eaf1fa` |

Two helper greys come from these: day muted `#50627a`, night muted `#a9bfd6`. No pink. No gradient used as decoration. The only gradient is the sky of the photograph.

Type (three roles, self-hosted, all SIL Open Font Licence)

| Role | Face | Where |
|---|---|---|
| Voice | **Newsreader** (variable, optical size) weight 380 to 420 | Section headings and the statement lines in "How I work". A reading serif with ink-trap warmth. It sits next to pen handwriting the way a printed page sits next to a note on it. |
| Body and controls | **Instrument Sans** (variable) 400 to 600 | Paragraphs, labels, buttons, the form |
| The pen | **Mynerve** | Only what the pen writes: margin figures, the marks on captures, the letter's salutation. Never under 20px, never more than a few words. |

No Switzer, no Audiowide, no Inter, no Poppins. No italic accent word in a heading, no all-caps labels, no monospace.

Scale: display 2.25rem to 3.75rem, section heading 1.875rem to 2.75rem, statement 1.375rem to 1.75rem, body 1.0625rem to 1.125rem (phone body 17px), small 0.9375rem (15px, the floor is 13px). Tracking 0 to −0.01em. Body line height 1.55, serif 1.2 to 1.3.

Space: 8px base. Section gap 5rem phone, 8rem desktop. Text measure 34rem. Page width 72rem. Gutter 1.25rem phone, 2.5rem desktop. Everything below the first screen is left aligned. Corners: 4px on captures and fields (paper, not app cards). No drop shadows except one soft one under captures so they read as prints lying on the page.

### The pen's vocabulary (the system every section draws from)

1. Underline: a hand-drawn line under a phrase means "this opens". It is always a real button.
2. Margin note: what opens. A short handwritten figure plus one or two typeset sentences. Desktop: it writes itself in the right margin level with its line, joined by a pen stroke. Phone: it unfolds under the paragraph inside a pen bracket.
3. Circle, strike and arrow: drawn on real captures to show what changed.
4. Tick: drawn when something is done (a demo fixed, a message sent).

Pen marks draw once, in about half a second, when first seen or when pressed. With reduced motion they are simply there.

### Sections, in order, with wireframes

Day side.

**1. First screen.** Portrait, name in pen, exact title, one line that leads with go-to-market, the lake with the sun.

```
PHONE 390                         DESKTOP 1440
┌──────────────────────────┐      ┌────────────────────────────────────────────┐
│ + Switzerland  Work Writing Contact CV │ + Switzerland      Work  Demos  Writing  Contact  CV │
│        ┌────────┐        │      │                                  ┌─────────┐ │
│        │portrait│        │      │  Dawood Kamar  (pen, large)      │ portrait│ │
│        └────────┘        │      │  Website & Product-Led Growth    │         │ │
│   Dawood Kamar (pen)     │      │  Lead at Squirro                 │         │ │
│ Website & Product-Led    │      │  I help decide how Squirro goes  └─────────┘ │
│ Growth Lead at Squirro   │      │  to market ... Then I build it.              │
│ I help decide how ...    │      │▒▒▒▒▒▒▒▒▒▒▒▒▒ sky ▒▒▒▒▒▒▒ ☼ ▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒│
│▒▒▒▒▒▒▒ ☼ ▒▒▒▒▒ sky ▒▒▒▒▒│      │▓▓▓▓▓▓▓▓▓▓▓ shore, real photo ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓│
│▓▓▓▓ shore ▓▓▓▓▓▓▓▓▓▓▓▓▓▓│      │≈≈≈≈≈ water ≈≈≈≈≈≈≈   [Lower the sun: side projects]│
│≈≈ [Lower the sun] ≈≈≈≈≈≈│      └────────────────────────────────────────────┘
└──────────────────────────┘
```

The sun is a slider. Drag it down (or use the button, or the arrow keys) and the photograph turns through gold to night, the shore lights come on, and the page becomes the night side.

**2. How Squirro goes to market** (new, point 10; the heaviest day section). A lead paragraph in his voice with the four hats as pen phrases (marketing, sales, sales enablement, product), then three decisions. Each decision is a real archived capture that the pen marks up, with a Before / After switch.

```
PHONE                             DESKTOP
┌──────────────────────────┐      ┌────────────────────────────────────────────┐
│ Three calls on how       │      │ Three calls on how Squirro sells            │
│ Squirro sells            │      │ lead paragraph ............   │ margin note │
│ lead, hats underlined    │      │                                             │
│ ⎡ margin note opens here │      │ One goal instead of four      ┌───────────┐ │
│                          │      │ what the site asked, what I   │ capture   │ │
│ One goal instead of four │      │ changed, why                  │ ◯ ◯ pen   │ │
│ ┌──────────────────────┐ │      │ [Before] [After]              └───────────┘ │
│ │ capture, zoomed to   │ │      │                                             │
│ │ the buttons  ◯ ◯     │ │      │ Proof instead of claims       (same pattern) │
│ └──────────────────────┘ │      │ Try it first, then talk       (same pattern) │
│ [Before] [After]         │      │                                             │
│ text                     │      │ What it added up to: 0.6% → 5.1% (pen)       │
│ (x3)                     │      │ + answer engines, Neo launch strategy        │
└──────────────────────────┘      └────────────────────────────────────────────┘
```

**3. The Demo Center** (point 6). What it is, why it matters, a faithful taste, the link to the real one.

```
┌──────────────────────────┐      ┌────────────────────────────────────────────┐
│ Buyers try the product   │      │ heading + two short paragraphs │            │
│ before they talk to sales│      │ ┌────────────────────────────────────────┐ │
│ ┌──────────────────────┐ │      │ │ real demo frame; the real Next button  │ │
│ │ real frame, zoomed   │ │      │ │ in the capture is the hotspot          │ │
│ │ to the step          │ │      │ └────────────────────────────────────────┘ │
│ └──────────────────────┘ │      │ step text (readable)      [Back] [Next]     │
│ step text  [Back][Next]  │      │ 19 demos, one tour system: [Ship one fix]   │
│ ▫▫▫▫▫▫▫▫▫▫ 19 [Ship fix] │      │ ▫▫▫▫▫▫▫▫▫▫▫▫▫▫▫▫▫▫▫  ✓ spreads              │
│ seller skill, in words   │      │ seller skill in words · Open the real one   │
└──────────────────────────┘      └────────────────────────────────────────────┘
```

**4. About 590 live pages** (point 3). One mark per page, grouped as the real site is grouped (counted from the public sitemap). Every group is a button that shows a real capture from that part of the site. A slider spreads the relaunch across the map.

```
┌──────────────────────────┐      ┌────────────────────────────────────────────┐
│ About 590 live pages     │      │ About 590 live pages                        │
│ ▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪ │      │ ▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪   ┌─────────────┐ │
│ ▪▪▪ Blog 183 ▪▪▪▪▪▪▪▪▪▪ │      │ ▪▪ Blog 183 ▪▪▪▪▪▪▪▪▪▪▪▪▪   │ real capture│ │
│ ▪▪ Podcast 77 ▪▪▪▪▪▪▪▪▪ │      │ ▪▪ Podcast 77 ▪▪ News 74    │ of the group│ │
│ ... (7 groups)           │      │ ...                         └─────────────┘ │
│ ┌──────────────────────┐ │      │                             183 posts. ...  │
│ │ capture of the group │ │      │ Relaunch ├──●────────────────┤ every page  │
│ └──────────────────────┘ │      │          first pages          by 2027      │
│ Relaunch ├─●──────────┤  │      └────────────────────────────────────────────┘
└──────────────────────────┘
```

**5. How I work with AI agents** (points 4 and 5). Short declarative lines in the serif. Five pen-underlined phrases open margin notes.

```
┌──────────────────────────┐      ┌────────────────────────────────────────────┐
│ I write the spec.        │      │ I write the spec. The agents     │           │
│ Each agent has a job:    │      │ do the work it describes.        │           │
│ _nine roles_ ...         │      │ Each agent has a job: _nine      │ 9 roles   │
│ ⎡ 9 roles                │      │ roles_ ...                     ──┤ brief to  │
│ ⎣ brief to release ...   │      │ Autonomy is earned behind gates. │ release   │
│ Autonomy is earned ...   │      │ ...                              │           │
└──────────────────────────┘      └────────────────────────────────────────────┘
```

**6. How I got here** (point 9). One sentence, three pen phrases, each opening a note with years and a door to the room. Small on purpose.

**7. Writing.** The posts from the collection, drafts labelled.

**8. Write to me.** The contact form as a letter: "Dear Dawood," in pen, the message first, then "From" and "Reply to". Fields are filled boxes with labels. Netlify contract unchanged.

```
┌──────────────────────────┐
│ Dear Dawood,   (pen)     │
│ ┌──────────────────────┐ │
│ │ Message              │ │
│ └──────────────────────┘ │
│ From    [ your name    ] │
│ Reply to[ your email   ] │
│ [Send the letter]        │
└──────────────────────────┘
```

Night side (point 8). Its own first screen: the same lake after dark, six lights on the shore, each a button for one stop. Then six stops in his order, left aligned, each with one honest artefact:

1. Running app: the question, the tool calls, the answer (the model never sees the database).
2. Home server and local model: three backup copies drawn as three boxes, two with arrows pulling; a "53 tokens a second" speed demo, labelled as a speed demo.
3. Mac apps: press-and-hold dictation demo, labelled as a demo; the transcriber's accuracy by room.
4. Platform: 217 marks, tests 707 to 1,628.
5. French phone agent: 60 calls, 52 filled.
6. Freelance sites: three captures, no dates, designers credited, the agents and automations named here.

Writing and the letter are shared by both sides.

### Defaults I am avoiding, and what stands in their place

| Default | Instead |
|---|---|
| Centred hero over a gradient | Portrait and pen name over a real photograph; left aligned from the second section on; on desktop the first screen is two columns |
| Card grid of three | Three decisions, each a marked-up capture in a text column. No cards, no boxes |
| Plus/minus accordion | Pen underline that opens a margin note |
| Pill tags | None. The four hats are words in a sentence |
| Generic contact form | A letter |
| Stat boxes | One handwritten figure in a line of prose, where it belongs |
| Timeline with dots | "How I got here" is one sentence |
| Inter or Poppins | Newsreader, Instrument Sans, Mynerve |
| Fade-and-slide-up on every section | The only entrance motion is the pen drawing a mark once |
| Eyebrow labels, 01/02/03 | None |
| Arrow after link text | None |

### Review of the plan against the brief (before building)

- Risk: handwriting everywhere becomes a gimmick like Audiowide was. Rule: the pen font is only for things a pen would write on a printout (a figure, two or three words). Body copy never uses it.
- Risk: the marked-up captures are unreadable on a phone. Each capture has its own zoom and focus per breakpoint so the marked area is legible at 390px.
- Risk: the decisions read as invented strategy. Every "what changed" is a dated fact from the fact sheet and the archive evidence. The "why" sentences are short, stay at the level the brief gives (one goal, proof, self-serve, more qualified leads) and are listed in Part 2 for Dawood to confirm or rewrite.
- Risk: the map looks touchable and does nothing (his v5 complaint). Every group of marks is a button with a visible result. The single marks are not separately pressable and do not look it.
- Changed after review: I had the scale map second. Point 10 moves strategy to second and the Demo Center (the product-led growth proof) to third. The map and the AI method follow as evidence of execution.

## Part 2. What was built

### One line for each of Dawood's points

1. **Arabic name.** Gone. No Arabic signature, no "means moon" line. It comes back only with a real language switch.
2. **Lake photo.** A sharp 6000×4000 photograph across the lake to the Utoquai shore and the hill behind it. You can tell where it is. The page never says he lives there.
3. **Scale.** "About 590 live pages" is a map of 590 marks grouped the way the real site is grouped. Every group is a button that shows a real capture of that part of squirro.com with its count. A slider spreads the Neo relaunch from the first pages to every page.
4. **Plus/minus accordion.** Replaced by the pen. A hand-drawn underline marks a phrase that opens; the note writes itself in the margin (desktop) or under its paragraph (phone) with a handwritten figure and one or two sentences. Enter, Space and Escape work; each phrase is a button with `aria-expanded` and `aria-controls`.
5. **Voice and key results.** "How one person runs all of it" is seven short declarative lines in the voice of the reference guide: who sets the bar, jobs per agent, gates, mistakes into the playbook, the limit said out loud. Results are three handwritten figures beside prose, not stat boxes: 0.6% to 5.1%, 8 fields to 1, 8.2% to 10.8%.
6. **Demo Center.** Its own section: what it is, why it matters (buyers try before they talk to sales, so leads are more qualified), and the first chapter of the real "Squirro Neo for any team" demo in six real captures. You press the real button inside the picture. Then "19 demos, one tour system" with a fix that ticks across all 19, the seller skill, and a link to the real Demo Center.
7. **Type and form.** Newsreader, Instrument Sans and Mynerve, self-hosted. No Switzer, no Audiowide. The contact form is a letter. Every section uses the same four pen marks.
8. **Night side.** Leads with "After work I build things I want to use", then his order: running app, home server and local model, Mac apps, platform, phone agent, freelance sites. No dates on the freelance sites. The agents and automations for Musubi and the SCG and Sky group are named inside the freelance stop. Dictation is a press-and-hold demo, labelled as a demo, that also works with a tap, the keyboard and assistive tech.
9. **How I got here.** One sentence, three pen phrases, each opening the years, one or two facts and a door to the round 3 room.
10. **Leadership and go-to-market.** The line under his name now reads "I help decide how Squirro goes to market: what it says, and what it asks a buyer to do. Then I build it." The first and largest day section is "Three calls on how Squirro sells": one goal instead of four, proof instead of claims, try it first then talk. Each is shown on a real dated capture marked up in pen. The lead paragraph names the four hats (marketing, sales, sales enablement, product), each a pen phrase with its evidence. The Demo Center follows as the product-led growth proof. The site map and the AI method come after, as how he executes.

### Sentences for Dawood to confirm or rewrite

The "what changed" in every decision is a dated fact from `lab/BRIEF.md` and `lab/r3/research/squirro-wayback/EVIDENCE.md`. These sentences give a reason in his voice and are my wording:

- "Four doors is a way of not deciding."
- "Our 2024 hero told buyers what the product would do for them. Nothing on the screen let them check."
- "The people who book a demo afterwards are more qualified leads, because they have already used the thing."
- "Messaging has a new reader." (about AI answer engines)
- "The decisions above have to hold on every one of them." (the 590 pages)
- "Sideways." and "ended up writing software for a living" (How I got here)
- Pen scrawls on the captures: "which one?", "one ask", "says who?", "check it yourself", "the main button", "second".
- "The Demo Center is the product-led growth half of my job."

Also for him to check:

- The four things the 2024 site asked for (trial, demo, pricing, newsletter) come from the archive evidence, rows 3 and 4. "Pricing" here is Squirro's old nav link.
- The map says the public sitemap lists 496 pages and that about 94 of his 590 sit outside it. 496 is my count of `squirro.com/sitemap.xml` on 14 Dec 2026. If he would rather not show that split, the last group can be folded into the others.
- Which pages already carry the new design is not on the fact sheet. The slider fills marks in map order, starting in the product group. The positions carry no meaning.
- Three of the 22 campaign bar messages are quoted as they ran (December 2024, September 2025, December 2026), from the archive.

### Sources and credits

- **Lake photograph:** "20220811 Zurich 092" by Jean Housen, Wikimedia Commons, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:20220811_Zurich_092.jpg. Cropped (the lower edge with a passenger's arm is cut). The night view is derived from the same photograph: darkened and graded, with lights placed where its own buildings and boats are bright, reflections and a few stars added. Under ShareAlike the derived images carry the same licence. The credit is in the page footer.
- **Fonts:** Newsreader (Production Type), Instrument Sans (Rodrigo Fuenzalida, Jordan Egstad), Mynerve (Carolina Short). All SIL Open Font Licence, latin subsets, in `public/lab/r8/juno/fonts/`.
- **Archive captures** (`wb-*.webp`): from `lab/r3/research/squirro-wayback/`, 1440×900, Internet Archive and the live site. Dawood confirmed on 11 Dec that the screenshots may be shown.
- **Demo captures** (`demo-*.webp`): my captures of "Squirro Neo for any team" at squirro.com/demo-center on 14 Dec 2026, 1120×700 at 2x. Step titles and texts are the demo's own words.
- **Section captures** (`sq-*.webp`): my captures of public squirro.com pages on 14 Dec 2026, cookie banner hidden.
- **Signature strokes:** copied from kite v5's `ink.ts`, as the brief allows. No kite file was edited. I did not open kite v6.
- **Freelance site captures:** copied from my own round 7 folder.

### Checks run

| Check | Result |
|---|---|
| Horizontal overflow at 360, 390, 768, 1024, 1440, 1920 (day, night, thanks) | None |
| Smallest text | 13px (the "Draft" label). Phone body 17px |
| Tap targets | All 44px or more (pen phrases get their height from padding) |
| Console errors | None |
| Short phones 390×664, 375×667, 360×640 | Portrait, name, title, line, the sun, its button and the shore all in the first screen, day and night |
| Every interaction by touch at 390×844 | 16 of 16 pass: sun drag to night, shore lights, hold to dictate, speed demo, flow, raise the sun, pen notes open and close under their paragraph, Before/After, six presses inside the demo capture, play again, ship one fix, map group with its capture brought into view, relaunch slider |
| Every interaction by keyboard at 1440×900 | 15 of 15 pass: arrow keys on the sun, Enter on the switch, Enter, Space and Escape on pen phrases, margin note level with its phrase, Before/After, demo walked with Enter with focus following, Back, map group, End and Home on the slider, fix, holding Space to dictate, flow, shore light |
| Tab order | 49 stops by day, 33 by night, all with a visible focus ring, none off screen |
| Reduced motion | Nothing hidden, nothing animating; the sun switch flips at once; ticks and notes appear complete |
| JavaScript off | Complete page: both sides stacked, all notes open, both captures of each pair, all six demo captures, every map capture; controls that need scripts are hidden |
| Contrast | All AA. Lowest is muted text on the lake tint at 5.3:1. Night text 15.3:1, night muted 9.2:1 |
| Motion on a 4x throttled phone | Scrolling, notes, capture switch, demo steps and the slider hold 60 frames a second. Lowering and raising the sun average 17 ms a frame with one 50 ms frame at the swap |
| Banned words, dashes, forbidden names | Clean. "Elevate" and "not just" appear only inside real captures and the demo's own step title |

### Known gaps

- Not tested in Safari or Firefox, on a real phone, or in a production build (builds are not allowed in this round). The circular reveal uses View Transitions and falls back to an instant swap where they are missing.
- The capture switch and the demo player use container query units (`cqw`, `cqh`). Supported in current browsers; not checked on old ones.
- The sun is drawn in CSS over the photograph. The photograph itself has no sun in frame.
- On phones the top nav drops "Writing" and "Demos" to fit; both are still reachable by scrolling.
- The speed demo text is short (about 74 tokens), so it finishes in about 1.4 seconds.
- No v2. I did not have a really different second idea for the lower page, so I put the time into this one.
