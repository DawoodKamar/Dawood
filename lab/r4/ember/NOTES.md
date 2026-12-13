# Ember · The words remember

[Front](http://127.0.0.1:4321/lab/r4/ember/) · [Before the web](http://127.0.0.1:4321/lab/r4/ember/#past) · [Thanks](http://127.0.0.1:4321/lab/r4/ember/thanks/)

## The idea in five sentences

Dawood’s name has two blue o’s.
His face, work and three conversion readings share the first screen with a smaller O containing a photograph.
That link leads to three words he uses today, each paired with one from his past.
The O in each earlier word holds a glimpse of the place where he learned a habit he still uses.
Choose a word and the letter opens onto the room, then closes around its photograph on the way home.

## What changed after the second council

**The first five seconds.** The name stays still. I tightened the greyscale crop of the [original portrait](../../../public/portrait.webp) and kept the original orientation. His gaze already points left, toward his name. The [first-screen link](screens/preview-1440.png) opens a small preview on hover or keyboard focus. Its three images run through once. A [phone tap](screens/preview-390.png) enlarges the van briefly before following the arrow. One tap reaches all the doors. Reduced motion skips the delay and cycling.

**The work.** I shortened the opening line to name the website and interactive demos. “Q2 2024, when I joined” anchors 0.6% to Dawood’s start at Squirro. The 6, 24 and 51 submissions per thousand express the same three rates in everyday units.

**The record.** The [May](../../r3/research/squirro-wayback/home-2024-05.png) and [December](../../r3/research/squirro-wayback/home-2024-12-modal-demo-form.png) 2024 captures bracket the September change to a form that opened on the homepage. The shared caption dates that change and describes continuous A/B testing. The images keep their capture dates. The top 60% shows the button and the form, and each opens the full capture. The [archive](../../r3/research/squirro-wayback/EVIDENCE.md) cannot date the email-first step, so the copy describes the form today. The Demo Center and Neo remain under “Since the last reading.”

**Approval.** Agents audit about 220 Squirro pages a week. Deploys wait for Dawood’s approval. The blue section locates the 37-minute outage on his side-project platform and explains the resulting check. That platform has its own entry beside Squirro and Freelance. SCG credits the designer.

**Navigation.** The [phone menu](screens/menu-390.png) keeps Dawood’s mark and name. The [contact section](screens/contact-390.png) ends with LinkedIn and CV under Send and sizes itself to its contents. The [return stamp](screens/returned-1440.png) sits on the second desktop grid column or the phone’s left margin. The focus outline meets the horizontal rules and clears the letters and arrow at both ends.

## Type and colour

Mona Sans carries the name, figures and small labels. Its broad counters leave room for pictures inside the O. A single shift of weight passes emphasis from “The AI proposes” to “A person applies.” The numbers stay still. Warm white `#f7f7f2` and near black `#111210` give the text contrast. Ultramarine `#302cf1` connects the name, the latest reading and each doorway.

## Three words, three rooms

| At rest | Chapter | Connection |
| --- | --- | --- |
| TEST · TITRATION | [Chemistry B.Sc., 2009–2014](http://127.0.0.1:4321/lab/r3/chemistry/) | Measuring how a form change affects submissions |
| SHIP · TRANSPORT | [Hazardous waste, 2016–2018](http://127.0.0.1:4321/lab/r3/hazmat/) | Documenting waste, then documenting releases |
| SPEC · TORQUE | [Truck mechanic, 2018–2023](http://127.0.0.1:4321/lab/r3/workshop/) | Following specs and writing them. The same row now covers software since 2018 and the van’s work-order app replacing a fleet’s JotForm setup. |

The photographs are visible at rest on [desktop](screens/doors-1440.png), [phone](screens/doors-390.png) and with [reduced motion](screens/reduced-390.png). On hover or keyboard focus, unshared letters fade in the first 28% of the movement. The remaining letters clear the space as the earlier word enlarges. They share a baseline. I sampled the three morphs frame by frame at 390 and 1440. TRANSPORT kept at least 14 px clear of the arrow disc at 390.

A tap opens the resting O directly. A click or Enter can open the enlarged O. One blue rim starts at the weight of the letter and thins to a pixel as the photograph opens onto the flask, placard or van beacon. The title arrives as the opening clears the room. Back reverses the 620 ms transition and restores the word pair, scroll position and focus. An invisible box over the photo gives the shared router a real target even after a room reload. All three links go directly to the shared rooms.

## Editing budget

**253 words** at 390 and 1440 with both motion settings. Counted whitespace-separated words in the rendered main element, including headings, dates, both door words, captions and Send. Excluded the three field labels, navigation links and footer. The phone adds two navigation links under Send.

I replaced the three-date timeline with one illustrated change. The June demo-page layout and May interactive-tour milestone remain in the archive. I kept 217 PRs through CI and the French receptionist’s 52/60 test result, and cut the platform’s separate test-count series. This made room for the scope of the A/B tests and the work-order app’s use beyond Dawood’s own business.

## Self-assessment

| Measure | /10 | Judgement |
| --- | ---: | --- |
| Hiring manager | 9.0 | Ownership, start date and the conversion measure read together. The CV still carries most of the engineering detail. |
| Design | 8.9 | The mark, small photograph and opening letter now have the same shape. The archive introduces a busier palette for one short stretch. |
| Usability | 8.9 | One tap reaches the words and one opens a room. Reading small details in the historical captures takes another tap. |
| Creativity | 8.9 | The opening grows directly from the photo in a letter. The glass flask is harder to recognise than the placard at phone size. |
| Content | 8.8 | The caption separates capture dates from the change and the outage has an owner. The shorter account shows less of the conversion programme. |
| Weighted jury estimate | 8.89 | Design 40%, usability 30%, creativity 20%, content 10%. |

## Recordings and checks

- First screens at [1440 × 900](screens/first-1440.png) and [390 × 844](screens/first-390.png). Full pages at [1440](screens/full-1440.png) and [390](screens/full-390.png).
- Re-recorded the [wide](screens/motion/ember-wide-sheet-01.png) and [phone](screens/motion/ember-phone-sheet-01.png) motion sheets. The [phone scroll sequence](screens/motion/phone-scroll.png) shows both archive crops, the approval checklist and the shorter contact section.
- [Desktop aperture](screens/motion/aperture-1440.png) and [phone aperture](screens/motion/aperture-390.png) show one rim and the van arriving before the title. Full trips at [1440](screens/motion/portal-1440.webm) and [390](screens/motion/portal-390.webm) start at the hint and enter and return from all three rooms. A few frames during the desktop room swap are uneven under recording.
- Chromium passed 35 widths from 360 to 1920 with both motion preferences. No horizontal overflow, date collisions, or visible type below 13 px. All three rooms returned to the same scroll position and selected link on desktop and emulated touch. Also checked reduced motion with WebGL disabled, a return after a room reload, keyboard focus, Escape, browser Back and the room’s return control.
- Checked menu destinations, empty and whitespace validation, a local form POST, [Thanks](screens/thanks-390.png) and the return. No console errors on the completed trips. Production build, live Netlify delivery, other browser engines and physical phones remain unverified.
