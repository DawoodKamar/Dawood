# Rogue

## Three proposals

### A thousand views · selected

An instrument made of a thousand moving pins sits next to Dawood’s name, role and the conversion result. Each pin stands for one page view, and each orange pin for a form submission at that rate. Picking a reported quarter makes six, 24 or 51 pins rise through a wave of graphite. A smaller panel shows the 52 French phone tests that passed and leaves eight pins dark. At the doors the pins part, a photograph comes through and the page opens into the place where he worked.

### Room for two

Give each piece of work two seats, one for the person using it and one for Dawood. A buyer sees a guided product tour while Dawood sees the single piece of software that runs 19 of them. Press the edge of the table to turn it round, keeping the measured result in the middle. Lower down, the other seat belongs to a restaurant employee approving a booking or a mechanic receiving a work order. The last table turns far enough to put you in the van.

### The call

A quiet audio player shares the opening screen with a complete, readable introduction. Three short compositions use the sound of a drop, a stamp and a torque wrench to punctuate the writing. Select a sound and a line of text explains what it meant then and what Dawood checks now. Each passage has a permanent transcript and a silent visual score, with audio entirely opt-in. The last note stretches into the doorway to the corresponding room.

## Built for this round

- [Home](http://127.0.0.1:4321/lab/r4/rogue/) and [thanks](http://127.0.0.1:4321/lab/r4/rogue/thanks/).
- [Desktop](screens/first-1440.png) · [phone](screens/first-390.png) · [desktop full](screens/full-1440.png) · [phone full](screens/full-390.png) · [quarter controls, grid and workshop trip](screens/motion/interaction.webm).
- **240 words** on both screens. The whitespace split of the main element’s inner text gives 243, including the three field labels Name, Email and Message.

### Why the pins

The best evidence that Dawood can build an interactive product demo is to let someone use one. A hiring manager can read the opening without touching anything. Someone who wants to check the arithmetic can press a quarter, then Grid. The same 40 by 25 field turns face up, with spacers every ten columns and five rows. At the last reading a full row of 40 and another 11 are orange.

These are three public rates expressed per thousand views. They say nothing about actual traffic volumes. Only the count carries data. The wave is a sculptural surface, so the visitor can push it around without changing a result. Its height and slope carry no additional measurements. The 2024 interventions are dated separately from the 2026 launch. No individual test gets credit for the aggregate conversion change.

### Type, colour and motion

Switzer throughout, with the shared Martian Mono arrival stamp. The 600 weight, tight three-line claim and near-equal size for the result give the opening two places for the eye to stop. The ground is warm white (#f8f8f5), the type graphite (#17181a). Orange (#fb5709) picks out the measured events, the arrow, the raised pin in the mark and the stops in the headlines. The testing section turns the graphite surface towards you, with 60 positions for the phone evaluations. The eight misses stay visible.

The pin field uses an orthographic projection and a small set of shaded sprites drawn to Canvas 2D. At rest it schedules no frames. It caps the pixel ratio at two and pauses offscreen or in a hidden tab. A WebP rendered from the same field covers first paint and the static fallback. Reduced motion changes the quarter or projection instantly. No point in the text depends on the animation.

### Portal

The same matrix starts to resolve into the photographs at the three doors. A hover or keyboard focus clears the screen of dots. Entering uses the shared tear at the photograph’s centre line, followed by the room’s own place and time. The reverse closes onto the selected photograph and restores keyboard focus. On the front page the return stamp sits in the header area so it cannot cover another door’s label. No new room scripts or shared changes. The portrait stays a real, still photograph. A random change of costume would compete with the only thing moving in the opening.

### Editing

I kept the one-person web team, interactive demos, the 2024 menu and booking changes, continuous A/B testing, shared tour code, Neo launch, performance and accessibility, human approval, the outage and CI check, the two side projects, designer credit for SCG and the work-order origin. I left out archive sliders, project thumbnails, the marketplace, Mac utilities, the server and a second full chronology. The CV and Thoughts use their existing routes. The portrait is the small greyscale derivative from xray, and all three door images come from the shared registry.

### Checks and judgment

- In Chromium, 22 widths from 360 through 1920 had no horizontal overflow or text outside the viewport. Minimum visible type was 13px. The headline held three lines throughout.
- At 1440 and 390, pixel samples at all 1,000 projected centres gave exactly 6, 24 and 51 orange pins. Arrow keys changed the quarter, Tab and Space toggled Grid, and the reduced-motion checks found zero running animations on the front. An 80-frame sample during interaction ran around 17ms per frame on the test machine. This is a local sample.
- All three rooms opened and returned to the correct door on both widths. I also tested Escape, the Back control and browser Back. A second check from the Before the web anchor returned to the same scroll position at 390, 1024 and 1440. No console errors in these checks.
- The local form rejected empty and whitespace-only input and posted the expected fields to the thank-you route. Live Netlify delivery and the production build remain unverified.
- I reviewed both scroll recordings and all six sheets in [motion](screens/motion/). The first screen holds still for the entire opening. On the phone the buttons fit just inside the 844px screen, but smaller heights require scrolling to reach them. The lower copy is quieter than the pin field. The [interaction recording](screens/motion/interaction.webm) shows the movement a straight scroll misses.

**Hiring manager 8.9/10.** Scope, proof and a concrete release failure are quick to locate. A real experiment breakdown would make the evidence stronger if more data becomes available.

**Awwwards 8.2/10.** The sculpture earns its place because you can count it. The lower section is less distinctive and the CV still changes type direction. With more time I’d carry the same typography into the shared destinations and test the wave on midrange phone hardware.

**Phone 8.5/10.** The number lands early, the layout stays readable and the controls work by touch or keyboard. The small grid is easiest to read one block at a time.
