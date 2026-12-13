# Sol v6 · Canary

[Open the page](http://127.0.0.1:4321/lab/r5/sol/v6/) · [Phone](screens/final-390.png) · [Desktop](screens/final-1440.png) · [Compare covers](../study/compare.html)

The original canary yellow returns to the cover and closing form. The colour is the only design variable. Both editions use the same new fan, torn photograph, room return, three keys, wider section type, dated requests, receipt, side-project block and neutral portrait. Each has its own URL, share card, icon, theme colour and form destination.

I prefer [v5 on cream](../v5/REVIEW.md). On yellow the black name feels particularly close to lettering on a service van. On cream I see the fan and the conversion reading sooner.

## Evidence

[Phone tour](motion/tour-390.webm) · [Desktop tour](motion/tour-1440.webm) · [Workshop round trip](motion/workshop-390.webm) · [Workshop frames](motion/workshop-390.webp) · [Full phone](screens/final-390-full.webp) · [Full desktop](screens/final-1440-full.webp)

[Layout](sweep.json) covers 1,585 viewports. [Access](access.json) records the contrast samples. [Interactions](test-all.json), [dock and annotation](attention.json), [18 direct returns](routes.json), [longer room visits](chain.json) and [printer, drafts and zoom](extra-all.json) passed in Chromium. In the [one-run timing check](measure/v6-compare.json), the first scroll after dragging stayed at or below 16.8ms on phone and desktop. Desktop drag had a 16.8ms p95 and a 50.0ms peak. A [fresh-tab swipe](measure/v6-first-scroll.json) during the initial movement reached 33.3ms and kept the motion buffer until 351ms after the last scroll. The [image handoff](measure/handoff.json) was also checked with a delayed image. The POST was intercepted locally. Live delivery, physical iPhone and Safari remain unverified.
