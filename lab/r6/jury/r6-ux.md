## jury-ux — calibration

**What his taste rewards:**
- **Him, shown as he is.** The pages he liked open with the ink portrait or the lake photo. His face is faithful, warm and big enough to matter, on white, with nothing competing with it.
- **One quiet moment, with a story behind it.** Kite v1's blue pen writing the name, and kite v3's moon that switches the page to side projects. He wants the craft felt, not shown off.
- **Easter eggs you discover.** He liked the night mode, the language switch and juno's expandable phrases. He dislikes anything that takes the page away from you: juno's tour "hid everything else".
- **He punishes the metric as hero, props that aren't his, and SOTD habits.** Round 5's counter and paper fan, condensed all-caps names and fixed docks are examples.
- **He also punishes "very simplistic".** He now wants a mix: a bit more visual, the scale of what he runs (about 590 pages), and his side projects (Musubi, Sky, his AI agents and automations), with results as one proof among several.

**Why round 5 failed him.** Lyra v9 and sol v7 were built around a number and an object that isn't his: a tally counter reading 051, and a fan of paper with "51" on it. Both had shouting condensed caps, a dock, and his face absent from the first screen. My seat scored them highly *because* the metric could be read in five seconds and the dock sat under the thumb. That rewarded exactly what he calls overkill. I measured how usable they were against a loud SOTD anchor. I never asked whether he would feel the page was his.

**My SOTD anchor today.** I re-checked https://herasymenkox.com/ live at 390×844 with touch. It hasn't changed: acid-green condensed "ZIRKA INTERCEPTOR" over the project film, and the WORK (04) / PROFILE / CONNECT bar at the bottom. From now on I use it **only as an execution bar**: sharp images, smooth motion, nothing broken. I no longer use it as a style reference. The style anchors are his original `/` and `/lab/r3/`.

## jury-ux — ranking (all 10, best first)

| # | Version | Fit to his taste /10 | Craft /10 | One line |
|---|---|---|---|---|
| 1 | kite v3 | 8 | 7 | The best first five seconds on a phone: his Audiowide name over his own lake, the exact title, Switzerland, and a moon labelled "Side projects". The night switch is quick and clearly an Easter egg. Weaknesses: the night view is plain text on navy, with no Musubi or Sky. The lake photo is soft when stretched to a tall phone. The "≈ II" pause icon is cryptic. Scrolling the WebGL lake had worst frames of 83 ms in headless emulation, the worst of the kite pages. |
| 2 | kite v1 | 7.5 | 7.5 | The calmest and most "his" screen: ink portrait, the blue pen writing his name, and "I run the web at Squirro. I build Mac apps for myself." But the title only appears on the second screen. There are no measured results at all, and neither the 590 pages nor the 0.6% → 5.1% appears anywhere. The bottom ~150px of the phone's first screen is empty. "Mac apps" jumps to Thoughts. The CV link is 19px wide. It is too thin for a hiring manager. |
| 3 | kite v2 | 7 | 7 | The most skimmable body of the round: question headings ("Who's on the web team?", "What have you built in French?"), and Musubi is present. The language switch works by touch and reflows the page right to left. The hover preview exists only on desktop; on a phone a tap reloads the page. The Arabic page writes his name in Latin ("أنا Dawood Kamar"), not داوود قمر. On a phone the big red balloon and cut-out photo take about 620px and read loud. |
| 4 | juno v2 | 6.5 | 7 | He liked expanding phrases, and the green "accepted change" tint is a clever nod to approving what ships. But the first screen is a serif paragraph with nine dotted underlines, which you don't skim. "Open all nine" turns it into a wall of text about 5,300px tall, and his photo sits below the fold. |
| 5 | juno v1 | 6 | 7 | The strongest hiring-manager content: about 590 pages, every result dated, the drafts shown, and the past kept to one paragraph. The live Swiss clock and "This is version 52 of this page" are nice small touches. As a whole he called it "very simplistic again". |
| 6 | iris v1 | 6 | 6.5 | His type and the ink portrait. The struck-through before/after numbers are a quiet, fitting device. But Writing says "Nothing published yet" instead of showing the two drafts, which fails the brief. Nothing jumps out. |
| 7 | iris v3 | 5.5 | 6.5 | The ripple caption is the round's best story-backed Easter egg: you touch the water and it explains the 2 KB shader he built for scggroupllc.com. But the title sits above a name half sunk in the water, the video is soft, and "Delivered" leads with big numbers (5.1%, 92, 0, 217), so it drifts back toward metric-first. Writing is empty. |
| 8 | iris v2 | 5 | 6.5 | The margin notes open correctly on tap. On a phone, though, it is three screens of one letter. The grid Easter egg says "Press G to hide it" on a device without a keyboard. Release notes show "Round 6 (Opus)" and "(Astra)", which visitors should never see. |
| 9 | juno v3 | 5 | 6.5 | The clearest first screen for a hiring manager: title, the line "I build the part of Squirro that buyers try before they talk to sales." and his lake photo. On a phone the tour fades the whole page to white and enlarges small captures. He found it confusing, and it is. |
| 10 | juno lake | 4.5 | 6 | A weaker copy of kite v3: the title and a sentence come before the name, the name sinks into a soft lake, and its WebGL scroll frames hit 67 ms. |

## kite v1 vs kite v2: which first viewport, and why

**I pick kite v1.** On a phone it is the one he would open and feel is his:
- the ink portrait he called "really cool";
- a single crafted moment, as the pen writes Dawood Kamar in about two seconds;
- two plain lines about now;
- white space all around.

Nothing in it is loud. It also stayed perfectly smooth in my test (17 ms frames, none over 20 ms).

**What v2 does better:**
- **Readability at a glance.** "I'm Dawood Kamar." is set in readable bold type. In v1 a stranger has to decode the cursive name.
- **A plain sentence.** v2 says where he lives and what he does in one go.
- **Warmth.** It uses his real photo, not a drawing.
- **The language Easter egg.** That is a richer second act than anything in v1's first screen.

**Neither shows the title in the first screen.** Round 7 should fix that in v1. Fill the empty space under the two lines with the title and one dated proof line. Then make v2's language switch v1's hidden layer: tap or long-press the signature and the blue pen rewrites it as داوود قمر, then in French.

## What round 7 should do

1. **Build on kite v3's day/night idea, but open on kite v1's daytime screen.**
   - **Day:** white page, ink portrait, the signature written once, and the title in the first screen.
   - **The moon:** opens kite v3's night lake with the side projects. This joins the two things he praised most and drops the soft, full-screen day lake that kite v3 shows on tall phones.
   - **The photo:** if the lake stays, use a sharper source. Make the pause control a labelled word, not "≈ II".
2. **Make the night view visual.** It is all text now: the dictation key, the glass room, the marathon plan. Give each project one real artifact:
   - the Musubi site screenshot, with its French and English booking;
   - the Sky site;
   - a still of the dictation key;
   - the phone agent passing 52 of 60 test calls;
   - a small plot of the training plan.

   He asked for exactly this, by name.
3. **Show the scale once.** Kite never mentions the ~590 pages. Juno v1's "squirro.com end to end: about 590 live pages" is the right line at the right weight. Keep Neo as a five-week story with no stress on the page count.
4. **Keep results in proportion.** Kite v3's single prose sentence ("In Q2 2024, 0.6% of page views led to a submission. By Q3 2025 it was 5.1%.") is the right weight. Iris v1's struck-through old number is a good optional quiet device. Avoid iris v3's numbers-first "Delivered" list.
5. **Skimmable text with an opt-in layer.** Use kite v2's question headings as the skeleton. Under each answer of two or three lines, add juno v2's expand-in-place (with the green "accepted" tint) for the detail. Never offer an "open all", because the wall of text it creates kills skimming.
6. **Which Easter eggs have the most life, ranked:**
   1. Night mode.
   2. The language switch, as the pen rewriting his name. Use داوود قمر, and on a phone give a preview on first tap, because there is no hover.
   3. A tour you switch on, scoped to one capture and dismissable. Don't dim the whole page.
   4. The ripple that explains itself after you touch it (iris v3): a true story revealed by touch.
   5. The versions archive, with the "(Opus)/(Astra)" labels and model names removed first.
   6. Juno's Swiss clock.

   Cut keyboard-only eggs like iris's "Press G" on phones.
7. **Phone floors before he looks:**
   - the drafts must show in Writing (iris fails this);
   - tap targets of at least 44×44 (kite's CV link is 19px wide);
   - no empty band under the hero;
   - test WebGL scrolling on a real iPhone, since the lake pages hit 67–83 ms frames in emulation.

Screenshots are in `/tmp/claude-1000/-home-devood-code-Dawood/e4ec366e-fde0-4cbd-b32e-d5fc2cea47fe/scratchpad/jury-ux-r6/`. Names start with the version and end with the screen number for phone (`kite-v1-0.png`, `kite-v3-night-0.png`, `kite-v2-ar.png`, `juno-v3-t3.png`, `iris-v2-release.png`), `d-` marks desktop (`d-kite-v2-hover-ar.png`), and `anchor-0.png` is the anchor re-check. The `jury-ux` session is closed.

### Critical Files for Implementation
- /home/devood/code/Dawood/src/pages/lab/r6/kite/v3
- /home/devood/code/Dawood/src/lab/r6/kite/Lake.astro
- /home/devood/code/Dawood/src/lab/r6/kite/Lettering.astro
- /home/devood/code/Dawood/src/lab/r6/kite/Voice.astro
- /home/devood/code/Dawood/lab/r6/FEEDBACK-dawood.md