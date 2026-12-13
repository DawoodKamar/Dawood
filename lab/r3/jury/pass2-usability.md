## Usability
Summary: Almost every rule in "Fixes the jury requires" now passes. I measured in headless Chromium at 1440×900, 390×844 and 360×740.
- **No gating.** On every route the h1 and the lede are at full opacity on the first animation frame, 26–119ms after navigation starts. Hazmat's and the truck room's intros no longer hold anything back.
- **At rest.** Front page and hazmat: 0 requestAnimationFrame (rAF) calls per 3s at any point. The truck snow drops from 180 to 0 by 9s. Chemistry drops from 36 to 0 by 20s. Under reduced motion every route is at 0.
- **Doors.** I made 24 return trips: 3 rooms × Escape, browser Back, the Back pill and the end-of-room "Back to Dawood Kamar" link, at both widths. Every one came back to the exact scroll position (for example 3707 → 3707) with "Today, Switzerland" and keyboard focus on that row's "Step inside" link. The Back-gesture return trip now plays. Under reduced motion it's a crossfade of about 0.7s, and the `rm` class survives.
- **Phone menu.** The `inert` works: Tab loops through the panel only, and Escape puts focus back on "Menu".
- **Fallbacks.** Without WebGL, chemistry gets `no-gl` and `ch-static` and plays through to a full pink wash. A lost context after the flood now adds `ch-static`.
- **Live regions** are calm: 6 lines for 14 drops, 3 for 3 placard choices, and one per nut on the truck.
- **Contact form.** It posts `form-name=contact&bot-field=&name=…&email=…&message=…` to `/lab/r3/thanks/`. On errors, focus goes to the first wrong field, which gets `aria-invalid` and `aria-describedby`.
- **Phones.** No horizontal scroll at 390 or 360 on any route.

One new blocker remains in the shared chrome. After a visitor follows "Next experience", "Back to Dawood Kamar" (pill, Escape or end link) takes them to the previous room, not to the front page.

### Front page
Scores: Design 8 · Usability 8.5 · Creativity 7.5 · Content 8 · Weighted 8.1
Blocking: no
1. [should] Door rows, after any return (`src/lab/r3/front/front.css:304-307`).
   - What happens: `focusDoor()` focuses the link through code, and `.srow--door:focus-within` matches even without `:focus-visible`. So the row keeps its hover state: warm tint at 0.42, grain at 0.5, and the `srow-grain` animation running forever. After a mouse Back from hazmat, 6s later with the pointer elsewhere, the row was still warm and grainy, with the animation still running. Screenshot: `/tmp/claude-1000/-home-devood-code-Dawood/e4ec366e-fde0-4cbd-b32e-d5fc2cea47fe/scratchpad/jury3b/usability/after-return-6s-1440.png`.
   - Why it matters: the "crisp present" ends with one row still in the past, and a CSS animation never rests.
   - Fix: replace `:focus-within` with `:has(.door:focus-visible)` in those four rules, or drop the grain from the focus case.
2. [nit] Contact list (`index.astro:247`): the "CV" link is a 20×22px target. Give the list links some padding so each is at least 24px.
3. [nit] Direct load of `/lab/r3/#contact` at 1440: the section top lands at y=36, partly under the pill zone, while `#method` and `#work` land at 0. This is harmless but inconsistent.

### Chemistry
Scores: Design 8 · Usability 8 · Creativity 8 · Content 8 · Weighted 8.0
Blocking: no (own findings; the shared-chrome blocker below applies here too)
1. [should] Door arrival, measured from the click until the overlay is gone, takes **1.47–1.54s at 1440** and 1.26–1.32s at 390. Hazmat takes 1.12–1.27s and the truck room 1.07–1.27s.
   - Cause: `fluid.warm()` compiles the shaders synchronously right after the swap (`chemistry.js:72`), which is a 548ms long task in software GL, and the reveal waits behind it.
   - Fix: start the fluid on `r3:door-revealed` with the static wash already showing, or compile in an idle callback during the 480ms grow. Then measure on a mid-range phone.
2. [should] Frame budget while scrolling at 1440: 101 long tasks over 30 wheel steps, 43 of them over 100ms. At 390 there were 3. This is mostly software GL, but no other route shows any.
   - Fix: check the simulation grid size at desktop widths, and log long tasks with PerformanceObserver on real hardware before calling it done.
3. [nit] A keyboard user who tabs from "Add a drop" to the exit links triggers the auto-finish, so "Start again" appears on the next Tab cycle. This is by design and acceptable. Just make sure the flood announcement doesn't land while focus is in the exit.

### Hazmat
Scores: Design 8.5 · Usability 8.5 · Creativity 8.5 · Content 8.5 · Weighted 8.5
Blocking: no (own findings; the shared-chrome blocker below applies here too)
- **First paint:** the title and facts are at full opacity at 63–110ms.
- **Phones:** the placard, the slip and the faces span 503px at 390 and 488px at 360, so they share one screen.
- **The choice works:** buttons with `aria-pressed`, "The truck doesn't move. That placard says corrosives…", then "The placard matches the load. The truck can move." The same holds by keyboard and under reduced motion.
- **Frame budget:** 0 long tasks and 0 rAF.
1. [nit] Back pill: the "Esc" hint (12px, `--ink-2`) on the orange pill measures **2.61:1**. Styles are at `src/lab/r3/shared/tokens.css:181-190`. Use `--ink` or black on the hazmat ground.
2. [nit] On a direct load or reload partway down, the past stamp ("Ontario, 2016–2018") sits at the bottom left over the exit area at 390. Screenshot: `/tmp/claude-1000/-home-devood-code-Dawood/e4ec366e-fde0-4cbd-b32e-d5fc2cea47fe/scratchpad/jury3b/usability/chain-backpill-390.png`. Skip the stamp when the page loads with a scroll position more than one screen down.

### Truck room
Scores: Design 8 · Usability 8.5 · Creativity 8.5 · Content 8.5 · Weighted 8.3
Blocking: no (own findings; the shared-chrome blocker below applies here too)
- **First paint:** the headline, lede and facts are fully visible at 26ms at 1440 and 69ms at 390.
- **Snow:** it sits behind the type, rests by 9s, and stops entirely under reduced motion.
- **No long tasks:** none at load or while scrolling.
- **Hold to torque:**
  - Holding Space for 4.6s does 10 nuts with 10 polite updates.
  - A 2s mouse hold does 5 nuts.
  - An assistive-tech click (`detail 0`) does 1 nut.
  - Under reduced motion one press does all ten.
  - "Back the nuts off" puts focus back on the button.
  - Long-press is protected (`touch-callout`, `contextmenu`).
1. [nit] Phones are told "Hold the button down, or hold Space or Enter." (`main.js:245`). Say "Press and hold" on touch devices (no `fine` class) and keep the keys for keyboards.
2. [nit] Length: 7.6 screens at 390 and 8.3 at 360, against hazmat's 5.8. "About a minute" is plausible only at a quick scroll. The pinned work-order beat is where it could get shorter.

### Door transition and shared chrome
Going in reads as a trip back: a warm or cool tint, grain, and the place-and-time stamp. Coming back reads as crisp: tint and grain go to 0, then a flash, then "Today, Switzerland". The stamp lifecycle is clean: it's cleared in `openDoor`/`fadeIn`, hidden on swap, and the past stamp never shows on today's page. Deep links (`#row-hazmat` gets focus on its door), cross-page hashes from the CV, and reloads (scroll 2400 → 2400) all hold. Each room has its own title, description and OG image. `/workshop/sierra/` returns 404 as planned.
1. [blocking] "Back to Dawood Kamar" after "Next experience" goes to the previous room, not the front page.
   - Evidence: front → hazmat → "Next experience: Trucks" → tap the Back pill lands on `/lab/r3/hazmat/` at y=4053 with "Ontario, 2016–2018" (screenshot `/tmp/claude-1000/-home-devood-code-Dawood/e4ec366e-fde0-4cbd-b32e-d5fc2cea47fe/scratchpad/jury3b/usability/chain-backpill-390.png`). front → chemistry → Next (hazmat) → Escape lands on `/lab/r3/chemistry/` at y=3453. In both cases "Today, Switzerland" fires, then the room's own stamp replaces it.
   - Cause: `remember()` records the exit-door link with `row: ''` (`chrome.js:419`). `goBack()` then calls `history.back()` whenever `rec.id === closing.id` and the index is one less (`chrome.js:468`).
   - Fix: only call `history.back()` when `rec.row === closing.row` and `rec.row` is not empty, so the previous history entry is the front page. Otherwise `navigate(link.href)`, which already lands on the right row with focus. This path is the one the end-of-room door invites, so it affects all three rooms.
2. [nit] The return trip measures 1.04–1.31s from the key press until the overlay is gone, with chemistry at 1440 the slowest. Trimming the 560ms shrink to about 480ms would keep it under 1.2s.

### What still stands between each piece under 8.0 and an 8
Through my lens no piece scores under 8.0, but none can count as passing while the shared blocker stands, because it breaks the Back control in every room.
- **All rooms:** fix the `goBack()` condition (`chrome.js:468`, record the row at `:419`). This is the only blocking item.
- **Front page (8.1):** to hold its 8, stop `:focus-within` from keeping the row in the past after a return (`front.css:304-307`). The creativity gap (7.5) is outside my lens.
- **Chemistry (8.0, the narrowest):** start the fluid after `r3:door-revealed`, or warm it in idle time during the grow, so arrival fits in 1.2s. Then confirm there are no long tasks over 50ms while scrolling on a real mid-range phone.

All evidence and scripts are in `/tmp/claude-1000/-home-devood-code-Dawood/e4ec366e-fde0-4cbd-b32e-d5fc2cea47fe/scratchpad/jury3b/usability/`. The motion sheets for all four pieces at both sizes are in its `sheets/` folder.

### Critical Files for Implementation
- /home/devood/code/Dawood/src/lab/r3/shared/chrome.js
- /home/devood/code/Dawood/src/lab/r3/front/front.css
- /home/devood/code/Dawood/src/lab/r3/chemistry/chemistry.js
- /home/devood/code/Dawood/src/lab/r3/shared/tokens.css
- /home/devood/code/Dawood/src/lab/r3/workshop-sierra/main.js