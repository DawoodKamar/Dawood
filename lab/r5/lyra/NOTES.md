# Lyra · The last click

**I’d submit [v9](http://127.0.0.1:4321/lab/r5/lyra/v9/).** On a phone, tap **Work** to see the original booking choice. Pull the red pointer to **Dec ’24** for the form that opened in place. Or start with the counter, choose **2.4%** and follow **March 2025** to the booking page without its menu. [Compare v9 and v8](REVIEW-9.html) at six points along the page.

| v9 | Phone at 390 × 844 | Desktop at 1440 × 900 |
| --- | --- | --- |
| First screen | [Phone](screens/v9/first-390.png) | [Desktop](screens/v9/first-1440.png) |
| Name to sign-off | [Eight scenes](screens/v9/phone-scenes.webp) | [Eight scenes](screens/v9/desk-scenes.webp) |
| Squirro through five dates | [Phone crops](screens/v9/dates-390.webp) | [Desktop crops](screens/v9/dates-1440.webp) |
| Counter, arc, loupe and contact | [28 seconds](screens/v9/motion/motion-390.webm) | [28 seconds](screens/v9/motion/motion-1440.webm) |
| All three doors, both ways | [13 seconds](screens/v9/motion/doors-390.webm) | [13 seconds](screens/v9/motion/doors-1440.webm) |
| The camera passes through the drums | [Phone frames](screens/v9/shutter-chromium-390.webp) | [Desktop frames](screens/v9/shutter-chromium-1440.webp) |
| Same opening in Chromium, WebKit and Firefox | [Phone](screens/v9/three-phones.webp) | [Desktop](screens/v9/three-desktops.webp) |
| v8 beside v9 | [Phone](screens/v9/v8-v9-phone.webp) | [Desktop](screens/v9/v8-v9-desktop.webp) |
| Sol v6, Sol v7, Lyra v8 and Lyra v9 | [Phone](screens/v9/round5-phone.webp) | [Desktop](screens/v9/round5-desktop.webp) |
| Earlier entries | [Phone](screens/v9/against-earlier-phone.webp) | [Desktop](screens/v9/against-earlier-desktop.webp) |
| Jury calibration sites | [Phone](screens/v9/against-winners-phone.webp) | [Desktop](screens/v9/against-winners-desktop.webp) |

## One instrument, five sentences

A torque wrench once told Dawood when a wheel was ready.
Today he builds Squirro’s website, directs AI agents and decides when to ship.
The tally counter hanging from his name reads 51 forms per thousand page views, up from six.
Pull it back to see what a visitor could do on Squirro’s site at each measured quarter.
Look through the counter window to see how he checks a release, then follow the turning years back to the van.

## What changed after round 5b

- **[Role and proof](screens/v9/comparison.json).** On the phone the exact role moved from y711 to y171, below the name. The drag hint moved from y196 to y460 beside the scale. The first screen still fits the company, ownership, three rates, units, dates, CV and contact.
- **[From carousel to evidence](screens/v9/v8-v9-evidence.webp).** One real capture fills the width. A large date and a short caption explain the detail in view. Drag the scale, swipe the picture, tap a date or use the arrow keys. Full capture opens the 1440-pixel source and restores focus on close. The counter and date selector agree in both directions for [the three measured quarters](screens/v9/readings.webp). The December captures add context without inventing new rates. The dates identify captures. Individual changes could have shipped earlier.
- **[Inspection and navigation](screens/v9/v8-v9-large.webp).** The loupe has an underlined text control. It precedes the photo on phones. An opaque strip at the bottom keeps navigation in reach and leaves when the portrait arrives. The page reserves room for focused controls. At scroll 1900 the inspection key and dock no longer overlap at either review size.
- **[Contact and sign-off](screens/v9/v8-v9-contact.webp).** A matte case lets a little of the mechanism show through. Flat white fields leave the red button as the only bright control. The supplied portrait and original lake remain intact. The final name uses the opening logotype.
- **[Motion](screens/v9/curves.json).** The 320 ms and 800 ms movements share one curve. Raising the carry window to 120 ms keeps the quick pull alive through a brief pause. In the [finger traces](screens/v9/carry-v9.json), lifting after 95 or 115 ms carried through to 006. After 135 ms the same pull stayed at 024. The [swing settles](screens/v9/physics.json) in 320 ms.

I kept Workshop’s hold gesture and its van, Rogue’s interactive proof, Relic’s single object, Ember’s type and per-thousand reading, Nova’s drums, and Uniform’s dated evidence. The [five website captures](../../r3/research/squirro-wayback/EVIDENCE.md) document what was visible. The [brief](../../BRIEF.md) supplies the reported rates. A capture alone cannot establish which change produced a particular lift. The [counter stills](IMAGES.md) depict a fictional instrument.

## The door measurement

I used the current shared rooms for both versions. The [same Chromium test](qa9/travel.mjs) made two round trips through each door at each size. It used the room’s Back link in Workshop, Escape in Hazardous waste and browser Back in Chemistry. The phone used the iPhone 13 touch profile at 3× and the desktop used 1×. Each sample is the largest frame interval from 100 ms before Astro’s swap event to 325 ms after it.

| Largest interval at the swap, median of six trips | v8 | v9 |
| --- | ---: | ---: |
| Phone, entering | 100.0 ms | 50.0 ms |
| Phone, returning | 66.6 ms | 16.8 ms |
| Desktop, entering | 91.7 ms | 25.0 ms |
| Desktop, returning | 66.7 ms | 16.8 ms |

In [v8](screens/v9/baseline-v8.json) all 24 swaps had a gap of at least 50 ms. In [v9](screens/v9/swaps-final.json) 19 of 24 were at or below 33.4 ms. The other five reached about 50 ms on entry while the photograph was fully open. All 12 returns restored the exact scroll coordinate and focused door. In a separate 1440px Workshop return trace, synchronous style and layout inside the router’s scroll restoration fell from [82.9 ms](screens/v9/trace-control.json) to [7.2 ms](screens/v9/trace-final.json). The [summary](screens/v9/timings.json) separates the two measurements.

The photograph starts on the pressed crop. The loader decodes the next image and places the flight layer in the next document before the swap. Once the photo covers the screen, the outgoing scene yields its place to a box of exactly the same height. The original nodes remain available if navigation stops. Below the fold, the browser can skip unseen sections. Saved border boxes keep the door in place while those sections return. None of the shared room sources changed.

**Remaining limits.** Chemistry had a separate 217–300 ms Chromium frame after the reveal, when its graphics started in the headless browser. In a second comparison using Playwright WebKit on Linux, the largest intervals over the *whole* phone trip fell from [510 ms entering and 238 ms returning](screens/v9/swaps-webkit-v8.json) to [302 ms entering and 95 ms returning](screens/v9/swaps-webkit.json). WebKit still paused while mounting the room behind the open photograph. I did not test a physical iPhone.

## Further checks

- **Fit.** At 50 sizes from 360 to 1920 px, [normal](screens/v9/widths-normal.json) and [reduced](screens/v9/widths-reduced.json) motion had no horizontal overflow, text below 13 px or touch targets below 44 px. The [phone body copy](screens/v9/chromium-opening.json) begins at 16 px. The live reading link cleared the dock by at least 19 px across [540 dimensions](screens/v9/receipts.json). At Work the lowest date control cleared the dock by at least 10 px in 65 screen and safe-area combinations in [Chromium](screens/v9/clearance-chromium.json) and [WebKit](screens/v9/clearance-webkit.json).
- **Reading.** With all sections rendered, [Chromium](screens/v9/full-chromium.json) counted 228 words on the phone and 230 on desktop, with a maximum of 236 across the states tested. [WebKit](screens/v9/full-webkit.json) topped out at 235. Counts exclude the three form labels. [All 33 keyboard stops](screens/v9/keyboard.json) were clear at both review sizes. [Eight axe scans](screens/v9/axe.json) returned zero violations. I checked contrast separately across [608 text regions at 34 sizes](screens/v9/contrast.json). The minima were 4.64 to 1 for body text and 3.36 to 1 for large type.
- **Controls.** I checked [the arc and full-size viewer](screens/v9/arc-chromium.json), [WebKit touch and keyboard controls](screens/v9/arc-webkit.json), [the release counter](screens/v9/gate.json), [links and metadata](screens/v9/links.json), and [validation, local POST and thanks](screens/v9/trips-normal.json). The same flows passed in [reduced motion](screens/v9/trips-reduced.json) and WebKit with [motion on](screens/v9/webkit-normal.json) and [motion reduced](screens/v9/webkit-reduced.json). I did not send any live Netlify submissions.
- **Travel.** [Chromium](screens/v9/flight-chromium.json) and [WebKit](screens/v9/flight-webkit.json) opened all three photographs and returned to their original crops. I checked [Back and Forward](screens/v9/history-chromium.json), [refresh](screens/v9/history-webkit.json), [Next experience](screens/v9/next-webkit.json) and [changing orientation](screens/v9/resize-chromium.json). Switching reduced motion on during an interrupted departure restored the original input, focus and position in [Chromium](screens/v9/interrupt-chromium.json) and [WebKit](screens/v9/interrupt-webkit.json).
- **On the front page.** [Phone at 3×](screens/v9/profile-3.json) recorded a 95th-percentile frame interval of 16.8 ms for the counter and first scroll with zero recorded layout shifts. At 1×, [one run](screens/v9/profile-1-initial.json) had an opening frame of 100 ms and a control frame of 50.1 ms. The [repeat](screens/v9/profile-1.json) peaked at 16.8 ms. [Unique image and font payload](screens/v9/weight.json) was 1,411,564 bytes on the development server.

## What I would score

The four v8 scores are the jury’s round 5b results. The v9 column is my estimate. I was optimistic on v8, so I started with the actual votes and allowed a small gain for the findings I could reproduce and fix.

| Lens | v8 jury | v9 estimate | What I see against the anchors |
| --- | --- | --- | --- |
| [Art direction](../jury/r5b-ad.md) | 7.50 | 7.65 | The repeated arc gives the second screen as clear a composition as the first. I’d put it above Herasymenko at 7.34 and Carter at 7.50. The Neo screenshot still has less character than the van. |
| [Creative development](../jury/r5b-dev.md) | 7.45 | 7.55 | The faster return and the thumb-driven archive move it just past Carter at 7.50 for me. Artemii at 7.15 remains the smoother reference for uninterrupted frames. |
| [Mobile and UX](../jury/r5b-ux.md) | 7.70 | 7.80 | The job, result and contact are easier to find than on the two reference portfolios at 7.45 and 7.55. Sol’s fan still looks easier to pull at first glance. |
| [Neon](../jury/r5b-neon.md) | 8.16 | 8.24 | I’d put it close to Garcy at 8.22, above the 8.14 line. The case and archive now share the counter’s material and scale without extra chrome. |

The anchor sheets use the jury’s own saved frames. The phone order is Lyra, Yehor Herasymenko, Carter Ogunsola, Artemii Lebedev and Garcy. The desktop sheet omits Carter, for which the jury had no usable desktop frame.

## Previous recommendation before round 5b

**I’d submit [v8](http://127.0.0.1:4321/lab/r5/lyra/v8/).** Start on a phone. Pull the counter to **2.4%** and tap **March 2025** on the arc. The Squirro archive opens on the booking page for that month. The [comparison viewer](REVIEW-NEXT.html) switches between v5, v6, v7 and v8 with a click or the arrow keys.

| v8 | 390 × 844 phone | 1440 × 900 desktop |
| --- | --- | --- |
| First screen | [Phone](screens/v8/first-390.png) | [Desktop](screens/v8/first-1440.png) |
| From the name to contact | [Eight scenes](screens/v8/phone-scenes.webp) | [Eight scenes](screens/v8/desk-scenes.webp) |
| Counter, capture, loupe and form | [27 seconds](screens/v8/motion/motion-390.webm) | [27 seconds](screens/v8/motion/motion-1440.webm) |
| All three doors, both ways | [13 seconds](screens/v8/motion/doors-390.webm) | [14 seconds](screens/v8/motion/doors-1440.webm) |
| Through the counter window | [Nine frames](screens/v8/timed-chromium-390.webp) | [Nine frames](screens/v8/timed-chromium-1440.webp) |
| v5 to v8 | [Compare phones](screens/v8/versions-phone.webp) | [Compare desktops](screens/v8/versions-desktop.webp) |
| Chromium, WebKit and Firefox | [Compare phones](screens/v8/three-phones.webp) | [Compare desktops](screens/v8/three-desktops.webp) |
| Earlier entries | [Phone](screens/v8/against-earlier-phone.webp) | [Desktop](screens/v8/against-earlier-desktop.webp) |
| Jury’s calibration sites | [Phone](screens/v8/against-winners-phone.webp) | [Desktop](screens/v8/against-winners-desktop.webp) |

## The idea in five sentences

The click of a torque wrench used to tell Dawood when a wheel was ready.
Today he builds Squirro’s website, directs AI agents and decides when to ship.
A cobalt tally counter hangs from his name and reads 51 form submissions per thousand page views, up from six.
Pull it back through three quarters and each reading leads to a real capture of the website.
Look through the counter window to see how he checks the work, then follow the sound of the drums back to the van.

## What changed after the jury

| Saved pass | Decision after reviewing both sizes |
| --- | --- |
| [v6](http://127.0.0.1:4321/lab/r5/lyra/v6/) | Put the name, object and rates above the introduction on phones. Moved the other headings and footer to mixed-case Mona Sans. Flattened the dock, moved sound to the footer and cleared the dock at contact. Shortened the gear photograph and rebuilt the form as a translucent instrument. Started each door on its own photograph. On a phone the single-line name still felt tight, and a slow WebKit swap could lose the full frame of the orange drum. |
| [v7](http://127.0.0.1:4321/lab/r5/lyra/v7/) | Stacked the phone name, extended the wire through the second O and turned the case so it sits below the name. Aligned the desktop copy to the knurled wheel. The drag speed now changes the swing even on a quick flick. Held the fully opened photograph until the destination was ready. Brought the original lake photograph into the contact scene. The scale still needed a separate line for units. |
| [v8](http://127.0.0.1:4321/lab/r5/lyra/v8/) | Printed the units along the arc. A pull replaces them with [one result and its date](screens/v8/readings.webp). The needle tracks the finger continuously while the drums seat on the nearest real reading. The shorter gear scene opens through the chrome window of the same counter. Adjusted landscape spacing, link targets and contrast over the photographs. |

Workshop supplied the hold gesture, the van and the idea that a sound should confirm a physical action. Rogue made the proof itself a control. Relic gave a single object room to breathe. Ember supplied Mona Sans, the per-thousand formulation and the idea of using the O. Nova supplied the drums and glass. Uniform showed how much a dated screenshot can explain.

The supplied portrait already has a transparent background. I kept the full source portrait, left Dawood’s face untouched and placed the original site’s lake photograph behind him in CSS. The [instruments](IMAGES.md) are fictional. The [dated site captures](../../r3/research/squirro-wayback/EVIDENCE.md) show what changed on the site. The conversion figures are from the [project brief](../../BRIEF.md).

## How I’d score the revisions

Only the first row records a [jury vote](../jury/ROUND5-RESULT.md). I overestimated v5 before the vote, so I used the four actual scores as the starting point. The other rows are my estimates. Neon uses its own scale with a line at 8.14.

| Pass | Art direction | Creative development | Mobile and UX | Neon |
| --- | ---: | ---: | ---: | ---: |
| v5, jury | 7.34 | 7.20 | 7.55 | 8.10 |
| v6, estimate | 7.40 | 7.30 | 7.60 | 8.15 |
| v7, estimate | 7.55 | 7.50 | 7.70 | 8.25 |
| v8, estimate | 7.70 | 7.65 | 7.80 | 8.40 |

I’d put v8 above the [7.41 Herasymenko and 7.51 Ogunsola anchors](../jury/BASELINE.md) for how directly the opening object explains the work. A hiring manager can see the company, responsibility, rates and dates without touching it. The click, enlarged pixels, release count and moving years give the rest of the visit a consistent feel. The biggest risk is the middle of the page. The actual product screenshots have less visual drama than the calibration sites’ films, especially at phone width. I kept them large and inspectable because they let a reader judge the work.

## What I verified on v8

- **Fit and reading.** [Normal](screens/v8/widths-normal.json) and [reduced](screens/v8/widths-reduced.json) motion at 50 sizes from 360 to 1920 pixels. No horizontal overflow. At [390 and 1440](screens/v8/chromium-opening.json), body text starts at 16 px and visible links are at least 44 px high. The smallest labels are 13 px. Across 540 layouts, [before](screens/v8/rows.json) and [after selecting a result](screens/v8/receipts.json), the tightest gap above the dock was 18 px.
- **Access.** [Keyboard traversal](screens/v8/keyboard.json) and [eight axe checks](screens/v8/axe.json) covering the page, enlarged capture, form and thanks at both sizes. No recorded violations. I also [sampled 410 text regions](screens/v8/contrast.json) over imagery at 23 sizes. Minimum contrast was 4.74 for body text and 3.37 for large text.
- **Motion.** [320 and 800 ms with one expo-out curve](screens/v8/curves.json). The [swing](screens/v8/physics.json) settled within 320 ms. The [release counter](screens/v8/gate.json) and year drums run as their sections enter view. [Chromium](screens/v8/engraved-chromium.json) and [WebKit](screens/v8/engraved-webkit.json) both registered taps across the curved dates. The [dated capture](screens/v8/dated.json), loupe and [slow image recovery](screens/v8/edge.json) worked.
- **Doors.** All 24 round trips restored the exact scroll position and focused door. See Chromium [normal](screens/v8/trips-normal.json) and [reduced](screens/v8/trips-reduced.json), WebKit [normal](screens/v8/webkit-normal.json) and [reduced](screens/v8/webkit-reduced.json). Separate traces in [Chromium](screens/v8/flight-chromium.json) and [WebKit](screens/v8/flight-webkit.json) recorded the first photographic layer within 4–20 ms of navigation preparation and showed the full crop before the fade. Slow swaps can hold that frame longer. Firefox was checked visually.
- **Frames and weight.** In local Chromium at [1×](screens/v8/profile-1.json), [2×](screens/v8/profile-2.json) and [3×](screens/v8/profile-3.json) density, the longest sampled drag or scroll frame was 16.8 ms. One opening frame at 2× took 33.4 ms. No recorded layout shifts or long tasks. [Unique images and fonts](screens/v8/weight.json) totalled 1.45 MB.
- **Scope.** These were simulated phone viewports on the existing development server. I tested form validation, a local POST and the thank-you route. Live Netlify delivery and physical phone performance remain unverified. I checked [links and metadata](screens/v8/links.json), registered all three versions, captured their gallery shots and checked [113 v5 hashes](sessions/v5.sha256). The browser harness filtered unrelated development reloads while other studios were saving files.

---

## Archive of the first jury submission, v1–v5

I would put [pass five](http://127.0.0.1:4321/lab/r5/lyra/v5/) in front of the jury. On a phone, read the first two lines, hold the blue counter, then release it. Tap **2.4%** and follow **See March 2025 capture**. The [local comparison](REVIEW.html) switches between all five first screens at both sizes.

| Review | Phone, 390 × 844 | Desktop, 1440 × 900 |
| --- | --- | --- |
| First screen | [PNG](screens/v5/first-390.png) | [PNG](screens/v5/first-1440.png) |
| Whole page | [Scenes](screens/v5/phone-scenes.webp) | [Scenes](screens/v5/desk-scenes.webp) |
| In motion | [26 seconds](screens/v5/motion/motion-390.webm) | [26 seconds](screens/v5/motion/motion-1440.webm) |
| All three round trips | [12 seconds](screens/v5/motion/doors-390.webm) | [13 seconds](screens/v5/motion/doors-1440.webm) |
| All five passes | [Compare](screens/passes-phone.webp) | [Compare](screens/passes-desk.webp) |
| Earlier entries | [Compare](screens/v5/against-earlier-phone.webp) | [Compare](screens/v5/against-earlier-desktop.webp) |
| Jury’s calibration sites | [Compare](screens/v5/against-winners-phone.webp) | [Compare](screens/v5/against-winners-desktop.webp) |

## The idea in five sentences

Dawood used to finish wheel nuts with the click of a torque wrench.
Today he runs Squirro’s website, directs AI agents and decides when to ship.
A cobalt counter hangs from the second O in his name and shows how submissions rose from 6 to 51 per thousand page views.
Drag it to a quarter and you can open a screenshot from that time.
Follow the click inside the mechanism, through the checks Dawood runs and back to the van where he needed his first work-order app.

## The first read

“I build squirro.com and own conversion. I’m a one-person web team with AI agents.” The exact title, three rates, dates, units, CV and contact link are visible before scrolling at both review sizes. The rightmost key stays under the thumb. Nothing depends on turning the counter. The normal first screen leads into a 234-word account, counting visible main text in Chromium and excluding the three field labels.

The cool white ground, drawn capitals, knurled wheel and key edges put the visitor at the workbench in daylight. The red press moves separately from the housing. A strip of the second O passes in front of the chrome loop. The shadow shifts as the weight swings. [All three positions](screens/v5/positions-390.webp) use the same pivot.

## What carried over

- **Workshop** gave me the hold gesture, Archivo, the van at night and a reason to make sound optional. Its wrench clicks when the user has done something. Here the sound marks a real reading. The rooms share the same audio preference.
- **Rogue** made the data itself the object. **Ember** supplied the per-thousand formulation, the idea of using the O, and Mona Sans. The O now carries the instrument.
- **Relic** established how much room one photographed object deserves. **Nova** supplied the drums and glass. I used the original workshop van on both sides of that threshold.
- **Uniform** put dates and screens together. **Whiskey** demonstrated a behaviour. The visitor can turn through the archived site, magnify the launch page and exchange the PR count for the test count.
- **The first round’s three-trade story** suggested a way out of a résumé timeline. “My first user was me” takes us from the CI check to software Dawood needed when he was fixing trucks.

The four generated [instrument stills](IMAGES.md) depict a fictional object. The site calls out the generated imagery. The portrait is a smaller copy of the supplied photo. The [site captures](../../r3/research/squirro-wayback/EVIDENCE.md) and the Neo screenshot are real.

## Five saved passes

| Version | Change and decision |
| --- | --- |
| [v1](http://127.0.0.1:4321/lab/r5/lyra/v1/) | Black lettering, a floating counter, a straight date scale and a dark dock. The measured result was clear. The masthead felt separate from the instrument. |
| [v2](http://127.0.0.1:4321/lab/r5/lyra/v2/) | Hung the counter from the blue name on desktop, built a row of keys, added a swipeable archive and made the photographs travel through the doors in both directions. The phone still had a detached object. |
| [v3](http://127.0.0.1:4321/lab/r5/lyra/v3/) | Threaded the chrome loop through the O on the phone. Removed the utility row, introduced the opening two lines, built the two-pixel lens and brought the counter back for 217 PRs. The straight scale still felt separate from the swing. |
| [v4](http://127.0.0.1:4321/lab/r5/lyra/v4/) | Curved the scale around the pivot. Added a moving needle, momentum, a short settle, hold to rewind and release to replay. The title was too far from the intro and turning the scale ended at the number. |
| [v5](http://127.0.0.1:4321/lab/r5/lyra/v5/) | Grouped the title with the intro. Gave each quarter a link to its own dated screen, added two more archive captures and made the second counter switch units. Simplified the copy and lightened the edges of the studio lighting. |

Each route and its thank-you page are separate. I kept the designs and fixed two interaction defects in place after comparing them. In v1 a child capture event could interrupt a drag. In v3 and v4 WebKit could darken the second counter’s digits. Moving the blend to the photograph alone keeps the digits white. [Chromium](screens/passes-chromium.webp) and [WebKit](screens/passes-webkit.webp) show all five together.

## Where the proof stops

- The [three readings](screens/v5/history.webp) are **0.6%, 2.4%, 5.1%** in Q2 2024, Q1 2025 and Q3 2025. The drums express those rates per 1,000 page views. They print only 006, 024 and 051. The May, March and September screenshots document the site during those quarters. The December 2024 and December 2026 screens show the booking form and the Demo Center. The redesign and continuous testing overlapped. No individual change gets credit for the whole increase.
- [Inspect two pixels](screens/v5/controls.webp) samples the actual 2,000 × 1,028 screenshot. At full zoom the glass shows twenty source pixels across, with a two-pixel bracket for scale. Only the historical launch review compared all 33 pages against prototypes.
- The side project is explicitly labelled. **217** counts pull requests through CI in ten weeks. **707 to 1,628** counts passing tests over four weeks. The caption changes with the units. The 37-minute outage explains why the page-opening check exists.

## Timing and room continuity

The server renders the finished reading, the text and the controls immediately. On first entry the drums run through the two changes in 900 ms. A single press settles in 320 ms. The lens, the second counter and the moving reflection take 800 ms. Scrolling stays native, and the archive yields to vertical movement. Reduced motion leaves the final reading and every control visible.

The [door sequence](screens/v5/doors.webp) uses the shared room history, focus restoration, sound and glitch. On browsers with View Transitions the photograph expands from its measured crop over 710 ms. The return plays the same path backwards. The van meets the actual workshop image. The other two doors go through the drums and glass into the matching colour and material of the room. I left the shared room code intact. I would keep the key dock on the front page and the existing Back control in the rooms.

## My scores

These are my estimates against the [jury baseline](../jury/BASELINE.md). Design carries 40%, usability 30%, creativity 20% and content 10%. The jury has yet to vote on these entries.

| Pass | Design | Usability | Creativity | Content | Weighted |
| --- | ---: | ---: | ---: | ---: | ---: |
| v1 | 6.80 | 7.00 | 6.90 | 7.30 | 6.93 |
| v2 | 7.10 | 7.30 | 7.30 | 7.40 | 7.23 |
| v3 | 7.45 | 7.30 | 7.55 | 7.50 | 7.43 |
| v4 | 7.60 | 7.40 | 7.70 | 7.60 | 7.56 |
| **v5** | **7.60** | **7.70** | **7.80** | **7.90** | **7.70** |

I would bet on v5. The strongest competition in the supplied set is Carter Ogunsola at 7.51 for the playfulness of a single object, and Yehor Herasymenko at 7.41 for economy of type. Garcy at 7.31 and Artemii Lebedev at 7.27 get more atmosphere from full-screen film. The Lyra phone carries more labels, and the form is the most conventional part of the page. The advantage is that the object, the measurement and the route to evidence are one gesture. A hiring manager can also read the result immediately, skip the gesture and open the CV.

The comparison sheets use the jury’s own captures, scaled to fit. The phone sheet goes from Lyra to Yehor, Carter, Artemii and Garcy. The desktop sheet omits Carter because the jury’s desktop capture could not render the WebGL scene.

## What I checked

- **Responsive layout.** [50 viewport sizes](screens/v5/widths-normal.json) from 360 to 1920 px and [the same set with reduced motion](screens/v5/widths-reduced.json). Smallest text 13 px. No horizontal spill or undersized standalone controls. [540 aspect and size combinations](screens/v5/rows.json) checked again with the [dated link showing](screens/v5/receipts.json). Minimum clearance above the keys was 18 px at rest and 6 px with the link.
- **Accessibility.** [Keyboard traversal](screens/v5/keyboard.json) and [eight axe scans](screens/v5/axe.json) of the poster, open capture, form and thanks at both sizes. Zero automated violations. The image backgrounds needed a separate [contrast check](screens/v5/contrast.json). Across 121 sampled text regions at 11 widths the lowest ratios were 3.77 for large type and 4.87 for body type.
- **Interaction.** [Hold and release](screens/v5/rewind.json), [date selection](screens/v5/dated.json), [unit changes](screens/v5/gate.json), [rendered digits](screens/v5/readouts.webp), [slow image load and native scroll](screens/v5/edge.json). The checks exercise touch, mouse, keyboard, motion preference changes and the enlarged image dialog.
- **Room returns.** All 24 trips restored the selected door’s focus and exact vertical position, with no recorded console errors. See Chromium [normal](screens/v5/trips-normal.json) and [reduced](screens/v5/trips-reduced.json), WebKit [normal](screens/v5/webkit-normal.json) and [reduced](screens/v5/webkit-reduced.json). I checked [Firefox phone](screens/v5/firefox-390.png) and [desktop](screens/v5/firefox-1440.png) as stills.
- **Frames.** Local Chromium at 390 × 844 and [1×](screens/v5/profile-1.json), [2×](screens/v5/profile-2.json) and [3×](screens/v5/profile-3.json) density. The sampled interaction and scroll runs had a median frame interval of 16.7 ms, no interval over 25 ms and no recorded layout shift or long task. The Astro dev toolbar fetches images again for its audit. The local totals include these requests.
- **Delivery limits.** These are emulated viewports. Physical phone performance and live Netlify delivery remain unverified. The form passed validation, local POST and thank-you navigation. I opened the CV and Thoughts and [matched external destinations](screens/v5/links.json) to the approved list. I used the existing development server without a production build. Some recordings filtered unrelated Vite reloads in the test browser while other studios were writing files.
