# Nova · Double exposure

[Front page](http://127.0.0.1:4321/lab/r4/nova/) · [Thanks](http://127.0.0.1:4321/lab/r4/nova/thanks/)

## The idea in five sentences

Scrolling down takes you back in time. The first frame gives you Dawood’s job, what he builds, and the change in conversion. His portrait contains a second exposure of the mountains and the first hint of the trees along a Canadian highway. After the work, those trees come back at full size and the road gives way to steel drums and lab glass. Each photograph opens into a room, and one link at the bottom takes you back to today.

## What moves

The dates follow a continuous graduated line. The portrait, skyline, spruce trees, archived screens and later photographs move at different rates using CSS view timelines. Text stays in normal flow at native speed, with no pinning or wheel interception. The phone composition puts the portrait below the proof and shoots each later photograph vertically above its chapter. Reduced motion and browsers without scroll-driven animations get the complete stacked layout. There is no animation loop, canvas, simulated camera shake or intro.

Four corners frame the object that opens each room. Move a pointer inside, or focus the door with the keyboard, and a slit opens to the van’s interior, a Class 9 placard or the liquid line in a flask. On touch, tap the frame or Step inside. The shared transition tears the page along that opening, carries the reader into the existing full room, and restores the exact scroll position and door focus on a direct return. The closing transition uses the shared Switzerland stamp. The preview requires deliberate movement so scrolling past a stationary cursor never fires it.

## Type and colour

Switzer at weight 650 gives the headlines a dense silhouette. Martian Mono at a narrower width separates dates and archive labels from prose. Daylight is #F4F7FA, ink is #0B1520 and the rising number is #1049E4. The only extended dark stretch is the winter call and the move into safety orange. The cool light coming through the flask takes the page back to daylight. The four-ring mark is a sequence of overlapping exposures.

## The edit

**240 words** in Chromium at both sizes, measured from main.innerText split on whitespace, less the three form labels. The title and first proof are present from first paint. The page keeps the three measured quarters, the June 2024 single goal, ongoing A/B work, the 19 shared tours, release discipline, Neo, the outage and the check that followed. The last reported reading was Q3 2025. The later form and Demo Center captures carry December 2026 dates and have no conversion result attached to them. Select a dated caption or use arrow keys, Home and End. The magnifier opens the original-size capture.

SCG, the French receptionist and the mechanics’ work-order app show range. The remaining projects, full technology list, broader Squirro work and education detail stay in the CV. No costume swaps, invented screenshots, always-running effects, isolated test attribution or unverified performance claims. The only generated pictures are atmospheric plates. The face is the supplied photograph. Sources, prompts and export instructions are in [IMAGES.md](IMAGES.md).

## Checks and reservations

- Tested 21 widths from 360 to 1920 px in Chromium. No horizontal overflow, three headline lines throughout, minimum visible type 13 px. The desktop and mobile first screens, full pages, rooms, evidence and thanks are in [screens](screens/).
- Tested room entry with Enter, return with Escape, the room’s Back control and browser Back. Checked keyboard navigation of all three captures, the CV and Thoughts links, Contact, Back to today and reduced motion. No console errors observed. The shared rooms, CV and Thoughts keep their own chrome and art direction. During checks on the shared dev server, an intermittent return from hazardous waste preserved the exact scroll position but left focus on the document. Three consecutive isolated retests restored both, as did the final reduced-motion pass through all three rooms. Recheck this in the production build.
- Blank submissions fail native validation. The form includes the Netlify form name and honeypot, rejects whitespace-only messages and sent a local POST to the Nova thanks page. Live Netlify delivery and physical phones were outside this test.
- [Motion sheets and recordings](screens/motion/) cover both sizes. The road coming through the trees is the strongest cut. The middle deliberately slows down for the figures, and its type is less distinctive than the photographs. Unwanted hover openings on the phone recording led to the deliberate-pointer rule. Recordings interrupted by a dev-server reload were repeated.
- [Frame sampler](frames.js) runs via `playwright-cli -s=nova run-code "$(cat lab/r4/nova/frames.js)"` in an open Chromium session. It advances one equal distance per requestAnimationFrame for 360 intervals per viewport. Full-screen masks over moving imagery caused a bad desktop pass at 37.9 fps. Stationary gradients over moving photographs brought the next desktop pass to 59.3 fps, p95 16.8 ms, with one 50.1 ms interval. The final pass averaged 60.0 fps at both sizes, p95 16.7 ms desktop and 16.8 ms phone, with zero long tasks. These measurements describe browser frame intervals on this host. Physical device performance can differ.
- Only Nova’s four folders changed. No dependencies added. The production build belongs to the organiser.

## Self-assessment

Hiring manager 8.7/10. Design 8.5, usability 8.5, creativity 8.2, content 8.5. Weighted Awwwards estimate 8.44/10. The strongest case for an interview is the combination of a named funnel, dated evidence and a specific response to a failure. The next test I’d run is whether readers notice that the dated captures are selectable on a small phone.
