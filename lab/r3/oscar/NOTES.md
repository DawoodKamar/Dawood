# Studio oscar, round 3

## Routes

| Route | What it is |
| --- | --- |
| `/lab/r3/` | The front page |
| `/lab/r3/chemistry/` | The chemistry experience, about 75 seconds |
| `/lab/r3/cv/` | CV, prints to two A4 pages |
| `/lab/r3/thoughts/` and `/lab/r3/thoughts/<slug>/` | Thoughts index and post page (drafts show in dev only; `?empty` previews the empty state in dev) |
| `/lab/r3/thanks/` | Where the contact form lands |

Shared chrome for every studio: `src/lab/r3/shared/` (see its README).

## Fix pass 2 (11 Dec)

Second jury: front page 8.0, chemistry 8.2. Both blocking items and everything in my three FIXES-2 sections are done, except where "Not done" says otherwise. **All of it is verified on the dev server (4321), not on the production preview (4322)**: that build is from 14:09, before these changes. If you want the blockers retested on 4322, it needs a rebuild first.

### Blocking items

- **Back after "Next experience" went to the previous room.** `goBack` now steps back through history only when the saved row matches the closing room's row, the row isn't empty, and the saved history index is exactly one behind. Otherwise it navigates to `/lab/r3/#row-<id>`. Checked on dev: front → hazmat → Next (Trucks) → Back lands on `/lab/r3/#row-workshop`, with focus on the trucks door and no errors.
- **The hazmat leaf escaped its clip and covered the stripes at rest.** The leaf is hidden by default (`rotateX(-90deg)` and `visibility: hidden`). It plays once, 0.7 s, only when the row opens (hover, keyboard focus, or mid-screen on touch) and only after the window has revealed. It sits in an `overflow: clip; isolation: isolate; contain: paint` wrapper. Checked frame by frame on dev: stripes at rest, leaf up by 120 ms, down by 420 ms, stripes back by 600 ms.

### Focus on production (FIXES-2 focus note)

Tested on 4322 (the 14:09 build) with a 2.5 s delay: a direct load of `/lab/r3/#row-hazmat` puts focus on the hazmat door link (scrollY 3637), and Escape from hazmat returns to `/lab/r3/#row-hazmat` with focus on the same link. Both pass, so I didn't add a second refocus after ClientRouter's own focus handling.

### Shared chrome

- **Return state**: the open look follows `:has(.door:focus-visible:not([data-landed]))` instead of `:focus-within`. The door a return lands on carries `data-landed` until it blurs, and `is-returning` (900 ms) only sets the present look, with transitions off. New: when a mouse is still resting on that row, the hover look waits until the pointer moves 8px or leaves (`is-still`), so the trucks beacon no longer replays on its own after a return.
- **Pills follow the band**: Back, Sound and the CV pill take `color-mix(--scrim 84%)`. The chrome measures `--scrim` and sets `body[data-band]`, giving light ink on dark bands. Measured on hazmat: the Esc hint is 6.2:1 on the orange and 5.2:1 on the red band. Flooded chemistry gets light pills. Past the endpoint, the chemistry scrim now darkens with the water.
- **Stamp**: skipped when the page loads already scrolled past 80px. Checked: a reload at y=1400 shows no stamp, a fresh load does. "Today, Switzerland" sits on a ground chip.
- **Timing**: the return closes in 480 ms (was 560). When leaving a room, the row's picture already covers the screen in its past look while the room sinks, so the plain-colour stall is gone. Recorded on dev: chemistry back to the row in about 0.8 s, with no stall and no dark box.
- **Reduced motion**: the change fades through the target room's ground. Checked front → chemistry → flood → Escape with reduced motion: no errors, and focus lands on the door.
- **Truck door**: the registry marks trucks `through`, so the picture dissolves through `#0B0F14` into the room. The cold tone has no sepia. On the way back the door's ground is transparent, so there's no dark box (recorded on dev).
- **Top scrim**: solid for the first 40px, with the blur only below that (on `::after`, so backdrop-filter isn't broken by a mask on the parent).
- **Fonts**: experiences preload only Switzer, and each room preloads its own first-screen faces (chemistry: Newsreader roman and italic). On a ClientRouter swap the chrome drops any preload whose file was already fetched, so soft navigation no longer warns. In fresh contexts no route warns.
- The README covers all of it.

### Front page

- **Trucks window**: papa's new glimpse (15:00, cut from his hero plate) is live, and the beacon is re-anchored on its dome at (26.4%, 28.3%), with a smaller glow (14%). Checked on hover: the beam turns from the dome.
- **Chemistry signature**: the drop is about half its old size and lands on a visible meniscus dip, with darker under-strokes on the rings. Every signature reads within 300 ms. The art is at least 1.05 scale when a row opens.
- **"How I work" is the second full-bleed band**, in the Path's language. It has a big heading with the lead on the right, then six columns run edge to edge between full-bleed rules, with large numbers (steps 1 and 2 italic) and vertical gridlines. A bracket over the columns reads "My part" (1–2) and "The gates" (3–6). On phones the steps stack, with "My part" before step 1 and "The gates" before step 3. The " Mine." suffix is gone.
- **Fold at 1440**: the first screen now ends on the Results rule and the whole 0.6% → 5.1% figure (figure bottom at 877px), not half of "Results". The portrait is a little smaller to make room.
- **Copy**: 321 words in `<main>` (was 348). I shortened the three proof captions, three Path lines, the Demo Center line and the Path note. `.method-lead` has `text-wrap: balance`.
- DK Services reads 2018–2023.
- **Nits**: the plot is inset 6vw from the right, so at 1440 the 5.1% point ends 25px left of the CV pill's column and never passes under it. The contact links have 30px-tall targets, and CV's hit area is 32px wide. A direct load of `/lab/r3/#contact` lands at the top like the other anchors: the page was too short for it to scroll that far, so the contact section is now at least `100svh - 220px` tall above 768px.

### CV

- Held back: the three 2026 websites and the multi-tenant platform. **I also held back the French AI phone agent**, because the CV described the platform as including "an AI voice receptionist for table bookings"; showing the agent while hiding the platform would undo the point. For the same reason the Languages line no longer mentions French-language sites or the phone agent.
- Kept: the mobile-mechanic marketplace app (code-complete, not launched), the Mac tools with on-device dictation, and the marathon app. The marketplace app may raise the same contract question; Dawood should decide.
- Still prints on two A4 pages.

### Chemistry

- **The flask is drawn.** Its glass is cut from the round 2 flask plate (`lab/r2/oscar/gen-src/flask.png`, the same light and lens as the burette) into an alpha layer (`public/lab/r3/chemistry/flask.webp`, 400×669, 70 KB). It is drawn at 60% opacity with its water line on the landing point and the burette tip at the rim. Burette, drop and flask now read as one apparatus, and the first drop blooms inside the glass. It fades out when the page floods, because the flood image carries its own ghost of the flask.
- **The near-empty screen** before "Pink means it worked." is gone. "Your turn" now ends 14svh under its last line instead of running to 112svh.
- **Phones**: the burette hangs at about 84% across and the copy keeps a 132px right margin, so the bloom stays clear of the text (frames at 390 show the bloom right of the text column in the "Each drop" beat). The opening drop waits about 1.5 s after the title shows, and is smaller. The title is 16vw, so the drop blooms beside its end rather than over it.
- **Arrival time**: the WebGL water is now created after `r3:door-revealed`, with the paper ground standing in for clean water. Shaders compile in the background where the browser supports `KHR_parallel_shader_compile`, and the warm-up runs in idle time. Measured through the door at 1440 on dev: overlay gone at 1.13–1.18 s (was 1.5 s), then one 290–315 ms task as software GL compiles.
- **Frame budget**: the desktop grid is lighter (sim 112, dye 768, DPR capped at 1.5 for the water). Over 30 wheel steps at 1440 in headless software GL: 93 long tasks, none over 100 ms (the jury saw 43 over 100 ms), max 80 ms. Software GL costs about 50 ms a frame while ink moves; I have no real GPU here, so this still needs a check on real hardware.
- **Nits**: past the endpoint the darkest ink is clamped, so the field deepens evenly to wine without plum smears. When flooded, the burette's stem above the stopcock fades out before it reaches the pink scrim. The door plate is now 900×1200, from the same crop as before, so the front-page drop still lands on the water line.
- **Opening line**: "My path starts here, in chemistry. This is a titration, where one drop decides the answer. You add the last few yourself." It is true (the Path starts with the 2009 degree) and invents no anecdote.

### Not done, and why

- **Production retest**: the blockers are verified on dev, as above. 4322 still runs the 14:09 build.
- **A new generated flask door plate**: not needed. The 1200px plate is an upscale (1.18×) of the same 1024px source, so it is slightly soft at full screen. It is under the past filter and grain during the trip, so it holds up.
- **Real-hardware frame budget for chemistry**: not measured; only software GL is available here.

### Honest scores after fix pass 2

| Route | Design | Usability | Creativity | Content | Overall |
| --- | --- | --- | --- | --- | --- |
| Front page | 8.5 | 8.6 | 8.2 | 8.5 | **8.4** |
| Chemistry | 8.6 | 8.6 | 8.4 | 8.4 | **8.5** |

The jury has scored me about 0.3 below my own numbers each time, so expect about 8.1 and 8.2. Front page creativity is still the soft spot: two full-bleed bands and the signatures carry it, but the hero itself is calm by design.

### Checks for this pass

- **Trips recorded on dev at 1440**: front → chemistry → Escape, and front → trucks → Escape. Both return to their row with focus on the door, with no dark box and no stall. The truck door dissolves into the room. No console errors.
- **Reduced motion**: chemistry in, flood, back. No errors.
- **Hazmat bands**: pills and Esc contrast measured at six scroll positions.
- **Stamp**: skipped on a mid-page reload, shown on a fresh load.
- **Front page at 1440, 820 and 390**: the method band, the fold, anchor arrivals for `#contact`, `#method`, `#path` and `#work`, and contact target sizes.
- **CV**: two A4 pages in print emulation.
- **Copy scan**: no banned words or em dashes in my pages.
- **Motion sheets**: `screens/fx2-front-d`, `fx2-front-m`, `fx2-chem-d` and `fx2-chem-m`, at 1440×900 and 390×844, all read. Front: the first screen ends on the Results rule and figure, the Path rows reveal in order, the placard shows its stripes at rest and plays the leaf once mid-screen on the phone, and "How I work" runs edge to edge. Chemistry: the flask holds the first screens together, the opening drop blooms inside the glass, the phone copy stays clear of the bloom, and the flood is clean. Reading them found two things, both fixed afterwards:
  - when a visitor scrolls past an unfinished turn, the catch-up drop could bloom dark over the closing line for about a second before the flood, so that drop is now faint (the flood carries the moment);
  - a shared dev-server reload put one stray frame into the first phone front-page recording, so I recorded it again.
- **Trucks beacon after a return**: the trip recording showed the beacon replaying about 0.4 s after landing, because the mouse was still resting on the row. Fixed with `is-still` (see Shared chrome).

## Fix pass 1 (11 Dec)

Round 3 jury: front page 7.7, chemistry 7.9. Everything in my three FIXES-1 sections is done, in the order asked: shared chrome, front page, chemistry. The sections below this one describe round 3 and are corrected where the fix pass changed them.

### Shared chrome (papa depends on these)

- **Registry** (`src/lab/r3/shared/experiences.ts`):
  - New fields: `years` is the front-page row, `roomYears` is the room's own years, and `length` is the one source for lengths. Values: chemistry 2009–2014 and "about 75 seconds"; hazmat row 2015–2018, room 2016–2018, "about a minute"; trucks row 2018–2024, room 2018–2023, "about a minute".
  - The truck door is `/lab/r3/workshop/`, "Trucks". Tango is not linked from anywhere.
  - Grounds: chemistry `#EEF2F1`, hazmat papa's `#FF6A00`, trucks `#0B0F14`.
  - Glimpses: the registry uses `public/lab/r3/hazmat/glimpse.webp` and `public/lab/r3/workshop/glimpse.webp` as soon as papa's files exist (checked at build time, no code change needed). Until then hazmat shows a 600×800 crop of the Class 9 placard from papa's `og.jpg` on his orange, and trucks shows tango's steel nut. The glass drum and glass nut are deleted.
  - ExitDoors' next-experience line reads `roomYears, length`.
- **Stamp lifecycle**: cleared (timer and animations) in `openDoor()`, `fadeIn()` and on every swap. It fades out after 2.8 s on its own or once the page has scrolled 80px since it showed. A browser or phone Back from a room to the front page (`traverse`) now plays the full return trip with "Today, Switzerland".
- **The glimpse grows into the world**: the image scales to cover the screen on the same curve as the clip (480 ms), then the overlay and image dissolve together into the room's first screen (420 ms). Click to overlay gone measured 1193 ms on the dev server. The trip is warmer and grainier (tint 0.62, full grain). The return mirrors it: the image starts full screen and shrinks back into its window over 560 ms, while a cool flash lifts the past off in one step. Rooms may keep a `settle` grain of 0.1 to 0.15.
- **Top safe zone**: a scrim behind the fixed pills on every route (blur plus the page ground, 84px, 76px on phones), shown once the page has scrolled. Rooms colour it with `--scrim` (chemistry sets it to its pink when flooded).
- **Focus**: after a door closes, and on a hash arrival (`/lab/r3/#row-hazmat`), focus goes to that row's door link. The page behind the phone menu is `inert` while the menu is open.
- **Sound pill**: one fixed label, "Sound", with `aria-pressed`. The bars only show when it is on, and never on phones.
- **Contrast**: `--ink-3` is `#646A76`, 4.8:1 on the ground.
- **Small fixes**: font preloads carry `crossorigin` and are route-aware (experiences preload Newsreader italic). `no-gl` now comes from creating a real WebGL2 context, which is released straight after.
- `src/lab/r3/shared/README.md` documents all of it.

### Front page

- **Mobile hero**: the name aligns left at 390px.
- **Path is now the page's spine**, and the one place the "label left, content right" template breaks. It runs full bleed, with a big "Path" heading, a time axis from 2009 to now, and vertical year gridlines down the whole section. Each row sits at its real date: the window and caption start at the row's year, so the three doors climb the page like a staircase. At 1024px the DK Services caption flips to the left of its window so it fits.
- **The special moment, lifted**:
  - Windows are larger (24% of the spine), anchored to the grid and kept inside their row. Each one grows up out of its time line as it reveals.
  - Hovering, focusing or (on touch) reaching the middle of the screen is the first beat of the trip: the row warms or cools, grain comes up and the window comes into focus.
  - One signature motion per world: a clear drop falls into the flask, the surface catches the light and clear rings spread across the water (no colour); the blank leaf of the placard holder drops once to show the Class 9 stripes; an amber van beacon sweeps once.
  - A tap on a window enters the room. The window rect is where the trip starts and where the return lands.
- **Copy**: about 300 words of prose. The SCG card and the "How I work" sub-facts are gone. Career rows are one line each, the method is six short lines, and the CV link no longer says "one page". The Demo Center shot is recropped and retouched so no carousel card is cut and the heading below is gone.
- **Results chart**: labels are 14px (13px on phones), and the 5.1% end point has its dot, its label and Q3 2025. At 1440 "Results" peeks into the first screen.
- **Reveals**: 0.5 s opacity and an 8px rise, triggered earlier. Anything already on screen at load shows at once, and nothing stays hidden after a return. Door rows have `scroll-margin-top: 30vh`. Work image links are `tabindex="-1"`.
- **CV**: prints on two A4 pages (was three). Only the LinkedIn address prints after its link. The DK Services entry now says the app "replaced the JotForm setups that my business and a fleet maintenance company were both running on, and all their operational data moved across with zero downtime."

### Chemistry

- **Never finishes while "Add a drop" is on screen**: the catch-up now waits until the button is fully above the screen and the turn section has all but left (its bottom within the top 30% of the screen). The end and exit share the last screen, so at 1440 the turn's bottom can only reach exactly 0 at the very bottom of the page. Measured at 1440: no flood at any scroll position where the button was visible, the flood at the page end.
- **End screen**: it now fits the last screen above the exit (its height is measured), so "Pink means it worked." clears the chrome. The stamp is a white-on-dark chip while the page is pink and the normal ink on the light exit strip.
- **Phones**: the burette sits at about 70% across, so the whole bloom stays in frame. The apparatus callouts come back as a short caption: "In the burette: 0.100 M sodium hydroxide… In the flask: 25.00 mL of acid and two drops of phenolphthalein."
- **Resilience**: on `webglcontextlost` the page stops the fluid and switches to the static pink wash (`ch-static`), tested with `WEBGL_lose_context`. All shader programs are warmed while the door overlay is still up. `wake()` runs on wall-clock time.
- **Readability**: the "25.00 mL of acid…" callout sits on a ground-coloured chip.
- The page reads its years and length from the registry. The title is lighter and tighter.

### Not done, and why

- **The truck glimpse is interim** until papa supplies `public/lab/r3/workshop/glimpse.webp`. Papa's hazmat glimpse has landed and is in use, with the placard leaf fitted to it (see the follow-up below).
- **Pink on the front page**: resolved in the follow-up below. The front page has no pink at all.
- **No new generated images**: nano banana's quota was exhausted. `image-requests.md` keeps only the chemistry flask request; the other two are papa's now.

### Follow-up (orchestrator, 11 Dec)

- **No pink on the front page, ruled by Dawood.** The chemistry window's signature is now clear: one glass drop falls through the neck and vanishes at the surface, a glint flashes on the meniscus, and three clear rings (white rim, faint shadow) spread across the water ellipse and fade, all within about 1.9 s. A search of the front page's CSS, script and markup finds no pink left.
- **Papa's hazmat glimpse is live** (`public/lab/r3/hazmat/glimpse.webp`, 900×1200). The `LEAF` map has its geometry: hinge at (50%, 47.92%), leaf 50.89% half-width and 38.17% tall, white face and a filled black border band, all measured from the image. The hinge sits 3 image pixels into the rail, so no stripe ends show under the leaf at rest. The interim placard keeps its own entry in case papa's file is removed.
- Dev note: the registry checks for glimpse files when the module loads, so the dev server only noticed papa's file after `experiences.ts` was touched. A build always reads it fresh.
- Checked in the browser at 1440 and 390: the drop sequence frame by frame, the leaf at rest (hinge clean) and open (stripes), and no console errors.

### Honest scores after fix pass 1

| Route | Design | Usability | Creativity | Content | Overall |
| --- | --- | --- | --- | --- | --- |
| Front page | 8.4 | 8.5 | 7.9 | 8.4 | **8.3** |
| Chemistry | 8.4 | 8.6 | 8.4 | 8.2 | **8.4** |

Front page creativity is still the lowest number. The spine and the signatures make the doors the memorable thing, but the rest of the page is deliberately quiet, and two of the three windows are still interim art. A seat that wants a bigger hero moment will still mark it down.

### Checks for this pass

- **Door trip at 1440**: front to hazmat and back with the browser Back. The arrival stamp read "Ontario, 2016–2018", the return trip played, focus landed on the door link, and the stamp hid on scroll. No errors. The return frames now show the image shrinking back into its window.
- **Front page**: hash arrival focus, keyboard focus opening a window (2px ring), reduced motion (all reveals shown, the leaf hidden), and a touch tap entering `/lab/r3/workshop/` at 390. No horizontal scroll at 390 and 1024.
- **Chemistry**: catch-up at 1440, the phone layout at 390 (open, your turn, flood, end), forced context loss, and reduced motion all checked.
- **Routes**: `/lab/r3/`, `/cv/`, `/thoughts/`, `/thanks/` and `/chemistry/` load with no console errors or warnings.
- **Copy**: banned-word and em-dash scan clean on my files.
- **Motion sheets**: `screens/fx1-front-desktop`, `fx1-front-phone`, `fx1-chem-desktop` and `fx1-chem-phone`, at 1440×900 and 390×844. Reading them found two things, both fixed afterwards:
  - the placard leaf painted for a frame before its window's reveal started (it is its own 3D layer, and Chromium drew it outside the fully closed clip), so it is now hidden until the reveal;
  - on phones a fast scroll could show a caption before its window, so windows now reveal sooner below 900px.

## What I built

### Shared chrome (`src/lab/r3/shared/`)

- `Shell.astro`: head, fonts, OG and Twitter tags, html classes (`js`, `rm`, `fine`, `no-gl`) re-applied after every swap, the ClientRouter, and the fixed chrome.
  - In experiences: Back to Dawood Kamar (Escape works too), the shared Sound switch and the CV pill.
  - On site pages: name, nav, CV pill, and a phone menu (`inert` while closed).
- `experiences.ts`: one registry for the three doors: name, role, row years, room years, length, row id, ground, tone, glimpse, and the next experience.
- `ExitDoors.astro`: the end of an experience, with Back to the same row and Next experience.
- `chrome.js`: no dependencies, plus small helpers (`onPage`, `reduced`, `arrival`, `restoreScroll`, `sound`). The door trip is built from:
  - the clicked row's glimpse growing to full screen;
  - a colour-temperature wash, light falloff and film grain;
  - a low room-tone swell if sound is on;
  - a place-and-time stamp on arrival.
- Coming back from an experience: the past drops away and daylight lifts. The screen closes into the row the visitor came from, with the scroll restored, and "Today, Switzerland" shows. About 1.2 s in and 0.8 s back. Input is never blocked, and reduced motion gets a crossfade.
- Each experience declares its arrival look with one prop (`stamp`, `tone`, `grain`, `settle`). The README documents it for papa.
- Fonts: Newsreader (with a real optical-size axis) and Switzer (tabular figures), both self-hosted and subset.

### Front page

- **Hero**:
  - name set large in Newsreader;
  - the exact title, "Switzerland", and one true line: "I own the part of Squirro where buyers find, explore and try the product before they talk to sales.";
  - a graphite version of his portrait. Only the colours are remapped; the face is untouched.
- **Results**: one figure, 0.6% to 5.1%, drawn on a time-true chart, then a three-line ledger (about 590 pages, 16 to 0, about 20 skills and about 220 pages a week).
- **Selected work**: two Squirro pieces, large, on an asymmetric grid, with credits in the text.
- **Path**: the career as rows on a shared time axis (2009 to now), with bars showing each span. DK Services is one row marked "my own business", with a bar that shifts tone from trucks to software, so the overlap with the freelance years reads naturally.
- **The special moment (not pink):**
  - Hovering, focusing or tapping a door row warms that row's light and grain toward the past.
  - The row's window of the experience comes into focus, with a small parallax and its signature motion (see fix pass 1).
  - Clicking grows that glimpse into the experience (the trip above).
- **How I work**: six short lines. The first two are mine; four gates follow, the last being "a person applies what the AI proposes".
- **Contact**: the exact Netlify form contract, inline validation, plus LinkedIn, CV and Thoughts.
- **Performance**: no WebGL and no heavy script anywhere on the front page. Door images are lazy and small (600×800 WebP).

### Chemistry (`/lab/r3/chemistry/`)

A titration the visitor finishes. One fixed WebGL canvas is the water. The burette hangs in a sticky stage on the right while short beats scroll past on the left.

1. **Opening**: "Chemistry", one line on what this is, then the degree, years and length. The stamp reads "Toronto, 2009–2014". One clear drop falls and blooms pink, then clears.
2. **Base above, acid below**: the setup, with hairline callouts on the burette (desktop).
3. **Each drop flashes pink, then clears**: two drops fall on their own as the beat passes.
4. **Your turn. Stop when the pink stays.** The hands-on part:
   - "Add a drop", or click or tap the water.
   - The burette reading counts up 0.05 mL a drop from 22.40.
   - Each drop's pink takes longer to clear.
   - The sixth drop is the endpoint: the pink stays and floods the page, and the arithmetic appears (22.70 mL against 25.00 mL of acid, so 0.0908 M).
   - Extra drops turn it darker ("Past the endpoint"). "Start again" resets.
5. **Closing line** on the pink: "Pink means it worked. Today I watch for the same moment on squirro.com, when a visitor sends the form."
6. **ExitDoors** on clean paper: Back to the same row, Next experience (hazardous waste).

The visitor is never gated: if they scroll on without finishing, one quick drop falls and the endpoint is reached before the end arrives. A reload or shared link that lands past the endpoint finds the flask already pink.

Engineering:
- The solver only steps while ink moves.
- The frame loop stops when nothing moves and pauses when the tab is hidden.
- The flood noise is only computed while a front is on screen.
- DPR is capped at 2 (1.5 on phones), each texture loads once, there is no presimulation, and the canvas is drawn before it is shown, so nothing flashes black.
- Reduced motion and no WebGL share one fallback: no falling drops, a transparent bloom that fades in place, and a crossfade to a textured pink wash.
- Sound (only when the shared switch is on): a synthesised drop and a soft swell at the endpoint.

### CV, Thoughts, thanks

- **CV**: the full CV, two A4 pages in print. DK Services is one entry, "my own business", Sep 2018 to Jan 2024. It covers the mobile mechanic work (2018 to 2023, from a van he fitted out) and the work-order app he built to run it, then rolled out to other mechanics. It ends on "At first the work was mostly trucks; by the end it was mostly software." Print button; A4 print styles with URLs printed after links.
- **Thoughts**: the index has a quiet empty state for production (no published posts yet), plus the post page with reading time.
- **Thanks**: two lines and the way back.

## What I cut and why

- **From the Conversion piece (round 2a)**: the list of conversions, the 0.6/2.4/5.1 readings, the AI-method section, the "precipitate" footer, the name drawn into the water, the custom cursor, smooth scrolling and GSAP. They retell other chapters or are CV data, which the brief keeps out of experiences. The chemistry page now loads no animation library: the Web Animations API and one 20-line tween.
- **A magnified burette scale with a moving meniscus**: cut for time. The reading is in the text, where it is also accessible.
- **A pink drop**: real sodium hydroxide is colourless, so the falling drop is now clear and only turns pink where it lands. The tip of the burette plate was also pink; I neutralised it.
- **The invented chemistry-row line on the front page** ("labs, titrations…"): it was not in the brief. The experience explains the method in the second person and claims nothing about what he did in the lab.
- **Front page**: no WebGL, no ink, no pink, and no stats strip. One figure with a chart carries the results.

## Honest scores before the jury (round 3, out of 10)

| Route | Design | Usability | Creativity | Content | Overall | Blocking findings |
| --- | --- | --- | --- | --- | --- | --- |
| Front page | 8.5 | 8.5 | 7.5 | 8.5 | **8.2** | None known. The weak point is creativity: the row glimpse and the door trip are the only surprises, by design. |
| Chemistry | 8.5 | 8.5 | 8.5 | 8.0 | **8.4** | None known. The flood front is a little hard-edged mid-spread, and the hands-on part is short (six clicks). |
| CV | 8.0 | 9.0 | 6.5 | 9.0 | 8.1 | None. A document, not a showpiece. |
| Thoughts and post | 7.5 | 8.5 | 6.5 | 7.0 | 7.4 | None, but there is nothing published yet, so the page is mostly its empty state. |
| Thanks | 7.5 | 9.0 | 6.0 | 8.0 | 7.6 | None. |

## Checks I ran

- **Motion sheets** in `lab/r3/oscar/screens/` (front and chemistry, at 1440×900 and 390×844), all recorded on a software WebGL renderer (SwiftShader). Its frame rate is about 25 fps during the fluid. A few frames show half-painted text or stale tiles; I checked in the live page that these are capture artifacts.
- **Lighthouse (mobile), dev server only**, since builds aren't allowed:
  - Front page: performance 62, accessibility 100, best practices 100, SEO 92.
  - The dev server serves 58 separate script files, and its toolbar causes the SEO miss.
  - The observed LCP (the portrait, `fetchpriority=high`) came in about 160 ms after navigation, and CLS is 0. The performance score needs a production build to mean anything.
- **Door trip in and out** (screenshots at each stage): the stamp, the scroll restore, and "Today, Switzerland" all work. Escape and Back work.
- **Fallbacks and input**: reduced motion, no WebGL (WebGL2 removed in the page), and keyboard focus on doors (opens the glimpse, ring visible).
- **Phones**: no horizontal scroll at 390 px. The experience chrome fits on one row.
- **Copy**: banned-word and em-dash scan clean on my files. Every fact is from `lab/BRIEF.md`. The chemistry method is standard chemistry, written in the second person.

## Images

No new generated images this round. The image job hit the quota (429). Requests are in `lab/r3/oscar/image-requests.md`. What's used instead, all made from round 2 plates (prompts in `lab/r2/oscar/IMAGES.md`):

- **Door glimpses** (`public/lab/r3/shared/doors/`): the flask cropped to 3:4; the glass drum with its pink shifted to amber; the glass wheel nut shifted to yellow.
- **Chemistry assets**:
  - the burette plate with a colourless tip, plus a tube tile cut from its top rows;
  - a clear drop made from the pink drop by a luminance remap;
  - a transparent bloom for the fallback, made by un-mixing the ink photo from its backdrop.
- **The graphite portrait**: a colour remap of `portrait-cut.webp`, alpha kept, face untouched.
- **OG cards** (`public/lab/r3/shared/og.jpg` and `public/lab/r3/chemistry/og.jpg`): set in the site fonts from these assets.

## Unfinished

- A Lighthouse run on a production build, a real iPhone and Safari, and the door glimpses from the image requests.
- Per-route OG cards for the CV and Thoughts use the default card.
- The truck door points at `/lab/r3/workshop/`, which papa now owns.
