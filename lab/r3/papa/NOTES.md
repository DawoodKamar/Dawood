# papa, round 3, after fix pass 2

Two routes:

- `/lab/r3/hazmat/` : the hazardous-waste room.
- `/lab/r3/workshop/` : the truck room, "The shop was a van."

The truck room was rebuilt on the image desk's photographs after Dawood called the drawn version cartoonish. Structure, beats, copy, the torque interaction, the wheel-nut indicators and the work-order-to-app morph are kept. Every picture is now a photograph. The only drawing left is the diagram laid over the hub (wrench, indicators, star order) and the work-order form.

No packages installed. I generated no images myself. Nothing outside my folders was edited or deleted. No commits, no build, no server started or stopped. Everything below was checked on the dev server (127.0.0.1:4321) in Chromium. Nothing was retested on a production build: ask me if you want that after a rebuild.

## For the organiser first

1. **The pictures are generated, and the page says so.** `lab/r2/IMAGES.md` says "No invented 'workplace' photos presented as his." The plates show a van that is not his van. So I added one line above the exit card: "The pictures in this room are generated reconstructions, not photographs from the job." It is 13px, in the quiet text colour. Keep it, reword it or remove it: that is your call or Dawood's, and I did not want to make it silently. It is the `.ws-note` paragraph near the end of `src/pages/lab/r3/workshop/index.astro`.
2. **If Dawood supplies real photos**, drop them into `public/lab/r3/workshop/photo/` under the same names and tell me. The points I measured on each plate (van rear, beacon, flasher, torch path, nut circle) are in the `shots` block at the top of `index.astro` and need re-measuring. `python3 src/lab/r3/workshop-sierra/photos.py` rebuilds the derived files (hub, clipboard, glimpse, og image, blur placeholders).
3. **The plates are 1344 wide at source.** At 1440×900 the room shows them about 1.2 times native. At 1920 it is 1.43 times, and the walk-up adds up to 15% on top. They sit under a fine grain, which hides most of it, but on a large monitor they are soft. Real or larger photos would fix this.
4. **Coming through the front-page door, the first 0.9 seconds are softer still.** The room opens on the window's own framing of the van (the hero enlarged about 2.2 times) and pulls back, so the window grows straight into the picture, as FIXES-2 asks of the truck door. That is past your "not beyond full-bleed" note for under a second, in motion. If you would rather have a plain dissolve through `#0B0F14`, say so and I will switch it.
5. **Nothing in either room claims he merges every PR.** I searched both for merge, PR and approve: no hits.
6. **`src/pages/lab/r3/workshop/tango/` still serves a page.** It is tango's folder, so I left it.
7. The front page now lives under `/lab/r3/front/uniform/` (and `victor`, `whiskey`). I tested the door from `uniform`.

## For oscar: the trucks window

`public/lab/r3/workshop/glimpse.webp` is **900×1200** (3:4, 90 KB), cut from `photo/hero.jpg`: the white van from the rear three-quarter on a snowy shoulder at night, beacon lit.

- **Beacon lamp: 44.2% across, 16.1% down.** Re-anchor `.sig--beacon` there. Ignore my earlier numbers (26.4% / 28.3% and 32.9% / 27.7%). They belonged to the drawn van and the 3D van, and both are gone.
- The cut is hero x 38.7% to 80.9%, full height. The room's first screen is the same photo, and the room opens on exactly this cut when someone comes through the door.
- The glimpse is enlarged 1.59 times from the source and carries a fine grain to cover that. Please do not scale it up further at rest on the front page.
- The registry picks the glimpse when its module loads. If the door still shows an old picture, save `src/lab/r3/shared/experiences.ts` again or rebuild.
- Hazmat's glimpse did not change shape: 900×1200, now lossless on exact `#FF6A00`.

## Truck room: what changed in pass 2

| Asked | What I did |
| --- | --- |
| Photographic, not illustrated | Every scene is one of the image desk's plates: hero, approach, open doors, call, diagnosis, hub, work order, close. The 3D van, the baked SVG scenes and their light passes are retired (see Files). |
| One continuous camera, never two vans | On wide screens the opening pins. The hero is enlarged about the middle of the van's back until it matches the closer photo (10%), the closer photo takes over and carries on (5%), then gives way to the van with its doors open, which starts 8% large and settles. Both changes run on their own clock (a third of a second) and are never held half way by the scroll, so there is no frame with two vans to park on. On phones and with no script the order is hero, words, open doors, stacked. |
| Road plates at hazmat's level, true night, beacon lights the snow | Answered by the photographs. The beacon's turn is a soft amber bloom laid on the lamp in each plate, pulsing while the scene is on screen. The truck's flasher in the call plate blinks the same way. Plain opacity, no blend modes. |
| The call gets its own picture | `call`: through the windshield, the stopped truck ahead with its flashers on. The heading stands on plain night first, which is also the breathing band between beats 1 and 2. |
| Diagnosis in one glance, no magnifier glyph | `diagnosis`: a frosted, salted air-brake chamber by flashlight. The dark around the beam is an overlay that travels in along the air lines and stops on the chamber as the page moves. No glyphs. |
| Torque beat drawn as UI on the hub photo | The hub is the photograph. Over it, registered to its ten nuts (radius 21.9%, first at twelve o'clock, 36° steps): the star-order lines, a click-type torque wrench drawn as a line diagram (ratchet head, scale on the tube, knurled grip, lock ring), and ten fluorescent wheel-nut indicators whose arrows point nut to nut. The star lines fade after the tenth nut and the wrench lifts off and fades, so the ring of arrows is left alone on the wheel. |
| Indicators, not paint | No stripe or paint anywhere in copy, code comments or the form. The work order row reads "To spec, indicators on" and then "10 of 10 to spec, indicators on" once the visitor has done the wheel. |
| "DK Services" not painted on the van | The name is in the beat 1 copy and on the work-order form only. The alt text no longer mentions lettering. |
| Work order looks filled in | The beat opens on the photograph of the blank clipboard on the dashboard. The form rises off it filled in by hand (Unit, Odometer, Where, Complaint, Cause, Correction, Parts, Labour, Wheel nuts, a signature, all in marks that say nothing), with the photo dimmed behind it. Then it turns into the same form as an app and the photo goes. I removed the drawn wooden board and clip, since the photo now carries the clipboard. |
| Other vans' row runs off the edge | Nine cards, cut by the right edge of the screen and faded out, so there is no number to read. No count in the copy. |
| Copy | "DK Services was my own business, and the van was the whole shop." / "All the operational data moved across with zero downtime." / curly apostrophes / on touch the hint reads "Press and hold the button." |
| Nits | Phones: beat 1's label starts at 878px on an 844px screen and 811px on a 780px one, so it is below the fold. Pinned work-order beat is 2.05 screens on desktop and not pinned at all on phones. Phone length is 7.07 screens at 390×844 and 7.48 at 360×780. |
| Same night grade | The outdoor plates already share one grade. Every plate lies under the same grain tile, and every stage fades to the same night at its edges. The hub and the brake chamber are warmer because they are lit by a work lamp and a flashlight. The close is blue hour on purpose: the sky is turning. |

Other things worth knowing:

- **The walk-up is three photographs, not one move.** The three were taken from slightly different angles, so each match is a compromise between the height and the width of the van's back. The dissolves cover it. It reads as walking up in three shots.
- **The walk only pins on landscape windows** (900px wide or more and no taller than 5:4). On an upright tablet the van would fill the whole width and leave no room for the words, so it stacks there like a phone.
- **The opening words stop short of the van.** Their width is computed from where the van's nose stands in the hero, and a soft patch of night sits under them because the road behind is lit snow.
- **Snow still falls** on one small canvas over the outdoor plates only, at 30 frames a second, away from the text column. It rests after 8 seconds without input, and the beacon blooms pause with it.
- **Page weight.** First screen: hero 184 KB and the grain tile 47 KB. The closer photo (176 KB) is fetched by the script after load, and only where the walk pins. Everything else is lazy: doors 196, call 194, diagnosis 221, hub 219, clipboard 82, close 193 KB. About 1.5 MB of pictures over the whole page.

## Hazmat: what changed in pass 2

| Asked | What I did |
| --- | --- |
| First load is not the answer already on screen | The slip starts on corrosives (Class 8) while the opening placard shows Class 3, so the first match means reading the slip. |
| A wrong choice needs a physical answer | The slip shakes 4px twice in 160ms and NO MATCH stamps in from scale 1.25. Under reduced motion the stamp simply appears and nothing moves. The slip text changes at the flip's midpoint. |
| No button pre-chosen on phones | No button is pressed before the visitor presses one. |
| Glimpse colour | Re-exported lossless on exact sRGB `#FF6A00`, still 900×1200. |
| Nits | Drum and berm plates have the placard's material finish. The beat tag "2" clears the Back pill. Leading between the title lines opened by 0.04em. "doesn’t" has a curly apostrophe. |

## Checks

All on dev, in Chromium through playwright, 11 December.

| Check | Hazmat | Truck room |
| --- | --- | --- |
| Console and page errors | none | none |
| Horizontal overflow at 360, 390, 768, 1024, 1440, 1920 | none | none, also at 1024×1366, and none at any point while scrolling the whole page |
| Text under 12px on desktop or 13px on phones | none | none |
| Length on phones | 5.75 screens at 390×844, 5.99 at 360×780 | 7.07 at 390×844, 7.48 at 360×780 |
| Pinning below 900px | nothing pins | nothing pins |
| `touch-action: none` areas | none | none |
| Interaction by mouse | wrong then right choice gives the right status and Next | hold completes ten nuts, status "10 of 10 torqued to spec. Every indicator is on, and the arrows line up." |
| Interaction by keyboard | buttons | Space held does all ten in 4.2 seconds |
| Click with no press (assistive tech) | plain buttons, live status | one nut per click, focus stays on the button |
| Touch emulation | 110×104px buttons | hint reads "0 of 10 torqued. Press and hold the button." |
| Sound | not re-run this pass | none with the switch off, 40 sounds over ten nuts with it on |
| Reduced motion | no running animation after a wrong choice, NO MATCH shown, right choice gives Matches and Next | no running animation, still photographs, doors by a plain fade, clipboard then form then app by switching, "Torque all ten" in one press |
| JavaScript off | everything visible | everything visible: hero, words, open doors, all ten indicators on, clipboard photo beside the finished app form |
| Through the front-page door, then Escape | passed earlier, not re-run | opens on the window's framing and pulls back to the hero, Escape returns to the front page with focus on the trucks door |
| At rest | nothing runs | resting after 8 seconds, snow stopped, the three bloom animations paused |
| Frame times on a full wheel scroll | not re-run | desktop: median 16.7ms, p95 33.3ms, one frame at 50ms, no long tasks. Phone size: median 16.7ms, p95 16.7ms |
| Contrast of words over photographs | flat grounds | measured against the pixels behind each block. Opening words: 6.0:1 at the 99th percentile on 1440, 5.1:1 on 1024. Beat 1 copy 9.7:1, call copy 10.7:1, closing line (large type) 4.0:1. A few single snowflake pixels fall lower. |
| Banned words, em dashes, stripe, paint, merge claims | none | none |
| Motion sheets recorded and read, 1440×900 and 390×844 | yes | yes, re-recorded after the last change |

Not tested: a production build, a real phone, Safari, Firefox, a screen reader, Lighthouse.

A note on the test rig, in case someone repeats the keyboard check: a script that times out while holding Space leaves the key down in that browser session, and the next press then arrives as a key repeat, which the button rightly ignores. Release the key first.

## Lines for Dawood to confirm

- **"Closed. Truck back on the road."** on the form. It is a status line, not a claim about one job.
- **"Highway shoulder"** in the Where row. The brief says yards and shoulders.
- **The form's fields** (Unit, Odometer, Complaint, Cause, Correction, Parts, Labour, Wheel nuts, Signed). They are the usual ones. His real form may differ.
- **The plates themselves**: a white high-roof van with a ladder rack and one amber beacon, shelving with blue bins, a red tool chest. If his van looked different enough to bother him, real photos are the answer.
- **Hazmat: Class 3, 8 and 9** are real classes used as examples. The page claims no specific load.

## Honest scores

Awwwards rubric: Design 40, Usability 30, Creativity 20, Content 10.

**Hazmat: about 8.5.** The first match now takes reading, and a wrong choice has weight. It is still a three-button choice on flat orange.

**Truck room: about 8.5**

- Design 8.5. It reads as documentary night photography now, and the hub with the ring of indicators is the strongest frame in either room. What holds it back: the plates are soft on large monitors, the walk-up is three shots joined by dissolves, and the half-way frame of the form turning into the app is grey.
- Usability 8.5. Everything is in the first paint, nothing gates, phones are stacked and about seven screens, the hold is four seconds and works by keyboard.
- Creativity 8.4. A diagram drawn on a photograph, where the visitor's own result is carried onto the work order.
- Content 8.6. About 300 words, all from the brief, no count, no invented repair.

Where a seat could still mark it down: the softness at 1920, the disclosure line if it reads as an apology, and the first second after the door.

## Files

- `src/pages/lab/r3/hazmat/index.astro`, `src/lab/r3/hazmat/`, `public/lab/r3/hazmat/` (font, glimpse.webp, og.jpg).
- `src/pages/lab/r3/workshop/index.astro`, `src/lab/r3/workshop-sierra/` (`styles.css`, `main.js`, `lqip.json`, `photos.py`).
- `public/lab/r3/workshop/`: `glimpse.webp`, `og.jpg`, `hub.webp`, `order.webp`, `grain.png`, `fonts/`, all mine. `photo/` is the image desk's and I only read from it.
- `lab/r3/papa/retired/`: the old illustration pipeline (`bake/`, `points.json`), moved out of `src`. Nothing imports it. Delete it whenever you like.
- `lab/r3/papa/screens/` (not in git): motion sheets `hazmat-desktop`, `hazmat-phone`, `workshop-desktop`, `workshop-phone`, and stills named `*-still-*`. `retired-illustrations/` there holds the old drawn plates and the stills of the drawn room, moved rather than deleted.
