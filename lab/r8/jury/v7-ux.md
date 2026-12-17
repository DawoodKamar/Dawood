## UX: v7 re-check

v7 fixes the five problems I raised on v6 on a phone, and every control I pressed, by day and by night, did something visible. The scale section is the one place it doesn't fully land.

I tested in Chromium with iPhone 13 touch emulation at 390×664, 375×667 and 360×640, then at 1440×900. WebKit isn't installed here, so this is still not real Safari. Screenshots are in `/tmp/claude-1000/jury-ux-r8/` under `v7-*`. The session is closed.

- **Each earlier fix:**
  1. **Replace the sheet stack with real grouped pages: partly fixed.**
     - What works: the wall now shows real captures in four groups (Blog 96, Podcast 24, Solutions 12, Agent catalog 12). Each whole group is a target from 165×60 up to 346×158px. Tapping Blog opens a picker at "43 of 96", with a preview, Previous/Next (which went to 44 of 96), "Open on squirro.com" and Close. Close returns focus to the Blog group (`v7-scale-blog.png`).
     - What doesn't: the heading says "About 590" but the wall says "144 examples", so the number you see is 144, not 590. It is honest, but it doesn't read as 590 in two seconds the way juno's groups did, because their counts added up to the total.
  2. **Visual proof for the three decisions: fixed.**
     - Each of the three decisions has a Before/After segmented control. The selected side is filled blue, so the state is clear, unlike wren's.
     - It sits above an enlarged crop of a real capture marked in pen: the two header buttons, then the email field, then the Demo Center button. Each capture is captioned with its date.
     - Tapping Before or the front sheet swapped the crop and the `aria-pressed` state (`v7-before1.png`). The marks are neutral underlines and circles, with no scrawled commentary, and every crop is readable at 390 wide.
  3. **No more identical pen-link rows closing sections: fixed.**
     - The notes are now inline phrases: "what we say", "which campaigns we run", "release checks" and "one click". Each opens a bracketed note below its paragraph with `aria-expanded=true`.
     - Only "How I got here" keeps the pen-icon row, and it works. There are no "+" or "×" glyphs anywhere.
  4. **The "Week 1…28" ticks: fixed.**
     - The inert ticks are gone. "Try the 28-week plan →" opens an example plan.
     - "Miss this week" changes the bars and the caption: "Week 12 missed. The next three weeks ease back in."
     - Back returns focus to the button that opened the plan.
  5. **Stay light and fit the short screens: fixed.**
     - The day side has 655 visible words over 7,129px, against 532 words over 5,955px in v6 and the target of about 700.
     - At 360×640 and 375×667 there is no horizontal overflow. The opened Phone exhibit, its "Next line" button, all six lights and Day job fit in the first screen; at 360×640 Day job ends at y 632.

  **Grafts:**
  - **Wren's night sketches: work.** Every exhibit has one labelled control that works, and each fits in one screen:
    - Server: "Write at 53 tokens a second" writes a sample passage labelled "simulation".
    - Platform: "Try a release check" ticks through five checks.
    - Phone: "Read a sample call" steps through 5 lines in French with English translations.
  - **Dictation tap feedback: works.** One tap types a sentence and then says "That was a tap. Hold for more." This answers his original complaint about the dictation button.
  - **Real demo captures: work.** The demo is 6 real captures, and a tap anywhere on the frame advances. I tapped 1 → 6 → Replay → 1 by touch.
  - **Keyboard and reduced motion: work.**
    - Every one of the first 30 tab stops had a visible focus ring.
    - With reduced motion on, nothing animates, nothing is hidden, the switch to night happens within 150ms, and the server text appears complete straight away.

- **Score:** fit 8.5/10, craft 8/10. Better than v6? **Yes.**

- **Still worth fixing (none of these blocks):**
  1. **Make 590 visible in the scale section.** For example, show each group's real page count next to its sample size, or a single line totalling about 590. Check: a first-time reader says "about 590" without reading the paragraph.
  2. **The arrow keys on Before/After run backwards.** With focus on After, ArrowLeft selected After; ArrowRight then moved focus left to Before and selected it. Arrows should follow their direction. In tab order, "See Squirro Neo" also comes before the wall it sits under on a phone.
  3. **Musubi screenshot under Sites.** Tapping the image takes you to musubirestaurant.com in the same tab, with nothing on the image saying it is a link. Either add a visible "Visit" label on or under it, or make only the text link navigate.

- **Would Dawood feel it is his?** **Almost.** It now carries the go-to-market story with proof, and nothing he presses is dead. The lake photo choice and the "help decide" wording are still his to confirm.